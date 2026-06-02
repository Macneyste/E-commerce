export function Modal({ open, title, children, onClose }) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", display: "grid", placeItems: "center" }}
    >
      <div style={{ background: "var(--surface)", borderRadius: 12, padding: 20, minWidth: 320 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <h3>{title}</h3>
          <button onClick={onClose} aria-label="Close modal">x</button>
        </div>
        {children}
      </div>
    </div>
  );
}
