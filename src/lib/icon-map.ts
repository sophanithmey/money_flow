import {
  Briefcase, Bus, Clapperboard, Coffee, Gift, HeartPulse, Laptop, Receipt,
  Shapes, ShoppingBag, ShoppingBasket, Utensils, Wallet, CreditCard, Building,
  Smartphone, Banknote, type LucideIcon,
} from "lucide-react";

/** Maps Supabase icon string values → Lucide icon components. */
export const iconMap: Record<string, LucideIcon> = {
  utensils: Utensils,
  coffee: Coffee,
  "shopping-basket": ShoppingBasket,
  bus: Bus,
  "shopping-bag": ShoppingBag,
  clapperboard: Clapperboard,
  receipt: Receipt,
  "heart-pulse": HeartPulse,
  shapes: Shapes,
  briefcase: Briefcase,
  laptop: Laptop,
  gift: Gift,
  wallet: Wallet,
  "credit-card": CreditCard,
  building: Building,
  smartphone: Smartphone,
  banknote: Banknote,
};
