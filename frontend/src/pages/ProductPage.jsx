import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ProductDetail } from "../components/products/ProductDetail";
import { apiClient } from "../store/api/apiSlice";
import { useCart } from "../hooks/useCart";

export function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const { addItem } = useCart();

  useEffect(() => {
    apiClient.getProductById(id).then(setProduct).catch(() => setProduct(null));
  }, [id]);

  return <ProductDetail product={product} onAdd={addItem} />;
}
