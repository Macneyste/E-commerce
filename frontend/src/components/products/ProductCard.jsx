import { Link } from "react-router-dom";
import { ShoppingCart, Eye, Star } from "lucide-react";
import { getComparePrice, getDiscountPercent } from "../../utils/pricing";

export function ProductCard({ product, onAdd }) {
  const productId = product._id || product.id;
  const comparePrice   = getComparePrice(product);
  const discountPct    = getDiscountPercent(product);
  const outOfStock     = Number(product.stock) === 0;
  const lowStock       = !outOfStock && Number(product.stock) > 0 && Number(product.stock) < 10;
  const rating         = Number(product.rating) || 0;
  const reviews        = Number(product.reviews) || 0;

  return (
    <article
      style={{
        border: "1px solid var(--gray-200)",
        borderRadius: 18,
        overflow: "hidden",
        background: "var(--surface)",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        transition: "box-shadow 0.2s, transform 0.2s"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.12)";
        e.currentTarget.style.transform = "translateY(-3px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {/* ── Badges ── */}
      <div style={{ position: "absolute", top: 10, left: 10, display: "flex", flexDirection: "column", gap: 5, zIndex: 2 }}>
        {discountPct > 0 && (
          <span style={badgeStyle("#ef4444")}>-{discountPct}% OFF</span>
        )}
        {outOfStock && (
          <span style={badgeStyle("#6b7280")}>Out of Stock</span>
        )}
        {lowStock && !outOfStock && (
          <span style={badgeStyle("#f59e0b")}>Only {product.stock} left</span>
        )}
      </div>

      {/* ── Category chip ── */}
      {product.category && (
        <div style={{ position: "absolute", top: 10, right: 10, zIndex: 2 }}>
          <span
            style={{
              background: "rgba(0,0,0,0.45)",
              color: "#fff",
              fontSize: 11,
              fontWeight: 600,
              padding: "3px 9px",
              borderRadius: 999,
              backdropFilter: "blur(4px)"
            }}
          >
            {product.category}
          </span>
        </div>
      )}

      {/* ── Image ── */}
      <div style={{ position: "relative", overflow: "hidden" }}>
        <img
          src={product.images?.[0]?.url || "https://via.placeholder.com/400x300"}
          alt={product.name}
          style={{
            width: "100%",
            height: 220,
            objectFit: "cover",
            display: "block",
            filter: outOfStock ? "grayscale(60%)" : "none",
            transition: "transform 0.35s ease"
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        />
      </div>

      {/* ── Body ── */}
      <div style={{ padding: "14px 14px 16px", display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>

        {/* Name */}
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, lineHeight: 1.3, color: "var(--text)" }}>
          {product.name}
        </h3>

        {/* Description */}
        <p
          style={{
            margin: 0,
            fontSize: 13,
            color: "var(--text-secondary)",
            lineHeight: 1.5,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden"
          }}
        >
          {product.description}
        </p>

        {/* Rating */}
        {rating > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ display: "flex", gap: 2 }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={13}
                  fill={s <= Math.round(rating) ? "#f59e0b" : "none"}
                  color={s <= Math.round(rating) ? "#f59e0b" : "var(--gray-300)"}
                />
              ))}
            </div>
            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              {rating.toFixed(1)} ({reviews.toLocaleString()})
            </span>
          </div>
        )}

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Price row */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 18, fontWeight: 800, color: "var(--primary)" }}>
            ${Number(product.price).toFixed(2)}
          </span>
          {comparePrice && (
            <span style={{ fontSize: 14, color: "var(--text-secondary)", textDecoration: "line-through" }}>
              ${comparePrice.toFixed(2)}
            </span>
          )}
          {comparePrice && (
            <span style={{ fontSize: 12, fontWeight: 700, color: "#16a34a" }}>
              Save ${(comparePrice - product.price).toFixed(2)}
            </span>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onAdd(product, 1)}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              padding: "9px 12px",
              borderRadius: 10,
              border: "none",
              background: outOfStock ? "var(--gray-200)" : "var(--primary)",
              color: outOfStock ? "var(--text-secondary)" : "#fff",
              fontWeight: 700,
              fontSize: 13,
              cursor: outOfStock ? "not-allowed" : "pointer",
              transition: "opacity 0.2s"
            }}
          >
            <ShoppingCart size={15} />
            {outOfStock ? "Out of Stock" : "Add to Cart"}
          </button>

          {productId && (
            <Link
              to={`/products/${productId}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                padding: "9px 13px",
                borderRadius: 10,
                border: "1px solid var(--gray-300)",
                color: "var(--text)",
                fontSize: 13,
                fontWeight: 600,
                textDecoration: "none",
                transition: "background 0.15s"
              }}
            >
              <Eye size={15} />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

const badgeStyle = (color) => ({
  background: color,
  color: "#fff",
  fontSize: 11,
  fontWeight: 700,
  padding: "3px 9px",
  borderRadius: 999,
  whiteSpace: "nowrap"
});
