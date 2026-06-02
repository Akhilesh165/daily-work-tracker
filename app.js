/* ===========================
   WORKLOG — App Logic
   =========================== */

const STORAGE_KEY = 'worklog_tasks';
const STREAK_KEY = 'worklog_streak';

// ——————————————————
// State
// ——————————————————
let tasks = [];
let currentFilter = 'all';
let editingId = null;
let streakData = {};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

// ——————————————————
// Persistence
// ——————————————————
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch (e) {
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  updateStreak();
}

function updateStreak() {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    streakData = raw ? JSON.parse(raw) : {};
  } catch (e) {
    streakData = {};
  }
  const today = todayKey();
  const todayTasks = tasks.filter(t => t.date === today);
  if (todayTasks.length > 0) {
    streakData[today] = true;
  }
  localStorage.setItem(STREAK_KEY, JSON.stringify(streakData));
}

function getStreak() {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    streakData = raw ? JSON.parse(raw) : {};
  } catch (e) {
    streakData = {};
  }
  let streak = 0;
  const d = new Date();
  while (true) {
    const key = d.toISOString().slice(0, 10);
    if (streakData[key]) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// ——————————————————
// Task CRUD
// ——————————————————
function createTask(data) {
  return {
    id: Date.now().toString(),
    date: todayKey(),
    name: data.name.trim(),
    category: data.category,
    priority: data.priority,
    startTime: data.startTime,
    endTime: data.endTime,
    notes: data.notes.trim(),
    done: false,
    createdAt: new Date().toISOString(),
  };
}

function addTask() {
  const name = document.getElementById('task-name').value.trim();
  if (!name) {
    document.getElementById('task-name').focus();
    shake(document.getElementById('task-name'));
    return;
  }
  const task = createTask({
    name,
    category: document.getElementById('task-category').value,
    priority: document.getElementById('task-priority').value,
    startTime: document.getElementById('task-start').value,
    endTime: document.getElementById('task-end').value,
    notes: document.getElementById('task-notes').value,
  });
  tasks.unshift(task);
  saveTasks();
  clearForm();
  renderAll();
}

function toggleTask(id) {
  const t = tasks.find(t => t.id === id);
  if (t) { t.done = !t.done; saveTasks(); renderAll(); }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderAll();
}

function openEditModal(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  editingId = id;
  document.getElementById('edit-name').value = t.name;
  document.getElementById('edit-category').value = t.category;
  document.getElementById('edit-priority').value = t.priority;
  document.getElementById('edit-start').value = t.startTime || '';
  document.getElementById('edit-end').value = t.endTime || '';
  document.getElementById('edit-notes').value = t.notes || '';
  document.getElementById('modal-overlay').classList.add('open');
}

function saveEdit() {
  const t = tasks.find(t => t.id === editingId);
  if (!t) return;
  const name = document.getElementById('edit-name').value.trim();
  if (!name) return;
  t.name = name;
  t.category = document.getElementById('edit-category').value;
  t.priority = document.getElementById('edit-priority').value;
  t.startTime = document.getElementById('edit-start').value;
  t.endTime = document.getElementById('edit-end').value;
  t.notes = document.getElementById('edit-notes').value.trim();
  saveTasks();
  closeModal();
  renderAll();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  editingId = null;
}

// ——————————————————
// Helpers
// ——————————————————
function clearForm() {
  document.getElementById('task-name').value = '';
  document.getElementById('task-notes').value = '';
  document.getElementById('task-start').value = '';
  document.getElementById('task-end').value = '';
  document.getElementById('task-category').value = 'development';
  document.getElementById('task-priority').value = 'medium';
}

function shake(el) {
  el.style.transition = 'border-color 0.2s';
  el.style.borderColor = 'var(--red)';
  setTimeout(() => { el.style.borderColor = ''; }, 700);
}

function calcHours(task) {
  if (!task.startTime || !task.endTime) return 0;
  const [sh, sm] = task.startTime.split(':').map(Number);
  const [eh, em] = task.endTime.split(':').map(Number);
  const diff = (eh * 60 + em) - (sh * 60 + sm);
  return diff > 0 ? diff / 60 : 0;
}

function formatTime(t) {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const ampm = h < 12 ? 'AM' : 'PM';
  const hh = h % 12 || 12;
  return `${hh}:${m.toString().padStart(2, '0')} ${ampm}`;
}

// ——————————————————
// Export CSV
// ——————————————————
function exportCSV() {
  const today = todayKey();
  const todayTasks = tasks.filter(t => t.date === today);
  if (!todayTasks.length) { alert("No tasks to export today."); return; }
  const header = ['Name','Category','Priority','Start','End','Hours','Notes','Done'];
  const rows = todayTasks.map(t => [
    `"${t.name.replace(/"/g, '""')}"`,
    t.category, t.priority,
    t.startTime || '', t.endTime || '',
    calcHours(t).toFixed(2),
    `"${(t.notes || '').replace(/"/g, '""')}"`,
    t.done ? 'Yes' : 'No'
  ]);
  const csv = [header, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `worklog_${today}.csv`;
  a.click();
}

// ——————————————————
// Render
// ——————————————————
function renderStats() {
  const today = todayKey();
  const todayTasks = tasks.filter(t => t.date === today);
  const done = todayTasks.filter(t => t.done).length;
  const inProgress = todayTasks.filter(t => !t.done).length;
  const hours = todayTasks.reduce((sum, t) => sum + calcHours(t), 0);

  document.getElementById('total-hours').textContent = hours.toFixed(1);
  document.getElementById('tasks-done').textContent = done;
  document.getElementById('tasks-progress').textContent = inProgress;
  document.getElementById('streak-days').textContent = getStreak();
}

function renderTaskList() {
  const today = todayKey();
  let todayTasks = tasks.filter(t => t.date === today);
  if (currentFilter === 'done') todayTasks = todayTasks.filter(t => t.done);
  if (currentFilter === 'in-progress') todayTasks = todayTasks.filter(t => !t.done);

  const list = document.getElementById('task-list');
  const empty = document.getElementById('empty-state');

  if (!todayTasks.length) {
    list.innerHTML = '';
    list.appendChild(empty);
    empty.style.display = '';
    return;
  }
  empty.style.display = 'none';

  list.innerHTML = '';
  todayTasks.forEach(task => {
    const card = document.createElement('div');
    card.className = 'task-card' + (task.done ? ' done' : '');
    card.dataset.id = task.id;

    const timeText = task.startTime
      ? `${formatTime(task.startTime)}${task.endTime ? ' → ' + formatTime(task.endTime) : ''}`
      : '';
    const hoursText = calcHours(task) > 0
      ? ` (${calcHours(task).toFixed(1)}h)` : '';

    card.innerHTML = `
      <div class="task-top">
        <div class="task-check" data-id="${task.id}">${task.done ? '✓' : ''}</div>
        <div class="task-name">${escHtml(task.name)}</div>
        <div class="task-actions">
          <button class="task-action-btn edit-btn" data-id="${task.id}">Edit</button>
          <button class="task-action-btn delete delete-btn" data-id="${task.id}">Del</button>
        </div>
      </div>
      <div class="task-meta">
        <span class="badge badge-${task.category}">${task.category}</span>
        <span class="badge badge-${task.priority}">${task.priority}</span>
        ${timeText ? `<span class="task-time">${timeText}${hoursText}</span>` : ''}
      </div>
      ${task.notes ? `<div class="task-notes">${escHtml(task.notes)}</div>` : ''}
    `;
    list.appendChild(card);
  });
}

function renderWeekChart() {
  const chart = document.getElementById('week-chart');
  const labels = document.getElementById('week-labels');
  const days = ['Su','Mo','Tu','We','Th','Fr','Sa'];
  const today = new Date();
  const todayKey_ = todayKey();

  chart.innerHTML = '';
  labels.innerHTML = '';

  const weekData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayTasks = tasks.filter(t => t.date === key);
    const hours = dayTasks.reduce((s, t) => s + calcHours(t), 0);
    weekData.push({ key, day: days[d.getDay()], hours, isToday: key === todayKey_ });
  }

  const maxH = Math.max(...weekData.map(d => d.hours), 1);

  weekData.forEach(({ key, day, hours, isToday }) => {
    const pct = Math.max((hours / maxH) * 100, hours > 0 ? 8 : 4);
    const wrap = document.createElement('div');
    wrap.className = 'bar-wrap';
    wrap.innerHTML = `
      <div class="bar ${isToday ? 'today' : ''} ${hours > 0 ? 'has-data' : ''}"
           style="height:${pct}%;">
        <div class="bar-tooltip">${hours.toFixed(1)}h</div>
      </div>`;
    chart.appendChild(wrap);

    const lbl = document.createElement('div');
    lbl.className = 'bar-label' + (isToday ? ' today' : '');
    lbl.textContent = day;
    labels.appendChild(lbl);
  });
}

function renderAll() {
  renderStats();
  renderTaskList();
  renderWeekChart();
}

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ——————————————————
// Events
// ——————————————————
document.getElementById('add-btn').addEventListener('click', addTask);
document.getElementById('task-name').addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });

