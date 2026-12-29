let calendarDate = new Date();
let selectedCalendarDate = new Date();

function renderCalendar() {
    const grid = document.getElementById("calendar-grid");
    const monthDisplay = document.getElementById("calendar-month");

    if (!grid || !monthDisplay) return;

    grid.innerHTML = "";

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    monthDisplay.textContent = calendarDate.toLocaleDateString(
        "en-IN",
        { month: "long", year: "numeric" }
    );

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    weekdays.forEach(day => {
        const element = document.createElement("div");
        element.className = "calendar-weekday";
        element.textContent = day;
        grid.appendChild(element);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-empty";
        grid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "calendar-day";
        cell.textContent = day;

        const cellDate = new Date(year, month, day);

        if (cellDate.toDateString() === new Date().toDateString()) {
            cell.classList.add("today");
        }

        if (cellDate.toDateString() === selectedCalendarDate.toDateString()) {
            cell.classList.add("selected");
        }

        const hasTasks = tasks.some(task =>
            task && task.deadline ===
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
        );

        if (hasTasks) {
            cell.classList.add("has-tasks");
        }

        cell.addEventListener("click", () => {
            selectedCalendarDate = cellDate;
            renderCalendar();
            renderCalendarTasks();
        });

        grid.appendChild(cell);
    }

    renderCalendarTasks();
}

function renderCalendarTasks() {
    const container = document.getElementById("calendar-tasks");

    if (!container) return;

    const year = selectedCalendarDate.getFullYear();
    const month = String(selectedCalendarDate.getMonth() + 1).padStart(2, "0");
    const day = String(selectedCalendarDate.getDate()).padStart(2, "0");

    const dateString = `${year}-${month}-${day}`;

    const selectedTasks = tasks.filter(task =>
        task && task.deadline === dateString
    );

    container.innerHTML = "";

    if (selectedTasks.length === 0) {
        container.textContent = "No tasks scheduled for this date.";
        return;
    }

    selectedTasks.forEach(task => {
        const item = document.createElement("p");
        item.textContent =
            (task.completed ? "✓ " : "○ ") + task.title;

        container.appendChild(item);
    });
}

document.getElementById("prev-month").addEventListener("click", () => {
    addMonths(calendarDate, -1);
    renderCalendar();
});

document.getElementById("next-month").addEventListener("click", () => {
    addMonths(calendarDate, 1);
    renderCalendar();
});

renderCalendar();