import { api } from "@/lib/api";
import type {
  AdminStats,
  Category,
  CategoryPayload,
  Order,
  OrderStatus,
  Product,
  ProductPayload,
} from "@/lib/types";

export const adminApi = {
  stats: () => api.get<AdminStats>("/admin/stats").then((r) => r.data),

  products: (q?: string) =>
    api
      .get<Product[]>("/admin/products", { params: q ? { q } : undefined })
      .then((r) => r.data),
  createProduct: (data: ProductPayload) =>
    api.post<Product>("/admin/products", data).then((r) => r.data),
  updateProduct: (id: number, data: Partial<ProductPayload>) =>
    api.patch<Product>(`/admin/products/${id}`, data).then((r) => r.data),
  deleteProduct: (id: number) =>
    api.delete(`/admin/products/${id}`).then((r) => r.data),

  categories: () =>
    api.get<Category[]>("/admin/categories").then((r) => r.data),
  createCategory: (data: CategoryPayload) =>
    api.post<Category>("/admin/categories", data).then((r) => r.data),
  updateCategory: (id: number, data: Partial<CategoryPayload>) =>
    api.patch<Category>(`/admin/categories/${id}`, data).then((r) => r.data),
  deleteCategory: (id: number) =>
    api.delete(`/admin/categories/${id}`).then((r) => r.data),

  orders: (status?: string) =>
    api
      .get<Order[]>("/admin/orders", { params: status ? { status } : undefined })
      .then((r) => r.data),
  updateOrderStatus: (id: number, status: OrderStatus) =>
    api.patch<Order>(`/admin/orders/${id}/status`, { status }).then((r) => r.data),

  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api
      .post<{ url: string }>("/admin/uploads", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },
};
