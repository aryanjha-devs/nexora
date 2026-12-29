document.addEventListener("keydown", function(event) {

    const activeElement = document.activeElement;

    const isTyping =
        activeElement.tagName === "INPUT" ||
        activeElement.tagName === "TEXTAREA" ||
        activeElement.tagName === "SELECT" ||
        activeElement.isContentEditable;

    // Escape: close edit modal
    if (event.key === "Escape") {
        const modal = document.getElementById("edit-task-modal");

        if (modal && modal.classList.contains("show")) {
            modal.classList.remove("show");
        }

        return;
    }

    // Ctrl/Cmd + K: search tasks, even while typing
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.querySelector('a[href="#tasks"]').click();
        document.getElementById("task-search").focus();
        return;
    }

    // Ignore shortcuts while typing
    if (isTyping) return;

    // N: open task section and focus title
    if (event.key.toLowerCase() === "n" && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();

        document.querySelector('a[href="#tasks"]').click();

        document.getElementById("task-title").focus();
    }

});

// QUICK ACTIONS

document.getElementById("quick-search-task").addEventListener("click", () => {

    document.querySelector('a[href="#tasks"]').click();

    document.getElementById("task-search").focus();

});