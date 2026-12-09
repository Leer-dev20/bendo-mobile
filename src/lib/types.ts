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
