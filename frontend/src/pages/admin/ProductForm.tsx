import { ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { adminApi } from "@/api/admin";
import { SafeImage } from "@/components/ui/SafeImage";
import { apiErrorMessage } from "@/lib/api";
import type { Category, Product, ProductPayload } from "@/lib/types";

interface ProductFormProps {
  initial?: Product | null;
  categories: Category[];
  submitting: boolean;
  onSubmit: (payload: ProductPayload) => void;
  onCancel: () => void;
}

type FormState = {
  name: string;
  brand: string;
  price: string;
  old_price: string;
  category_id: string;
  color: string;
  stock: string;
  rating: string;
  sizes: string;
  description: string;
  image_url: string;
  gallery: string;
  is_featured: boolean;
  is_active: boolean;
};

const emptyForm: FormState = {
  name: "",
  brand: "",
  price: "",
  old_price: "",
  category_id: "",
  color: "",
  stock: "0",
  rating: "0",
  sizes: "",
  description: "",
  image_url: "",
  gallery: "",
  is_featured: false,
  is_active: true,
};

export function ProductForm({
  initial,
  categories,
  submitting,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initial) {
      setForm({
        name: initial.name,
        brand: initial.brand ?? "",
        price: String(initial.price),
        old_price: initial.old_price ? String(initial.old_price) : "",
        category_id: initial.category_id ? String(initial.category_id) : "",
        color: initial.color ?? "",
        stock: String(initial.stock),
        rating: String(initial.rating),
        sizes: initial.sizes.join(", "),
        description: initial.description,
        image_url: initial.image_url ?? "",
        gallery: (initial.gallery ?? []).join("\n"),
        is_featured: initial.is_featured,
        is_active: initial.is_active,
      });
    } else {
      setForm(emptyForm);
    }
  }, [initial]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const upload = async (file: File, target: "image_url" | "gallery") => {
    setUploading(true);
    try {
      const { url } = await adminApi.uploadImage(file);
      if (target === "image_url") {
        set("image_url", url);
      } else {
        setForm((prev) => ({
          ...prev,
          gallery: prev.gallery ? `${prev.gallery}\n${url}` : url,
        }));
      }
      toast.success("Изображение загружено");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Не удалось загрузить изображение"));
    } finally {
      setUploading(false);
    }
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error("Укажите название товара");
      return;
    }
    if (!form.price) {
      toast.error("Укажите цену");
      return;
    }
    onSubmit({
      name: form.name.trim(),
      brand: form.brand.trim() || null,
      price: Number(form.price),
      old_price: form.old_price ? Number(form.old_price) : null,
      category_id: form.category_id ? Number(form.category_id) : null,
      color: form.color.trim() || null,
      stock: Number(form.stock) || 0,
      rating: Number(form.rating) || 0,
      sizes: form.sizes
        .split(",")
        .map((size) => size.trim())
        .filter(Boolean),
      description: form.description,
      image_url: form.image_url || null,
      gallery: form.gallery
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      is_featured: form.is_featured,
      is_active: form.is_active,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">Название *</label>
          <input
            value={form.name}
            onChange={(event) => set("name", event.target.value)}
            className="field"
            placeholder="Игровая футболка"
          />
        </div>

        <div>
          <label className="label">Бренд</label>
          <input
            value={form.brand}
            onChange={(event) => set("brand", event.target.value)}
            className="field"
            placeholder="Nike"
          />
        </div>

        <div>
          <label className="label">Категория</label>
          <select
            value={form.category_id}
            onChange={(event) => set("category_id", event.target.value)}
            className="field"
          >
            <option value="">Без категории</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Цена, ₽ *</label>
          <input
            type="number"
            value={form.price}
            onChange={(event) => set("price", event.target.value)}
            className="field"
            placeholder="7490"
          />
        </div>

        <div>
          <label className="label">Старая цена, ₽</label>
          <input
            type="number"
            value={form.old_price}
            onChange={(event) => set("old_price", event.target.value)}
            className="field"
            placeholder="8990"
          />
        </div>

        <div>
          <label className="label">Остаток, шт.</label>
          <input
            type="number"
            value={form.stock}
            onChange={(event) => set("stock", event.target.value)}
            className="field"
          />
        </div>

        <div>
          <label className="label">Рейтинг (0–5)</label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="5"
            value={form.rating}
            onChange={(event) => set("rating", event.target.value)}
            className="field"
          />
        </div>

        <div>
          <label className="label">Цвет</label>
          <input
            value={form.color}
            onChange={(event) => set("color", event.target.value)}
            className="field"
            placeholder="Красный"
          />
        </div>

        <div>
          <label className="label">Размеры (через запятую)</label>
          <input
            value={form.sizes}
            onChange={(event) => set("sizes", event.target.value)}
            className="field"
            placeholder="S, M, L, XL"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="label">Описание</label>
          <textarea
            value={form.description}
            onChange={(event) => set("description", event.target.value)}
            rows={3}
            className="field resize-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Главное изображение</label>
          <div className="flex gap-3">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-night-900">
              <SafeImage
                src={form.image_url}
                alt="Превью"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <input
                value={form.image_url}
                onChange={(event) => set("image_url", event.target.value)}
                className="field"
                placeholder="/uploads/... или https://..."
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  const input = fileInput.current;
                  if (!input) return;
                  input.value = "";
                  input.dataset.target = "image_url";
                  input.click();
                }}
                className="btn-ghost px-3 py-2 text-xs"
              >
                <ImagePlus className="h-4 w-4" />
                {uploading ? "Загрузка..." : "Загрузить файл"}
              </button>
            </div>
          </div>
        </div>

        <div>
          <label className="label">Галерея (по одному URL в строке)</label>
          <textarea
            value={form.gallery}
            onChange={(event) => set("gallery", event.target.value)}
            rows={3}
            className="field resize-none text-xs"
            placeholder={"/uploads/a.jpg\n/uploads/b.jpg"}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => {
              const input = fileInput.current;
              if (!input) return;
              input.value = "";
              input.dataset.target = "gallery";
              input.click();
            }}
            className="btn-ghost mt-2 px-3 py-2 text-xs"
          >
            <ImagePlus className="h-4 w-4" />
            Добавить в галерею
          </button>
        </div>
      </div>

      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          const target = (event.target.dataset.target as "image_url" | "gallery") ?? "image_url";
          if (file) void upload(file, target);
        }}
      />

      <div className="flex flex-wrap gap-4">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={form.is_featured}
            onChange={(event) => set("is_featured", event.target.checked)}
            className="h-4 w-4 accent-neon"
          />
          Хит продаж
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(event) => set("is_active", event.target.checked)}
            className="h-4 w-4 accent-neon"
          />
          Опубликован
        </label>
      </div>

      <div className="flex justify-end gap-3 border-t border-white/5 pt-5">
        <button type="button" onClick={onCancel} className="btn-ghost">
          <X className="h-4 w-4" />
          Отмена
        </button>
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Сохраняем..." : "Сохранить"}
        </button>
      </div>
    </form>
  );
}
