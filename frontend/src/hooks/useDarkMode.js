import { useEffect, useState } from "react";

const KEY = "ecommerce-theme";

export const useDarkMode = () => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem(KEY, darkMode ? "dark" : "light");
  }, [darkMode]);

  return { darkMode, toggleDarkMode: () => setDarkMode((prev) => !prev) };
};
