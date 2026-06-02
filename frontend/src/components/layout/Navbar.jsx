import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Input } from "../common/Input";
import { DarkModeToggle } from "../common/DarkModeToggle";
import { NotificationBell } from "../common/NotificationBell";
import { AdminIcon, CartIcon, HomeIcon, ShopIcon, UserIcon } from "../common/Icons";
import { useAuth } from "../../hooks/useAuth";

export function Navbar({ darkMode, onToggleDarkMode }) {
  const totalQuantity = useSelector((state) => state.cart.totalQuantity);
  const { isAuthenticated, logout, user } = useAuth();

  return (
    <nav style={{ position: "sticky", top: 0, background: "var(--surface)", backdropFilter: "blur(8px)", borderBottom: "1px solid var(--gray-200)", zIndex: 1000, boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
      <div
        className="container"
        style={{ display: "flex", gap: 12, alignItems: "center", padding: "12px 0", flexWrap: "wrap" }}
      >
        <Link to="/" style={{ fontWeight: 700, color: "var(--primary)", textDecoration: "none" }}>ShopX</Link>
        <div style={{ flex: "1 1 240px", minWidth: 180, maxWidth: 400 }}>
          <Input placeholder="Search products..." aria-label="Search products" />
        </div>
        <NavItem to="/" icon={<HomeIcon />}>Home</NavItem>
        <NavItem to="/shop" icon={<ShopIcon />}>Shop</NavItem>
        <NavItem to="/cart" icon={<CartIcon />} badge={totalQuantity}>
          Cart
        </NavItem>
        {isAuthenticated ? <NavItem to="/profile" icon={<UserIcon />}>Profile</NavItem> : <NavItem to="/auth" icon={<UserIcon />}>Login</NavItem>}
        {user?.role === "admin" ? <NavItem to="/admin" icon={<AdminIcon />}>Admin</NavItem> : null}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
          <NotificationBell />
          {isAuthenticated ? (
            <button
              type="button"
              onClick={logout}
              style={{
                border: "1px solid var(--gray-300)",
                borderRadius: 999,
                padding: "8px 14px",
                background: "transparent",
                color: "var(--text)",
                cursor: "pointer",
                fontWeight: 600
              }}
            >
              Logout
            </button>
          ) : null}
          <DarkModeToggle darkMode={darkMode} onToggle={onToggleDarkMode} />
        </div>
      </div>
    </nav>
  );
}

function NavItem({ to, icon, children, badge }) {
  return (
    <Link
      to={to}
      style={{ display: "inline-flex", alignItems: "center", gap: 6, textDecoration: "none", color: "inherit", fontWeight: 500 }}
    >
      {icon}
      <span>{children}</span>
      {badge > 0 ? (
        <span
          aria-label={`${badge} items in cart`}
          style={{
            minWidth: 22,
            height: 22,
            padding: "0 6px",
            borderRadius: 999,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--secondary)",
            color: "#fff",
            fontSize: 12,
            fontWeight: 700
          }}
        >
          {badge}
        </span>
      ) : null}
    </Link>
  );
}
