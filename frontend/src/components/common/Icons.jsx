import { 
  Home, 
  ShoppingBag, 
  ShoppingCart, 
  User, 
  ShieldCheck, 
  Users, 
  Package, 
  ClipboardList, 
  TrendingUp, 
  Sun, 
  Moon 
} from "lucide-react";

export function HomeIcon({ size = 18 }) {
  return <Home size={size} />;
}

export function ShopIcon({ size = 18 }) {
  return <ShoppingBag size={size} />;
}

export function CartIcon({ size = 18 }) {
  return <ShoppingCart size={size} />;
}

export function UserIcon({ size = 18 }) {
  return <User size={size} />;
}

export function AdminIcon({ size = 18 }) {
  return <ShieldCheck size={size} />;
}

export function UsersIcon({ size = 20 }) {
  return <Users size={size} />;
}

export function PackageIcon({ size = 20 }) {
  return <Package size={size} />;
}

export function OrdersIcon({ size = 20 }) {
  return <ClipboardList size={size} />;
}

export function RevenueIcon({ size = 20 }) {
  return <TrendingUp size={size} />;
}

export function SunIcon({ size = 18 }) {
  return <Sun size={size} />;
}

export function MoonIcon({ size = 18 }) {
  return <Moon size={size} />;
}
