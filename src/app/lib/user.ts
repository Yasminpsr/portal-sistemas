import { apiFetch } from "./api";

export type MeResponse = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export function me() {
  return apiFetch<MeResponse>("/users/me");
}