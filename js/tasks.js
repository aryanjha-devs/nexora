
console.log("TASKS.JS LOADED");
// NEXORA TASK ENGINE

let tasks = loadTasks()
    .filter(task => task && typeof task === "object")
    .map(normaliseTask);

let currentFilter = "all";
let editingTaskId = null;

let searchQuery = "";

// ADD TASK

function addTask(title, priority) {

    const task = {

        id: normaliseTask({}).id,

        title: title,

        description:
            document.getElementById("task-description").value.trim(),

        priority: priority,

        completed: false,

        createdAt: Date.now(),

        deadline: document.getElementById("task-deadline").value,

        category: document.getElementById("task-category").value,

        recurrence: 
          document.getElementById("task-recurrence").value,

    };

    tasks.unshift(task);

    saveTasks(tasks);

    renderTasks();

    updateStatistics();

    updateAnalytics();

    refreshAnalytics();

    renderReminders();

    refreshPhase14();

    toast("Task added");

  document.getElementById("task-deadline").value = "";

  document.getElementById("task-recurrence").value = "none";

  document.getElementById("task-description").value = "";

}

// COMPLETE / UNDO TASK
function toggleTask(id) {

    const selectedTask = tasks.find(task => task.id === id);

    if (!selectedTask) return;

    const isCompleting = !selectedTask.completed;

    tasks = tasks.map(task => {

        if (task.id === id) {
            return {
                ...task,
                completed: isCompleting,
                completedAt: isCompleting ? Date.now() : null
            };
        }

        return task;
    });

    // Generate the next occurrence when completed
    if (isCompleting && selectedTask.recurrence !== "none" && !selectedTask.spawnedNext) {

        tasks.find(task => task.id === id).spawnedNext = true;

        const nextDeadline = selectedTask.deadline
            ? new Date(selectedTask.deadline + "T00:00:00")
            : new Date();

        if (selectedTask.recurrence === "daily") {
            nextDeadline.setDate(nextDeadline.getDate() + 1);
        }

        if (selectedTask.recurrence === "weekly") {
            nextDeadline.setDate(nextDeadline.getDate() + 7);
        }

        if (selectedTask.recurrence === "monthly") {
            addMonths(nextDeadline, 1);
        }

        const nextTask = {
            ...selectedTask,
            id: normaliseTask({}).id,
            completed: false,
            completedAt: null,
            createdAt: Date.now(),
            deadline: toDateInput(nextDeadline)
        };

        tasks.unshift(nextTask);
    }

    saveTasks(tasks);
    renderTasks();
    updateStatistics();
    updateAnalytics();
    refreshAnalytics();
    renderReminders();
    refreshPhase14();
}
// DELETE TASK

function refreshTaskViews() {
    saveTasks(tasks);
    renderTasks();
    renderCalendar();
    updateStatistics();
    refreshAnalytics();
    renderReminders();
    refreshPhase14();
}

function deleteTask(id) {

    const index = tasks.findIndex(task => task.id === id);
    const removed = tasks[index];

    toast("Task deleted", "Undo", () => {
        tasks.splice(index, 0, removed);
        refreshTaskViews();
    });

    tasks = tasks.filter(task => task.id !== id);

    saveTasks(tasks);

    renderTasks();

    updateStatistics();

    updateAnalytics();

    refreshAnalytics();

    renderReminders();

    refreshPhase14();

}


// FILTER TASKS

function filterTasks(filter) {

    currentFilter = filter;

    document.querySelectorAll(".filter-btn")
        .forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.filter === filter
            );

        });

    renderTasks();

}

function editTask(id) {
    const selectedTask = tasks.find(
        task => String(task.id) === String(id)
    );

    if (!selectedTask) {
        toast("Task not found");
        return;
    }

    editingTaskId = selectedTask.id;

    document.getElementById("edit-task-title").value =
        selectedTask.title || "";

    document.getElementById("edit-task-priority").value =
        selectedTask.priority || "medium";

    document.getElementById("edit-task-category").value =
        selectedTask.category || "personal";

    document.getElementById("edit-task-deadline").value =
        selectedTask.deadline || "";

    document.getElementById("edit-task-modal").classList.add("show");
}

// RENDER TASKS

