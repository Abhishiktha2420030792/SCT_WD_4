# ✦ TaskFlow — Modern To-Do Application

> A clean, production-ready task management web app built with vanilla HTML, CSS, and JavaScript.

---

## 📖 Project Description

TaskFlow is a fully responsive, feature-rich To-Do List application designed for efficient daily task management. It allows users to create, organize, prioritize, and track tasks with a sleek editorial UI, dark/light mode, and full LocalStorage persistence — no backend required.

---

## ✨ Features

### ✅ Task Management
- Add new tasks with name, description, due date, due time, and priority
- Edit existing tasks inline
- Delete tasks with one click
- Mark tasks as completed or pending
- Automatic status updates

### 📅 Date & Time
- Set due dates and due times per task
- Human-readable deadline display (e.g. "Jun 15, 2025 · 3:00 PM")
- Overdue tasks are visually highlighted with a warning badge

### 📂 Organization
- Tasks are separated into **Pending** and **Completed** sections
- Dashboard shows Total, Pending, and Completed task counts
- Progress bar showing percentage of tasks completed

### 🔍 Search & Filter
- Real-time keyword search across task names and descriptions
- Filter tabs: All / Pending / Completed

### 🎨 User Interface
- Editorial brutalist design with Syne + DM Sans typography
- Responsive layout for desktop, tablet, and mobile
- Smooth card-in animations and micro-interactions
- Animated priority stripe on each task card
- Hover effects on all interactive elements

### 🎯 Priority Levels
- **High** — Red badge
- **Medium** — Yellow badge
- **Low** — Green badge
- Pending tasks auto-sorted: High → Medium → Low

### 💾 Local Storage
- All tasks saved to `localStorage` under the key `taskflow_tasks`
- Theme preference saved under `taskflow_theme`
- Data persists across page refreshes

### 🌙 Dark Mode
- One-click dark/light toggle in the header
- User preference saved and restored on next visit
- Full theme coverage using CSS custom properties

### 📊 Progress Tracking
- Dynamic progress bar updates as tasks are completed
- Percentage label updates in real-time

### 🔔 Notifications
- Toast notifications for: task added, updated, deleted, completed/pending toggled
- Color-coded: success (green), info (blue), warning (orange), error (red)

---

## 🛠 Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Semantic structure, accessibility |
| CSS3 | Styling, animations, responsive layout, CSS variables |
| JavaScript (ES6+) | Logic, DOM manipulation, LocalStorage |
| Google Fonts | Syne (display) + DM Sans (body) |

No frameworks. No dependencies. Pure vanilla web technologies.

---

## 📁 Folder Structure

```
todo-app/
├── index.html    # App structure and layout
├── style.css     # All styling, themes, and animations
├── script.js     # Full application logic
└── README.md     # This file
```

---

## 🚀 Installation & Setup

### Option 1 — Open Directly
1. Download or clone this repository
2. Double-click `index.html` to open in your browser

### Option 2 — Local Server (recommended)
```bash
# Using Python
python -m http.server 8080

# Using Node.js / npx
npx serve .

# Using VS Code
# Install the "Live Server" extension and click "Go Live"
```
Then visit `http://localhost:8080`

### Option 3 — GitHub Pages
1. Push the project to a GitHub repository
2. Go to **Settings → Pages**
3. Set source to the `main` branch, root folder
4. Your app will be live at `https://<username>.github.io/<repo-name>/`

---

## 📖 Usage Guide

### Adding a Task
1. Enter a **Task Name** (required)
2. Optionally add a description, due date, due time, and priority
3. Click **＋ Add Task** or press `Enter`

### Completing a Task
- Click the **circle button** on the left of any task card

### Editing a Task
- Click the **✎ pencil icon** on a task card
- The form will populate with existing values
- Make changes and click **✎ Update Task**
- Or click **✕ Cancel** to discard changes

### Deleting a Task
- Click the **✕ delete icon** on a task card

### Searching
- Type in the **Search tasks…** bar to filter by keyword in real-time

### Filtering
- Use the **All / Pending / Completed** buttons to filter the view

### Dark Mode
- Click the **☀︎/☽ toggle** in the top-right header

---

## 📸 Screenshots

> *(Add screenshots here after deploying or opening in browser)*

| Light Mode | Dark Mode |
|---|---|
| `screenshot-light.png` | `screenshot-dark.png` |

---

## 🔮 Future Enhancements

- [ ] Drag-and-drop task reordering
- [ ] Sub-tasks / checklists within each task
- [ ] Categories / tags for tasks
- [ ] Calendar view
- [ ] Export tasks as CSV or PDF
- [ ] Cloud sync (Firebase / Supabase)
- [ ] Recurring tasks (daily, weekly, monthly)
- [ ] Email / push reminders
- [ ] Collaboration / multi-user support
- [ ] Keyboard shortcuts guide (?)

---

DEPLYMENT:

https://sct-wd-4-2kwz.onrender.com

## 👨‍💻 Author

Built as part of an internship project submission. Suitable for GitHub portfolios and deployment on GitHub Pages or Render.

---

## 📄 License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).
