import { Search, SlidersHorizontal, X } from "lucide-react";

const CATEGORIES = ["All", "Electronics", "Fashion", "Sports", "Home", "Accessories", "Travel", "Lifestyle"];

export function ProductFilters({
  query, onQueryChange,
  category, onCategoryChange,
  onlyDiscount, onDiscountChange,
  maxPrice, onMaxPriceChange,
  sortBy, onSortChange
}) {
  const hasActiveFilter = query || (category && category !== "All") || onlyDiscount || maxPrice < 300;

  const resetAll = () => {
    onQueryChange("");
    onCategoryChange("All");
    onDiscountChange(false);
    onMaxPriceChange(300);
    onSortChange("default");
  };

  return (
    <aside
      style={{
        width: 260,
        flexShrink: 0,
        border: "1px solid var(--gray-200)",
        borderRadius: 16,
        padding: 20,
        background: "var(--surface)",
        display: "flex",
        flexDirection: "column",
        gap: 22,
        alignSelf: "flex-start",
        position: "sticky",
        top: 80
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 700, fontSize: 15 }}>
          <SlidersHorizontal size={17} />
          Filters
        </div>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetAll}
            style={{
              display: "flex", alignItems: "center", gap: 4,
              background: "none", border: "1px solid var(--gray-300)",
              borderRadius: 8, padding: "3px 9px",
              fontSize: 12, cursor: "pointer", color: "var(--text-secondary)"
            }}
          >
            <X size={12} /> Reset
          </button>
        )}
      </div>

      {/* Search */}
      <div>
        <label style={labelStyle}>Search</label>
        <div style={{ position: "relative" }}>
          <Search
            size={15}
            style={{
              position: "absolute", left: 10, top: "50%",
              transform: "translateY(-50%)", color: "var(--text-secondary)", pointerEvents: "none"
            }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search products…"
            style={{
              width: "100%",
              padding: "9px 10px 9px 34px",
              border: "1px solid var(--gray-300)",
              borderRadius: 10,
              background: "var(--bg, #fff)",
              color: "var(--text)",
              fontSize: 13,
              boxSizing: "border-box",
              outline: "none"
            }}
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <label style={labelStyle}>Category</label>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              style={{
                textAlign: "left",
                padding: "7px 10px",
                borderRadius: 8,
                border: "1px solid",
                borderColor: category === cat ? "var(--primary)" : "transparent",
                background: category === cat ? "var(--primary)15" : "transparent",
                color: category === cat ? "var(--primary)" : "var(--text)",
                fontWeight: category === cat ? 700 : 400,
                fontSize: 13,
                cursor: "pointer",
                transition: "all 0.15s"
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Discount only toggle */}
      <div>
        <label style={labelStyle}>Deals</label>
        <label
          style={{
            display: "flex", alignItems: "center", gap: 10,
            cursor: "pointer", fontSize: 13, userSelect: "none"
          }}
        >
          <div
            onClick={() => onDiscountChange(!onlyDiscount)}
            style={{
              width: 38, height: 21, borderRadius: 999,
              background: onlyDiscount ? "var(--primary)" : "var(--gray-300)",
              position: "relative", transition: "background 0.2s", flexShrink: 0
            }}
          >
            <div
              style={{
                position: "absolute",
                width: 17, height: 17, borderRadius: "50%",
                background: "#fff", top: 2,
                left: onlyDiscount ? 18 : 2,
                transition: "left 0.2s",
                boxShadow: "0 1px 4px rgba(0,0,0,0.2)"
              }}
            />
          </div>
          On Sale / Discount Only
        </label>
      </div>

      {/* Max Price slider */}
      <div>
        <label style={labelStyle}>
          Max Price <span style={{ fontWeight: 700, color: "var(--primary)" }}>${maxPrice}</span>
        </label>
        <input
          type="range"
          min={10}
          max={300}
          step={5}
          value={maxPrice}
          onChange={(e) => onMaxPriceChange(Number(e.target.value))}
          style={{ width: "100%", accentColor: "var(--primary)" }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-secondary)", marginTop: 2 }}>
          <span>$10</span>
          <span>$300</span>
        </div>
      </div>

      {/* Sort */}
      <div>
        <label style={labelStyle}>Sort By</label>
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          style={{
            width: "100%",
            padding: "9px 10px",
            border: "1px solid var(--gray-300)",
            borderRadius: 10,
            background: "var(--bg, #fff)",
            color: "var(--text)",
            fontSize: 13,
            cursor: "pointer",
            outline: "none"
          }}
        >
          <option value="default">Default</option>
          <option value="price_asc">Price: Low → High</option>
          <option value="price_desc">Price: High → Low</option>
          <option value="discount">Biggest Discount</option>
          <option value="rating">Highest Rated</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>
    </aside>
  );
}

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 700,
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  marginBottom: 8
};
