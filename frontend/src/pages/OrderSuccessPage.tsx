import { motion } from "framer-motion";
import { CheckCircle2, PackageCheck } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { EmptyState } from "@/components/ui/EmptyState";
import { SafeImage } from "@/components/ui/SafeImage";
import { PageLoader } from "@/components/ui/Spinner";
import { useOrder } from "@/hooks/useOrders";
import { formatDate, formatPrice } from "@/lib/format";

const statusLabels: Record<string, string> = {
  new: "Новый",
  processing: "В обработке",
  shipped: "Отправлен",
  completed: "Завершён",
  cancelled: "Отменён",
};

export function OrderSuccessPage() {
  const { id } = useParams();
  const { data: order, isLoading, isError } = useOrder(id ? Number(id) : undefined);

  if (isLoading) return <PageLoader label="Загружаем заказ" />;

  if (isError || !order) {
    return (
      <div className="container-x py-20">
        <EmptyState
          title="Заказ не найден"
          description="Проверьте номер заказа в личном кабинете."
          action={
            <Link to="/account/orders" className="btn-primary">
              Мои заказы
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-x py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="panel mx-auto max-w-3xl p-8 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 14, delay: 0.1 }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-neon/15 text-neon"
        >
          <CheckCircle2 className="h-8 w-8" />
        </motion.div>

        <h1 className="mt-5 font-display text-2xl font-bold uppercase text-slate-100">
          Заказ №{order.id} оформлен!
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          Спасибо за покупку. Мы отправили подтверждение на{" "}
          <span className="text-slate-200">{order.email}</span> и свяжемся с вами
          для подтверждения.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs">
          <span className="chip">
            <PackageCheck className="h-3.5 w-3.5 text-neon" />
            Статус: {statusLabels[order.status] ?? order.status}
          </span>
          <span className="chip">{formatDate(order.created_at)}</span>
        </div>

        <div className="mt-8 text-left">
          <h2 className="mb-4 font-display text-sm font-bold uppercase tracking-wide text-slate-100">
            Состав заказа
          </h2>
          <ul className="flex flex-col gap-3">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-white/5 bg-night-850/60 p-3"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-night-900">
                  <SafeImage
                    src={item.product_image}
                    alt={item.product_name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-semibold text-slate-200">
                    {item.product_name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.quantity} × {formatPrice(item.price)}
                    {item.size ? ` · размер ${item.size}` : ""}
                  </p>
                </div>
                <span className="text-sm font-bold text-neon">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-col gap-1 border-t border-white/5 pt-5 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>Доставка</span>
              <span className="text-slate-200">
                {order.city}, {order.address}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="font-display text-sm font-bold uppercase text-slate-100">
                Итого
              </span>
              <span className="font-display text-xl font-extrabold text-neon">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/catalog" className="btn-primary">
            Продолжить покупки
          </Link>
          <Link to="/account/orders" className="btn-ghost">
            Мои заказы
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
