import { Lock, Mail, User as UserIcon } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

import { AuthShell } from "@/pages/LoginPage";
import { apiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export function RegisterPage() {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 6) {
      toast.error("Пароль должен быть не короче 6 символов");
      return;
    }
    setLoading(true);
    try {
      await register(email, password, fullName);
      toast.success("Аккаунт создан!");
      navigate("/account", { replace: true });
    } catch (error) {
      toast.error(apiErrorMessage(error, "Не удалось зарегистрироваться"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Регистрация"
      subtitle="Создайте аккаунт, чтобы покупать быстрее и отслеживать заказы."
      footer={
        <>
          Уже есть аккаунт?{" "}
          <Link to="/login" className="link-neon font-semibold">
            Войти
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label className="label">Имя и фамилия</label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Иван Футболистов"
              className="field pl-10"
            />
          </div>
        </div>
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
              placeholder="Минимум 6 символов"
              className="field pl-10"
            />
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary mt-2 w-full">
          {loading ? "Создаём..." : "Создать аккаунт"}
        </button>
      </form>
    </AuthShell>
  );
}
