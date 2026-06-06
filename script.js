/**
 * TaskFlow — script.js
 * A complete, modular To-Do application with:
 * - CRUD operations
 * - Priority levels
 * - Due date/time with overdue detection
 * - Search & filter
 * - Dark/Light mode
 * - LocalStorage persistence
 * - Toast notifications
 * - Progress tracking
 */

'use strict';

/* ── Constants ───────────────────────────────── */
const STORAGE_KEY   = 'taskflow_tasks';
const THEME_KEY     = 'taskflow_theme';
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

/* ── State ───────────────────────────────────── */
let tasks       = [];         // Array of task objects
let editingId   = null;       // ID of task being edited
let filterState = 'all';      // 'all' | 'pending' | 'completed'
let searchQuery = '';         // Current search string

/* ── DOM References ──────────────────────────── */
const $ = id => document.getElementById(id);
const dom = {
  taskName:      $('taskName'),
  taskDesc:      $('taskDesc'),
  taskDate:      $('taskDate'),
  taskTime:      $('taskTime'),
  taskPriority:  $('taskPriority'),
  submitBtn:     $('submitBtn'),
  submitBtnText: $('submitBtnText'),
  cancelEditBtn: $('cancelEditBtn'),
  formTitleText: $('formTitleText'),
  searchInput:   $('searchInput'),
  pendingList:   $('pendingList'),
  completedList: $('completedList'),
  pendingEmpty:  $('pendingEmpty'),
  completedEmpty:$('completedEmpty'),
  noResults:     $('noResults'),
  totalCount:    $('totalCount'),
  pendingCount:  $('pendingCount'),
  completedCount:$('completedCount'),
  progressBar:   $('progressBar'),
  progressPct:   $('progressPct'),
  pendingBadge:  $('pendingBadge'),
  completedBadge:$('completedBadge'),
  themeToggle:   $('themeToggle'),
  toast:         $('toast'),
  pendingGroup:  $('pendingGroup'),
  completedGroup:$('completedGroup'),
};

/* ── Utility Functions ───────────────────────── */

/**
 * Generate a unique ID string.
 */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Show a toast notification.
 * @param {string} message
 * @param {'success'|'error'|'info'|'warning'} type
 */
let toastTimer;
function showToast(message, type = 'success') {
  clearTimeout(toastTimer);
  dom.toast.textContent = message;
  dom.toast.className   = `toast ${type} show`;
  toastTimer = setTimeout(() => {
    dom.toast.classList.remove('show');
  }, 3000);
}

/**
 * Format a date string (YYYY-MM-DD) to readable form.
 */
function formatDate(dateStr) {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Format time string (HH:MM) to 12-hour format.
 */
function formatTime(timeStr) {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hr     = h % 12 || 12;
  return `${hr}:${String(m).padStart(2, '0')} ${suffix}`;
}

/**
 * Determine if a task is overdue.
 * @param {Object} task
 * @returns {boolean}
 */
function isOverdue(task) {
  if (task.completed || !task.date) return false;
  const now  = new Date();
  let deadline;
  if (task.time) {
    deadline = new Date(`${task.date}T${task.time}`);
  } else {
    // No time set — consider overdue after end of due day
    const [y, mo, d] = task.date.split('-').map(Number);
    deadline = new Date(y, mo - 1, d, 23, 59, 59);
  }
  return now > deadline;
}

/* ── LocalStorage ────────────────────────────── */

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch {
    tasks = [];
  }
}

/* ── Theme Management ────────────────────────── */

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
}

function loadTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'light';
  applyTheme(saved);
}

dom.themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* ── Task CRUD ───────────────────────────────── */

/**
 * Create a new task object.
 */
function createTask({ name, desc, date, time, priority }) {
  return {
    id:        uid(),
    name:      name.trim(),
    desc:      desc.trim(),
    date,
    time,
    priority,
    completed: false,
    createdAt: Date.now(),
  };
}

/**
 * Add a new task.
 */
