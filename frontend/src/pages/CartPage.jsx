import { useState } from "react";
import { CartDrawer } from "../components/cart/CartDrawer";
import { useCart } from "../hooks/useCart";

export function CartPage() {
  const [open, setOpen] = useState(true);
  const { items, totalPrice, totalQuantity } = useCart();

  return (
    <div>
      <h1>Cart {totalQuantity > 0 ? `(${totalQuantity} items)` : ""}</h1>
      {open && <CartDrawer items={items} totalPrice={totalPrice} totalQuantity={totalQuantity} onClose={() => setOpen(false)} />}
    </div>
  );
}