document.getElementById('export-btn').addEventListener('click', exportCSV);
document.getElementById('clear-btn').addEventListener('click', () => {
  if (!confirm('Clear all tasks for today?')) return;
  const today = todayKey();
  tasks = tasks.filter(t => t.date !== today);
  saveTasks();
  renderAll();
});

document.getElementById('task-list').addEventListener('click', e => {
  const editBtn = e.target.closest('.edit-btn');
  const deleteBtn = e.target.closest('.delete-btn');
  const check = e.target.closest('.task-check');
  if (editBtn) openEditModal(editBtn.dataset.id);
  if (deleteBtn) deleteTask(deleteBtn.dataset.id);
  if (check) toggleTask(check.dataset.id);
});

document.getElementById('filter-tabs').addEventListener('click', e => {
  const tab = e.target.closest('.tab');
  if (!tab) return;
  currentFilter = tab.dataset.filter;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
  renderTaskList();
});

document.getElementById('modal-save').addEventListener('click', saveEdit);
document.getElementById('modal-cancel').addEventListener('click', closeModal);
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-overlay').addEventListener('click', e => {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
});

// Set current date display
const now = new Date();
document.getElementById('current-date').textContent = now.toLocaleDateString('en-IN', {
  weekday: 'long', day: 'numeric', month: 'short', year: 'numeric'
});

// Set default start time to now
const hh = now.getHours().toString().padStart(2, '0');
const mm = now.getMinutes().toString().padStart(2, '0');
document.getElementById('task-start').value = `${hh}:${mm}`;

// ——————————————————
// Init
// ——————————————————
loadTasks();
renderAll();