import type { ProductQuery } from "@/api/catalog";

export interface CatalogFilters {
  q: string;
  category: string;
  brands: string[];
  size: string;
  minPrice: number | null;
  maxPrice: number | null;
  inStock: boolean;
  sort: string;
  page: number;
}

export const defaultFilters: CatalogFilters = {
  q: "",
  category: "",
  brands: [],
  size: "",
  minPrice: null,
  maxPrice: null,
  inStock: false,
  sort: "new",
  page: 1,
};

export const sortOptions = [
  { value: "new", label: "Сначала новые" },
  { value: "price_asc", label: "Цена: по возрастанию" },
  { value: "price_desc", label: "Цена: по убыванию" },
  { value: "rating", label: "По рейтингу" },
  { value: "name", label: "По названию" },
];

export function filtersToQuery(filters: CatalogFilters): ProductQuery {
  const query: ProductQuery = {
    page: filters.page,
    limit: 12,
    sort: filters.sort,
  };
  if (filters.q) query.q = filters.q;
  if (filters.category) query.category = filters.category;
  if (filters.brands.length) query.brand = filters.brands;
  if (filters.size) query.size = filters.size;
  if (filters.minPrice !== null) query.min_price = filters.minPrice;
  if (filters.maxPrice !== null) query.max_price = filters.maxPrice;
  if (filters.inStock) query.in_stock = true;
  return query;
}

export function filtersToSearchParams(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.brands.length) params.set("brand", filters.brands.join(","));
  if (filters.size) params.set("size", filters.size);
  if (filters.minPrice !== null) params.set("min_price", String(filters.minPrice));
  if (filters.maxPrice !== null) params.set("max_price", String(filters.maxPrice));
  if (filters.inStock) params.set("in_stock", "1");
  if (filters.sort !== defaultFilters.sort) params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params;
}

export function searchParamsToFilters(params: URLSearchParams): CatalogFilters {
  const number = (key: string): number | null => {
    const raw = params.get(key);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  };
  return {
    q: params.get("q") ?? "",
    category: params.get("category") ?? "",
    brands: (params.get("brand") ?? "").split(",").filter(Boolean),
    size: params.get("size") ?? "",
    minPrice: number("min_price"),
    maxPrice: number("max_price"),
    inStock: params.get("in_stock") === "1",
    sort: params.get("sort") ?? defaultFilters.sort,
    page: Number(params.get("page") ?? "1") || 1,
  };
}

export function activeFiltersCount(filters: CatalogFilters): number {
  let count = 0;
  if (filters.q) count += 1;
  if (filters.category) count += 1;
  if (filters.brands.length) count += 1;
  if (filters.size) count += 1;
  if (filters.minPrice !== null) count += 1;
  if (filters.maxPrice !== null) count += 1;
  if (filters.inStock) count += 1;
  return count;
}
