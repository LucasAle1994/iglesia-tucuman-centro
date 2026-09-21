import type { LoginResponse } from "@/types/admin";
import { apiFetch } from "./client";

export function loginAdmin(
  email: string,
  password: string,
): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function logoutAdmin(): Promise<void> {
  return apiFetch<void>("/auth/logout", {
    method: "POST",
    parseJson: false,
  });
}
