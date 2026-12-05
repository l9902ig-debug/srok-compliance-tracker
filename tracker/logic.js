(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ComplianceLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const ROLES = {
    admin: { key: "admin", label: "Администратор", short: "Админ" },
    manager: { key: "manager", label: "Менеджер", short: "Менеджер" },
    employee: { key: "employee", label: "Сотрудник", short: "Сотрудник" }
  };

  const PERIODS = [
    { key: "day", label: "день", every: "каждый день" },
    { key: "week", label: "неделя", every: "каждую неделю" },
    { key: "month", label: "месяц", every: "каждый месяц" },
    { key: "quarter", label: "квартал", every: "раз в квартал" },
    { key: "year", label: "год", every: "каждый год" }
  ];

  const AREAS = [
    { id: "tax", name: "Налоги и отчётность", color: "#B07A1F" },
    { id: "labor", name: "Охрана труда", color: "#B34A45" },
    { id: "training", name: "Обучение", color: "#3E6B8A" },
    { id: "equipment", name: "Оборудование", color: "#1F6F5C" },
    { id: "docs", name: "Документы", color: "#7A5AA6" },
    { id: "fire", name: "Пожарная безопасность", color: "#C2672E" }
  ];

  const CSV_HISTORY_HEADER = ["Дата", "Задача", "Область", "Сотрудник", "Срок", "Вовремя", "Комментарий"];
  const CSV_TASKS_HEADER = ["Задача", "Область", "Ответственный", "Периодичность", "Следующий срок", "Статус", "Важная"];

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function isoDate(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  function parseISODate(value) {
    const parts = String(value).split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function todayISO() {
    return isoDate(new Date());
  }

  function addDays(value, count) {
    const date = parseISODate(value);
    date.setDate(date.getDate() + count);
    return isoDate(date);
  }

  function daysBetween(from, to) {
    if (!from || !to) return null;
    const a = parseISODate(from);
    const b = parseISODate(to);
    return Math.round((b - a) / 86400000);
  }

  function nowISO() {
    const date = new Date();
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()) +
      "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());
  }

  function makeId(prefix) {
    return String(prefix || "id") + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function plural(count, one, few, many) {
    const abs = Math.abs(count) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return many;
    if (last > 1 && last < 5) return few;
    if (last === 1) return one;
    return many;
  }

  function formatShortDate(value) {
    if (!value) return "";
    const parts = String(value).slice(0, 10).split("-");
    return parts[2] + "." + parts[1] + "." + parts[0];
  }

  function roleByKey(key) {
    return ROLES[key] || ROLES.employee;
  }

  function areaById(id) {
    return AREAS.find(function (area) { return area.id === id; }) || AREAS[0];
  }

  function periodByKey(key) {
    return PERIODS.find(function (period) { return period.key === key; }) || PERIODS[2];
  }

  function periodLabel(period, interval) {
    const count = Math.max(1, Number(interval) || 1);
    const info = periodByKey(period);
    if (count === 1) return info.every;
    if (period === "day") return "каждые " + count + " " + plural(count, "день", "дня", "дней");
    if (period === "week") return "каждые " + count + " " + plural(count, "неделю", "недели", "недель");
    if (period === "month") return "каждые " + count + " " + plural(count, "месяц", "месяца", "месяцев");
    if (period === "quarter") return "каждые " + count + " " + plural(count, "квартал", "квартала", "кварталов");
    return "каждые " + count + " " + plural(count, "год", "года", "лет");
  }

  function addPeriod(value, period, interval) {
    const count = Math.max(1, Number(interval) || 1);
    const date = parseISODate(value);
    if (period === "day") {
      date.setDate(date.getDate() + count);
      return isoDate(date);
    }
    if (period === "week") {
      date.setDate(date.getDate() + count * 7);
      return isoDate(date);
    }
    const months = period === "month" ? count : period === "quarter" ? count * 3 : count * 12;
    const day = date.getDate();
    const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(day, lastDay));
    return isoDate(target);
  }

  function isAdmin(user) {
    return !!user && user.role === "admin";
  }

  function isManager(user) {
    return !!user && user.role === "manager";
  }

  function canManageUsers(user) {
    return isAdmin(user);
  }

  function canManageTasks(user) {
    return isAdmin(user) || isManager(user);
  }

  function visibleTasks(user, state) {
    if (!user || !state) return [];
    if (canManageTasks(user)) return state.tasks.slice();
    return state.tasks.filter(function (task) { return task.ownerId === user.id; });
  }

  function canViewTask(user, task) {
    if (!user || !task) return false;
    if (canManageTasks(user)) return true;
    return task.ownerId === user.id;
  }

  function canCompleteTask(user, task) {
    if (!user || !task || !task.active) return false;
    if (canManageTasks(user)) return true;
    return task.ownerId === user.id;
  }

  function canEditTask(user, task) {
    if (!user || !task) return false;
    return canManageTasks(user);
  }

  function canDeleteTask(user, task) {
    return !!user && !!task && isAdmin(user);
  }

  function taskById(state, id) {
    return (state.tasks || []).find(function (task) { return task.id === id; }) || null;
  }

  function userById(state, id) {
    return (state.users || []).find(function (user) { return user.id === id; }) || null;
  }

  function dueBucket(task, today) {
    if (!task || !task.active) return "paused";
    const diff = daysBetween(today, task.nextDue);
    if (diff === null) return "later";
    if (diff < 0) return "overdue";
    if (diff === 0) return "today";
    if (diff <= 7) return "week";
    return "later";
  }

  function dueText(due, today) {
    if (!due) return "Без срока";
    const diff = daysBetween(today, due);
    if (diff < 0) {
      const late = Math.abs(diff);
      return "Просрочено на " + late + " " + plural(late, "день", "дня", "дней");
    }
    if (diff === 0) return "Сегодня";
    if (diff === 1) return "Завтра";
    if (diff <= 7) return "Через " + diff + " " + plural(diff, "день", "дня", "дней");
    return formatShortDate(due);
  }

  function dueTone(task, today) {
    const bucket = dueBucket(task, today);
    if (bucket === "overdue") return "danger";
    if (bucket === "today") return "warning";
    if (bucket === "week") return "primary";
    if (bucket === "paused") return "muted";
    return "muted";
  }

  function isOverdue(task, today) {
    return dueBucket(task, today) === "overdue";
  }

  function searchTasks(tasks, query) {
    const text = String(query || "").trim().toLowerCase();
    if (!text) return tasks.slice();
    return tasks.filter(function (task) {
      return String(task.title || "").toLowerCase().indexOf(text) !== -1 ||
        String(task.description || "").toLowerCase().indexOf(text) !== -1;
    });
  }

  function filterTasks(tasks, filters, today) {
    const f = filters || {};
    return tasks.filter(function (task) {
      if (f.areaId && task.areaId !== f.areaId) return false;
      if (f.ownerId && task.ownerId !== f.ownerId) return false;
      if (f.status && f.status !== "all") {
        if (f.status === "paused" && task.active) return false;
        if (f.status !== "paused" && dueBucket(task, today) !== f.status) return false;
      }
      if (f.criticalOnly && !task.critical) return false;
      return true;
    });
  }

  function sortTasks(tasks) {
    return tasks.slice().sort(function (a, b) {
      if (!!a.active !== !!b.active) return a.active ? -1 : 1;
      if (a.nextDue !== b.nextDue) return a.nextDue < b.nextDue ? -1 : 1;
      if (!!a.critical !== !!b.critical) return a.critical ? -1 : 1;
      return String(a.title).localeCompare(String(b.title), "ru");
    });
  }

  function completionsWithin(state, days, today) {
    const from = addDays(today, -Math.max(1, days) + 1);
    return (state.completions || []).filter(function (item) {
      const date = String(item.completedAt || "").slice(0, 10);
      return date >= from && date <= today;
    });
  }

  function visibleCompletions(user, state, days, today) {
    if (!user || !state) return [];
    const visibleIds = visibleTasks(user, state).map(function (task) { return task.id; });
    return completionsWithin(state, days || 30, today || todayISO()).filter(function (item) {
      return visibleIds.indexOf(item.taskId) !== -1;
    });
  }

  function taskStats(user, state, today) {
    const day = today || todayISO();
    const tasks = visibleTasks(user, state);
    const active = tasks.filter(function (task) { return task.active; });
    const completions = visibleCompletions(user, state, 30, day);
    const onTime = completions.filter(function (item) { return item.onTime; }).length;
    return {
      total: tasks.length,
      active: active.length,
      overdue: active.filter(function (task) { return dueBucket(task, day) === "overdue"; }).length,
      today: active.filter(function (task) { return dueBucket(task, day) === "today"; }).length,
      week: active.filter(function (task) { return dueBucket(task, day) === "week"; }).length,
      paused: tasks.filter(function (task) { return !task.active; }).length,
      criticalOverdue: active.filter(function (task) { return task.critical && isOverdue(task, day); }).length,
      done30: completions.length,
      onTime30: onTime,
      onTimeRate: completions.length ? Math.round((onTime / completions.length) * 100) : 0
    };
  }

  function areaStats(user, state, today) {
    const day = today || todayISO();
    const tasks = visibleTasks(user, state);
    const completions = visibleCompletions(user, state, 30, day);
    return AREAS.map(function (area) {
      const areaTasks = tasks.filter(function (task) { return task.areaId === area.id; });
      const active = areaTasks.filter(function (task) { return task.active; });
      const areaCompletions = completions.filter(function (item) {
        const task = taskById(state, item.taskId);
        return task && task.areaId === area.id;
      });
      const onTime = areaCompletions.filter(function (item) { return item.onTime; }).length;
      return {
        area: area,
        total: areaTasks.length,
        active: active.length,
        overdue: active.filter(function (task) { return isOverdue(task, day); }).length,
        done30: areaCompletions.length,
        onTimeRate: areaCompletions.length ? Math.round((onTime / areaCompletions.length) * 100) : 0
      };
    }).filter(function (item) { return item.total > 0; });
  }

  function userStats(state, user, today) {
    const day = today || todayISO();
    const assigned = (state.tasks || []).filter(function (task) { return task.ownerId === user.id; });
    const active = assigned.filter(function (task) { return task.active; });
    const completions = (state.completions || []).filter(function (item) {
      return item.by === user.id && String(item.completedAt || "").slice(0, 10) >= addDays(day, -29) &&
        String(item.completedAt || "").slice(0, 10) <= day;
    });
    const onTime = completions.filter(function (item) { return item.onTime; }).length;
    return {
      total: assigned.length,
      active: active.length,
      overdue: active.filter(function (task) { return isOverdue(task, day); }).length,
      done30: completions.length,
      onTimeRate: completions.length ? Math.round((onTime / completions.length) * 100) : 0
    };
  }

  function lastCompletion(state, taskId) {
    const list = (state.completions || []).filter(function (item) { return item.taskId === taskId; });
    return list.sort(function (a, b) { return a.completedAt < b.completedAt ? 1 : -1; })[0] || null;
  }

  function taskCompletions(state, taskId, limit) {
    return (state.completions || []).filter(function (item) { return item.taskId === taskId; })
      .sort(function (a, b) { return a.completedAt < b.completedAt ? 1 : -1; })
      .slice(0, limit || 30);
  }

  function history(user, state, filters) {
    const f = filters || {};
    return visibleCompletions(user, state, 3650, todayISO()).filter(function (item) {
      const task = taskById(state, item.taskId);
      if (!task) return false;
      if (f.taskId && item.taskId !== f.taskId) return false;
      if (f.areaId && task.areaId !== f.areaId) return false;
      if (f.by && item.by !== f.by) return false;
      if (f.lateOnly && item.onTime) return false;
      if (f.from && String(item.completedAt).slice(0, 10) < f.from) return false;
      if (f.to && String(item.completedAt).slice(0, 10) > f.to) return false;
      return true;
    }).sort(function (a, b) { return a.completedAt < b.completedAt ? 1 : -1; });
  }

  function validateTask(input, state) {
    const errors = [];
    if (!input || !String(input.title || "").trim()) errors.push("Нужно название задачи");
    if (String(input.title || "").trim().length > 140) errors.push("Название длиннее 140 знаков");
    if (!input || !areaById(input.areaId) || !AREAS.some(function (area) { return area.id === input.areaId; })) {
      errors.push("Выбери область");
    }
    if (!input || !userById(state, input.ownerId)) errors.push("Выбери ответственного");
    if (!input || !PERIODS.some(function (period) { return period.key === input.period; })) {
      errors.push("Выбери периодичность");
    }
    const interval = Number(input && input.interval);
    if (!interval || interval < 1 || interval > 24) errors.push("Интервал от 1 до 24");
    if (input && input.nextDue && !/^\d{4}-\d{2}-\d{2}$/.test(input.nextDue)) {
      errors.push("Дата в виде 2026-12-31");
    }
    return errors;
  }

  function createTask(input, user, now) {
    const stamp = now || nowISO();
    return {
      id: makeId("t"),
      title: String(input.title || "").trim(),
      description: String(input.description || "").trim(),
      areaId: input.areaId,
      ownerId: input.ownerId,
      period: input.period || "month",
      interval: Math.max(1, Number(input.interval) || 1),
      nextDue: input.nextDue || todayISO(),
      critical: !!input.critical,
      active: input.active !== false,
      createdAt: stamp,
      updatedAt: stamp,
      createdBy: user ? user.id : ""
    };
  }

  function updateTask(task, input, now) {
    const stamp = now || nowISO();
    task.title = String(input.title || "").trim();
    task.description = String(input.description || "").trim();
    task.areaId = input.areaId;
    task.ownerId = input.ownerId;
    task.period = input.period;
    task.interval = Math.max(1, Number(input.interval) || 1);
    task.nextDue = input.nextDue;
    task.critical = !!input.critical;
    task.updatedAt = stamp;
    return task;
  }

  function setTaskActive(state, taskId, active, user) {
    const task = taskById(state, taskId);
    if (!task) throw new Error("Задача не найдена");
    if (!canManageTasks(user)) throw new Error("Недостаточно прав");
    task.active = !!active;
    task.updatedAt = nowISO();
    return task;
  }

  function completeTask(state, taskId, user, input, now) {
    const task = taskById(state, taskId);
    if (!task) throw new Error("Задача не найдена");
    if (!canCompleteTask(user, task)) throw new Error("Недостаточно прав");
    const data = input || {};
    const completedAt = data.completedAt || now || nowISO();
    const completedDate = String(completedAt).slice(0, 10);
    const dueDate = task.nextDue;
    const completion = {
      id: makeId("c"),
      taskId: task.id,
      dueDate: dueDate,
      completedAt: completedAt,
      by: user.id,
      comment: String(data.comment || "").trim(),
      onTime: completedDate <= dueDate
    };
    state.completions = state.completions || [];
    state.completions.push(completion);
    task.nextDue = addPeriod(task.nextDue, task.period, task.interval);
    task.updatedAt = now || nowISO();
    return { task: task, completion: completion };
  }

  function addUser(state, input, actor) {
    if (!canManageUsers(actor)) throw new Error("Недостаточно прав");
    const name = String(input && input.name || "").trim();
    const email = String(input && input.email || "").trim().toLowerCase();
    const role = input && input.role;
    if (!name) throw new Error("Нужно имя");
    if (!email || email.indexOf("@") === -1) throw new Error("Нужна почта");
    if (!ROLES[role]) throw new Error("Неизвестная роль");
    if ((state.users || []).some(function (item) { return String(item.email).toLowerCase() === email; })) {
      throw new Error("Такая почта уже есть");
    }
    const colors = ["#1F5C54", "#3E6B8A", "#B07A1F", "#B34A45", "#7A5AA6", "#C2672E"];
    const user = {
      id: makeId("u"),
      name: name,
      role: role,
      position: String(input.position || "").trim() || "Сотрудник",
      email: email,
      color: colors[(state.users || []).length % colors.length],
      active: true
    };
    state.users.push(user);
    return user;
  }

  function updateUserRole(state, userId, role, actor) {
    if (!canManageUsers(actor)) throw new Error("Недостаточно прав");
    const user = userById(state, userId);
    if (!user) throw new Error("Сотрудник не найден");
    if (!ROLES[role]) throw new Error("Неизвестная роль");
    if (user.role === "admin" && role !== "admin") {
      const admins = state.users.filter(function (item) { return item.role === "admin"; });
      if (admins.length <= 1) throw new Error("Нужен хотя бы один администратор");
    }
    user.role = role;
    return user;
  }

  function removeTask(state, taskId, actor) {
    if (!isAdmin(actor)) throw new Error("Недостаточно прав");
    const task = taskById(state, taskId);
    if (!task) throw new Error("Задача не найдена");
    state.tasks = state.tasks.filter(function (item) { return item.id !== taskId; });
    state.completions = (state.completions || []).filter(function (item) { return item.taskId !== taskId; });
    return task;
  }

  function escapeCell(value) {
    const text = String(value == null ? "" : value);
    if (/[",\r\n;]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
    return text;
  }

  function toHistoryCsv(completions, state) {
    const rows = [CSV_HISTORY_HEADER.map(escapeCell).join(",")];
    (completions || []).forEach(function (item) {
      const task = taskById(state, item.taskId);
      const user = userById(state, item.by);
      rows.push([
        String(item.completedAt || "").slice(0, 10),
        task ? task.title : "",
        task ? areaById(task.areaId).name : "",
        user ? user.name : "",
        item.dueDate,
        item.onTime ? "да" : "нет",
        item.comment || ""
      ].map(escapeCell).join(","));
    });
    return rows.join("\r\n");
  }

  function toTasksCsv(tasks, state) {
    const rows = [CSV_TASKS_HEADER.map(escapeCell).join(",")];
    (tasks || []).forEach(function (task) {
      const user = userById(state, task.ownerId);
      rows.push([
        task.title,
        areaById(task.areaId).name,
        user ? user.name : "",
        periodLabel(task.period, task.interval),
        task.nextDue,
        task.active ? dueText(task.nextDue, todayISO()) : "На паузе",
        task.critical ? "да" : "нет"
      ].map(escapeCell).join(","));
    });
    return rows.join("\r\n");
  }

  function buildDemoData(today) {
    const day = today || todayISO();

    const users = [
      { id: "u-admin", name: "Ольга Смирнова", role: "admin", position: "Владелец", email: "olga@srok.team", color: "#1F5C54", active: true },
      { id: "u-manager", name: "Дмитрий Ковалёв", role: "manager", position: "Офис-менеджер", email: "dmitry@srok.team", color: "#3E6B8A", active: true },
      { id: "u-accountant", name: "Ирина Волкова", role: "employee", position: "Бухгалтер", email: "irina@srok.team", color: "#B07A1F", active: true },
      { id: "u-engineer", name: "Сергей Панов", role: "employee", position: "Инженер", email: "sergey@srok.team", color: "#B34A45", active: true }
    ];

    function task(id, areaId, title, description, ownerId, period, interval, offset, critical, active) {
      return {
        id: id,
        title: title,
        description: description,
        areaId: areaId,
        ownerId: ownerId,
        period: period,
        interval: interval,
        nextDue: addDays(day, offset),
        critical: !!critical,
        active: active !== false,
        createdAt: addDays(day, -120) + "T09:00",
        updatedAt: addDays(day, -4) + "T12:00",
        createdBy: "u-admin"
      };
    }

    const tasks = [
      task("t-nds", "tax", "Сдать декларацию по НДС", "Квартальная декларация в налоговую. Проверить суммы, подписать ЭЦП, сохранить квитанцию.", "u-accountant", "month", 1, -2, true),
      task("t-vznosy", "tax", "Уплатить страховые взносы", "Взносы за сотрудников: проверить начисления, оплатить и приложить платёжку.", "u-accountant", "month", 1, 3, true),
      task("t-stat", "tax", "Сдать отчёт в Росстат", "Форма за квартал. Сверить с бухгалтерией и отправить через оператора.", "u-accountant", "quarter", 1, 12),
      task("t-okved", "tax", "Подтвердить основной вид деятельности", "Подготовить заявление и справку, отправить в фонд до конца месяца.", "u-accountant", "year", 1, 40),
      task("t-instruktazh", "labor", "Провести инструктаж по охране труда", "Вводный и повторный инструктаж, подписи в журнале, проверка знаний.", "u-engineer", "quarter", 1, -6, true),
      task("t-zhurnal", "labor", "Проверить журнал инструктажей", "Все подписи на месте, даты не пропущены, журнал хранится в офисе.", "u-engineer", "month", 1, 1),
      task("t-medosmotr", "labor", "Организовать медосмотр", "Собрать список сотрудников, записать в клинику, получить заключения.", "u-engineer", "year", 1, 25, true),
      task("t-sout", "labor", "Проверить документы по СОУТ", "Сверить карты специальной оценки условий труда и сроки действия.", "u-engineer", "year", 1, 60, false, false),
      task("t-fire-course", "training", "Обучение по пожарной безопасности", "Пройти курс, сохранить удостоверения и внести в реестр обученных.", "u-manager", "year", 1, 8),
      task("t-first-aid", "training", "Обучение первой помощи", "Курс для двух сотрудников, практика и итоговый тест.", "u-manager", "year", 1, 33),
      task("t-reglament", "training", "Проверить знание регламента", "Короткий тест по регламенту обращений, разобрать ошибки с командой.", "u-manager", "quarter", 1, 0),
      task("t-extinguishers", "equipment", "Проверить огнетушители", "Осмотреть корпуса, манометры и пломбы, записать результат в журнал.", "u-manager", "month", 1, 5, true),
      task("t-conditioners", "equipment", "Обслужить кондиционеры", "Почистить фильтры, проверить дренаж и хладагент у подрядчика.", "u-manager", "quarter", 1, 18),
      task("t-meters", "equipment", "Поверить счётчики", "Заказать поверку воды и электричества, получить свидетельства.", "u-manager", "year", 1, 70),
      task("t-license", "docs", "Продлить лицензию", "Собрать документы, оплатить пошлину, получить новую лицензию.", "u-admin", "year", 1, 90, true),
      task("t-pdn", "docs", "Обновить политику персональных данных", "Проверить формы согласий и раздел на сайте, утвердить новую редакцию.", "u-admin", "year", 1, 14),
      task("t-contracts", "docs", "Проверить сроки договоров", "Пройти по реестру, отметить договоры, которые заканчиваются в этом месяце.", "u-manager", "month", 1, 2),
      task("t-exits", "fire", "Проверить эвакуационные выходы", "Выходы свободны, двери открываются, указатели горят.", "u-engineer", "week", 1, 1, true),
      task("t-alarm", "fire", "Тест пожарной сигнализации", "Проверить датчики и сирену, записать результат в журнал.", "u-engineer", "month", 1, 7, true),
      task("t-drill", "fire", "Учебная тревога", "Провести тренировку эвакуации, засечь время и разобрать результат.", "u-engineer", "quarter", 1, 21),
      task("t-fire-docs", "fire", "Проверить план эвакуации", "Сверить схемы с планировкой, заменить повреждённые таблички.", "u-engineer", "year", 1, 45)
    ];

    let completionIndex = 0;
    function completion(taskId, dueOffset, doneOffset, by, comment) {
      completionIndex++;
      const dueDate = addDays(day, dueOffset);
      const completedDate = addDays(day, doneOffset);
      return {
        id: "c-demo-" + completionIndex,
        taskId: taskId,
        dueDate: dueDate,
        completedAt: completedDate + "T10:30",
        by: by,
        comment: comment,
        onTime: completedDate <= dueDate
      };
    }

    const completions = [
      completion("t-nds", -32, -29, "u-accountant", "Декларация за октябрь, квитанция в папке."),
      completion("t-vznosy", -27, -27, "u-accountant", "Взносы за ноябрь оплачены."),
      completion("t-zhurnal", -29, -28, "u-engineer", "Журнал заполнен, замечаний нет."),
      completion("t-contracts", -28, -28, "u-manager", "Проверил 12 договоров, два продлили."),
      completion("t-extinguishers", -25, -25, "u-manager", "Все огнетушители в норме."),
      completion("t-alarm", -23, -23, "u-engineer", "Сигнализация сработала, ложных срабатываний нет."),
      completion("t-exits", -6, -6, "u-engineer", "Выходы свободны."),
      completion("t-exits", -13, -13, "u-engineer", "Проверка по графику."),
      completion("t-exits", -20, -19, "u-engineer", "Один выход был заставлен коробками, убрали."),
      completion("t-exits", -27, -27, "u-engineer", "Норма.")
    ];

    return { version: 1, users: users, tasks: tasks, completions: completions };
  }

  return {
    ROLES: ROLES,
    PERIODS: PERIODS,
    AREAS: AREAS,
    CSV_HISTORY_HEADER: CSV_HISTORY_HEADER,
    CSV_TASKS_HEADER: CSV_TASKS_HEADER,
    isoDate: isoDate,
    parseISODate: parseISODate,
    todayISO: todayISO,
    addDays: addDays,
    daysBetween: daysBetween,
    nowISO: nowISO,
    makeId: makeId,
    plural: plural,
    formatShortDate: formatShortDate,
    roleByKey: roleByKey,
    areaById: areaById,
    periodByKey: periodByKey,
    periodLabel: periodLabel,
    addPeriod: addPeriod,
    isAdmin: isAdmin,
    isManager: isManager,
    canManageUsers: canManageUsers,
    canManageTasks: canManageTasks,
    visibleTasks: visibleTasks,
    canViewTask: canViewTask,
    canCompleteTask: canCompleteTask,
    canEditTask: canEditTask,
    canDeleteTask: canDeleteTask,
    taskById: taskById,
    userById: userById,
    dueBucket: dueBucket,
    dueText: dueText,
    dueTone: dueTone,
    isOverdue: isOverdue,
    searchTasks: searchTasks,
    filterTasks: filterTasks,
    sortTasks: sortTasks,
    completionsWithin: completionsWithin,
    visibleCompletions: visibleCompletions,
    taskStats: taskStats,
    areaStats: areaStats,
    userStats: userStats,
    lastCompletion: lastCompletion,
    taskCompletions: taskCompletions,
    history: history,
    validateTask: validateTask,
    createTask: createTask,
    updateTask: updateTask,
    setTaskActive: setTaskActive,
    completeTask: completeTask,
    addUser: addUser,
    updateUserRole: updateUserRole,
    removeTask: removeTask,
    toHistoryCsv: toHistoryCsv,
    toTasksCsv: toTasksCsv,
    escapeCell: escapeCell,
    buildDemoData: buildDemoData
  };
});
