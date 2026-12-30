import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import "./ThemeToggle.css";

export default function ThemeToggle({ compact = false }) {
  const { theme, setTheme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  if (compact) {
    return (
      <button
        type="button"
        className="theme-toggle-compact"
        onClick={toggleTheme}
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        {isDark ? <Sun size={17} /> : <Moon size={17} />}
      </button>
    );
  }

  return (
    <div className="theme-toggle-group" role="group" aria-label="Theme mode">
      <button
        type="button"
        className={!isDark ? "theme-toggle-btn active" : "theme-toggle-btn"}
        onClick={() => setTheme("light")}
        aria-pressed={!isDark}
      >
        <Sun size={15} />
        <span>Light</span>
      </button>

      <button
        type="button"
        className={isDark ? "theme-toggle-btn active" : "theme-toggle-btn"}
        onClick={() => setTheme("dark")}
        aria-pressed={isDark}
      >
        <Moon size={15} />
        <span>Dark</span>
      </button>
    </div>
  );
}
