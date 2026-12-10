import React, { useEffect, useState } from "react";

const STORAGE_KEY = "school-system-theme";

export default function ThemeToggle() {
    const [theme, setTheme] = useState(
        () => localStorage.getItem(STORAGE_KEY) || "light"
    );

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        document.body.setAttribute("data-theme", theme);

        localStorage.setItem(STORAGE_KEY, theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(current => current === "dark" ? "light" : "dark");
    };

    return (
        <button
            type="button"
            className="admin-theme-switch"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
            <span className="theme-switch-icon">
                {theme === "dark" ? "☀️" : "🌙"}
            </span>
            <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
        </button>
    );
}
