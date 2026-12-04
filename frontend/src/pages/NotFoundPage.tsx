import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-neon">404</p>
        <h1 className="mt-4 font-display text-xl font-bold uppercase text-slate-100">
          Страница не найдена
        </h1>
        <p className="mt-3 max-w-md text-sm text-slate-400">
          Похоже, мяч улетел за пределы поля. Вернитесь на главную или в каталог.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">
            На главную
          </Link>
          <Link to="/catalog" className="btn-ghost">
            В каталог
          </Link>
        </div>
      </div>
    </div>
  );
}
