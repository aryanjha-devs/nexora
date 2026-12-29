// NEXORA NAVIGATION SYSTEM
const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menu-toggle");
const backdrop = document.getElementById("backdrop");
const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page-section");

function setMenu(open) {
    sidebar.classList.toggle("open", open);
    backdrop.classList.toggle("show", open);
    menuToggle.setAttribute("aria-expanded", open);
}

function showPage(name) {
    if (![...pages].some(page => page.id === name)) name = "dashboard";

    pages.forEach(page => page.classList.toggle("active", page.id === name));

    navLinks.forEach(link => {
        const current = link.hash === "#" + name;
        link.classList.toggle("active", current);
        if (current) document.getElementById("page-title").textContent = link.textContent;
    });

    setMenu(false);
    window.scrollTo({ top: 0, behavior: "instant" });
    refreshAnalytics(); // charts can only be drawn while visible
}

menuToggle.addEventListener("click", () => setMenu(!sidebar.classList.contains("open")));
backdrop.addEventListener("click", () => setMenu(false));

// Switch pages immediately so fields can be focused right after a click
navLinks.forEach(link => link.addEventListener("click", event => {
    event.preventDefault();
    history.pushState(null, "", link.hash);
    showPage(link.hash.slice(1));
}));

window.addEventListener("popstate", () => showPage(location.hash.slice(1)));

document.addEventListener("keydown", event => {
    if (event.key === "Escape") setMenu(false);
});

showPage(location.hash.slice(1));


// DASHBOARD DATE

function updateDashboardDate() {

    const dateElement = document.getElementById("current-date");

    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}

updateDashboardDate();


// DASHBOARD STATISTICS

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const rate = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("total-tasks")
        .textContent = total;

    document.getElementById("completed-tasks")
        .textContent = completed;

    document.getElementById("pending-tasks")
        .textContent = pending;

    document.getElementById("progress-label")
        .textContent = rate + "%";

    document.getElementById("progress-fill")
        .style.width = rate + "%";

}

updateStatistics();

document.getElementById("add-task-btn").addEventListener("click", () => {
    document.querySelector('a[href="#tasks"]').click();
    document.getElementById("task-title").focus();
});

// DASHBOARD START FOCUS BUTTON

document.getElementById("start-focus-btn").addEventListener("click", () => {

    document.querySelector('a[href="#focus"]').click();

    document.getElementById("timer-start").click();

});

/* NEXORA SPLASH SCREEN */

window.addEventListener("load", () => {
    setTimeout(() => {
        const splash = document.getElementById("splash-screen");

        if (splash) {
            splash.classList.add("hide");

            setTimeout(() => {
                splash.remove();
            }, 600);
        }
    }, 900);
});
/* OFFLINE SUPPORT (needs http://localhost or https) */
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js")
        .catch(error => console.warn("Offline support unavailable:", error));
}
