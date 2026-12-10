import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartLine, MenuItem } from '@/lib/types';

export const PLATFORM_FEE = 3;

type CartState = {
  restaurantSlug: string | null;
  restaurantName: string | null;
  deliveryFee: number;
  lines: CartLine[];
};

type RestaurantInfo = { slug: string; name: string; delivery_fee: number };

type CartContextValue = CartState & {
  count: number;
  subtotal: number;
  total: number;
  quantityOf: (itemId: number) => number;
  addItem: (item: MenuItem, restaurant: RestaurantInfo) => void;
  decrement: (itemId: number) => void;
  removeItem: (itemId: number) => void;
  clear: () => void;
};

const STORAGE_KEY = 'bendo_cart_v1';
const EMPTY: CartState = { restaurantSlug: null, restaurantName: null, deliveryFee: 0, lines: [] };

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CartState>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setState(JSON.parse(raw));
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  const addItem = (item: MenuItem, restaurant: RestaurantInfo) => {
    setState((s) => {
      const sameResto = s.restaurantSlug === restaurant.slug;
      const lines = sameResto ? s.lines.map((l) => ({ ...l })) : [];
      const existing = lines.find((l) => l.id === item.id);
      if (existing) existing.quantity += 1;
      else lines.push({ id: item.id, name: item.name, price: item.price, image: item.image, quantity: 1 });
      return {
        restaurantSlug: restaurant.slug,
        restaurantName: restaurant.name,
        deliveryFee: restaurant.delivery_fee,
        lines,
      };
    });
  };

  const decrement = (itemId: number) =>
    setState((s) => {
      const lines = s.lines
        .map((l) => (l.id === itemId ? { ...l, quantity: l.quantity - 1 } : l))
        .filter((l) => l.quantity > 0);
      return lines.length ? { ...s, lines } : EMPTY;
    });

  const removeItem = (itemId: number) =>
    setState((s) => {
      const lines = s.lines.filter((l) => l.id !== itemId);
      return lines.length ? { ...s, lines } : EMPTY;
    });

  const clear = () => setState(EMPTY);

  const { count, subtotal } = useMemo(
    () =>
      state.lines.reduce(
        (acc, l) => ({ count: acc.count + l.quantity, subtotal: acc.subtotal + l.quantity * l.price }),
        { count: 0, subtotal: 0 },
      ),
    [state.lines],
  );

  const total = count > 0 ? subtotal + state.deliveryFee + PLATFORM_FEE : 0;
  const quantityOf = (itemId: number) => state.lines.find((l) => l.id === itemId)?.quantity ?? 0;

  return (
    <CartContext.Provider value={{ ...state, count, subtotal, total, quantityOf, addItem, decrement, removeItem, clear }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé dans CartProvider');
  return ctx;
}