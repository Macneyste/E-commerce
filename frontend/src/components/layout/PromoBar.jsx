import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { demoProducts } from "../../data/demoProducts";
import { apiClient } from "../../store/api/apiSlice";
import { getPromoSummary } from "../../utils/pricing";

export function PromoBar() {
  const [products, setProducts] = useState(demoProducts);

  useEffect(() => {
    let active = true;

    apiClient
      .getProducts({ limit: 16 })
      .then((data) => {
        if (!active) return;
        const items = data.items || [];
        if (items.length) setProducts(items);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const promo = useMemo(() => getPromoSummary(products), [products]);

  if (!promo) return null;

  return (
    <section
      style={{
        background: "linear-gradient(90deg, var(--primary-dark), var(--primary), var(--secondary))",
        color: "#fff",
        borderBottom: "1px solid rgba(255, 255, 255, 0.18)"
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          padding: "10px 0"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <span
            style={{
              padding: "6px 10px",
              borderRadius: 999,
              background: "rgba(255, 255, 255, 0.16)",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase"
            }}
          >
            Live Offer
          </span>
          <strong style={{ fontSize: 16 }}>Up to {promo.bestDiscountPercent}% off</strong>
          <span style={{ opacity: 0.92 }}>on {promo.bestOffer.name}</span>
          <span style={{ opacity: 0.8 }}>
            {promo.discountedCount} discounted products across {promo.categoryCount} categories
          </span>
        </div>
        <Link
          to="/shop"
          style={{
            color: "#fff",
            textDecoration: "none",
            fontWeight: 700,
            padding: "8px 14px",
            borderRadius: 999,
            background: "rgba(255, 255, 255, 0.12)",
            border: "1px solid rgba(255, 255, 255, 0.22)"
          }}
        >
          Shop Deals
        </Link>
      </div>
    </section>
  );
}
