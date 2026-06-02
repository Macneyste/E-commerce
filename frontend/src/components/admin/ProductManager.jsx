import { useEffect, useState } from "react";
import { apiClient } from "../../store/api/apiSlice";
import { Edit, Trash2, Plus, Sparkles, Image, Tag, DollarSign, Package, CheckCircle } from "lucide-react";

export function ProductManager({ onTemplatesSeeded }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [products, setProducts] = useState([]);
  
  const initialProductState = {
    name: "",
    slug: "",
    description: "",
    price: 0,
    comparePrice: 0,
    quantity: 0,
    category: "fashion",
    status: "active",
    imageUrl: ""
  };
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(initialProductState);

  const loadProducts = async () => {
    try {
      const data = await apiClient.getProducts({ limit: 100 });
      setProducts(data.items || []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSeedTemplates = async () => {
    try {
      setLoading(true);
      setMessage("");
      const response = await apiClient.seedTemplateProducts();
      setMessage(response.message || "Template products synced.");
      loadProducts();
      onTemplatesSeeded?.();
    } catch (error) {
      setMessage(error?.response?.data?.message || "Failed to seed template products.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setMessage("");

      // Package payload to match backend Schema (images array)
      const payload = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        price: Number(formData.price),
        comparePrice: formData.comparePrice ? Number(formData.comparePrice) : null,
        quantity: Number(formData.quantity),
        category: formData.category,
        status: formData.status,
        images: formData.imageUrl ? [{ url: formData.imageUrl, alt: formData.name }] : []
      };

      if (editingProduct) {
        await apiClient.updateProduct(editingProduct._id, payload);
        setMessage("Product updated successfully!");
      } else {
        await apiClient.createProduct(payload);
        setMessage("Product created successfully!");
      }
      setFormData(initialProductState);
      setEditingProduct(null);
      loadProducts();
      onTemplatesSeeded?.();
    } catch (error) {
      setMessage(error?.response?.data?.message || "Failed to save product.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      setLoading(true);
      await apiClient.deleteProduct(id);
      setMessage("Product deleted.");
      loadProducts();
      onTemplatesSeeded?.();
    } catch (error) {
      setMessage(error?.response?.data?.message || "Failed to delete product.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (p) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      comparePrice: p.comparePrice || 0,
      quantity: p.stock ?? p.quantity ?? 0,
      category: p.category || "fashion",
      status: p.status || "active",
      imageUrl: p.images?.[0]?.url || ""
    });
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setFormData(initialProductState);
  };

  return (
    <section style={{ display: "grid", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Products Management</h3>
          <p style={{ margin: "4px 0 0", color: "var(--text-secondary)", fontSize: 13 }}>
            Create, update, and manage products inside the storefront catalog.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSeedTemplates}
          disabled={loading}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            background: "var(--primary)",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            padding: "10px 16px",
            fontWeight: 600,
            cursor: "pointer",
            transition: "opacity 0.2s"
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = 0.9)}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = 1)}
        >
          <Sparkles size={16} /> Seed Default Catalog
        </button>
      </div>

      {message && (
        <div
          style={{
            padding: "12px 16px",
            borderRadius: 10,
            background: "rgba(63, 61, 158, 0.08)",
            color: "var(--primary)",
            fontSize: 14,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 8
          }}
        >
          <CheckCircle size={16} /> {message}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 24 }}>
        
        {/* Form panel */}
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--gray-200)",
            borderRadius: 18,
            padding: 20,
            boxShadow: "0 4px 20px rgba(0,0,0,0.02)"
          }}
        >
          <h4 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>
            {editingProduct ? "✏️ Edit Product Details" : "➕ Add New Catalog Product"}
          </h4>
          
          <form onSubmit={handleSaveProduct} style={{ display: "grid", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
              <label style={labelStyle}>
                Name
                <input
                  type="text"
                  placeholder="e.g. Wireless Charger"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  style={inputStyle}
                />
              </label>

              <label style={labelStyle}>
                Slug (Unique url name)
                <input
                  type="text"
                  placeholder="e.g. wireless-charger"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  required
                  style={inputStyle}
                />
              </label>
            </div>

            <label style={labelStyle}>
              Description
              <textarea
                placeholder="Product specs, materials, features..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                style={{ ...inputStyle, minHeight: 70, resize: "vertical" }}
              />
            </label>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 14 }}>
              <label style={labelStyle}>
                Price ($)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                  style={inputStyle}
                />
              </label>

              <label style={labelStyle}>
                Compare price (Offer)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.comparePrice}
                  onChange={(e) => setFormData({ ...formData, comparePrice: e.target.value })}
                  style={inputStyle}
                />
              </label>

              <label style={labelStyle}>
                Stock Qty
                <input
                  type="number"
                  min="0"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                  style={inputStyle}
                />
              </label>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
              <label style={labelStyle}>
                Category
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  style={selectStyle}
                >
                  <option value="fashion">Fashion</option>
                  <option value="electronics">Electronics</option>
                  <option value="home">Home & Living</option>
                  <option value="sports">Sports</option>
                  <option value="lifestyle">Lifestyle</option>
                  <option value="accessories">Accessories</option>
                  <option value="travel">Travel</option>
                </select>
              </label>

              <label style={labelStyle}>
                Status
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  style={selectStyle}
                >
                  <option value="active">Active (Visible)</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
            </div>

            <label style={labelStyle}>
              Image URL
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                style={inputStyle}
              />
            </label>

            <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  flex: 1,
                  background: "var(--primary)",
                  color: "#fff",
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 16px",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                {loading ? "Saving..." : editingProduct ? "Update Product" : "Create Product"}
              </button>
              {editingProduct && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  style={{
                    background: "var(--gray-300)",
                    color: "var(--text)",
                    border: "none",
                    borderRadius: 10,
                    padding: "10px 16px",
                    fontWeight: 600,
                    cursor: "pointer"
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* List panel */}
        <div style={{ display: "grid", gap: 12 }}>
          <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Catalog List ({products.length} items)</h4>
          <div style={{ display: "grid", gap: 12, maxHeight: 600, overflowY: "auto", paddingRight: 4 }}>
            {products.map((p) => {
              const hasDiscount = p.comparePrice > p.price;
              const imgUrl = p.images?.[0]?.url || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=80&q=80";

              return (
                <div
                  key={p._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: 12,
                    border: "1px solid var(--gray-200)",
                    borderRadius: 14,
                    background: "var(--surface)"
                  }}
                >
                  <img
                    src={imgUrl}
                    alt={p.name}
                    style={{ width: 48, height: 48, borderRadius: 8, objectFit: "cover", background: "var(--gray-100)" }}
                  />

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: 14, color: "var(--text)", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                        {p.name}
                      </span>
                      <span style={{ fontSize: 11, background: "var(--gray-200)", padding: "2px 8px", borderRadius: 999, textTransform: "capitalize" }}>
                        {p.category}
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, marginTop: 4 }}>
                      <span style={{ fontWeight: 700, color: "var(--text)" }}>${p.price}</span>
                      {hasDiscount && (
                        <span style={{ textDecoration: "line-through", color: "var(--error)", fontSize: 11 }}>
                          ${p.comparePrice}
                        </span>
                      )}
                      <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                        • {p.quantity} in stock
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => handleEditClick(p)}
                      style={{
                        background: "none", border: "1px solid var(--gray-300)", borderRadius: 8,
                        padding: 8, cursor: "pointer", display: "flex", alignItems: "center", color: "var(--text)"
                      }}
                      title="Edit"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p._id)}
                      style={{
                        background: "none", border: "1px solid var(--error)", borderRadius: 8,
                        padding: 8, cursor: "pointer", display: "flex", alignItems: "center", color: "var(--error)"
                      }}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}

const labelStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  fontSize: 12,
  fontWeight: 700,
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.05em"
};

const inputStyle = {
  width: "100%",
  padding: "10px 14px",
  border: "1px solid var(--gray-300)",
  borderRadius: 10,
  background: "var(--bg)",
  color: "var(--text)",
  fontSize: 14,
  boxSizing: "border-box",
  outline: "none",
  fontFamily: "inherit",
  transition: "border-color 0.15s"
};

const selectStyle = {
  width: "100%",
  padding: "10px 14px",
  border: "1px solid var(--gray-300)",
  borderRadius: 10,
  background: "var(--bg)",
  color: "var(--text)",
  fontSize: 14,
  outline: "none",
  cursor: "pointer"
};
