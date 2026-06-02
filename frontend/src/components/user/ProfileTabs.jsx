import { useState } from "react";
import {
  User, Package, MapPin, Settings, Edit3, CreditCard,
  Bell, Shield, Save, X, Eye, EyeOff, CheckCircle, AlertCircle, Loader
} from "lucide-react";
import { apiClient } from "../../store/api/apiSlice";

const tabs = [
  { key: "Profile",   title: "Profile",   text: "Edit your name, phone and password.",             icon: User },
  { key: "Orders",    title: "Orders",    text: "Track orders, invoice history and return status.", icon: Package },
  { key: "Addresses", title: "Addresses", text: "Default shipping and billing locations.",          icon: MapPin },
  { key: "Payments",  title: "Payments",  text: "Manage saved payment methods and billing options.", icon: CreditCard },
  { key: "Settings",  title: "Settings",  text: "Theme mode, notifications, and security options.", icon: Settings }
];

export function ProfileTabs({ user, orders, ordersLoading, onUserUpdate }) {
  const [active, setActive] = useState("Profile");
  const current = tabs.find((tab) => tab.key === active);

  return (
    <section style={{ display: "grid", gap: 16 }}>
      {/* Tab Selector */}
      <div
        style={{
          border: "1px solid var(--gray-200)",
          borderRadius: 16,
          padding: 16,
          background: "var(--surface)",
          display: "grid",
          gap: 14
        }}
      >
        <h2 style={{ margin: 0 }}>My Account</h2>
        <p style={{ margin: 0, color: "var(--text-secondary)" }}>
          Manage your profile, orders, addresses and settings.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActive(tab.key)}
              style={{
                border: "1px solid var(--gray-300)",
                borderRadius: 12,
                padding: "10px 12px",
                background: active === tab.key ? "var(--primary)" : "transparent",
                color: active === tab.key ? "#fff" : "var(--text)",
                cursor: "pointer",
                textAlign: "left",
                fontWeight: 600,
                transition: "all 0.2s ease"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {tab.icon && <tab.icon size={18} />}
                {tab.title}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div
        style={{
          border: "1px solid var(--gray-200)",
          borderRadius: 16,
          padding: 20,
          background: "var(--surface)"
        }}
      >
        <h3 style={{ margin: "0 0 4px" }}>{current?.title}</h3>
        <p style={{ margin: "0 0 16px", color: "var(--text-secondary)" }}>{current?.text}</p>
        <ProfilePanel
          tab={active}
          user={user}
          orders={orders}
          ordersLoading={ordersLoading}
          onUserUpdate={onUserUpdate}
        />
      </div>

      {/* Quick Links */}
      <div
        style={{
          border: "1px solid var(--gray-200)",
          borderRadius: 16,
          padding: 16,
          background: "var(--surface)"
        }}
      >
        <h3 style={{ margin: 0 }}>Quick Links</h3>
        <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
          <QuickLink label="Edit Profile"      icon={Edit3}       onClick={() => setActive("Profile")} />
          <QuickLink label="My Orders"         icon={Package}     onClick={() => setActive("Orders")} />
          <QuickLink label="Saved Addresses"   icon={MapPin}      onClick={() => setActive("Addresses")} />
          <QuickLink label="Payment Methods"   icon={CreditCard}  onClick={() => setActive("Payments")} />
          <QuickLink label="Notifications"     icon={Bell}        onClick={() => setActive("Settings")} />
          <QuickLink label="Security & 2FA"    icon={Shield}      onClick={() => setActive("Settings")} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Profile Panel — renders different content based on active tab       */
/* ------------------------------------------------------------------ */
function ProfilePanel({ tab, user, orders, ordersLoading, onUserUpdate }) {
  if (tab === "Profile") {
    return <EditProfileForm user={user} onUserUpdate={onUserUpdate} />;
  }

  if (tab === "Orders") {
    if (ordersLoading) {
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-secondary)" }}>
          <Loader size={16} className="spin" /> Loading your orders...
        </div>
      );
    }
    if (!orders?.length) {
      return <p style={{ margin: 0, color: "var(--text-secondary)" }}>No orders yet. Start shopping to see them here.</p>;
    }
    return (
      <div style={{ display: "grid", gap: 8 }}>
        {orders.map((order) => (
          <OrderRow
            key={order._id || order.orderNumber}
            id={order.orderNumber}
            status={order.orderStatus}
            amount={`$${Number(order.total || 0).toFixed(2)}`}
          />
        ))}
      </div>
    );
  }

  if (tab === "Addresses") {
    return (
      <p style={{ margin: 0, color: "var(--text-secondary)" }}>
        Address book is ready for your next step. Add shipping and billing locations from your upcoming checkout flow.
      </p>
    );
  }

  if (tab === "Payments") {
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <p style={{ margin: 0, color: "var(--text-secondary)" }}>
          Manage your saved payment methods here.
        </p>
        <div style={{ display: "grid", gap: 10 }}>
          <FieldCard label="Saved Cards" value="No cards available" />
          <FieldCard label="Payment Provider" value="Stripe / PayPal" />
          <FieldCard label="Billing address" value="Add a billing address during checkout" />
        </div>
      </div>
    );
  }

  // Settings tab
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
      <FieldCard label="Theme"         value="Dark / Light mode" />
      <FieldCard label="Notifications" value="Email alerts ready" />
      <FieldCard label="Security"      value="Session-based login enabled" />
      <FieldCard label="Role Access"   value={user?.role || "user"} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Edit Profile Form                                                    */
/* ------------------------------------------------------------------ */
function EditProfileForm({ user, onUserUpdate }) {
  const [editing, setEditing]           = useState(false);
  const [saving,  setSaving]            = useState(false);
  const [toast,   setToast]             = useState(null); // { type: 'success'|'error', msg }
  const [showCurrent, setShowCurrent]   = useState(false);
  const [showNew,     setShowNew]       = useState(false);

  const [form, setForm] = useState({
    name:            user?.name            || "",
    phone:           user?.phone           || "",
    currentPassword: "",
    newPassword:     ""
  });
  const [errors, setErrors] = useState({});

  const set = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  /* ---- Client-side validation ---- */
  const validate = () => {
    const errs = {};
    if (!form.name.trim())          errs.name = "Name is required";
    if (form.name.trim().length < 2) errs.name = "Name must be at least 2 characters";

    if (form.phone && !/^[+]?[\d\s\-]{7,15}$/.test(form.phone)) {
      errs.phone = "Invalid phone number format";
    }

    if (form.newPassword) {
      if (!form.currentPassword)    errs.currentPassword = "Enter your current password first";
      if (form.newPassword.length < 8) errs.newPassword = "Minimum 8 characters";
      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/.test(form.newPassword)) {
        errs.newPassword = "Must include uppercase, lowercase, number & symbol";
      }
    }
    return errs;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    setToast(null);
    try {
      const payload = {};
      if (form.name.trim()    !== (user?.name  || "")) payload.name  = form.name.trim();
      if (form.phone.trim()   !== (user?.phone || "")) payload.phone = form.phone.trim();
      if (form.newPassword)  { payload.currentPassword = form.currentPassword; payload.newPassword = form.newPassword; }

      if (!Object.keys(payload).length) {
        setToast({ type: "error", msg: "No changes detected." });
        setSaving(false);
        return;
      }

      const data = await apiClient.updateProfile(payload);
      onUserUpdate?.(data.user);
      setToast({ type: "success", msg: "Profile updated successfully!" });
      setEditing(false);
      setForm((prev) => ({ ...prev, currentPassword: "", newPassword: "" }));
    } catch (err) {
      const msg = err?.response?.data?.message || "Something went wrong. Try again.";
      setToast({ type: "error", msg });
    } finally {
      setSaving(false);
      setTimeout(() => setToast(null), 4000);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setErrors({});
    setForm({ name: user?.name || "", phone: user?.phone || "", currentPassword: "", newPassword: "" });
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>

      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "12px 16px", borderRadius: 12,
            background: toast.type === "success" ? "var(--success, #16a34a)22" : "var(--danger, #dc2626)22",
            border: `1px solid ${toast.type === "success" ? "#16a34a55" : "#dc262655"}`,
            color: toast.type === "success" ? "#16a34a" : "#dc2626",
            fontWeight: 600, fontSize: 14
          }}
        >
          {toast.type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          {toast.msg}
        </div>
      )}

      {/* Read-only view */}
      {!editing && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
            <FieldCard label="Full Name"      value={user?.name   || "Not set"} />
            <FieldCard label="Email"          value={user?.email  || "Not set"} note="Cannot be changed" />
            <FieldCard label="Phone"          value={user?.phone  || "Not set"} />
            <FieldCard label="Role"           value={user?.role   || "user"} />
            <FieldCard label="Account Status" value={user?.status || "active"} />
          </div>
          <div>
            <button
              type="button"
              onClick={() => setEditing(true)}
              style={editBtnStyle}
            >
              <Edit3 size={16} /> Edit Profile
            </button>
          </div>
        </>
      )}

      {/* Edit Form */}
      {editing && (
        <form onSubmit={handleSave} noValidate style={{ display: "grid", gap: 14 }}>

          {/* Name */}
          <FormField label="Full Name" error={errors.name} required>
            <input
              id="profile-name"
              type="text"
              value={form.name}
              onChange={set("name")}
              placeholder="Enter your full name"
              style={inputStyle(!!errors.name)}
            />
          </FormField>

          {/* Phone */}
          <FormField label="Phone Number" error={errors.phone}>
            <input
              id="profile-phone"
              type="tel"
              value={form.phone}
              onChange={set("phone")}
              placeholder="+252 61 234 5678"
              style={inputStyle(!!errors.phone)}
            />
          </FormField>

          {/* Email — read only */}
          <FormField label="Email Address" note="Email cannot be changed">
            <input
              type="email"
              value={user?.email || ""}
              disabled
              style={{ ...inputStyle(false), opacity: 0.55, cursor: "not-allowed" }}
            />
          </FormField>

          {/* Divider */}
          <div style={{ borderTop: "1px solid var(--gray-200)", paddingTop: 14 }}>
            <p style={{ margin: "0 0 12px", fontWeight: 600, fontSize: 14 }}>
              Change Password <span style={{ fontWeight: 400, color: "var(--text-secondary)" }}>(optional)</span>
            </p>

            {/* Current Password */}
            <div style={{ display: "grid", gap: 12 }}>
              <FormField label="Current Password" error={errors.currentPassword}>
                <PasswordInput
                  id="profile-current-pwd"
                  value={form.currentPassword}
                  onChange={set("currentPassword")}
                  placeholder="Your current password"
                  show={showCurrent}
                  toggle={() => setShowCurrent((v) => !v)}
                  hasError={!!errors.currentPassword}
                />
              </FormField>

              {/* New Password */}
              <FormField label="New Password" error={errors.newPassword}>
                <PasswordInput
                  id="profile-new-pwd"
                  value={form.newPassword}
                  onChange={set("newPassword")}
                  placeholder="Min 8 chars, uppercase, number & symbol"
                  show={showNew}
                  toggle={() => setShowNew((v) => !v)}
                  hasError={!!errors.newPassword}
                />
              </FormField>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
            <button type="submit" disabled={saving} style={saveBtnStyle(saving)}>
              {saving ? <Loader size={16} /> : <Save size={16} />}
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button type="button" onClick={handleCancel} style={cancelBtnStyle}>
              <X size={16} /> Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sub-components                                                       */
/* ------------------------------------------------------------------ */
function FormField({ label, children, error, note, required }) {
  return (
    <div style={{ display: "grid", gap: 4 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>
        {label} {required && <span style={{ color: "#ef4444" }}>*</span>}
        {note && <span style={{ fontWeight: 400, color: "var(--text-secondary)", marginLeft: 6 }}>— {note}</span>}
      </label>
      {children}
      {error && (
        <span style={{ fontSize: 12, color: "#ef4444", display: "flex", alignItems: "center", gap: 4 }}>
          <AlertCircle size={12} /> {error}
        </span>
      )}
    </div>
  );
}

function PasswordInput({ id, value, onChange, placeholder, show, toggle, hasError }) {
  return (
    <div style={{ position: "relative" }}>
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{ ...inputStyle(hasError), paddingRight: 42 }}
        autoComplete="new-password"
      />
      <button
        type="button"
        onClick={toggle}
        tabIndex={-1}
        style={{
          position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
          background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)",
          padding: 2, display: "flex", alignItems: "center"
        }}
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

function FieldCard({ label, value, note }) {
  return (
    <article style={{ border: "1px solid var(--gray-200)", borderRadius: 12, padding: 12 }}>
      <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 12 }}>{label}</p>
      <p style={{ margin: "4px 0 0", fontWeight: 600 }}>{value}</p>
      {note && <p style={{ margin: "2px 0 0", fontSize: 11, color: "var(--text-secondary)" }}>{note}</p>}
    </article>
  );
}

function OrderRow({ id, status, amount }) {
  return (
    <article
      style={{
        border: "1px solid var(--gray-200)",
        borderRadius: 12,
        padding: 12,
        display: "flex",
        justifyContent: "space-between",
        gap: 8,
        flexWrap: "wrap"
      }}
    >
      <strong>{id}</strong>
      <span style={{ color: "var(--text-secondary)", textTransform: "capitalize" }}>{status}</span>
      <strong>{amount}</strong>
    </article>
  );
}

function QuickLink({ label, icon: Icon, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: "1px solid var(--gray-300)",
        borderRadius: 12,
        padding: "10px 12px",
        background: "transparent",
        color: "var(--text)",
        textAlign: "left",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        transition: "background 0.15s ease"
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--gray-100, #f3f4f6)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      {Icon && <Icon size={16} />}
      {label}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Shared Styles                                                        */
/* ------------------------------------------------------------------ */
const inputStyle = (hasError) => ({
  width: "100%",
  padding: "10px 12px",
  borderRadius: 10,
  border: `1px solid ${hasError ? "#ef4444" : "var(--gray-300)"}`,
  background: "var(--bg, #fff)",
  color: "var(--text)",
  fontSize: 14,
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.2s"
});

const editBtnStyle = {
  display: "inline-flex", alignItems: "center", gap: 6,
  padding: "9px 18px", borderRadius: 10,
  background: "var(--primary)", color: "#fff",
  border: "none", cursor: "pointer", fontWeight: 600, fontSize: 14,
  transition: "opacity 0.2s"
};

const saveBtnStyle = (saving) => ({
  display: "inline-flex", alignItems: "center", gap: 6,
  padding: "9px 20px", borderRadius: 10,
  background: saving ? "var(--gray-400, #9ca3af)" : "var(--primary)",
  color: "#fff", border: "none", cursor: saving ? "not-allowed" : "pointer",
  fontWeight: 600, fontSize: 14, transition: "background 0.2s"
});

const cancelBtnStyle = {
  display: "inline-flex", alignItems: "center", gap: 6,
  padding: "9px 18px", borderRadius: 10,
  background: "transparent", color: "var(--text)",
  border: "1px solid var(--gray-300)", cursor: "pointer",
  fontWeight: 600, fontSize: 14
};
