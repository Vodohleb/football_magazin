import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { EmptyState } from "@/components/ui/EmptyState";
import { SafeImage } from "@/components/ui/SafeImage";
import { PageLoader } from "@/components/ui/Spinner";
import { useCart, useRemoveCartItem, useUpdateCartItem } from "@/hooks/useCart";
import { formatPrice } from "@/lib/format";
import { useAuthStore } from "@/store/auth";

const FREE_DELIVERY_THRESHOLD = 5000;
const DELIVERY_PRICE = 400;

export function CartPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: cart, isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  if (!isAuthenticated) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Нужно войти в аккаунт"
          description="Корзина привязана к вашему профилю. Войдите или зарегистрируйтесь, чтобы продолжить."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/login" className="btn-primary">
                Войти
              </Link>
              <Link to="/register" className="btn-ghost">
                Регистрация
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  if (isLoading) return <PageLoader label="Загружаем корзину" />;

  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Корзина пуста"
          description="Добавьте товары из каталога, чтобы оформить заказ."
          action={
            <Link to="/catalog" className="btn-primary">
              Перейти в каталог
            </Link>
          }
        />
      </div>
    );
  }

  const subtotal = cart?.total ?? 0;
  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_PRICE;

  return (
    <div className="container-x py-10">
      <h1 className="mb-8 font-display text-2xl font-bold uppercase text-slate-100 sm:text-3xl">
        Корзина
        <span className="ml-3 align-middle text-sm font-semibold normal-case text-slate-500">
          {cart?.count} товар(ов)
        </span>
      </h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <ul className="flex flex-col gap-4">
          {items.map((item) => (
            <li
              key={item.id}
              className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
            >
              <Link
                to={`/product/${item.product.slug}`}
                className="h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-night-900"
              >
                <SafeImage
                  src={item.product.image_url}
                  alt={item.product.name}
                  className="h-full w-full object-cover transition hover:scale-105"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  to={`/product/${item.product.slug}`}
                  className="font-display text-sm font-semibold text-slate-100 transition hover:text-neon"
                >
                  {item.product.name}
                </Link>
                <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500">
                  {item.product.brand && <span>{item.product.brand}</span>}
                  {item.size && <span>Размер: {item.size}</span>}
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-300">
                  {formatPrice(item.product.price)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <QuantityStepper
                  value={item.quantity}
                  max={Math.max(1, item.product.stock)}
                  onChange={(quantity) =>
                    updateItem.mutate({ itemId: item.id, quantity })
                  }
                />
                <div className="flex items-center gap-3">
                  <span className="font-display text-base font-bold text-neon">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem.mutate(item.id)}
                    className="rounded-lg p-2 text-slate-500 transition hover:text-danger"
                    aria-label="Удалить товар"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <div className="panel p-6">
            <h2 className="font-display text-sm font-bold uppercase tracking-wide text-slate-100">
              Итог заказа
            </h2>
            <dl className="mt-5 flex flex-col gap-3 text-sm">
              <div className="flex justify-between text-slate-400">
                <dt>Товары</dt>
                <dd className="text-slate-200">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-400">
                <dt>Доставка</dt>
                <dd className={delivery === 0 ? "text-electric" : "text-slate-200"}>
                  {delivery === 0 ? "Бесплатно" : formatPrice(delivery)}
                </dd>
              </div>
              {delivery > 0 && (
                <p className="rounded-xl border border-white/5 bg-night-850/60 px-3 py-2 text-xs text-slate-500">
                  До бесплатной доставки не хватает{" "}
                  <span className="text-neon">
                    {formatPrice(FREE_DELIVERY_THRESHOLD - subtotal)}
                  </span>
                </p>
              )}
              <div className="mt-2 flex items-center justify-between border-t border-white/5 pt-4">
                <dt className="font-display text-sm font-bold uppercase text-slate-100">
                  К оплате
                </dt>
                <dd className="font-display text-xl font-extrabold text-neon">
                  {formatPrice(subtotal + delivery)}
                </dd>
              </div>
            </dl>

            <Link to="/checkout" className="btn-primary mt-6 w-full">
              Оформить заказ
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/catalog"
              className="mt-3 block text-center text-xs font-semibold text-slate-400 transition hover:text-neon"
            >
              Продолжить покупки
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
