import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { updateQuantity, removeFromCart, clearCart } from "../../store/slices/cartSlice";
import { apiClient } from "../../store/api/apiSlice";
import {
  ShoppingBag, User, CreditCard, CheckCircle, ArrowRight, ArrowLeft,
  Trash2, Plus, Minus, Package, Truck, Shield, MapPin, Mail, Phone
} from "lucide-react";

const STEPS = [
  { key: "cart",    label: "Cart",         icon: ShoppingBag },
  { key: "info",    label: "Shipping",     icon: MapPin },
  { key: "payment", label: "Payment",      icon: CreditCard },
  { key: "done",    label: "Confirmation", icon: CheckCircle }
];

export function CheckoutWizard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cart = useSelector((s) => s.cart);
  const user = useSelector((s) => s.auth.user);

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderResult, setOrderResult] = useState(null);

  const [shipping, setShipping] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: "",
    city: "",
    country: "",
    zip: ""
  });

  const [payment, setPayment] = useState({
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: ""
  });

  const subtotal = useMemo(
    () => cart.items.reduce((s, i) => s + i.price * i.quantity, 0),
    [cart.items]
  );
  const tax = Number((subtotal * 0.1).toFixed(2));
  const shippingCost = subtotal > 100 ? 0 : 9.99;
  const total = Number((subtotal + tax + shippingCost).toFixed(2));

  /* ── Validation ── */
  const canProceed = () => {
    if (step === 0) return cart.items.length > 0;
    if (step === 1) return shipping.fullName && shipping.email && shipping.address && shipping.city && shipping.country;
    if (step === 2) return payment.cardNumber.replace(/\s/g, "").length >= 12 && payment.expiry && payment.cvv;
    return false;
  };

  /* ── Place order ── */
  const placeOrder = async () => {
    try {
      setLoading(true);
      setError("");
      const payload = {
        items: cart.items.map((i) => ({ productId: i.id, quantity: i.quantity })),
        shippingAddress: shipping
      };
      const order = await apiClient.createOrder(payload);
      setOrderResult(order);
      dispatch(clearCart());
      setStep(3);
    } catch (err) {
      setError(err?.response?.data?.message || "Order failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    setError("");
    if (step === 2) return placeOrder();
    setStep((s) => Math.min(s + 1, 3));
  };

  const handleBack = () => {
    setError("");
    setStep((s) => Math.max(s - 1, 0));
  };

  /* ── Format card number ── */
  const formatCard = (v) => {
    const digits = v.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
  };
  const formatExpiry = (v) => {
    const d = v.replace(/\D/g, "").slice(0, 4);
    if (d.length >= 3) return d.slice(0, 2) + "/" + d.slice(2);
    return d;
  };

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "30px 16px 60px" }}>
      {/* ── Step tracker ── */}
      <StepTracker current={step} />

      {error && (
        <div style={{ ...alertBox, background: "rgba(239,68,68,0.08)", color: "#ef4444", marginTop: 20 }}>
          {error}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: step < 3 ? "1fr 340px" : "1fr", gap: 28, marginTop: 28, alignItems: "start" }}>
        {/* ── Left: Step content ── */}
        <div style={cardStyle}>
          {step === 0 && <CartStep cart={cart} dispatch={dispatch} />}
          {step === 1 && <ShippingStep data={shipping} onChange={setShipping} />}
          {step === 2 && <PaymentStep data={payment} onChange={setPayment} formatCard={formatCard} formatExpiry={formatExpiry} />}
          {step === 3 && <ConfirmationStep order={orderResult} navigate={navigate} />}
        </div>

        {/* ── Right: Order summary (steps 0-2) ── */}
        {step < 3 && (
          <div style={{ ...cardStyle, position: "sticky", top: 90 }}>
            <h4 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 800 }}>Order Summary</h4>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14 }}>
              {cart.items.map((item) => (
                <div key={item.id} style={{ display: "flex", justifyContent: "space-between", color: "var(--text-secondary)" }}>
                  <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", paddingRight: 10 }}>
                    {item.name} × {item.quantity}
                  </span>
                  <span style={{ fontWeight: 600, color: "var(--text)" }}>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <hr style={divider} />

            <SummaryRow label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
            <SummaryRow label="Tax (10%)" value={`$${tax.toFixed(2)}`} />
            <SummaryRow label="Shipping" value={shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`} highlight={shippingCost === 0} />

            <hr style={divider} />

            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 18 }}>
              <span>Total</span>
              <span style={{ color: "var(--primary)" }}>${total.toFixed(2)}</span>
            </div>

            {shippingCost === 0 && (
              <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--success)", fontWeight: 600 }}>
                <Truck size={14} /> Free shipping on orders over $100
              </div>
            )}

            {/* ── Action buttons ── */}
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              {step > 0 && (
                <button type="button" onClick={handleBack} style={secondaryBtn}>
                  <ArrowLeft size={15} /> Back
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                disabled={!canProceed() || loading}
                style={{
                  ...primaryBtn,
                  opacity: !canProceed() || loading ? 0.5 : 1,
                  cursor: !canProceed() || loading ? "not-allowed" : "pointer"
                }}
              >
                {loading
                  ? "Processing..."
                  : step === 2
                  ? <>Pay ${total.toFixed(2)} <Shield size={15} /></>
                  : <>Continue <ArrowRight size={15} /></>
                }
              </button>
            </div>

            <p style={{ margin: "14px 0 0", fontSize: 11, color: "var(--text-secondary)", textAlign: "center" }}>
              <Shield size={11} style={{ verticalAlign: -2, marginRight: 4 }} />
              Secure checkout — your data is encrypted
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Step Tracker (visual timeline)
   ═══════════════════════════════════════════════ */
function StepTracker({ current }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0 }}>
      {STEPS.map((s, i) => {
        const done = i < current;
        const active = i === current;
        const Icon = s.icon;
        return (
          <div key={s.key} style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, minWidth: 80 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: done ? "var(--success)" : active ? "var(--primary)" : "var(--gray-200)",
                  color: done || active ? "#fff" : "var(--text-secondary)",
                  transition: "all 0.3s ease",
                  boxShadow: active ? "0 0 0 4px rgba(63,61,158,0.18)" : "none"
                }}
              >
                {done ? <CheckCircle size={18} /> : <Icon size={18} />}
              </div>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: active || done ? 700 : 500,
                  color: active ? "var(--primary)" : done ? "var(--success)" : "var(--text-secondary)"
                }}
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                style={{
                  width: 60,
                  height: 3,
                  borderRadius: 2,
                  background: i < current ? "var(--success)" : "var(--gray-200)",
                  marginBottom: 22,
                  transition: "background 0.3s"
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Step 0 — Cart Review
   ═══════════════════════════════════════════════ */
function CartStep({ cart, dispatch }) {
  if (cart.items.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "50px 20px" }}>
        <ShoppingBag size={56} style={{ color: "var(--gray-300)", marginBottom: 16 }} />
        <h3 style={{ margin: 0, color: "var(--text)" }}>Your cart is empty</h3>
        <p style={{ color: "var(--text-secondary)", marginTop: 6 }}>Add some products to get started!</p>
      </div>
    );
  }

  return (
    <div>
      <h3 style={stepTitle}><ShoppingBag size={20} /> Review Your Cart</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {cart.items.map((item) => (
          <div
            key={item.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: 14,
              border: "1px solid var(--gray-200)",
              borderRadius: 14,
              background: "var(--bg)"
            }}
          >
            <Package size={28} style={{ color: "var(--primary)", flexShrink: 0 }} />

            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item.name}
              </p>
              <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>
                ${Number(item.price).toFixed(2)} each
              </p>
            </div>

            {/* Quantity controls */}
            <div style={{ display: "flex", alignItems: "center", gap: 0, border: "1px solid var(--gray-300)", borderRadius: 10, overflow: "hidden" }}>
              <button
                onClick={() => dispatch(item.quantity <= 1 ? removeFromCart(item.id) : updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}
                style={qtyBtn}
              >
                <Minus size={13} />
              </button>
              <span style={{ padding: "6px 12px", fontSize: 14, fontWeight: 700, minWidth: 28, textAlign: "center" }}>
                {item.quantity}
              </span>
              <button
                onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                style={qtyBtn}
              >
                <Plus size={13} />
              </button>
            </div>

            <span style={{ fontWeight: 800, fontSize: 15, minWidth: 70, textAlign: "right" }}>
              ${(item.price * item.quantity).toFixed(2)}
            </span>

            <button
              onClick={() => dispatch(removeFromCart(item.id))}
              style={{ background: "none", border: "none", color: "var(--error)", cursor: "pointer", padding: 4 }}
              title="Remove"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Step 1 — Shipping Info
   ═══════════════════════════════════════════════ */
function ShippingStep({ data, onChange }) {
  const set = (key) => (e) => onChange({ ...data, [key]: e.target.value });

  return (
    <div>
      <h3 style={stepTitle}><MapPin size={20} /> Shipping Information</h3>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <InputField icon={<User size={16} />} label="Full Name" value={data.fullName} onChange={set("fullName")} placeholder="John Doe" required />
        <InputField icon={<Mail size={16} />} label="Email" type="email" value={data.email} onChange={set("email")} placeholder="john@example.com" required />
        <InputField icon={<Phone size={16} />} label="Phone" type="tel" value={data.phone} onChange={set("phone")} placeholder="+1 234 567 890" />
        <InputField icon={<MapPin size={16} />} label="City" value={data.city} onChange={set("city")} placeholder="New York" required />
      </div>

      <div style={{ marginTop: 14 }}>
        <InputField icon={<MapPin size={16} />} label="Street Address" value={data.address} onChange={set("address")} placeholder="123 Main St, Apt 4B" required />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 14 }}>
        <InputField label="Country" value={data.country} onChange={set("country")} placeholder="United States" required />
        <InputField label="ZIP / Postal Code" value={data.zip} onChange={set("zip")} placeholder="10001" />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Step 2 — Payment
   ═══════════════════════════════════════════════ */
function PaymentStep({ data, onChange, formatCard, formatExpiry }) {
  const set = (key, formatter) => (e) => {
    const val = formatter ? formatter(e.target.value) : e.target.value;
    onChange({ ...data, [key]: val });
  };

  return (
    <div>
      <h3 style={stepTitle}><CreditCard size={20} /> Payment Details</h3>

      {/* Visual card preview */}
      <div
        style={{
          background: "linear-gradient(135deg, #3f3d9e 0%, #6c63ff 100%)",
          borderRadius: 18,
          padding: "28px 24px",
          color: "#fff",
          marginBottom: 24,
          position: "relative",
          overflow: "hidden",
          minHeight: 180,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between"
        }}
      >
        <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
        <div style={{ position: "absolute", bottom: -40, left: -20, width: 160, height: 160, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <CreditCard size={28} />
          <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.8 }}>CREDIT CARD</span>
        </div>

        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "0.12em", marginTop: 20 }}>
          {data.cardNumber || "•••• •••• •••• ••••"}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 13 }}>
          <div>
            <div style={{ fontSize: 10, opacity: 0.6, textTransform: "uppercase" }}>Card Holder</div>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{data.cardName || "YOUR NAME"}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, opacity: 0.6, textTransform: "uppercase" }}>Expires</div>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{data.expiry || "MM/YY"}</div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gap: 14 }}>
        <InputField icon={<User size={16} />} label="Cardholder Name" value={data.cardName} onChange={set("cardName")} placeholder="John Doe" required />
        <InputField icon={<CreditCard size={16} />} label="Card Number" value={data.cardNumber} onChange={set("cardNumber", formatCard)} placeholder="1234 5678 9012 3456" maxLength={19} required />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <InputField label="Expiry" value={data.expiry} onChange={set("expiry", formatExpiry)} placeholder="MM/YY" maxLength={5} required />
          <InputField label="CVV" type="password" value={data.cvv} onChange={(e) => onChange({ ...data, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })} placeholder="•••" maxLength={4} required />
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Step 3 — Confirmation
   ═══════════════════════════════════════════════ */
function ConfirmationStep({ order, navigate }) {
  return (
    <div style={{ textAlign: "center", padding: "40px 20px" }}>
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: "50%",
          background: "rgba(16,185,129,0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 20px",
          animation: "scaleIn 0.5s ease"
        }}
      >
        <CheckCircle size={40} style={{ color: "var(--success)" }} />
      </div>

      <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>Order Confirmed! 🎉</h2>
      <p style={{ color: "var(--text-secondary)", marginTop: 8, fontSize: 15 }}>
        Thank you for your purchase. Your order has been placed successfully.
      </p>

      {order && (
        <div
          style={{
            display: "inline-block",
            margin: "24px auto",
            padding: "16px 28px",
            background: "rgba(63,61,158,0.06)",
            borderRadius: 14,
            textAlign: "left"
          }}
        >
          <div style={{ display: "grid", gap: 8, fontSize: 14 }}>
            <div><span style={{ color: "var(--text-secondary)" }}>Order Number:</span> <strong>{order.orderNumber}</strong></div>
            <div><span style={{ color: "var(--text-secondary)" }}>Items:</span> <strong>{order.items?.length} product(s)</strong></div>
            <div><span style={{ color: "var(--text-secondary)" }}>Total Paid:</span> <strong style={{ color: "var(--primary)" }}>${order.total?.toFixed(2)}</strong></div>
            <div><span style={{ color: "var(--text-secondary)" }}>Status:</span> <strong style={{ color: "var(--success)" }}>✓ Confirmed</strong></div>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 28 }}>
        <button
          onClick={() => navigate("/profile")}
          style={secondaryBtn}
        >
          <Package size={16} /> View Orders
        </button>
        <button
          onClick={() => navigate("/shop")}
          style={primaryBtn}
        >
          Continue Shopping <ArrowRight size={16} />
        </button>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 32,
          marginTop: 36,
          padding: "20px 0",
          borderTop: "1px solid var(--gray-200)"
        }}
      >
        <InfoBadge icon={<Truck size={18} />} title="Free Delivery" sub="2-5 business days" />
        <InfoBadge icon={<Shield size={18} />} title="Secure Payment" sub="256-bit encryption" />
        <InfoBadge icon={<Package size={18} />} title="Easy Returns" sub="30-day return policy" />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Reusable components
   ═══════════════════════════════════════════════ */
function InputField({ icon, label, ...props }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
        {label}
      </span>
      <div style={{ position: "relative" }}>
        {icon && (
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)", pointerEvents: "none" }}>
            {icon}
          </span>
        )}
        <input
          {...props}
          style={{
            width: "100%",
            padding: icon ? "10px 14px 10px 38px" : "10px 14px",
            border: "1px solid var(--gray-300)",
            borderRadius: 10,
            background: "var(--bg)",
            color: "var(--text)",
            fontSize: 14,
            outline: "none",
            boxSizing: "border-box",
            fontFamily: "inherit",
            transition: "border-color 0.15s, box-shadow 0.15s"
          }}
          onFocus={(e) => { e.target.style.borderColor = "var(--primary)"; e.target.style.boxShadow = "0 0 0 3px rgba(63,61,158,0.1)"; }}
          onBlur={(e) => { e.target.style.borderColor = "var(--gray-300)"; e.target.style.boxShadow = "none"; }}
        />
      </div>
    </label>
  );
}

function SummaryRow({ label, value, highlight }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 6 }}>
      <span style={{ color: "var(--text-secondary)" }}>{label}</span>
      <span style={{ fontWeight: 600, color: highlight ? "var(--success)" : "var(--text)" }}>{value}</span>
    </div>
  );
}

function InfoBadge({ icon, title, sub }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div style={{ color: "var(--primary)" }}>{icon}</div>
      <span style={{ fontSize: 12, fontWeight: 700 }}>{title}</span>
      <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{sub}</span>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Shared styles
   ═══════════════════════════════════════════════ */
const cardStyle = {
  background: "var(--surface)",
  border: "1px solid var(--gray-200)",
  borderRadius: 20,
  padding: 24,
  boxShadow: "0 4px 24px rgba(0,0,0,0.03)"
};

const stepTitle = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  margin: "0 0 20px",
  fontSize: 18,
  fontWeight: 800,
  color: "var(--text)"
};

const divider = {
  border: "none",
  borderTop: "1px solid var(--gray-200)",
  margin: "14px 0"
};

const alertBox = {
  padding: "12px 16px",
  borderRadius: 12,
  fontWeight: 600,
  fontSize: 14
};

const primaryBtn = {
  flex: 1,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  background: "var(--primary)",
  color: "#fff",
  border: "none",
  borderRadius: 12,
  padding: "12px 20px",
  fontWeight: 700,
  fontSize: 14,
  cursor: "pointer",
  transition: "opacity 0.15s",
  fontFamily: "inherit"
};

const secondaryBtn = {
  flex: 1,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  background: "transparent",
  color: "var(--text)",
  border: "1px solid var(--gray-300)",
  borderRadius: 12,
  padding: "12px 20px",
  fontWeight: 700,
  fontSize: 14,
  cursor: "pointer",
  transition: "all 0.15s",
  fontFamily: "inherit"
};

const qtyBtn = {
  background: "none",
  border: "none",
  padding: "6px 10px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  color: "var(--text)"
};
