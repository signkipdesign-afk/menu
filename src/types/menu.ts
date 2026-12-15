export interface CafeSettings {
  name: string;
  tagline: string;
  currency: string;
  address: string;
  phone: string;
  openHours: string;
}

export interface Category {
  id: string;
  name: string;
  sortOrder: number;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  isVeg: boolean;
  tag?: string;
  available: boolean;
}

export interface OfferSlide {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  priceText?: string;
  image: string;
  active: boolean;
}

export interface MenuData {
  settings: CafeSettings;
  categories: Category[];
  items: MenuItem[];
  offers?: OfferSlide[];
}
