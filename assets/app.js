/* =========================================================
   Pulso — lógica de la app
   ========================================================= */
(function () {
  'use strict';

  const PLAN = window.PLAN;
  const app = document.getElementById('app');
  const overlayRoot = document.getElementById('overlay-root');
  const toastEl = document.getElementById('toast');
  const timerPill = document.getElementById('timer-pill');
  const KEY = 'pulso.v1';

  /* ---------------- utilidades ---------------- */

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const pad = (n) => String(n).padStart(2, '0');
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parseISO = (s) => {
    const p = String(s).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  };
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n);
    return x;
  };
  const startOfWeek = (d) => {
    const x = startOfDay(d);
    const shift = (x.getDay() + 6) % 7; // lunes = 0
    x.setDate(x.getDate() - shift);
    return x;
  };
  const diffDays = (a, b) => Math.round((startOfDay(a) - startOfDay(b)) / 86400000);
  const isSameDay = (a, b) => iso(a) === iso(b);

  const DOW_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const DOW_SHORT = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const DOW_TINY = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  const fmtLong = (d) => DOW_LONG[d.getDay()] + ' ' + d.getDate() + ' de ' + MONTHS[d.getMonth()];
  const fmtShort = (d) => d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3);
  const fmtNum = (n) => Number(n).toLocaleString('es-CL', { maximumFractionDigits: 1 });

  /* ---------------- estado ---------------- */

  function defaultStart() {
    const now = startOfDay(new Date());
    if (now.getDay() === 0) return iso(addDays(now, 1)); // domingo: empieza mañana lunes
    return iso(startOfWeek(now));
  }

  function freshStore() {
    return {
      version: 1,
      settings: {
        name: '',
        startDate: defaultStart(),
        reminderTime: '18:30',
        sound: true,
        vibrate: true,
        notifications: false,
        onboarded: false,
        waterGoal: 2000
      },
      logs: {},
      measures: [],
      journal: [],
      wellness: { water: {}, breathing: {}, breaks: {}, moods: {} },
      planArchive: [],
      customPlan: null,
      flags: { introDismissed: false, lastNotified: '', nudgeDismissed: false, lastWellnessNudge: '' }
    };
  }

  let store;
  try {
    store = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch (e) {
    store = null;
  }
  if (!store || typeof store !== 'object') {
    store = freshStore();
  } else {
    const base = freshStore();
    store.settings = Object.assign(base.settings, store.settings || {});
    store.flags = Object.assign(base.flags, store.flags || {});
    store.logs = store.logs || {};
    store.measures = Array.isArray(store.measures) ? store.measures : [];
    store.journal = Array.isArray(store.journal) ? store.journal : [];
    store.planArchive = Array.isArray(store.planArchive) ? store.planArchive : [];
    store.customPlan = store.customPlan || null;
    if (typeof store.settings.onboarded !== 'boolean') store.settings.onboarded = false;
    store.wellness = store.wellness || {};
    store.wellness.water = store.wellness.water || {};
    store.wellness.breathing = store.wellness.breathing || {};
    store.wellness.breaks = store.wellness.breaks || {};
    store.wellness.moods = store.wellness.moods || {};
  }

  let saveFailed = false;
  function saveStore() {
    try {
      localStorage.setItem(KEY, JSON.stringify(store));
      saveFailed = false;
    } catch (e) {
      if (!saveFailed) {
        saveFailed = true;
        toast('No se pudo guardar. Revisa el espacio del navegador.');
      }
    }
  }

  let toastTimer = null;
  function toast(msg) {
    toastEl.innerHTML = '<span class="toast-momo" aria-hidden="true">' + momoSvg('happy', 'momo-tiny') + '</span><span class="toast-msg">' + esc(msg) + '</span>';
    toastEl.classList.remove('show');
    void toastEl.offsetWidth;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  function celebrate() {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const wrap = document.createElement('div');
      wrap.className = 'confetti';
      const bits = ['💜', '💗', '♡', '✦', '✧', '💫'];
      const colors = ['#F49AC1', '#8B7CF6', '#BDEBD5', '#FFC94D', '#8ED8F8'];
      for (let i = 0; i < 22; i++) {
        const s = document.createElement('span');
        s.textContent = bits[i % bits.length];
        s.style.left = (4 + Math.random() * 92) + '%';
        s.style.animationDelay = (Math.random() * 0.25) + 's';
        s.style.fontSize = (10 + Math.random() * 12) + 'px';
        s.style.color = colors[i % colors.length];
        wrap.appendChild(s);
      }
      document.body.appendChild(wrap);
      setTimeout(() => wrap.remove(), 2000);
    } catch (e) {}
  }

  /* ---------------- plan y fechas ---------------- */

  function activePlan() {
    return (store.customPlan && store.customPlan.sessions) ? store.customPlan : PLAN;
  }

  function sessionById(id) {
    const current = activePlan();
    if (current.sessions && current.sessions[id]) return current.sessions[id];
    if (PLAN.sessions[id]) return PLAN.sessions[id];
    const archive = store.planArchive || [];
    for (let i = 0; i < archive.length; i++) {
      if (archive[i].sessions && archive[i].sessions[id]) return archive[i].sessions[id];
    }
    return null;
  }

  const sessionFor = (date) => {
    const plan = activePlan();
    const dow = date.getDay();
    const row = (plan.schedule || []).find((x) => x.dow === dow);
    const id = row ? row.sessionId : 'descanso';
    return (plan.sessions && plan.sessions[id]) || PLAN.sessions.descanso;
  };

  function calendarEventCount(plan) {
    return (plan.schedule || []).filter((r) => {
      const s = plan.sessions && plan.sessions[r.sessionId];
      return s && s.kind !== 'rest';
    }).length;
  }

  function weekFor(date) {
    const diff = diffDays(date, parseISO(store.settings.startDate));
    if (diff < 0) return 0;
    return Math.floor(diff / 7) + 1;
  }

  function stageLabel(week) {
    if (week <= 0) return 'Previa';
    if (week > activePlan().weeks) return 'Etapa 2';
    return 'Semana ' + week;
  }

  function targetSets(ex, week) {
    if (week <= 2) return Math.min(2, ex.sets);
    return ex.sets;
  }

  const logKey = (date, sid) => date + '__' + sid;

  function logFor(date, sid, create) {
    const key = logKey(date, sid);
    if (!store.logs[key] && create) {
      store.logs[key] = {
        date: date,
        sessionId: sid,
        exercises: {},
        energyBefore: null,
        energyAfter: null,
        notes: '',
        completed: false,
        startedAt: new Date().toISOString()
      };
    }
    return store.logs[key] || null;
  }

  function ensureExercises(log, session, week) {
    let changed = false;
    session.exercises.forEach((ex) => {
      const n = targetSets(ex, week);
      if (!log.exercises[ex.id]) {
        log.exercises[ex.id] = { sets: [], rpe: null, note: '', skipped: false };
        changed = true;
      }
      const exLog = log.exercises[ex.id];
      if (!Array.isArray(exLog.sets)) {
        exLog.sets = [];
        changed = true;
      }
      while (exLog.sets.length < n) {
        exLog.sets.push({ reps: '', load: '', done: false });
        changed = true;
      }
    });
    if (changed) saveStore();
    return log;
  }

  function doneSets(log, session) {
    if (!log || !log.exercises) return 0;
    let n = 0;
    session.exercises.forEach((ex) => {
      const exLog = log.exercises[ex.id];
      if (!exLog || exLog.skipped) return;
      (exLog.sets || []).forEach((s) => { if (s.done) n++; });
    });
    return n;
  }

  function plannedSets(session, week) {
    return session.exercises.reduce((n, ex) => n + targetSets(ex, week), 0);
  }

  function activePlannedSets(session, week, log) {
    return session.exercises.reduce((n, ex) => {
      const e = log && log.exercises && log.exercises[ex.id];
      if (e && e.skipped) return n;
      return n + targetSets(ex, week);
    }, 0);
  }

  function hasAnyDone(log) {
    if (!log || !log.exercises) return false;
    return Object.keys(log.exercises).some((k) => {
      const e = log.exercises[k];
      return !e.skipped && (e.sets || []).some((s) => s.done);
    });
  }

  function dayStatus(date) {
    const session = sessionFor(date);
    const log = logFor(iso(date), session.id, false);
    const today = startOfDay(new Date());
    if (log && log.completed) return 'done';
    if (log && hasAnyDone(log)) return 'partial';
    if (session.kind === 'rest') return 'rest';
    if (isSameDay(date, today)) return 'today';
    if (date > today) return 'future';
    return 'missed';
  }

  function nextTraining(from) {
    let d = addDays(from, 1);
    for (let i = 0; i < 10; i++) {
      const s = sessionFor(d);
      if (s.kind !== 'rest') return { date: d, session: s };
      d = addDays(d, 1);
    }
    return null;
  }

  function previousSessionInfo(today) {
    const yesterday = addDays(today, -1);
    if (weekFor(yesterday) < 1) return null;
    const ys = sessionFor(yesterday);
    if (ys.kind !== 'rest') return { date: yesterday, session: ys, yesterday: true };

    // Si ayer fue descanso, mostramos la última sesión de fuerza.
    for (let i = 2; i <= 7; i++) {
      const d = addDays(today, -i);
      if (weekFor(d) < 1) break;
      const s = sessionFor(d);
      if (s.kind === 'strength') return { date: d, session: s, yesterday: false };
    }
    return null;
  }

  function completedLogs() {
    return Object.values(store.logs)
      .filter((l) => l && l.completed)
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }

  function currentWeekStats() {
    const ws = startOfWeek(new Date());
    let goal = 0;
    let done = 0;
    let series = 0;
    for (let i = 0; i < 7; i++) {
      const d = addDays(ws, i);
      const s = sessionFor(d);
      const log = logFor(iso(d), s.id, false);
      if (s.kind === 'strength') {
        goal++;
        if (log && log.completed) done++;
      }
      series += doneSets(log, s);
    }
    return { goal: goal || 3, done: done, series: series };
  }

  function streak() {
    let n = 0;
    let d = startOfDay(new Date());
    const today = d;
    for (let i = 0; i < 90; i++) {
      const s = sessionFor(d);
      if (s.kind === 'strength') {
        const log = logFor(iso(d), s.id, false);
        if (log && log.completed) {
          n++;
        } else if (!isSameDay(d, today)) {
          break;
        }
      }
      d = addDays(d, -1);
    }
    return n;
  }

  function findExercise(exId) {
    const plans = [activePlan()].concat(store.planArchive || [], [PLAN]);
    for (let p = 0; p < plans.length; p++) {
      const plan = plans[p];
      if (!plan || !plan.sessions) continue;
      const ids = Object.keys(plan.sessions);
      for (let i = 0; i < ids.length; i++) {
        const s = plan.sessions[ids[i]];
        const ex = (s.exercises || []).find((x) => x.id === exId);
        if (ex) return { ex: ex, session: s };
      }
    }
    return null;
  }

  function lastLoad(exId) {
    const logs = Object.values(store.logs).sort((a, b) => (a.date < b.date ? 1 : -1));
    for (const log of logs) {
      const e = log.exercises && log.exercises[exId];
      if (!e) continue;
      const sets = (e.sets || []).filter((s) => s.load !== '' && s.load != null);
      if (sets.length) return sets[sets.length - 1].load;
    }
    return '';
  }

  function defaultReps(ex) {
    const m = String(ex.reps).match(/\d+/);
    return m ? m[0] : '';
  }

  /* ---------------- iconos ---------------- */

  const I = {
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.2.6.75 1 1.55 1H21a2 2 0 1 1 0 4h-.09c-.8 0-1.35.4-1.51 1z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    ruler: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.8 14.6 14.6 3.8a1.5 1.5 0 0 1 2.1 0l3.5 3.5a1.5 1.5 0 0 1 0 2.1L9.4 20.2a1.5 1.5 0 0 1-2.1 0l-3.5-3.5a1.5 1.5 0 0 1 0-2.1Z"/><path d="m7.5 10.9 1.8 1.8M10.5 7.9l1.8 1.8M13.5 4.9l1.8 1.8"/></svg>',
    note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M5 4.5v12M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    dumbbell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 8.5v7M4 10v4M17.5 8.5v7M20 10v4M6.5 12h11"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg>',
    timer: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.8M9.5 2.5h5M12 2.5v3"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 19.5h15"/></svg>',
    upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.5v-11M7.5 8.5 12 4l4.5 4.5"/><path d="M4.5 19.5h15"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6"/><path d="M10 19a2.2 2.2 0 0 0 4 0"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 5 6v5.5c0 4.2 3 7.2 7 9 4-1.8 7-4.8 7-9V6z"/><path d="m9.5 12 1.8 1.8 3.4-3.6"/></svg>',
    food: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5v8M4.5 3.5v4a2.5 2.5 0 0 0 5 0v-4M7 11.5v9M16.5 3.5c-1.5 1-2.5 3-2.5 5.5 0 2 1 3 2.5 3v8.5"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M5 4.5v12M8.5 8.5h7M8.5 12h7"/></svg>',
    chart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5h16"/><path d="M5 16l4.2-4.6 3.3 2.6L20 6"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/></svg>',
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s5.2 4.3 5.2 9.1a5.2 5.2 0 0 1-10.4 0c0-2.1 1-3.6 2-4.6.4 1.5 1.2 2.3 2.1 2.5C11 8.1 11.4 5.5 12 3Z"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.4-7.5-9.6A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7.5 2.9c0 5.2-7.5 9.6-7.5 9.6Z"/></svg>',
    drop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5s6.5 7.2 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10.7 12 3.5 12 3.5Z"/></svg>'
  };

  /* ---------------- Momo, la mascota ---------------- */

  const MOMO_INNER =
    '<g><path d="M140 172 C196 176 216 142 214 104 C212 86 196 80 190 94 C180 118 184 140 158 152Z" fill="#B8B1D4"/><path d="M208 100 q-4 -18 10 -22 q10 14 0 28Z" fill="#FFF6E9"/><path d="M188 112 q12 10 16 26 M200 102 q8 10 8 28" fill="none" stroke="#FFF6E9" stroke-width="4" stroke-linecap="round" opacity=".35"/></g>' +
    '<ellipse cx="108" cy="161" rx="60" ry="45" fill="#C9C3E6"/>' +
    '<ellipse cx="108" cy="165" rx="35" ry="32" fill="#FFF6E9"/>' +
    '<ellipse cx="72" cy="184" rx="19" ry="12" fill="#B7AFD8"/><ellipse cx="144" cy="184" rx="19" ry="12" fill="#B7AFD8"/>' +
    '<circle cx="56" cy="54" r="30" fill="#C9C3E6"/><circle cx="164" cy="54" r="30" fill="#C9C3E6"/>' +
    '<circle cx="56" cy="54" r="16" fill="#F6B3C8"/><circle cx="164" cy="54" r="16" fill="#F6B3C8"/>' +
    '<ellipse cx="110" cy="108" rx="73" ry="64" fill="#C9C3E6"/>' +
    '<circle cx="45" cy="125" r="12" fill="#C9C3E6"/><circle cx="175" cy="125" r="12" fill="#C9C3E6"/>' +
    '<circle cx="100" cy="45" r="8" fill="#C9C3E6"/><circle cx="112" cy="41" r="10" fill="#C9C3E6"/><circle cx="124" cy="46" r="7" fill="#C9C3E6"/>' +
    '<g stroke="#8D84A6" stroke-width="2" stroke-linecap="round" opacity=".7"><path d="M54 124 L26 117 M54 132 L25 132"/><path d="M166 124 L194 117 M166 132 L195 132"/></g>' +
    '<g class="eyes-open"><ellipse cx="86" cy="106" rx="10" ry="13" fill="#3F3550"/><ellipse cx="134" cy="106" rx="10" ry="13" fill="#3F3550"/><circle cx="83" cy="101" r="3.8" fill="#FFF"/><circle cx="131" cy="101" r="3.8" fill="#FFF"/><circle cx="89" cy="111" r="1.6" fill="#FFF" opacity=".8"/><circle cx="137" cy="111" r="1.6" fill="#FFF" opacity=".8"/></g>' +
    '<g class="eyes-closed" fill="none" stroke="#4B3F5E" stroke-width="4.5" stroke-linecap="round"><path d="M76 108 Q86 117 96 108"/><path d="M124 108 Q134 117 144 108"/></g>' +
    '<ellipse cx="110" cy="136" rx="29" ry="21" fill="#FFF6E9"/>' +
    '<path d="M104 128 Q110 133 116 128 Q113 138 110 139 Q107 138 104 128Z" fill="#EE7FA5"/>' +
    '<path class="mouth-smile" d="M110 139 Q105 147 99 143 M110 139 Q115 147 121 143" fill="none" stroke="#5F587A" stroke-width="3" stroke-linecap="round"/>' +
    '<path class="mouth-open" d="M102 141 Q110 155 118 141Z" fill="#5F587A"/>' +
    '<ellipse cx="60" cy="130" rx="10" ry="6" fill="#F6B3C8" opacity=".85"/><ellipse cx="160" cy="130" rx="10" ry="6" fill="#F6B3C8" opacity=".85"/>' +
    '<g class="mood-zzz" fill="#8B7CF6" font-family="Fredoka, sans-serif"><text x="166" y="58" font-size="19" font-weight="600">z</text><text x="180" y="42" font-size="13" font-weight="600">z</text></g>' +
    '<g class="mood-heart" fill="#F49AC1"><path d="M168 66c-5-6-14-1-10 6l10 10 10-10c4-7-5-12-10-6Z"/></g>' +
    '<g class="mood-sparkles" fill="#FFC94D"><path d="M166 58l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/><path d="M185 84l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></g>' +
    '<g class="mood-drop" fill="#8ED8F8"><path d="M170 62c-7 10-11 16-11 21a11 11 0 0 0 22 0c0-5-4-11-11-21Z"/></g>';

  function momoSvg(mood, cls) {
    return '<svg class="momo ' + (cls || '') + '" data-mood="' + (mood || 'happy') + '" viewBox="0 0 220 220" aria-hidden="true" focusable="false">' + MOMO_INNER + '</svg>';
  }

  /* ---------------- bienestar ---------------- */

  const WELL_MOODS = [
    { e: '😔', label: 'Bajón' },
    { e: '😐', label: 'Regular' },
    { e: '🙂', label: 'Bien' },
    { e: '😌', label: 'En calma' },
    { e: '🌟', label: 'Genial' }
  ];

  function wellnessData() {
    if (!store.wellness) store.wellness = {};
    const w = store.wellness;
    if (!w.water) w.water = {};
    if (!w.breathing) w.breathing = {};
    if (!w.breaks) w.breaks = {};
    if (!w.moods) w.moods = {};
    return w;
  }

  function waterGoal() {
    const g = Number(store.settings.waterGoal) || 2000;
    return Math.min(4000, Math.max(1000, g));
  }

  function waterToday() {
    return Number(wellnessData().water[iso(new Date())]) || 0;
  }

  function addWater(ml) {
    const w = wellnessData();
    const key = iso(new Date());
    w.water[key] = Math.max(0, (Number(w.water[key]) || 0) + Number(ml || 0));
    saveStore();
  }

  function moodToday() {
    return wellnessData().moods[iso(new Date())] || '';
  }

  function setMood(emoji) {
    wellnessData().moods[iso(new Date())] = emoji;
    saveStore();
  }

  function recentDays(n) {
    const out = [];
    const today = startOfDay(new Date());
    for (let i = n - 1; i >= 0; i--) out.push(addDays(today, -i));
    return out;
  }

  function weekWater() {
    const goal = waterGoal();
    return recentDays(7).map((d) => {
      const ml = Number(wellnessData().water[iso(d)]) || 0;
      return { date: d, ml: ml, on: ml >= goal, part: ml > 0 && ml < goal };
    });
  }

  function calmMinutesWeek() {
    const keys = recentDays(7).map(iso);
    return keys.reduce((n, k) => n + (Number(wellnessData().breathing[k]) || 0), 0);
  }

  function breakCountWeek() {
    const keys = recentDays(7).map(iso);
    return keys.reduce((n, k) => n + (Number(wellnessData().breaks[k]) || 0), 0);
  }

  function todaySessionLog() {
    const s = sessionFor(new Date());
    return logFor(iso(new Date()), s.id, false);
  }

  function momoMessage() {
    const water = waterToday();
    const goal = waterGoal();
    const mood = moodToday();
    const log = todaySessionLog();
    const h = new Date().getHours();
    if (water >= goal) return '¡Meta de agua! Momo está brillando hoy.';
    if (mood === '😔') return 'Está bien no estar al 100. Un respiro y seguimos juntas.';
    if (mood === '😐') return 'Día regular, y aun así estás aquí. Eso cuenta.';
    if (mood === '🙂') return 'Qué bueno que estés bien. Sigue a tu ritmo.';
    if (mood === '😌' || mood === '🌟') return 'Me alegra que estés así. Cuídate mucho.';
    if (log && log.completed) return '¡Entrenaste! Momo está muy orgulloso de ti.';
    if (h >= 15 && water < goal * 0.4) return 'Un vasito de agua, ¿te animas?';
    return 'Respira, hidrátate y vamos paso a paso.';
  }

  function momoMood() {
    const water = waterToday();
    const goal = waterGoal();
    const s = sessionFor(new Date());
    const log = todaySessionLog();
    if (water >= goal) return 'hydrated';
    if (s.kind === 'rest' && !(log && log.completed)) return 'sleepy';
    if (log && log.completed) return 'cheer';
    const mood = moodToday();
    if (mood === '😔' || mood === '😐') return 'zen';
    return 'happy';
  }

  function wellnessHomeCard() {
    const water = waterToday();
    const goal = waterGoal();
    const pct = clamp(Math.round((water / goal) * 100), 0, 100);
    return '<section class="momo-home-card">' +
      '<div class="momo-home-top"><div class="momo-bubble"><strong>Momo dice</strong><span>' + esc(momoMessage()) + '</span></div>' + momoSvg(momoMood(), 'momo-home') + '</div>' +
      '<div class="water-mini"><div class="water-mini-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="water-mini-meta"><span>' + fmtNum(water) + ' / ' + fmtNum(goal) + ' ml</span>' +
      '<button type="button" data-action="water-add" data-ml="250">+ 250 ml</button>' +
      '<a href="#/bienestar">Bienestar ' + I.arrow + '</a></div>' +
      '</section>';
  }

  /* ---------------- cabecera y partes comunes ---------------- */

  function topbar() {
    const weeks = activePlan().weeks;
    const week = weekFor(new Date());
    const pill = week > 0
      ? '<span class="week-pill"><strong>' + (week > weeks ? 'Etapa 2' : 'Semana ' + week) + '</strong>' + (week <= weeks ? '<span>/' + weeks + '</span>' : '') + '</span>'
      : '<span class="week-pill"><strong>Previa</strong></span>';
    return '<header class="topbar">' +
      '<a class="brand" href="#/hoy"><span class="brand-mark"></span>Pulso</a>' +
      '<div class="topbar-tools">' + pill +
      '<a class="icon-btn" href="#/ajustes" aria-label="Ajustes">' + I.gear + '</a>' +
      '</div></header>';
  }

  function weekStrip() {
    const today = startOfDay(new Date());
    const ws = startOfWeek(today);
    let html = '<div class="weekstrip" role="list" aria-label="Semana actual">';
    for (let i = 0; i < 7; i++) {
      const d = addDays(ws, i);
      const s = sessionFor(d);
      const st = dayStatus(d);
      const isToday = isSameDay(d, today);
      const cls = 'day is-' + st + (isToday ? ' is-today' : '');
      const inner = '<span class="day-letter">' + DOW_SHORT[i] + '</span>' +
        '<span class="day-num">' + d.getDate() + '</span>' +
        '<span class="day-dot"></span>';
      const label = fmtLong(d) + ': ' + s.name + (st === 'done' ? ', completada' : '');
      if (s.kind === 'rest') {
        html += '<div class="' + cls + '" role="listitem" aria-label="' + esc(label) + '">' + inner + '</div>';
      } else {
        html += '<a class="' + cls + '" role="listitem" href="#/sesion/' + s.id + '/' + iso(d) + '" aria-label="' + esc(label) + '">' + inner + '</a>';
      }
    }
    return html + '</div>';
  }

  function topbarInner(label) {
    return '<div class="session-top">' +
      '<button class="back-btn" data-action="back" type="button" aria-label="Volver">' + I.arrow.replace('<svg', '<svg style="transform:rotate(180deg)"') + 'Volver</button>' +
      '<span class="eyebrow">' + esc(label || stageLabel(weekFor(new Date()))) + '</span>' +
      '</div>';
  }

  /* ---------------- inicio ---------------- */

  function renderHome() {
    document.body.classList.remove('in-session');
    app.classList.remove('is-session');
    const today = startOfDay(new Date());
    const week = weekFor(today);
    const s = sessionFor(today);
    const dateISO = iso(today);
    const log = logFor(dateISO, s.id, false);
    const completed = !!(log && log.completed);
    const wsTotal = currentWeekStats();
    const streaked = streak();
    const total = completedLogs().length;
    const pct = clamp(Math.round((wsTotal.done / wsTotal.goal) * 100), 0, 100);
    const rest = s.kind === 'rest';

    const circ = 2 * Math.PI * 36;
    const offset = circ * (1 - pct / 100);

    const userGreet = store.settings.name ? '¡Hola, ' + esc(store.settings.name) + '! · ' : '';
    let mainCard;
    if (rest) {
      const nxt = nextTraining(today);
      const nxtLink = nxt
        ? '<div class="next-line"><span>Sigue <strong>' + DOW_LONG[nxt.date.getDay()] + ' ' + nxt.date.getDate() + '</strong> · ' + esc(nxt.session.name) + '</span>' +
          '<a href="#/sesion/' + nxt.session.id + '/' + iso(nxt.date) + '">Ver sesión ' + I.arrow + '</a></div>'
        : '';
      mainCard = '<section class="main-card is-rest">' +
        '<span class="main-momo" aria-hidden="true">' + momoSvg('sleepy', 'momo-main momo-greet') + '</span>' +
        '<div class="card-kicker">' + userGreet + 'Hoy · ' + esc(fmtLong(today)) + '</div>' +
        '<h1 class="hero-title">Descanso</h1>' +
        '<p class="card-sub">La recuperación también es parte del progreso. No hay nada que compensar.</p>' +
        (nxtLink ? '<div class="card-divider"></div>' + nxtLink : '') +
        '</section>';
    } else {
      const isOptional = s.kind === 'optional';
      const actionLabel = completed ? 'Ver resumen' : (hasAnyDone(log) ? 'Continuar sesión' : 'Empezar sesión');
      const statusChip = completed
        ? '<span class="chip">' + I.check + 'Completada</span>'
        : (week <= 2 ? '<span class="chip">2 series esta etapa</span>' : '');
      mainCard = '<section class="main-card' + (isOptional ? ' is-optional' : '') + '">' +
        '<span class="main-momo" aria-hidden="true">' + momoSvg(completed ? 'cheer' : 'happy', 'momo-main momo-greet') + '</span>' +
        '<div class="card-kicker"><span class="live-dot"></span>' + userGreet + (completed ? 'Sesión completada' : 'Hoy · ' + esc(fmtLong(today))) + '</div>' +
        '<h1 class="hero-title">' + esc(s.name) + '</h1>' +
        '<p class="card-sub">' + esc(s.subtitle) + '</p>' +
        '<div class="card-meta">' +
        (s.exercises.length ? '<span class="chip">' + I.dumbbell + s.exercises.length + ' ejercicios</span>' : '') +
        (s.duration !== '—' ? '<span class="chip">' + I.clock + esc(s.duration) + '</span>' : '') +
        (isOptional ? '<span class="chip">Opcional</span>' : '') +
        statusChip +
        '</div>' +
        '<div class="card-actions">' +
        '<a class="btn btn-primary" href="#/sesion/' + s.id + '/' + dateISO + '">' + (completed ? I.check : I.play) + actionLabel + '</a>' +
        '<a class="btn btn-quiet" href="#/plan">Plan</a>' +
        '</div>' +
        '</section>';
    }

    let nudge = '';
    if (!store.settings.notifications && !store.flags.nudgeDismissed) {
      nudge = '<div class="banner"><span class="banner-emoji">🔔</span><div><strong>Momo quiere avisarte</strong>Agrega la rutina a tu calendario y el celular te avisa solito.</div>' +
        '<button data-action="open-reminders" type="button">Ver</button></div>';
    }

    let intro = '';
    if (!total && !store.flags.introDismissed && !store.settings.onboarded) {
      const startD = parseISO(store.settings.startDate);
      const ready = startD > today;
      const startsToday = isSameDay(startD, today);
      intro = '<div class="intro-card">' +
        '<div class="intro-steps"><span></span><span></span><span></span></div>' +
        '<h3>' + (ready ? 'Empieza el ' + DOW_LONG[startD.getDay()] + ' ' + startD.getDate() : startsToday ? 'Empieza hoy' : 'Tu plan de 8 semanas') + '</h3>' +
        '<p>8 semanas, 3 sesiones de fuerza y cardio suave. Sin prisa: la constancia gana.</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">' +
        '<a class="btn btn-berry btn-sm" href="#/plan">Ver el plan</a>' +
        '<button class="btn btn-line btn-sm" data-action="dismiss-intro" type="button">Entendido</button>' +
        '</div></div>';
    }

    const last = completedLogs()[0];
    const lastRow = last && !isSameDay(parseISO(last.date), today)
      ? '<div class="section"><div class="section-head"><h2 class="section-title">Tu última sesión</h2><a class="link-arrow" href="#/progreso/carga">Historial ' + I.arrow + '</a></div>' +
        logRow(last) + '</div>'
      : '';

    app.innerHTML = topbar() +
      '<p class="date-line">' + esc(fmtLong(today)) + '</p>' +
      weekStrip() +
      mainCard +
      previousSessionRow(today) +
      wellnessHomeCard() +
      nudge +
      '<section class="card week-card">' +
      '<div class="ring"><svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true">' +
      '<circle class="ring-track" cx="42" cy="42" r="36" fill="none" stroke-width="7"/>' +
      '<circle class="ring-fill" cx="42" cy="42" r="36" fill="none" stroke-width="7" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"/>' +
      '</svg><div class="ring-center"><strong>' + wsTotal.done + '</strong><span>de ' + wsTotal.goal + '</span></div></div>' +
      '<div class="week-stats">' +
      '<div class="stat"><strong>' + wsTotal.series + '</strong><span>series<br>esta semana</span></div>' +
      '<div class="stat"><strong>' + streaked + '</strong><span>racha de<br>fuerza</span></div>' +
      '<div class="stat"><strong>' + total + '</strong><span>sesiones<br>en total</span></div>' +
      '</div></section>' +
      '<div class="section"><div class="section-head"><h2 class="section-title">Atajos</h2></div>' +
      '<div class="quick-grid">' +
      '<button class="quick" data-action="timer-quick" type="button"><span class="quick-icon">' + I.timer + '</span><strong>Descanso</strong><span>Temporizador</span></button>' +
      '<a class="quick" href="#/progreso/medidas"><span class="quick-icon">' + I.ruler + '</span><strong>Medidas</strong><span>Cada 4 semanas</span></a>' +
      '<a class="quick" href="#/bienestar"><span class="quick-icon">' + I.heart + '</span><strong>Bienestar</strong><span>Agua y calma</span></a>' +
      '</div></div>' +
      intro +
      lastRow +
      '<p class="about-note" style="margin-top:26px;text-align:center">Pulso no es una evaluación médica ni terapia. Si algo duele o pesa, pide ayuda.</p>';
    setTab('hoy');
    window.scrollTo(0, 0);
  }

  function previousSessionRow(today) {
    const info = previousSessionInfo(today);
    if (!info) return '';
    const d = info.date;
    const s = info.session;
    const dateISO = iso(d);
    const log = logFor(dateISO, s.id, false);
    const done = !!(log && log.completed);
    const now = new Date();
    const late = info.yesterday && now.getHours() < 4;
    const timeChip = late ? '<span class="late-chip">' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + '</span>' : '';
    const label = info.yesterday ? 'Ayer' : 'Última fuerza';
    const backArrow = I.arrow.replace('<svg', '<svg style="transform:rotate(180deg)"');

    return '<a class="prev-card' + (late ? ' is-late' : '') + '" href="#/sesion/' + s.id + '/' + dateISO + '">' +
      '<span class="prev-icon">' + backArrow + '</span>' +
      '<span class="prev-main"><span class="prev-kicker">' + label + ' · ' + DOW_TINY[(d.getDay() + 6) % 7] + ' ' + d.getDate() + timeChip + '</span>' +
      '<strong>' + esc(s.name) + '</strong><span class="prev-sub">' + esc(s.subtitle) + '</span></span>' +
      '<span class="prev-go">' + (done ? '<span class="done-pill">' + I.check + 'Hecha</span>' : 'Abrir ' + I.arrow) + '</span></a>';
  }

  function logRow(log) {
    const s = sessionById(log.sessionId) || { name: log.sessionName || 'Sesión' };
    const d = parseISO(log.date);
    const ex = Object.keys(log.exercises || {}).length;
    const sets = Object.values(log.exercises || {}).reduce((n, e) => n + (e.sets || []).filter((x) => x.done).length, 0);
    return '<a class="log-item" href="#/sesion/' + log.sessionId + '/' + log.date + '">' +
      '<span class="log-check">' + I.check + '</span>' +
      '<span class="log-main"><strong>' + esc(s.name) + '</strong><span>' + esc(fmtShort(d)) + ' · ' + sets + ' series · ' + ex + ' ejercicios</span></span>' +
      '<span class="log-open">Abrir</span></a>';
  }

  /* ---------------- plan ---------------- */

  function renderPlan() {
    document.body.classList.remove('in-session');
    const today = startOfDay(new Date());
    const plan = activePlan();
    const weeksTotal = plan.weeks || 8;
    const isCustom = !!(store.customPlan && plan === store.customPlan);
    const week = weekFor(today);
    const current = clamp(week || 1, 1, weeksTotal);
    const ws = week === 0 ? parseISO(store.settings.startDate) : startOfWeek(today);
    const scheduled = (plan.schedule || []).map((r) => plan.sessions[r.sessionId]).filter(Boolean);
    const strengthCount = scheduled.filter((s) => s.kind === 'strength').length;
    const extraCount = scheduled.length - strengthCount;

    let stages = '';
    for (let i = 1; i <= weeksTotal; i++) {
      const cls = 'stage-cell' + (i < current ? ' is-past' : i === current ? ' is-now' : '');
      stages += '<div class="' + cls + '">' + i + '</div>';
    }

    let guide = '<div class="week-guide">';
    for (let i = 0; i < 7; i++) {
      const d = addDays(ws, i);
      const s = sessionFor(d);
      const st = dayStatus(d);
      const isToday = isSameDay(d, today);
      const done = st === 'done';
      const cls = 'guide-row' + (isToday ? ' is-today' : '') + (done ? ' is-done' : '') + (s.kind === 'rest' ? ' is-rest' : '');
      const href = s.kind === 'rest' ? '#/plan' : '#/sesion/' + s.id + '/' + iso(d);
      const end = done
        ? '<span class="done-pill">' + I.check + 'Hecha</span>'
        : (s.kind === 'rest' ? '<span class="eyebrow">—</span>' : I.arrow);
      guide += '<a class="' + cls + '" href="' + href + '">' +
        '<span class="guide-day">' + DOW_TINY[i] + '</span>' +
        '<span class="guide-main"><strong>' + esc(s.name) + '</strong><span>' + esc(s.subtitle) + '</span></span>' +
        '<span class="guide-end">' + end + '</span></a>';
    }
    guide += '</div>';

    let weeks = '<div class="weeks-list">';
    (plan.weekGuide || PLAN.weekGuide).forEach((w) => {
      const cls = 'week-item' + (week > w.week ? ' is-past' : week === w.week ? ' is-now' : '');
      weeks += '<div class="' + cls + '"><span class="week-badge">' + w.week + '</span><div><strong>Semana ' + w.week + (week === w.week ? ' · ahora' : '') + '</strong><p>' + esc(w.focus) + '</p></div></div>';
    });
    weeks += '</div>';

    const planTools = isCustom
      ? '<section class="plan-summary card"><div class="ps-main"><span class="eyebrow">Tu plan personalizado</span>' +
        '<strong>' + strengthCount + ' fuerza' + (extraCount ? ' + ' + extraCount + ' cardio/movilidad' : '') + '</strong>' +
        '<span>' + plan.answers.days + ' días · ~' + plan.answers.time + ' min · ' + esc(plan.focusLabel) + '</span></div>' +
        '<button class="btn btn-line btn-sm" type="button" data-action="start-onboarding">Ajustar</button></section>'
      : '<section class="plan-cta card"><div><span class="eyebrow">Personalízalo</span><h2>Un plan hecho para ti</h2>' +
        '<p>Responde unas preguntas sobre tu tiempo, equipo y foco. La app arma la rutina y la progresión.</p></div>' +
        '<button class="btn btn-berry" type="button" data-action="start-onboarding">Crear mi plan</button></section>';

    const why = isCustom
      ? '<details class="disclosure"><summary>Por qué este plan</summary><div class="disclosure-body"><ul>' +
        (plan.rationale || []).map((r) => '<li>' + esc(r) + '</li>').join('') + '</ul>' +
        '<p class="about-note" style="margin-top:10px">Fuentes: ' +
        (plan.sources || []).map((s) => '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + '</a>').join(' · ') +
        '</p><button class="text-link" type="button" data-action="plan-original-ask">Volver al plan original</button></div></details>'
      : '';

    const lede = isCustom
      ? 'Tu plan de ' + plan.answers.days + ' días, ~' + plan.answers.time + ' min por sesión, con foco en ' + esc(plan.focusLabel) + '.'
      : '8 semanas para construir fuerza. Tres sesiones de fuerza, cardio suave y días de recuperación.';

    app.innerHTML = topbar() +
      '<div class="screen-head"><p class="date-line">' + esc(stageLabel(week)) + '</p>' +
      '<h1 class="hero-title">Tu plan</h1>' +
      '<p class="lede">' + lede + '</p></div>' +
      planTools +

      '<section class="section" style="margin-top:0">' +
      '<div class="stage-head"><h2 class="section-title">Etapa 1</h2><span class="eyebrow">' + (week <= weeksTotal ? current + ' de ' + weeksTotal : 'Completada') + '</span></div>' +
      '<div class="stage-bar" aria-label="Progreso de ' + weeksTotal + ' semanas">' + stages + '</div>' +
      '<div class="stage-caption"><span>Semanas 1–2: 2 series</span><span>Semana 3+: series objetivo</span></div>' +
      '<div class="note-tip">' + I.timer + '<span>El calendario es la forma más constante: te avisa incluso con la app cerrada. Actívalo y olvídate de contar los días.</span></div>' +
      '<button class="btn btn-berry btn-block" data-action="export-ics" type="button" style="margin-top:10px">' + I.calendar + 'Añadir rutina al calendario</button>' +
      '<p class="about-note" style="text-align:center;margin-top:8px">Crea ' + calendarEventCount(plan) + ' eventos semanales con aviso 30 min antes.</p>' +
      '</section>' +

      '<section class="section"><div class="section-head"><h2 class="section-title">' + (week === 0 ? 'Primera semana' : 'Esta semana') + '</h2><a class="link-arrow" href="#/progreso/constancia">Constancia ' + I.arrow + '</a></div>' + guide +
      '<p class="stage-caption" style="margin:8px 4px 0">Toca cualquier día para abrir su rutina y registrar.</p></section>' +

      '<section class="section"><div class="section-head"><h2 class="section-title">Las ' + weeksTotal + ' semanas</h2></div>' + weeks + '</section>' +

      '<section class="section"><div class="section-head"><h2 class="section-title">Ten en cuenta</h2></div>' +
      why +
      '<details class="disclosure"><summary>Principios del plan</summary><div class="disclosure-body"><ul>' + PLAN.principles.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul></div></details>' +
      '<details class="disclosure"><summary>Seguridad</summary><div class="disclosure-body"><ul>' + PLAN.safety.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul></div></details>' +
      '<details class="disclosure"><summary>Alimentación y recuperación</summary><div class="disclosure-body"><ul>' + PLAN.nutrition.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul></div></details>' +
      '</section>';
    setTab('plan');
    window.scrollTo(0, 0);
  }

  /* ---------------- sesión ---------------- */

  let current = null; // { date, id, session, week }

  function renderSession(id, dateISO) {
    const session = sessionById(id);
    if (!session) { go('#/hoy'); return; }
    document.body.classList.add('in-session');
    app.classList.add('is-session');

    const date = parseISO(dateISO);
    const week = clamp(weekFor(date) || 1, 1, activePlan().weeks);
    current = { date: dateISO, id: id, session: session, week: week };

    if (session.kind === 'rest') {
      const nxt = nextTraining(date);
      app.innerHTML = topbarInner(stageLabel(weekFor(date))) +
        '<div class="screen-head"><p class="date-line">' + esc(fmtLong(date)) + '</p>' +
        '<h1 class="hero-title">Descanso</h1>' +
        '<p class="lede">' + esc(session.focus) + '. La recuperación forma parte del progreso.</p></div>' +
        '<div class="card" style="padding:26px 20px;text-align:center">' +
        '<div class="empty-icon" style="margin:0 auto 12px">' + I.shield + '</div>' +
        '<p class="section-title" style="font-size:20px">Hoy no hay entrenamiento</p>' +
        '<p style="font-size:13px;color:var(--muted);margin-top:6px">Camina, hidrátate, duerme bien.</p>' +
        (nxt ? '<a class="btn btn-berry btn-block" style="margin-top:18px" href="#/sesion/' + nxt.session.id + '/' + iso(nxt.date) + '">Ver ' + esc(nxt.session.name) + ' · ' + DOW_TINY[(nxt.date.getDay() + 6) % 7] + ' ' + nxt.date.getDate() + '</a>' : '') +
        '</div>';
      setTab(null);
      window.scrollTo(0, 0);
      return;
    }

    const log = ensureExercises(logFor(dateISO, id, true), session, week);
    const total = activePlannedSets(session, week, log);
    const done = doneSets(log, session);
    const pct = total ? clamp(Math.round((done / total) * 100), 0, 100) : 0;

    const isStrength = session.kind === 'strength';
    let warm = '';
    if (isStrength) {
      warm = '<details class="warmup-box"' + (done === 0 ? ' open' : '') + '>' +
        '<summary><span>' + I.flame + 'Calentamiento</span></summary>' +
        '<div class="warmup-list">' + (activePlan().warmup || PLAN.warmup).map((w, i) =>
          '<div class="warmup-item"><span class="warm-dot">' + (i + 1) + '</span><span><b>' + esc(w.name) + '</b> · ' + esc(w.detail) + '</span></div>'
        ).join('') + '</div></details>';
    }

    const energy = '<div class="energy-row"><span>Energía antes</span><div class="energy-btns">' +
      [1, 2, 3, 4, 5].map((v) => '<button type="button" data-action="energy" data-target="before" data-value="' + v + '" class="' + (log.energyBefore === v ? 'is-on' : '') + '" aria-label="Energía ' + v + '">' + v + '</button>').join('') +
      '</div></div>';

    let body = '';
    session.exercises.forEach((ex, i) => {
      body += exerciseCard(ex, i, log, week);
    });

    const tips = session.tips && session.tips.length
      ? '<div class="note-tip">' + I.info + '<span>' + session.tips.map(esc).join('<br><br>') + '</span></div>'
      : '';

    app.innerHTML = topbarInner(stageLabel(week)) +
      '<div class="session-head">' +
      '<p class="date-line">' + esc(fmtLong(date)) + ' · ' + esc(stageLabel(week)) + '</p>' +
      '<h1 class="hero-title">' + esc(session.name) + '</h1>' +
      '<p class="lede">' + esc(session.focus) + '</p>' +
      '<div class="session-badges">' +
      (session.duration !== '—' ? '<span class="badge">' + I.clock + esc(session.duration) + '</span>' : '') +
      '<span class="badge">' + I.dumbbell + session.exercises.length + ' ejercicios</span>' +
      '<span class="badge is-berry">' + esc(stageLabel(week)) + ' · ' + (week <= 2 ? '2 series' : 'series objetivo') + '</span>' +
      '</div></div>' +
      warm + energy + body + tips +
      '<div style="height:8px"></div>' +
      '<div class="session-bar">' +
      '<div class="sb-info"><div class="sb-top"><strong id="sb-count">' + done + '/' + total + ' series</strong><span id="sb-pct">' + pct + '%</span></div>' +
      '<div class="sb-track"><div class="sb-fill" id="sb-fill" style="width:' + pct + '%"></div></div></div>' +
      '<button class="btn btn-primary" data-action="finish-session" type="button">Terminar</button>' +
      '</div>';

    setTab(null);
    window.scrollTo(0, 0);
  }

  function exerciseCard(ex, i, log, week) {
    const exLog = log.exercises[ex.id] || { sets: [], rpe: null, skipped: false };
    const sets = exLog.sets || [];
    const allDone = sets.length > 0 && sets.every((s) => s.done);
    const skipped = !!exLog.skipped;
    const loadLabel = ex.timed ? (ex.unit === 'min' ? 'Min' : 'Seg') : 'Reps';
    const loadHeader = (ex.load === 'bar' || ex.load === 'dumbbell') ? 'Peso (kg)' : ex.load === 'band' ? 'Banda' : 'Carga';

    let rows = '';
    sets.forEach((set, idx) => {
      rows += setRow(ex, set, idx, week);
    });

    return '<article class="exercise' + (allDone ? ' is-complete' : '') + (skipped ? ' is-skipped' : '') + '" data-ex="' + ex.id + '">' +
      '<div class="ex-head">' +
      demoThumb(ex, i, allDone) +
      '<div class="ex-title"><h2 class="ex-name">' + esc(ex.name) + '</h2>' +
      '<div class="ex-presc"><b>' + sets.length + ' × ' + esc(ex.reps) + (ex.perSide ? ' por lado' : '') + '</b>' +
      (ex.rest ? '<span class="sep"></span><span>Descanso ' + ex.rest + ' s</span>' : '') +
      '<span class="sep"></span><span>' + loadHeader + '</span></div></div>' +
      '<button class="skip-btn" type="button" data-action="skip-exercise" data-ex="' + ex.id + '">' + (skipped ? 'Saltado' : 'Saltar') + '</button>' +
      '</div>' +
      '<div class="ex-body">' +
      '<p class="ex-note">' + esc(ex.note) + '</p>' +
      '<div class="sets-head"><span>Serie</span><span>' + loadLabel + '</span><span>' + loadHeader + '</span><span class="sr-only">Hecha</span></div>' +
      rows +
      '<div class="ex-footer"><div class="rpe"><label for="rpe-' + ex.id + '">Esfuerzo</label>' +
      '<input type="range" id="rpe-' + ex.id + '" min="1" max="10" step="1" value="' + (exLog.rpe || 7) + '" data-field="rpe" data-ex="' + ex.id + '">' +
      '<output id="rpe-out-' + ex.id + '">' + (exLog.rpe ? exLog.rpe : '—') + '</output></div></div>' +
      '<div class="ex-tags">' + (ex.tags || []).map((t) => '<span class="tag">' + esc(t) + '</span>').join('') + '</div>' +
      '</div></article>';
  }

  function demoThumb(ex, i, allDone) {
    const base = 'assets/img/exercises/' + (ex.demo || ex.id);
    return '<button class="ex-demo" type="button" data-action="open-demo" data-ex="' + ex.id + '" aria-label="Ver cómo se hace el ejercicio ' + (i + 1) + ': ' + esc(ex.name) + '">' +
      '<img class="demo-a" src="' + base + '-0.jpg" alt="" loading="lazy" decoding="async" onerror="this.style.opacity=0">' +
      '<img class="demo-b" src="' + base + '-1.jpg" alt="" loading="lazy" decoding="async" onerror="this.style.opacity=0">' +
      '<span class="demo-num" aria-hidden="true">' + (allDone ? I.check : i + 1) + '</span>' +
      '<span class="demo-play" aria-hidden="true">' + I.play + '</span>' +
      '</button>';
  }

  function openDemoSheet(exId) {
    const found = findExercise(exId);
    if (!found) return;
    const ex = found.ex;
    const base = 'assets/img/exercises/' + (ex.demo || ex.id);
    const inCurrent = current && current.session.exercises.some((x) => x.id === ex.id);
    const setsToShow = inCurrent ? targetSets(ex, current.week) : ex.sets;
    const loadLabel = (ex.load === 'bar' || ex.load === 'dumbbell') ? 'Peso (kg)' : ex.load === 'band' ? 'Banda' : 'Corporal';
    openSheet(sheetHead(ex.name, 'Cómo se hace · ' + found.session.name) +
      '<div class="demo-large" role="img" aria-label="Animación de inicio y fin de ' + esc(ex.name) + '">' +
      '<img class="demo-a" src="' + base + '-0.jpg" alt="">' +
      '<img class="demo-b" src="' + base + '-1.jpg" alt="">' +
      '<span class="demo-tag"><i></i>Movimiento en bucle</span>' +
      '</div>' +
      '<div class="demo-presc">' +
      '<span><b>' + setsToShow + ' × ' + esc(ex.reps) + '</b>' + (ex.perSide ? ' por lado' : '') + '</span>' +
      (ex.rest ? '<span>Descanso ' + ex.rest + ' s</span>' : '') +
      '<span>' + loadLabel + '</span>' +
      '</div>' +
      '<p class="ex-note">' + esc(ex.note) + '</p>' +
      (ex.demoNote ? '<div class="note-tip">' + I.info + '<span>' + esc(ex.demoNote) + '</span></div>' : '') +
      '<div class="ex-tags" style="margin-top:12px">' + (ex.tags || []).map((t) => '<span class="tag">' + esc(t) + '</span>').join('') + '</div>' +
      '<p class="about-note" style="margin-top:12px">La demo es una referencia: adapta el equipo, el rango y la carga a tu comodidad.</p>' +
      '<div class="form-actions"><button class="btn btn-berry btn-block" type="button" data-action="close-sheet">Entendido</button></div>');
  }

  function setRow(ex, set, idx, week) {
    const field = ex.timed
      ? '<div class="field"><input type="number" inputmode="numeric" min="0" step="1" data-field="reps" value="' + esc(set.reps) + '" placeholder="' + esc(defaultReps(ex)) + '"><span class="suffix">' + (ex.unit === 'min' ? 'min' : 's') + '</span></div>'
      : '<div class="field"><input type="number" inputmode="numeric" min="0" step="1" data-field="reps" value="' + esc(set.reps) + '" placeholder="' + esc(defaultReps(ex)) + '"><span class="suffix">reps</span></div>';

    let loadField;
    if (ex.load === 'band') {
      const opts = ['', '5', '6', '7'].map((v) => '<option value="' + v + '"' + (String(set.load) === v ? ' selected' : '') + '>' + (v === '' ? '—' : v + ' kg') + '</option>').join('');
      loadField = '<div class="field has-select"><select data-field="load" aria-label="Resistencia de banda">' + opts + '</select></div>';
    } else if (ex.load === 'bar' || ex.load === 'dumbbell') {
      loadField = '<div class="field"><input type="number" inputmode="decimal" min="0" step="0.5" data-field="load" value="' + esc(set.load) + '" placeholder="' + esc(lastLoad(ex.id) || '—') + '"><span class="suffix">kg</span></div>';
    } else {
      loadField = '<div class="field load-static"><span>Corporal</span></div>';
    }

    return '<div class="set-row' + (set.done ? ' is-done' : '') + '" data-ex="' + ex.id + '" data-set="' + idx + '">' +
      '<span class="set-no">' + (idx + 1) + '</span>' +
      field + loadField +
      '<button class="set-check" type="button" data-action="toggle-set" aria-label="Marcar serie ' + (idx + 1) + ' como hecha" aria-pressed="' + (set.done ? 'true' : 'false') + '">' + I.check + '</button>' +
      '</div>';
  }

  function refreshSessionProgress() {
    if (!current) return;
    const log = logFor(current.date, current.id, false);
    const total = activePlannedSets(current.session, current.week, log);
    const done = doneSets(log, current.session);
    const pct = total ? clamp(Math.round((done / total) * 100), 0, 100) : 0;
    const count = $('#sb-count');
    const pctEl = $('#sb-pct');
    const fill = $('#sb-fill');
    if (count) count.textContent = done + '/' + total + ' series';
    if (pctEl) pctEl.textContent = pct + '%';
    if (fill) fill.style.width = pct + '%';
  }

  /* ---------------- progreso ---------------- */

  let progressEx = 'peso-muerto-rumano';
  let measureMetric = 'waist';

  function renderProgress(tab) {
    document.body.classList.remove('in-session');
    tab = tab || 'carga';
    if (['carga', 'constancia', 'medidas'].indexOf(tab) < 0) tab = 'carga';
    const seg = '<div class="segmented" role="tablist">' +
      [['carga', 'Carga'], ['constancia', 'Constancia'], ['medidas', 'Medidas']].map(([k, l]) =>
        '<a href="#/progreso/' + k + '" role="tab" aria-selected="' + (tab === k) + '" class="' + (tab === k ? 'is-on' : '') + '">' + l + '</a>').join('') +
      '</div>';

    let content = '';
    if (tab === 'carga') content = cargaView();
    if (tab === 'constancia') content = constanciaView();
    if (tab === 'medidas') content = medidasView();

    app.innerHTML = topbar() +
      '<div class="screen-head"><p class="date-line">Tu progreso</p><h1 class="hero-title">Cómo vas</h1>' +
      '<p class="lede">Los números acompañan, no mandan. Repetir una carga con mejor técnica también es progreso.</p></div>' +
      seg + content;
    setTab('progreso');
    window.scrollTo(0, 0);
  }

  function exerciseOptions() {
    const ids = {};
    Object.values(store.logs).forEach((log) => {
      Object.keys(log.exercises || {}).forEach((id) => {
        const found = findExercise(id);
        if (!found) return;
        const e = log.exercises[id];
        const has = (e.sets || []).some((s) => s.load !== '' && s.load != null && Number(s.load) > 0);
        if (has) ids[id] = found.ex.name;
      });
    });
    return ids;
  }

  function loadSeries(exId) {
    const out = [];
    Object.values(store.logs).forEach((log) => {
      const e = log.exercises && log.exercises[exId];
      if (!e) return;
      let max = null;
      (e.sets || []).forEach((s) => {
        const v = Number(s.load);
        if (s.load !== '' && s.load != null && v > 0) max = max == null ? v : Math.max(max, v);
      });
      if (max != null) out.push({ date: log.date, value: max });
    });
    out.sort((a, b) => (a.date < b.date ? -1 : 1));
    return out.slice(-14);
  }

  function cargaView() {
    const opts = exerciseOptions();
    const optKeys = Object.keys(opts);
    if (optKeys.length && !opts[progressEx]) progressEx = optKeys[0];
    if (!opts[progressEx]) {
      const fallback = findExercise(progressEx);
      if (fallback) opts[progressEx] = fallback.ex.name;
    }
    const series = loadSeries(progressEx);
    const values = series.map((p) => p.value);
    const best = values.length ? Math.max.apply(null, values) : null;
    const last = values.length ? values[values.length - 1] : null;
    const exInfo = findExercise(progressEx);
    const isBand = exInfo && exInfo.ex.load === 'band';

    const select = '<div class="field-row" style="margin:0 0 2px"><label for="ex-select">Ejercicio</label>' +
      '<div class="select-field"><select class="input" id="ex-select">' + Object.keys(opts).map((k) =>
        '<option value="' + k + '"' + (k === progressEx ? ' selected' : '') + '>' + esc(opts[k]) + '</option>').join('') + '</select></div></div>';

    const chart = series.length
      ? '<div class="chart-card card"><div class="chart-top"><strong>' + (isBand ? 'Resistencia de banda' : 'Peso máximo') + '</strong><span>' + (isBand ? 'referencia del fabricante, kg' : 'kg') + '</span></div>' + lineChart(series, best) + '</div>'
      : '<div class="empty" style="margin-top:10px"><div class="empty-icon">' + I.chart + '</div><strong>Aún no hay cargas registradas</strong><p>Cuando anotes peso o banda en una serie, aquí aparecerá tu progresión.</p></div>';

    const stats = series.length
      ? '<div class="summary-grid"><div class="sg"><strong>' + (last != null ? fmtNum(last) : '—') + '</strong><span>última</span></div>' +
        '<div class="sg"><strong>' + (best != null ? fmtNum(best) : '—') + '</strong><span>mejor</span></div>' +
        '<div class="sg"><strong>' + series.length + '</strong><span>registros</span></div></div>'
      : '';

    // series por semana
    const start = parseISO(store.settings.startDate);
    const bars = [];
    const totalWeeks = activePlan().weeks || 8;
    for (let w = 0; w < totalWeeks; w++) {
      let n = 0;
      for (let i = 0; i < 7; i++) {
        const d = addDays(start, w * 7 + i);
        const s = sessionFor(d);
        const log = logFor(iso(d), s.id, false);
        if (log) n += doneSets(log, s);
      }
      bars.push({ label: 'S' + (w + 1), value: n, now: w === clamp(weekFor(new Date()), 1, totalWeeks) - 1 });
    }
    const barsHtml = '<div class="chart-card card"><div class="chart-top"><strong>Series por semana</strong><span>8 semanas</span></div>' + barChart(bars) + '</div>';

    const logs = completedLogs().slice(0, 8);
    const history = logs.length
      ? '<div class="section"><div class="section-head"><h2 class="section-title">Historial</h2><span class="eyebrow">' + logs.length + ' recientes</span></div>' + logs.map(logRow).join('') + '</div>'
      : '';

    return select + chart + stats + barsHtml + history;
  }

  function constanciaView() {
    const logs = completedLogs();
    let series = 0;
    logs.forEach((l) => {
      const s = sessionById(l.sessionId);
      if (s) series += doneSets(l, s);
    });
    const start = parseISO(store.settings.startDate);
    const today = startOfDay(new Date());
    const totalWeeks = activePlan().weeks || 8;

    let grid = '<div class="cal-grid" style="margin-top:6px">';
    for (let w = 0; w < totalWeeks; w++) {
      grid += '<div class="cal-week"><span class="cal-week-label">S' + (w + 1) + '</span>';
      for (let i = 0; i < 7; i++) {
        const d = addDays(start, w * 7 + i);
        const s = sessionFor(d);
        const log = logFor(iso(d), s.id, false);
        let st;
        if (log && log.completed) st = 'done';
        else if (log && hasAnyDone(log)) st = 'partial';
        else if (s.kind === 'rest') st = 'rest';
        else if (d > today) st = 'future';
        else if (isSameDay(d, today)) st = 'today';
        else st = 'missed';
        const title = fmtLong(d) + ' · ' + s.name + (st === 'done' ? ' · completada' : '');
        grid += '<div class="cal-cell is-' + st + (isSameDay(d, today) ? ' is-today' : '') + '" title="' + esc(title) + '"></div>';
      }
      grid += '</div>';
    }
    grid += '</div>';

    return '<div class="summary-grid" style="margin-top:0"><div class="sg"><strong>' + logs.length + '</strong><span>sesiones hechas</span></div>' +
      '<div class="sg"><strong>' + series + '</strong><span>series totales</span></div>' +
      '<div class="sg"><strong>' + streak() + '</strong><span>racha de fuerza</span></div></div>' +
      '<div class="chart-card card"><div class="chart-top"><strong>Tu etapa</strong><span>' + esc(stageLabel(weekFor(new Date()))) + '</span></div>' + grid +
      '<div class="cal-legend">' +
      '<span><i style="background:var(--berry-ink)"></i>Completa</span>' +
      '<span><i style="background:var(--berry-wash)"></i>En curso</span>' +
      '<span><i style="background:var(--lime-wash)"></i>Descanso</span>' +
      '<span><i style="background:#F0E3E9"></i>Sin registro</span>' +
      '<span><i style="box-shadow:0 0 0 1px var(--line) inset"></i>Próxima</span>' +
      '</div></div>' +
      '<div class="note-tip">' + I.info + '<span>Una sesión omitida no es un fracaso. Vuelve al siguiente día sin compensar de más.</span></div>';
  }

  function medidasView() {
    const measures = store.measures.slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    const latest = measures[0];
    const metrics = [
      { key: 'waist', label: 'Cintura' },
      { key: 'hip', label: 'Cadera' },
      { key: 'thigh', label: 'Muslo' },
      { key: 'arm', label: 'Brazo' }
    ];

    const latestCard = latest
      ? '<div class="card measure-latest">' + metrics.map((m) =>
        '<div class="m"><strong>' + (latest[m.key] != null && latest[m.key] !== '' ? fmtNum(latest[m.key]) : '—') + '<small>cm</small></strong><span>' + m.label + '</span></div>').join('') + '</div>'
      : '';

    const metric = metrics.find((m) => m.key === measureMetric) || metrics[0];
    const series = measures
      .slice()
      .filter((m) => m[metric.key] != null && m[metric.key] !== '')
      .sort((a, b) => (a.date < b.date ? -1 : 1))
      .map((m) => ({ date: m.date, value: Number(m[metric.key]) }))
      .slice(-12);

    const metricSelect = metrics.map((m) =>
      '<option value="' + m.key + '"' + (m.key === metric.key ? ' selected' : '') + '>' + m.label + '</option>').join('');

    const chart = series.length
      ? '<div class="chart-card card"><div class="chart-top"><strong>Evolución</strong>' +
        '<div class="select-field compact"><select id="measure-select" class="input">' + metricSelect + '</select></div></div>' + lineChart(series, null, true) + '</div>'
      : '<div class="empty" style="margin-top:10px"><div class="empty-icon">' + I.ruler + '</div><strong>Sin medidas todavía</strong><p>Mide cada 4 semanas, a la misma hora y sin apretar la cinta. Es opcional.</p></div>';

    const history = measures.length
      ? '<div class="section"><div class="section-head"><h2 class="section-title">Registros</h2><span class="eyebrow">' + measures.length + '</span></div><div class="card" style="padding:4px 15px">' +
        measures.map((m) => '<div class="measure-row"><div><div class="mr-date">' + esc(fmtShort(parseISO(m.date))) + '</div><div class="mr-vals">' +
          metrics.filter((x) => m[x.key] != null && m[x.key] !== '').map((x) => x.label + ' ' + fmtNum(m[x.key])).join(' · ') + '</div></div>' +
          '<button class="mr-del" type="button" data-action="delete-measure" data-id="' + esc(m.id) + '" aria-label="Eliminar medición">×</button></div>').join('') +
        '</div></div>'
      : '';

    return '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><h2 class="section-title" style="font-size:19px">Medidas</h2>' +
      '<button class="btn btn-berry btn-sm" type="button" data-action="add-measure">' + I.plus + 'Añadir</button></div>' +
      latestCard + chart +
      '<div class="note-tip">' + I.info + '<span>Cada 4 semanas, si es cómodo: cintura, cadera, muslo y brazo. No te peses ni midas a diario.</span></div>' +
      history;
  }

  /* ---------------- gráficos svg ---------------- */

  function lineChart(points, best, forceUnit) {
    const W = 320, H = 150, L = 32, R = 10, T = 16, B = 24;
    const vals = points.map((p) => p.value);
    let lo = Math.min.apply(null, vals);
    let hi = Math.max.apply(null, vals);
    if (hi === lo) { hi = lo + 2; lo = Math.max(0, lo - 1); }
    const span = hi - lo || 1;
    lo = Math.max(0, lo - span * 0.28);
    hi = hi + span * 0.18;
    const range = hi - lo || 1;
    const n = points.length;
    const x = (i) => (n === 1 ? L + (W - L - R) / 2 : L + (i * (W - L - R)) / (n - 1));
    const y = (v) => T + (1 - (v - lo) / range) * (H - T - B);

    let grid = '';
    for (let i = 0; i < 3; i++) {
      const val = lo + (range * i) / 2;
      const yy = y(val);
      grid += '<line class="grid-line" x1="' + L + '" y1="' + yy.toFixed(1) + '" x2="' + (W - R) + '" y2="' + yy.toFixed(1) + '"/>';
      grid += '<text class="axis-label" x="' + (L - 5) + '" y="' + (yy + 3).toFixed(1) + '" text-anchor="end">' + fmtNum(Math.round(val * 10) / 10) + '</text>';
    }

    let path = '';
    if (n > 1) {
      path = points.map((p, i) => (i === 0 ? 'M' : 'L') + x(i).toFixed(1) + ' ' + y(p.value).toFixed(1)).join(' ');
    }
    const areaPath = n > 1
      ? path + ' L' + x(n - 1).toFixed(1) + ' ' + (H - B) + ' L' + x(0).toFixed(1) + ' ' + (H - B) + ' Z'
      : '';

    let dots = '';
    points.forEach((p, i) => {
      const isLast = i === n - 1;
      dots += '<circle class="' + (isLast ? 'dot-last' : 'dot') + '" cx="' + x(i).toFixed(1) + '" cy="' + y(p.value).toFixed(1) + '" r="' + (isLast ? 4.6 : 3.4) + '"><title>' + esc(fmtShort(parseISO(p.date))) + ': ' + fmtNum(p.value) + '</title></circle>';
    });

    const labels = [];
    if (n === 1) labels.push([x(0), fmtShort(parseISO(points[0].date))]);
    else {
      labels.push([x(0), fmtShort(parseISO(points[0].date))]);
      if (n > 2) labels.push([x(Math.floor((n - 1) / 2)), fmtShort(parseISO(points[Math.floor((n - 1) / 2)].date))]);
      labels.push([x(n - 1), fmtShort(parseISO(points[n - 1].date))]);
    }
    let xlabels = labels.map(([xx, tx]) =>
      '<text class="axis-label" x="' + xx.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(tx) + '</text>').join('');

    const bestLine = best != null && points.length > 1
      ? '<line x1="' + L + '" y1="' + y(best).toFixed(1) + '" x2="' + (W - R) + '" y2="' + y(best).toFixed(1) + '" stroke="var(--berry)" stroke-width="1" stroke-dasharray="3 4" opacity=".5"/>'
      : '';

    return '<svg class="chart-svg" viewBox="0 0 320 150" role="img" aria-label="Gráfico de progresión">' +
      grid + bestLine +
      (areaPath ? '<path class="area" d="' + areaPath + '"/>' : '') +
      (path ? '<path class="line" d="' + path + '"/>' : '') +
      dots + xlabels +
      '</svg>';
  }

  function barChart(items) {
    const W = 320, H = 132, L = 6, R = 6, T = 14, B = 24;
    const max = Math.max(1, Math.max.apply(null, items.map((i) => i.value)));
    const n = items.length;
    const slot = (W - L - R) / n;
    const bw = Math.min(26, slot * 0.58);
    let bars = '';
    items.forEach((it, i) => {
      const h = (it.value / max) * (H - T - B);
      const xx = L + i * slot + (slot - bw) / 2;
      const yy = H - B - h;
      bars += '<rect class="bar' + (it.now ? ' is-now' : '') + '" x="' + xx.toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(h, 2).toFixed(1) + '" rx="5"><title>' + it.label + ': ' + it.value + ' series</title></rect>';
      if (it.value > 0) {
        bars += '<text class="axis-label" x="' + (xx + bw / 2).toFixed(1) + '" y="' + (yy - 4).toFixed(1) + '" text-anchor="middle">' + it.value + '</text>';
      }
      bars += '<text class="axis-label" x="' + (xx + bw / 2).toFixed(1) + '" y="' + (H - 7) + '" text-anchor="middle">' + it.label + '</text>';
    });
    return '<svg class="chart-svg" viewBox="0 0 320 132" role="img" aria-label="Series por semana">' + bars + '</svg>';
  }

  /* ---------------- diario ---------------- */

  const MOODS = [
    { e: '😴', label: 'Cansada' },
    { e: '😐', label: 'Regular' },
    { e: '🙂', label: 'Bien' },
    { e: '💪', label: 'Fuerte' },
    { e: '🔥', label: 'Imparable' }
  ];

  function renderJournal() {
    document.body.classList.remove('in-session');
    const entries = store.journal.slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    const logs = completedLogs().slice(0, 10);

    const list = entries.length
      ? '<div class="journal-list">' + entries.map((j) =>
        '<div class="journal-item"><div class="journal-top">' +
        '<span class="journal-mood">' + esc(j.mood || '📝') + '</span>' +
        '<span class="journal-date">' + esc(fmtShort(parseISO(j.date))) + '</span>' +
        '<button class="journal-del" type="button" data-action="delete-journal" data-id="' + esc(j.id) + '" aria-label="Eliminar nota">Eliminar</button>' +
        '</div><p>' + esc(j.text) + '</p></div>').join('') + '</div>'
      : '<div class="empty"><div class="empty-icon">' + I.note + '</div><strong>Tu diario está en blanco</strong><p>Escribe cómo te sentiste, qué mejoró o qué quieres ajustar. Sin filtro.</p></div>';

    const logList = logs.length
      ? '<div class="section"><div class="section-head"><h2 class="section-title">Sesiones</h2><span class="eyebrow">' + logs.length + '</span></div>' +
        logs.map((log) => {
          const s = sessionById(log.sessionId);
          const name = s ? s.name : (log.sessionName || 'Sesión');
          const note = log.notes ? '<span style="display:block;margin-top:4px;color:var(--ink-soft)">' + esc(log.notes.slice(0, 90)) + (log.notes.length > 90 ? '…' : '') + '</span>' : '';
          return '<a class="log-item" href="#/sesion/' + log.sessionId + '/' + log.date + '"><span class="log-check">' + I.check + '</span><span class="log-main"><strong>' + esc(name) + ' · ' + esc(fmtShort(parseISO(log.date))) + '</strong>' +
            '<span>' + (s ? doneSets(log, s) : 0) + ' series' + (log.energyAfter ? ' · energía ' + log.energyAfter + '/5' : '') + '</span>' + note + '</span><span class="log-open">Abrir</span></a>';
        }).join('') + '</div>'
      : '';

    app.innerHTML = topbar() +
      '<div class="screen-head"><p class="date-line">Bitácora</p><h1 class="hero-title">Tu diario</h1>' +
      '<p class="lede">Cómo te sientes también es parte del entrenamiento. Anota lo que quieras recordar.</p></div>' +
      '<button class="btn btn-berry btn-block" type="button" data-action="add-journal">' + I.plus + 'Nueva nota</button>' +
      '<div class="section">' + list + '</div>' +
      logList;
    setTab('bienestar');
    window.scrollTo(0, 0);
  }

  /* ---------------- bienestar ---------------- */

  function renderBienestar() {
    document.body.classList.remove('in-session', 'in-breath');
    app.classList.remove('is-session', 'is-breath');
    const water = waterToday();
    const goal = waterGoal();
    const cups = Math.max(4, Math.round(goal / 250));
    const filled = Math.min(cups, Math.floor(water / 250));
    const pct = clamp(Math.round((water / goal) * 100), 0, 100);
    const mood = moodToday();
    const calm = calmMinutesWeek();
    const breaks = breakCountWeek();
    const week = weekWater();
    const days = recentDays(7);
    const name = store.settings.name ? esc(store.settings.name) : '';

    const drops = Array.from({ length: cups }, (_, i) =>
      '<span class="hydro-drop' + (i < filled ? ' is-on' : '') + '">' + I.drop + '</span>').join('');

    const weekBars = week.map((d) =>
      '<div class="ww' + (d.on ? ' is-on' : d.part ? ' is-part' : '') + '"><span>' + DOW_SHORT[(d.date.getDay() + 6) % 7] + '</span><i></i></div>').join('');

    const moodButtons = WELL_MOODS.map((m) =>
      '<button type="button" class="' + (mood === m.e ? 'is-on' : '') + '" data-action="mood-checkin" data-mood="' + m.e + '" aria-pressed="' + (mood === m.e) + '"><span>' + m.e + '</span><small>' + m.label + '</small></button>').join('');

    const moodWeek = days.map((d) => {
      const e = wellnessData().moods[iso(d)] || '·';
      return '<div class="mw"><span>' + e + '</span><small>' + DOW_SHORT[(d.getDay() + 6) % 7] + '</small></div>';
    }).join('');

    const entries = store.journal.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 3);
    const journalMini = entries.length
      ? '<div class="journal-mini">' + entries.map((j) =>
        '<div class="jm"><span>' + esc(j.mood || '📝') + '</span><div><strong>' + esc(fmtShort(parseISO(j.date))) + '</strong><p>' + esc(j.text) + '</p></div></div>').join('') + '</div>'
      : '<div style="text-align:center;padding:6px 0 2px">' + momoSvg('sleepy', 'momo-empty') +
        '<p class="onboard-note" style="margin-top:0">Aún no hay notas. Escribe lo que necesites, sin filtro.</p></div>';

    app.innerHTML = topbar() +
      '<div class="screen-head"><p class="date-line">Bienestar</p><h1 class="hero-title">Momo y tú</h1>' +
      '<p class="lede">Un espacio para hidratarte, respirar y bajar un cambio. Sin exigirte.</p></div>' +

      '<section class="wellness-hero">' +
      '<div class="wellness-hero-text"><span class="eyebrow">Tu espacio de calma</span>' +
      '<strong>' + (name ? 'Hola, ' + name : 'Hola, qué bueno verte') + '</strong>' +
      '<p>No tienes que poder con todo hoy. Con un vasito de agua y una respiración ya es un buen comienzo.</p>' +
      '<div class="momo-bubble"><strong>Momo dice</strong><span>' + esc(momoMessage()) + '</span></div></div>' +
      momoSvg(momoMood(), 'momo-hero') +
      '</section>' +

      '<section class="wellness-card hydro">' +
      '<div class="wc-head"><strong>Hidratación</strong><span>' + pct + '% de ' + fmtNum(goal) + ' ml</span></div>' +
      '<div class="hydro-top"><div class="hydro-glass" style="--fill:' + pct + '%"></div>' +
      '<div class="hydro-info"><div class="hydro-big">' + fmtNum(water) + '<small>ml</small></div>' +
      '<div class="hydro-sub">' + (water >= goal ? '¡Meta de hoy! Momo está hidratado.' : filled + ' de ' + cups + ' vasos · meta ' + fmtNum(goal) + ' ml') + '</div>' +
      '<div class="hydro-drops">' + drops + '</div></div></div>' +
      '<div class="hydro-buttons"><button class="btn btn-berry" type="button" data-action="water-add" data-ml="250">+ 250 ml</button>' +
      '<button class="btn btn-line" type="button" data-action="water-add" data-ml="-250"' + (water <= 0 ? ' disabled' : '') + '>− 250</button></div>' +
      '<div class="water-week">' + weekBars + '</div>' +
      '</section>' +

      '<section class="wellness-card breath-card">' +
      '<div class="wc-head"><strong>Respira conmigo</strong><span>' + calm + ' min esta semana</span></div>' +
      '<div class="breath-mini"><div class="breath-mini-orb">' + momoSvg('zen', 'momo-breath') + '</div>' +
      '<div class="breath-mini-info"><strong>Calma 4-4</strong><span>Inhala 4 · exhala 4. Sin prisa.</span></div></div>' +
      '<div class="breath-presets">' + [1, 3, 5].map((m) =>
        '<button class="pill-btn" type="button" data-action="breath-open" data-minutes="' + m + '" data-pattern="calma">' + m + ' min</button>').join('') + '</div>' +
      '</section>' +

      '<section class="wellness-card pause-card">' +
      '<div class="wc-head"><strong>Pausa de 1 minuto</strong><span>' + breaks + ' pausas</span></div>' +
      '<p>Suelta los hombros, mira lejos y respira. El mundo puede esperar un minuto.</p>' +
      '<div class="wellness-actions"><button class="btn btn-primary" type="button" data-action="breath-open" data-minutes="1" data-pattern="calma" data-mode="pause">Tomar pausa</button></div>' +
      '</section>' +

      '<section class="wellness-card moodcard">' +
      '<div class="wc-head"><strong>¿Cómo te sientes hoy?</strong><span>Sin filtro</span></div>' +
      '<div class="mood-check">' + moodButtons + '</div>' +
      '<p class="onboard-note" style="margin-top:10px">' + (mood ? 'Momo lo guardó. No tienes que estar bien todo el tiempo.' : 'Elige la carita que más se parezca. No hay respuesta incorrecta.') + '</p>' +
      '<div class="mood-week">' + moodWeek + '</div>' +
      '</section>' +

      '<section class="wellness-card" style="background:#fff">' +
      '<div class="wc-head"><strong>Tu diario</strong><button class="text-link" type="button" data-action="add-journal">Nueva nota</button></div>' +
      journalMini +
      '<div class="wellness-actions" style="justify-content:flex-end"><a class="link-arrow" href="#/diario">Ver todo ' + I.arrow + '</a></div>' +
      '</section>' +

      '<p class="wellness-note">Momo te acompaña, pero no reemplaza terapia. Si estás pasando por un momento difícil, habla con alguien de confianza o con un profesional. Si necesitas ayuda urgente, contacta a tu servicio de emergencia local. · <a href="privacidad.html">Privacidad</a></p>';

    setTab('bienestar');
    window.scrollTo(0, 0);
  }

  /* ---------------- respiración ---------------- */

  const BREATH_PATTERNS = {
    calma: { name: 'Calma 4-4', steps: [['Inhala', 4, 'is-inhale'], ['Exhala', 4, 'is-exhale']] },
    caja: { name: 'Caja 4-4-4-4', steps: [['Inhala', 4, 'is-inhale'], ['Sostén', 4, ''], ['Exhala', 4, 'is-exhale'], ['Sostén', 4, '']] },
    '478': { name: '4-7-8', steps: [['Inhala', 4, 'is-inhale'], ['Sostén', 7, ''], ['Exhala', 8, 'is-exhale']] }
  };

  let breathState = null;

  function ensureBreathState() {
    if (!breathState) {
      breathState = {
        pattern: 'calma', minutes: 3, running: false, done: false,
        phaseIndex: 0, phaseLeft: 0, remaining: 180,
        mode: 'breathe', autoStart: false, timer: null
      };
    }
    return breathState;
  }

  function breathSteps() {
    return (BREATH_PATTERNS[breathState.pattern] || BREATH_PATTERNS.calma).steps;
  }

  function openBreathing(minutes, pattern, mode) {
    const m = [1, 3, 5].indexOf(Number(minutes)) >= 0 ? Number(minutes) : 3;
    const p = BREATH_PATTERNS[pattern] ? pattern : 'calma';
    if (breathState && breathState.timer) clearInterval(breathState.timer);
    const firstPhase = BREATH_PATTERNS[p].steps[0][1];
    breathState = {
      pattern: p, minutes: m, running: false, done: false,
      phaseIndex: 0, phaseLeft: firstPhase, remaining: m * 60,
      mode: mode === 'pause' ? 'pause' : 'breathe',
      autoStart: mode === 'pause', timer: null
    };
    go('#/bienestar/respirar');
  }

  function stopBreath(reset, silent) {
    if (!breathState) return;
    if (breathState.timer) clearInterval(breathState.timer);
    breathState.timer = null;
    breathState.running = false;
    if (reset) {
      breathState.done = false;
      breathState.remaining = breathState.minutes * 60;
      breathState.phaseIndex = 0;
      breathState.phaseLeft = 0;
      breathState.autoStart = false;
    }
    if (!silent) renderBreathing();
  }

  function startBreath() {
    ensureBreathState();
    if (breathState.running) return;
    if (breathState.done) {
      breathState.done = false;
      breathState.remaining = breathState.minutes * 60;
      breathState.phaseIndex = 0;
      breathState.phaseLeft = 0;
    }
    if (breathState.remaining <= 0) breathState.remaining = breathState.minutes * 60;
    const steps = breathSteps();
    if (!breathState.phaseLeft) breathState.phaseIndex = 0;
    if (!breathState.phaseLeft) breathState.phaseLeft = steps[0][1];
    breathState.running = true;
    primeAudio();
    if (breathState.timer) clearInterval(breathState.timer);
    renderBreathing();
    breathState.timer = setInterval(breathTick, 1000);
    updateBreathDom();
  }

  function pauseBreath() {
    if (!breathState) return;
    if (breathState.timer) clearInterval(breathState.timer);
    breathState.timer = null;
    breathState.running = false;
    renderBreathing();
  }

  function breathTick() {
    if (!breathState || !breathState.running) return;
    const steps = breathSteps();
    breathState.remaining = Math.max(0, breathState.remaining - 1);
    breathState.phaseLeft = Math.max(0, breathState.phaseLeft - 1);
    if (breathState.remaining <= 0) {
      finishBreath();
      return;
    }
    if (breathState.phaseLeft <= 0) {
      breathState.phaseIndex = (breathState.phaseIndex + 1) % steps.length;
      breathState.phaseLeft = steps[breathState.phaseIndex][1];
    }
    updateBreathDom();
  }

  function updateBreathDom() {
    if (!breathState) return;
    const steps = breathSteps();
    const phase = steps[breathState.phaseIndex] || steps[0];
    const total = breathState.minutes * 60;
    const timeEl = document.getElementById('breath-time');
    const phaseEl = document.getElementById('breath-phase');
    const barEl = document.getElementById('breath-progress');
    const orb = document.getElementById('breath-orb');
    if (timeEl) timeEl.textContent = fmtTime(breathState.remaining);
    if (phaseEl) phaseEl.textContent = phase[0];
    if (barEl) barEl.style.width = clamp(((total - breathState.remaining) / total) * 100, 0, 100) + '%';
    if (orb && phase[2]) {
      orb.classList.remove('is-inhale', 'is-exhale');
      orb.classList.add(phase[2]);
    }
  }

  function finishBreath() {
    if (!breathState) return;
    if (breathState.timer) clearInterval(breathState.timer);
    breathState.timer = null;
    breathState.running = false;
    breathState.done = true;
    const w = wellnessData();
    const key = iso(new Date());
    w.breathing[key] = (Number(w.breathing[key]) || 0) + breathState.minutes;
    if (breathState.mode === 'pause') w.breaks[key] = (Number(w.breaks[key]) || 0) + 1;
    saveStore();
    softChime();
    if (store.settings.vibrate && navigator.vibrate) {
      try { navigator.vibrate([80, 60, 140]); } catch (e) {}
    }
    celebrate();
    toast(breathState.mode === 'pause'
      ? 'Pausa completada. Momo está zen.'
      : breathState.minutes + ' min de calma. Momo está zen.');
    renderBreathing();
  }

  function softChime() {
    if (!store.settings.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t0 = audioCtx.currentTime;
      [528, 660].forEach((freq, i) => {
        const t = t0 + i * 0.18;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.05, t + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 1.4);
      });
    } catch (e) {}
  }

  function renderBreathing() {
    ensureBreathState();
    document.body.classList.remove('in-session');
    document.body.classList.add('in-breath');
    app.classList.add('is-breath');
    app.classList.remove('is-session');
    const s = breathState;
    const total = s.minutes * 60;
    const steps = breathSteps();
    const phase = steps[s.phaseIndex] || steps[0];
    const pct = clamp(((total - s.remaining) / total) * 100, 0, 100);

    const head = '<div class="breath-head"><button class="back-btn" type="button" data-action="breath-back">' + I.arrow.replace('<svg', '<svg style="transform:rotate(180deg)"') + 'Bienestar</button><span class="eyebrow">Momo respira contigo</span></div>';

    if (s.done) {
      app.innerHTML = '<div class="breath-screen">' + head +
        '<div class="breath-finished">' + momoSvg('cheer', '') +
        '<strong>Qué bien</strong>' +
        '<p>' + s.minutes + ' minuto' + (s.minutes === 1 ? '' : 's') + ' de calma. Momo está orgulloso de ti. Puedes volver cuando quieras.</p>' +
        '<a class="btn btn-berry" href="#/bienestar">Volver a Bienestar</a></div></div>';
      setTab(null);
      window.scrollTo(0, 0);
      return;
    }

    const patternPills = Object.keys(BREATH_PATTERNS).map((key) =>
      '<button class="pill-btn' + (s.pattern === key ? ' is-on' : '') + '" type="button" data-action="breath-pattern" data-pattern="' + key + '"' + (s.running ? ' disabled' : '') + '>' + BREATH_PATTERNS[key].name + '</button>').join('');
    const minutePills = [1, 3, 5].map((m) =>
      '<button class="pill-btn' + (s.minutes === m ? ' is-on' : '') + '" type="button" data-action="breath-minutes" data-minutes="' + m + '"' + (s.running ? ' disabled' : '') + '>' + m + ' min</button>').join('');

    const phaseText = s.running ? phase[0] : (s.remaining === total ? 'Cuando quieras' : 'En pausa');
    const orbClass = s.running && phase[2] ? phase[2] : '';
    const controls = s.running
      ? '<div class="breath-controls"><button class="btn btn-line" type="button" data-action="breath-pause">Pausa</button><button class="btn btn-berry" type="button" data-action="breath-stop">Terminar</button></div>'
      : '<div class="breath-controls"><button class="btn btn-berry" type="button" data-action="breath-start">' + (s.remaining < total ? 'Seguir' : 'Empezar') + '</button></div>';

    app.innerHTML = '<div class="breath-screen">' + head +
      '<h1 class="breath-title">Respira conmigo</h1>' +
      '<p class="breath-sub">' + (s.mode === 'pause' ? 'Una pausa de un minuto: suelta los hombros, mira lejos y respira.' : 'Sigue el círculo. Inhala cuando crezca y exhala cuando se achique.') + '</p>' +
      '<div class="breath-orb ' + orbClass + '" id="breath-orb">' + momoSvg('zen', 'momo-breath') + '</div>' +
      '<div class="breath-phase" id="breath-phase">' + phaseText + '</div>' +
      '<div class="breath-timer" id="breath-time">' + fmtTime(s.remaining) + '</div>' +
      '<div class="breath-progress"><div id="breath-progress" style="width:' + pct + '%"></div></div>' +
      controls +
      '<div class="breath-options"><div class="breath-option-row">' + patternPills + '</div><div class="breath-option-row">' + minutePills + '</div></div>' +
      '<p class="wellness-note">Si te marea o te cuesta respirar, para y vuelve a tu ritmo.</p>' +
      '</div>';
    setTab(null);
    window.scrollTo(0, 0);

    if (s.autoStart) {
      s.autoStart = false;
      startBreath();
    }
  }

  /* ---------------- ajustes ---------------- */

  function renderSettings() {
    document.body.classList.remove('in-session');
    const s = store.settings;
    const notifState = !('Notification' in window) ? 'No disponible' : (s.notifications ? 'Activados' : 'Desactivados');
    const canInstall = !!window.__deferredInstall;
    const installed = !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
    const swReady = 'serviceWorker' in navigator;
    const plan = activePlan();

    app.innerHTML = topbar() +
      '<div class="screen-head"><p class="date-line">Configuración</p><h1 class="hero-title">Ajustes</h1>' +
      '<p class="lede">Haz que Pulso se adapte a ti y llévate tus datos cuando quieras.</p></div>' +

      '<div class="settings-group"><h2>Perfil</h2><div class="settings-card">' +
      '<div class="settings-row"><span class="sr-main"><strong>Tu nombre</strong><small>Para saludarte y personalizar avisos.</small></span><input type="text" value="' + esc(s.name) + '" placeholder="Opcional" data-setting="name" aria-label="Tu nombre"></div>' +
      '<div class="settings-row"><span class="sr-main"><strong>Inicio de la etapa</strong><small>La semana 1 empieza el lunes de esa semana.</small></span><input type="date" value="' + esc(s.startDate) + '" data-setting="startDate" aria-label="Inicio de la etapa"></div>' +
      '<div class="settings-row"><span class="sr-main"><strong>Hora del recordatorio</strong><small>Se usa en el calendario y los avisos.</small></span><input type="time" value="' + esc(s.reminderTime) + '" data-setting="reminderTime" aria-label="Hora del recordatorio"></div>' +
      '</div></div>' +

      '<div class="settings-group"><h2>Mi plan</h2><div class="settings-card">' +
      '<button class="settings-row" type="button" data-action="start-onboarding"><span class="sr-icon">' + I.dumbbell + '</span><span class="sr-main"><strong>' + (store.customPlan ? 'Ajustar mi plan' : 'Crear mi plan personalizado') + '</strong><small>' + (store.customPlan ? 'Cambia días, tiempo, equipo o foco cuando quieras.' : 'Responde unas preguntas y arma tu rutina.') + '</small></span><span class="sr-value">' + (store.customPlan ? 'Ajustar' : 'Crear') + '</span></button>' +
      (store.customPlan ? '<button class="settings-row" type="button" data-action="plan-original-ask"><span class="sr-icon">' + I.arrow + '</span><span class="sr-main"><strong>Volver al plan original</strong><small>Vuelve al plan de 8 semanas de la etapa 1.</small></span></button>' : '') +
      '</div></div>' +

      '<div class="settings-group"><h2>Bienestar</h2><div class="settings-card">' +
      '<div class="settings-row"><span class="sr-icon">' + I.drop + '</span><span class="sr-main"><strong>Meta de agua</strong><small>Momo te recuerda sin presionar. Se reinicia cada día.</small></span>' +
      '<select class="input" style="width:112px;min-height:38px;padding:6px 8px;font-size:12px" data-setting="waterGoal" aria-label="Meta de agua">' +
      [1500, 2000, 2500, 3000].map((v) => '<option value="' + v + '"' + (Number(s.waterGoal || 2000) === v ? ' selected' : '') + '>' + v + ' ml</option>').join('') +
      '</select></div>' +
      '<a class="settings-row" href="#/bienestar"><span class="sr-icon">' + I.heart + '</span><span class="sr-main"><strong>Ir a Bienestar</strong><small>Agua, respiración, pausas, ánimo y diario.</small></span></a>' +
      '</div></div>' +

      '<div class="settings-group" id="reminders"><h2>Recordatorios</h2><div class="settings-card">' +
      '<button class="settings-row" type="button" data-action="export-ics"><span class="sr-icon">' + I.calendar + '</span><span class="sr-main"><strong>Añadir rutina al calendario</strong><small>La forma más constante: ' + calendarEventCount(plan) + ' eventos semanales durante ' + plan.weeks + ' semanas, con aviso 30 min antes.</small></span><span class="sr-value">.ics</span></button>' +
      '<button class="settings-row" type="button" data-action="enable-notifications"><span class="sr-icon">' + I.bell + '</span><span class="sr-main"><strong>Avisos de Momo</strong><small>Momo te avisa mientras Pulso esté abierta. Para avisos siempre, usa el calendario.</small></span><span class="sr-value">' + esc(notifState) + '</span></button>' +
      (installed
        ? '<div class="settings-row"><span class="sr-icon">' + I.check + '</span><span class="sr-main"><strong>Pulso instalada</strong><small>Ya se abre como una app en este dispositivo y funciona sin internet.</small></span><span class="sr-value">Activa</span></div>'
        : canInstall
          ? '<button class="settings-row" type="button" data-action="install-app"><span class="sr-icon">' + I.download + '</span><span class="sr-main"><strong>Instalar Pulso</strong><small>Se abre como una app, sin barra del navegador y sin internet.</small></span><span class="sr-value">Instalar</span></button>'
          : '<div class="settings-row"><span class="sr-icon">' + I.download + '</span><span class="sr-main"><strong>Instalar Pulso</strong><small>' + (isIOS ? 'En iPhone: Compartir → Añadir a pantalla de inicio.' : swReady ? 'Abre el menú del navegador y elige “Instalar app”.' : 'Necesitas abrirla desde un servidor o hosting.') + '</small></span></div>') +
      '</div></div>' +

      '<div class="settings-group"><h2>Sesión</h2><div class="settings-card">' +
      '<div class="settings-row"><span class="sr-main"><strong>Sonido del temporizador</strong><small>Un aviso al terminar cada descanso.</small></span><label class="switch"><input type="checkbox" aria-label="Sonido del temporizador" ' + (s.sound ? 'checked' : '') + ' data-setting="sound"><span></span></label></div>' +
      '<div class="settings-row"><span class="sr-main"><strong>Vibración</strong><small>Si tu teléfono lo permite.</small></span><label class="switch"><input type="checkbox" aria-label="Vibración" ' + (s.vibrate ? 'checked' : '') + ' data-setting="vibrate"><span></span></label></div>' +
      '</div></div>' +

      '<div class="settings-group"><h2>Datos</h2><div class="settings-card">' +
      '<button class="settings-row" type="button" data-action="export-json"><span class="sr-icon">' + I.download + '</span><span class="sr-main"><strong>Descargar respaldo</strong><small>Todo tu historial en un archivo .json.</small></span></button>' +
      '<button class="settings-row" type="button" data-action="import-trigger"><span class="sr-icon">' + I.upload + '</span><span class="sr-main"><strong>Restaurar respaldo</strong><small>Reemplaza los datos actuales por un archivo guardado.</small></span></button>' +
      '<button class="settings-row" type="button" data-action="reset-ask"><span class="sr-icon" style="background:var(--berry-wash)">' + I.x + '</span><span class="sr-main"><strong>Borrar todo</strong><small>Empieza de cero. No se puede deshacer.</small></span></button>' +
      '</div></div>' +
      '<input type="file" id="import-file" accept="application/json,.json" hidden>' +

      '<div class="settings-group"><h2>Acerca de</h2><div class="settings-card"><div class="settings-row"><span class="sr-icon">' + I.info + '</span><span class="sr-main"><strong>Pulso · entrenamiento y bienestar</strong><small>Plan, hidratación, pausas y diario con Momo. Sin evaluación médica ni terapia. Tus datos viven en este dispositivo. Demos: free-exercise-db (dominio público).</small></span></div><a class="settings-row" href="privacidad.html"><span class="sr-icon">' + I.shield + '</span><span class="sr-main"><strong>Privacidad</strong><small>Cómo se guardan tus datos y qué no hace la app.</small></span></a></div></div>' +
      '<div class="about-note" style="text-align:center;margin-top:22px">Hecho para acompañarte, no para exigirte.</div>';

    setTab(null);
    window.scrollTo(0, 0);
  }

  /* ---------------- onboarding ---------------- */

  const ONBOARD_KEY = 'pulso.onboarding.v1';
  let onboardingStep = 0;
  let onboardingDraft = null;
  let onboardingPreview = null;

  const ONBOARD_STEPS = [
    {
      key: 'welcome',
      title: 'Vamos a armarte un plan a tu medida',
      sub: 'Un plan de 8 semanas con tus días, tu tiempo y tu equipo. Sin rutinas genéricas.',
      why: 'La mejor rutina es la que puedes sostener. Por eso primero te pregunto, después armo.'
    },
    {
      key: 'goal',
      title: '¿Qué quieres conseguir?',
      sub: 'Esto define el énfasis del plan, no promete resultados mágicos.',
      why: 'Un objetivo claro permite elegir mejor la frecuencia, el volumen y el cardio.'
    },
    {
      key: 'experience',
      title: '¿Cuánta experiencia tienes?',
      sub: 'Así calibro la dificultad, las series y los ejercicios.',
      why: 'Las personas nuevas se benefician de 2–3 sesiones full-body; con experiencia se puede repartir más el volumen.'
    },
    {
      key: 'days',
      title: '¿Cuántos días puedes entrenar?',
      sub: 'Mejor 3 días que puedas cumplir que 6 que no.',
      why: 'La constancia manda. La OMS recomienda fuerza al menos 2 días por semana; ACSM suma que entrenar todos los grupos 2+ veces pesa más que un plan perfecto.'
    },
    {
      key: 'time',
      title: '¿Cuánto tiempo real tienes por sesión?',
      sub: 'Ajusto el número de ejercicios y los descansos a ese tiempo.',
      why: 'Con 20 minutos alcanza para 4 ejercicios bien hechos; con 60 puedes sumar accesorios y más series.'
    },
    {
      key: 'weekdays',
      title: '¿Qué días te acomodan?',
      sub: 'Elige exactamente los días que quieres entrenar. Los demás serán descanso.',
      why: 'Los días fijos hacen que la rutina sea más fácil de cumplir y de recordar.'
    },
    {
      key: 'equipment',
      title: '¿Qué tienes en casa?',
      sub: 'Solo voy a usar el equipo que marques. El peso corporal siempre está disponible.',
      why: 'Bandas, barra y peso corporal son efectivos para fuerza e hipertrofia; no necesitas un gimnasio.'
    },
    {
      key: 'focus',
      title: '¿Qué quieres priorizar?',
      sub: 'Hasta 3 zonas. El resto se mantiene equilibrado.',
      why: 'Puedo dar más volumen a tus prioridades sin descuidar el resto del cuerpo.'
    },
    {
      key: 'limitations',
      title: '¿Alguna molestia o lesión?',
      sub: 'Voy a evitar los movimientos que más cargan esa zona. Esto no reemplaza una evaluación médica.',
      why: 'Si algo duele, la mejor decisión es adaptar el ejercicio o consultar a un profesional. Nunca entrenar a través del dolor.'
    },
    {
      key: 'cardio',
      title: '¿Qué cardio prefieres?',
      sub: 'Para el trabajo aeróbico y los días suaves.',
      why: 'La OMS recomienda 150–300 min de actividad moderada por semana; caminar y el stepper cuentan.'
    },
    {
      key: 'schedule',
      title: '¿Cuándo empezamos?',
      sub: 'Elige la fecha y la hora del recordatorio.',
      why: 'El plan empieza el lunes de la semana que elijas. El calendario puede avisarte 30 minutos antes de cada sesión.'
    },
    {
      key: 'review',
      title: 'Tu plan está listo',
      sub: 'Revisa la propuesta y créala. Puedes ajustar todo después.',
      why: ''
    }
  ];

  function defaultDaysFor(n) {
    const map = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5] };
    return (map[n] || map[3]).slice();
  }

  function defaultOnboardingDraft() {
    return {
      name: store.settings.name || '',
      goal: 'recomp',
      experience: 'new',
      days: 3,
      time: 45,
      weekdays: [1, 3, 5],
      equipment: ['body', 'band', 'bar', 'stepper'],
      focus: ['glutes', 'back', 'arms'],
      limitations: [],
      cardio: 'stepper',
      startDate: store.settings.startDate || defaultStart(),
      reminderTime: store.settings.reminderTime || '18:30',
      step: 0
    };
  }

  function normalizeDraft(input) {
    const d = Object.assign(defaultOnboardingDraft(), input || {});
    d.days = [2, 3, 4, 5].indexOf(Number(d.days)) >= 0 ? Number(d.days) : 3;
    d.time = [20, 30, 45, 60].indexOf(Number(d.time)) >= 0 ? Number(d.time) : 45;
    d.equipment = Array.isArray(d.equipment) ? Array.from(new Set(d.equipment)) : ['body'];
    if (d.equipment.indexOf('body') < 0) d.equipment.push('body');
    d.focus = Array.isArray(d.focus) ? d.focus.slice(0, 3) : ['glutes', 'back', 'arms'];
    d.limitations = Array.isArray(d.limitations)
      ? d.limitations.filter((x) => ['knee', 'back', 'shoulder'].indexOf(x) >= 0)
      : [];
    d.weekdays = Array.isArray(d.weekdays)
      ? Array.from(new Set(d.weekdays.map(Number).filter((x) => x >= 0 && x <= 6)))
      : [];
    if (d.weekdays.length !== d.days) d.weekdays = defaultDaysFor(d.days);
    d.startDate = d.startDate ? iso(startOfWeek(parseISO(d.startDate))) : defaultStart();
    d.reminderTime = /^\d{2}:\d{2}$/.test(d.reminderTime) ? d.reminderTime : '18:30';
    d.step = Number(d.step) || 0;
    return d;
  }

  function saveOnboardingDraft() {
    if (!onboardingDraft) return;
    onboardingDraft.step = onboardingStep;
    try {
      localStorage.setItem(ONBOARD_KEY, JSON.stringify(onboardingDraft));
    } catch (e) {}
  }

  function clearOnboardingDraft() {
    try { localStorage.removeItem(ONBOARD_KEY); } catch (e) {}
    onboardingDraft = null;
    onboardingPreview = null;
  }

  function ensureOnboardingDraft() {
    if (!onboardingDraft) {
      try {
        const raw = JSON.parse(localStorage.getItem(ONBOARD_KEY) || 'null');
        if (raw) onboardingDraft = normalizeDraft(raw);
      } catch (e) {}
    }
    if (!onboardingDraft) onboardingDraft = normalizeDraft({});
    onboardingStep = Math.min(Math.max(Number(onboardingDraft.step) || 0, 0), ONBOARD_STEPS.length - 1);
  }

  function startOnboarding() {
    const existing = store.customPlan && store.customPlan.answers ? store.customPlan.answers : null;
    onboardingDraft = normalizeDraft(existing || {});
    onboardingDraft.startDate = store.settings.startDate || onboardingDraft.startDate;
    onboardingDraft.reminderTime = store.settings.reminderTime || onboardingDraft.reminderTime;
    onboardingStep = 0;
    onboardingPreview = null;
    saveOnboardingDraft();
    go('#/onboarding');
  }

  function onboardingValid(step) {
    if (!step) return false;
    switch (step.key) {
      case 'welcome': return true;
      case 'goal': return !!onboardingDraft.goal;
      case 'experience': return !!onboardingDraft.experience;
      case 'days': return !!onboardingDraft.days;
      case 'time': return !!onboardingDraft.time;
      case 'weekdays': return onboardingDraft.weekdays.length === onboardingDraft.days;
      case 'equipment': return onboardingDraft.equipment.indexOf('body') >= 0;
      case 'focus': return onboardingDraft.focus.length >= 1 && onboardingDraft.focus.length <= 3;
      case 'limitations': return true;
      case 'cardio': return !!onboardingDraft.cardio;
      case 'schedule': return !!onboardingDraft.startDate && !!onboardingDraft.reminderTime;
      case 'review': return true;
      default: return true;
    }
  }

  function singleCards(key, options, value) {
    return '<div class="onboard-options">' + options.map((o) =>
      '<button class="opt-card' + (value === o.value ? ' is-on' : '') + '" type="button" data-action="ob-single" data-key="' + key + '" data-value="' + esc(o.value) + '" aria-pressed="' + (value === o.value) + '">' +
      '<span class="opt-emoji" aria-hidden="true">' + o.emoji + '</span>' +
      '<span class="opt-main"><strong>' + esc(o.title) + '</strong><small>' + esc(o.sub) + '</small></span>' +
      '<span class="opt-check" aria-hidden="true">' + I.check + '</span></button>').join('') + '</div>';
  }

  function compactCards(key, options, value) {
    return '<div class="opt-grid">' + options.map((o) =>
      '<button class="opt-card opt-compact' + (Number(value) === Number(o.value) ? ' is-on' : '') + '" type="button" data-action="ob-single" data-key="' + key + '" data-value="' + o.value + '" aria-pressed="' + (Number(value) === Number(o.value)) + '">' +
      '<strong>' + o.value + '</strong><small>' + esc(o.sub) + '</small></button>').join('') + '</div>';
  }

  function chipOptions(key, options, selected, fixedValue) {
    return '<div class="chip-select">' + options.map((o) => {
      const on = fixedValue && fixedValue === o.value ? true : selected.indexOf(o.value) >= 0;
      return '<button class="chip-option' + (on ? ' is-on' : '') + (fixedValue === o.value ? ' is-fixed' : '') + '" type="button" data-action="ob-multi" data-key="' + key + '" data-value="' + esc(o.value) + '" aria-pressed="' + on + '">' +
        '<span class="chip-check" aria-hidden="true">' + I.check + '</span><span>' + o.emoji + ' ' + esc(o.title) + '</span></button>';
    }).join('') + '</div>';
  }

  function dayPicker() {
    const order = [1, 2, 3, 4, 5, 6, 0];
    return '<div class="day-picker">' + order.map((dow) =>
      '<button class="day-opt' + (onboardingDraft.weekdays.indexOf(dow) >= 0 ? ' is-on' : '') + '" type="button" data-action="ob-day" data-value="' + dow + '" aria-pressed="' + (onboardingDraft.weekdays.indexOf(dow) >= 0) + '">' + DOW_TINY[(dow + 6) % 7] + '</button>').join('') + '</div>' +
      '<p class="onboard-count">' + onboardingDraft.weekdays.length + ' de ' + onboardingDraft.days + ' días elegidos</p>';
  }

  function onboardingBody(step) {
    const d = onboardingDraft;
    if (step.key === 'welcome') {
      return '<div class="onboard-momo">' + momoSvg('cheer', 'momo-onboard') +
        '<div class="momo-bubble"><strong>Momo dice</strong><span id="ob-momo-line">' +
        (d.name ? '¡Hola, ' + esc(d.name.trim()) + '! Soy Momo. Qué lindo tenerte aquí.' : 'Vamos a armar algo que puedas sostener. Sin culpa y a tu ritmo.') +
        '</span></div></div>' +
        '<div class="field-row"><label for="ob-name">Tu nombre (opcional)</label><input class="input onboard-name" id="ob-name" type="text" data-ob="name" value="' + esc(d.name) + '" placeholder="Para saludarte" autocomplete="given-name"></div>' +
        '<p class="onboard-note">Son 12 pasos cortos, unos 2 minutos. Puedes cambiar todo después desde Plan.</p>' +
        '<div style="margin-top:16px"><button class="text-link" type="button" data-action="ob-skip">' + (store.customPlan ? 'Salir sin cambiar' : 'Prefiero seguir con el plan original') + '</button></div>';
    }
    if (step.key === 'goal') {
      return singleCards('goal', [
        { value: 'recomp', emoji: '🔥', title: 'Recomposición y fuerza', sub: 'Ganar fuerza, tono y hábitos sostenibles.' },
        { value: 'glutes', emoji: '🍑', title: 'Glúteos y piernas', sub: 'Más foco en glúteos, piernas y cadena posterior.' },
        { value: 'fat', emoji: '⚡', title: 'Perder grasa', sub: 'Fuerza + cardio suave, sin dietas extremas.' },
        { value: 'health', emoji: '🌿', title: 'Salud y energía', sub: 'Moverte mejor, más energía y constancia.' }
      ], d.goal);
    }
    if (step.key === 'experience') {
      return singleCards('experience', [
        { value: 'new', emoji: '🌱', title: 'Nueva o volviendo', sub: 'Menos de 3 meses o después de un parate largo.' },
        { value: 'some', emoji: '🔁', title: 'Algo de experiencia', sub: '3–12 meses entrenando con cierta regularidad.' },
        { value: 'inter', emoji: '💪', title: 'Con experiencia', sub: 'Más de un año y técnica estable.' }
      ], d.experience);
    }
    if (step.key === 'days') {
      return compactCards('days', [
        { value: 2, sub: 'mínimo efectivo' },
        { value: 3, sub: 'equilibrio' },
        { value: 4, sub: 'más foco' },
        { value: 5, sub: 'exigente' }
      ], d.days) + '<p class="onboard-note">Si eliges 4 o 5, el plan puede incluir cardio o movilidad además de la fuerza.</p>';
    }
    if (step.key === 'time') {
      return compactCards('time', [
        { value: 20, sub: 'exprés' },
        { value: 30, sub: 'corto' },
        { value: 45, sub: 'cómodo' },
        { value: 60, sub: 'completo' }
      ], d.time) + '<p class="onboard-note">El tiempo incluye el calentamiento. La app calcula la duración de cada sesión.</p>';
    }
    if (step.key === 'weekdays') {
      return dayPicker();
    }
    if (step.key === 'equipment') {
      return chipOptions('equipment', [
        { value: 'body', emoji: '🧘', title: 'Peso corporal' },
        { value: 'band', emoji: '🎗️', title: 'Bandas' },
        { value: 'bar', emoji: '🏋️', title: 'Barra y discos' },
        { value: 'dumbbell', emoji: '🏋️‍♀️', title: 'Mancuernas' },
        { value: 'chair', emoji: '🪑', title: 'Silla o banco' },
        { value: 'stepper', emoji: '👟', title: 'Mini stepper' }
      ], d.equipment, 'body') + '<p class="onboard-note">El peso corporal siempre está. Marca solo lo que tengas; si algo falta, el plan busca una alternativa.</p>';
    }
    if (step.key === 'focus') {
      return chipOptions('focus', [
        { value: 'glutes', emoji: '🍑', title: 'Glúteos' },
        { value: 'legs', emoji: '🦵', title: 'Piernas' },
        { value: 'back', emoji: '🧗', title: 'Espalda' },
        { value: 'arms', emoji: '💪', title: 'Brazos' },
        { value: 'core', emoji: '🧠', title: 'Core' },
        { value: 'shoulders', emoji: '🫱', title: 'Hombros' },
        { value: 'cardio', emoji: '❤️', title: 'Cardio' }
      ], d.focus, null) + '<p class="onboard-count">' + d.focus.length + ' de 3 prioridades</p>';
    }
    if (step.key === 'limitations') {
      const chips = [
        { value: 'none', emoji: '✅', title: 'Ninguna', on: d.limitations.length === 0 },
        { value: 'knee', emoji: '🦵', title: 'Rodillas', on: d.limitations.indexOf('knee') >= 0 },
        { value: 'back', emoji: '🧍', title: 'Espalda baja', on: d.limitations.indexOf('back') >= 0 },
        { value: 'shoulder', emoji: '🫱', title: 'Hombros', on: d.limitations.indexOf('shoulder') >= 0 }
      ];
      return '<div class="chip-select">' + chips.map((o) =>
        '<button class="chip-option' + (o.on ? ' is-on' : '') + '" type="button" data-action="ob-multi" data-key="limitations" data-value="' + o.value + '" aria-pressed="' + o.on + '">' +
        '<span class="chip-check" aria-hidden="true">' + I.check + '</span><span>' + o.emoji + ' ' + esc(o.title) + '</span></button>').join('') + '</div>' +
        '<p class="onboard-note">Si duele al moverte, detente. Una molestia persistente merece una evaluación profesional.</p>';
    }
    if (step.key === 'cardio') {
      return singleCards('cardio', [
        { value: 'stepper', emoji: '👟', title: 'Mini stepper', sub: 'Bajo impacto y fácil de dosificar.' },
        { value: 'walk', emoji: '🚶', title: 'Caminata', sub: 'Al aire libre o en cinta, a ritmo cómodo.' },
        { value: 'both', emoji: '🔀', title: 'Ambos', sub: 'Alterno stepper y caminata.' },
        { value: 'none', emoji: '🚫', title: 'Sin cardio extra', sub: 'Solo fuerza y movilidad.' }
      ], d.cardio);
    }
    if (step.key === 'schedule') {
      return '<div class="field-row"><label for="ob-start">Inicio de la etapa</label><input class="input" id="ob-start" type="date" data-ob="startDate" value="' + esc(d.startDate) + '"></div>' +
        '<div class="field-row"><label for="ob-time">Hora del recordatorio</label><input class="input" id="ob-time" type="time" data-ob="reminderTime" value="' + esc(d.reminderTime) + '"></div>' +
        '<p class="onboard-note">La semana 1 empieza el lunes de la fecha elegida. El calendario puede avisarte 30 min antes.</p>';
    }
    if (step.key === 'review') {
      return onboardingReview();
    }
    return '';
  }

  function onboardingReview() {
    if (!window.PulsoPlanner) return '<p class="onboard-note">No se pudo cargar el generador de planes.</p>';
    const plan = window.PulsoPlanner.buildPlan(onboardingDraft, { seed: 'p' + Date.now().toString(36) });
    onboardingPreview = plan;
    const strengths = plan.schedule.filter((r) => plan.sessions[r.sessionId] && plan.sessions[r.sessionId].kind === 'strength').length;
    const extras = plan.schedule.length - strengths;
    const days = plan.schedule.map((r) => {
      const s = plan.sessions[r.sessionId];
      if (!s) return '';
      return '<div class="review-day"><span class="rd-day">' + DOW_TINY[(r.dow + 6) % 7] + '</span><strong>' + esc(s.name) + '</strong><span>' + s.exercises.length + ' ej · ' + esc(s.duration) + '</span></div>';
    }).join('');

    return '<div class="summary-grid" style="margin-top:0"><div class="sg"><strong>' + plan.answers.days + '</strong><span>días/semana</span></div>' +
      '<div class="sg"><strong>' + strengths + '</strong><span>de fuerza</span></div>' +
      '<div class="sg"><strong>' + plan.answers.time + '</strong><span>min/sesión</span></div></div>' +
      '<div class="review-card card" style="margin-bottom:12px"><div class="chart-top"><strong>Tu semana</strong><span>' + esc(plan.focusLabel) + '</span></div>' +
      '<div class="review-days">' + (days || '<p class="onboard-note">Sin sesiones: revisa tu equipo y limitaciones.</p>') + '</div></div>' +
      '<div class="chart-card card"><div class="chart-top"><strong>Por qué te propongo esto</strong><span>' + (extras ? strengths + ' fuerza + ' + extras + ' extra' : strengths + ' fuerza') + '</span></div>' +
      '<ul class="review-rationale">' + (plan.rationale || []).slice(0, 5).map((r) => '<li>' + esc(r) + '</li>').join('') + '</ul></div>' +
      '<details class="disclosure"><summary>Fuentes y criterios</summary><div class="disclosure-body"><p>Reglas basadas en actividad física y fuerza de la OMS, el position stand de ACSM 2026 y revisiones de entrenamiento en casa y glúteos.</p><div class="source-list">' +
      plan.sources.map((s) => '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + '</a>').join('') + '</div></div></details>' +
      '<p class="onboard-note">Puedes ajustar días, equipo y foco después desde Plan → Ajustar. Tus registros se mantienen.</p>' +
      '<div style="margin-top:12px"><button class="text-link" type="button" data-action="ob-skip">Salir sin cambiar</button></div>';
  }

  function renderOnboarding() {
    ensureOnboardingDraft();
    document.body.classList.remove('in-session');
    document.body.classList.add('in-onboarding');
    app.classList.add('is-onboarding');
    app.classList.remove('is-session');
    document.body.classList.remove('locked');

    onboardingStep = Math.min(Math.max(onboardingStep, 0), ONBOARD_STEPS.length - 1);
    const step = ONBOARD_STEPS[onboardingStep];
    const pct = Math.round((onboardingStep / (ONBOARD_STEPS.length - 1)) * 100);
    const valid = onboardingValid(step);
    const backBtn = '<button class="btn btn-line btn-back' + (onboardingStep > 0 ? '' : ' is-ghost') + '" type="button" data-action="ob-back"' +
      (onboardingStep > 0 ? '' : ' disabled aria-hidden="true" tabindex="-1"') + '>Atrás</button>';
    const footer = '<div class="onboard-actions">' +
      backBtn +
      '<button class="btn btn-berry" type="button" data-action="' + (step.key === 'review' ? 'ob-finish' : 'ob-next') + '"' + (valid ? '' : ' disabled') + '>' + (step.key === 'review' ? 'Crear mi plan' : step.key === 'welcome' ? 'Empezar' : 'Siguiente') + '</button></div>';

    app.innerHTML = '<div class="onboard">' +
      '<header class="onboard-top"><span class="brand"><span class="brand-mark"></span>Pulso</span>' +
      (step.key === 'review' ? '' : '<button class="onboard-skip" type="button" data-action="ob-skip">' + (store.customPlan ? 'Salir' : 'Saltar') + '</button>') +
      '</header>' +
      '<div class="onboard-progress"><div class="track"><div class="fill" style="width:' + pct + '%"></div></div><span class="onboard-step">' + (onboardingStep + 1) + ' / ' + ONBOARD_STEPS.length + '</span></div>' +
      '<h1 class="onboard-title">' + esc(step.title) + '</h1>' +
      '<p class="onboard-sub">' + esc(step.sub) + '</p>' +
      (step.why ? '<div class="onboard-why">' + I.info + '<span>' + esc(step.why) + '</span></div>' : '') +
      onboardingBody(step) +
      footer +
      '</div>';
    setTab(null);
    window.scrollTo(0, 0);
  }

  function skipOnboarding() {
    store.settings.onboarded = true;
    saveStore();
    clearOnboardingDraft();
    go('#/hoy');
    toast(store.customPlan ? 'Seguimos con tu plan actual.' : 'Seguimos con el plan original. Puedes personalizarlo cuando quieras.');
  }

  function finishOnboarding() {
    if (!window.PulsoPlanner) {
      toast('No se pudo cargar el generador de planes.');
      return;
    }
    const plan = onboardingPreview || window.PulsoPlanner.buildPlan(onboardingDraft, { seed: 'p' + Date.now().toString(36) });
    if (store.customPlan) {
      store.planArchive = [store.customPlan].concat(store.planArchive || []).slice(0, 3);
    }
    store.customPlan = plan;
    store.settings.onboarded = true;
    store.settings.startDate = plan.answers.startDate || onboardingDraft.startDate;
    store.settings.reminderTime = plan.answers.reminderTime || onboardingDraft.reminderTime;
    if (plan.answers.name) store.settings.name = plan.answers.name;
    saveStore();
    clearOnboardingDraft();
    go('#/hoy');
    celebrate();
    const startTxt = fmtShort(parseISO(store.settings.startDate));
    toast(store.settings.name
      ? '¡Hola, ' + store.settings.name + '! Soy Momo. Tu plan empieza el ' + startTxt + '.'
      : 'Plan personalizado listo. Tu semana 1 empieza el ' + startTxt + '.');
  }

  function askPlanOriginal() {
    openConfirm('¿Volver al plan original?', 'Tu plan personalizado quedará archivado y volverás al plan de 8 semanas de la etapa 1. Tus registros se mantienen.', 'plan-original', 'Volver al original');
  }

  function applyPlanOriginal() {
    if (store.customPlan) {
      store.planArchive = [store.customPlan].concat(store.planArchive || []).slice(0, 3);
      store.customPlan = null;
    }
    store.settings.onboarded = true;
    saveStore();
    closeSheet();
    go('#/plan');
    toast('Estás de vuelta en el plan original.');
  }

  /* ---------------- hojas (sheets) ---------------- */

  let overlayType = null;

  function openSheet(html) {
    if (timerState && !timerState.done) minimizeTimer();
    overlayType = 'sheet';
    overlayRoot.innerHTML = '<div class="scrim" data-action="close-sheet"></div><section class="sheet" role="dialog" aria-modal="true">' +
      '<div class="sheet-handle"></div>' + html + '</section>';
    document.body.classList.add('locked');
  }

  function closeSheet() {
    if (overlayType !== 'sheet') return;
    overlayType = null;
    overlayRoot.innerHTML = '';
    document.body.classList.remove('locked');
  }

  function sheetHead(title, sub) {
    return '<div class="sheet-head"><div><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' +
      '<button class="sheet-close" type="button" data-action="close-sheet" aria-label="Cerrar">' + I.x + '</button></div>';
  }

  function openFinishSheet() {
    if (!current) return;
    const log = logFor(current.date, current.id, true);
    const total = activePlannedSets(current.session, current.week, log);
    const done = doneSets(log, current.session);
    let volume = 0;
    current.session.exercises.forEach((ex) => {
      const e = log.exercises[ex.id];
      if (!e || e.skipped) return;
      (e.sets || []).forEach((set) => {
        if (!set.done) return;
        const load = Number(set.load) || 0;
        const reps = Number(set.reps) || 0;
        if (ex.load === 'bar' || ex.load === 'dumbbell') volume += load * reps;
      });
    });
    const energyBtns = [1, 2, 3, 4, 5].map((v) =>
      '<button type="button" data-action="energy" data-target="after" data-value="' + v + '" class="' + (log.energyAfter === v ? 'is-on' : '') + '">' + v + '</button>').join('');

    openSheet(sheetHead(log.completed ? 'Editar cierre' : 'Sesión lista', current.session.name + ' · ' + fmtShort(parseISO(current.date))) +
      '<div class="summary-grid"><div class="sg"><strong>' + done + '</strong><span>de ' + total + ' series</span></div>' +
      '<div class="sg"><strong>' + Math.round(volume) + '</strong><span>kg movidos</span></div>' +
      '<div class="sg"><strong>' + current.session.exercises.length + '</strong><span>ejercicios</span></div></div>' +
      '<div class="field-row"><span class="field-label">Energía después (1–5)</span><div class="energy-btns" style="margin:0">' + energyBtns + '</div></div>' +
      '<div class="field-row"><label for="session-notes">Notas de la sesión</label><textarea class="input" id="session-notes" placeholder="Técnica, molestias, algo que quieras recordar…">' + esc(log.notes || '') + '</textarea></div>' +
      '<div class="form-actions"><button class="btn btn-line" type="button" data-action="close-sheet">Seguir</button>' +
      '<button class="btn btn-berry" type="button" data-action="save-session">' + I.check + 'Guardar sesión</button></div>');
  }

  function openMeasureSheet() {
    const today = iso(new Date());
    openSheet(sheetHead('Nueva medición', 'Cada 4 semanas, sin apretar la cinta') +
      '<div class="field-row"><label for="m-date">Fecha</label><input class="input" type="date" id="m-date" value="' + today + '"></div>' +
      '<div class="field-row two">' +
      '<div><label class="field-label" for="m-waist">Cintura</label><div class="unit-input"><input class="input" type="number" inputmode="decimal" step="0.1" id="m-waist" placeholder="—"><span>cm</span></div></div>' +
      '<div><label class="field-label" for="m-hip">Cadera</label><div class="unit-input"><input class="input" type="number" inputmode="decimal" step="0.1" id="m-hip" placeholder="—"><span>cm</span></div></div>' +
      '</div><div class="field-row two">' +
      '<div><label class="field-label" for="m-thigh">Muslo</label><div class="unit-input"><input class="input" type="number" inputmode="decimal" step="0.1" id="m-thigh" placeholder="—"><span>cm</span></div></div>' +
      '<div><label class="field-label" for="m-arm">Brazo</label><div class="unit-input"><input class="input" type="number" inputmode="decimal" step="0.1" id="m-arm" placeholder="—"><span>cm</span></div></div>' +
      '</div>' +
      '<div class="form-actions"><button class="btn btn-line" type="button" data-action="close-sheet">Cancelar</button><button class="btn btn-berry" type="button" data-action="save-measure">Guardar</button></div>');
  }

  function openJournalSheet() {
    openSheet(sheetHead('Nueva nota', fmtLong(new Date())) +
      '<div class="field-row"><span class="field-label">¿Cómo te sientes?</span><div class="mood-row" id="mood-row">' +
      MOODS.map((m, i) => '<button type="button" data-action="pick-mood" data-mood="' + m.e + '" class="' + (i === 2 ? 'is-on' : '') + '" aria-label="' + m.label + '">' + m.e + '</button>').join('') +
      '</div></div>' +
      '<div class="field-row"><label for="j-text">Nota</label><textarea class="input" id="j-text" placeholder="¿Qué quieres recordar de hoy?"></textarea></div>' +
      '<div class="form-actions"><button class="btn btn-line" type="button" data-action="close-sheet">Cancelar</button><button class="btn btn-berry" type="button" data-action="save-journal">Guardar nota</button></div>');
  }

  function openConfirm(title, text, action, label) {
    openSheet(sheetHead(title) +
      '<p style="font-size:13.5px;line-height:1.5;color:var(--ink-soft);margin-bottom:8px">' + esc(text) + '</p>' +
      '<div class="form-actions"><button class="btn btn-line" type="button" data-action="close-sheet">Cancelar</button>' +
      '<button class="btn btn-berry" type="button" data-action="' + action + '">' + esc(label) + '</button></div>');
  }

  function openResetAsk() {
    openConfirm('¿Borrar todo?', 'Se eliminarán tu historial, medidas y notas de este dispositivo. Descarga un respaldo antes si quieres conservarlo.', 'reset-data', 'Sí, borrar todo');
  }

  /* ---------------- temporizador ---------------- */

  let timerState = null;
  let timerInt = null;
  let wakeLock = null;
  let audioCtx = null;

  function timeToMin(t) {
    const p = String(t || '18:30').split(':').map(Number);
    return (p[0] || 0) * 60 + (p[1] || 0);
  }

  function startTimer(seconds, label) {
    clearInterval(timerInt);
    timerState = {
      total: seconds,
      remaining: seconds,
      endAt: Date.now() + seconds * 1000,
      running: true,
      done: false,
      label: label || 'Descanso'
    };
    requestWakeLock();
    primeAudio();
    renderTimerModal();
    timerInt = setInterval(tick, 250);
    tick();
  }

  function tick() {
    if (!timerState || !timerState.running) return;
    const rem = Math.max(0, Math.ceil((timerState.endAt - Date.now()) / 1000));
    timerState.remaining = rem;
    updateTimerUI();
    if (rem <= 0) finishTimer();
  }

  function finishTimer() {
    if (!timerState) return;
    timerState.running = false;
    timerState.done = true;
    timerState.remaining = 0;
    clearInterval(timerInt);
    updateTimerUI();
    beep(3);
    if (store.settings.vibrate && navigator.vibrate) {
      try { navigator.vibrate([180, 90, 180, 90, 260]); } catch (e) {}
    }
    releaseWakeLock();
    if (overlayType === 'timer') renderTimerModal();
    else timerPill.hidden = false;
  }

  function fmtTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m + ':' + pad(s);
  }

  function updateTimerUI() {
    if (!timerState) return;
    const t = timerState.remaining;
    const timeEl = $('#timer-time');
    if (timeEl) timeEl.textContent = fmtTime(t);
    const sub = $('#timer-sub');
    if (sub) sub.textContent = timerState.done ? 'Descanso terminado' : (timerState.running ? timerState.label : 'En pausa');
    const circle = $('#timer-fill');
    if (circle) {
      const r = 92;
      const c = 2 * Math.PI * r;
      circle.setAttribute('stroke-dasharray', c.toFixed(1));
      circle.setAttribute('stroke-dashoffset', (c * (1 - t / timerState.total)).toFixed(1));
    }
    const pillTime = $('#timer-pill-time');
    if (pillTime) pillTime.textContent = fmtTime(t);
    const pillText = $('#timer-pill-text');
    if (pillText) pillText.textContent = timerState.done ? 'Listo' : timerState.label;
    timerPill.hidden = !(timerState.running || timerState.done) || overlayType === 'timer';
  }

  function renderTimerModal() {
    if (!timerState) return;
    overlayType = 'timer';
    const c = 2 * Math.PI * 92;
    const off = c * (1 - timerState.remaining / timerState.total);
    const isPaused = !timerState.running && !timerState.done;
    overlayRoot.innerHTML = '<div class="timer-modal"><div class="scrim" data-action="timer-minimize"></div>' +
      '<div class="timer-panel" role="dialog" aria-modal="true" aria-label="Temporizador de descanso">' +
      '<div class="t-head"><span class="t-label">Descanso</span><button class="timer-close" type="button" data-action="timer-close" aria-label="Cerrar temporizador">' + I.x + '</button></div>' +
      '<div class="timer-dial"><svg width="208" height="208" viewBox="0 0 208 208" aria-hidden="true">' +
      '<circle class="t-track" cx="104" cy="104" r="92" fill="none" stroke-width="9"/>' +
      '<circle id="timer-fill" class="t-fill" cx="104" cy="104" r="92" fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
      '</svg><div class="t-face"><div class="timer-time" id="timer-time">' + fmtTime(timerState.remaining) + '</div>' +
      '<div class="timer-sub" id="timer-sub">' + (timerState.done ? 'Descanso terminado' : timerState.label) + '</div></div></div>' +
      '<div class="timer-actions">' +
      '<button class="btn btn-quiet" type="button" data-action="timer-plus">+15 s</button>' +
      '<button class="btn btn-primary" type="button" data-action="' + (timerState.done ? 'timer-close' : 'timer-pause') + '">' + (timerState.done ? 'Listo' : isPaused ? 'Seguir' : 'Pausa') + '</button>' +
      '<button class="btn btn-quiet" type="button" data-action="timer-skip">Saltar</button>' +
      '</div></div></div>';
    updateTimerUI();
    document.body.classList.add('locked');
  }

  function minimizeTimer() {
    if (!timerState) return;
    overlayType = null;
    overlayRoot.innerHTML = '';
    document.body.classList.remove('locked');
    timerPill.hidden = false;
    updateTimerUI();
  }

  function closeTimer() {
    clearInterval(timerInt);
    timerState = null;
    overlayType = null;
    overlayRoot.innerHTML = '';
    document.body.classList.remove('locked');
    timerPill.hidden = true;
    releaseWakeLock();
  }

  function pauseTimer() {
    if (!timerState) return;
    if (timerState.done) { closeTimer(); return; }
    if (timerState.running) {
      timerState.running = false;
      timerState.remaining = Math.max(0, Math.ceil((timerState.endAt - Date.now()) / 1000));
      clearInterval(timerInt);
      releaseWakeLock();
    } else {
      timerState.running = true;
      timerState.endAt = Date.now() + timerState.remaining * 1000;
      timerInt = setInterval(tick, 250);
      requestWakeLock();
    }
    renderTimerModal();
  }

  function primeAudio() {
    if (!store.settings.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) {}
  }

  function beep(times) {
    if (!store.settings.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      for (let i = 0; i < times; i++) {
        const t0 = audioCtx.currentTime + i * 0.22;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.18);
      }
    } catch (e) {}
  }

  async function requestWakeLock() {
    try {
      if ('wakeLock' in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      }
    } catch (e) {}
  }

  function releaseWakeLock() {
    try {
      if (wakeLock) { wakeLock.release(); wakeLock = null; }
    } catch (e) {}
  }

  /* ---------------- calendario .ics ---------------- */

  function icsTime(d) {
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
  }

  function foldIcs(line) {
    if (line.length <= 73) return line;
    let out = '';
    let rest = line;
    out += rest.slice(0, 73);
    rest = rest.slice(73);
    while (rest.length) {
      out += '\r\n ' + rest.slice(0, 72);
      rest = rest.slice(72);
    }
    return out;
  }

  function icsEsc(s) {
    return String(s == null ? '' : s)
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;');
  }

  function buildICS() {
    const start = parseISO(store.settings.startDate);
    const [hh, mm] = String(store.settings.reminderTime || '18:30').split(':').map(Number);
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Pulso//Entrenamiento en casa//ES',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:Pulso — Mi entrenamiento',
      'X-WR-TIMEZONE:America/Santiago'
    ];

    const plan = activePlan();
    plan.schedule.forEach((item) => {
      const s = plan.sessions[item.sessionId];
      if (!s || s.kind === 'rest') return;
      const offset = (item.dow + 6) % 7;
      const first = addDays(start, offset);
      const dur = s.kind === 'strength' ? 55 : s.kind === 'cardio' ? 30 : s.kind === 'recovery' ? 30 : 20;
      const d1 = new Date(first.getFullYear(), first.getMonth(), first.getDate(), hh || 18, mm || 30);
      const d2 = new Date(d1.getTime() + dur * 60000);
      const exercises = s.exercises.map((e) => e.name + ' · ' + e.sets + ' × ' + e.reps + (e.rest ? ' · ' + e.rest + ' s descanso' : '')).join('\n');
      const desc = s.focus + '.\n\n' + exercises + '\n\nSemanas 1–2: 2 series por ejercicio.\nAbre Pulso para registrar la sesión.';
      lines.push('BEGIN:VEVENT');
      lines.push('UID:pulso-' + s.id + '-' + icsTime(first) + '@pulso.local');
      lines.push('DTSTAMP:' + stamp);
      lines.push('DTSTART:' + icsTime(d1));
      lines.push('DTEND:' + icsTime(d2));
      lines.push('SUMMARY:' + icsEsc('Pulso · ' + s.name + (s.kind === 'optional' ? ' (opcional)' : '')));
      lines.push('DESCRIPTION:' + icsEsc(desc));
      lines.push('LOCATION:' + icsEsc('Casa'));
      lines.push('RRULE:FREQ=WEEKLY;COUNT=8');
      lines.push('STATUS:CONFIRMED');
      lines.push('TRANSP:OPAQUE');
      lines.push('BEGIN:VALARM');
      lines.push('TRIGGER:-PT30M');
      lines.push('ACTION:DISPLAY');
      lines.push('DESCRIPTION:' + icsEsc('Hoy toca ' + s.name + ' · Pulso'));
      lines.push('END:VALARM');
      lines.push('END:VEVENT');
    });

    lines.push('END:VCALENDAR');
    return lines.map(foldIcs).join('\r\n') + '\r\n';
  }

  function download(filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 400);
  }

  function exportICS() {
    download('pulso-rutina.ics', buildICS(), 'text/calendar;charset=utf-8');
    toast('Calendario descargado. Ábrelo para importarlo.');
  }

  function exportJSON() {
    const data = JSON.stringify({ app: 'Pulso', exportedAt: new Date().toISOString(), data: store }, null, 2);
    download('pulso-respaldo-' + iso(new Date()) + '.json', data, 'application/json');
    toast('Respaldo descargado.');
  }

  function importJSON(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = parsed && parsed.data ? parsed.data : parsed;
        if (!incoming || !incoming.settings || !incoming.logs) throw new Error('bad');
        openConfirm('¿Restaurar respaldo?', 'Se reemplazarán tus datos actuales por los del archivo. Asegúrate de que sea el correcto.', 'import-confirm', 'Restaurar');
        pendingImport = incoming;
      } catch (e) {
        toast('Ese archivo no parece un respaldo de Pulso.');
      }
    };
    reader.readAsText(file);
  }

  let pendingImport = null;

  function applyImport() {
    if (!pendingImport) return;
    const base = freshStore();
    const incoming = pendingImport;
    store = {
      version: 1,
      settings: Object.assign(base.settings, incoming.settings || {}),
      logs: incoming.logs || {},
      measures: Array.isArray(incoming.measures) ? incoming.measures : [],
      journal: Array.isArray(incoming.journal) ? incoming.journal : [],
      planArchive: Array.isArray(incoming.planArchive) ? incoming.planArchive : [],
      customPlan: incoming.customPlan || null,
      flags: Object.assign(base.flags, incoming.flags || {})
    };
    pendingImport = null;
    saveStore();
    closeSheet();
    toast('Respaldo restaurado.');
    go('#/hoy');
  }

  /* ---------------- notificaciones ---------------- */

  async function enableNotifications() {
    if (!('Notification' in window)) {
      toast('Este navegador no permite avisos.');
      return;
    }
    let perm = Notification.permission;
    if (perm !== 'granted') perm = await Notification.requestPermission();
    store.settings.notifications = perm === 'granted';
    saveStore();
    if (perm === 'granted') {
      toast('Avisos activados. Momo te avisará bajito.');
      notify('¡Hola! Soy Momo 🐭', 'Te avisaré cuando toque entrenar o cuando valga la pena un vasito de agua. Solo con la app abierta.');
    } else {
      toast('No se activaron los avisos. Puedes usar el calendario.');
    }
    if (location.hash.indexOf('#/ajustes') === 0) renderSettings();
  }

  function notify(title, body) {
    const opts = {
      body: body, tag: 'pulso', renotify: true,
      icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
      vibrate: [60, 40, 90]
    };
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then((reg) => { if (reg.showNotification) reg.showNotification(title, opts); else throw new Error('no sw'); })
        .catch(() => { try { new Notification(title, opts); } catch (e) {} });
    } else {
      try { new Notification(title, opts); } catch (e) {}
    }
  }

  function checkReminders() {
    const s = store.settings;
    if (!s.notifications || !('Notification' in window) || Notification.permission !== 'granted') return;
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    if (mins < timeToMin(s.reminderTime)) return;
    const date = startOfDay(now);
    const sess = sessionFor(date);
    if (sess.kind === 'rest') return;
    const log = logFor(iso(date), sess.id, false);
    if (log && log.completed) return;
    if (store.flags.lastNotified === iso(date)) return;
    store.flags.lastNotified = iso(date);
    saveStore();
    notify('Hoy toca ' + sess.name + ' 🐭', sess.focus + '. Momo te espera cuando puedas.');
  }

  function checkWellnessNudge() {
    const s = store.settings;
    if (!s.notifications || !('Notification' in window) || Notification.permission !== 'granted') return;
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    if (mins < 15 * 60 || mins > 21 * 60) return;
    const key = iso(now);
    if (store.flags.lastWellnessNudge === key) return;
    const water = waterToday();
    const goal = waterGoal();
    const mood = moodToday();
    let title = '';
    let body = '';
    if (water < goal * 0.5) {
      title = 'Momo tiene sed 🐭💧';
      body = 'Llevas ' + fmtNum(water) + ' ml. Un vasito de agua y seguimos.';
    } else if (!mood) {
      title = '¿Cómo estás hoy? 💜';
      body = 'Momo quiere saber cómo te sientes. Un check-in de 5 segundos.';
    } else {
      return;
    }
    store.flags.lastWellnessNudge = key;
    saveStore();
    notify(title, body);
  }

  /* ---------------- acciones ---------------- */

  let moodPicked = '🙂';

  function handleAction(action, d, el) {
    switch (action) {
      case 'start-onboarding':
        startOnboarding();
        break;

      case 'ob-single': {
        ensureOnboardingDraft();
        const key = d.key;
        if (!key) break;
        onboardingDraft[key] = (key === 'days' || key === 'time') ? Number(d.value) : d.value;
        if (key === 'days' && onboardingDraft.weekdays.length !== onboardingDraft.days) {
          onboardingDraft.weekdays = defaultDaysFor(onboardingDraft.days);
        }
        saveOnboardingDraft();
        renderOnboarding();
        break;
      }

      case 'ob-multi': {
        ensureOnboardingDraft();
        const key = d.key;
        const value = d.value;
        if (!key || !value) break;
        if (key === 'equipment') {
          if (value === 'body') break;
          const i = onboardingDraft.equipment.indexOf(value);
          if (i >= 0) onboardingDraft.equipment.splice(i, 1);
          else onboardingDraft.equipment.push(value);
        } else if (key === 'focus') {
          const i = onboardingDraft.focus.indexOf(value);
          if (i >= 0) onboardingDraft.focus.splice(i, 1);
          else {
            if (onboardingDraft.focus.length >= 3) { toast('Máximo 3 prioridades.'); break; }
            onboardingDraft.focus.push(value);
          }
        } else if (key === 'limitations') {
          if (value === 'none') {
            onboardingDraft.limitations = [];
          } else {
            const i = onboardingDraft.limitations.indexOf(value);
            if (i >= 0) onboardingDraft.limitations.splice(i, 1);
            else onboardingDraft.limitations.push(value);
          }
        }
        saveOnboardingDraft();
        renderOnboarding();
        break;
      }

      case 'ob-day': {
        ensureOnboardingDraft();
        const value = Number(d.value);
        const i = onboardingDraft.weekdays.indexOf(value);
        if (i >= 0) {
          onboardingDraft.weekdays.splice(i, 1);
        } else {
          if (onboardingDraft.weekdays.length >= onboardingDraft.days) onboardingDraft.weekdays.shift();
          onboardingDraft.weekdays.push(value);
        }
        saveOnboardingDraft();
        renderOnboarding();
        break;
      }

      case 'ob-next': {
        ensureOnboardingDraft();
        if (!onboardingValid(ONBOARD_STEPS[onboardingStep])) break;
        onboardingStep = Math.min(onboardingStep + 1, ONBOARD_STEPS.length - 1);
        saveOnboardingDraft();
        renderOnboarding();
        break;
      }

      case 'ob-back': {
        ensureOnboardingDraft();
        onboardingStep = Math.max(0, onboardingStep - 1);
        saveOnboardingDraft();
        renderOnboarding();
        break;
      }

      case 'ob-skip':
        skipOnboarding();
        break;

      case 'ob-finish':
        finishOnboarding();
        break;

      case 'plan-original-ask':
        askPlanOriginal();
        break;

      case 'plan-original':
        applyPlanOriginal();
        break;

      case 'water-add': {
        const ml = Number(d.ml) || 0;
        const before = waterToday();
        const goal = waterGoal();
        addWater(ml);
        const after = waterToday();
        const onWell = location.hash.indexOf('#/bienestar') === 0 && location.hash.indexOf('#/bienestar/respirar') !== 0;
        const y = window.scrollY;
        if (onWell) renderBienestar();
        else renderHome();
        window.scrollTo(0, y);
        if (ml > 0 && before < goal && after >= goal) {
          celebrate();
          toast('¡Meta de agua cumplida! Momo está hidratada y feliz.');
        } else {
          toast(ml > 0 ? '+250 ml. Momo está contento.' : 'Ajustado.');
        }
        break;
      }

      case 'mood-checkin': {
        setMood(d.mood);
        const y = window.scrollY;
        renderBienestar();
        window.scrollTo(0, y);
        toast('Momo lo guardó. Gracias por contarme.');
        break;
      }

      case 'breath-open':
        openBreathing(Number(d.minutes) || 3, d.pattern || 'calma', d.mode || 'breathe');
        break;

      case 'breath-start':
        startBreath();
        break;

      case 'breath-pause':
        pauseBreath();
        break;

      case 'breath-stop':
        stopBreath(true, true);
        go('#/bienestar');
        toast('Pausa guardada para cuando quieras.');
        break;

      case 'breath-pattern':
        if (!breathState || breathState.running) break;
        breathState.pattern = d.pattern || 'calma';
        breathState.phaseIndex = 0;
        breathState.phaseLeft = 0;
        breathState.remaining = breathState.minutes * 60;
        breathState.done = false;
        renderBreathing();
        break;

      case 'breath-minutes':
        if (!breathState || breathState.running) break;
        breathState.minutes = [1, 3, 5].indexOf(Number(d.minutes)) >= 0 ? Number(d.minutes) : 3;
        breathState.phaseIndex = 0;
        breathState.phaseLeft = 0;
        breathState.remaining = breathState.minutes * 60;
        breathState.done = false;
        renderBreathing();
        break;

      case 'breath-back':
        stopBreath(true, true);
        go('#/bienestar');
        break;

      case 'back':
        if (history.length > 1) history.back();
        else go('#/hoy');
        break;

      case 'toggle-set': {
        if (!current) break;
        const row = el.closest('.set-row');
        const idx = Number(row.dataset.set);
        const log = logFor(current.date, current.id, true);
        const e = log.exercises[row.dataset.ex];
        if (!e) break;
        const set = e.sets[idx];
        if (!set) break;
        set.done = !set.done;
        saveStore();
        row.classList.toggle('is-done', set.done);
        row.querySelector('.set-check').setAttribute('aria-pressed', set.done ? 'true' : 'false');
        const card = el.closest('.exercise');
        const all = e.sets.length > 0 && e.sets.every((s) => s.done);
        card.classList.toggle('is-complete', all);
        refreshSessionProgress();
        if (set.done) {
          const ex = current.session.exercises.find((x) => x.id === row.dataset.ex);
          if (ex && ex.rest > 0) startTimer(ex.rest, ex.name + ' · descanso');
        }
        break;
      }

      case 'skip-exercise': {
        if (!current) break;
        const log = logFor(current.date, current.id, true);
        const exId = d.ex;
        const e = log.exercises[exId];
        if (!e) break;
        e.skipped = !e.skipped;
        saveStore();
        const card = el.closest('.exercise');
        card.classList.toggle('is-skipped', e.skipped);
        el.textContent = e.skipped ? 'Saltado' : 'Saltar';
        refreshSessionProgress();
        toast(e.skipped ? 'Ejercicio saltado. Sin culpa.' : 'Ejercicio de vuelta.');
        break;
      }

      case 'energy': {
        if (!current && d.target === 'before') break;
        const v = Number(d.value);
        if (d.target === 'before') {
          const log = logFor(current.date, current.id, true);
          log.energyBefore = log.energyBefore === v ? null : v;
          saveStore();
          $$('.energy-btns button', el.parentElement).forEach((b) => b.classList.toggle('is-on', Number(b.dataset.value) === log.energyBefore));
        } else {
          const log = current ? logFor(current.date, current.id, true) : null;
          if (!log) break;
          log.energyAfter = log.energyAfter === v ? null : v;
          saveStore();
          $$('.energy-btns button', el.parentElement).forEach((b) => b.classList.toggle('is-on', Number(b.dataset.value) === log.energyAfter));
        }
        break;
      }

      case 'open-demo':
        openDemoSheet(d.ex);
        break;

      case 'finish-session':
        openFinishSheet();
        break;

      case 'save-session': {
        if (!current) break;
        const log = logFor(current.date, current.id, true);
        const notes = $('#session-notes');
        if (notes) log.notes = notes.value;
        log.sessionName = current.session.name;
        log.sessionSubtitle = current.session.subtitle;
        log.completed = true;
        log.completedAt = new Date().toISOString();
        saveStore();
        closeSheet();
        celebrate();
        toast(store.settings.name
          ? '¡Sesión guardada, ' + store.settings.name + '! Momo está orgullosa de ti.'
          : 'Sesión guardada. Momo está orgullosa de ti.');
        const wasToday = isSameDay(parseISO(current.date), new Date());
        if (wasToday) go('#/hoy');
        else renderSession(current.id, current.date);
        break;
      }

      case 'timer-quick':
        startTimer(60, 'Descanso');
        break;
      case 'timer-open':
        if (timerState) renderTimerModal();
        break;
      case 'timer-close':
        minimizeTimer();
        break;
      case 'timer-minimize':
        minimizeTimer();
        break;
      case 'timer-pause':
        pauseTimer();
        break;
      case 'timer-plus':
        if (!timerState) break;
        timerState.remaining += 15;
        timerState.total += 15;
        if (timerState.running) timerState.endAt += 15000;
        timerState.done = false;
        renderTimerModal();
        break;
      case 'timer-skip':
        closeTimer();
        break;

      case 'close-sheet':
        closeSheet();
        break;

      case 'dismiss-intro':
        store.flags.introDismissed = true;
        saveStore();
        go('#/hoy');
        break;

      case 'open-reminders':
        store.flags.nudgeDismissed = true;
        saveStore();
        go('#/ajustes');
        setTimeout(() => {
          const rem = document.getElementById('reminders');
          if (rem) rem.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
        break;

      case 'add-measure':
        openMeasureSheet();
        break;
      case 'save-measure': {
        const date = ($('#m-date') || {}).value || iso(new Date());
        const val = (id) => {
          const i = $('#' + id);
          return i && i.value !== '' ? Number(i.value) : null;
        };
        const m = { id: 'm' + Date.now(), date: date, waist: val('m-waist'), hip: val('m-hip'), thigh: val('m-thigh'), arm: val('m-arm') };
        if (m.waist == null && m.hip == null && m.thigh == null && m.arm == null) {
          toast('Anota al menos una medida.');
          break;
        }
        store.measures.push(m);
        saveStore();
        closeSheet();
        toast('Medición guardada.');
        measureMetric = m.waist != null ? 'waist' : m.hip != null ? 'hip' : m.thigh != null ? 'thigh' : 'arm';
        go('#/progreso/medidas');
        break;
      }
      case 'delete-measure': {
        const id = d.id;
        openConfirm('¿Eliminar medición?', 'Se borrará este registro de medidas.', 'confirm-delete-measure', 'Eliminar');
        pendingDelete = id;
        break;
      }
      case 'confirm-delete-measure':
        if (pendingDelete) {
          store.measures = store.measures.filter((m) => m.id !== pendingDelete);
          pendingDelete = null;
          saveStore();
          closeSheet();
          renderProgress('medidas');
          toast('Medición eliminada.');
        }
        break;

      case 'add-journal':
        moodPicked = '🙂';
        openJournalSheet();
        break;
      case 'pick-mood':
        moodPicked = d.mood;
        $$('#mood-row button').forEach((b) => b.classList.toggle('is-on', b.dataset.mood === moodPicked));
        break;
      case 'save-journal': {
        const ta = $('#j-text');
        if (!ta || !ta.value.trim()) { toast('Escribe algo primero.'); break; }
        store.journal.push({ id: 'j' + Date.now(), date: iso(new Date()), text: ta.value.trim(), mood: moodPicked });
        saveStore();
        closeSheet();
        toast('Nota guardada.');
        const y = window.scrollY;
        if (location.hash.indexOf('#/diario') === 0) renderJournal();
        else if (location.hash.indexOf('#/bienestar') === 0 && location.hash.indexOf('#/bienestar/respirar') !== 0) renderBienestar();
        window.scrollTo(0, y);
        break;
      }
      case 'delete-journal':
        openConfirm('¿Eliminar nota?', 'Esta nota se borrará del diario.', 'confirm-delete-journal', 'Eliminar');
        pendingDelete = d.id;
        break;
      case 'confirm-delete-journal':
        if (pendingDelete) {
          store.journal = store.journal.filter((j) => j.id !== pendingDelete);
          pendingDelete = null;
          saveStore();
          closeSheet();
          renderJournal();
        }
        break;

      case 'enable-notifications':
        enableNotifications();
        break;

      case 'export-ics':
        exportICS();
        break;
      case 'export-json':
        exportJSON();
        break;
      case 'import-trigger': {
        const inp = $('#import-file');
        if (inp) inp.click();
        break;
      }
      case 'import-confirm':
        applyImport();
        break;
      case 'reset-ask':
        openResetAsk();
        break;
      case 'reset-data':
        store = freshStore();
        saveStore();
        closeSheet();
        toast('Todo listo para empezar de nuevo.');
        go('#/hoy');
        break;

      case 'install-app':
        if (window.__deferredInstall) {
          window.__deferredInstall.prompt();
          window.__deferredInstall.userChoice.then(() => {
            window.__deferredInstall = null;
            renderSettings();
          });
        }
        break;
    }
  }

  let pendingDelete = null;

  /* ---------------- eventos ---------------- */

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    handleAction(el.dataset.action, el.dataset, el);
  });

  document.addEventListener('input', (e) => {
    const inp = e.target;
    if (!inp || !inp.matches) return;

    if (inp.matches('[data-setting]')) {
      const key = inp.dataset.setting;
      if (inp.type === 'checkbox') store.settings[key] = inp.checked;
      else store.settings[key] = inp.value;
      saveStore();
      return;
    }

    if (inp.matches('[data-ob]')) {
      ensureOnboardingDraft();
      onboardingDraft[inp.dataset.ob] = inp.value;
      if (inp.dataset.ob === 'name') {
        const line = document.getElementById('ob-momo-line');
        const mood = document.querySelector('.onboard-momo .momo');
        const nm = inp.value.trim();
        if (line) {
          line.textContent = nm
            ? '¡Hola, ' + nm + '! Soy Momo. Qué lindo tenerte aquí.'
            : 'Vamos a armar algo que puedas sostener. Sin culpa y a tu ritmo.';
        }
        if (mood && nm && mood.dataset.greeted !== '1') {
          mood.dataset.greeted = '1';
          mood.classList.remove('momo-pop');
          void mood.offsetWidth;
          mood.classList.add('momo-pop');
        }
      }
      saveOnboardingDraft();
      return;
    }

    if (!current) return;

    if (inp.matches('.set-row [data-field]')) {
      const row = inp.closest('.set-row');
      const log = logFor(current.date, current.id, true);
      const exLog = log.exercises[row.dataset.ex];
      if (!exLog) return;
      const set = exLog.sets[Number(row.dataset.set)];
      if (!set) return;
      set[inp.dataset.field] = inp.value;
      saveStore();
      return;
    }

    if (inp.matches('input[type="range"][data-field="rpe"]')) {
      const log = logFor(current.date, current.id, true);
      const exLog = log.exercises[inp.dataset.ex];
      if (!exLog) return;
      exLog.rpe = Number(inp.value);
      saveStore();
      const out = document.getElementById('rpe-out-' + inp.dataset.ex);
      if (out) out.textContent = inp.value;
    }
  });

  document.addEventListener('change', (e) => {
    const inp = e.target;
    if (!inp || !inp.matches) return;

    if (inp.id === 'import-file' && inp.files && inp.files[0]) {
      importJSON(inp.files[0]);
      inp.value = '';
      return;
    }

    if (inp.matches('[data-ob]')) {
      ensureOnboardingDraft();
      const key = inp.dataset.ob;
      onboardingDraft[key] = inp.value;
      if (key === 'startDate' && inp.value) {
        const monday = iso(startOfWeek(parseISO(inp.value)));
        onboardingDraft.startDate = monday;
        inp.value = monday;
      }
      saveOnboardingDraft();
      return;
    }

    if (inp.matches('[data-setting]')) {
      const key = inp.dataset.setting;
      if (inp.type === 'checkbox') store.settings[key] = inp.checked;
      else store.settings[key] = inp.value;

      if (key === 'startDate') {
        const picked = parseISO(inp.value);
        const monday = startOfWeek(picked);
        store.settings.startDate = iso(monday);
        saveStore();
        renderSettings();
        toast('Semana 1 empieza el ' + fmtShort(monday) + '.');
        return;
      }
      saveStore();
      if (key === 'reminderTime') toast('Recordatorio configurado a las ' + inp.value + '.');
      else if (key === 'name') {
        const nm = String(store.settings.name || '').trim();
        toast(nm ? '¡Hola, ' + nm + '! Soy Momo. Qué lindo saludarte.' : 'Listo, sin nombre. Momo igual te reconoce.');
      }
      return;
    }

    if (inp.matches('.set-row [data-field]')) {
      // los select de banda disparan change
      if (!current) return;
      const row = inp.closest('.set-row');
      const log = logFor(current.date, current.id, true);
      const exLog = log.exercises[row.dataset.ex];
      if (!exLog) return;
      const set = exLog.sets[Number(row.dataset.set)];
      if (!set) return;
      set[inp.dataset.field] = inp.value;
      saveStore();
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'ex-select') {
      progressEx = e.target.value;
      const y = window.scrollY;
      renderProgress('carga');
      window.scrollTo(0, y);
    }
    if (e.target && e.target.id === 'measure-select') {
      measureMetric = e.target.value;
      const y = window.scrollY;
      renderProgress('medidas');
      window.scrollTo(0, y);
    }
  });

  document.addEventListener('click', (e) => {
    const seg = e.target.closest('.segmented a');
    if (seg) { e.preventDefault(); go(seg.getAttribute('href')); }
  });

  /* ---------------- ruteo ---------------- */

  function setTab(name) {
    $$('.tab').forEach((a) => {
      const on = a.dataset.tab === name;
      a.classList.toggle('is-on', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function go(hash) {
    if (location.hash === hash) route();
    else location.hash = hash;
  }

  function route() {
    const hash = location.hash || '#/hoy';
    let m;

    document.body.classList.remove('in-onboarding');
    app.classList.remove('is-onboarding');

    if (hash.indexOf('#/bienestar/respirar') !== 0 && breathState) {
      stopBreath(true, true);
      document.body.classList.remove('in-breath');
      app.classList.remove('is-breath');
    }

    if (hash.indexOf('#/onboarding') === 0) {
      renderOnboarding();
      return;
    }
    if (!store.settings.onboarded && hash === '#/hoy') {
      location.hash = '#/onboarding';
      return;
    }

    if (hash.indexOf('#/bienestar/respirar') === 0) { renderBreathing(); return; }
    if (hash.indexOf('#/bienestar') === 0) { renderBienestar(); return; }

    if ((m = hash.match(/^#\/sesion\/([A-Za-z0-9_-]+)\/(\d{4}-\d{2}-\d{2})$/))) {
      renderSession(m[1], m[2]);
      return;
    }
    if (hash.indexOf('#/plan') === 0) { renderPlan(); return; }
    if (hash.indexOf('#/progreso') === 0) {
      const parts = hash.split('/');
      renderProgress(parts[2] || 'carga');
      return;
    }
    if (hash.indexOf('#/diario') === 0) { renderJournal(); return; }
    if (hash.indexOf('#/ajustes') === 0) { renderSettings(); return; }
    renderHome();
  }

  window.addEventListener('hashchange', route);

  /* ---------------- PWA ---------------- */

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__deferredInstall = e;
    if (location.hash.indexOf('#/ajustes') === 0) renderSettings();
  });

  window.addEventListener('appinstalled', () => {
    window.__deferredInstall = null;
    toast('Pulso instalada en tu pantalla de inicio.');
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkReminders();
      if (timerState && timerState.running) tick();
    }
  });

  /* ---------------- arranque ---------------- */

  route();
  setTimeout(checkReminders, 2500);
  setTimeout(checkWellnessNudge, 6000);
  setInterval(() => { checkReminders(); checkWellnessNudge(); }, 60000);

  // expuesto para el generador de calendario en Node
  window.__pulso = { buildICS: buildICS };
})();
