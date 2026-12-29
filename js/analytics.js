
/* =========================================
   NEXORA ADVANCED ANALYTICS
   ========================================= */


/* ---------- SAFE DATA ---------- */

function getSafeTasks() {
    return Array.isArray(tasks) ? tasks.filter(
        task => task && typeof task === "object"
    ) : [];
}

function getSafeGoals() {
    return typeof goals !== "undefined" && Array.isArray(goals)
        ? goals.filter(goal => goal && typeof goal === "object")
        : [];
}

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}


/* ---------- BASIC ANALYTICS ---------- */

function getAnalytics() {
    const validTasks = getSafeTasks();

    const total = validTasks.length;

    const completed = validTasks.filter(
        task => task.completed
    ).length;

    const highPriority = validTasks.filter(
        task => task.priority === "high" && !task.completed
    ).length;

    const rate = total === 0
        ? 0
        : Math.round(completed / total * 100);

    return {
        total,
        completed,
        highPriority,
        rate
    };
}


function updateAnalytics() {
    const data = getAnalytics();

    setText("analytics-total", data.total);
    setText("analytics-completed", data.completed);
    setText("analytics-rate", data.rate + "%");
    setText("analytics-high", data.highPriority);

    setText(
        "analytics-sessions",
        typeof focusSessions !== "undefined" ? focusSessions : 0
    );

    setText(
        "analytics-minutes",
        typeof focusMinutes !== "undefined" ? focusMinutes : 0
    );

    const validGoals = getSafeGoals();

    const completedGoals = validGoals.filter(
        goal => goal.completed
    ).length;

    const averageProgress = validGoals.length
        ? Math.round(
            validGoals.reduce(
                (sum, goal) => sum + (Number(goal.progress) || 0),
                0
            ) / validGoals.length
        )
        : 0;

    setText("analytics-goals-total", validGoals.length);
    setText("analytics-goals-completed", completedGoals);
    setText("analytics-goals-progress", averageProgress + "%");
}


/* ---------- WEEKLY CHART ---------- */

function drawWeeklyChart() {
    const canvas = document.getElementById("weekly-chart");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!width || !height) return;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    const today = new Date();
    const mondayOffset = (today.getDay() + 6) % 7;

    const counts = days.map((day, index) => {
        const date = new Date();

        date.setDate(
            date.getDate() - mondayOffset + index
        );

        date.setHours(0, 0, 0, 0);

        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);

        return getSafeTasks().filter(task =>
            task.completedAt &&
            task.completedAt >= date.getTime() &&
            task.completedAt < nextDate.getTime()
        ).length;
    });

    const maxValue = Math.max(1, ...counts);

    const padding = 30;
    const chartHeight = height - 55;
    const slotWidth = (width - padding * 2) / 7;

    counts.forEach((count, index) => {
        const barWidth = Math.min(22, slotWidth * 0.5);

        const barHeight =
            count / maxValue * (chartHeight - 15);

        const x = padding + index * slotWidth +
            (slotWidth - barWidth) / 2;

        const y = chartHeight - barHeight;

        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
        ctx.fillRect(
            x,
            y,
            barWidth,
            Math.max(3, barHeight)
        );

        ctx.fillStyle = "#9299aa";
        ctx.font = "11px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            days[index],
            x + barWidth / 2,
            height - 10
        );

        ctx.fillText(
            String(count),
            x + barWidth / 2,
            Math.max(12, y - 7)
        );
    });
}


/* ---------- PRIORITY CHART ---------- */

function drawPriorityChart() {
    const canvas = document.getElementById("priority-chart");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!width || !height) return;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const validTasks = getSafeTasks();

    const counts = [
        validTasks.filter(t => t.priority === "high").length,
        validTasks.filter(t => t.priority === "medium").length,
        validTasks.filter(t => t.priority === "low").length
    ];

    const labels = ["High", "Medium", "Low"];

    const maxValue = Math.max(1, ...counts);

    const padding = 30;
    const slotWidth = (width - padding * 2) / 3;

    counts.forEach((count, index) => {
        const barWidth = Math.min(40, slotWidth * 0.5);

        const barHeight =
            count / maxValue * (height - 65);

        const x = padding + index * slotWidth +
            (slotWidth - barWidth) / 2;

        const y = height - 40 - barHeight;

        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();

        ctx.fillRect(
            x,
            y,
            barWidth,
            barHeight
        );

        ctx.fillStyle = "#9299aa";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            labels[index],
            x + barWidth / 2,
            height - 15
        );

        ctx.fillText(
            String(count),
            x + barWidth / 2,
            Math.max(12, y - 8)
        );
    });
}


