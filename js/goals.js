/* NEXORA GOALS ENGINE */

const GOALS_STORAGE_KEY = "nexora_goals";

const loadedGoals = loadGoals();

let goals = Array.isArray(loadedGoals)
    ? loadedGoals.filter(
        goal => goal && typeof goal === "object"
      )
    : [];

function loadGoals() {
    try {
        const data = localStorage.getItem(GOALS_STORAGE_KEY);
        if (!data) return [];

        const parsed = JSON.parse(data);

        return Array.isArray(parsed)
            ? parsed.filter(goal => goal && typeof goal === "object")
            : [];
    } catch (error) {
        console.error("Goals loading failed:", error);
        return [];
    }
}

function saveGoals() {
    localStorage.setItem(
        GOALS_STORAGE_KEY,
        JSON.stringify(goals)
    );
}

function addGoal(title, deadline) {
    const goal = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        title,
        deadline,
        progress: 0,
        completed: false,
        createdAt: Date.now()
    };

    goals.unshift(goal);
    saveGoals();
    renderGoals();
    refreshAnalytics();
    refreshPhase14();
}

function updateGoalProgress(id, amount) {
    goals = goals.map(goal => {
        if (goal.id === id) {
            const progress = Math.min(
                100,
                Math.max(0, goal.progress + amount)
            );

            return {
                ...goal,
                progress,
                completed: progress === 100
            };
        }

        return goal;
    });

    saveGoals();
    renderGoals();
    refreshAnalytics();
    refreshPhase14();
}

function deleteGoal(id) {
    const index = goals.findIndex(goal => goal.id === id);
    const removed = goals[index];

    toast("Goal deleted", "Undo", () => {
        goals.splice(index, 0, removed);
        saveGoals();
        renderGoals();
        refreshAnalytics();
        refreshPhase14();
    });

    goals = goals.filter(goal => goal.id !== id);

    saveGoals();
    renderGoals();
    refreshAnalytics();
    refreshPhase14();
}

function renderGoals() {
    const container = document.getElementById("goals-list");

    if (!container) return;

    container.innerHTML = "";

    if (goals.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = "No goals yet. Create your first goal!";
        container.appendChild(empty);
        return;
    }

    goals.forEach(goal => {
        const card = document.createElement("div");
        card.className = "goal-card";

        const title = document.createElement("h3");
        title.textContent = goal.title;

        const deadline = document.createElement("p");
        deadline.textContent = goal.deadline
            ? "Deadline: " + goal.deadline
            : "No deadline";

        const progressText = document.createElement("p");
        progressText.textContent = "Progress: " + goal.progress + "%";

        const progressTrack = document.createElement("div");
        progressTrack.className = "goal-progress-track";

        const progressFill = document.createElement("div");
        progressFill.className = "goal-progress-fill";
        progressFill.style.width = goal.progress + "%";

        progressTrack.appendChild(progressFill);

        const actions = document.createElement("div");
        actions.className = "goal-actions";

        const increaseBtn = document.createElement("button");
        increaseBtn.type = "button";
        increaseBtn.textContent = "+10%";
        increaseBtn.disabled = goal.completed;

        increaseBtn.addEventListener("click", () => {
            updateGoalProgress(goal.id, 10);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", () => {
            deleteGoal(goal.id);
        });

        actions.append(increaseBtn, deleteBtn);

        const status = document.createElement("p");
        status.className = "goal-status";
        status.textContent = goal.completed
            ? "Goal completed!"
            : "In progress";

        card.append(
            title,
            deadline,
            progressText,
            progressTrack,
            status,
            actions
        );

        container.appendChild(card);
    });
}

// Goal form

document.getElementById("goal-form").addEventListener("submit", event => {
    event.preventDefault();

    const titleInput = document.getElementById("goal-title");
    const deadlineInput = document.getElementById("goal-deadline");

    const title = titleInput.value.trim();

    if (!title) return;

    addGoal(title, deadlineInput.value);

    titleInput.value = "";
    deadlineInput.value = "";
});

renderGoals();