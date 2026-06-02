export function Button({ children, variant = "primary", style, ...props }) {
  const bg = variant === "primary" ? "var(--primary)" : "transparent";
  const color = variant === "primary" ? "#fff" : "var(--text)";
  return (
    <button
      {...props}
      style={{
        borderRadius: 999,
        border: "1px solid var(--gray-300)",
        padding: "10px 16px",
        background: bg,
        color,
        cursor: "pointer",
        transition: "transform 200ms ease",
        ...style
      }}
    >
      {children}
    </button>
  );
}
