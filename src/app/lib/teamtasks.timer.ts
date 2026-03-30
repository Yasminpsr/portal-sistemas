import { apiFetch } from "./api";

export type TimerSummary = {
  taskId: string;
  totalSeconds: number;
  totalMinutes: number;
  totalHours: number;
  running: boolean;
};

export function timerStart(orgId: string, taskId: string) {
  return apiFetch<void>(`/orgs/${orgId}/tasks/${taskId}/timer/start`, {
    method: "POST",
  });
}

export function timerPause(orgId: string, taskId: string) {
  return apiFetch<void>(`/orgs/${orgId}/tasks/${taskId}/timer/pause`, {
    method: "POST",
  });
}

export function timerStop(orgId: string, taskId: string) {
  return apiFetch<void>(`/orgs/${orgId}/tasks/${taskId}/timer/stop`, {
    method: "POST",
  });
}

export function timerSummary(orgId: string, taskId: string) {
  return apiFetch<TimerSummary>(`/orgs/${orgId}/tasks/${taskId}/timer/summary`);
}