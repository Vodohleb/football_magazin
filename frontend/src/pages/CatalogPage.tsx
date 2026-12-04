import { AnimatePresence, motion } from "framer-motion";
import { PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { ProductFilters } from "@/components/product/ProductFilters";
import { ProductGrid } from "@/components/product/ProductGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Spinner } from "@/components/ui/Spinner";
import { useCategories, useProducts } from "@/hooks/useCatalog";
import { cn } from "@/lib/cn";
import {
  activeFiltersCount,
  filtersToQuery,
  filtersToSearchParams,
  searchParamsToFilters,
  sortOptions,
  type CatalogFilters,
} from "@/lib/filters";

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");

  const filters = useMemo(() => searchParamsToFilters(searchParams), [searchParams]);
  const query = useMemo(() => filtersToQuery(filters), [filters]);
  const { data, isLoading, isFetching } = useProducts(query);
  const { data: categories } = useCategories();

  const activeCategory = categories?.find((item) => item.slug === filters.category);
  const activeCount = activeFiltersCount(filters);

  const update = (patch: Partial<CatalogFilters>) => {
    setSearchParams(filtersToSearchParams({ ...filters, ...patch }));
  };

  const reset = () => {
    setSearchParams(new URLSearchParams());
    setSearchInput("");
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    update({ q: searchInput.trim(), page: 1 });
  };

  return (
    <div className="container-x py-10">
      <nav className="mb-6 flex items-center gap-2 text-xs text-slate-500">
        <span>Главная</span>
        <span>/</span>
        <span className="text-slate-300">
          {activeCategory ? activeCategory.name : "Каталог"}
        </span>
      </nav>

      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase text-slate-100 sm:text-3xl">
            {activeCategory ? activeCategory.name : "Каталог экипировки"}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-400">
            {activeCategory?.description ||
              "Футболки, бутсы, мячи и аксессуары. Используйте фильтры, чтобы найти нужное."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={submitSearch} className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Поиск товара..."
              className="field py-2.5 pl-9"
            />
          </form>

          <select
            value={filters.sort}
            onChange={(event) => update({ sort: event.target.value, page: 1 })}
            className="field w-full py-2.5 sm:w-auto"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value} className="bg-night-900">
                {option.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="btn-ghost px-4 py-2.5 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Фильтры
            {activeCount > 0 && (
              <span className="rounded-full bg-neon px-1.5 text-[11px] font-black text-night-950">
                {activeCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="flex gap-10">
        <div className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-28 panel p-5">
            <ProductFilters filters={filters} onChange={update} onReset={reset} />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center gap-3 text-sm text-slate-400">
            <span>
              Найдено: <strong className="text-slate-200">{data?.total ?? 0}</strong>
            </span>
            {isFetching && <Spinner className="h-4 w-4" />}
          </div>

          {(data?.items.length ?? 0) > 0 ? (
            <ProductGrid products={data?.items ?? []} loading={isLoading} />
          ) : isLoading ? (
            <ProductGrid products={[]} loading skeletonCount={8} />
          ) : (
            <EmptyState
              icon={<PackageSearch className="h-6 w-6" />}
              title="Ничего не найдено"
              description="Попробуйте изменить параметры поиска или сбросить фильтры."
              action={
                <button type="button" onClick={reset} className="btn-primary">
                  Сбросить фильтры
                </button>
              }
            />
          )}

          {data && data.pages > 1 && (
            <div className="mt-10">
              <Pagination
                page={data.page}
                pages={data.pages}
                onChange={(page) => update({ page })}
              />
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            className="fixed inset-0 z-[65] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-night-950/80 backdrop-blur-sm"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 260 }}
              className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-white/10 bg-night-900 p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-display text-sm font-bold uppercase text-slate-100">
                  Фильтры
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="rounded-lg p-2 text-slate-400 hover:text-neon"
                  aria-label="Закрыть"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ProductFilters filters={filters} onChange={update} onReset={reset} />
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className={cn("btn-primary mt-6 w-full")}
              >
                Показать {data?.total ?? 0} товаров
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
