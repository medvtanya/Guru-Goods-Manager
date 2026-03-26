import type { LoginRequest, LoginSuccessResponse } from "../types/auth";
import { apiFetch } from "./client";

export async function login(body: LoginRequest): Promise<LoginSuccessResponse> {
  return apiFetch<LoginSuccessResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
