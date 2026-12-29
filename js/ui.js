// Small shared UI helpers
function toast(message, actionLabel, action) {
    const box = document.getElementById("toast");
    box.textContent = message;
    if (action) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = actionLabel;
        button.onclick = () => { box.classList.remove("show"); action(); };
        box.appendChild(button);
    }
    box.classList.add("show");
    clearTimeout(box.timer);
    box.timer = setTimeout(() => box.classList.remove("show"), action ? 6000 : 3000);
}

// Local YYYY-MM-DD (toISOString shifts the date in timezones such as IST)
function toDateInput(date) {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
        .map(n => String(n).padStart(2, "0")).join("-");
}

// Add months without spilling over (31 Jan + 1 month = end of Feb)
function addMonths(date, count) {
    const day = date.getDate();
    date.setDate(1);
    date.setMonth(date.getMonth() + count);
    const last = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    date.setDate(Math.min(day, last));
}

// Fill in missing fields so one incomplete record cannot break the app
function normaliseTask(task) {
    return {
        ...task,
        id: task.id || Date.now().toString(36) + Math.random().toString(36).slice(2),
        title: typeof task.title === "string" && task.title.trim() ? task.title : "Untitled task",
        priority: ["low", "medium", "high"].includes(task.priority) ? task.priority : "medium",
        recurrence: task.recurrence || "none"
    };
}
