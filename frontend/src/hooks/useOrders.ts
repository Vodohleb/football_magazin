import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { ordersApi } from "@/api/orders";
import { apiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import type { OrderCreatePayload } from "@/lib/types";

export function useMyOrders() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ["orders"],
    queryFn: ordersApi.myOrders,
    enabled: isAuthenticated,
  });
}

export function useOrder(id: number | undefined) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => ordersApi.get(id as number),
    enabled: Boolean(id),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: OrderCreatePayload) => ordersApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Не удалось оформить заказ")),
  });
}
