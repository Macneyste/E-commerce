import { Link } from "react-router-dom";
import { Button } from "../common/Button";
import { useAuth } from "../../hooks/useAuth";

export function CartDrawer({ items, totalPrice, totalQuantity, onClose }) {
  const { isAuthenticated } = useAuth();
  const checkoutPath = isAuthenticated ? "/checkout" : "/auth?next=/checkout";

  return (
    <aside style={{ width: 480, maxWidth: "100%", borderLeft: "1px solid var(--gray-200)", padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3>Shopping Cart ({totalQuantity} items)</h3>
        <button onClick={onClose}>x</button>
      </div>
      <div style={{ maxHeight: 360, overflow: "auto" }}>
        {items.map((item) => (
          <div key={item.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <span>{item.name}</span>
            <span>{item.quantity} x ${item.price}</span>
          </div>
        ))}
      </div>
      <p style={{ fontWeight: 700 }}>Subtotal: ${totalPrice.toFixed(2)}</p>
      {!isAuthenticated && items.length > 0 ? (
        <div
          style={{
            border: "1px dashed var(--primary)",
            borderRadius: 12,
            padding: 10,
            marginBottom: 10,
            color: "var(--text-secondary)"
          }}
        >
          Si aad order u dhamaystirto, fadlan samee account ama login.
        </div>
      ) : null}
      <Link to={checkoutPath} style={{ textDecoration: "none" }}>
        <Button as="button" style={{ width: "100%" }}>
          {isAuthenticated ? "Checkout" : "Create Account / Login"}
        </Button>
      </Link>
      <div>
        <Link to="/shop">Continue shopping</Link>
      </div>
    </aside>
  );
}
