import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { LoadingSpinner } from "../components/common/LoadingSpinner";

export function AuthPage() {
  const { clearError, initialized, login, register, loading, error, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPasswordRules, setShowPasswordRules] = useState(false);

  const params = new URLSearchParams(location.search);
  const next = params.get("next") || (user?.role === "admin" ? "/admin" : "/profile");

  useEffect(() => {
    if (initialized && isAuthenticated) {
      navigate(next, { replace: true });
    }
  }, [initialized, isAuthenticated, navigate, next]);

  const passwordRules = [
    { label: "At least 8 characters", test: (p) => p.length >= 8 },
    { label: "Uppercase letter (A-Z)", test: (p) => /[A-Z]/.test(p) },
    { label: "Lowercase letter (a-z)", test: (p) => /[a-z]/.test(p) },
    { label: "Number (0-9)", test: (p) => /\d/.test(p) },
    { label: "Special character (!@#$...)", test: (p) => /[^A-Za-z0-9]/.test(p) },
  ];

  const passwordValid = passwordRules.every((r) => r.test(form.password));

  const onSubmit = async (event) => {
    event.preventDefault();
    if (mode === "login") {
      const result = await login(form.email, form.password);
      if (result.success) navigate(next, { replace: true });
      return;
    }
    // Client-side check before hitting the server
    if (!passwordValid) return;
    const result = await register(form);
    if (result.success) navigate(next, { replace: true });
  };

  if (!initialized) return <LoadingSpinner />;

  const isCheckoutFlow = next.startsWith("/checkout");

  return (
    <section
      style={{
        maxWidth: 460,
        margin: "20px auto",
        border: "1px solid var(--gray-200)",
        borderRadius: 16,
        background: "var(--surface)",
        padding: 20
      }}
    >
      <h1 style={{ marginTop: 0 }}>
        {mode === "login" ? "Login to continue" : "Create account to continue"}
      </h1>
      <p style={{ color: "var(--text-secondary)" }}>
        {isCheckoutFlow
          ? `Si aad checkout u dhamaystirto, fadlan ${mode === "login" ? "login" : "samee account"}.`
          : `Ku gal account-kaaga si aad u aragto profile-ka, orders-ka, iyo admin access-kaaga.`}
      </p>

      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <button
          type="button"
          onClick={() => { clearError(); setMode("login"); setShowPasswordRules(false); }}
          style={tabStyle(mode === "login")}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => { clearError(); setMode("register"); }}
          style={tabStyle(mode === "register")}
        >
          Register
        </button>
      </div>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
        {mode === "register" ? (
          <input
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => { clearError(); setForm((prev) => ({ ...prev, name: e.target.value })); }}
            style={inputStyle}
          />
        ) : null}

        <input
          required
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => { clearError(); setForm((prev) => ({ ...prev, email: e.target.value })); }}
          style={inputStyle}
        />

        <input
          required
          minLength={8}
          type="password"
          placeholder="Password"
          value={form.password}
          onFocus={() => { if (mode === "register") setShowPasswordRules(true); }}
          onChange={(e) => {
            clearError();
            setForm((prev) => ({ ...prev, password: e.target.value }));
            if (mode === "register") setShowPasswordRules(true);
          }}
          style={{
            ...inputStyle,
            borderColor:
              mode === "register" && form.password
                ? passwordValid
                  ? "#22c55e"
                  : "#ef4444"
                : "var(--gray-300)"
          }}
        />

        {/* Live password strength checker */}
        {mode === "register" && showPasswordRules ? (
          <div
            style={{
              background: "var(--bg)",
              border: "1px solid var(--gray-200)",
              borderRadius: 8,
              padding: "10px 12px",
              display: "grid",
              gap: 6
            }}
          >
            <p style={{
              margin: "0 0 4px 0",
              fontSize: "11px",
              fontWeight: 600,
              color: "var(--text-secondary)",
              textTransform: "uppercase",
              letterSpacing: "0.05em"
            }}>
              Password Requirements
            </p>
            {passwordRules.map((rule) => {
              const passed = rule.test(form.password);
              return (
                <div key={rule.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: "14px" }}>{passed ? "✅" : "❌"}</span>
                  <span style={{ fontSize: "13px", color: passed ? "#22c55e" : "var(--text-secondary)" }}>
                    {rule.label}
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}

        {error ? (
          <p style={{ color: "var(--error)", margin: "0 0 5px 0", fontSize: "14px" }}>
            ⚠️ {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading || (mode === "register" && !passwordValid)}
          style={{
            border: "1px solid var(--primary)",
            background:
              mode === "register" && !passwordValid ? "#9ca3af" : "var(--primary)",
            color: "#fff",
            borderRadius: 10,
            padding: "10px 14px",
            cursor: mode === "register" && !passwordValid ? "not-allowed" : "pointer",
            transition: "background 0.2s",
            opacity: mode === "register" && !passwordValid ? 0.7 : 1
          }}
        >
          {loading
            ? "Please wait..."
            : mode === "login"
            ? "Login & Continue"
            : "Create Account & Continue"}
        </button>
      </form>

      <p style={{ marginTop: 12, color: "var(--text-secondary)" }}>
        <Link to={isCheckoutFlow ? "/cart" : "/"}>
          {isCheckoutFlow ? "Back to cart" : "Back to home"}
        </Link>
      </p>
    </section>
  );
}

const inputStyle = {
  border: "1px solid var(--gray-300)",
  borderRadius: 10,
  padding: "10px 12px",
  background: "var(--bg)",
  color: "var(--text)"
};

const tabStyle = (active) => ({
  border: "1px solid var(--gray-300)",
  borderRadius: 999,
  padding: "8px 14px",
  background: active ? "var(--primary)" : "transparent",
  color: active ? "#fff" : "var(--text)",
  cursor: "pointer"
});
