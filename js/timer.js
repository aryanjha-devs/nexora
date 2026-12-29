
/* NEXORA FOCUS ENGINE */

let selectedMinutes = 25;
let isFocusSession = true;
let remainingSeconds = 25 * 60;

let timerInterval = null;
let isRunning = false;

let focusSessions = Number(
    localStorage.getItem("nexora_focus_sessions")
) || 0;

let focusMinutes = Number(
    localStorage.getItem("nexora_focus_minutes")
) || 0;

// ELEMENTS

const timerDisplay =
    document.getElementById("timer-display");

const timerStatus =
    document.getElementById("timer-status");

// UPDATE DISPLAY

function updateTimerDisplay() {

    const hours = Math.floor(remainingSeconds / 3600);
    const minutes = Math.floor(remainingSeconds / 60) % 60;
    const seconds = remainingSeconds % 60;

    const parts = [minutes, seconds].map(n => String(n).padStart(2, "0"));
    if (hours) parts.unshift(hours);

    timerDisplay.textContent = parts.join(":");
    timerDisplay.classList.toggle("long", hours > 0);

    document.title = isRunning
        ? timerDisplay.textContent + " · NEXORA"
        : "NEXORA | Productivity Hub";

}

// UPDATE STATISTICS

function updateFocusStats() {

    document.getElementById("focus-sessions")
        .textContent = focusSessions;

    document.getElementById("focus-minutes")
        .textContent = focusMinutes;

}

// SELECT TIMER MODE

document.querySelectorAll(".focus-option[data-minutes]")
    .forEach(button => {

        button.addEventListener("click", () => {

            clearInterval(timerInterval);

            isRunning = false;

            selectedMinutes = Number(
                button.dataset.minutes
            );

            remainingSeconds = selectedMinutes * 60;

            isFocusSession = selectedMinutes === 25;

            document.querySelectorAll(".focus-option")
                .forEach(option => {
                    option.classList.remove("active");
                });

            button.classList.add("active");

            timerStatus.textContent = "Ready to focus?";

            updateTimerDisplay();

        });

    });

// START TIMER

function startTimer() {

    if (isRunning) return;

    if (remainingSeconds <= 0) return;

    isRunning = true;

    timerStatus.textContent = "Stay focused!";

    const endTime = Date.now() + remainingSeconds * 1000;

    timerInterval = setInterval(() => {

        remainingSeconds = Math.max(0, Math.round((endTime - Date.now()) / 1000));

        updateTimerDisplay();

        if (remainingSeconds <= 0) {

            clearInterval(timerInterval);

            isRunning = false;

            timerStatus.textContent = "Session complete!";
            toast("Session complete!");

            // Breaks do not count; focus and custom sessions do
            if (isFocusSession) {

                focusSessions++;

                focusMinutes += selectedMinutes;

                localStorage.setItem(
                    "nexora_focus_sessions",
                    focusSessions
                );

                localStorage.setItem(
                    "nexora_focus_minutes",
                    focusMinutes
                );

                updateFocusStats();

            }

        }

    }, 1000);

}

// PAUSE TIMER

function pauseTimer() {

    clearInterval(timerInterval);

    isRunning = false;

    updateTimerDisplay();

    timerStatus.textContent = "Timer paused.";

}

// RESET TIMER

function resetTimer() {

    clearInterval(timerInterval);

    isRunning = false;

    remainingSeconds = selectedMinutes * 60;

    timerStatus.textContent = "Timer reset.";

    updateTimerDisplay();

}

// BUTTON EVENTS

document.getElementById("timer-start")
    .addEventListener("click", startTimer);

document.getElementById("timer-pause")
    .addEventListener("click", pauseTimer);

document.getElementById("timer-reset")
    .addEventListener("click", resetTimer);

// INITIALIZE

updateTimerDisplay();
updateFocusStats();

// CUSTOM DURATION
const customModal = document.getElementById("custom-timer-modal");
const customButton = document.getElementById("custom-timer-btn");
const hoursSelect = document.getElementById("custom-hours");
const minutesSelect = document.getElementById("custom-minutes");

for (let h = 0; h <= 12; h++) hoursSelect.add(new Option(h + " hr", h));
for (let m = 0; m < 60; m += 5) minutesSelect.add(new Option(m + " min", m));

const lastCustom = Number(localStorage.getItem("nexora_custom_minutes")) || 45;
hoursSelect.value = Math.floor(lastCustom / 60);
minutesSelect.value = lastCustom % 60;

function closeCustomTimer() {
    customModal.classList.remove("show");
    customButton.focus();
}

customButton.addEventListener("click", () => {
    customModal.classList.add("show");
    hoursSelect.focus();
});

document.getElementById("cancel-custom-timer").addEventListener("click", closeCustomTimer);

customModal.addEventListener("click", event => {
    if (event.target === customModal) closeCustomTimer();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && customModal.classList.contains("show")) closeCustomTimer();
});

document.getElementById("save-custom-timer").addEventListener("click", () => {
    const total = Number(hoursSelect.value) * 60 + Number(minutesSelect.value);

    if (!total) {
        toast("Choose at least 5 minutes");
        return;
    }

    localStorage.setItem("nexora_custom_minutes", total);

    selectedMinutes = total;
    isFocusSession = true;
    resetTimer();
    timerStatus.textContent = "Ready to focus?";

    document.querySelectorAll(".focus-option").forEach(option => {
        option.classList.toggle("active", option === customButton);
    });

    closeCustomTimer();
});
