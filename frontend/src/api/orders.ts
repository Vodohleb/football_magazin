import { api } from "@/lib/api";
import type { Order, OrderCreatePayload } from "@/lib/types";

export const ordersApi = {
  create: (data: OrderCreatePayload) =>
    api.post<Order>("/orders", data).then((r) => r.data),
  myOrders: () => api.get<Order[]>("/orders").then((r) => r.data),
  get: (id: number) => api.get<Order>(`/orders/${id}`).then((r) => r.data),
};
