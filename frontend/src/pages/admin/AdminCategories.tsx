import { AnimatePresence } from "framer-motion";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { Modal } from "@/components/ui/Modal";
import { PageLoader } from "@/components/ui/Spinner";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  useAdminCategories,
  useDeleteCategory,
  useSaveCategory,
} from "@/hooks/useAdmin";
import type { Category, CategoryPayload } from "@/lib/types";

const empty: CategoryPayload = {
  name: "",
  slug: "",
  description: "",
  image_url: null,
};

export function AdminCategories() {
  const { data: categories, isLoading } = useAdminCategories();
  const saveCategory = useSaveCategory();
  const deleteCategory = useDeleteCategory();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryPayload>(empty);
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null);

  useEffect(() => {
    if (editing) {
      setForm({
        name: editing.name,
        slug: editing.slug,
        description: editing.description,
        image_url: editing.image_url,
      });
    } else {
      setForm(empty);
    }
  }, [editing, modalOpen]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setModalOpen(true);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error("Укажите название категории");
      return;
    }
    saveCategory.mutate(
      {
        id: editing?.id,
        data: {
          ...form,
          name: form.name.trim(),
          slug: form.slug.trim() || form.name.trim(),
        },
      },
      { onSuccess: () => setModalOpen(false) },
    );
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold uppercase text-slate-100">
          Категории
        </h1>
        <button type="button" onClick={openCreate} className="btn-primary px-4 py-2.5">
          <Plus className="h-4 w-4" />
          Добавить категорию
        </button>
      </div>

      {isLoading ? (
        <PageLoader label="Загружаем категории" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {(categories ?? []).map((category) => (
            <div key={category.id} className="panel overflow-hidden">
              <div className="h-32 bg-night-900">
                <SafeImage
                  src={category.image_url}
                  alt={category.name}
                  className="h-full w-full object-cover opacity-80"
                />
              </div>
              <div className="p-4">
                <p className="font-display text-sm font-bold text-slate-100">
                  {category.name}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                  {category.description || "Без описания"}
                </p>
                <p className="mt-2 text-[11px] uppercase tracking-wide text-slate-600">
                  slug: {category.slug}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(category)}
                    className="btn-ghost flex-1 px-3 py-2 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Изменить
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(category)}
                    className="btn-danger px-3 py-2 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {modalOpen && (
          <Modal
            open
            onClose={() => setModalOpen(false)}
            title={editing ? "Редактировать категорию" : "Новая категория"}
          >
            <form onSubmit={submit} className="flex flex-col gap-4">
              <div>
                <label className="label">Название *</label>
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, name: event.target.value }))
                  }
                  className="field"
                  placeholder="Бутсы"
                />
              </div>
              <div>
                <label className="label">Slug (латиницей)</label>
                <input
                  value={form.slug}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, slug: event.target.value }))
                  }
                  className="field"
                  placeholder="butsy"
                />
              </div>
              <div>
                <label className="label">Описание</label>
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, description: event.target.value }))
                  }
                  rows={3}
                  className="field resize-none"
                />
              </div>
              <div>
                <label className="label">Изображение (URL)</label>
                <input
                  value={form.image_url ?? ""}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      image_url: event.target.value || null,
                    }))
                  }
                  className="field"
                  placeholder="/uploads/... или https://..."
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-ghost"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={saveCategory.isPending}
                  className="btn-primary"
                >
                  Сохранить
                </button>
              </div>
            </form>
          </Modal>
        )}

        {confirmDelete && (
          <Modal
            open
            onClose={() => setConfirmDelete(null)}
            title="Удалить категорию?"
          >
            <p className="text-sm text-slate-400">
              Категория «{confirmDelete.name}» будет удалена. Товары останутся без
              категории.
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
                  deleteCategory.mutate(confirmDelete.id);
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
