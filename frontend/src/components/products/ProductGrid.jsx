import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, onAdd }) {
  return (
    <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
      {products.map((product) => (
        <ProductCard key={product._id || product.id} product={product} onAdd={onAdd} />
      ))}
    </section>
  );
}
