"use client";

import { useEffect } from "react";
import { useTimer } from "../context/TimerContext";
import { timerPause, timerStart, timerStop } from "../lib/teamtasks.timer";

function format(seconds: number) {
  const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export default function FloatingTimer() {
  const {
    orgId,
    taskId,
    taskTitle,
    liveSeconds,
    sessionState,
    start,
    pause,
    stop,
    tick,
  } = useTimer();

 

  //  se não tiver timer ativo, não renderiza
  if (!taskId || !orgId) return null;

  async function handlePauseOrResume() {
    try {
      if (!orgId || !taskId) return;
  
      if (sessionState === "running") {
        await timerPause(orgId, taskId);
        pause();
  
        window.dispatchEvent(new Event("timer-summary-refresh"));
        return;
      }
  
      if (sessionState === "paused") {
        await timerStart(orgId, taskId);
        start(taskId, orgId, taskTitle ?? taskId);
      }
    } catch (e) {
      console.error("Erro ao pausar/retomar (floating):", e);
    }
  }

  async function handleStop() {
    try {
      if (!orgId || !taskId) return;
  
      if (sessionState === "running") {
        await timerStop(orgId, taskId);
      }
  
      // Mesmo se estiver pausado, precisa avisar o card central
      window.dispatchEvent(new Event("timer-summary-refresh"));
  
      stop();
    } catch (e) {
      console.error("Erro ao parar (floating):", e);
    }
  }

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

  return (
    <div className="fixed top-4 right-4 z-50 w-[260px] rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-xl">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs opacity-70">Timer ativo</div>

        <span className={["h-2.5 w-2.5 rounded-full", statusDot].join(" ")} />
      </div>

      <div className="text-sm font-semibold truncate">
        {taskTitle ?? taskId}
      </div>

      <div className="text-2xl font-mono font-bold my-2">
        {format(liveSeconds)}
      </div>

      <div className="text-xs opacity-70 mb-3">{statusLabel}</div>

      <div className="flex gap-2">
        <button
          className="btn-secondary"
          onClick={handlePauseOrResume}
          disabled={sessionState === "idle"}
        >
          {sessionState === "paused" ? "Retomar" : "Pause"}
        </button>

        <button
          className="btn-secondary"
          onClick={handleStop}
        >
          Stop
        </button>
      </div>
    </div>
  );
}