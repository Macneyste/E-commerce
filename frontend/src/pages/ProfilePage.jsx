import { useEffect, useRef, useState } from "react";
import { ProfileTabs } from "../components/user/ProfileTabs";
import { apiClient } from "../store/api/apiSlice";
import { useAuth } from "../hooks/useAuth";

// Generate a colored initials avatar as a data URL (no external image needed)
function makeInitialsAvatar(name) {
  const initials = (name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const colors = ["#6366f1","#8b5cf6","#ec4899","#f59e0b","#10b981","#3b82f6","#ef4444"];
  const color = colors[(name || "U").charCodeAt(0) % colors.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><circle cx="48" cy="48" r="48" fill="${color}"/><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="36" font-weight="700" fill="#fff">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function ProfilePage() {
  const { logout, user } = useAuth();
  const [localUser, setLocalUser] = useState(null); // overrides auth user after edit
  const displayUser = localUser || user;
  const fileInputRef = useRef(null);
  const defaultAvatar = makeInitialsAvatar(user?.name);
  const [avatarUrl, setAvatarUrl] = useState(defaultAvatar);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    return () => {
      if (avatarUrl.startsWith("blob:")) URL.revokeObjectURL(avatarUrl);
    };
  }, [avatarUrl]);

  useEffect(() => {
    apiClient
      .getOrders()
      .then((data) => {
        setOrders(Array.isArray(data) ? data : []);
        setOrdersError("");
      })
      .catch((error) => {
        setOrdersError(error?.response?.data?.message || "Failed to load your orders.");
      })
      .finally(() => setOrdersLoading(false));
  }, []);

  const totalSpent = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);

  const handlePickImage = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) return;

    setAvatarUrl((prev) => {
      if (prev.startsWith("blob:")) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  };

  const handleRemovePhoto = () => {
    setAvatarUrl((prev) => {
      if (prev.startsWith("blob:")) URL.revokeObjectURL(prev);
      return makeInitialsAvatar(displayUser?.name);
    });
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <section
        style={{
          border: "1px solid var(--gray-200)",
          borderRadius: 16,
          padding: 20,
          background: "var(--surface)",
          display: "grid",
          gap: 16,
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <img
            src={avatarUrl}
            alt="Profile avatar"
            width={96}
            height={96}
            style={{
              width: 96,
              height: 96,
              borderRadius: "50%",
              objectFit: "cover",
              border: "2px solid var(--gray-200)"
            }}
          />
          <div>
            <h1 style={{ margin: 0 }}>Welcome back, {displayUser?.name || "Customer"}</h1>
            <p style={{ margin: "6px 0 0", color: "var(--text-secondary)" }}>
              {displayUser?.email}
            </p>
            <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={handlePickImage}
                style={{
                  border: "1px solid var(--gray-300)",
                  borderRadius: 999,
                  padding: "8px 14px",
                  background: "transparent",
                  color: "var(--text)",
                  cursor: "pointer"
                }}
              >
                Change Photo
              </button>
              <button
                type="button"
                onClick={handleRemovePhoto}
                style={{
                  border: "1px solid var(--gray-300)",
                  borderRadius: 999,
                  padding: "8px 14px",
                  background: "transparent",
                  color: "var(--text)",
                  cursor: "pointer"
                }}
              >
                Remove
              </button>
              <button
                type="button"
                onClick={logout}
                style={{
                  border: "1px solid var(--gray-300)",
                  borderRadius: 999,
                  padding: "8px 14px",
                  background: "transparent",
                  color: "var(--text)",
                  cursor: "pointer"
                }}
              >
                Logout
              </button>
              <span style={{ color: "var(--text-secondary)", fontSize: 12, alignSelf: "center" }}>
                JPG/PNG files supported
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-start" }}>
          <StatBadge label="Orders" value={ordersLoading ? "..." : String(orders.length)} />
          <StatBadge label="Role" value={displayUser?.role || "user"} />
          <StatBadge label="Status" value={displayUser?.status || "active"} />
          <StatBadge label="Spent" value={`$${totalSpent.toFixed(2)}`} />
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarChange}
          style={{ display: "none" }}
        />
      </section>
      {ordersError ? <p style={{ margin: 0, color: "var(--error)" }}>{ordersError}</p> : null}
      <ProfileTabs user={displayUser} orders={orders} ordersLoading={ordersLoading} onUserUpdate={setLocalUser} />
    </div>
  );
}

function StatBadge({ label, value }) {
  return (
    <div
      style={{
        minWidth: 96,
        border: "1px solid var(--gray-200)",
        borderRadius: 12,
        padding: "8px 12px",
        background: "var(--bg)"
      }}
    >
      <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 12 }}>{label}</p>
      <p style={{ margin: "2px 0 0", fontWeight: 700 }}>{value}</p>
    </div>
  );
}
