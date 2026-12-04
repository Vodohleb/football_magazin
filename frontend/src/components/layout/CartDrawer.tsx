import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag, Trash2, X } from "lucide-react";
import { Link } from "react-router-dom";

import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { SafeImage } from "@/components/ui/SafeImage";
import { Spinner } from "@/components/ui/Spinner";
import {
  useCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from "@/hooks/useCart";
import { formatPrice } from "@/lib/format";
import { useAuthStore } from "@/store/auth";
import { useUiStore } from "@/store/ui";

export function CartDrawer() {
  const cartOpen = useUiStore((s) => s.cartOpen);
  const closeCart = useUiStore((s) => s.closeCart);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: cart, isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  const items = cart?.items ?? [];

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          className="fixed inset-0 z-[70]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-night-950/80 backdrop-blur-sm"
            onClick={closeCart}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 260 }}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-night-900"
          >
            <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
              <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide text-slate-100">
                <ShoppingBag className="h-4 w-4 text-neon" />
                Корзина
                {cart && cart.count > 0 && (
                  <span className="rounded-full bg-neon/15 px-2 py-0.5 text-xs text-neon">
                    {cart.count}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="rounded-lg p-2 text-slate-400 transition hover:text-neon"
                aria-label="Закрыть корзину"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {!isAuthenticated ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <ShoppingBag className="h-10 w-10 text-night-600" />
                  <p className="text-sm text-slate-400">
                    Войдите в аккаунт, чтобы увидеть корзину
                  </p>
                  <Link to="/login" onClick={closeCart} className="btn-primary">
                    Войти
                  </Link>
                </div>
              ) : isLoading ? (
                <div className="flex h-40 items-center justify-center">
                  <Spinner className="h-6 w-6" />
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <ShoppingBag className="h-10 w-10 text-night-600" />
                  <p className="text-sm text-slate-400">Корзина пока пуста</p>
                  <Link to="/catalog" onClick={closeCart} className="btn-ghost">
                    В каталог
                  </Link>
                </div>
              ) : (
                <ul className="flex flex-col gap-4">
                  {items.map((item) => (
                    <motion.li
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      className="flex gap-3 rounded-2xl border border-white/5 bg-night-850/70 p-3"
                    >
                      <Link
                        to={`/product/${item.product.slug}`}
                        onClick={closeCart}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-night-900"
                      >
                        <SafeImage
                          src={item.product.image_url}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <Link
                          to={`/product/${item.product.slug}`}
                          onClick={closeCart}
                          className="line-clamp-2 text-sm font-semibold text-slate-100 transition hover:text-neon"
                        >
                          {item.product.name}
                        </Link>
                        <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                          {item.size && <span>Размер: {item.size}</span>}
                          {item.product.brand && <span>· {item.product.brand}</span>}
                        </div>
                        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                          <QuantityStepper
                            size="sm"
                            value={item.quantity}
                            max={Math.max(1, item.product.stock)}
                            onChange={(quantity) =>
                              updateItem.mutate({ itemId: item.id, quantity })
                            }
                          />
                          <div className="text-right">
                            <p className="font-display text-sm font-bold text-neon">
                              {formatPrice(item.product.price * item.quantity)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem.mutate(item.id)}
                            className="rounded-lg p-2 text-slate-500 transition hover:text-danger"
                            aria-label="Удалить"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>

            {isAuthenticated && items.length > 0 && (
              <div className="border-t border-white/5 px-5 py-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-slate-400">Итого</span>
                  <span className="font-display text-xl font-bold text-neon">
                    {formatPrice(cart?.total ?? 0)}
                  </span>
                </div>
                <Link
                  to="/checkout"
                  onClick={closeCart}
                  className="btn-primary w-full"
                >
                  Оформить заказ
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/cart"
                  onClick={closeCart}
                  className="mt-2 block text-center text-xs font-semibold text-slate-400 transition hover:text-neon"
                >
                  Перейти в корзину
                </Link>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
