# NEXORA — Productivity Hub

[Open NEXORA](https://aryanjha-devs.github.io/nexora/)

**Plan · Focus · Achieve**

NEXORA is a productivity web app that brings tasks, a calendar, a focus timer, goals and analytics into one place. It is built with plain HTML, CSS and JavaScript, needs no account or build step, and keeps your data in your own browser.

## Screenshots

| Dashboard | Tasks | Focus |
|:---:|:---:|:---:|
| <img src="screenshots/dashboard.png" width="240" alt="Dashboard screen"> | <img src="screenshots/tasks.png" width="240" alt="Task list screen"> | <img src="screenshots/focus.png" width="240" alt="Focus timer screen"> |

*Shown with sample data.*

## What does it do?

| Screen | What you can do |
|---|---|
| **Dashboard** | See task totals, overdue work, progress, your daily streak, a recommended next task, reminders and workload warnings |
| **Calendar** | Browse months and view the tasks due on any date |
| **Tasks** | Create, search, filter, sort, edit and complete tasks, with priorities, categories, deadlines and repeats |
| **Focus** | Run a 25-minute or custom-length focus session, or a 5 or 15-minute break |
| **Analytics** | Review weekly activity, priorities, patterns, forecasts, your productivity score and weekly or monthly reports |
| **Goals** | Set goals with optional target dates and update progress in 10% steps |
| **Settings** | Change theme, accent colour, greeting and sidebar, hide report cards, and back up or restore data |

NEXORA also works as an installable app and runs offline after its first load (see below).

## Why did you build it?

I built NEXORA to create a single, organised place to plan tasks, stay focused, manage goals and understand my productivity. I wanted a practical project that could grow beyond a basic to-do list by combining planning tools with progress tracking, analytics and a custom interface.

## How can someone run or use it?

### Run it locally

1. Download and extract the project, keeping the folder structure unchanged.
2. In the project folder, start a local server. With Python installed:

   ```bash
   python -m http.server 8000
   ```

3. Open `http://localhost:8000` in your browser.

Opening `index.html` directly works for basic use, but offline support and installation need `localhost` or HTTPS.

### Host it online

Upload the files to any static web host that serves HTTPS, then open the site. Compatible browsers can install it to your device.

### Basic use

1. Add a task in **Tasks**. Only the title is required.
2. Mark it **Done** when finished. A repeating task then creates its next occurrence.
3. Start a timer in **Focus**. **Custom** sets up to 12 hours 55 minutes. Completed focus and custom sessions count towards your statistics; breaks do not.
4. Check **Dashboard** and **Analytics** to see your progress.

### Keyboard shortcuts

| Key | Action |
|---|---|
| `N` | New task |
| `Ctrl` / `Cmd` + `K` | Search tasks |
| `Esc` | Close the menu or edit window |

### Your data

Everything is saved in `localStorage`, so it stays on one browser and device. Clearing site data erases it, so export a backup regularly.

A backup contains tasks, goals, focus statistics and settings. Importing adds missing tasks and goals without overwriting existing ones, keeps the higher focus totals, and applies the backup's settings.

## How is the productivity score calculated?

| Part | Weight |
|---|---|
| Share of tasks completed | 60% |
| Share of completed, dated tasks finished on time | 25% |
| Days with a completed task in the last 7 | 15% |

If no completed task has a deadline, the on-time part counts as 100%.

## What tools or languages did you use?

- **HTML5, CSS3 and vanilla JavaScript**, with no frameworks or packages
- **localStorage** for saving data
- **Service Worker and Web App Manifest** for offline use and installation
- **Acode and a mobile browser** for development and testing

## Project structure

```text
├── index.html       App screens
├── manifest.json    Install settings
├── sw.js            Offline support
├── css/             Styles and responsive layout
├── js/              One script per feature
├── assets/          Logo and icons
└── screenshots/     Images used in this README
```

## What would you like to improve next?

- Edit a task's description and repeat schedule
- Deadline notifications (reminders currently appear only inside the app)
- Session history, and a timer that survives a page reload
- Date-range filters in Analytics
- Optional cloud sync, keeping local-only use available
- Wider accessibility and real-device testing
- Automated tests for tasks, goals, backup and analytics
