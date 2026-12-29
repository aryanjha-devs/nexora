
/* NEXORA SETTINGS ENGINE */

const SETTINGS_KEY = "nexora_settings";

const defaultSettings = {
    theme: "dark",
    accent: "#7667ff",
    greeting: "Welcome back!",
    sidebarCollapsed: false
};

function loadSettings() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(SETTINGS_KEY)
        );

        return {
            ...defaultSettings,
            ...(saved && typeof saved === "object" ? saved : {})
        };
    } catch (error) {
        console.error("Settings loading failed:", error);
        return { ...defaultSettings };
    }
}

let settings = loadSettings();

function saveSettings() {
    localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(settings)
    );
}

function applySettings() {
    document.documentElement.dataset.theme = settings.theme;

    document.documentElement.style.setProperty(
        "--accent",
        settings.accent
    );

    const greeting = document.getElementById("dashboard-greeting");

    if (greeting) {
        const hour = new Date().getHours();
        greeting.textContent = settings.greeting !== defaultSettings.greeting
            ? settings.greeting
            : (hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening") + ", User 👋";
    }

    const sidebar = document.getElementById("sidebar");

    if (sidebar) {
        sidebar.classList.toggle(
            "collapsed",
            settings.sidebarCollapsed
        );
    }

    if (typeof refreshAnalytics === "function") refreshAnalytics();

    const themeButton = document.getElementById("theme-toggle");

    if (themeButton) {
        themeButton.textContent =
            settings.theme === "dark"
                ? "Switch to Light Mode"
                : "Switch to Dark Mode";
    }
}

function toggleTheme() {
    settings.theme =
        settings.theme === "dark" ? "light" : "dark";

    saveSettings();
    applySettings();
}

function changeAccent(color) {
    const allowedColors = [
        "#7667ff",
        "#22c58b",
        "#ff647c",
        "#f5a623",
        "#2196f3"
    ];

    if (!allowedColors.includes(color)) return;

    settings.accent = color;
    saveSettings();
    applySettings();
}

function updateGreeting(value) {
    const greeting = value.trim();

    if (!greeting) return;

    settings.greeting = greeting.slice(0, 45);

    saveSettings();
    applySettings();
}

function toggleSidebar() {
    settings.sidebarCollapsed = !settings.sidebarCollapsed;

    saveSettings();
    applySettings();
}

document.addEventListener("DOMContentLoaded", applySettings);

document.getElementById("theme-toggle")
    .addEventListener("click", toggleTheme);

document.querySelectorAll(".accent-options button")
    .forEach(button => {
        button.addEventListener("click", () => {
            changeAccent(button.dataset.color);
        });
    });

document.getElementById("save-greeting")
    .addEventListener("click", () => {
        updateGreeting(
            document.getElementById("greeting-input").value
        );
    });

document.getElementById("sidebar-collapse")
    .addEventListener("click", toggleSidebar);