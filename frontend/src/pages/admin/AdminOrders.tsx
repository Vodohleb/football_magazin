import { ChevronDown, Package } from "lucide-react";
import { useState } from "react";

import { PageLoader } from "@/components/ui/Spinner";
import { SafeImage } from "@/components/ui/SafeImage";
import { useAdminOrders, useUpdateOrderStatus } from "@/hooks/useAdmin";
import { cn } from "@/lib/cn";
import { formatDate, formatPrice } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

const statuses: { value: OrderStatus; label: string }[] = [
  { value: "new", label: "Новый" },
  { value: "processing", label: "В обработке" },
  { value: "shipped", label: "Отправлен" },
  { value: "completed", label: "Завершён" },
  { value: "cancelled", label: "Отменён" },
];

const filters: { value: string; label: string }[] = [
  { value: "", label: "Все" },
  ...statuses.map((status) => ({ value: status.value, label: status.label })),
];

export function AdminOrders() {
  const [statusFilter, setStatusFilter] = useState("");
  const { data: orders, isLoading } = useAdminOrders(statusFilter || undefined);
  const updateStatus = useUpdateOrderStatus();
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold uppercase text-slate-100">
        Заказы
      </h1>

      <div className="mb-5 flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setStatusFilter(filter.value)}
            className={cn(
              "rounded-xl border px-4 py-2 text-xs font-bold uppercase tracking-wide transition",
              statusFilter === filter.value
                ? "border-neon bg-neon text-night-950"
                : "border-white/10 text-slate-400 hover:border-neon/50 hover:text-neon",
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <PageLoader label="Загружаем заказы" />
      ) : (orders ?? []).length === 0 ? (
        <div className="panel flex flex-col items-center gap-3 p-12 text-center">
          <Package className="h-8 w-8 text-night-600" />
          <p className="text-sm text-slate-500">Заказов нет</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {(orders ?? []).map((order) => (
            <div key={order.id} className="panel overflow-hidden">
              <div className="flex flex-wrap items-center gap-4 p-5">
                <button
                  type="button"
                  onClick={() =>
                    setExpanded(expanded === order.id ? null : order.id)
                  }
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  <span className="font-display text-sm font-bold text-slate-100">
                    №{order.id}
                  </span>
                  <span className="text-xs text-slate-500">
                    {order.full_name || order.email}
                  </span>
                  <span className="hidden text-xs text-slate-600 sm:inline">
                    {formatDate(order.created_at)}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-slate-500 transition",
                      expanded === order.id && "rotate-180 text-neon",
                    )}
                  />
                </button>

                <span className="font-display text-base font-bold text-neon">
                  {formatPrice(order.total)}
                </span>

                <select
                  value={order.status}
                  onChange={(event) =>
                    updateStatus.mutate({
                      id: order.id,
                      status: event.target.value as OrderStatus,
                    })
                  }
                  className="field w-auto py-2 text-xs"
                >
                  {statuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              {expanded === order.id && (
                <div className="border-t border-white/5 p-5">
                  <div className="grid gap-2 text-sm text-slate-400 sm:grid-cols-2">
                    <p>
                      <span className="text-slate-500">Телефон: </span>
                      {order.phone}
                    </p>
                    <p>
                      <span className="text-slate-500">Email: </span>
                      {order.email}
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

                  <ul className="mt-4 flex flex-col gap-3">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-night-900">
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
                        <span className="text-sm font-bold text-slate-200">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
