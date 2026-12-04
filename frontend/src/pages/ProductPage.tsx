import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronRight,
  Heart,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { ProductGrid } from "@/components/product/ProductGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageLoader } from "@/components/ui/Spinner";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Rating } from "@/components/ui/Rating";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { useAddToCart } from "@/hooks/useCart";
import { useFavoriteIds, useToggleFavorite } from "@/hooks/useFavorites";
import { useProduct, useRelatedProducts } from "@/hooks/useCatalog";
import { cn } from "@/lib/cn";
import { discountPercent, formatPrice } from "@/lib/format";
import { useUiStore } from "@/store/ui";

const tabs = [
  { id: "description", label: "Описание" },
  { id: "specs", label: "Характеристики" },
  { id: "delivery", label: "Доставка и возврат" },
] as const;

export function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const openCart = useUiStore((s) => s.openCart);
  const { data: product, isLoading, isError } = useProduct(slug);
  const { data: related } = useRelatedProducts(slug);
  const addToCart = useAddToCart();
  const favoriteIds = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();

  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]["id"]>("description");

  useEffect(() => {
    setActiveImage(0);
    setSize(null);
    setQuantity(1);
    setActiveTab("description");
  }, [slug]);

  const images = useMemo(() => {
    if (!product) return [];
    const list = [product.image_url, ...(product.gallery ?? [])].filter(
      (item): item is string => Boolean(item),
    );
    return Array.from(new Set(list));
  }, [product]);

  if (isLoading) return <PageLoader label="Загружаем товар" />;

  if (isError || !product) {
    return (
      <div className="container-x py-20">
        <EmptyState
          title="Товар не найден"
          description="Возможно, он был удалён или ссылка неверна."
          action={
            <Link to="/catalog" className="btn-primary">
              Вернуться в каталог
            </Link>
          }
        />
      </div>
    );
  }

  const discount = discountPercent(product.price, product.old_price);
  const isFavorite = favoriteIds.has(product.id);
  const hasSizes = product.sizes.length > 0;
  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    if (hasSizes && !size) return;
    addToCart.mutate(
      { product_id: product.id, quantity, size: size ?? null },
      { onSuccess: () => openCart() },
    );
  };

  return (
    <div className="container-x py-10">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-neon">
          Главная
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link to="/catalog" className="hover:text-neon">
          Каталог
        </Link>
        {product.category && (
          <>
            <ChevronRight className="h-3 w-3" />
            <Link
              to={`/catalog?category=${product.category.slug}`}
              className="hover:text-neon"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3 w-3" />
        <span className="text-slate-300">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <motion.div
            layout
            className="panel relative aspect-square overflow-hidden"
          >
            <SafeImage
              key={images[activeImage]}
              src={images[activeImage]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute left-4 top-4 flex flex-col gap-2">
              {discount !== null && (
                <span className="rounded-lg bg-danger px-2.5 py-1 text-xs font-black uppercase text-white">
                  -{discount}%
                </span>
              )}
              {product.is_featured && (
                <span className="rounded-lg bg-neon px-2.5 py-1 text-xs font-black uppercase text-night-950">
                  Хит
                </span>
              )}
            </div>
          </motion.div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto no-scrollbar">
              {images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={cn(
                    "h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition",
                    activeImage === index
                      ? "border-neon"
                      : "border-white/10 opacity-70 hover:opacity-100",
                  )}
                >
                  <SafeImage
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-neon">
              {product.brand ?? "FOOTBALL SHOP"}
            </span>
            {product.color && <span className="chip">{product.color}</span>}
          </div>

          <h1 className="mt-3 font-display text-2xl font-bold uppercase leading-tight text-slate-100 sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Rating value={product.rating} />
            <span
              className={cn(
                "flex items-center gap-1.5 text-xs font-semibold",
                outOfStock ? "text-danger" : "text-electric",
              )}
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  outOfStock ? "bg-danger" : "animate-glow-pulse bg-electric",
                )}
              />
              {outOfStock ? "Нет в наличии" : `В наличии: ${product.stock} шт.`}
            </span>
          </div>

          <div className="mt-6 flex items-end gap-3">
            <span className="font-display text-3xl font-extrabold text-neon">
              {formatPrice(product.price)}
            </span>
            {product.old_price && (
              <span className="pb-1 text-lg text-slate-500 line-through">
                {formatPrice(product.old_price)}
              </span>
            )}
          </div>

          {hasSizes && (
            <div className="mt-7">
              <div className="mb-3 flex items-center justify-between">
                <span className="label mb-0">Размер</span>
                {size && (
                  <span className="text-xs text-slate-400">Выбран: {size}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSize(item)}
                    className={cn(
                      "min-w-12 rounded-xl border px-3 py-2.5 text-sm font-bold transition",
                      size === item
                        ? "border-neon bg-neon text-night-950"
                        : "border-white/10 bg-white/5 text-slate-200 hover:border-neon/50 hover:text-neon",
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <QuantityStepper
              value={quantity}
              max={Math.max(1, product.stock)}
              onChange={setQuantity}
            />
            <button
              type="button"
              onClick={handleAdd}
              disabled={outOfStock || (hasSizes && !size) || addToCart.isPending}
              className="btn-primary flex-1"
            >
              <ShoppingBag className="h-4 w-4" />
              {outOfStock
                ? "Нет в наличии"
                : hasSizes && !size
                  ? "Выберите размер"
                  : "Добавить в корзину"}
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite.mutate(product.id)}
              className={cn(
                "btn px-4",
                isFavorite
                  ? "border border-neon/60 bg-neon/15 text-neon"
                  : "border border-white/10 bg-white/5 text-slate-300 hover:border-neon/50 hover:text-neon",
              )}
              aria-label="В избранное"
            >
              <Heart className="h-4 w-4" fill={isFavorite ? "currentColor" : "none"} />
            </button>
          </div>

          {hasSizes && !size && (
            <p className="mt-2 text-xs text-slate-500">
              Выберите размер, чтобы добавить товар в корзину.
            </p>
          )}

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Truck, text: "Доставка от 1 дня" },
              { icon: ShieldCheck, text: "Гарантия оригинала" },
              { icon: RotateCcw, text: "Возврат 14 дней" },
            ].map((item) => (
              <div
                key={item.text}
                className="flex items-center gap-2 rounded-xl border border-white/5 bg-night-850/60 px-3 py-3 text-xs text-slate-400"
              >
                <item.icon className="h-4 w-4 shrink-0 text-neon" />
                {item.text}
              </div>
            ))}
          </div>

          <div className="mt-8">
            <div className="flex gap-1 border-b border-white/5">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative px-4 py-3 text-sm font-semibold transition",
                    activeTab === tab.id
                      ? "text-neon"
                      : "text-slate-400 hover:text-slate-200",
                  )}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.span
                      layoutId="product-tab"
                      className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-neon"
                    />
                  )}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="pt-5 text-sm leading-relaxed text-slate-400"
              >
                {activeTab === "description" && (
                  <p className="whitespace-pre-line">
                    {product.description || "Описание скоро появится."}
                  </p>
                )}
                {activeTab === "specs" && (
                  <dl className="grid gap-2 sm:grid-cols-2">
                    <Spec label="Бренд" value={product.brand ?? "—"} />
                    <Spec label="Цвет" value={product.color ?? "—"} />
                    <Spec
                      label="Категория"
                      value={product.category?.name ?? "—"}
                    />
                    <Spec
                      label="Размеры"
                      value={product.sizes.length ? product.sizes.join(", ") : "—"}
                    />
                    <Spec label="Наличие" value={`${product.stock} шт.`} />
                    <Spec label="Артикул" value={`FS-${product.id}`} />
                  </dl>
                )}
                {activeTab === "delivery" && (
                  <ul className="flex flex-col gap-3">
                    <li className="flex gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-neon" />
                      Доставка по Москве — от 1 дня, по России — от 3 дней.
                    </li>
                    <li className="flex gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-neon" />
                      Бесплатная доставка при заказе от 5000 ₽.
                    </li>
                    <li className="flex gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-neon" />
                      Возврат и обмен в течение 14 дней при сохранении бирок.
                    </li>
                  </ul>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {(related?.length ?? 0) > 0 && (
        <Reveal className="mt-20">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-display text-xl font-bold uppercase text-slate-100 sm:text-2xl">
              Похожие товары
            </h2>
            <button
              type="button"
              onClick={() => navigate(`/catalog?category=${product.category?.slug ?? ""}`)}
              className="text-sm font-semibold text-slate-400 transition hover:text-neon"
            >
              Смотреть все
            </button>
          </div>
          <ProductGrid products={related ?? []} />
        </Reveal>
      )}
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-white/5 bg-night-850/60 px-4 py-3">
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="text-sm font-semibold text-slate-200">{value}</dd>
    </div>
  );
}
