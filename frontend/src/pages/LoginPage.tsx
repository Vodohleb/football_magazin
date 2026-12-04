import { Lock, Mail, User as UserIcon } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { apiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Добро пожаловать!");
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? "/account", { replace: true });
    } catch (error) {
      toast.error(apiErrorMessage(error, "Не удалось войти"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Вход"
      subtitle="Войдите, чтобы управлять корзиной, заказами и избранным."
      footer={
        <>
          Нет аккаунта?{" "}
          <Link to="/register" className="link-neon font-semibold">
            Зарегистрироваться
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@mail.ru"
              className="field pl-10"
            />
          </div>
        </div>
        <div>
          <label className="label">Пароль</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              className="field pl-10"
            />
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary mt-2 w-full">
          {loading ? "Входим..." : "Войти"}
        </button>
        <p className="rounded-xl border border-white/5 bg-night-850/60 px-4 py-3 text-xs text-slate-500">
          Демо-доступ: <span className="text-slate-300">user@football.shop</span> /{" "}
          <span className="text-slate-300">user12345</span>
        </p>
      </form>
    </AuthShell>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="container-x grid place-items-center py-16">
      <div className="panel w-full max-w-md p-8">
        <div className="mb-7 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-neon/15 text-neon">
            <UserIcon className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold uppercase text-slate-100">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
        </div>
        {children}
        <p className="mt-6 text-center text-xs text-slate-500">{footer}</p>
      </div>
    </div>
  );
}
