import { ChevronDown, Package } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { EmptyState } from "@/components/ui/EmptyState";
import { SafeImage } from "@/components/ui/SafeImage";
import { PageLoader } from "@/components/ui/Spinner";
import { useMyOrders } from "@/hooks/useOrders";
import { cn } from "@/lib/cn";
import { formatDate, formatPrice } from "@/lib/format";
import type { Order } from "@/lib/types";

const statusStyles: Record<string, string> = {
  new: "bg-neon/15 text-neon",
  processing: "bg-amber-400/15 text-amber-300",
  shipped: "bg-sky-400/15 text-sky-300",
  completed: "bg-electric/15 text-electric",
  cancelled: "bg-danger/15 text-danger",
};

const statusLabels: Record<string, string> = {
  new: "Новый",
  processing: "В обработке",
  shipped: "Отправлен",
  completed: "Завершён",
  cancelled: "Отменён",
};

export function OrdersPage() {
  const { data: orders, isLoading } = useMyOrders();

  if (isLoading) return <PageLoader label="Загружаем заказы" />;

  const list = orders ?? [];

  return (
    <div className="container-x py-10">
      <h1 className="mb-8 font-display text-2xl font-bold uppercase text-slate-100 sm:text-3xl">
        Мои заказы
      </h1>

      {list.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="Заказов пока нет"
          description="Оформите первый заказ — он появится здесь."
          action={
            <Link to="/catalog" className="btn-primary">
              В каталог
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
          {list.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="panel overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full flex-wrap items-center gap-4 p-5 text-left transition hover:bg-white/[0.02]"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-neon/10 text-neon">
            <Package className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-sm font-bold text-slate-100">
              Заказ №{order.id}
            </p>
            <p className="text-xs text-slate-500">{formatDate(order.created_at)}</p>
          </div>
        </div>

        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-bold",
            statusStyles[order.status] ?? "bg-white/5 text-slate-300",
          )}
        >
          {statusLabels[order.status] ?? order.status}
        </span>

        <div className="ml-auto flex items-center gap-4">
          <span className="text-xs text-slate-500">{order.items.length} поз.</span>
          <span className="font-display text-base font-bold text-neon">
            {formatPrice(order.total)}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-slate-400 transition",
              open && "rotate-180 text-neon",
            )}
          />
        </div>
      </button>

      {open && (
        <div className="border-t border-white/5 p-5">
          <ul className="flex flex-col gap-3">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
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
              </li>
            ))}
          </ul>

          <div className="mt-5 grid gap-2 border-t border-white/5 pt-4 text-sm text-slate-400 sm:grid-cols-2">
            <p>
              <span className="text-slate-500">Получатель: </span>
              {order.full_name}
            </p>
            <p>
              <span className="text-slate-500">Телефон: </span>
              {order.phone}
            </p>
            <p className="sm:col-span-2">
              <span className="text-slate-500">Адрес: </span>
              {order.city}, {order.address}
            </p>
            {order.comment && (
              <p className="sm:col-span-2">
                <span className="text-slate-500">Комментарий: </span>
                {order.comment}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
