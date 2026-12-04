import { ArrowRight, Award, CreditCard, Headphones, Truck } from "lucide-react";
import { Link } from "react-router-dom";

import { ProductGrid } from "@/components/product/ProductGrid";
import { Reveal } from "@/components/ui/Reveal";
import { useProducts } from "@/hooks/useCatalog";

const features = [
  {
    icon: Truck,
    title: "Быстрая доставка",
    text: "Отправляем заказы в день оформления, доставка от 1 дня.",
  },
  {
    icon: Award,
    title: "Только оригинал",
    text: "Работаем напрямую с официальными поставщиками брендов.",
  },
  {
    icon: CreditCard,
    title: "Удобная оплата",
    text: "Картой, переводом или при получении — как вам удобно.",
  },
  {
    icon: Headphones,
    title: "Поддержка 24/7",
    text: "Поможем с выбором размера и подберём экипировку.",
  },
];

export function FeaturedProducts() {
  const { data, isLoading } = useProducts({ featured: true, limit: 8 });

  return (
    <>
      <section className="container-x py-16">
        <Reveal className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-neon">
              Хиты продаж
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase text-slate-100 sm:text-3xl">
              Самое популярное
            </h2>
          </div>
          <Link
            to="/catalog"
            className="hidden items-center gap-1 text-sm font-semibold text-slate-400 transition hover:text-neon sm:flex"
          >
            Смотреть все
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>

        <ProductGrid
          products={data?.items ?? []}
          loading={isLoading}
          skeletonCount={4}
        />

        {(data?.items.length ?? 0) === 0 && !isLoading && (
          <p className="text-sm text-slate-500">
            Товары не найдены. Заполните каталог через админ-панель.
          </p>
        )}
      </section>

      <section id="delivery" className="container-x py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.06}>
              <div className="panel h-full p-6 transition hover:border-neon/25">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neon/10 text-neon">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-sm font-bold uppercase tracking-wide text-slate-100">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {feature.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
