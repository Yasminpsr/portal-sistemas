"use client";

import { useEffect, useState } from "react";
import {
  timerPause,
  timerStart,
  timerStop,
  timerSummary,
  TimerSummary,
} from "../lib/teamtasks.timer";
import { useTimer } from "../context/TimerContext";

function formatHHMMSS(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

      <div className="text-xs opacity-70">
        Total salvo na task: {summary?.totalSeconds ?? 0}s •{" "}
        {summary?.totalMinutes ?? 0}m •{" "}
        {(summary?.totalHours ?? 0).toFixed(2)}h
      </div>
    </div>
  );
}