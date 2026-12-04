import { api } from "@/lib/api";
import type { Category, Product, ProductFilters, ProductPage } from "@/lib/types";

export interface ProductQuery {
  q?: string;
  category?: string;
  brand?: string[];
  size?: string;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
  featured?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export const catalogApi = {
  products: (params: ProductQuery) =>
    api.get<ProductPage>("/products", { params }).then((r) => r.data),
  product: (slug: string) =>
    api.get<Product>(`/products/${slug}`).then((r) => r.data),
  related: (slug: string) =>
    api.get<Product[]>(`/products/${slug}/related`).then((r) => r.data),
  filters: () => api.get<ProductFilters>("/products/filters").then((r) => r.data),
  categories: () => api.get<Category[]>("/categories").then((r) => r.data),
  category: (slug: string) =>
    api.get<Category>(`/categories/${slug}`).then((r) => r.data),
};
