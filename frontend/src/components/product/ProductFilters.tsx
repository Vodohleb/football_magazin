import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";

import { useCategories, useProductFilters } from "@/hooks/useCatalog";
import { cn } from "@/lib/cn";
import type { CatalogFilters } from "@/lib/filters";

interface ProductFiltersProps {
  filters: CatalogFilters;
  onChange: (patch: Partial<CatalogFilters>) => void;
  onReset: () => void;
}

export function ProductFilters({ filters, onChange, onReset }: ProductFiltersProps) {
  const { data: options } = useProductFilters();
  const { data: categories } = useCategories();
  const [minPrice, setMinPrice] = useState(
    filters.minPrice !== null ? String(filters.minPrice) : "",
  );
  const [maxPrice, setMaxPrice] = useState(
    filters.maxPrice !== null ? String(filters.maxPrice) : "",
  );

  useEffect(() => {
    setMinPrice(filters.minPrice !== null ? String(filters.minPrice) : "");
    setMaxPrice(filters.maxPrice !== null ? String(filters.maxPrice) : "");
  }, [filters.minPrice, filters.maxPrice]);

  const applyPrice = () => {
    onChange({
      minPrice: minPrice ? Number(minPrice) : null,
      maxPrice: maxPrice ? Number(maxPrice) : null,
      page: 1,
    });
  };

  const toggleBrand = (brand: string) => {
    const next = filters.brands.includes(brand)
      ? filters.brands.filter((item) => item !== brand)
      : [...filters.brands, brand];
    onChange({ brands: next, page: 1 });
  };

  return (
    <aside className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wide text-slate-100">
          <SlidersHorizontal className="h-4 w-4 text-neon" />
          Фильтры
        </div>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1 text-xs font-semibold text-slate-400 transition hover:text-neon"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Сбросить
        </button>
      </div>

      <section>
        <h4 className="label">Категории</h4>
        <div className="flex flex-col gap-1.5">
          <FilterButton
            active={filters.category === ""}
            onClick={() => onChange({ category: "", page: 1 })}
          >
            Все товары
          </FilterButton>
          {(categories ?? []).map((category) => (
            <FilterButton
              key={category.id}
              active={filters.category === category.slug}
              onClick={() => onChange({ category: category.slug, page: 1 })}
            >
              {category.name}
            </FilterButton>
          ))}
        </div>
      </section>

      <section>
        <h4 className="label">Цена, ₽</h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            placeholder={options ? String(Math.floor(options.price_min)) : "от"}
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            onBlur={applyPrice}
            onKeyDown={(event) => event.key === "Enter" && applyPrice()}
            className="field px-3 py-2"
          />
          <span className="text-slate-500">—</span>
          <input
            type="number"
            inputMode="numeric"
            placeholder={options ? String(Math.ceil(options.price_max)) : "до"}
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            onBlur={applyPrice}
            onKeyDown={(event) => event.key === "Enter" && applyPrice()}
            className="field px-3 py-2"
          />
        </div>
      </section>

      {options && options.brands.length > 0 && (
        <section>
          <h4 className="label">Бренд</h4>
          <div className="flex flex-col gap-2">
            {options.brands.map((brand) => (
              <label
                key={brand}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-300 transition hover:text-neon"
              >
                <input
                  type="checkbox"
                  checked={filters.brands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  className="h-4 w-4 rounded border-white/20 bg-night-900 accent-neon"
                />
                {brand}
              </label>
            ))}
          </div>
        </section>
      )}

      {options && options.sizes.length > 0 && (
        <section>
          <h4 className="label">Размер</h4>
          <div className="flex flex-wrap gap-2">
            {options.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() =>
                  onChange({
                    size: filters.size === size ? "" : size,
                    page: 1,
                  })
                }
                className={cn(
                  "min-w-11 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition",
                  filters.size === size
                    ? "border-neon bg-neon text-night-950"
                    : "border-white/10 bg-white/5 text-slate-300 hover:border-neon/50 hover:text-neon",
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </section>
      )}

      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-night-900/60 px-4 py-3">
        <span className="text-sm font-semibold text-slate-300">Только в наличии</span>
        <input
          type="checkbox"
          checked={filters.inStock}
          onChange={(event) => onChange({ inStock: event.target.checked, page: 1 })}
          className="h-4 w-4 accent-neon"
        />
      </label>
    </aside>
  );
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-lg px-3 py-2 text-left text-sm font-medium transition",
        active
          ? "bg-neon/15 text-neon"
          : "text-slate-400 hover:bg-white/5 hover:text-slate-100",
      )}
    >
      {children}
    </button>
  );
}
