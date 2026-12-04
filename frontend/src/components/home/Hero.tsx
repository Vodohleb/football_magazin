import { motion } from "framer-motion";
import { ArrowRight, Flame, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import { SafeImage } from "@/components/ui/SafeImage";
import { useCategories } from "@/hooks/useCatalog";

const stats = [
  { value: "12 000+", label: "довольных клиентов" },
  { value: "800+", label: "товаров в наличии" },
  { value: "24/7", label: "поддержка" },
];

const TILE_SLUGS = ["futbolki", "butsy", "myachi"] as const;
const TILE_FALLBACK = [
  { name: "Футболки", slug: "futbolki" },
  { name: "Бутсы", slug: "butsy" },
  { name: "Мячи", slug: "myachi" },
];

export function Hero() {
  const { data: categories } = useCategories();

  const tiles = TILE_SLUGS.map((slug, index) => {
    const found = categories?.find((item) => item.slug === slug);
    return {
      name: found?.name ?? TILE_FALLBACK[index].name,
      slug: found?.slug ?? TILE_FALLBACK[index].slug,
      image: found?.image_url ?? "/placeholder.svg",
    };
  });

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-hero-glow" />
      <div className="pointer-events-none absolute inset-0 bg-grid-fade [background-size:44px_44px] opacity-60 [mask-image:radial-gradient(70%_60%_at_50%_20%,black,transparent)]" />

      <div className="container-x relative grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="chip border-neon/30 bg-neon/10 text-neon"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Новая коллекция сезона уже здесь
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="mt-6 font-display text-4xl font-extrabold uppercase leading-[1.05] tracking-tight text-slate-100 sm:text-5xl lg:text-6xl"
          >
            Экипировка
            <span className="block text-gradient">для настоящих</span>
            футболистов
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="mt-6 max-w-lg text-base leading-relaxed text-slate-400"
          >
            Футболки, бутсы, мячи и вратарская экипировка от Nike, Adidas, Puma и
            других мировых брендов. Оригинал, быстрая доставка по всей России.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link to="/catalog" className="btn-primary">
              Смотреть каталог
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/catalog?sort=rating" className="btn-ghost">
              <Flame className="h-4 w-4 text-neon" />
              Хиты продаж
            </Link>
          </motion.div>

          <motion.dl
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.36 }}
            className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-white/5 pt-6"
          >
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="font-display text-xl font-bold text-neon">
                  {stat.value}
                </dt>
                <dd className="mt-1 text-[11px] uppercase tracking-wide text-slate-500">
                  {stat.label}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative mx-auto w-full max-w-md"
        >
          <div className="absolute -inset-6 rounded-[3rem] bg-neon/10 blur-3xl" />

          <div className="panel relative overflow-hidden rounded-[2rem] p-6">
            <div className="grid grid-cols-2 gap-4">
              <HeroTile tile={tiles[0]} />
              <HeroTile tile={tiles[1]} />
              <HeroTile tile={tiles[2]} wide />
            </div>
          </div>

          {/* Бейдж вынесен за пределы overflow-hidden панели, чтобы не обрезался */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-2 -top-2 z-10 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-neon text-center shadow-neon ring-4 ring-night-950/70"
          >
            <span className="font-display text-[11px] font-black uppercase leading-tight text-night-950">
              SALE
              <br />
              до 30%
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function HeroTile({
  tile,
  wide = false,
}: {
  tile: { name: string; slug: string; image: string };
  wide?: boolean;
}) {
  return (
    <Link
      to={`/catalog?category=${tile.slug}`}
      className={`group relative block overflow-hidden rounded-2xl bg-night-900 ${
        wide ? "col-span-2 h-36" : "h-40"
      }`}
    >
      <SafeImage
        src={tile.image}
        alt={tile.name}
        className="h-full w-full object-cover opacity-75 transition duration-700 group-hover:scale-110 group-hover:opacity-100"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/40 to-transparent" />
      <span className="absolute bottom-3 left-4 font-display text-sm font-bold uppercase tracking-wide text-slate-100 transition group-hover:text-neon">
        {tile.name}
      </span>
      <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-night-950/60 text-slate-300 backdrop-blur transition group-hover:border-neon group-hover:bg-neon group-hover:text-night-950">
        <ArrowRight className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}
