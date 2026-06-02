import { useEffect, useState } from "react";
import { Dashboard } from "../components/admin/Dashboard";
import { ProductManager } from "../components/admin/ProductManager";
import { OrderManager } from "../components/admin/OrderManager";
import { UserManager } from "../components/admin/UserManager";
import { apiClient } from "../store/api/apiSlice";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Users,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "users", label: "Users", icon: Users },
];

export function AdminDashboardPage() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);

  const [metrics, setMetrics] = useState({
    users: 0,
    products: 0,
    orders: 0,
    revenue: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    adminUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = () => {
    setLoading(true);
    setError("");
    apiClient
      .getAdminDashboard()
      .then(setMetrics)
      .catch((loadError) => {
        setError(
          loadError?.response?.data?.message || "Failed to load admin dashboard."
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (loading) return <LoadingSpinner />;

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <>
            {error ? (
              <p style={{ margin: 0, color: "var(--error)" }}>{error}</p>
            ) : null}
            <Dashboard metrics={metrics} />
          </>
        );
      case "products":
        return <ProductManager onTemplatesSeeded={loadDashboard} />;
      case "orders":
        return <OrderManager />;
      case "users":
        return <UserManager onUsersChanged={loadDashboard} />;
      default:
        return null;
    }
  };

  const sidebarWidth = collapsed ? 72 : 260;

  return (
    <div style={layoutStyle}>
      {/* ─── Sidebar ─── */}
      <aside
        style={{
          ...sidebarStyle,
          width: sidebarWidth,
          minWidth: sidebarWidth,
        }}
      >
        {/* Brand */}
        <div style={brandStyle}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: "linear-gradient(135deg, var(--primary), #6366f1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <ShieldCheck size={20} color="#fff" />
          </div>
          {!collapsed && (
            <div style={{ overflow: "hidden" }}>
              <p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: "var(--text)", whiteSpace: "nowrap" }}>
                Admin Panel
              </p>
              <p style={{ margin: 0, fontSize: 11, color: "var(--text-secondary)", whiteSpace: "nowrap" }}>
                {user?.name || "Administrator"}
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: "8px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  ...navBtnStyle,
                  background: isActive
                    ? "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))"
                    : "transparent",
                  color: isActive ? "var(--primary)" : "var(--text-secondary)",
                  fontWeight: isActive ? 700 : 500,
                  justifyContent: collapsed ? "center" : "flex-start",
                  padding: collapsed ? "12px 0" : "10px 14px",
                }}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={20} style={{ flexShrink: 0 }} />
                {!collapsed && <span>{item.label}</span>}
                {isActive && !collapsed && (
                  <span
                    style={{
                      marginLeft: "auto",
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: "var(--primary)",
                    }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom actions */}
        <div style={{ padding: "12px", borderTop: "1px solid var(--gray-200)", display: "flex", flexDirection: "column", gap: 4 }}>
          <button
            onClick={() => setCollapsed((c) => !c)}
            style={{
              ...navBtnStyle,
              color: "var(--text-secondary)",
              justifyContent: collapsed ? "center" : "flex-start",
              padding: collapsed ? "10px 0" : "10px 14px",
            }}
            title={collapsed ? "Expand" : "Collapse"}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            {!collapsed && <span>Collapse</span>}
          </button>

          <button
            onClick={handleLogout}
            style={{
              ...navBtnStyle,
              color: "var(--error)",
              justifyContent: collapsed ? "center" : "flex-start",
              padding: collapsed ? "10px 0" : "10px 14px",
            }}
            title={collapsed ? "Logout" : undefined}
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* ─── Main content ─── */}
      <main style={mainStyle}>
        {/* Header bar */}
        <header style={headerStyle}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "var(--text)" }}>
              {NAV_ITEMS.find((i) => i.id === activeTab)?.label || "Dashboard"}
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>
              {activeTab === "dashboard" && "Overview of your store performance"}
              {activeTab === "products" && "Manage your product catalog"}
              {activeTab === "orders" && "Track and manage customer orders"}
              {activeTab === "users" && "Manage users, roles, and permissions"}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "linear-gradient(135deg, var(--primary), #8b5cf6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              {(user?.name || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content area */}
        <div style={contentStyle}>{renderContent()}</div>
      </main>
    </div>
  );
}

/* ─── Styles ─── */
const layoutStyle = {
  display: "flex",
  minHeight: "calc(100vh - 120px)",
  gap: 0,
  margin: "0 -20px",
  borderRadius: 20,
  overflow: "hidden",
  border: "1px solid var(--gray-200)",
  background: "var(--bg)",
};

const sidebarStyle = {
  background: "var(--surface)",
  borderRight: "1px solid var(--gray-200)",
  display: "flex",
  flexDirection: "column",
  transition: "width 0.25s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
  overflow: "hidden",
};

const brandStyle = {
  padding: "20px 16px",
  borderBottom: "1px solid var(--gray-200)",
  display: "flex",
  alignItems: "center",
  gap: 12,
};

const navBtnStyle = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  border: "none",
  borderRadius: 12,
  background: "transparent",
  color: "var(--text-secondary)",
  fontSize: 14,
  cursor: "pointer",
  transition: "all 0.15s ease",
  fontFamily: "inherit",
  whiteSpace: "nowrap",
};

const mainStyle = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  overflow: "hidden",
};

const headerStyle = {
  padding: "20px 28px",
  borderBottom: "1px solid var(--gray-200)",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  background: "var(--surface)",
};

const contentStyle = {
  flex: 1,
  padding: 28,
  overflowY: "auto",
  display: "grid",
  gap: 24,
  alignContent: "start",
};
