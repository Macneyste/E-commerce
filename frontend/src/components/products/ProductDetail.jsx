import { Button } from "../common/Button";
import { getComparePrice, getDiscountPercent } from "../../utils/pricing";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../hooks/useCart";
import { ShoppingBag, CreditCard } from "lucide-react";

export function ProductDetail({ product, onAdd }) {
  const navigate = useNavigate();
  const { addItem } = useCart();

  if (!product) return null;

  const comparePrice = getComparePrice(product);
  const discountPercent = getDiscountPercent(product);

  const handleBuyNow = () => {
    // Add item to cart
    addItem(product, 1);
    // Redirect to checkout page immediately
    navigate("/checkout");
  };

  return (
    <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, alignItems: "start", marginTop: 20 }}>
      <div style={{ borderRadius: 20, overflow: "hidden", border: "1px solid var(--gray-200)", background: "var(--surface)" }}>
        <img
          src={product.images?.[0]?.url || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80"}
          alt={product.name}
          style={{ width: "100%", height: "auto", display: "block", objectFit: "cover" }}
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            {product.category}
          </span>
          <h1 style={{ fontSize: 32, fontWeight: 800, margin: "6px 0 12px", color: "var(--text)" }}>{product.name}</h1>
          
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: "var(--text)" }}>
              ${Number(product.price).toFixed(2)}
            </p>
            {comparePrice ? (
              <span style={{ color: "var(--text-secondary)", textDecoration: "line-through", fontSize: 18 }}>
                ${comparePrice.toFixed(2)}
              </span>
            ) : null}
            {discountPercent > 0 ? (
              <span
                style={{
                  padding: "5px 12px",
                  borderRadius: 999,
                  background: "rgba(255, 107, 107, 0.12)",
                  color: "var(--secondary)",
                  fontWeight: 700,
                  fontSize: 13
                }}
              >
                Save {discountPercent}%
              </span>
            ) : null}
          </div>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid var(--gray-200)", margin: "8px 0" }} />

        <div>
          <h4 style={{ margin: "0 0 8px", fontSize: 13, fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase" }}>
            Description
          </h4>
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 15, lineHeight: 1.6 }}>{product.description}</p>
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
          <Button
            onClick={() => onAdd(product, 1)}
            style={{
              flex: 1,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: "12px 20px"
            }}
          >
            <ShoppingBag size={16} /> Add to Cart
          </Button>

          <Button
            variant="secondary"
            onClick={handleBuyNow}
            style={{
              flex: 1,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: "12px 20px",
              background: "var(--secondary)",
              color: "#fff",
              border: "none",
              transition: "opacity 0.15s"
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = 0.9)}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = 1)}
          >
            <CreditCard size={16} /> Buy Now
          </Button>
        </div>
      </div>
    </section>
  );
}
