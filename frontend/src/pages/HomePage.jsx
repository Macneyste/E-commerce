import { useEffect, useMemo, useState } from "react";
import { ProductGrid } from "../components/products/ProductGrid";
import { apiClient } from "../store/api/apiSlice";
import { useCart } from "../hooks/useCart";
import { demoProducts } from "../data/demoProducts";
import { getPromoSummary, getDiscountPercent } from "../utils/pricing";
import { Sparkles, Flame, Percent, ArrowRight, Clock } from "lucide-react";
import { Link } from "react-router-dom";

export function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    setLoading(true);
    apiClient
      .getProducts({ limit: 24 })
      .then((data) => {
        const items = data.items || [];
        setProducts(items.length ? items : demoProducts);
      })
      .catch(() => setProducts(demoProducts))
      .finally(() => setLoading(false));
  }, []);

  // ── Normalize Ratings & Stock ──
  const normalisedProducts = useMemo(() => {
    return products.map((p) => ({
      ...p,
      rating:  p.rating  ?? p.ratings?.average ?? 0,
      reviews: p.reviews ?? p.ratings?.count   ?? 0,
      stock:   p.stock   ?? p.quantity          ?? 0
    }));
  }, [products]);

  // ── Separate Discounted vs Regular Products ──
  const discountedProducts = useMemo(() => {
    return normalisedProducts.filter((p) => getDiscountPercent(p) > 0);
  }, [normalisedProducts]);

  const regularProducts = useMemo(() => {
    return normalisedProducts.filter((p) => getDiscountPercent(p) === 0);
  }, [normalisedProducts]);

  const promo = useMemo(() => getPromoSummary(products), [products]);

  // Fixed countdown end date: 5 days from now (ticking down)
  const targetDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 5); // 5 days from visit
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);

  return (
    <div style={{ display: "grid", gap: 36 }}>
      
      {/* ── Hero Promotion Banner ── */}
      <section
        style={{
          padding: "36px 28px",
          borderRadius: 24,
          background: "linear-gradient(135deg, rgba(63, 61, 158, 0.12), rgba(255, 107, 107, 0.12))",
          border: "1px solid var(--gray-200)",
          position: "relative",
          overflow: "hidden"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 12px",
              borderRadius: 999,
              background: "var(--surface)",
              border: "1px solid var(--gray-200)",
              fontSize: 12,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--primary)"
            }}
          >
            <Percent size={14} /> E-Commerce Deals
          </span>

          {/* Countdown timer right inside the top section */}
          {promo && <CountdownTimer targetDate={targetDate} />}
        </div>

        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)", margin: "16px 0 10px", lineHeight: 1.2 }}>
          {promo ? `Save up to ${promo.bestDiscountPercent}% on Selected Items` : "Fresh Arrivals For You"}
        </h1>
        <p style={{ maxWidth: 720, color: "var(--text-secondary)", fontSize: 16, margin: "0 0 20px 0", lineHeight: 1.6 }}>
          {promo
            ? `We have found ${promo.discountedCount} amazing offers active today. Don't miss out on ${promo.bestOffer.name} and other premium picks.`
            : "Explore our latest curation of top tier products with standard pricing options."}
        </p>
        
        <Link
          to="/shop"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            background: "var(--primary)",
            color: "#fff",
            padding: "10px 20px",
            borderRadius: 10,
            textDecoration: "none",
            fontWeight: 600,
            fontSize: 14,
            transition: "opacity 0.2s"
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = 0.85)}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = 1)}
        >
          Go to Shop <ArrowRight size={16} />
        </Link>
      </section>

      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: "center", padding: 60, color: "var(--text-secondary)" }}>
          Loading latest catalog...
        </div>
      )}

      {!loading && (
        <>
          {/* ── SECTION 1: OFFERS / DISCOUNTED ITEMS ── */}
          {discountedProducts.length > 0 && (
            <section style={{ display: "grid", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8, fontSize: 22, fontWeight: 800 }}>
                    <Flame size={22} color="#ef4444" fill="#ef4444" />
                    Special Offers & Deals
                  </h2>
                  <p style={{ margin: "4px 0 0", color: "var(--text-secondary)", fontSize: 14 }}>
                    Premium products currently running on limited-time discounts.
                  </p>
                </div>
                <Link
                  to="/shop?onSale=true"
                  style={{ fontSize: 13, fontWeight: 700, color: "var(--primary)", textDecoration: "none" }}
                >
                  View All Deals
                </Link>
              </div>
              <ProductGrid products={discountedProducts.slice(0, 8)} onAdd={addItem} />
            </section>
          )}

          {/* ── SECTION 2: NEW ARRIVALS / REGULAR ITEMS ── */}
          {regularProducts.length > 0 && (
            <section style={{ display: "grid", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8, fontSize: 22, fontWeight: 800 }}>
                    <Sparkles size={22} color="var(--primary)" />
                    Regular Picks & New Arrivals
                  </h2>
                  <p style={{ margin: "4px 0 0", color: "var(--text-secondary)", fontSize: 14 }}>
                    Top-quality items added to our store with standard pricing.
                  </p>
                </div>
                <Link
                  to="/shop"
                  style={{ fontSize: 13, fontWeight: 700, color: "var(--primary)", textDecoration: "none" }}
                >
                  Explore All Products
                </Link>
              </div>
              <ProductGrid products={regularProducts.slice(0, 8)} onAdd={addItem} />
            </section>
          )}
        </>
      )}

    </div>
  );
}

/* ── COUNTDOWN TIMER COMPONENT ── */
function CountdownTimer({ targetDate }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const updateTimer = () => {
      const difference = +targetDate - +new Date();
      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        background: "var(--surface)",
        padding: "6px 12px",
        borderRadius: 14,
        border: "1px solid var(--gray-200)",
        boxShadow: "0 4px 12px rgba(0,0,0,0.03)"
      }}
    >
      <Clock size={15} style={{ color: "var(--secondary)" }} />
      <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", marginRight: 2 }}>
        Ends in:
      </span>
      <TimeUnit value={timeLeft.days} label="d" />
      <TimeUnit value={timeLeft.hours} label="h" />
      <TimeUnit value={timeLeft.minutes} label="m" />
      <TimeUnit value={timeLeft.seconds} label="s" isLast />
    </div>
  );
}

function TimeUnit({ value, label, isLast }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
      <span
        style={{
          fontFamily: "monospace",
          fontWeight: 800,
          fontSize: 13,
          color: "var(--text)"
        }}
      >
        {String(value).padStart(2, "0")}
      </span>
      <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", textTransform: "lowercase" }}>
        {label}
      </span>
      {!isLast && <span style={{ color: "var(--gray-300)", fontWeight: 500, fontSize: 10, margin: "0 1px" }}>|</span>}
    </div>
  );
}
