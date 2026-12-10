export type MenuItem = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
};

export type Restaurant = {
  id: number;
  slug: string;
  name: string;
  category: string;
  image: string | null;
  rating: number;
  delivery_time: string;
  delivery_fee: number;
  district: string | null;
  tags: string[];
  menu_items: MenuItem[];
};

export type CartLine = {
  id: number;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
};

export type OrderStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'picked_up'
  | 'delivered'
  | 'cancelled';

export type OrderItem = { id: number; name: string; price: number; quantity: number };

export type Order = {
  id: number;
  restaurant_name: string;
  restaurant_slug: string;
  status: OrderStatus;
  payment_method: string;
  payment_status: string;
  customer_name: string;
  phone: string;
  address: string;
  notes: string | null;
  items: OrderItem[];
  subtotal: number;
  delivery_fee: number;
  platform_fee: number;
  total: number;
  prep_minutes: number;
  estimated_ready_at: string | null;
  estimated_delivery_at: string | null;
  created_at: string;
  status_history?: { id: number; status: string; created_at: string }[];
};

export type Wallet = {
  balance: number;
  transactions: {
    id: number;
    amount: number;
    type: string;
    description: string | null;
    created_at: string;
  }[];
};