import { Button } from "./Button";
import { MoonIcon, SunIcon } from "./Icons";

export function DarkModeToggle({ darkMode, onToggle }) {
  return (
    <Button
      onClick={onToggle}
      aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
      title={darkMode ? "Light mode" : "Dark mode"}
      style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
    >
      {darkMode ? <SunIcon /> : <MoonIcon />}
      <span>{darkMode ? "Light" : "Dark"}</span>
    </Button>
  );
}
