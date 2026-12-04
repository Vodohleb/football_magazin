import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { favoritesApi } from "@/api/favorites";
import { apiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

const FAVORITES_KEY = ["favorites"] as const;

export function useFavorites() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: FAVORITES_KEY,
    queryFn: favoritesApi.list,
    enabled: isAuthenticated,
  });
}

export function useFavoriteIds(): Set<number> {
  const { data } = useFavorites();
  return new Set((data ?? []).map((favorite) => favorite.product_id));
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const favoriteIds = useFavoriteIds();

  return useMutation({
    mutationFn: async (productId: number) => {
      if (favoriteIds.has(productId)) {
        await favoritesApi.remove(productId);
        return { productId, added: false };
      }
      await favoritesApi.add(productId);
      return { productId, added: true };
    },
    onSuccess: ({ added }) => {
      queryClient.invalidateQueries({ queryKey: FAVORITES_KEY });
      toast.success(added ? "Добавлено в избранное" : "Удалено из избранного");
    },
    onError: (error) => {
      if (!isAuthenticated) {
        toast.error("Войдите в аккаунт, чтобы добавлять в избранное");
      } else {
        toast.error(apiErrorMessage(error));
      }
    },
  });
}
