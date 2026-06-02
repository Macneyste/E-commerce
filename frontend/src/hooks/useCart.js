import { useDispatch, useSelector } from "react-redux";
import { addToCart, removeFromCart, updateQuantity } from "../store/slices/cartSlice";

export const useCart = () => {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart);

  const addItem = (product, quantity = 1) =>
    dispatch(
      addToCart({
        id: product._id || product.id,
        name: product.name,
        price: product.price,
        quantity
      })
    );
  const removeItem = (id) => dispatch(removeFromCart(id));
  const updateItemQuantity = (id, quantity) => dispatch(updateQuantity({ id, quantity }));

  return { ...cart, addItem, removeItem, updateItemQuantity };
};
