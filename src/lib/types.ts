// Lightweight DB types — only what the app uses, not full generated types.

export type UserRole = "student" | "vendor" | "admin";
export type OrderStatus =
  | "pending" | "confirmed" | "packed" | "out_for_delivery" | "delivered" | "cancelled";
export type PaymentMethod = "mock_upi" | "mock_card" | "cash_on_delivery";
export type PaymentStatus = "pending" | "paid" | "refunded";
export type GroupOrderStatus = "open" | "locked" | "paid" | "cancelled";
export type GroupMemberStatus = "pending" | "confirmed";
export type ComplaintType = "delivery" | "product_quality" | "payment" | "vendor" | "other";
export type ComplaintStatus = "open" | "in_review" | "resolved" | "closed";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  hostel_name: string | null;
  room_number: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon_url: string | null;
  display_order: number;
  is_active: boolean;
}

export interface Vendor {
  id: string;
  user_id: string | null;
  shop_name: string;
  description: string | null;
  logo_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  is_verified: boolean;
  rating_average: number;
}

export interface Product {
  id: string;
  vendor_id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  long_description: string | null;
  price: number;
  discount_percent: number;
  stock_quantity: number;
  sku: string | null;
  images: string[];
  tags: string[];
  rating_average: number;
  review_count: number;
  is_featured: boolean;
  is_active: boolean;
  weight_grams: number | null;
  created_at: string;
  updated_at: string;
  // Joined
  vendor?: Vendor | null;
  category?: Category | null;
}

export interface ProductReview {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  title: string | null;
  body: string | null;
  is_verified_purchase: boolean;
  created_at: string;
  profile?: { full_name: string; avatar_url: string | null } | null;
}

export interface DeliverySlot {
  id: string;
  label: string;
  start_time: string;
  end_time: string;
  capacity: number;
  is_active: boolean;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  added_at: string;
  product?: Product | null;
}

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  total_amount: number;
  delivery_address: Record<string, any> | null;
  delivery_slot_id: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  delivery_slot?: DeliverySlot | null;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: Product | null;
}

export interface GroupOrder {
  id: string;
  leader_id: string;
  order_id: string | null;
  join_code: string;
  status: GroupOrderStatus;
  max_members: number;
  split_delivery_cost: boolean;
  delivery_slot_id: string | null;
  expires_at: string | null;
  created_at: string;
  members?: GroupOrderMember[];
}

export interface GroupOrderMember {
  id: string;
  group_order_id: string;
  user_id: string;
  status: GroupMemberStatus;
  joined_at: string;
  individual_cart: any;
  individual_total: number;
  profile?: Profile | null;
}