function addTask() {
  const name     = dom.taskName.value.trim();
  const desc     = dom.taskDesc.value;
  const date     = dom.taskDate.value;
  const time     = dom.taskTime.value;
  const priority = dom.taskPriority.value;

  if (!name) {
    showToast('Please enter a task name.', 'error');
    dom.taskName.focus();
    return;
  }

  const task = createTask({ name, desc, date, time, priority });
  tasks.unshift(task); // newest first
  saveTasks();
  resetForm();
  render();
  showToast('Task added successfully! ✓', 'success');
}

/**
 * Delete a task by ID.
 */
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
  showToast('Task deleted.', 'warning');
}

/**
 * Toggle a task's completed state.
 */
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveTasks();
  render();
  if (task.completed) {
    showToast('Task marked as completed! 🎉', 'success');
  } else {
    showToast('Task marked as pending.', 'info');
  }
}

/**
 * Begin editing a task — populate form.
 */
function startEdit(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  editingId = id;
  dom.taskName.value     = task.name;
  dom.taskDesc.value     = task.desc;
  dom.taskDate.value     = task.date;
  dom.taskTime.value     = task.time;
  dom.taskPriority.value = task.priority;

  dom.formTitleText.textContent  = 'Edit Task';
  dom.submitBtnText.textContent  = '✎ Update Task';
  dom.cancelEditBtn.classList.remove('hidden');

  dom.taskName.focus();
  // Scroll to form smoothly
  dom.taskName.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/**
 * Save edits to the task currently being edited.
 */
function saveEdit() {
  const name     = dom.taskName.value.trim();
  const desc     = dom.taskDesc.value;
  const date     = dom.taskDate.value;
  const time     = dom.taskTime.value;
  const priority = dom.taskPriority.value;

  if (!name) {
    showToast('Please enter a task name.', 'error');
    dom.taskName.focus();
    return;
  }

  const task = tasks.find(t => t.id === editingId);
  if (task) {
    task.name     = name;
    task.desc     = desc;
    task.date     = date;
    task.time     = time;
    task.priority = priority;
  }

  saveTasks();
  resetForm();
  render();
  showToast('Task updated successfully! ✓', 'info');
}

/**
 * Reset the form to its default state.
 */
function resetForm() {
  editingId                      = null;
  dom.taskName.value             = '';
  dom.taskDesc.value             = '';
  dom.taskDate.value             = '';
  dom.taskTime.value             = '';
  dom.taskPriority.value         = 'medium';
  dom.formTitleText.textContent  = 'Add New Task';
  dom.submitBtnText.textContent  = '＋ Add Task';
  dom.cancelEditBtn.classList.add('hidden');
}

/* ── Rendering ───────────────────────────────── */

/**
 * Build a task card DOM element.
 */
function buildCard(task) {
  const overdue  = isOverdue(task);
  const card     = document.createElement('div');
  card.className = `task-card${task.completed ? ' completed-card' : ''}`;
  card.dataset.priority = task.priority;
  card.dataset.id       = task.id;

  // Deadline string
  let deadlineHTML = '';
  if (task.date) {
    const dateStr = formatDate(task.date);
    const timeStr = task.time ? ` · ${formatTime(task.time)}` : '';
    const cls     = overdue ? 'task-deadline overdue' : 'task-deadline';
    const label   = overdue ? `Overdue — ${dateStr}${timeStr}` : `${dateStr}${timeStr}`;
    deadlineHTML  = `<span class="${cls}">📅 ${label}</span>`;
  }

  // Priority badge
  const badgeMap = { high: '🔴 High', medium: '🟡 Medium', low: '🟢 Low' };
  const badgeHTML = `<span class="priority-badge ${task.priority}">${badgeMap[task.priority]}</span>`;

  card.innerHTML = `
    <button class="task-check" aria-label="${task.completed ? 'Mark pending' : 'Mark complete'}" title="${task.completed ? 'Mark as pending' : 'Mark as complete'}">
      ${task.completed ? '✓' : ''}
    </button>
    <div class="task-body">
      <div class="task-title">${escapeHTML(task.name)}</div>
      ${task.desc ? `<div class="task-desc">${escapeHTML(task.desc)}</div>` : ''}
      <div class="task-meta">
        ${deadlineHTML}
        ${badgeHTML}
      </div>
    </div>
    <div class="task-actions">
      <button class="icon-btn edit-btn" aria-label="Edit task" title="Edit">✎</button>
      <button class="icon-btn del-btn"  aria-label="Delete task" title="Delete">✕</button>
    </div>
  `;

  // Events
  card.querySelector('.task-check').addEventListener('click', () => toggleTask(task.id));
  card.querySelector('.edit-btn').addEventListener('click', () => startEdit(task.id));
  card.querySelector('.del-btn').addEventListener('click', () => deleteTask(task.id));

  return card;
}

/**
 * Escape HTML to prevent XSS.
 */
function escapeHTML(str) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(str).replace(/[&<>"']/g, m => map[m]);
}

/**
 * Filter tasks by search query and active filter.
 */
function getFilteredTasks() {
  const q = searchQuery.toLowerCase();
  return tasks.filter(task => {
    const matchesSearch =
      !q ||
      task.name.toLowerCase().includes(q) ||
      task.desc.toLowerCase().includes(q);

    const matchesFilter =
      filterState === 'all' ||
      (filterState === 'pending'   && !task.completed) ||
      (filterState === 'completed' &&  task.completed);

    return matchesSearch && matchesFilter;
  });
}

/**
 * Main render function — updates all UI.
 */
function render() {
  const filtered   = getFilteredTasks();
  const pending    = filtered.filter(t => !t.completed);
  const completed  = filtered.filter(t =>  t.completed);

  const totalAll   = tasks.length;
  const pendingAll = tasks.filter(t => !t.completed).length;
  const doneAll    = tasks.filter(t =>  t.completed).length;
  const pct        = totalAll ? Math.round((doneAll / totalAll) * 100) : 0;

  // Stats
  dom.totalCount.textContent    = totalAll;
  dom.pendingCount.textContent  = pendingAll;
  dom.completedCount.textContent= doneAll;
  dom.progressBar.style.width   = pct + '%';
  dom.progressPct.textContent   = pct + '%';
  dom.pendingBadge.textContent  = pending.length;
  dom.completedBadge.textContent= completed.length;

  // Render pending list
  dom.pendingList.innerHTML = '';
  if (pending.length) {
    // Sort: high > medium > low, then by creation date desc
    pending
      .sort((a, b) => (PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]) || (b.createdAt - a.createdAt))
      .forEach(t => dom.pendingList.appendChild(buildCard(t)));
    dom.pendingEmpty.classList.add('hidden');
  } else {
    dom.pendingEmpty.classList.remove('hidden');
  }

  // Render completed list
  dom.completedList.innerHTML = '';
  if (completed.length) {
    completed
      .sort((a, b) => b.createdAt - a.createdAt)
      .forEach(t => dom.completedList.appendChild(buildCard(t)));
    dom.completedEmpty.classList.add('hidden');
  } else {
    dom.completedEmpty.classList.remove('hidden');
  }

  // No results across both lists
  const noResults = filtered.length === 0 && (searchQuery || filterState !== 'all');
  dom.noResults.classList.toggle('hidden', !noResults);

  // Visibility of groups based on filter
  const showPending   = filterState !== 'completed';
  const showCompleted = filterState !== 'pending';
  dom.pendingGroup.style.display   = showPending   ? '' : 'none';
  dom.completedGroup.style.display = showCompleted ? '' : 'none';
}

/* ── Event Listeners ─────────────────────────── */

// Form submit
dom.submitBtn.addEventListener('click', () => {
  if (editingId) saveEdit();
  else addTask();
});

// Allow Enter key in task name field
dom.taskName.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (editingId) saveEdit();
    else addTask();
  }
});

// Cancel edit
dom.cancelEditBtn.addEventListener('click', () => {
  resetForm();
  showToast('Edit cancelled.', 'info');
});

// Search
dom.searchInput.addEventListener('input', e => {
  searchQuery = e.target.value;
  render();
});

// Filter tabs
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    filterState = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
    });
    render();
  });
});

/* ── Init ────────────────────────────────────── */
function init() {
  loadTheme();
  loadTasks();
  render();
}

init();
