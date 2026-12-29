
// NEXORA STORAGE ENGINE

const STORAGE_KEY = "nexora_tasks";

function loadTasks() {

    try {
        const data = localStorage.getItem(STORAGE_KEY);

        if (!data) return [];

        const parsed = JSON.parse(data);

        return Array.isArray(parsed) ? parsed : [];

    } catch (error) {

        console.error("Storage loading failed:", error);

        return [];

    }

}

function saveTasks(tasks) {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );

        return true;

    } catch (error) {

        console.error("Storage saving failed:", error);

        return false;

    }

}
