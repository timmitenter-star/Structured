(() => {
  const STORAGE_KEY = 'dayflow_tasks_v1';
  const THEME_KEY = 'dayflow_theme_v1';
  const START_HOUR = 6;
  const END_HOUR = 23;
  const HOUR_HEIGHT = 76;

  const COLORS = [
    '#7c5cff', // Violet
    '#3b82f6', // Blue
    '#06b6d4', // Cyan
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#f43f5e', // Rose
    '#ec4899', // Pink
    '#8b5cf6'  // Purple
  ];

  const EMOJIS = [
    '✨', '💻', '📚', '🏃', '☕', '🍽️', '🧠', '🎯',
    '📞', '🛒', '🎵', '🧹', '📝', '🧘', '🚀', '🌙'
  ];

  let selectedDate = toDateStr(new Date());
  let tasks = loadTasks();
  let editingSubtasks = [];
  let selectedColor = COLORS[0];
  let selectedEmoji = EMOJIS[0];

  // DOM Elements
  const currentDateLabel = document.getElementById('currentDateLabel');
  const weekStrip = document.getElementById('weekStrip');
  const hoursLayer = document.getElementById('hoursLayer');
  const tasksLayer = document.getElementById('tasksLayer');
  const nowLine = document.getElementById('nowLine');
  const nowLabel = document.getElementById('nowLabel');
  const inboxSidebar = document.getElementById('inboxSidebar');
  const inboxList = document.getElementById('inboxList');
  const inboxCount = document.getElementById('inboxCount');

  const taskModal = document.getElementById('taskModal');
  const modalTitle = document.getElementById('modalTitle');
  const taskForm = document.getElementById('taskForm');
  const taskIdInput = document.getElementById('taskId');
  const taskTitleInput = document.getElementById('taskTitle');
  const taskDateInput = document.getElementById('taskDate');
  const taskTimeInput = document.getElementById('taskTime');
  const taskDurationInput = document.getElementById('taskDuration');
  const taskNotesInput = document.getElementById('taskNotes');
  const emojiPickerBtn = document.getElementById('emojiPickerBtn');
  const emojiGrid = document.getElementById('emojiGrid');
  const colorPicker = document.getElementById('colorPicker');
  const subtasksList = document.getElementById('subtasksList');
  const newSubtaskInput = document.getElementById('newSubtaskInput');
  const deleteTaskBtn = document.getElementById('deleteTaskBtn');

  function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
  }

  function toDateStr(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDateStr(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const today = toDateStr(new Date());
    return [
      {
        id: generateId(),
        title: 'Morgenroutine & Kaffee',
        date: today,
        time: '07:30',
        duration: 45,
        color: '#f59e0b',
        emoji: '☕',
        done: true,
        notes: '',
        subtasks: []
      },
      {
        id: generateId(),
        title: 'Deep Work: Informatik-Projekt',
        date: today,
        time: '09:00',
        duration: 90,
        color: '#7c5cff',
        emoji: '💻',
        done: false,
        notes: 'Fokus auf saubere Struktur',
        subtasks: [
          { text: 'UI-Layout finalisieren', done: true },
          { text: 'Logik testen', done: false }
        ]
      },
      {
        id: generateId(),
        title: 'Mittagspause',
        date: today,
        time: '12:30',
        duration: 60,
        color: '#10b981',
        emoji: '🍽️',
        done: false,
        notes: '',
        subtasks: []
      },
      {
        id: generateId(),
        title: 'Sport / Laufen',
        date: today,
        time: '17:00',
        duration: 45,
        color: '#f43f5e',
        emoji: '🏃',
        done: false,
        notes: '',
        subtasks: []
      },
      {
        id: generateId(),
        title: 'Einkaufsliste schreiben',
        date: today,
        time: '',
        duration: 20,
        color: '#3b82f6',
        emoji: '🛒',
        done: false,
        notes: '',
        subtasks: []
      }
    ];
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    document.getElementById('themeToggleBtn').textContent = saved === 'dark' ? '🌙' : '☀️';
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
    document.getElementById('themeToggleBtn').textContent = next === 'dark' ? '🌙' : '☀️';
  }

  function renderHours() {
    hoursLayer.innerHTML = '';
    for (let h = START_HOUR; h <= END_HOUR; h++) {
      const row = document.createElement('div');
      row.className = 'hour-row';
      const label = document.createElement('div');
      label.className = 'hour-label';
      label.textContent = `${String(h).padStart(2, '0')}:00`;

      const line = document.createElement('div');
      line.className = 'hour-line';
      line.title = `Aufgabe um ${String(h).padStart(2, '0')}:00 hinzufügen`;
      line.addEventListener('click', () => {
        openModal({ date: selectedDate, time: `${String(h).padStart(2, '0')}:00` });
      });

      row.appendChild(label);
      row.appendChild(line);
      hoursLayer.appendChild(row);
    }
  }

  function renderDateHeader() {
    const date = parseDateStr(selectedDate);
    const formatter = new Intl.DateTimeFormat('de-DE', {
      weekday: 'short',
      day: '2-digit',
      month: 'long'
    });
    currentDateLabel.textContent = formatter.format(date);
  }

  function renderWeekStrip() {
    weekStrip.innerHTML = '';
    const base = parseDateStr(selectedDate);
    const dayOfWeek = (base.getDay() + 6) % 7; // Monday = 0
    const monday = new Date(base);
    monday.setDate(base.getDate() - dayOfWeek);
    const todayStr = toDateStr(new Date());

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dStr = toDateStr(d);

      const btn = document.createElement('button');
      btn.className = 'week-day';
      if (dStr === selectedDate) btn.classList.add('active');
      if (dStr === todayStr) btn.classList.add('is-today');

      const name = document.createElement('span');
      name.className = 'week-day-name';
      name.textContent = new Intl.DateTimeFormat('de-DE', { weekday: 'short' }).format(d);

      const num = document.createElement('span');
      num.className = 'week-day-num';
      num.textContent = d.getDate();

      btn.appendChild(name);
      btn.appendChild(num);
      btn.addEventListener('click', () => {
        selectedDate = dStr;
        renderAll();
      });
      weekStrip.appendChild(btn);
    }
  }

  function timeToMinutes(timeStr) {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  }

  function formatEndTime(timeStr, duration) {
    const total = timeToMinutes(timeStr) + duration;
    const h = Math.floor(total / 60) % 24;
    const m = total % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function layoutDayTasks(dayTasks) {
    const sorted = [...dayTasks].sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));
    const placed = [];

    sorted.forEach(task => {
      const start = timeToMinutes(task.time);
      const end = start + Math.max(task.duration, 20);
      const overlapping = placed.filter(p => start < p.end && end > p.start);
      const usedCols = new Set(overlapping.map(p => p.col));
      let col = 0;
      while (usedCols.has(col)) col++;
      placed.push({ task, start, end, col });
    });

    placed.forEach(item => {
      const group = placed.filter(p => item.start < p.end && item.end > p.start);
      item.totalCols = Math.max(...group.map(g => g.col)) + 1;
    });

    return placed;
  }

  function renderTasks() {
    tasksLayer.innerHTML = '';
    const dayTasks = tasks.filter(t => t.date === selectedDate && t.time);
    const laidOut = layoutDayTasks(dayTasks);

    laidOut.forEach(({ task, col, totalCols }) => {
      const startMin = timeToMinutes(task.time);
      const offsetMin = startMin - START_HOUR * 60;
      if (offsetMin < 0) return;

      const top = (offsetMin / 60) * HOUR_HEIGHT;
      const height = Math.max((task.duration / 60) * HOUR_HEIGHT - 4, 34);
      const widthPct = 100 / totalCols;
      const leftPct = col * widthPct;

      const card = document.createElement('div');
      card.className = `task-card${task.done ? ' done' : ''}`;
      card.style.top = `${top}px`;
      card.style.height = `${height}px`;
      card.style.left = `calc(${leftPct}% + 2px)`;
      card.style.width = `calc(${widthPct}% - 4px)`;
      card.style.right = 'auto';
      card.style.background = task.color || COLORS[0];

      const icon = document.createElement('span');
      icon.className = 'task-icon';
      icon.textContent = task.emoji || '✨';

      const body = document.createElement('div');
      body.className = 'task-body';

      const title = document.createElement('div');
      title.className = 'task-title';
      title.textContent = task.title;

      const meta = document.createElement('div');
      meta.className = 'task-meta';
      meta.textContent = `${task.time} – ${formatEndTime(task.time, task.duration)} (${task.duration} Min)`;

      body.appendChild(title);
      body.appendChild(meta);

      if (task.subtasks && task.subtasks.length > 0 && height >= 68) {
        const doneCount = task.subtasks.filter(s => s.done).length;
        const sub = document.createElement('div');
        sub.className = 'task-subtasks-preview';
        sub.textContent = `✓ ${doneCount}/${task.subtasks.length} Unteraufgaben`;
        body.appendChild(sub);
      }

      const check = document.createElement('button');
      check.type = 'button';
      check.className = `task-check${task.done ? ' checked' : ''}`;
      check.textContent = task.done ? '✓' : '';
      check.title = 'Erledigt markieren';
      check.addEventListener('click', e => {
        e.stopPropagation();
        task.done = !task.done;
        saveTasks();
        renderTasks();
      });

      card.appendChild(icon);
      card.appendChild(body);
      card.appendChild(check);
      card.addEventListener('click', () => openModal(task));

      tasksLayer.appendChild(card);
    });
  }

  function renderInbox() {
    inboxList.innerHTML = '';
    const inboxTasks = tasks.filter(t => !t.time);
    inboxCount.textContent = inboxTasks.length;

    if (inboxTasks.length === 0) {
      const empty = document.createElement('div');
      empty.style.color = 'var(--text-muted)';
      empty.style.fontSize = '0.85rem';
      empty.style.padding = '12px 0';
      empty.textContent = 'Keine ungeplanten Aufgaben.';
      inboxList.appendChild(empty);
      return;
    }

    inboxTasks.forEach(task => {
      const item = document.createElement('div');
      item.className = 'inbox-item';
      item.innerHTML = `
        <span style="font-size:1.2rem">${task.emoji || '✨'}</span>
        <div class="inbox-item-info">
          <div class="inbox-item-title">${escapeHtml(task.title)}</div>
          <div class="inbox-item-dur">${task.duration} Min · Klicken zum Planen</div>
        </div>
      `;
      item.addEventListener('click', () => openModal(task));
      inboxList.appendChild(item);
    });
  }

  function updateNowLine() {
    const todayStr = toDateStr(new Date());
    if (selectedDate !== todayStr) {
      nowLine.hidden = true;
      return;
    }
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const offset = minutes - START_HOUR * 60;
    if (offset < 0 || now.getHours() > END_HOUR) {
      nowLine.hidden = true;
      return;
    }
    nowLine.hidden = false;
    nowLine.style.top = `${(offset / 60) * HOUR_HEIGHT}px`;
    nowLabel.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  // Modal Logic
  function renderPickerControls() {
    emojiGrid.innerHTML = '';
    EMOJIS.forEach(em => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emoji-opt';
      btn.textContent = em;
      btn.addEventListener('click', () => {
        selectedEmoji = em;
        emojiPickerBtn.textContent = em;
        emojiGrid.hidden = true;
      });
      emojiGrid.appendChild(btn);
    });

    colorPicker.innerHTML = '';
    COLORS.forEach(col => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-swatch${col === selectedColor ? ' active' : ''}`;
      btn.style.background = col;
      btn.addEventListener('click', () => {
        selectedColor = col;
        renderColorActive();
      });
      colorPicker.appendChild(btn);
    });
  }

  function renderColorActive() {
    [...colorPicker.children].forEach((el, idx) => {
      el.classList.toggle('active', COLORS[idx] === selectedColor);
    });
  }

  function renderSubtasksEdit() {
    subtasksList.innerHTML = '';
    editingSubtasks.forEach((sub, idx) => {
      const row = document.createElement('div');
      row.className = 'subtask-edit-item';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = sub.done;
      cb.addEventListener('change', () => { sub.done = cb.checked; });

      const span = document.createElement('span');
      span.textContent = sub.text;

      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = '✕';
      del.addEventListener('click', () => {
        editingSubtasks.splice(idx, 1);
        renderSubtasksEdit();
      });

      row.appendChild(cb);
      row.appendChild(span);
      row.appendChild(del);
      subtasksList.appendChild(row);
    });
  }

  function openModal(task = {}) {
    const isEdit = Boolean(task.id);
    modalTitle.textContent = isEdit ? 'Aufgabe bearbeiten' : 'Neue Aufgabe';
    taskIdInput.value = task.id || '';
    taskTitleInput.value = task.title || '';
    taskDateInput.value = task.date || selectedDate;
    taskTimeInput.value = task.time !== undefined ? task.time : '09:00';
    taskDurationInput.value = task.duration || 60;
    taskNotesInput.value = task.notes || '';
    selectedColor = task.color || COLORS[0];
    selectedEmoji = task.emoji || EMOJIS[0];
    emojiPickerBtn.textContent = selectedEmoji;
    emojiGrid.hidden = true;
    editingSubtasks = task.subtasks ? task.subtasks.map(s => ({ ...s })) : [];

    deleteTaskBtn.hidden = !isEdit;
    renderColorActive();
    renderSubtasksEdit();
    syncDurationChips(Number(taskDurationInput.value));

    taskModal.hidden = false;
    taskTitleInput.focus();
  }

  function closeModal() {
    taskModal.hidden = true;
  }

  function syncDurationChips(val) {
    document.querySelectorAll('#durationPresets .chip').forEach(chip => {
      chip.classList.toggle('active', Number(chip.dataset.min) === val);
    });
  }

  // Event Listeners
  document.getElementById('prevDayBtn').addEventListener('click', () => {
    const d = parseDateStr(selectedDate);
    d.setDate(d.getDate() - 1);
    selectedDate = toDateStr(d);
    renderAll();
  });

  document.getElementById('nextDayBtn').addEventListener('click', () => {
    const d = parseDateStr(selectedDate);
    d.setDate(d.getDate() + 1);
    selectedDate = toDateStr(d);
    renderAll();
  });

  document.getElementById('todayBtn').addEventListener('click', () => {
    selectedDate = toDateStr(new Date());
    renderAll();
  });

  document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);
  document.getElementById('inboxToggleBtn').addEventListener('click', () => {
    inboxSidebar.classList.toggle('hidden');
  });
  document.getElementById('closeInboxBtn').addEventListener('click', () => {
    inboxSidebar.classList.add('hidden');
  });

  document.getElementById('newTaskBtn').addEventListener('click', () => {
    openModal({ date: selectedDate, time: '10:00' });
  });

  document.getElementById('addInboxBtn').addEventListener('click', () => {
    openModal({ date: selectedDate, time: '' });
  });

  document.getElementById('closeModalBtn').addEventListener('click', closeModal);
  document.getElementById('cancelModalBtn').addEventListener('click', closeModal);

  emojiPickerBtn.addEventListener('click', () => {
    emojiGrid.hidden = !emojiGrid.hidden;
  });

  document.querySelectorAll('#durationPresets .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const min = Number(chip.dataset.min);
      taskDurationInput.value = min;
      syncDurationChips(min);
    });
  });

  taskDurationInput.addEventListener('input', () => {
    syncDurationChips(Number(taskDurationInput.value));
  });

  function addSubtaskFromInput() {
    const text = newSubtaskInput.value.trim();
    if (!text) return;
    editingSubtasks.push({ text, done: false });
    newSubtaskInput.value = '';
    renderSubtasksEdit();
  }

  document.getElementById('addSubtaskBtn').addEventListener('click', addSubtaskFromInput);
  newSubtaskInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSubtaskFromInput();
    }
  });

  deleteTaskBtn.addEventListener('click', () => {
    const id = taskIdInput.value;
    tasks = tasks.filter(t => t.id !== id);
    if (payload.time) {
      selectedDate = payload.date;
    }

    saveTasks();
    closeModal();
    renderAll();
  });

  taskForm.addEventListener('submit', e => {
    e.preventDefault();
    const id = taskIdInput.value;
    const payload = {
      id: id || generateId(),
      title: taskTitleInput.value.trim(),
      date: taskDateInput.value || selectedDate,
      time: taskTimeInput.value,
      duration: Math.max(5, Number(taskDurationInput.value) || 30),
      color: selectedColor,
      emoji: selectedEmoji,
      notes: taskNotesInput.value.trim(),
      subtasks: editingSubtasks,
      done: false
    };

    if (id) {
      const existing = tasks.find(t => t.id === id);
      if (existing) {
        payload.done = existing.done;
        Object.assign(existing, payload);
      }
    } else {
      tasks.push(payload);
    }

    if (payload.time) {
      selectedDate = payload.date;
    }

    saveTasks();
    closeModal();
    renderAll();
  });

  function renderAll() {
    renderDateHeader();
    renderWeekStrip();
    renderTasks();
    renderInbox();
    updateNowLine();
  }

  // Init
  if (window.innerWidth <= 900) {
    inboxSidebar.classList.add('hidden');
  }
  initTheme();
  renderHours();
  renderPickerControls();
  renderAll();
  const container = document.querySelector('.timeline-container');
  const nowHour = Math.max(START_HOUR, Math.min(END_HOUR - 2, new Date().getHours() - 1));
  container.scrollTop = (nowHour - START_HOUR) * HOUR_HEIGHT;
  setInterval(updateNowLine, 30000);
})();
