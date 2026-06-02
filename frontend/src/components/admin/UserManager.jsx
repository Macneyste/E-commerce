import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../store/api/apiSlice";

const selectStyle = {
  border: "1px solid var(--gray-300)",
  borderRadius: 10,
  padding: "8px 10px",
  background: "var(--bg)",
  color: "var(--text)"
};

export function UserManager({ onUsersChanged }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [savingUserId, setSavingUserId] = useState("");

  const summary = useMemo(
    () => ({
      total: users.length,
      active: users.filter((user) => user.status === "active").length,
      suspended: users.filter((user) => user.status === "suspended").length,
      admins: users.filter((user) => user.role === "admin").length
    }),
    [users]
  );

  const loadUsers = async () => {
    try {
      setLoading(true);
      setMessage("");
      const data = await apiClient.getAdminUsers();
      setUsers(data.items || []);
    } catch (error) {
      setMessage(error?.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleUserUpdate = async (userId, payload) => {
    try {
      setSavingUserId(userId);
      setMessage("");
      const data = await apiClient.updateAdminUser(userId, payload);
      setUsers((currentUsers) => currentUsers.map((user) => (user.id === userId ? data.user : user)));
      setMessage("User updated successfully.");
      onUsersChanged?.();
    } catch (error) {
      setMessage(error?.response?.data?.message || "Failed to update user.");
    } finally {
      setSavingUserId("");
    }
  };

  const handleUserDelete = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      setSavingUserId(userId);
      setMessage("");
      await apiClient.deleteAdminUser(userId);
      setUsers((current) => current.filter((u) => u.id !== userId));
      setMessage("User deleted successfully.");
      onUsersChanged?.();
    } catch (error) {
      setMessage(error?.response?.data?.message || "Failed to delete user.");
    } finally {
      setSavingUserId("");
    }
  };

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <h3>Users Management</h3>
      <p style={{ margin: 0, color: "var(--text-secondary)" }}>
        Total {summary.total} users, {summary.active} active, {summary.suspended} suspended, {summary.admins} admins.
      </p>
      {message ? <p style={{ margin: 0, color: "var(--text-secondary)" }}>{message}</p> : null}
      {loading ? <p>Loading users...</p> : null}
      {!loading && users.length === 0 ? <p>No users found yet.</p> : null}
      {!loading && users.length > 0 ? (
        <div style={{ display: "grid", gap: 12 }}>
          {users.map((user) => {
            const saving = savingUserId === user.id;

            return (
              <article
                key={user.id}
                style={{
                  border: "1px solid var(--gray-200)",
                  borderRadius: 14,
                  padding: 14,
                  background: "var(--surface)",
                  display: "grid",
                  gap: 12
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div>
                    <h4 style={{ margin: 0 }}>{user.name}</h4>
                    <p style={{ margin: "4px 0 0", color: "var(--text-secondary)" }}>{user.email}</p>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <StatusBadge label={user.status} tone={user.status === "active" ? "success" : "warning"} />
                    <StatusBadge label={user.role} tone={user.role === "admin" ? "primary" : "neutral"} />
                  </div>
                </div>

                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                  <label style={{ display: "grid", gap: 6 }}>
                    <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Role</span>
                    <select
                      value={user.role}
                      disabled={saving}
                      onChange={(event) => handleUserUpdate(user.id, { role: event.target.value })}
                      style={selectStyle}
                    >
                      <option value="user">User</option>
                      <option value="vendor">Vendor</option>
                      <option value="admin">Admin</option>
                    </select>
                  </label>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      handleUserUpdate(user.id, {
                        status: user.status === "active" ? "suspended" : "active"
                      })
                    }
                    style={{
                      border: "1px solid var(--gray-300)",
                      borderRadius: 10,
                      padding: "10px 14px",
                      background: "transparent",
                      color: "var(--text)",
                      cursor: "pointer",
                      fontWeight: 600
                    }}
                  >
                    {saving ? "Saving..." : user.status === "active" ? "Suspend User" : "Activate User"}
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleUserDelete(user.id)}
                    style={{
                      border: "none",
                      borderRadius: 10,
                      padding: "10px 14px",
                      background: "var(--error)",
                      color: "white",
                      cursor: "pointer",
                      fontWeight: 600
                    }}
                  >
                    {saving ? "..." : "Delete"}
                  </button>

                  <span style={{ color: "var(--text-secondary)", fontSize: 13 }}>
                    Joined {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}

function StatusBadge({ label, tone }) {
  const styles = {
    success: { background: "rgba(16, 185, 129, 0.12)", color: "var(--success)" },
    warning: { background: "rgba(245, 158, 11, 0.12)", color: "var(--warning)" },
    primary: { background: "rgba(63, 61, 158, 0.12)", color: "var(--primary)" },
    neutral: { background: "rgba(108, 117, 125, 0.12)", color: "var(--text-secondary)" }
  };

  return (
    <span
      style={{
        ...styles[tone],
        padding: "6px 10px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 700,
        textTransform: "capitalize"
      }}
    >
      {label}
    </span>
  );
}
