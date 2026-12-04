import { AnimatePresence, motion } from "framer-motion";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import { EmptyState } from "@/components/ui/EmptyState";
import { SafeImage } from "@/components/ui/SafeImage";
import { PageLoader } from "@/components/ui/Spinner";
import { Rating } from "@/components/ui/Rating";
import { useAddToCart } from "@/hooks/useCart";
import { useFavorites, useToggleFavorite } from "@/hooks/useFavorites";
import { formatPrice } from "@/lib/format";
import { useAuthStore } from "@/store/auth";

export function FavoritesPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: favorites, isLoading } = useFavorites();
  const toggleFavorite = useToggleFavorite();
  const addToCart = useAddToCart();

  if (!isAuthenticated) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon={<Heart className="h-6 w-6" />}
          title="Войдите в аккаунт"
          description="Избранное хранится в вашем профиле."
          action={
            <Link to="/login" className="btn-primary">
              Войти
            </Link>
          }
        />
      </div>
    );
  }

  if (isLoading) return <PageLoader label="Загружаем избранное" />;

  const items = favorites ?? [];

  return (
    <div className="container-x py-10">
      <h1 className="mb-8 font-display text-2xl font-bold uppercase text-slate-100 sm:text-3xl">
        Избранное
        <span className="ml-3 align-middle text-sm font-semibold normal-case text-slate-500">
          {items.length}
        </span>
      </h1>

      {items.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-6 w-6" />}
          title="Пока ничего не добавлено"
          description="Нажимайте на сердечко у товара, чтобы сохранить его здесь."
          action={
            <Link to="/catalog" className="btn-primary">
              В каталог
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence>
            {items.map((favorite) => (
              <motion.div
                key={favorite.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="panel group relative flex flex-col overflow-hidden"
              >
                <Link
                  to={`/product/${favorite.product.slug}`}
                  className="aspect-square overflow-hidden bg-night-900"
                >
                  <SafeImage
                    src={favorite.product.image_url}
                    alt={favorite.product.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => toggleFavorite.mutate(favorite.product_id)}
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-neon/60 bg-neon/20 text-neon backdrop-blur transition hover:bg-danger/30 hover:text-danger"
                  aria-label="Убрать из избранного"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <Rating value={favorite.product.rating} showValue={false} />
                  <Link
                    to={`/product/${favorite.product.slug}`}
                    className="line-clamp-2 font-display text-sm font-semibold text-slate-100 transition hover:text-neon"
                  >
                    {favorite.product.name}
                  </Link>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <span className="font-display text-base font-bold text-neon">
                      {formatPrice(favorite.product.price)}
                    </span>
                    <button
                      type="button"
                      disabled={favorite.product.stock <= 0}
                      onClick={() =>
                        addToCart.mutate({
                          product_id: favorite.product_id,
                          quantity: 1,
                        })
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-neon text-night-950 transition hover:bg-neon-soft disabled:bg-night-600 disabled:text-slate-400"
                      aria-label="В корзину"
                    >
                      <ShoppingBag className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