/* ---------- PRODUCTIVITY INSIGHTS ---------- */

function updateProductivityInsights() {
    const validTasks = getSafeTasks();

    const total = validTasks.length;

    const completed = validTasks.filter(
        task => task.completed
    ).length;

    const completionRate = total > 0
        ? Math.round(completed / total * 100)
        : 0;

    const insight = document.getElementById("productivity-insight");

    if (!insight) return;

    if (total === 0) {
        insight.textContent =
            "Start adding tasks to see your productivity insights.";
    } else if (completionRate === 100) {
        insight.textContent =
            "Excellent! You've completed all your tasks.";
    } else if (completionRate >= 70) {
        insight.textContent =
            "Great progress! Keep maintaining your momentum.";
    } else if (completionRate >= 40) {
        insight.textContent =
            "You're making progress. Focus on completing pending tasks.";
    } else {
        insight.textContent =
            "Try prioritising important tasks and completing them one by one.";
    }
}


/* ---------- SMART TASK RECOMMENDATION ---------- */

function updateTaskRecommendation() {
    const recommendation =
        document.getElementById("task-recommendation");

    const plannerTitle =
        document.getElementById("recommended-task-title");

    const plannerReason =
        document.getElementById("recommended-task-reason");

    const pendingTasks = getSafeTasks().filter(
        task => !task.completed
    );

    if (pendingTasks.length === 0) {
        const emptyMessage = getSafeTasks().length === 0
            ? "Add a task to receive your first recommendation."
            : "All tasks completed! Great work.";

        if (recommendation) {
            recommendation.textContent = emptyMessage;
        }

        if (plannerTitle) {
            plannerTitle.textContent = emptyMessage;
        }

        if (plannerReason) {
            plannerReason.textContent =
                "Your daily plan will appear when you have pending tasks.";
        }

        return;
    }

    const priorityScore = {
        high: 3,
        medium: 2,
        low: 1
    };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    function getTaskScore(task) {
        let score = priorityScore[task.priority] || 0;

        if (task.deadline) {
            const deadline =
                new Date(task.deadline + "T00:00:00");

            if (!isNaN(deadline.getTime())) {
                const daysLeft = Math.round(
                    (deadline - today) / 86400000
                );

                if (daysLeft <= 0) score += 100;
                else if (daysLeft <= 2) score += 80;
                else if (daysLeft <= 7) score += 50;
            }
        }

        return score;
    }

    pendingTasks.sort(
        (a, b) => getTaskScore(b) - getTaskScore(a)
    );

    const nextTask = pendingTasks[0];

    let reason = "";

    if (nextTask.deadline) {
        const deadline =
            new Date(nextTask.deadline + "T00:00:00");

        if (!isNaN(deadline.getTime())) {
            const daysLeft = Math.round(
                (deadline - today) / 86400000
            );

            if (daysLeft < 0) {
                reason = " because this task is overdue.";
            } else if (daysLeft === 0) {
                reason = " because it is due today.";
            } else if (daysLeft <= 2) {
                reason = " because its deadline is approaching.";
            } else if (daysLeft <= 7) {
                reason = " because it is due within a week.";
            }
        }
    }

    if (!reason && nextTask.priority === "high") {
        reason = " because it has high priority.";
    }

    if (!reason) {
        reason = " based on its priority and deadline.";
    }

    const recommendationText =
        "Recommended next: " + nextTask.title +
        " (Priority: " + (nextTask.priority || "Not set") + ")" +
        reason;

    if (recommendation) {
        recommendation.textContent = recommendationText;
    }

    if (plannerTitle) {
        plannerTitle.textContent = nextTask.title;
    }

    if (plannerReason) {
        plannerReason.textContent =
            "Priority: " +
            (nextTask.priority || "Not set") +
            reason;
    }
}


/* ---------- ADVANCED STATISTICS ---------- */

