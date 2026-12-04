import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { useCategories } from "@/hooks/useCatalog";

export function CategoriesShowcase() {
  const { data: categories, isLoading } = useCategories();

  return (
    <section id="about" className="container-x py-16">
      <Reveal className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-neon">
            Категории
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold uppercase text-slate-100 sm:text-3xl">
            Выбери свою экипировку
          </h2>
        </div>
        <Link
          to="/catalog"
          className="hidden items-center gap-1 text-sm font-semibold text-slate-400 transition hover:text-neon sm:flex"
        >
          Весь каталог
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </Reveal>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {isLoading
          ? Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-44 animate-pulse rounded-2xl bg-night-800"
              />
            ))
          : (categories ?? []).map((category, index) => (
              <Reveal key={category.id} delay={index * 0.05}>
                <Link
                  to={`/catalog?category=${category.slug}`}
                  className="group relative block h-44 overflow-hidden rounded-2xl border border-white/5 bg-night-900 sm:h-52"
                >
                  <SafeImage
                    src={category.image_url}
                    alt={category.name}
                    className="h-full w-full object-cover opacity-60 transition duration-700 group-hover:scale-110 group-hover:opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/20 to-transparent" />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-bold uppercase text-slate-100 transition group-hover:text-neon">
                        {category.name}
                      </h3>
                      <p className="mt-1 line-clamp-1 text-xs text-slate-400">
                        {category.description}
                      </p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-slate-300 transition group-hover:border-neon group-hover:bg-neon group-hover:text-night-950">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
      </div>
    </section>
  );
}
