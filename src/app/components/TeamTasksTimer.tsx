"use client";

import { useEffect, useState } from "react";

import {
  timerPause,
  timerStart,
  timerStop,
  timerSummary,
  timerDailySummary,
  TimerSummary,
  TimerDailySummary,
} from "../lib/teamtasks.timer";

import { useTimer } from "../context/TimerContext";

function formatHHMMSS(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

function formatHoursMinutes(hours: number) {
  const totalMinutes = Math.floor(hours * 60);

  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;

  return `${hh}h ${mm}m`;
}

export default function TeamTasksTimer({
  orgId,
  taskId,
  taskTitle,
}: {
  orgId: string;
  taskId: string;
  taskTitle?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<TimerSummary | null>(null);
  const [dailySummary, setDailySummary] = useState<TimerDailySummary[]>([]);
  const [monthHours, setMonthHours] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // 🔥 CONTEXTO GLOBAL (AGORA É A FONTE DE VERDADE)
  const {
    liveSeconds,
    sessionState,
    start: startGlobal,
    pause: pauseGlobal,
    stop: stopGlobal,
  } = useTimer();

  async function refreshSummary() {
    try {
      const s = await timerSummary(orgId, taskId);
      setSummary(s);
      const daily = await timerDailySummary(orgId, taskId);

      setDailySummary(daily);

      const now = new Date();

      const currentMonthSeconds = daily
        .filter((d) => {
          const date = new Date(d.date);

          return (
            date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear()
          );
        })
        .reduce((acc, item) => acc + item.totalSeconds, 0);

      setMonthHours(currentMonthSeconds / 3600);
      setError(null);
    } catch (e: any) {
      console.error("Erro ao carregar summary:", e);
      setError(e.message ?? "Erro inesperado");
    }
  }

  async function onStart() {
    setError(null);
    setLoading(true);

    try {
      await timerStart(orgId, taskId);

      // 🔥 ATIVA O TIMER GLOBAL
      startGlobal(taskId, orgId, taskTitle);

      await refreshSummary();
    } catch (e: any) {
      setError(e.message ?? "Erro ao iniciar");
    } finally {
      setLoading(false);
    }
  }

  async function onPause() {
    setError(null);
    setLoading(true);

    try {
      await timerPause(orgId, taskId);

      // 🔥 ATUALIZA CONTEXTO
      pauseGlobal();

      await refreshSummary();
    } catch (e: any) {
      setError(e.message ?? "Erro ao pausar");
    } finally {
      setLoading(false);
    }
  }

  async function onStop() {
    setError(null);
    setLoading(true);

    try {
      if (sessionState === "running") {
        await timerStop(orgId, taskId);
      }

      // 🔥 LIMPA CONTEXTO GLOBAL
      stopGlobal();

      await refreshSummary();
    } catch (e: any) {
      setError(e.message ?? "Erro ao finalizar");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshSummary();
  }, [orgId, taskId]);
  
  useEffect(() => {
    function handleRefresh() {
      refreshSummary();
    }
  
    window.addEventListener("timer-summary-refresh", handleRefresh);
  
    return () => {
      window.removeEventListener("timer-summary-refresh", handleRefresh);
    };
  }, [orgId, taskId]);

  // 🔥 STATUS AGORA VEM DO CONTEXTO (não mais local)
  const statusLabel =
    sessionState === "running"
      ? "Rodando"
      : sessionState === "paused"
      ? "Em espera"
      : "Parado";

  const statusDot =
    sessionState === "running"
      ? "bg-emerald-500 animate-pulse"
      : sessionState === "paused"
      ? "bg-amber-400"
      : "bg-gray-400";

  const statusBadge =
    sessionState === "running"
      ? "bg-[var(--color-accent)] text-white"
      : sessionState === "paused"
      ? "bg-amber-100 text-amber-700"
      : "bg-black/10 text-black/70";

      const todayKey = new Date().toISOString().slice(0, 10);

      const todaySeconds =
        dailySummary.find((d) => d.date === todayKey)?.totalSeconds ?? 0;

      const todayLabel = new Date().toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      });

  return (
    <div className="card space-y-3 relative">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">Timer</div>
          <div className="text-xs opacity-70">
            Task: {taskTitle ?? taskId}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={["h-2.5 w-2.5 rounded-full", statusDot].join(" ")} />

          <span
            className={[
              "rounded-full px-2 py-0.5 text-xs",
              statusBadge,
            ].join(" ")}
          >
            {statusLabel}
          </span>
        </div>
      </div>

      {/* 🔥 AGORA USA O CONTEXTO GLOBAL */}
      <div className="text-4xl font-semibold tabular-nums">
        {formatHHMMSS(liveSeconds)}
      </div>

      {error ? <div className="text-sm text-red-600">{error}</div> : null}

      <div className="flex gap-2 flex-wrap">
        <button
          className="btn-primary"
          onClick={onStart}
          disabled={loading || sessionState === "running"}
        >
          {sessionState === "paused" ? "Retomar" : "Start"}
        </button>

        <button
          className="btn-secondary"
          onClick={onPause}
          disabled={loading || sessionState !== "running"}
        >
          Pause
        </button>

        <button
          className="btn-secondary"
          onClick={onStop}
          disabled={loading || sessionState === "idle"}
        >
          Stop
        </button>
      </div>

      <div className="text-xs opacity-70 space-y-1">
        <div>
          Hoje ({todayLabel}): {formatHHMMSS(todaySeconds)}
        </div>

        <div>
          Mês atual: {formatHoursMinutes(monthHours)}
        </div>
      </div>
    </div>
  );
}