function updateAdvancedStats() {
    const validTasks = getSafeTasks();

    const total = validTasks.length;

    const completed = validTasks.filter(
        task => task.completed
    ).length;

    const completionRate = total > 0
        ? Math.round(completed / total * 100)
        : 0;

    const highPending = validTasks.filter(
        task => !task.completed && task.priority === "high"
    ).length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdue = validTasks.filter(task => {
        if (task.completed || !task.deadline) return false;

        const deadline =
            new Date(task.deadline + "T00:00:00");

        return !isNaN(deadline.getTime()) && deadline < today;
    }).length;

    const completedToday = validTasks.filter(task => {
        if (!task.completed || !task.completedAt) return false;

        return new Date(task.completedAt).toDateString() ===
            new Date().toDateString();
    }).length;

    setText("advanced-completion-rate", completionRate + "%");
    setText("advanced-high-pending", highPending);
    setText("advanced-overdue", overdue);
    setText("advanced-completed-today", completedToday);
}


/* ---------- DAILY STREAK ---------- */

function getCompletedDates() {
    return [...new Set(
        getSafeTasks()
            .filter(task => task.completed && task.completedAt)
            .map(task =>
                new Date(task.completedAt).toDateString()
            )
    )];
}


function calculateStreak() {
    const completedDates = getCompletedDates();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let streak = 0;

    const checkDate = new Date(today);

    if (!completedDates.includes(checkDate.toDateString())) {
        checkDate.setDate(checkDate.getDate() - 1);
    }

    while (completedDates.includes(checkDate.toDateString())) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
    }

    return streak;
}


function updateStreak() {
    const streak = calculateStreak();

    const streakDisplay =
        document.getElementById("current-streak");

    const streakMessage =
        document.getElementById("streak-message");

    if (!streakDisplay || !streakMessage) return;

    streakDisplay.textContent =
        streak + (streak === 1 ? " Day" : " Days");

    if (streak === 0) {
        streakMessage.textContent =
            "Complete a task today to start your streak!";
    } else {
        streakMessage.textContent =
            "Great consistency! Keep your streak going!";
    }
}


/* ---------- SMART WORKLOAD DETECTOR ---------- */

function updateWorkloadDetector() {
    const message =
        document.getElementById("workload-message");

    const details =
        document.getElementById("workload-details");

    if (!message || !details) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingTasks = getSafeTasks().filter(task => {
        if (task.completed || !task.deadline) return false;

        const deadline =
            new Date(task.deadline + "T00:00:00");

        return !isNaN(deadline.getTime()) && deadline >= today;
    });

    const workload = {};

    upcomingTasks.forEach(task => {
        workload[task.deadline] =
            (workload[task.deadline] || 0) + 1;
    });

    const busyDays = Object.entries(workload)
        .filter(([date, count]) => count >= 4)
        .sort((a, b) => a[0].localeCompare(b[0]));

    details.innerHTML = "";

    if (busyDays.length === 0) {
        message.textContent =
            "Your upcoming workload looks manageable!";

        details.textContent =
            "No overloaded days detected.";

        return;
    }

    message.textContent =
        "⚠️ You have some overloaded days ahead!";

    busyDays.forEach(([date, count]) => {
        const item = document.createElement("p");

        item.textContent =
            new Date(date + "T00:00:00").toLocaleDateString("en-IN") +
            " — " + count + " pending tasks";

        details.appendChild(item);
    });
}


/* ---------- NEGLECTED TASK DETECTOR ---------- */

function updateNeglectedTasks() {
    const message =
        document.getElementById("neglected-message");

    const details =
        document.getElementById("neglected-details");

    if (!message || !details) return;

    const now = Date.now();

    const sevenDays = 7 * 24 * 60 * 60 * 1000;

    const neglected = getSafeTasks().filter(task => {
        if (task.completed || !task.createdAt) return false;

        return now - task.createdAt >= sevenDays;
    });

    details.innerHTML = "";

    if (neglected.length === 0) {
        message.textContent =
            "No neglected tasks detected. Great work!";

        return;
    }

    message.textContent =
        neglected.length +
        " task(s) have been pending for 7+ days.";

    neglected.forEach(task => {
        const item = document.createElement("p");

        const days = Math.floor(
            (now - task.createdAt) / (24 * 60 * 60 * 1000)
        );

        item.textContent =
            task.title + " — Pending for " + days + " days";

        details.appendChild(item);
    });
}


/* ---------- DAILY PRODUCTIVITY SUMMARY ---------- */

