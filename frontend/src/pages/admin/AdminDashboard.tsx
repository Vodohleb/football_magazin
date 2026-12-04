import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import { PageLoader } from "@/components/ui/Spinner";
import { useAdminOrders, useAdminStats } from "@/hooks/useAdmin";
import { formatDate, formatPrice } from "@/lib/format";

export function AdminDashboard() {
  const { data: stats, isLoading } = useAdminStats();
  const { data: orders } = useAdminOrders();

  if (isLoading || !stats) return <PageLoader label="Загружаем статистику" />;

  const cards = [
    {
      label: "Выручка",
      value: formatPrice(stats.revenue),
      icon: DollarSign,
      accent: "text-neon",
    },
    {
      label: "Заказы",
      value: `${stats.orders}`,
      hint: `${stats.new_orders} новых`,
      icon: ShoppingCart,
      accent: "text-sky-300",
    },
    {
      label: "Товары",
      value: `${stats.products}`,
      hint: `${stats.low_stock} мало на складе`,
      icon: Package,
      accent: "text-electric",
    },
    {
      label: "Пользователи",
      value: `${stats.users}`,
      icon: Users,
      accent: "text-amber-300",
    },
  ];

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold uppercase text-slate-100">
        Обзор магазина
      </h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="panel p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {card.label}
              </span>
              <card.icon className={`h-5 w-5 ${card.accent}`} />
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold text-slate-100">
              {card.value}
            </p>
            {card.hint && (
              <p className="mt-1 text-xs text-slate-500">{card.hint}</p>
            )}
          </div>
        ))}
      </div>

      {stats.low_stock > 0 && (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          У {stats.low_stock} товаров остаток меньше 4 штук — стоит пополнить склад.
        </div>
      )}

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold uppercase tracking-wide text-slate-100">
            Последние заказы
          </h2>
          <Link
            to="/admin/orders"
            className="flex items-center gap-1 text-xs font-semibold text-slate-400 transition hover:text-neon"
          >
            Все заказы
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="panel overflow-hidden">
          {(orders ?? []).length === 0 ? (
            <p className="p-6 text-sm text-slate-500">Заказов пока нет.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/5 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">№</th>
                  <th className="px-5 py-3 font-semibold">Клиент</th>
                  <th className="px-5 py-3 font-semibold">Дата</th>
                  <th className="px-5 py-3 text-right font-semibold">Сумма</th>
                </tr>
              </thead>
              <tbody>
                {(orders ?? []).slice(0, 6).map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-white/5 last:border-0"
                  >
                    <td className="px-5 py-3 font-semibold text-slate-200">
                      #{order.id}
                    </td>
                    <td className="px-5 py-3 text-slate-400">
                      {order.full_name || order.email}
                    </td>
                    <td className="px-5 py-3 text-slate-400">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-5 py-3 text-right font-bold text-neon">
                      {formatPrice(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
