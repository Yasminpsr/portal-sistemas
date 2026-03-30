"use client";

import { createContext, useContext, useState, useEffect } from "react";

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

  useEffect(() => {
    const saved = localStorage.getItem("timerState");
  
    if (!saved) return;
  
    try {
      const data = JSON.parse(saved);
  
      setOrgId(data.orgId);
      setTaskId(data.taskId);
      setTaskTitle(data.taskTitle);
      setLiveSeconds(data.liveSeconds ?? 0);
      setSessionState(data.sessionState ?? "idle");
    } catch (e) {
      console.error("Erro ao restaurar timer:", e);
    }
  }, []);

  useEffect(() => {
    const data = {
      orgId,
      taskId,
      taskTitle,
      liveSeconds,
      sessionState,
    };
  
    localStorage.setItem("timerState", JSON.stringify(data));
  }, [orgId, taskId, taskTitle, liveSeconds, sessionState]);

  function start(id: string, org: string, title?: string) {
    setTaskId(id);
    setOrgId(org);
    setTaskTitle(title ?? id);

    // se estiver pausado → continua
    // se for novo → começa do zero
    setLiveSeconds((prev) => (sessionState === "paused" ? prev : 0));

    setSessionState("running");
  }

  function pause() {
    setSessionState("paused");
  }

  function stop() {
    setSessionState("idle");
    setLiveSeconds(0);

    setTaskId(null);
    setTaskTitle(null);
    setOrgId(null);
  }

  function tick() {
    setLiveSeconds((prev) => prev + 1);
  }

  useEffect(() => {
    if (sessionState !== "running") return;
  
    const interval = setInterval(() => {
      setLiveSeconds((prev) => prev + 1);
    }, 1000);
  
    return () => clearInterval(interval);
  }, [sessionState]);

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