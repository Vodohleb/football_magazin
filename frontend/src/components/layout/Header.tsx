import { AnimatePresence, motion } from "framer-motion";
import {
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { Logo } from "@/components/ui/Logo";
import { useCartCount } from "@/hooks/useCart";
import { useFavorites } from "@/hooks/useFavorites";
import { cn } from "@/lib/cn";
import { useAuthStore } from "@/store/auth";
import { useUiStore } from "@/store/ui";

const navLinks = [
  { to: "/catalog", label: "Каталог" },
  { to: "/catalog?sort=rating", label: "Хиты" },
  { to: "/#about", label: "О магазине" },
  { to: "/#delivery", label: "Доставка" },
];

export function Header() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const openCart = useUiStore((s) => s.openCart);
  const mobileNavOpen = useUiStore((s) => s.mobileNavOpen);
  const setMobileNav = useUiStore((s) => s.setMobileNav);
  const cartCount = useCartCount();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const { data: favorites } = useFavorites();
  const favoritesCount = favorites?.length ?? 0;

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    handler();
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    setMobileNav(false);
  }, [navigate, setMobileNav]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/catalog?q=${encodeURIComponent(trimmed)}` : "/catalog");
    setQuery("");
    setMobileNav(false);
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-night-900/95 backdrop-blur">
        <div className="container-x flex h-9 items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <span className="flex items-center gap-2">
            <Truck className="h-3.5 w-3.5 text-neon" />
            Бесплатная доставка от 5000 ₽
          </span>
          <span className="hidden items-center gap-2 sm:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-neon" />
            100% оригинальная экипировка
          </span>
          <a href="tel:+78005553535" className="transition hover:text-neon">
            +7 (800) 555-35-35
          </a>
        </div>
      </div>

      <div
        className={cn(
          "border-b transition-all duration-300",
          scrolled
            ? "border-white/5 bg-night-950/85 backdrop-blur-xl"
            : "border-transparent bg-night-950/40 backdrop-blur",
        )}
      >
        <div className="container-x flex h-[68px] items-center gap-4">
          <button
            type="button"
            className="rounded-lg p-2 text-slate-300 transition hover:text-neon lg:hidden"
            onClick={() => setMobileNav(!mobileNavOpen)}
            aria-label="Меню"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Logo />

          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/5 hover:text-neon"
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <form
            onSubmit={submitSearch}
            className="relative ml-auto hidden max-w-xs flex-1 md:block"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Поиск экипировки..."
              className="field py-2.5 pl-9"
            />
          </form>

          <div className="ml-auto flex items-center gap-1 md:ml-2">
            <button
              type="button"
              className="rounded-lg p-2.5 text-slate-300 transition hover:text-neon md:hidden"
              onClick={() => navigate("/catalog")}
              aria-label="Поиск"
            >
              <Search className="h-5 w-5" />
            </button>

            <Link
              to="/favorites"
              className="relative rounded-lg p-2.5 text-slate-300 transition hover:text-neon"
              aria-label="Избранное"
            >
              <Heart className="h-5 w-5" />
              {favoritesCount > 0 && <Badge>{favoritesCount}</Badge>}
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="relative rounded-lg p-2.5 text-slate-300 transition hover:text-neon"
              aria-label="Корзина"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && <Badge>{cartCount}</Badge>}
            </button>

            <Link
              to={isAuthenticated ? "/account" : "/login"}
              className="ml-1 flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-neon/50 hover:text-neon"
            >
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">
                {user?.full_name?.split(" ")[0] || (isAuthenticated ? "Кабинет" : "Войти")}
              </span>
            </Link>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileNavOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-b border-white/5 bg-night-950/95 backdrop-blur-xl lg:hidden"
          >
            <div className="container-x flex flex-col gap-1 py-4">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5 hover:text-neon"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-neon px-1 text-[10px] font-black text-night-950">
      {children}
    </span>
  );
}
