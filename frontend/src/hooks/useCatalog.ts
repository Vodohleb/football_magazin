import { useQuery, useQueryClient } from "@tanstack/react-query";

import { catalogApi, type ProductQuery } from "@/api/catalog";

export const catalogKeys = {
  products: (query: ProductQuery) => ["products", query] as const,
  product: (slug: string) => ["product", slug] as const,
  related: (slug: string) => ["related", slug] as const,
  filters: ["filters"] as const,
  categories: ["categories"] as const,
};

export function useProducts(query: ProductQuery) {
  return useQuery({
    queryKey: catalogKeys.products(query),
    queryFn: () => catalogApi.products(query),
    placeholderData: (previous) => previous,
  });
}

export function useProduct(slug: string | undefined) {
  return useQuery({
    queryKey: catalogKeys.product(slug ?? ""),
    queryFn: () => catalogApi.product(slug as string),
    enabled: Boolean(slug),
  });
}

export function useRelatedProducts(slug: string | undefined) {
  return useQuery({
    queryKey: catalogKeys.related(slug ?? ""),
    queryFn: () => catalogApi.related(slug as string),
    enabled: Boolean(slug),
  });
}

export function useProductFilters() {
  return useQuery({
    queryKey: catalogKeys.filters,
    queryFn: catalogApi.filters,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: catalogKeys.categories,
    queryFn: catalogApi.categories,
    staleTime: 5 * 60 * 1000,
  });
}

export function usePrefetchProduct() {
  const queryClient = useQueryClient();
  return (slug: string) =>
    queryClient.prefetchQuery({
      queryKey: catalogKeys.product(slug),
      queryFn: () => catalogApi.product(slug),
      staleTime: 30 * 1000,
    });
}