function updateDailySummary() {
    const completedDisplay =
        document.getElementById("summary-completed");

    const pendingDisplay =
        document.getElementById("summary-pending");

    const overdueDisplay =
        document.getElementById("summary-overdue");

    const rateDisplay =
        document.getElementById("summary-rate");

    const assessment =
        document.getElementById("summary-assessment");

    const dateDisplay =
        document.getElementById("summary-date");

    if (
        !completedDisplay ||
        !pendingDisplay ||
        !overdueDisplay ||
        !rateDisplay ||
        !assessment ||
        !dateDisplay
    ) return;

    const validTasks = getSafeTasks();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const completedToday = validTasks.filter(task => {
        if (!task.completed || !task.completedAt) return false;

        return new Date(task.completedAt).toDateString() ===
            today.toDateString();
    }).length;

    const pending = validTasks.filter(
        task => !task.completed
    ).length;

    const overdue = validTasks.filter(task => {
        if (task.completed || !task.deadline) return false;

        const deadline =
            new Date(task.deadline + "T00:00:00");

        return !isNaN(deadline.getTime()) && deadline < today;
    }).length;

    const dailyRate = completedToday + pending > 0
        ? Math.round(
            completedToday / (completedToday + pending) * 100
        )
        : 0;

    completedDisplay.textContent = completedToday;
    pendingDisplay.textContent = pending;
    overdueDisplay.textContent = overdue;
    rateDisplay.textContent = dailyRate + "%";

    dateDisplay.textContent =
        today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    if (completedToday === 0 && pending === 0) {
        assessment.textContent =
            "No tasks recorded yet. Add tasks to begin tracking your productivity.";
    } else if (completedToday >= 5) {
        assessment.textContent =
            "Excellent progress! You've completed at least five tasks today.";
    } else if (completedToday > 0) {
        assessment.textContent =
            "Good progress! Keep working steadily on your remaining tasks.";
    } else {
        assessment.textContent =
            "Your day is still open. Start with your highest-priority task.";
    }

    if (overdue > 0) {
        assessment.textContent +=
            " You also have " + overdue +
            " overdue task(s) that need attention.";
    }
}


/* ---------- MAIN REFRESH ---------- */

function refreshAnalytics() {
    updateAnalytics();
    updateAdvancedStats();
    updateStreak();
    updateProductivityInsights();
    updateTaskRecommendation();

    drawWeeklyChart();
    drawPriorityChart();

    updateWorkloadDetector();
    updateNeglectedTasks();
    updateDailySummary();
    updateSmartAdvisor();
    updateProductivityPattern();
    updateProductivityForecast();
    updateProductivityScore();
}


/* ---------- INITIAL LOAD & RESIZE ---------- */

window.addEventListener("resize", function() {
    drawWeeklyChart();
    drawPriorityChart();
});

refreshAnalytics();

/* ---------- SMART PRODUCTIVITY ADVISOR ---------- */

