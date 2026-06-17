"use client";

import { createContext, useContext, useEffect, useState } from "react";

type SessionState = "idle" | "running" | "paused";

type TimerContextType = {
  orgId: string | null;
  taskId: string | null;
  taskTitle: string | null;
  liveSeconds: number;
  sessionState: SessionState;

  start: (taskId: string, orgId: string, taskTitle?: string) => void;
  pause: () => void;
  stop: () => void;
  tick: () => void;
};

const TimerContext = createContext<TimerContextType | null>(null);

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const [orgId, setOrgId] = useState<string | null>(null);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [taskTitle, setTaskTitle] = useState<string | null>(null);
  const [liveSeconds, setLiveSeconds] = useState(0);
  const [sessionState, setSessionState] = useState<SessionState>("idle");

  const [baseSeconds, setBaseSeconds] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);

  function calculateSeconds(base: number, startedAt: number | null) {
    if (!startedAt) return base;
    return base + Math.floor((Date.now() - startedAt) / 1000);
  }

  function start(id: string, org: string, title?: string) {
    setTaskId(id);
    setOrgId(org);
    setTaskTitle(title ?? id);

    const base = sessionState === "paused" ? liveSeconds : 0;

    setBaseSeconds(base);
    setStartedAtMs(Date.now());
    setLiveSeconds(base);
    setSessionState("running");
  }

  function pause() {
    const current = calculateSeconds(baseSeconds, startedAtMs);

    setLiveSeconds(current);
    setBaseSeconds(current);
    setStartedAtMs(null);
    setSessionState("paused");
  }

  function stop() {
    setSessionState("idle");
    setLiveSeconds(0);
    setBaseSeconds(0);
    setStartedAtMs(null);

    setTaskId(null);
    setTaskTitle(null);
    setOrgId(null);

    localStorage.removeItem("timerState");
  }

  function tick() {
    setLiveSeconds(calculateSeconds(baseSeconds, startedAtMs));
  }

  useEffect(() => {
    const saved = localStorage.getItem("timerState");
    if (!saved) return;

    try {
      const data = JSON.parse(saved);

      setOrgId(data.orgId);
      setTaskId(data.taskId);
      setTaskTitle(data.taskTitle);
      setSessionState(data.sessionState ?? "idle");
      setBaseSeconds(data.baseSeconds ?? data.liveSeconds ?? 0);
      setStartedAtMs(data.startedAtMs ?? null);

      if (data.sessionState === "running") {
        setLiveSeconds(
          calculateSeconds(data.baseSeconds ?? data.liveSeconds ?? 0, data.startedAtMs)
        );
      } else {
        setLiveSeconds(data.liveSeconds ?? 0);
      }
    } catch (e) {
      console.error("Erro ao restaurar timer:", e);
    }
  }, []);

  useEffect(() => {
    if (sessionState === "idle") return;

    const data = {
      orgId,
      taskId,
      taskTitle,
      liveSeconds,
      sessionState,
      baseSeconds,
      startedAtMs,
    };

    localStorage.setItem("timerState", JSON.stringify(data));
  }, [orgId, taskId, taskTitle, liveSeconds, sessionState, baseSeconds, startedAtMs]);

  useEffect(() => {
    if (sessionState !== "running") return;

    const interval = setInterval(() => {
      tick();
    }, 1000);

    return () => clearInterval(interval);
  }, [sessionState, baseSeconds, startedAtMs]);

  return (
    <TimerContext.Provider
      value={{
        orgId,
        taskId,
        taskTitle,
        liveSeconds,
        sessionState,
        start,
        pause,
        stop,
        tick,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
}

export function useTimer() {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error("useTimer must be used within TimerProvider");
  return ctx;
}