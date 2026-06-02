import { Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Navbar } from "./components/layout/Navbar";
import { NotificationHandler } from "./components/common/NotificationHandler";
import { HomePage } from "./pages/HomePage";
import { ShopPage } from "./pages/ShopPage";
import { ProductPage } from "./pages/ProductPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { ProfilePage } from "./pages/ProfilePage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AuthPage } from "./pages/AuthPage";
import { useDarkMode } from "./hooks/useDarkMode";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import { PromoBar } from "./components/layout/PromoBar";
import { apiClient } from "./store/api/apiSlice";
import { authHydrationCompleted, authHydrationStarted } from "./store/slices/authSlice";

export default function App() {
  const { darkMode, toggleDarkMode } = useDarkMode();
  const dispatch = useDispatch();

  useEffect(() => {
    let active = true;

    dispatch(authHydrationStarted());

    apiClient
      .getCurrentUser()
      .then((data) => {
        if (!active) return;
        dispatch(authHydrationCompleted(data.user));
      })
      .catch(() => {
        if (!active) return;
        dispatch(authHydrationCompleted(null));
      });

    return () => {
      active = false;
    };
  }, [dispatch]);

  return (
    <>
      <PromoBar />
      <Navbar darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />
      <NotificationHandler />
      <main id="main-content" className="container" style={{ padding: "20px 0 40px" }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/products/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </>
  );
}
