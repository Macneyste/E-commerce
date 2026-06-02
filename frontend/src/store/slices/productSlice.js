import { createSlice } from "@reduxjs/toolkit";

const productSlice = createSlice({
  name: "products",
  initialState: { items: [], loading: false, error: null, selected: null },
  reducers: {
    setProducts: (state, action) => {
      state.items = action.payload;
    },
    setSelectedProduct: (state, action) => {
      state.selected = action.payload;
    }
  }
});

export const { setProducts, setSelectedProduct } = productSlice.actions;
export default productSlice.reducer;
