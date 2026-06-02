export function Input(props) {
  return (
    <input
      {...props}
      style={{
        width: "100%",
        border: "1px solid var(--gray-300)",
        borderRadius: 999,
        padding: "10px 12px"
      }}
    />
  );
}
