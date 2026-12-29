
/* ==========================================
   NEXORA PHASE 14
   INTELLIGENCE & PERSONALISATION
========================================== */

const P14_SETTINGS_KEY = "nexora_dashboard_settings";

/* ---------- SAFE DATA ---------- */

function p14Tasks() {
    return Array.isArray(tasks) ? tasks : [];
}

function p14Goals() {
    return Array.isArray(goals) ? goals : [];
}

function p14DateKey(date) {
    return date.toDateString();
}

function p14CompletedBetween(start, end) {
    return p14Tasks().filter(task => {
        if (!task.completed || !task.completedAt) return false;

        const date = new Date(task.completedAt);
        return date >= start && date < end;
    });
}

/* ==========================================
   14.1 ADAPTIVE DASHBOARD
========================================== */

function p14LoadSettings() {
    try {
        const data = JSON.parse(
            localStorage.getItem(P14_SETTINGS_KEY)
        );

        return data && typeof data === "object" &&
            !Array.isArray(data) ? data : {};

    } catch (error) {
        return {};
    }
}

function p14SaveSettings(settings) {
    localStorage.setItem(
        P14_SETTINGS_KEY,
        JSON.stringify(settings)
    );
}

function p14InitDashboard() {

    const controls = document.querySelectorAll(
        "[data-dashboard]"
    );

    const settings = p14LoadSettings();

    controls.forEach(control => {

        const id = control.dataset.dashboard;
        const section = document.getElementById(id);

        if (!section) return;

        const visible = settings[id] !== false;

        control.checked = visible;
        section.style.display = visible ? "" : "none";

        control.addEventListener("change", () => {

            section.style.display =
                control.checked ? "" : "none";

            const updated = p14LoadSettings();
            updated[id] = control.checked;

            p14SaveSettings(updated);
        });
    });
}

/* ==========================================
   14.2 WEEKLY & MONTHLY REPORTS
========================================== */

function p14GenerateReports() {

    const weekly = document.getElementById(
        "p14-weekly-report"
    );

    const monthly = document.getElementById(
        "p14-monthly-report"
    );

    if (!weekly || !monthly) return;

    const now = new Date();

    const weekStart = new Date(now);
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(now.getDate() - 6);

    const monthStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        1
    );

    const weekTasks = p14CompletedBetween(
        weekStart,
        new Date(now.getTime() + 86400000)
    );

    const monthTasks = p14CompletedBetween(
        monthStart,
        new Date(now.getTime() + 86400000)
    );

    const pending = p14Tasks().filter(
        task => !task.completed
    ).length;

    weekly.textContent =
        "Completed in the last 7 days: " +
        weekTasks.length +
        " | Currently pending: " + pending;

    monthly.textContent =
        "Completed this month: " +
        monthTasks.length +
        " | Total tasks: " + p14Tasks().length;
}

/* ==========================================
   14.3 PRODUCTIVITY TREND COMPARISON
========================================== */

function p14GenerateTrends() {

    const display = document.getElementById(
        "p14-trend-report"
    );

    if (!display) return;

    const now = new Date();

    const currentStart = new Date(now);
    currentStart.setHours(0, 0, 0, 0);
    currentStart.setDate(now.getDate() - 6);

    const previousStart = new Date(currentStart);
    previousStart.setDate(currentStart.getDate() - 7);

    const previousEnd = new Date(currentStart);

    const current = p14CompletedBetween(
        currentStart,
        new Date(now.getTime() + 86400000)
    ).length;

    const previous = p14CompletedBetween(
        previousStart,
        previousEnd
    ).length;

    let message;

    if (current > previous) {
        message = "Your weekly completions increased by " +
            (current - previous) + " task(s).";
    } else if (current < previous) {
        message = "Your weekly completions decreased by " +
            (previous - current) + " task(s).";
    } else {
        message = "Your weekly completion count is unchanged.";
    }

    display.textContent =
        "Previous 7 days: " + previous +
        " | Current 7 days: " + current +
        " | " + message;
}

/* ==========================================
   14.4 SMART GOAL TRACKING
========================================== */

function p14GenerateGoalInsights() {

    const display = document.getElementById(
        "p14-goal-insights"
    );

    if (!display) return;

    display.innerHTML = "";

    const validGoals = p14Goals();

    if (validGoals.length === 0) {
        display.textContent =
            "Create a goal to start receiving goal insights.";
        return;
    }

    validGoals.forEach(goal => {

        const item = document.createElement("p");

        const title = goal.title || "Untitled goal";
        const progress = Math.min(
            100,
            Math.max(0, Number(goal.progress) || 0)
        );

        let status = "In progress";

        if (progress >= 100) {
            status = "Completed";
        } else if (goal.deadline) {

            const deadline = new Date(
                goal.deadline + "T00:00:00"
            );

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (!isNaN(deadline.getTime()) &&
                deadline < today) {
                status = "Past deadline";
            }
        }

        item.textContent =
            title + " — " + progress + "% — " + status;

        display.appendChild(item);
    });
}

/* ==========================================
   14.5 PERSONALISED RECOMMENDATIONS
========================================== */

function p14GenerateRecommendations() {

    const display = document.getElementById(
        "p14-personal-recommendations"
    );

    if (!display) return;

    display.innerHTML = "";

    const allTasks = p14Tasks();

    const pending = allTasks.filter(
        task => !task.completed
    );

    const overdue = pending.filter(task => {

        if (!task.deadline) return false;

        const deadline = new Date(
            task.deadline + "T00:00:00"
        );

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return !isNaN(deadline.getTime()) &&
            deadline < today;
    });

    const highPriority = pending.filter(
        task => task.priority === "high"
    );

    const recommendations = [];

    if (overdue.length > 0) {
        recommendations.push(
            "Review your " + overdue.length +
            " overdue task(s) and adjust their deadlines."
        );
    }

    if (highPriority.length > 0) {
        recommendations.push(
            "Prioritise your " + highPriority.length +
            " high-priority pending task(s)."
        );
    }

    if (pending.length >= 8) {
        recommendations.push(
            "Your task list is large. Break it into manageable sessions."
        );
    }

    if (pending.length === 0) {
        recommendations.push(
            "All tasks are complete. Review your goals and plan ahead."
        );
    }

    if (recommendations.length === 0) {
        recommendations.push(
            "Your workload looks manageable. Keep making steady progress."
        );
    }

    recommendations.forEach(message => {
        const item = document.createElement("p");
        item.textContent = message;
        display.appendChild(item);
    });
}

/* ==========================================
   PHASE 14 REFRESH ENGINE
========================================== */

function refreshPhase14() {

    p14GenerateReports();
    p14GenerateTrends();
    p14GenerateGoalInsights();
    p14GenerateRecommendations();
}

/* ==========================================
   INITIALISATION
========================================== */

function initialisePhase14() {

    p14InitDashboard();
    refreshPhase14();

}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initialisePhase14
    );

} else {

    initialisePhase14();

}
