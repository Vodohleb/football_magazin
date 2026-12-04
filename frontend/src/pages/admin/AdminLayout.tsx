import {
  ArrowLeft,
  FolderTree,
  LayoutDashboard,
  Package,
  ShoppingCart,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

import { cn } from "@/lib/cn";

const links = [
  { to: "/admin", label: "Обзор", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Товары", icon: Package, end: false },
  { to: "/admin/categories", label: "Категории", icon: FolderTree, end: false },
  { to: "/admin/orders", label: "Заказы", icon: ShoppingCart, end: false },
];

export function AdminLayout() {
  return (
    <div className="container-x py-8">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <div className="panel p-4">
            <p className="px-3 pb-3 font-display text-xs font-bold uppercase tracking-widest text-neon">
              Админ-панель
            </p>
            <nav className="flex flex-col gap-1">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                      isActive
                        ? "bg-neon/15 text-neon"
                        : "text-slate-400 hover:bg-white/5 hover:text-slate-100",
                    )
                  }
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </NavLink>
              ))}
              <NavLink
                to="/"
                className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-white/5 hover:text-slate-200"
              >
                <ArrowLeft className="h-4 w-4" />
                На сайт
              </NavLink>
            </nav>
          </div>
        </aside>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
