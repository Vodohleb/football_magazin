import { Heart, LogOut, Package, ShieldCheck, UserRound } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import { EmptyState } from "@/components/ui/EmptyState";
import { authApi } from "@/api/auth";
import { apiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export function AccountPage() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);
  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <div className="container-x py-16">
        <EmptyState
          title="Вы не авторизованы"
          action={
            <Link to="/login" className="btn-primary">
              Войти
            </Link>
          }
        />
      </div>
    );
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const updated = await authApi.updateMe({ full_name: fullName, phone });
      setUser(updated);
      toast.success("Профиль сохранён");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-x py-10">
      <h1 className="mb-8 font-display text-2xl font-bold uppercase text-slate-100 sm:text-3xl">
        Личный кабинет
      </h1>

      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <aside className="flex flex-col gap-3">
          <div className="panel p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neon/15 font-display text-lg font-bold text-neon">
                {(user.full_name || user.email).charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-slate-100">
                  {user.full_name || "Пользователь"}
                </p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
              </div>
            </div>
          </div>

          <Link to="/account/orders" className="panel flex items-center gap-3 p-4 transition hover:border-neon/30">
            <Package className="h-4 w-4 text-neon" />
            <span className="text-sm font-semibold text-slate-200">Мои заказы</span>
          </Link>
          <Link to="/favorites" className="panel flex items-center gap-3 p-4 transition hover:border-neon/30">
            <Heart className="h-4 w-4 text-neon" />
            <span className="text-sm font-semibold text-slate-200">Избранное</span>
          </Link>
          {user.is_admin && (
            <Link to="/admin" className="panel flex items-center gap-3 p-4 transition hover:border-neon/30">
              <ShieldCheck className="h-4 w-4 text-neon" />
              <span className="text-sm font-semibold text-slate-200">Админ-панель</span>
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="panel flex items-center gap-3 p-4 text-left transition hover:border-danger/40"
          >
            <LogOut className="h-4 w-4 text-danger" />
            <span className="text-sm font-semibold text-slate-200">Выйти</span>
          </button>
        </aside>

        <section className="panel p-6">
          <h2 className="mb-5 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide text-slate-100">
            <UserRound className="h-4 w-4 text-neon" />
            Профиль
          </h2>
          <form onSubmit={save} className="grid max-w-lg gap-4">
            <div>
              <label className="label">Имя и фамилия</label>
              <input
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="field"
                placeholder="Иван Футболистов"
              />
            </div>
            <div>
              <label className="label">Телефон</label>
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="field"
                placeholder="+7 (900) 000-00-00"
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input value={user.email} disabled className="field opacity-60" />
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto">
              {saving ? "Сохраняем..." : "Сохранить изменения"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
