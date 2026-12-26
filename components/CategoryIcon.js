import {
  Shirt,
  Utensils,
  Carrot,
  ShoppingBasket,
  Beef,
  Pill,
  Zap,
  Home,
  Croissant,
  BadgePercent,
  ShoppingBag,
} from "lucide-react";

const ICON_MAP = {
  shirt: Shirt,
  utensils: Utensils,
  carrot: Carrot,
  "shopping-basket": ShoppingBasket,
  beef: Beef,
  pill: Pill,
  zap: Zap,
  home: Home,
  croissant: Croissant,
  "badge-percent": BadgePercent,
};

export default function CategoryIcon({ name, size = 16, className = "" }) {
  const Icon = ICON_MAP[name] || ShoppingBag;
  return <Icon size={size} className={className} />;
}
