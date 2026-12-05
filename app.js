(function () {
  const L = window.ComplianceLogic;
  const STORAGE_KEY = "srok:workspace";
  const SESSION_KEY = "srok:user";
  const THEME_KEY = "srok:theme";
  const params = new URLSearchParams(window.location.search);

  const app = document.getElementById("app");
  const taskDialog = document.getElementById("task-dialog");
  const completeDialog = document.getElementById("complete-dialog");
  const userDialog = document.getElementById("user-dialog");
  const profileDialog = document.getElementById("profile-dialog");
  const confirmDialog = document.getElementById("confirm-dialog");
  const toastEl = document.getElementById("toast");

  const ICONS = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    summary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></svg>',
    tasks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1.2 1.2L7 5.5M4 12l1.2 1.2L7 11.5M4 18l1.2 1.2L7 17.5"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5v5h5"/><path d="M4.6 10a8 8 0 1 1-.1 4"/><path d="M12 8v4.5l3 1.8"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.7-3 2.8-4.5 5.5-4.5S13.8 16 14.5 19"/><path d="M16 5.2a3 3 0 0 1 0 5.6M17.5 14.8c1.6.5 2.7 1.9 3 4.2"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 19h16"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 5v14M15 5v14"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5l11 7-11 7V5Z"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M13.5 6.5l4 4"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };

  const MONTHS_SHORT = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

  let state = null;
  let sessionUserId = null;
  let view = "summary";
  let filters = { search: "", areaId: "", ownerId: "", status: "all", criticalOnly: false };
  let historyFilters = { search: "", areaId: "", by: "", lateOnly: false };
  let calendarDate = new Date();
  let activeTaskId = null;
  let pendingConfirm = null;
  let toastTimer = null;

  calendarDate.setDate(1);

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function icon(name) {
    return ICONS[name] || "";
  }

  function today() {
    return L.todayISO();
  }

  function currentUser() {
    return state && sessionUserId ? L.userById(state, sessionUserId) : null;
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.tasks)) return null;
      if (!Array.isArray(parsed.completions)) parsed.completions = [];
      return parsed;
    } catch (error) {
      return null;
    }
  }

  function initials(name) {
    return String(name || "").split(/\s+/).filter(Boolean).slice(0, 2)
      .map(function (part) { return part.charAt(0).toUpperCase(); }).join("");
  }

  function avatar(user, cls) {
    if (!user) return "";
    return '<span class="avatar ' + (cls || "") + '" style="background:' + esc(user.color) + '">' +
      esc(initials(user.name)) + "</span>";
  }

  function roleName(user) {
    return L.roleByKey(user.role).label;
  }

  function dateLong(value) {
    const text = new Date(value + "T12:00").toLocaleDateString("ru-RU", {
      weekday: "long", day: "numeric", month: "long"
    });
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function monthTitle(date) {
    const text = date.toLocaleDateString("ru-RU", { month: "long", year: "numeric" });
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function shortDate(value) {
    return L.formatShortDate(value);
  }

  function dayLabel(value) {
    const diff = L.daysBetween(today(), value);
    if (diff === 0) return "Сегодня";
    if (diff === 1) return "Завтра";
    if (diff > 1 && diff <= 7) return L.dueText(value, today());
    return shortDate(value);
  }

  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 3200);
  }

  function themeInit() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = params.get("theme") || saved || (prefersDark ? "dark" : "light");
    document.documentElement.dataset.theme = theme;
    updateMetaColor(theme);
  }

  function updateMetaColor(theme) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#171d1c" : "#1F5C54");
  }

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem(THEME_KEY, next);
    updateMetaColor(next);
    render();
  }

  function buildTabs(user) {
    const stats = L.taskStats(user, state, today());
    const items = [
      { view: "summary", label: "Сводка", icon: "summary" },
      { view: "tasks", label: "Задачи", icon: "tasks", count: stats.overdue },
      { view: "calendar", label: "Календарь", icon: "calendar" },
      { view: "history", label: "История", icon: "history" }
    ];
    if (L.canManageUsers(user)) items.push({ view: "team", label: "Команда", icon: "users" });
    return items.map(function (item) {
      return '<button class="tab' + (view === item.view ? " is-active" : "") + '" data-action="go" data-view="' +
        item.view + '" type="button">' + icon(item.icon) + "<span>" + item.label + "</span>" +
        (item.count ? '<b class="tab-count">' + item.count + "</b>" : "") + "</button>";
    }).join("");
  }

  function render() {
    const user = currentUser();
    if (!user) {
      renderLogin();
      return;
    }
    if (view === "team" && !L.canManageUsers(user)) view = "summary";
    const content = view === "tasks" ? renderTasks(user)
      : view === "calendar" ? renderCalendar(user)
      : view === "history" ? renderHistory(user)
      : view === "team" ? renderTeam(user)
      : renderSummary(user);
    app.innerHTML =
      '<header class="topbar">' +
        '<div class="topbar-inner">' +
          '<button class="brand" data-action="go" data-view="summary" type="button">' +
            '<img src="assets/logo.svg" alt="">' +
            '<span class="brand-text"><span class="brand-name">Срок</span><span class="brand-sub">регулярные задачи</span></span>' +
          "</button>" +
          '<div class="topbar-actions">' +
            '<button class="icon-btn" data-action="theme" type="button" aria-label="Сменить тему">' +
              (document.documentElement.dataset.theme === "dark" ? icon("moon") : icon("sun")) + "</button>" +
            (L.canManageTasks(user) ? '<button class="btn btn-primary btn-add" data-action="new-task" type="button">' + icon("plus") + '<span class="btn-label">Задача</span></button>' : "") +
            '<button class="user-chip" data-action="profile" type="button">' +
              avatar(user) +
              '<span class="user-chip-text"><b>' + esc(user.name.split(" ")[0]) + "</b><small>" + esc(roleName(user)) + "</small></span>" +
            "</button>" +
          "</div>" +
        "</div>" +
        '<nav class="tabs" aria-label="Разделы">' + buildTabs(user) + "</nav>" +
      "</header>" +
      '<main class="page">' + content + "</main>";
  }

  function renderLogin() {
    const users = state.users.filter(function (user) { return user.active !== false; });
    app.innerHTML =
      '<div class="login-page">' +
        '<div class="login-card">' +
          '<section class="login-brand">' +
            '<div class="login-logo"><img src="assets/logo.svg" alt=""><span>Срок</span></div>' +
            '<h1>Регулярные задачи<br>без пропусков</h1>' +
            '<p class="login-lead">Налоги, охрана труда, обучение и оборудование в одном списке. Видно, что просрочено, кто отвечает и когда закрыли.</p>' +
            '<ul class="login-features">' +
              '<li>' + icon("check") + "Сроки и периодичность</li>" +
              '<li>' + icon("check") + "История закрытий</li>" +
              '<li>' + icon("check") + "Отчёты по областям</li>" +
              '<li>' + icon("check") + "Роли и доступ</li>" +
            "</ul>" +
            '<p class="login-note">Учебный демо-проект. Паролей нет: выбери сотрудника и посмотри, что видит каждая роль.</p>' +
          "</section>" +
          '<section class="login-side">' +
            '<div class="login-side-head"><h2>Войти в систему</h2><button class="icon-btn" data-action="theme" type="button" aria-label="Сменить тему">' +
              (document.documentElement.dataset.theme === "dark" ? icon("moon") : icon("sun")) + "</button></div>" +
            '<p class="login-sub">Выбери сотрудника для демонстрации</p>' +
            '<div class="account-list">' + users.map(function (user) {
              return '<button class="account" data-action="login" data-id="' + esc(user.id) + '" type="button">' +
                avatar(user) +
                '<span class="account-text"><b>' + esc(user.name) + "</b><small>" +
                  esc(roleName(user)) + " · " + esc(user.position) + "</small></span>" +
                '<span class="account-arrow">' + icon("right") + "</span>" +
              "</button>";
            }).join("") + "</div>" +
            '<p class="login-foot">Данные хранятся только в этом браузере.</p>' +
          "</section>" +
        "</div>" +
      "</div>";
  }

  function pageHead(title, subtitle, actions) {
    return '<div class="page-head"><div><h1 class="page-title">' + esc(title) + "</h1>" +
      '<p class="page-sub">' + subtitle + "</p></div>" +
      (actions ? '<div class="page-actions">' + actions + "</div>" : "") + "</div>";
  }

  function renderSummary(user) {
    const stats = L.taskStats(user, state, today());
    const tasks = L.visibleTasks(user, state);
    const attention = L.sortTasks(tasks.filter(function (task) {
      return task.active && L.isOverdue(task, today());
    })).slice(0, 5);
    const upcoming = L.sortTasks(tasks.filter(function (task) {
      if (!task.active) return false;
      const diff = L.daysBetween(today(), task.nextDue);
      return diff >= 0 && diff <= 7;
    })).slice(0, 6);
    const areas = L.areaStats(user, state, today());

    return pageHead("Сводка", dateLong(today()) + " · " + stats.active + " задач под контролем",
      L.canManageTasks(user) ? '<button class="btn btn-primary" data-action="new-task" type="button">' + icon("plus") + "Новая задача</button>" : "") +
      '<div class="kpi-grid">' +
        kpi("danger", "Просрочено", stats.overdue, stats.overdue ? "из них важных: " + stats.criticalOverdue : "всё в порядке") +
        kpi("warning", "Сегодня", stats.today, stats.today ? "закрыть до конца дня" : "на сегодня пусто") +
        kpi("primary", "На этой неделе", stats.week, "следующие 7 дней") +
        kpi("success", "Выполнено за 30 дней", stats.done30, stats.done30 ? stats.onTimeRate + "% вовремя" : "пока нет отметок") +
      "</div>" +
      '<div class="summary-grid">' +
        '<section class="panel">' +
          '<div class="panel-head"><div><h2>Требует внимания</h2><p>Просроченные задачи</p></div>' +
            '<button class="link-btn" data-action="go" data-view="tasks" type="button">Все задачи ' + icon("arrow") + "</button></div>" +
          (attention.length ? '<div class="task-list">' + attention.map(taskRow).join("") + "</div>"
            : '<div class="empty"><b>Просроченных нет</b><span>Все сроки под контролем. Хорошая неделя.</span></div>') +
        "</section>" +
        '<section class="panel">' +
          '<div class="panel-head"><div><h2>Ближайшие 7 дней</h2><p>Что скоро наступит</p></div>' +
            '<button class="link-btn" data-action="go" data-view="calendar" type="button">Календарь ' + icon("arrow") + "</button></div>" +
          (upcoming.length ? '<div class="upcoming">' + upcoming.map(function (task) {
            const owner = L.userById(state, task.ownerId);
            return '<div class="upcoming-row" data-action="open-task" data-id="' + esc(task.id) + '" tabindex="0">' +
              '<div class="upcoming-day">' + esc(dayLabel(task.nextDue)) + "</div>" +
              '<div class="upcoming-main"><b>' + esc(task.title) + "</b><span>" +
                avatar(owner, "avatar-xs") + esc(owner ? owner.name : "Без ответственного") + "</span></div>" +
              (task.critical ? '<span class="flag">Важно</span>' : "") +
            "</div>";
          }).join("") + "</div>"
            : '<div class="empty"><b>Ближайшая неделя свободна</b><span>Новые сроки появятся после закрытия задач.</span></div>') +
        "</section>" +
      "</div>" +
      '<section class="panel">' +
        '<div class="panel-head"><div><h2>Области</h2><p>Порядок по направлениям за 30 дней</p></div>' +
          '<button class="link-btn" data-action="go" data-view="tasks" type="button">Открыть список ' + icon("arrow") + "</button></div>" +
        '<div class="area-list">' + areas.map(function (item) {
          return '<div class="area-row">' +
            '<span class="area-dot" style="background:' + esc(item.area.color) + '"></span>' +
            '<div class="area-name"><b>' + esc(item.area.name) + "</b><small>" + item.active + " задач" +
              (item.overdue ? " · " + item.overdue + " просрочено" : "") + "</small></div>" +
            '<div class="area-bar"><span style="width:' + item.onTimeRate + "%;background:" + esc(item.area.color) + '"></span></div>' +
            '<div class="area-rate"><b>' + (item.done30 ? item.onTimeRate + "%" : "—") + "</b><small>вовремя</small></div>" +
          "</div>";
        }).join("") + "</div>" +
      "</section>";
  }

  function kpi(tone, label, value, note) {
    return '<div class="kpi kpi-' + tone + '"><span class="kpi-label">' + esc(label) + "</span>" +
      '<strong class="kpi-value">' + value + "</strong>" +
      '<span class="kpi-note">' + esc(note) + "</span></div>";
  }

  function taskRow(task) {
    const user = currentUser();
    const owner = L.userById(state, task.ownerId);
    const area = L.areaById(task.areaId);
    const bucket = L.dueBucket(task, today());
    const canClose = L.canCompleteTask(user, task);
    return '<article class="task-row" data-action="open-task" data-id="' + esc(task.id) + '" tabindex="0">' +
      (canClose
        ? '<button class="task-check" data-action="complete-open" data-id="' + esc(task.id) + '" type="button" aria-label="Отметить выполненной">' + icon("check") + "</button>"
        : '<span class="task-check task-check-off">' + icon(task.active ? "calendar" : "pause") + "</span>") +
      '<div class="task-main">' +
        '<div class="task-line"><h3>' + esc(task.title) + "</h3>" +
          (task.critical ? '<span class="flag">Важно</span>' : "") + "</div>" +
        '<div class="task-meta"><span class="area-dot" style="background:' + esc(area.color) + '"></span>' +
          esc(area.name) + '<span class="meta-dot"></span>' + esc(L.periodLabel(task.period, task.interval)) +
          '<span class="meta-dot"></span>' + avatar(owner, "avatar-xs") + esc(owner ? owner.name : "Без ответственного") +
        "</div>" +
      "</div>" +
      '<div class="task-side"><span class="due due-' + (task.active ? L.dueTone(task, today()) : "muted") + '">' +
        (task.active ? esc(L.dueText(task.nextDue, today())) : "На паузе") + "</span>" +
        '<span class="due-date">' + shortDate(task.nextDue) + "</span></div>" +
    "</article>";
  }

  function taskOptions(tasks) {
    return tasks.map(function (task) {
      return '<option value="' + esc(task.id) + '">' + esc(task.title) + "</option>";
    }).join("");
  }

  function areaOptions(selected) {
    return L.AREAS.map(function (area) {
      return '<option value="' + esc(area.id) + '"' + (selected === area.id ? " selected" : "") + ">" + esc(area.name) + "</option>";
    }).join("");
  }

  function ownerOptions(selected) {
    return state.users.map(function (user) {
      return '<option value="' + esc(user.id) + '"' + (selected === user.id ? " selected" : "") + ">" + esc(user.name) + "</option>";
    }).join("");
  }

  function periodOptions(selected) {
    return L.PERIODS.map(function (period) {
      return '<option value="' + esc(period.key) + '"' + (selected === period.key ? " selected" : "") + ">" +
        esc(period.every.charAt(0).toUpperCase() + period.every.slice(1)) + "</option>";
    }).join("");
  }

  function currentTaskList(user) {
    let tasks = L.visibleTasks(user, state);
    tasks = L.searchTasks(tasks, filters.search);
    tasks = L.filterTasks(tasks, {
      areaId: filters.areaId,
      ownerId: filters.ownerId,
      status: filters.status,
      criticalOnly: filters.criticalOnly
    }, today());
    return L.sortTasks(tasks);
  }

  function renderTasks(user) {
    const tasks = currentTaskList(user);
    const stats = L.taskStats(user, state, today());
    return pageHead("Задачи", stats.active + " активных · " + stats.overdue + " просрочено · " + stats.paused + " на паузе",
      '<button class="btn btn-ghost" data-action="export-tasks" type="button">' + icon("download") + "CSV</button>" +
      (L.canManageTasks(user) ? '<button class="btn btn-primary" data-action="new-task" type="button">' + icon("plus") + "Задача</button>" : "")) +
      '<section class="panel panel-tight">' +
        '<div class="toolbar">' +
          '<label class="search"><b class="search-icon">' + icon("search") + "</b>" +
            '<input type="search" data-search="tasks" value="' + esc(filters.search) + '" placeholder="Найти задачу или описание">' +
          "</label>" +
          '<select class="select" data-filter="areaId" aria-label="Область"><option value="">Все области</option>' + areaOptions(filters.areaId) + "</select>" +
          '<select class="select" data-filter="status" aria-label="Срок">' +
            '<option value="all"' + (filters.status === "all" ? " selected" : "") + ">Любой срок</option>" +
            '<option value="overdue"' + (filters.status === "overdue" ? " selected" : "") + ">Просрочено</option>" +
            '<option value="today"' + (filters.status === "today" ? " selected" : "") + ">Сегодня</option>" +
            '<option value="week"' + (filters.status === "week" ? " selected" : "") + ">На неделе</option>" +
            '<option value="later"' + (filters.status === "later" ? " selected" : "") + ">Позже</option>" +
            '<option value="paused"' + (filters.status === "paused" ? " selected" : "") + ">На паузе</option>" +
          "</select>" +
          (L.canManageTasks(user) ? '<select class="select" data-filter="ownerId" aria-label="Ответственный"><option value="">Все сотрудники</option>' + ownerOptions(filters.ownerId) + "</select>" : "") +
          '<label class="toggle"><input type="checkbox" data-filter="criticalOnly"' + (filters.criticalOnly ? " checked" : "") + ">Только важные</label>" +
          '<button class="btn btn-quiet btn-sm" data-action="reset-filters" type="button">Сбросить</button>' +
        "</div>" +
        '<div class="result-line">Найдено: <b>' + tasks.length + "</b>" +
          (filters.search || filters.areaId || filters.ownerId || filters.status !== "all" || filters.criticalOnly ? " · фильтры включены" : "") + "</div>" +
        (tasks.length ? '<div class="task-list">' + tasks.map(taskRow).join("") + "</div>"
          : '<div class="empty"><b>Ничего не нашлось</b><span>Измени поиск или сбрось фильтры.</span><button class="btn btn-ghost" data-action="reset-filters" type="button">Сбросить фильтры</button></div>') +
      "</section>";
  }

  function renderCalendar(user) {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = (first.getDay() + 6) % 7;
    const tasks = L.visibleTasks(user, state).filter(function (task) { return task.active; });
    const byDate = {};
    tasks.forEach(function (task) {
      if (!byDate[task.nextDue]) byDate[task.nextDue] = [];
      byDate[task.nextDue].push(task);
    });
    let cells = "";
    for (let i = 0; i < offset; i++) cells += '<div class="cal-cell is-empty"></div>';
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
      const list = L.sortTasks(byDate[iso] || []);
      const isToday = iso === today();
      cells += '<div class="cal-cell' + (isToday ? " is-today" : "") + '">' +
        '<span class="cal-day">' + day + "</span>" +
        '<div class="cal-items">' + list.slice(0, 3).map(function (task) {
          const area = L.areaById(task.areaId);
          const tone = L.isOverdue(task, today()) ? " is-overdue" : "";
          return '<button class="cal-item' + tone + '" data-action="open-task" data-id="' + esc(task.id) + '" type="button" style="border-left-color:' +
            esc(area.color) + '">' + esc(task.title) + "</button>";
        }).join("") +
        (list.length > 3 ? '<span class="cal-more">ещё ' + (list.length - 3) + "</span>" : "") +
        "</div></div>";
    }
    return pageHead("Календарь", "Сроки регулярных задач по дням",
      '<div class="calendar-nav">' +
        '<button class="icon-btn" data-action="cal-prev" type="button" aria-label="Предыдущий месяц">' + icon("left") + "</button>" +
        '<button class="btn btn-ghost btn-sm" data-action="cal-today" type="button">Сегодня</button>' +
        '<button class="icon-btn" data-action="cal-next" type="button" aria-label="Следующий месяц">' + icon("right") + "</button>" +
      "</div>") +
      '<section class="panel panel-tight">' +
        '<div class="calendar-head"><h2>' + esc(monthTitle(calendarDate)) + "</h2>" +
          '<span>Задач в месяце: <b>' + tasks.filter(function (task) { return task.nextDue.slice(0, 7) === year + "-" + String(month + 1).padStart(2, "0"); }).length + "</b></span></div>" +
        '<div class="calendar-wrap"><div class="calendar-grid">' +
          WEEKDAYS.map(function (day) { return '<div class="cal-weekday">' + day + "</div>"; }).join("") +
          cells +
        "</div></div>" +
        '<div class="calendar-legend"><span><i class="legend-dot" style="background:var(--danger)"></i>Просрочено</span><span><i class="legend-dot" style="background:var(--primary)"></i>Срок</span><span><i class="legend-ring"></i>Сегодня</span></div>' +
      "</section>";
  }

  function visibleHistory(user) {
    let list = L.history(user, state, {
      areaId: historyFilters.areaId,
      by: historyFilters.by,
      lateOnly: historyFilters.lateOnly
    });
    const query = historyFilters.search.trim().toLowerCase();
    if (query) {
      list = list.filter(function (item) {
        const task = L.taskById(state, item.taskId);
        return task && (String(task.title).toLowerCase().indexOf(query) !== -1 ||
          String(item.comment || "").toLowerCase().indexOf(query) !== -1);
      });
    }
    return list;
  }

  function renderHistory(user) {
    const list = visibleHistory(user);
    const canFilterByUser = L.canManageTasks(user);
    return pageHead("История", "Кто и когда закрыл задачу",
      '<button class="btn btn-ghost" data-action="export-history" type="button">' + icon("download") + "CSV</button>") +
      '<section class="panel panel-tight">' +
        '<div class="toolbar">' +
          '<label class="search"><b class="search-icon">' + icon("search") + "</b>" +
            '<input type="search" data-search="history" value="' + esc(historyFilters.search) + '" placeholder="Найти задачу или комментарий">' +
          "</label>" +
          '<select class="select" data-history-filter="areaId" aria-label="Область"><option value="">Все области</option>' + areaOptions(historyFilters.areaId) + "</select>" +
          (canFilterByUser ? '<select class="select" data-history-filter="by" aria-label="Сотрудник"><option value="">Все сотрудники</option>' + ownerOptions(historyFilters.by) + "</select>" : "") +
          '<label class="toggle"><input type="checkbox" data-history-filter="lateOnly"' + (historyFilters.lateOnly ? " checked" : "") + ">Только с опозданием</label>" +
          '<button class="btn btn-quiet btn-sm" data-action="reset-history" type="button">Сбросить</button>' +
        "</div>" +
        '<div class="result-line">Записей: <b>' + list.length + "</b></div>" +
        (list.length ? '<div class="history-list">' + list.map(function (item) {
          const task = L.taskById(state, item.taskId);
          const area = L.areaById(task.areaId);
          const by = L.userById(state, item.by);
          const date = String(item.completedAt).slice(0, 10);
          const day = date.slice(8, 10);
          const month = MONTHS_SHORT[Number(date.slice(5, 7)) - 1];
          return '<article class="history-row" data-action="open-task" data-id="' + esc(task.id) + '" tabindex="0">' +
            '<div class="history-date"><b>' + day + "</b><span>" + month + "</span></div>" +
            '<div class="history-main"><div class="history-title"><h3>' + esc(task.title) + "</h3>" +
              '<span class="pill ' + (item.onTime ? "pill-success" : "pill-danger") + '">' + (item.onTime ? "Вовремя" : "С опозданием") + "</span></div>" +
              '<p class="history-meta"><span class="area-dot" style="background:' + esc(area.color) + '"></span>' + esc(area.name) +
                '<span class="meta-dot"></span>' + esc(by ? by.name : "Сотрудник") + '<span class="meta-dot"></span>срок ' + shortDate(item.dueDate) + "</p>" +
              (item.comment ? '<p class="history-comment">' + esc(item.comment) + "</p>" : "") +
            "</div></article>";
        }).join("") + "</div>"
          : '<div class="empty"><b>Записей нет</b><span>Закрой первую задачу, и она появится здесь.</span></div>') +
      "</section>";
  }

  function renderTeam(user) {
    const cards = state.users.map(function (member) {
      const stats = L.userStats(state, member, today());
      const isSelf = member.id === user.id;
      return '<article class="team-card">' +
        '<div class="team-head">' + avatar(member, "avatar-lg") +
          '<div class="team-name"><h3>' + esc(member.name) + (isSelf ? '<span class="self-mark">это ты</span>' : "") + "</h3>" +
            '<p>' + esc(member.position) + " · " + esc(member.email) + "</p></div>" +
          '<span class="role-badge role-' + esc(member.role) + '">' + esc(roleName(member)) + "</span>" +
        "</div>" +
        '<div class="team-stats">' +
          '<div><b>' + stats.active + '</b><span>задач</span></div>' +
          '<div class="' + (stats.overdue ? "is-alert" : "") + '"><b>' + stats.overdue + '</b><span>просрочено</span></div>' +
          '<div><b>' + stats.done30 + '</b><span>за 30 дней</span></div>' +
          '<div><b>' + (stats.done30 ? stats.onTimeRate + "%" : "—") + '</b><span>вовремя</span></div>' +
        "</div>" +
        '<label class="role-select"><span>Роль</span><select data-role="' + esc(member.id) + '"' + (isSelf ? " disabled" : "") + ">" +
          Object.keys(L.ROLES).map(function (key) {
            return '<option value="' + key + '"' + (member.role === key ? " selected" : "") + ">" + esc(L.ROLES[key].label) + "</option>";
          }).join("") +
        "</select></label>" +
      "</article>";
    }).join("");
    return pageHead("Команда", state.users.length + " сотрудника · роли и загрузка",
      '<button class="btn btn-primary" data-action="new-user" type="button">' + icon("plus") + "Сотрудник</button>") +
      '<section class="team-grid">' + cards + "</section>";
  }

  function openTask(id) {
    const task = L.taskById(state, id);
    const user = currentUser();
    if (!task || !L.canViewTask(user, task)) return;
    activeTaskId = id;
    const owner = L.userById(state, task.ownerId);
    const area = L.areaById(task.areaId);
    const completions = L.taskCompletions(state, task.id, 3);
    const canComplete = L.canCompleteTask(user, task);
    const canEdit = L.canEditTask(user, task);
    taskDialog.innerHTML =
      '<div class="sheet-form">' +
        '<div class="sheet-head"><div class="sheet-kicker"><span class="area-dot" style="background:' + esc(area.color) + '"></span>' +
          esc(area.name) + '<span class="meta-dot"></span>' + esc(L.periodLabel(task.period, task.interval)) + "</div>" +
          '<button class="icon-btn" data-action="close-dialog" type="button" aria-label="Закрыть">' + icon("close") + "</button></div>" +
        '<div class="sheet-title-row"><h2>' + esc(task.title) + "</h2>" +
          (task.critical ? '<span class="flag">Важно</span>' : "") + "</div>" +
        '<div class="task-facts">' +
          '<div><span>Следующий срок</span><b class="due-text due-text-' + (task.active ? L.dueTone(task, today()) : "muted") + '">' +
            (task.active ? esc(L.dueText(task.nextDue, today())) : "На паузе") + "</b><small>" + shortDate(task.nextDue) + "</small></div>" +
          '<div><span>Ответственный</span><b class="fact-user">' + avatar(owner, "avatar-sm") + esc(owner ? owner.name : "Нет") + "</b><small>" + esc(owner ? owner.position : "") + "</small></div>" +
          '<div><span>Статус</span><b>' + (task.active ? "В графике" : "Приостановлена") + "</b><small>" + (task.active ? "Повторяется" : "Не напоминает") + "</small></div>" +
        "</div>" +
        (task.description ? '<div class="sheet-section"><h3>Что сделать</h3><p class="sheet-text">' + esc(task.description) + "</p></div>" : "") +
        '<div class="sheet-section"><div class="section-line"><h3>Последние закрытия</h3><span>' + completions.length + "</span></div>" +
          (completions.length ? '<div class="completion-list">' + completions.map(function (item) {
            const by = L.userById(state, item.by);
            return '<div class="completion-row"><div class="completion-top"><b>' + shortDate(item.completedAt) + "</b>" +
              '<span class="pill ' + (item.onTime ? "pill-success" : "pill-danger") + '">' + (item.onTime ? "Вовремя" : "С опозданием") + "</span>" +
              '<span class="completion-by">' + esc(by ? by.name : "") + "</span></div>" +
              (item.comment ? '<p>' + esc(item.comment) + "</p>" : "") + "</div>";
          }).join("") + "</div>"
            : '<p class="sheet-muted">Эту задачу ещё ни разу не закрывали.</p>') +
        "</div>" +
        '<div class="sheet-actions">' +
          (canComplete ? '<button class="btn btn-primary" data-action="complete-open" data-id="' + esc(task.id) + '" type="button">' + icon("check") + "Отметить выполненной</button>" : "") +
          (canEdit ? '<button class="btn btn-ghost" data-action="edit-task" data-id="' + esc(task.id) + '" type="button">' + icon("edit") + "Изменить</button>" : "") +
          (canEdit ? '<button class="btn btn-ghost" data-action="toggle-active" data-id="' + esc(task.id) + '" type="button">' + icon(task.active ? "pause" : "play") + (task.active ? "На паузу" : "Возобновить") + "</button>" : "") +
          (L.canDeleteTask(user, task) ? '<button class="btn btn-danger" data-action="delete-task" data-id="' + esc(task.id) + '" type="button">' + icon("trash") + "Удалить</button>" : "") +
        "</div>" +
      "</div>";
    taskDialog.showModal();
  }

  function taskForm(task) {
    const isEdit = !!task;
    const model = task || {
      title: "", description: "", areaId: "tax", ownerId: state.users[0].id,
      period: "month", interval: 1, nextDue: today(), critical: false
    };
    return '<form class="sheet-form" data-form="task-save" data-id="' + (isEdit ? esc(task.id) : "") + '">' +
      '<div class="sheet-head"><div class="sheet-kicker">' + (isEdit ? "Изменить задачу" : "Новая задача") + "</div>" +
        '<button class="icon-btn" data-action="close-dialog" type="button" aria-label="Закрыть">' + icon("close") + "</button></div>" +
      '<h2 class="form-title">' + (isEdit ? esc(task.title) : "Что нужно не забыть") + "</h2>" +
      '<label class="field"><span>Название</span><input name="title" maxlength="140" required value="' + esc(model.title) + '" placeholder="Например, сдать декларацию по НДС"></label>' +
      '<div class="field-row">' +
        '<label class="field"><span>Область</span><select name="areaId">' + areaOptions(model.areaId) + "</select></label>" +
        '<label class="field"><span>Ответственный</span><select name="ownerId">' + ownerOptions(model.ownerId) + "</select></label>" +
      "</div>" +
      '<div class="field-row">' +
        '<label class="field"><span>Повтор</span><select name="period">' + periodOptions(model.period) + "</select></label>" +
        '<label class="field field-small"><span>Каждые</span><input name="interval" type="number" min="1" max="24" value="' + model.interval + '"></label>' +
      "</div>" +
      '<label class="field"><span>Следующий срок</span><input name="nextDue" type="date" required value="' + esc(model.nextDue) + '"></label>' +
      '<label class="field"><span>Что сделать</span><textarea name="description" rows="4" placeholder="Инструкция, документы, куда сохранить результат">' + esc(model.description) + "</textarea></label>" +
      '<label class="check-field"><input name="critical" type="checkbox"' + (model.critical ? " checked" : "") + "><span>Важная задача: показывать отдельно и следить строже</span></label>" +
      '<div class="sheet-actions"><button class="btn btn-primary" type="submit">' + (isEdit ? "Сохранить" : "Создать задачу") + "</button>" +
        '<button class="btn btn-ghost" data-action="close-dialog" type="button">Отмена</button></div>' +
    "</form>";
  }

  function openNewTask() {
    taskDialog.innerHTML = taskForm(null);
    taskDialog.showModal();
  }

  function openEditTask(id) {
    const task = L.taskById(state, id);
    if (!task) return;
    taskDialog.innerHTML = taskForm(task);
    taskDialog.showModal();
  }

  function openComplete(id) {
    const task = L.taskById(state, id);
    const user = currentUser();
    if (!task || !L.canCompleteTask(user, task)) return;
    if (taskDialog.open) taskDialog.close();
    activeTaskId = id;
    const area = L.areaById(task.areaId);
    completeDialog.innerHTML =
      '<form class="sheet-form" data-form="complete-save" data-id="' + esc(task.id) + '">' +
        '<div class="sheet-head"><div class="sheet-kicker"><span class="area-dot" style="background:' + esc(area.color) + '"></span>' +
          esc(area.name) + "</div>" +
          '<button class="icon-btn" data-action="close-dialog" type="button" aria-label="Закрыть">' + icon("close") + "</button></div>" +
        '<h2 class="form-title">' + esc(task.title) + "</h2>" +
        '<div class="complete-due"><span>Срок</span><b>' + shortDate(task.nextDue) + "</b>" +
          '<span class="pill ' + (L.isOverdue(task, today()) ? "pill-danger" : "pill-primary") + '">' + esc(L.dueText(task.nextDue, today())) + "</span></div>" +
        '<label class="field"><span>Дата выполнения</span><input name="completedAt" type="date" required value="' + today() + '"></label>' +
        '<label class="field"><span>Комментарий</span><textarea name="comment" rows="3" placeholder="Что сделано, где квитанция или документ"></textarea></label>' +
        '<p class="form-hint">После закрытия следующий срок сдвинется на один период. История сохранится.</p>' +
        '<div class="sheet-actions"><button class="btn btn-primary" type="submit">' + icon("check") + "Закрыть задачу</button>" +
          '<button class="btn btn-ghost" data-action="close-dialog" type="button">Отмена</button></div>' +
      "</form>";
    completeDialog.showModal();
  }

  function openUser() {
    userDialog.innerHTML =
      '<form class="sheet-form" data-form="user-save">' +
        '<div class="sheet-head"><div class="sheet-kicker">Новый сотрудник</div>' +
          '<button class="icon-btn" data-action="close-dialog" type="button" aria-label="Закрыть">' + icon("close") + "</button></div>" +
        '<h2 class="form-title">Кого добавить в команду</h2>' +
        '<label class="field"><span>Имя и фамилия</span><input name="name" required maxlength="80" placeholder="Например, Алексей Громов"></label>' +
        '<div class="field-row">' +
          '<label class="field"><span>Должность</span><input name="position" maxlength="80" placeholder="Логист"></label>' +
          '<label class="field"><span>Роль</span><select name="role"><option value="employee">Сотрудник</option><option value="manager">Менеджер</option><option value="admin">Администратор</option></select></label>' +
        "</div>" +
        '<label class="field"><span>Почта</span><input name="email" type="email" required placeholder="name@company.ru"></label>' +
        '<div class="sheet-actions"><button class="btn btn-primary" type="submit">Добавить</button>' +
          '<button class="btn btn-ghost" data-action="close-dialog" type="button">Отмена</button></div>' +
      "</form>";
    userDialog.showModal();
  }

  function openProfile() {
    const user = currentUser();
    profileDialog.innerHTML =
      '<div class="sheet-form">' +
        '<div class="sheet-head"><div class="sheet-kicker">Профиль</div>' +
          '<button class="icon-btn" data-action="close-dialog" type="button" aria-label="Закрыть">' + icon("close") + "</button></div>" +
        '<div class="profile-head">' + avatar(user, "avatar-xl") +
          '<div><h2>' + esc(user.name) + "</h2><p>" + esc(user.position) + " · " + esc(roleName(user)) + "</p></div></div>" +
        '<div class="sheet-section"><h3>Данные</h3><p class="sheet-muted">Всё хранится в этом браузере. Паролей нет, вход демонстрационный.</p></div>' +
        '<div class="sheet-section"><h3>Сменить сотрудника</h3><div class="switch-list">' +
          state.users.map(function (member) {
            return '<button class="switch-user' + (member.id === user.id ? " is-current" : "") + '" data-action="switch-user" data-id="' + esc(member.id) + '" type="button">' +
              avatar(member, "avatar-sm") + "<span><b>" + esc(member.name) + "</b><small>" + esc(roleName(member)) + "</small></span>" +
              (member.id === user.id ? '<b class="current-mark">сейчас</b>' : "") + "</button>";
          }).join("") + "</div></div>" +
        '<div class="sheet-section"><h3>Оформление</h3><button class="btn btn-ghost" data-action="theme" type="button">' +
          (document.documentElement.dataset.theme === "dark" ? icon("sun") + "Светлая тема" : icon("moon") + "Тёмная тема") + "</button></div>" +
        '<div class="sheet-actions">' +
          '<button class="btn btn-danger" data-action="reset-demo" type="button">Сбросить демо-данные</button>' +
          '<button class="btn btn-ghost" data-action="logout" type="button">Выйти</button>' +
        "</div>" +
      "</div>";
    profileDialog.showModal();
  }

  function openConfirm(kind, id, title, text, confirmLabel) {
    pendingConfirm = { kind: kind, id: id };
    confirmDialog.innerHTML =
      '<div class="sheet-form">' +
        '<div class="sheet-head"><div class="sheet-kicker">Подтверждение</div>' +
          '<button class="icon-btn" data-action="close-dialog" type="button" aria-label="Закрыть">' + icon("close") + "</button></div>" +
        '<h2 class="form-title">' + esc(title) + "</h2>" +
        '<p class="sheet-text">' + esc(text) + "</p>" +
        '<div class="sheet-actions"><button class="btn btn-danger" data-action="confirm-yes" type="button">' + esc(confirmLabel) + "</button>" +
          '<button class="btn btn-ghost" data-action="close-dialog" type="button">Отмена</button></div>' +
      "</div>";
    confirmDialog.showModal();
  }

  function closeDialogs() {
    [taskDialog, completeDialog, userDialog, profileDialog, confirmDialog].forEach(function (dialog) {
      if (dialog.open) dialog.close();
    });
  }

  function switchUser(id) {
    const user = L.userById(state, id);
    if (!user) return;
    sessionUserId = id;
    sessionStorage.setItem(SESSION_KEY, id);
    view = "summary";
    closeDialogs();
    render();
  }

  function downloadFile(name, text, type) {
    const blob = new Blob(["\ufeff" + text], { type: type || "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
  }

  function onAction(event) {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;
    const id = target.dataset.id;
    if (action === "login") {
      switchUser(id);
      return;
    }
    if (action === "theme") { toggleTheme(); return; }
    if (action === "close-dialog") { closeDialogs(); return; }
    if (action === "go") {
      view = target.dataset.view;
      if (view === "team" && !L.canManageUsers(currentUser())) view = "summary";
      render();
      return;
    }
    if (action === "profile") { openProfile(); return; }
    if (action === "new-task") { openNewTask(); return; }
    if (action === "open-task") { openTask(id); return; }
    if (action === "complete-open") { openComplete(id); return; }
    if (action === "edit-task") { openEditTask(id); return; }
    if (action === "new-user") { openUser(); return; }
    if (action === "switch-user") { switchUser(id); return; }
    if (action === "logout") {
      sessionStorage.removeItem(SESSION_KEY);
      sessionUserId = null;
      closeDialogs();
      render();
      return;
    }
    if (action === "reset-demo") {
      openConfirm("reset", "", "Сбросить демо-данные?", "Все изменения вернутся к исходному примеру. Отметки, которые ты сделал, исчезнут.", "Сбросить");
      return;
    }
    if (action === "delete-task") {
      const task = L.taskById(state, id);
      openConfirm("task", id, "Удалить задачу?", "Задача и её история закрытий удалятся навсегда. Обычно достаточно поставить на паузу.", "Удалить задачу");
      return;
    }
    if (action === "confirm-yes") {
      if (pendingConfirm && pendingConfirm.kind === "task") {
        try {
          L.removeTask(state, pendingConfirm.id, currentUser());
          save();
          closeDialogs();
          render();
          showToast("Задача удалена");
        } catch (error) { showToast(error.message); }
      } else if (pendingConfirm && pendingConfirm.kind === "reset") {
        localStorage.removeItem(STORAGE_KEY);
        sessionStorage.removeItem(SESSION_KEY);
        state = L.buildDemoData(today());
        sessionUserId = "u-admin";
        sessionStorage.setItem(SESSION_KEY, sessionUserId);
        closeDialogs();
        save();
        render();
        showToast("Демо-данные восстановлены");
      }
      pendingConfirm = null;
      return;
    }
    if (action === "toggle-active") {
      const task = L.taskById(state, id);
      if (!task) return;
      try {
        L.setTaskActive(state, id, !task.active, currentUser());
        save();
        closeDialogs();
        render();
        showToast(task.active ? "Задача снова в графике" : "Задача на паузе");
      } catch (error) { showToast(error.message); }
      return;
    }
    if (action === "cal-prev") {
      calendarDate.setMonth(calendarDate.getMonth() - 1);
      render();
      return;
    }
    if (action === "cal-next") {
      calendarDate.setMonth(calendarDate.getMonth() + 1);
      render();
      return;
    }
    if (action === "cal-today") {
      calendarDate = new Date();
      calendarDate.setDate(1);
      render();
      return;
    }
    if (action === "reset-filters") {
      filters = { search: "", areaId: "", ownerId: "", status: "all", criticalOnly: false };
      render();
      return;
    }
    if (action === "reset-history") {
      historyFilters = { search: "", areaId: "", by: "", lateOnly: false };
      render();
      return;
    }
    if (action === "export-history") {
      downloadFile("srok-history.csv", L.toHistoryCsv(visibleHistory(currentUser()), state));
      showToast("История выгружена в CSV");
      return;
    }
    if (action === "export-tasks") {
      downloadFile("srok-tasks.csv", L.toTasksCsv(currentTaskList(currentUser()), state));
      showToast("Задачи выгружены в CSV");
      return;
    }
  }

  function onSubmit(event) {
    const form = event.target.closest("[data-form]");
    if (!form) return;
    event.preventDefault();
    const kind = form.dataset.form;
    const data = new FormData(form);
    if (kind === "task-save") {
      const input = {
        title: data.get("title"),
        description: data.get("description"),
        areaId: data.get("areaId"),
        ownerId: data.get("ownerId"),
        period: data.get("period"),
        interval: Number(data.get("interval")),
        nextDue: data.get("nextDue"),
        critical: data.get("critical") === "on"
      };
      const errors = L.validateTask(input, state);
      if (errors.length) { showToast(errors[0]); return; }
      const id = form.dataset.id;
      if (id) {
        const task = L.taskById(state, id);
        L.updateTask(task, input);
        save();
        closeDialogs();
        render();
        showToast("Задача сохранена");
      } else {
        const task = L.createTask(input, currentUser());
        state.tasks.push(task);
        save();
        closeDialogs();
        render();
        showToast("Задача создана");
      }
      return;
    }
    if (kind === "complete-save") {
      const id = form.dataset.id;
      try {
        const result = L.completeTask(state, id, currentUser(), {
          completedAt: data.get("completedAt") + "T12:00",
          comment: data.get("comment")
        });
        save();
        closeDialogs();
        render();
        showToast(result.completion.onTime ? "Закрыто вовремя. Следующий срок — " + shortDate(result.task.nextDue) : "Закрыто с опозданием. Следующий срок — " + shortDate(result.task.nextDue));
      } catch (error) {
        showToast(error.message);
      }
      return;
    }
    if (kind === "user-save") {
      try {
        L.addUser(state, {
          name: data.get("name"),
          position: data.get("position"),
          email: data.get("email"),
          role: data.get("role")
        }, currentUser());
        save();
        closeDialogs();
        render();
        showToast("Сотрудник добавлен");
      } catch (error) {
        showToast(error.message);
      }
    }
  }

  function onChange(event) {
    const roleSelect = event.target.closest("[data-role]");
    if (roleSelect) {
      try {
        L.updateUserRole(state, roleSelect.dataset.role, roleSelect.value, currentUser());
        save();
        render();
        showToast("Роль изменена");
      } catch (error) {
        showToast(error.message);
        render();
      }
      return;
    }
    const filter = event.target.closest("[data-filter]");
    if (filter) {
      const key = filter.dataset.filter;
      if (filter.type === "checkbox") filters[key] = filter.checked;
      else filters[key] = filter.value;
      render();
      return;
    }
    const historyFilter = event.target.closest("[data-history-filter]");
    if (historyFilter) {
      const key = historyFilter.dataset.historyFilter;
      if (historyFilter.type === "checkbox") historyFilters[key] = historyFilter.checked;
      else historyFilters[key] = historyFilter.value;
      render();
    }
  }

  let searchTimer = null;
  function onInput(event) {
    const input = event.target.closest("[data-search]");
    if (!input) return;
    const kind = input.dataset.search;
    const value = input.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      if (kind === "history") historyFilters.search = value;
      else filters.search = value;
      render();
      const again = document.querySelector('[data-search="' + kind + '"]');
      if (again) {
        again.focus();
        const end = again.value.length;
        try { again.setSelectionRange(end, end); } catch (error) {}
      }
    }, 180);
  }

  function onDialogClick(event) {
    if (event.target === taskDialog) taskDialog.close();
    if (event.target === completeDialog) completeDialog.close();
    if (event.target === userDialog) userDialog.close();
    if (event.target === profileDialog) profileDialog.close();
    if (event.target === confirmDialog) confirmDialog.close();
  }

  document.addEventListener("click", onAction);
  document.addEventListener("submit", onSubmit);
  document.addEventListener("change", onChange);
  document.addEventListener("input", onInput);
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    const row = event.target.closest('[data-action="open-task"]');
    if (!row) return;
    event.preventDefault();
    openTask(row.dataset.id);
  });
  [taskDialog, completeDialog, userDialog, profileDialog, confirmDialog].forEach(function (dialog) {
    dialog.addEventListener("click", onDialogClick);
  });

  function init() {
    themeInit();
    const savedView = params.get("view");
    if (["summary", "tasks", "calendar", "history", "team"].indexOf(savedView) !== -1) view = savedView;
    if (params.get("reset") === "1") {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    }
    state = load();
    if (!state) {
      state = L.buildDemoData(today());
      save();
    }
    const asUser = params.get("as");
    if (asUser && L.userById(state, asUser)) {
      sessionUserId = asUser;
      sessionStorage.setItem(SESSION_KEY, asUser);
    } else {
      sessionUserId = sessionStorage.getItem(SESSION_KEY);
    }
    if (sessionUserId && !L.userById(state, sessionUserId)) sessionUserId = null;
    render();
  }

  init();
})();
