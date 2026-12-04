import { api } from "@/lib/api";
import type { Favorite } from "@/lib/types";

export const favoritesApi = {
  list: () => api.get<Favorite[]>("/favorites").then((r) => r.data),
  add: (productId: number) =>
    api.post<Favorite>(`/favorites/${productId}`).then((r) => r.data),
  remove: (productId: number) =>
    api.delete(`/favorites/${productId}`).then((r) => r.data),
};
