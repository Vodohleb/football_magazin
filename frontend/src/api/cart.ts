import { api } from "@/lib/api";
import type { Cart } from "@/lib/types";

export const cartApi = {
  get: () => api.get<Cart>("/cart").then((r) => r.data),
  add: (data: { product_id: number; quantity?: number; size?: string | null }) =>
    api.post<Cart>("/cart/items", data).then((r) => r.data),
  update: (itemId: number, quantity: number) =>
    api.patch<Cart>(`/cart/items/${itemId}`, { quantity }).then((r) => r.data),
  remove: (itemId: number) =>
    api.delete<Cart>(`/cart/items/${itemId}`).then((r) => r.data),
  clear: () => api.delete<Cart>("/cart").then((r) => r.data),
};
