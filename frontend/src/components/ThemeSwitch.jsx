import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";

export default function ThemeSwitch() {
  const { theme, toggle } = useTheme();
  return (
    <button onClick={toggle} className="rounded-full p-2.5 hover:bg-[var(--surface)]" aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>
      {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
