import { ArrowLeft, CreditCard, Lock, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { SafeImage } from "@/components/ui/SafeImage";
import { PageLoader } from "@/components/ui/Spinner";
import { useCart } from "@/hooks/useCart";
import { useCreateOrder } from "@/hooks/useOrders";
import { formatPrice } from "@/lib/format";
import type { OrderCreatePayload } from "@/lib/types";
import { useAuthStore } from "@/store/auth";

const FREE_DELIVERY_THRESHOLD = 5000;
const DELIVERY_PRICE = 400;

export function CheckoutPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { data: cart, isLoading } = useCart();
  const createOrder = useCreateOrder();

  const [form, setForm] = useState<OrderCreatePayload>({
    full_name: "",
    phone: "",
    email: "",
    city: "Москва",
    address: "",
    comment: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        full_name: prev.full_name || user.full_name || "",
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);

  if (isLoading) return <PageLoader label="Готовим оформление" />;

  const items = cart?.items ?? [];
  if (items.length === 0) {
    return (
      <div className="container-x py-20 text-center">
        <p className="text-slate-400">Корзина пуста, оформлять нечего.</p>
        <Link to="/catalog" className="btn-primary mt-6">
          В каталог
        </Link>
      </div>
    );
  }

  const subtotal = cart?.total ?? 0;
  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_PRICE;
  const total = subtotal + delivery;

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.full_name.trim().length < 2) next.full_name = "Укажите имя";
    if (!/^[\d\s()+-]{5,}$/.test(form.phone)) next.phone = "Укажите телефон";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Укажите email";
    if (!form.city.trim()) next.city = "Укажите город";
    if (form.address.trim().length < 3) next.address = "Укажите адрес";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    createOrder.mutate(form, {
      onSuccess: (order) => navigate(`/order-success/${order.id}`),
    });
  };

  const setField = (field: keyof OrderCreatePayload, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="container-x py-10">
      <Link
        to="/cart"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-neon"
      >
        <ArrowLeft className="h-4 w-4" />
        Вернуться в корзину
      </Link>

      <h1 className="mb-8 font-display text-2xl font-bold uppercase text-slate-100 sm:text-3xl">
        Оформление заказа
      </h1>

      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-6">
          <section className="panel p-6">
            <h2 className="mb-5 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide text-slate-100">
              <Truck className="h-4 w-4 text-neon" />
              Данные получателя
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Имя и фамилия"
                value={form.full_name}
                error={errors.full_name}
                onChange={(value) => setField("full_name", value)}
                placeholder="Иван Футболистов"
                className="sm:col-span-2"
              />
              <Field
                label="Телефон"
                value={form.phone}
                error={errors.phone}
                onChange={(value) => setField("phone", value)}
                placeholder="+7 (900) 000-00-00"
              />
              <Field
                label="Email"
                value={form.email}
                error={errors.email}
                onChange={(value) => setField("email", value)}
                placeholder="you@mail.ru"
              />
              <Field
                label="Город"
                value={form.city}
                error={errors.city}
                onChange={(value) => setField("city", value)}
                placeholder="Москва"
              />
              <Field
                label="Адрес доставки"
                value={form.address}
                error={errors.address}
                onChange={(value) => setField("address", value)}
                placeholder="ул. Спортивная, д. 1, кв. 10"
                className="sm:col-span-2"
              />
              <div className="sm:col-span-2">
                <label className="label">Комментарий к заказу</label>
                <textarea
                  value={form.comment}
                  onChange={(event) => setField("comment", event.target.value)}
                  rows={3}
                  placeholder="Например: позвонить за час до доставки"
                  className="field resize-none"
                />
              </div>
            </div>
          </section>

          <section className="panel p-6">
            <h2 className="mb-5 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide text-slate-100">
              <CreditCard className="h-4 w-4 text-neon" />
              Оплата
            </h2>
            <div className="flex items-center gap-3 rounded-xl border border-neon/40 bg-neon/10 px-4 py-3">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-neon text-night-950">
                <Lock className="h-3 w-3" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-100">
                  Оплата при получении или онлайн
                </p>
                <p className="text-xs text-slate-400">
                  Менеджер свяжется с вами для подтверждения заказа.
                </p>
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <div className="panel p-6">
            <h2 className="font-display text-sm font-bold uppercase tracking-wide text-slate-100">
              Ваш заказ
            </h2>

            <ul className="mt-5 flex max-h-72 flex-col gap-4 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-night-900">
                    <SafeImage
                      src={item.product.image_url}
                      alt={item.product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-semibold text-slate-200">
                      {item.product.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.quantity} × {formatPrice(item.product.price)}
                      {item.size ? ` · ${item.size}` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-5 flex flex-col gap-3 border-t border-white/5 pt-5 text-sm">
              <div className="flex justify-between text-slate-400">
                <dt>Товары</dt>
                <dd className="text-slate-200">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-400">
                <dt>Доставка</dt>
                <dd className={delivery === 0 ? "text-electric" : "text-slate-200"}>
                  {delivery === 0 ? "Бесплатно" : formatPrice(delivery)}
                </dd>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-white/5 pt-4">
                <dt className="font-display text-sm font-bold uppercase text-slate-100">
                  Итого
                </dt>
                <dd className="font-display text-xl font-extrabold text-neon">
                  {formatPrice(total)}
                </dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={createOrder.isPending}
              className="btn-primary mt-6 w-full"
            >
              {createOrder.isPending ? "Оформляем..." : "Подтвердить заказ"}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  placeholder,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`field ${error ? "border-danger/60" : ""}`}
      />
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}
