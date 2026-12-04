import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { adminApi } from "@/api/admin";
import { apiErrorMessage } from "@/lib/api";
import type {
  CategoryPayload,
  OrderStatus,
  ProductPayload,
} from "@/lib/types";

export function useAdminStats() {
  return useQuery({ queryKey: ["admin", "stats"], queryFn: adminApi.stats });
}

export function useAdminProducts(q?: string) {
  return useQuery({
    queryKey: ["admin", "products", q ?? ""],
    queryFn: () => adminApi.products(q),
  });
}

export function useAdminCategories() {
  return useQuery({
    queryKey: ["admin", "categories"],
    queryFn: adminApi.categories,
  });
}

export function useAdminOrders(status?: string) {
  return useQuery({
    queryKey: ["admin", "orders", status ?? "all"],
    queryFn: () => adminApi.orders(status),
  });
}

function invalidateAdmin(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ["admin"] });
  queryClient.invalidateQueries({ queryKey: ["products"] });
  queryClient.invalidateQueries({ queryKey: ["categories"] });
  queryClient.invalidateQueries({ queryKey: ["filters"] });
}

export function useSaveProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: ProductPayload }) =>
      id ? adminApi.updateProduct(id, data) : adminApi.createProduct(data),
    onSuccess: (_result, variables) => {
      invalidateAdmin(queryClient);
      toast.success(variables.id ? "Товар обновлён" : "Товар создан");
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Не удалось сохранить товар")),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminApi.deleteProduct(id),
    onSuccess: () => {
      invalidateAdmin(queryClient);
      toast.success("Товар удалён");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });
}

export function useSaveCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: CategoryPayload }) =>
      id ? adminApi.updateCategory(id, data) : adminApi.createCategory(data),
    onSuccess: (_result, variables) => {
      invalidateAdmin(queryClient);
      toast.success(variables.id ? "Категория обновлена" : "Категория создана");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminApi.deleteCategory(id),
    onSuccess: () => {
      invalidateAdmin(queryClient);
      toast.success("Категория удалена");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      adminApi.updateOrderStatus(id, status),
    onSuccess: () => {
      invalidateAdmin(queryClient);
      toast.success("Статус заказа обновлён");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });
}