function updateSmartAdvisor() {

    const status = document.getElementById("advisor-status");

    const container = document.getElementById(
        "advisor-recommendations"
    );

    if (!status || !container) return;

    const validTasks = getSafeTasks();

    const pending = validTasks.filter(
        task => !task.completed
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdue = pending.filter(task => {
        if (!task.deadline) return false;

        const deadline = new Date(
            task.deadline + "T00:00:00"
        );

        return !isNaN(deadline.getTime()) &&
            deadline < today;
    });

    const highPriority = pending.filter(
        task => task.priority === "high"
    );

    const completed = validTasks.filter(
        task => task.completed
    ).length;

    const recommendations = [];

    if (pending.length === 0) {

        recommendations.push(
            "All tasks are completed. Great work! Consider planning your next goals."
        );

    } else {

        if (overdue.length > 0) {
            recommendations.push(
                "You have " + overdue.length +
                " overdue task(s). Review these first."
            );
        }

        if (highPriority.length > 0) {
            recommendations.push(
                highPriority.length +
                " high-priority task(s) are pending. Give them attention."
            );
        }

        if (pending.length >= 8) {
            recommendations.push(
                "Your task list is quite large. Break it into smaller manageable steps."
            );
        }

        if (completed === 0 && pending.length > 0) {
            recommendations.push(
                "Start with one manageable task to build momentum."
            );
        }

        if (recommendations.length === 0) {
            recommendations.push(
                "Your workload looks manageable. Continue following your daily plan."
            );
        }
    }

    status.textContent =
        "Found " + recommendations.length +
        " productivity recommendation(s).";

    container.innerHTML = "";

    recommendations.forEach((recommendation, index) => {

        const item = document.createElement("p");

        item.textContent =
            (index + 1) + ". " + recommendation;

        container.appendChild(item);

    });
}

    /* ---------- PRODUCTIVITY PATTERN ANALYZER ---------- */

function updateProductivityPattern() {

    const summary = document.getElementById("pattern-summary");
    const bestDay = document.getElementById("pattern-best-day");
    const totalDisplay = document.getElementById("pattern-total");
    const consistency = document.getElementById("pattern-consistency");
    const weekdaysDisplay = document.getElementById("pattern-weekdays");

    if (
        !summary ||
        !bestDay ||
        !totalDisplay ||
        !consistency ||
        !weekdaysDisplay
    ) return;

    const validTasks = getSafeTasks();

    const completedTasks = validTasks.filter(task =>
        task.completed &&
        task.completedAt &&
        !isNaN(new Date(task.completedAt).getTime())
    );

    const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];

    const counts = Array(7).fill(0);

    completedTasks.forEach(task => {

        const date = new Date(task.completedAt);

        counts[date.getDay()]++;

    });

    const total = completedTasks.length;

    totalDisplay.textContent = total;

    weekdaysDisplay.innerHTML = "";

    if (total === 0) {

        bestDay.textContent = "--";
        consistency.textContent = "--";

        summary.textContent =
            "Complete some tasks to start discovering your productivity patterns.";

        weekdaysDisplay.textContent =
            "No completion history available yet.";

        return;
    }

    const maxCount = Math.max(...counts);

    const bestDays = days.filter((day, index) =>
        counts[index] === maxCount
    );

    bestDay.textContent = bestDays.join(", ");

    const activeDays = counts.filter(count => count > 0).length;

    if (activeDays >= 6) {
        consistency.textContent = "High";
    } else if (activeDays >= 4) {
        consistency.textContent = "Moderate";
    } else {
        consistency.textContent = "Developing";
    }

    summary.textContent =
        "Your strongest completion day is " +
        bestDays.join(", ") +
        " with " + maxCount +
        " completed task(s).";

    days.forEach((day, index) => {

        const row = document.createElement("div");

        row.className = "pattern-row";

        const label = document.createElement("span");
        label.textContent = day;

        const barContainer = document.createElement("div");
        barContainer.className = "pattern-bar-container";

        const bar = document.createElement("div");
        bar.className = "pattern-bar";

        bar.style.width =
            (counts[index] / maxCount * 100) + "%";

        const count = document.createElement("span");
        count.textContent = counts[index];

        barContainer.appendChild(bar);

        row.append(label, barContainer, count);

        weekdaysDisplay.appendChild(row);

    });
}

/* ---------- PHASE 13.7: PRODUCTIVITY FORECAST ---------- */

function updateProductivityForecast() {

    const summary = document.getElementById("forecast-summary");
    const upcomingDisplay = document.getElementById("forecast-upcoming");
    const paceDisplay = document.getElementById("forecast-pace");
    const daysDisplay = document.getElementById("forecast-days");
    const advice = document.getElementById("forecast-advice");

    if (
        !summary ||
        !upcomingDisplay ||
        !paceDisplay ||
        !daysDisplay ||
        !advice
    ) return;

    const validTasks = getSafeTasks();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const upcoming = validTasks.filter(task => {

        if (task.completed || !task.deadline) return false;

        const deadline = new Date(
            task.deadline + "T00:00:00"
        );

        return !isNaN(deadline.getTime()) &&
            deadline >= today &&
            deadline < nextWeek;

    });

    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const completedLastSevenDays = validTasks.filter(task => {

        if (!task.completed || !task.completedAt) return false;

        const completedDate = new Date(task.completedAt);

        return completedDate >= sevenDaysAgo &&
            completedDate < new Date(today.getTime() + 86400000);

    }).length;

    const dailyPace = completedLastSevenDays / 7;

    const pending = validTasks.filter(
        task => !task.completed
    ).length;

    const estimatedDays = dailyPace > 0
        ? Math.ceil(pending / dailyPace)
        : null;

    upcomingDisplay.textContent = upcoming.length;

    paceDisplay.textContent =
        dailyPace.toFixed(1);

    daysDisplay.textContent =
        estimatedDays === null ? "--" : estimatedDays;

    if (pending === 0) {

        summary.textContent =
            "All your tasks are completed. Your workload is currently clear.";

        advice.textContent =
            "Consider planning your next set of goals.";

    } else if (dailyPace === 0) {

        summary.textContent =
            "Not enough recent completion activity to estimate your workload clearance time.";

        advice.textContent =
            "Start completing tasks to establish a reliable completion pace.";

    } else if (estimatedDays <= 7) {

        summary.textContent =
            "At your recent pace, your pending tasks could take approximately " +
            estimatedDays + " day(s) to complete.";

        advice.textContent =
            "Your recent completion pace looks sufficient for your current task list.";

    } else {

        summary.textContent =
            "At your recent pace, clearing all pending tasks may take approximately " +
            estimatedDays + " days.";

        advice.textContent =
            "Review your deadlines and distribute your workload carefully.";

    }
}

