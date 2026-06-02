import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "ecommerce-cart";

const initialState = {
  items: [],
  totalQuantity: 0,
  totalPrice: 0
};

const loadCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.items)) return initialState;
    return {
      items: parsed.items,
      totalQuantity: Number(parsed.totalQuantity) || 0,
      totalPrice: Number(parsed.totalPrice) || 0
    };
  } catch {
    return initialState;
  }
};

const recalc = (state) => {
  state.totalQuantity = state.items.reduce((sum, item) => sum + item.quantity, 0);
  state.totalPrice = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};

const persist = (state) => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        items: state.items,
        totalQuantity: state.totalQuantity,
        totalPrice: state.totalPrice
      })
    );
  } catch {
    // ignore storage write errors
  }
};

const cartSlice = createSlice({
  name: "cart",
  initialState: loadCart(),
  reducers: {
    addToCart: (state, action) => {
      const existing = state.items.find((item) => item.id === action.payload.id);
      if (existing) existing.quantity += action.payload.quantity;
      else state.items.push(action.payload);
      recalc(state);
      persist(state);
    },
    updateQuantity: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload.id);
      if (item) item.quantity = action.payload.quantity;
      state.items = state.items.filter((i) => i.quantity > 0);
      recalc(state);
      persist(state);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
      recalc(state);
      persist(state);
    },
    clearCart: (state) => {
      state.items = [];
      recalc(state);
      persist(state);
    }
  }
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
