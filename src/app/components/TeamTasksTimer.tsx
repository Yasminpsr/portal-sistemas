"use client";

import { useEffect, useMemo, useState } from "react";
import { timerPause, timerStart, timerSummary, TimerSummary } from "../lib/teamtasks.timer";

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
}: {
  orgId: string;
  taskId: string;
}) {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<TimerSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const displaySeconds = useMemo(() => summary?.totalSeconds ?? 0, [summary]);

  async function refresh() {
    try {
      const s = await timerSummary(orgId, taskId);
      setSummary(s);
      setError(null);
    } catch (e: any) {
      console.error("Erro no refresh do timer:", e);
      setError(e.message ?? "Erro inesperado");
    }
  }

  async function onStart() {
    setError(null);
    setLoading(true);
    try {
      await timerStart(orgId, taskId);
      await refresh();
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
      await refresh();
    } catch (e: any) {
      setError(e.message ?? "Erro ao pausar");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    refresh();
  
    const id = setInterval(() => {
      if (summary?.running) {
        refresh();
      }
    }, 1500);

    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgId, taskId, summary?.running]);

  return (
    <div className="card space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">Timer</div>
          <div className="text-xs opacity-70">Task: {taskId}</div>
        </div>

        <span
          className={[
            "rounded-full px-2 py-0.5 text-xs",
            summary?.running ? "bg-[var(--color-accent)] text-white" : "bg-black/10 text-black/70",
          ].join(" ")}
        >
          {summary?.running ? "Rodando" : "Pausado"}
        </span>
      </div>

      <div className="text-4xl font-semibold tabular-nums">
        {formatHHMMSS(displaySeconds)}
      </div>

      {error ? (
        <div className="text-sm text-red-600">{error}</div>
      ) : null}

      <div className="flex gap-2">
        <button
          className="btn-primary"
          onClick={onStart}
          disabled={loading || !!summary?.running}
          title={summary?.running ? "Já está rodando" : "Iniciar"}
        >
          Start
        </button>

        <button
          className="btn-secondary"
          onClick={onPause}
          disabled={loading || !summary?.running}
          title={!summary?.running ? "Não há timer rodando" : "Pausar"}
        >
          Pause
        </button>

        <button className="btn-secondary" onClick={() => refresh()} disabled={loading}>
          Refresh
        </button>
      </div>

      <div className="text-xs opacity-70">
        Total: {summary?.totalSeconds ?? 0}s • {summary?.totalMinutes ?? 0}m •{" "}
        {(summary?.totalHours ?? 0).toFixed(2)}h
      </div>
    </div>
  );
}