/* ---------- PHASE 13.8: PRODUCTIVITY SCORE ---------- */

function updateProductivityScore() {

    const scoreDisplay = document.getElementById(
        "productivity-score-value"
    );

    const gradeDisplay = document.getElementById(
        "productivity-score-grade"
    );

    const completionDisplay = document.getElementById(
        "score-completion"
    );

    const deadlineDisplay = document.getElementById(
        "score-deadline"
    );

    const consistencyDisplay = document.getElementById(
        "score-consistency"
    );

    const adviceDisplay = document.getElementById(
        "productivity-score-advice"
    );

    if (
        !scoreDisplay ||
        !gradeDisplay ||
        !completionDisplay ||
        !deadlineDisplay ||
        !consistencyDisplay ||
        !adviceDisplay
    ) return;

    const validTasks = getSafeTasks();

    const total = validTasks.length;

    const completed = validTasks.filter(
        task => task.completed
    ).length;

    if (total === 0) {

        scoreDisplay.textContent = "0/100";
        gradeDisplay.textContent = "No data available";

        completionDisplay.textContent = "0%";
        deadlineDisplay.textContent = "0%";
        consistencyDisplay.textContent = "0%";

        adviceDisplay.textContent =
            "Add and complete tasks to generate your productivity score.";

        return;
    }

    const completionRate =
        Math.round(completed / total * 100);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadlineTasks = validTasks.filter(task =>
        task.deadline && task.completed && task.completedAt
    );

    const onTimeTasks = deadlineTasks.filter(task => {

        const deadline = new Date(
            task.deadline + "T23:59:59"
        );

        return !isNaN(deadline.getTime()) &&
            task.completedAt <= deadline.getTime();

    });

    const deadlineRate = deadlineTasks.length > 0
        ? Math.round(
            onTimeTasks.length / deadlineTasks.length * 100
        )
        : 100;

    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const activeDates = new Set();

    validTasks.forEach(task => {

        if (!task.completed || !task.completedAt) return;

        const date = new Date(task.completedAt);

        if (
            date >= sevenDaysAgo &&
            date < new Date(today.getTime() + 86400000)
        ) {
            activeDates.add(date.toDateString());
        }

    });

    const consistencyRate =
        Math.round(activeDates.size / 7 * 100);

    const score = Math.round(
        completionRate * 0.60 +
        deadlineRate * 0.25 +
        consistencyRate * 0.15
    );

    scoreDisplay.textContent = score + "/100";

    completionDisplay.textContent =
        completionRate + "%";

    deadlineDisplay.textContent =
        deadlineRate + "%";

    consistencyDisplay.textContent =
        consistencyRate + "%";

    if (score >= 90) {

        gradeDisplay.textContent = "Excellent Performance";

        adviceDisplay.textContent =
            "Outstanding consistency and task management. Keep maintaining your system.";

    } else if (score >= 75) {

        gradeDisplay.textContent = "Very Good Performance";

        adviceDisplay.textContent =
            "You're managing your workload well. Continue improving deadline performance.";

    } else if (score >= 60) {

        gradeDisplay.textContent = "Good Performance";

        adviceDisplay.textContent =
            "You're making progress. Focus on completing pending tasks consistently.";

    } else if (score >= 40) {

        gradeDisplay.textContent = "Developing Performance";

        adviceDisplay.textContent =
            "Prioritise important tasks and work towards a consistent routine.";

    } else {

        gradeDisplay.textContent = "Needs Improvement";

        adviceDisplay.textContent =
            "Start with manageable tasks and build consistency gradually.";

    }
}