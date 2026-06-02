import { useCallback, useEffect, useMemo, useState } from "react";
import { ProductFilters } from "../components/products/ProductFilters";
import { ProductGrid } from "../components/products/ProductGrid";
import { apiClient } from "../store/api/apiSlice";
import { useCart } from "../hooks/useCart";
import { useDebounce } from "../hooks/useDebounce";
import { demoProducts } from "../data/demoProducts";
import { getDiscountPercent } from "../utils/pricing";
import { PackageSearch, ChevronLeft, ChevronRight } from "lucide-react";

export function ShopPage() {
  // ── server data ────────────────────────────────────────────────
  const [products, setProducts]         = useState([]);
  const [meta, setMeta]                 = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading]           = useState(true);
  const [useFallback, setUseFallback]   = useState(false); // true → demo data (offline)

  // ── filter state ───────────────────────────────────────────────
  const [query, setQuery]               = useState("");
  const [category, setCategory]         = useState("All");
  const [onlyDiscount, setOnlyDiscount] = useState(false);
  const [maxPrice, setMaxPrice]         = useState(300);
  const [sortBy, setSortBy]             = useState("default");
  const [page, setPage]                 = useState(1);

  const debounced = useDebounce(query, 400);
  const { addItem } = useCart();

  // ── fetch from backend ─────────────────────────────────────────
  const fetchProducts = useCallback(() => {
    setLoading(true);

    const params = {
      page,
      limit: 12,
      ...(debounced.trim()               && { search: debounced.trim() }),
      ...(category !== "All"             && { category }),
      ...(onlyDiscount                   && { onSale: "true" }),
      ...(maxPrice < 300                 && { maxPrice }),
      ...(sortBy !== "default"           && { sortBy })
    };

    apiClient
      .getProducts(params)
      .then((d) => {
        const items = d.items || [];
        if (!useFallback && items.length === 0 && !debounced && category === "All" && !onlyDiscount) {
          // backend empty & no filters → use demo fallback
          setProducts(demoProducts);
          setMeta({ total: demoProducts.length, page: 1, totalPages: 1 });
          setUseFallback(true);
        } else {
          setProducts(items.length ? items : (debounced || category !== "All" || onlyDiscount ? [] : demoProducts));
          setMeta(d.meta || { total: items.length, page: 1, totalPages: 1 });
          setUseFallback(false);
        }
      })
      .catch(() => {
        // Network error → use demo fallback with client-side filtering
        setUseFallback(true);
        setProducts(demoProducts);
        setMeta({ total: demoProducts.length, page: 1, totalPages: 1 });
      })
      .finally(() => setLoading(false));
  }, [debounced, category, onlyDiscount, maxPrice, sortBy, page]); // eslint-disable-line

  useEffect(() => {
    setPage(1); // reset to page 1 when filters change
  }, [debounced, category, onlyDiscount, maxPrice, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ── client-side filter (only when using demo fallback) ─────────
  const displayProducts = useMemo(() => {
    if (!useFallback) return products;

    let list = [...products];
    if (debounced.trim()) {
      const q = debounced.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q) ||
          (p.category || "").toLowerCase().includes(q)
      );
    }
    if (category !== "All") {
      list = list.filter((p) => (p.category || "").toLowerCase() === category.toLowerCase());
    }
    if (onlyDiscount) list = list.filter((p) => getDiscountPercent(p) > 0);
    list = list.filter((p) => Number(p.price) <= maxPrice);

    switch (sortBy) {
      case "price_asc":  list.sort((a, b) => a.price - b.price);                      break;
      case "price_desc": list.sort((a, b) => b.price - a.price);                      break;
      case "discount":   list.sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a)); break;
      case "rating":     list.sort((a, b) => (b.rating || b.ratings?.average || 0) - (a.rating || a.ratings?.average || 0)); break;
      case "name":       list.sort((a, b) => a.name.localeCompare(b.name));           break;
      default: break;
    }
    return list;
  }, [useFallback, products, debounced, category, onlyDiscount, maxPrice, sortBy]);

  const discountCount = useMemo(
    () => displayProducts.filter((p) => getDiscountPercent(p) > 0).length,
    [displayProducts]
  );

  const totalShown = useFallback ? displayProducts.length : (meta.total || 0);

  // ── normalize product for card (backend uses ratings.average, demo uses rating) ──
  const normalised = displayProducts.map((p) => ({
    ...p,
    rating:  p.rating  ?? p.ratings?.average ?? 0,
    reviews: p.reviews ?? p.ratings?.count   ?? 0,
    stock:   p.stock   ?? p.quantity          ?? 0
  }));

  return (
    <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
      {/* Sidebar */}
      <ProductFilters
        query={query}               onQueryChange={setQuery}
        category={category}         onCategoryChange={setCategory}
        onlyDiscount={onlyDiscount} onDiscountChange={setOnlyDiscount}
        maxPrice={maxPrice}         onMaxPriceChange={setMaxPrice}
        sortBy={sortBy}             onSortChange={setSortBy}
      />

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>

        {/* Stats bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
            padding: "10px 16px",
            borderRadius: 12,
            background: "var(--surface)",
            border: "1px solid var(--gray-200)"
          }}
        >
          <span style={{ fontSize: 14, color: "var(--text-secondary)" }}>
            {loading ? "Searching…" : (
              <>
                Showing <strong style={{ color: "var(--text)" }}>{useFallback ? displayProducts.length : products.length}</strong>
                {" "}of <strong style={{ color: "var(--text)" }}>{totalShown}</strong> products
              </>
            )}
          </span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {discountCount > 0 && (
              <span
                style={{
                  fontSize: 12, fontWeight: 700,
                  background: "#ef444422", color: "#ef4444",
                  padding: "4px 12px", borderRadius: 999
                }}
              >
                🔥 {discountCount} on sale
              </span>
            )}
            {useFallback && (
              <span style={{ fontSize: 11, color: "var(--text-secondary)", fontStyle: "italic" }}>
                demo mode
              </span>
            )}
          </div>
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: 16
            }}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                style={{
                  height: 340,
                  borderRadius: 18,
                  background: "var(--gray-100, #f3f4f6)",
                  animation: "pulse 1.5s ease-in-out infinite"
                }}
              />
            ))}
          </div>
        )}

        {/* No results */}
        {!loading && normalised.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "70px 20px",
              color: "var(--text-secondary)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12
            }}
          >
            <PackageSearch size={52} strokeWidth={1.2} />
            <p style={{ margin: 0, fontWeight: 700, fontSize: 17 }}>No products found</p>
            <p style={{ margin: 0, fontSize: 13 }}>
              {query ? `No results for "${query}". ` : ""}
              Try adjusting your filters.
            </p>
          </div>
        )}

        {/* Grid */}
        {!loading && normalised.length > 0 && (
          <ProductGrid products={normalised} onAdd={addItem} />
        )}

        {/* Pagination (server mode only) */}
        {!useFallback && !loading && meta.totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginTop: 8 }}>
            <PageBtn
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              label={<ChevronLeft size={16} />}
            />
            {Array.from({ length: meta.totalPages }, (_, i) => i + 1)
              .filter((n) => Math.abs(n - page) <= 2)
              .map((n) => (
                <PageBtn
                  key={n}
                  onClick={() => setPage(n)}
                  active={n === page}
                  label={n}
                />
              ))}
            <PageBtn
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              disabled={page >= meta.totalPages}
              label={<ChevronRight size={16} />}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function PageBtn({ onClick, disabled, active, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        minWidth: 36,
        height: 36,
        borderRadius: 8,
        border: "1px solid var(--gray-300)",
        background: active ? "var(--primary)" : "transparent",
        color: active ? "#fff" : "var(--text)",
        fontWeight: active ? 700 : 400,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.4 : 1,
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "all 0.15s"
      }}
    >
      {label}
    </button>
  );
}
