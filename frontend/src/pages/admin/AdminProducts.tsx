import { AnimatePresence } from "framer-motion";
import { ImageOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";

import { Modal } from "@/components/ui/Modal";
import { PageLoader } from "@/components/ui/Spinner";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  useAdminCategories,
  useAdminProducts,
  useDeleteProduct,
  useSaveProduct,
} from "@/hooks/useAdmin";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import type { Product, ProductPayload } from "@/lib/types";
import { ProductForm } from "@/pages/admin/ProductForm";

export function AdminProducts() {
  const [search, setSearch] = useState("");
  const { data: products, isLoading } = useAdminProducts(search || undefined);
  const { data: categories } = useAdminCategories();
  const saveProduct = useSaveProduct();
  const deleteProduct = useDeleteProduct();

  const [editing, setEditing] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setModalOpen(true);
  };

  const handleSubmit = (payload: ProductPayload) => {
    saveProduct.mutate(
      { id: editing?.id, data: payload },
      { onSuccess: () => setModalOpen(false) },
    );
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold uppercase text-slate-100">
          Товары
        </h1>
        <button type="button" onClick={openCreate} className="btn-primary px-4 py-2.5">
          <Plus className="h-4 w-4" />
          Добавить товар
        </button>
      </div>

      <div className="relative mb-5 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Поиск по названию..."
          className="field pl-9"
        />
      </div>

      {isLoading ? (
        <PageLoader label="Загружаем товары" />
      ) : (
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-white/5 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Товар</th>
                <th className="px-5 py-3 font-semibold">Категория</th>
                <th className="px-5 py-3 font-semibold">Цена</th>
                <th className="px-5 py-3 font-semibold">Остаток</th>
                <th className="px-5 py-3 font-semibold">Статус</th>
                <th className="px-5 py-3 text-right font-semibold">Действия</th>
              </tr>
            </thead>
            <tbody>
              {(products ?? []).map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-night-900">
                        {product.image_url ? (
                          <SafeImage
                            src={product.image_url}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-slate-600">
                            <ImageOff className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="line-clamp-1 font-semibold text-slate-200">
                          {product.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {product.brand ?? "—"} · FS-{product.id}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-400">
                    {product.category?.name ?? "—"}
                  </td>
                  <td className="px-5 py-3 font-semibold text-neon">
                    {formatPrice(product.price)}
                  </td>
                  <td
                    className={cn(
                      "px-5 py-3 font-semibold",
                      product.stock <= 3 ? "text-amber-300" : "text-slate-300",
                    )}
                  >
                    {product.stock}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-bold",
                        product.is_active
                          ? "bg-electric/15 text-electric"
                          : "bg-white/5 text-slate-400",
                      )}
                    >
                      {product.is_active ? "Опубликован" : "Скрыт"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(product)}
                        className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-neon/50 hover:text-neon"
                        aria-label="Редактировать"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(product)}
                        className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-danger/50 hover:text-danger"
                        aria-label="Удалить"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {(products ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    Товары не найдены
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {modalOpen && (
          <Modal
            open
            onClose={() => setModalOpen(false)}
            title={editing ? "Редактировать товар" : "Новый товар"}
            size="lg"
          >
            <ProductForm
              initial={editing}
              categories={categories ?? []}
              submitting={saveProduct.isPending}
              onSubmit={handleSubmit}
              onCancel={() => setModalOpen(false)}
            />
          </Modal>
        )}

        {confirmDelete && (
          <Modal open onClose={() => setConfirmDelete(null)} title="Удалить товар?">
            <p className="text-sm text-slate-400">
              Товар «{confirmDelete.name}» будет удалён без возможности восстановления.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="btn-ghost"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct.mutate(confirmDelete.id);
                  setConfirmDelete(null);
                }}
                className="btn-danger"
              >
                Удалить
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
