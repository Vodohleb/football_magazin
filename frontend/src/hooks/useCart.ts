import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { cartApi } from "@/api/cart";
import { apiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

const CART_KEY = ["cart"] as const;

export function useCart() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: CART_KEY,
    queryFn: cartApi.get,
    enabled: isAuthenticated,
  });
}

export function useCartCount(): number {
  const { data } = useCart();
  return data?.count ?? 0;
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useMutation({
    mutationFn: (payload: { product_id: number; quantity?: number; size?: string | null }) =>
      cartApi.add(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(CART_KEY, data);
      toast.success("Товар добавлен в корзину");
    },
    onError: (error) => {
      if (!isAuthenticated) {
        toast.error("Войдите в аккаунт, чтобы добавить товар в корзину");
      } else {
        toast.error(apiErrorMessage(error, "Не удалось добавить товар"));
      }
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: number; quantity: number }) =>
      cartApi.update(itemId, quantity),
    onSuccess: (data) => queryClient.setQueryData(CART_KEY, data),
    onError: (error) => toast.error(apiErrorMessage(error)),
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: number) => cartApi.remove(itemId),
    onSuccess: (data) => {
      queryClient.setQueryData(CART_KEY, data);
      toast.success("Товар удалён из корзины");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => cartApi.clear(),
    onSuccess: (data) => queryClient.setQueryData(CART_KEY, data),
    onError: (error) => toast.error(apiErrorMessage(error)),
  });
}
