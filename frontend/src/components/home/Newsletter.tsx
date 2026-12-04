import { useState } from "react";
import toast from "react-hot-toast";

import { Reveal } from "@/components/ui/Reveal";

export function Newsletter() {
  const [email, setEmail] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Введите корректный email");
      return;
    }
    toast.success("Спасибо! Промокод отправим на почту");
    setEmail("");
  };

  return (
    <section className="container-x py-16">
      <Reveal>
        <div className="panel relative overflow-hidden px-6 py-12 sm:px-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-neon/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-electric/10 blur-3xl" />

          <div className="relative grid items-center gap-8 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl font-bold uppercase leading-tight text-slate-100 sm:text-3xl">
                Скидка <span className="text-neon">10%</span> на первый заказ
              </h2>
              <p className="mt-3 max-w-md text-sm text-slate-400">
                Подпишитесь на рассылку — расскажем о новинках, распродажах и
                пришлём промокод на первую покупку.
              </p>
            </div>

            <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Ваш email"
                className="field flex-1"
              />
              <button type="submit" className="btn-primary shrink-0">
                Получить промокод
              </button>
            </form>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
