export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  brand: string | null;
  price: number;
  old_price: number | null;
  category_id: number | null;
  category: Category | null;
  image_url: string | null;
  gallery: string[];
  sizes: string[];
  color: string | null;
  stock: number;
  rating: number;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
}

export interface ProductPage {
  items: Product[];
  total: number;
  page: number;
  pages: number;
}

export interface ProductFilters {
  brands: string[];
  sizes: string[];
  price_min: number;
  price_max: number;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone: string | null;
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  size: string | null;
  product: Product;
}

export interface Cart {
  items: CartItem[];
  total: number;
  count: number;
}

export interface Favorite {
  id: number;
  product_id: number;
  product: Product;
}

export interface OrderItem {
  id: number;
  product_id: number | null;
  product_name: string;
  product_image: string | null;
  size: string | null;
  price: number;
  quantity: number;
}

export type OrderStatus =
  | "new"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled";

export interface Order {
  id: number;
  user_id: number | null;
  status: OrderStatus;
  total: number;
  full_name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  comment: string;
  created_at: string;
  items: OrderItem[];
}

export interface OrderCreatePayload {
  full_name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  comment?: string;
}

export interface AdminStats {
  products: number;
  users: number;
  orders: number;
  new_orders: number;
  revenue: number;
  low_stock: number;
}

export interface ProductPayload {
  name: string;
  slug?: string;
  description: string;
  brand: string | null;
  price: number;
  old_price: number | null;
  category_id: number | null;
  image_url: string | null;
  gallery: string[];
  sizes: string[];
  color: string | null;
  stock: number;
  rating: number;
  is_featured: boolean;
  is_active: boolean;
}

export interface CategoryPayload {
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
}
