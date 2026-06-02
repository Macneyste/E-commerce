export function Toast({ message }) {
  if (!message) return null;
  return (
    <div role="status" aria-live="polite" style={{ position: "fixed", top: 12, right: 12, padding: 10, background: "var(--primary)", color: "#fff", borderRadius: 8 }}>
      {message}
    </div>
  );
}
