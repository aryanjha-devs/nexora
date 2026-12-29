
// EXPORT TASKS
document.getElementById("export-tasks").addEventListener("click", () => {

    const backup = JSON.stringify({
        app: "nexora",
        version: 2,
        tasks,
        goals,
        focusSessions,
        focusMinutes,
        settings,
        dashboard: p14LoadSettings()
    }, null, 2);

    const output = document.getElementById("backup-output");

    output.value = backup;

    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([backup], { type: "application/json" }));
    link.download = "nexora-backup-" + toDateInput(new Date()) + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);

    toast("Backup downloaded");

});

// OPEN IMPORT FILE
document.getElementById("import-tasks").addEventListener("click", () => {

    document.getElementById("import-tasks-file").click();

});


// IMPORT BACKUP (also accepts older task-only files)
const isRecord = value => !!value && typeof value === "object" && !Array.isArray(value);

function restoreBackup(data) {
    const backup = Array.isArray(data) ? { tasks: data } : data;

    if (!isRecord(backup) || !Array.isArray(backup.tasks) || !backup.tasks.every(isRecord)) {
        return null;
    }

    // Add only what is not already here
    const taskIds = new Set(tasks.map(task => String(task.id)));
    const newTasks = backup.tasks.map(normaliseTask)
        .filter(task => !taskIds.has(String(task.id)));
    tasks = [...newTasks, ...tasks];
    saveTasks(tasks);

    const goalIds = new Set(goals.map(goal => String(goal.id)));
    const newGoals = (Array.isArray(backup.goals) ? backup.goals : [])
        .filter(goal => isRecord(goal) && typeof goal.title === "string")
        .map(goal => {
            const progress = Math.min(100, Math.max(0, Number(goal.progress) || 0));
            return { ...goal, id: String(goal.id || normaliseTask({}).id), progress, completed: progress === 100 };
        })
        .filter(goal => !goalIds.has(goal.id));
    goals = [...newGoals, ...goals];
    saveGoals();

    // Keep the higher total, so importing twice does not double it
    focusSessions = Math.max(focusSessions, Number(backup.focusSessions) || 0);
    focusMinutes = Math.max(focusMinutes, Number(backup.focusMinutes) || 0);
    localStorage.setItem("nexora_focus_sessions", focusSessions);
    localStorage.setItem("nexora_focus_minutes", focusMinutes);

    if (isRecord(backup.settings)) {
        settings = { ...defaultSettings, ...backup.settings };
        settings.greeting = String(settings.greeting).slice(0, 45);
        saveSettings();
    }

    if (isRecord(backup.dashboard)) {
        p14SaveSettings(backup.dashboard);
        document.querySelectorAll("[data-dashboard]").forEach(control => {
            const id = control.dataset.dashboard;
            const section = document.getElementById(id);
            control.checked = backup.dashboard[id] !== false;
            if (section) section.style.display = control.checked ? "" : "none";
        });
    }

    renderTasks();
    renderGoals();
    renderCalendar();
    renderReminders();
    updateStatistics();
    updateFocusStats();
    applySettings();
    refreshPhase14();

    return { tasks: newTasks.length, goals: newGoals.length };
}

document.getElementById("import-tasks-file").addEventListener("change", function() {

    const file = this.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function(event) {
        try {
            const added = restoreBackup(JSON.parse(event.target.result));

            toast(added
                ? "Imported " + added.tasks + " task(s) and " + added.goals + " goal(s)"
                : "Invalid backup file");
        } catch (error) {
            console.error("Import failed:", error);
            toast("Unable to read backup file");
        }
    };

    reader.readAsText(file);

    this.value = "";

});
