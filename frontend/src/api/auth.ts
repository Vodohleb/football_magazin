import { api } from "@/lib/api";
import type { Token, User } from "@/lib/types";

export const authApi = {
  register: (data: { email: string; password: string; full_name?: string }) =>
    api.post<Token>("/auth/register", data).then((r) => r.data),
  login: (data: { email: string; password: string }) =>
    api.post<Token>("/auth/login", data).then((r) => r.data),
  me: () => api.get<User>("/auth/me").then((r) => r.data),
  updateMe: (data: { full_name?: string; phone?: string }) =>
    api.patch<User>("/auth/me", data).then((r) => r.data),
};
