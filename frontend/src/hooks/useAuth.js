import { useDispatch, useSelector } from "react-redux";
import { apiClient } from "../store/api/apiSlice";
import {
  clearAuthError,
  loginFailure,
  loginStart,
  loginSuccess,
  logout as logoutAction,
  updateAuthUser
} from "../store/slices/authSlice";
import { clearCart } from "../store/slices/cartSlice";

export const useAuth = () => {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);

  const login = async (email, password) => {
    dispatch(loginStart());
    try {
      const data = await apiClient.login({ email, password });
      dispatch(loginSuccess(data.user));
      // After successful login, sync any local cart items to the server
      await syncLocalCartToServer();
      return { success: true };
    } catch (error) {
      dispatch(loginFailure(error?.response?.data?.message || "Login failed"));
      return { success: false };
    }
  };

  const register = async ({ name, email, password }) => {
    dispatch(loginStart());
    try {
      const data = await apiClient.register({ name, email, password });
      dispatch(loginSuccess(data.user));
      // After successful registration, sync any local cart items to the server
      await syncLocalCartToServer();
      return { success: true };
    } catch (error) {
      dispatch(loginFailure(error?.response?.data?.message || "Registration failed"));
      return { success: false };
    }
  };

  // Read the local cart and push items to the server cart, then clear local cart
  const syncLocalCartToServer = async () => {
    try {
      const raw = localStorage.getItem("ecommerce-cart");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.items) || parsed.items.length === 0) return;

      for (const item of parsed.items) {
        try {
          await apiClient.addCartItem({ productId: item.id, quantity: item.quantity });
        } catch (e) {
          // ignore individual item sync errors
        }
      }
      // Clear local cart after attempting sync
      dispatch(clearCart());
    } catch (e) {
      // ignore sync errors
    }
  };

  const logout = async () => {
    try {
      await apiClient.logout();
    } catch {
      // clear local state even if the server already dropped the session
    }
    dispatch(logoutAction());
    dispatch(clearCart());
  };

  const refreshUser = (user) => dispatch(updateAuthUser(user));
  const clearError = () => dispatch(clearAuthError());

  return { ...auth, login, register, logout, refreshUser, clearError };
};
