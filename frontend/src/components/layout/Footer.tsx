import { Instagram, Send, Youtube } from "lucide-react";
import { Link } from "react-router-dom";

import { Logo } from "@/components/ui/Logo";

const columns = [
  {
    title: "Магазин",
    links: [
      { label: "Каталог", to: "/catalog" },
      { label: "Хиты продаж", to: "/catalog?sort=rating" },
      { label: "Избранное", to: "/favorites" },
      { label: "Корзина", to: "/cart" },
    ],
  },
  {
    title: "Помощь",
    links: [
      { label: "Доставка", to: "/#delivery" },
      { label: "Оплата", to: "/#delivery" },
      { label: "Возврат", to: "/#about" },
      { label: "Размерная сетка", to: "/#about" },
    ],
  },
  {
    title: "Аккаунт",
    links: [
      { label: "Войти", to: "/login" },
      { label: "Регистрация", to: "/register" },
      { label: "Мои заказы", to: "/account/orders" },
      { label: "Профиль", to: "/account" },
    ],
  },
];

export function Footer() {
  return (
    <footer id="contacts" className="mt-20 border-t border-white/5 bg-night-950">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            FOOTBALL SHOP — экипировка для тех, кто не выходит с поля. Футболки,
            бутсы, мячи и вратарская экипировка от мировых брендов.
          </p>
          <div className="mt-5 flex gap-3">
            {[Instagram, Youtube, Send].map((Icon, index) => (
              <a
                key={index}
                href="#contacts"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-slate-400 transition hover:border-neon/50 hover:text-neon"
                aria-label="Соцсеть"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wide text-slate-100">
              {column.title}
            </h4>
            <ul className="mt-4 flex flex-col gap-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-400 transition hover:text-neon"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/5">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} FOOTBALL SHOP. Все права защищены.</p>
          <p>Москва, ул. Спортивная, 1 · +7 (800) 555-35-35</p>
        </div>
      </div>
    </footer>
  );
}