function renderTasks() {
    const container = document.getElementById("task-list");
    container.innerHTML = "";

    let  filteredTasks = tasks.filter(task => {
        if (currentFilter === "pending") return !task.completed;
        if (currentFilter === "completed") return task.completed;
        return true;
    });

  filteredTasks = filteredTasks.filter(task =>
    task.title.toLowerCase().includes(searchQuery)
);

    if (filteredTasks.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = tasks.length ? "No tasks match this view." : "No tasks yet. Add your first one above.";
        container.appendChild(empty);
        return;
    }

  const sortOption = document.getElementById("task-sort")?.value || "newest";

const priorityOrder = {
    high: 3,
    medium: 2,
    low: 1
};

filteredTasks.sort((a, b) => {
    switch (sortOption) {
        case "oldest":
            return Number(a.createdAt || a.id) - Number(b.createdAt || b.id);

        case "priority":
            return (priorityOrder[b.priority] || 0) -
                   (priorityOrder[a.priority] || 0);

        case "deadline":
            if (!a.deadline) return 1;
            if (!b.deadline) return -1;
            return new Date(a.deadline) - new Date(b.deadline);

        case "alphabetical":
            return a.title.localeCompare(b.title);

        default:
            return Number(b.createdAt || b.id) - Number(a.createdAt || a.id);
    }
});

    filteredTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        if (
           task.deadline &&
         !task.completed &&
         new Date(task.deadline + "T00:00:00") < new Date(new Date().toDateString())
          ) {
            item.classList.add("task-overdue");
        }

        if (task.completed) {
            item.classList.add("completed");
        }

        const details = document.createElement("div");
        details.className = "task-details";

        const title = document.createElement("h3");
        title.textContent = task.title;
        details.appendChild(title);

       const category = document.createElement("span");
category.className = "task-category";

category.textContent = task.category || "Uncategorized";

details.appendChild(category);
      
        if (task.deadline) {
       const deadlineText = document.createElement("p");
       deadlineText.className = "task-deadline";

    deadlineText.textContent =
        "Due: " + new Date(task.deadline + "T00:00:00")
        .toLocaleDateString("en-IN");

    details.appendChild(deadlineText);
        }

        const priority = document.createElement("small");
        priority.className = `priority-${task.priority}`;
        priority.textContent = task.priority.toUpperCase() + " PRIORITY";

        details.append(priority);

        if (task.description) {
            const notes = document.createElement("p");
            notes.className = "task-notes";
            notes.textContent = task.description;
            details.appendChild(notes);
        }

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeBtn = document.createElement("button");
        completeBtn.type = "button";
        completeBtn.textContent = task.completed ? "Undo" : "Done";

        completeBtn.addEventListener("click", () => {
            toggleTask(task.id);
        });

        
      const deleteBtn = document.createElement("button");

deleteBtn.type = "button";
deleteBtn.textContent = "Delete";
deleteBtn.className = "delete-btn";

deleteBtn.addEventListener("click", () => {
    deleteTask(task.id);
});

const editButton = document.createElement("button");
editButton.type = "button";
editButton.textContent = "Edit";

editButton.addEventListener("click", () => {
    editTask(task.id);
});

actions.append(completeBtn, editButton, deleteBtn);

      
        item.append(details, actions);
        container.appendChild(item);
    });
}

// EVENT LISTENERS

document.getElementById("task-form")
    .addEventListener("submit", event => {

        event.preventDefault();

        const titleInput =
            document.getElementById("task-title");

        const priorityInput =
            document.getElementById("task-priority");

        const title = titleInput.value.trim();

        if (!title) return;

        addTask(title, priorityInput.value);

        titleInput.value = "";

    });

document.querySelectorAll(".filter-btn")
    .forEach(button => {

        button.addEventListener("click", () => {

            filterTasks(button.dataset.filter);

        });

    });
renderTasks();

function getTaskReminders() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const reminders = tasks.filter(task => {
        if (!task || task.completed || !task.deadline) return false;

        const deadline = new Date(task.deadline + "T00:00:00");
        const daysLeft = Math.round(
            (deadline - today) / (1000 * 60 * 60 * 24)
        );

        return daysLeft <= 2;
    });

    return reminders;
}

function renderReminders() {
    const container = document.getElementById("reminder-list");
    if (!container) return;

    const reminders = getTaskReminders();
    container.innerHTML = "";

    if (reminders.length === 0) {
        container.textContent = "No urgent reminders.";
        return;
    }

    reminders.forEach(task => {
        const entry = document.createElement("p");
        const deadline = new Date(task.deadline + "T00:00:00");
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const daysLeft = Math.round(
            (deadline - today) / 86400000
        );

        entry.textContent = daysLeft < 0
            ? "Overdue: " + task.title
            : daysLeft === 0
                ? "Due today: " + task.title
                : "Due in " + daysLeft + (daysLeft === 1 ? " day: " : " days: ") + task.title;

        container.appendChild(entry);
    });
}

renderReminders();

document.getElementById("task-search").addEventListener("input", function () {
    searchQuery = this.value.trim().toLowerCase();
    renderTasks();
});

document.getElementById("task-sort").addEventListener("change", renderTasks);

document.getElementById("save-edit-task").addEventListener("click", () => {
    const selectedTask = tasks.find(
        task => String(task.id) === String(editingTaskId)
    );

    if (!selectedTask) return;

    const title = document.getElementById("edit-task-title").value.trim();
    const priority = document.getElementById("edit-task-priority").value;
    const category = document.getElementById("edit-task-category").value;
    const deadline = document.getElementById("edit-task-deadline").value;

    if (!title) {
        toast("Task title cannot be empty");
        return;
    }

    selectedTask.title = title;
    selectedTask.priority = priority;
    selectedTask.category = category;
    selectedTask.deadline = deadline;

    refreshTaskViews();

    document.getElementById("edit-task-modal").classList.remove("show");
    editingTaskId = null;

    toast("Task updated");
});

document.getElementById("cancel-edit-task").addEventListener("click", () => {
    document.getElementById("edit-task-modal").classList.remove("show");
    editingTaskId = null;
});

document.getElementById("edit-task-modal").addEventListener("click", function(event) {
    if (event.target === this) {
        this.classList.remove("show");
        editingTaskId = null;
    }
});

