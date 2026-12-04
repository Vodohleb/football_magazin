import { motion } from "framer-motion";
import { Heart, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Rating } from "@/components/ui/Rating";
import { SafeImage } from "@/components/ui/SafeImage";
import { useAddToCart } from "@/hooks/useCart";
import { useFavoriteIds, useToggleFavorite } from "@/hooks/useFavorites";
import { cn } from "@/lib/cn";
import { discountPercent, formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();
  const favoriteIds = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();
  const addToCart = useAddToCart();

  const isFavorite = favoriteIds.has(product.id);
  const discount = discountPercent(product.price, product.old_price);
  const secondImage = product.gallery?.[0];
  const hasSizes = product.sizes.length > 0;

  const handleCart = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (hasSizes) {
      navigate(`/product/${product.slug}`);
      return;
    }
    addToCart.mutate({ product_id: product.id, quantity: 1 });
  };

  const handleFavorite = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite.mutate(product.id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.3) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link
        to={`/product/${product.slug}`}
        className="group panel relative flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:border-neon/30 hover:shadow-card"
      >
        <div className="relative aspect-square overflow-hidden bg-night-900">
          <SafeImage
            src={hovered && secondImage ? secondImage : product.image_url}
            alt={product.name}
            className={cn(
              "h-full w-full object-cover transition duration-700",
              hovered ? "scale-110" : "scale-100",
            )}
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night-950/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />

          <div className="absolute left-3 top-3 flex flex-col gap-2">
            {discount !== null && (
              <span className="rounded-lg bg-danger px-2 py-1 text-[11px] font-black uppercase tracking-wide text-white">
                -{discount}%
              </span>
            )}
            {product.is_featured && (
              <span className="rounded-lg bg-neon px-2 py-1 text-[11px] font-black uppercase tracking-wide text-night-950">
                Хит
              </span>
            )}
            {product.stock === 0 && (
              <span className="rounded-lg bg-night-700 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-300">
                Нет в наличии
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleFavorite}
            aria-label="В избранное"
            className={cn(
              "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur transition",
              isFavorite
                ? "border-neon/60 bg-neon/20 text-neon"
                : "border-white/10 bg-night-950/60 text-slate-300 hover:border-neon/50 hover:text-neon",
            )}
          >
            <Heart className="h-4 w-4" fill={isFavorite ? "currentColor" : "none"} />
          </button>

          <button
            type="button"
            onClick={handleCart}
            disabled={product.stock === 0 || addToCart.isPending}
            className="absolute inset-x-3 bottom-3 flex translate-y-3 items-center justify-center gap-2 rounded-xl bg-neon py-2.5 text-xs font-bold uppercase tracking-wide text-night-950 opacity-0 transition duration-300 hover:bg-neon-soft disabled:cursor-not-allowed disabled:bg-night-600 disabled:text-slate-400 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <ShoppingCart className="h-4 w-4" />
            {product.stock === 0 ? "Нет в наличии" : hasSizes ? "Выбрать размер" : "В корзину"}
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
              {product.brand ?? product.category?.name ?? "Футбол"}
            </span>
            <Rating value={product.rating} showValue={false} />
          </div>

          <h3 className="line-clamp-2 font-display text-sm font-semibold leading-snug text-slate-100 transition group-hover:text-neon">
            {product.name}
          </h3>

          <div className="mt-auto flex items-end justify-between gap-2 pt-2">
            <div className="flex flex-col">
              {product.old_price && (
                <span className="text-xs text-slate-500 line-through">
                  {formatPrice(product.old_price)}
                </span>
              )}
              <span className="font-display text-base font-bold text-neon">
                {formatPrice(product.price)}
              </span>
            </div>
            {product.color && (
              <span className="text-[11px] text-slate-500">{product.color}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
