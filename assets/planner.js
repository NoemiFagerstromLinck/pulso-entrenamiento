/* =========================================================
   Generador de plan personalizado de Pulso.
   Reglas basadas en WHO 2020, ACSM 2026 y evidencia de
   entrenamiento en casa. No es una evaluación médica.
   ========================================================= */

(function (global) {
  'use strict';

  const LIB = global.PULSO_LIBRARY || (typeof require === 'function' ? require('./library.js').LIBRARY : []);

  const LEVEL_CAP = { new: 1, some: 2, inter: 3 };

  const FOCUS_LABEL = {
    glutes: 'glúteos', legs: 'piernas', back: 'espalda', arms: 'brazos',
    core: 'core', shoulders: 'hombros', chest: 'pecho', cardio: 'cardio', mobility: 'movilidad'
  };
  const EQUIP_LABEL = {
    body: 'peso corporal', band: 'bandas', bar: 'barra y discos',
    dumbbell: 'mancuernas', chair: 'silla/banco', stepper: 'stepper'
  };
  const LIMIT_LABEL = { knee: 'rodillas', back: 'espalda baja', shoulder: 'hombros' };

  const TEMPLATES = {
    fullA: {
      name: 'Fuerza A', subtitle: 'Cuerpo completo · glúteos y espalda', letter: 'A',
      kind: 'strength', slots: ['squat', 'hinge', 'push', 'pull', 'core', 'glute', 'arms']
    },
    fullB: {
      name: 'Fuerza B', subtitle: 'Cuerpo completo · piernas y espalda', letter: 'B',
      kind: 'strength', slots: ['hinge', 'lunge', 'pull', 'push', 'core', 'glute', 'shoulders']
    },
    fullC: {
      name: 'Fuerza C', subtitle: 'Cuerpo completo · glúteos y brazos', letter: 'C',
      kind: 'strength', slots: ['squat', 'bridge', 'pull', 'push', 'core', 'arms', 'glute']
    },
    upperA: {
      name: 'Tren superior A', subtitle: 'Espalda, pecho y brazos', letter: 'S',
      kind: 'strength', slots: ['push', 'pull', 'shoulders', 'biceps', 'triceps', 'core', 'core']
    },
    lowerA: {
      name: 'Tren inferior A', subtitle: 'Piernas y glúteos', letter: 'I',
      kind: 'strength', slots: ['squat', 'hinge', 'lunge', 'glute', 'abduct', 'core', 'core']
    },
    upperB: {
      name: 'Tren superior B', subtitle: 'Espalda, hombros y brazos', letter: 'S',
      kind: 'strength', slots: ['pull', 'push', 'shoulders', 'biceps', 'triceps', 'core', 'core']
    },
    lowerB: {
      name: 'Tren inferior B', subtitle: 'Glúteos, piernas y core', letter: 'I',
      kind: 'strength', slots: ['hinge', 'squat', 'lunge', 'glute', 'abduct', 'core', 'core']
    },
    cardio: {
      name: 'Cardio + core', subtitle: 'Ritmo suave y estabilidad', letter: 'C',
      kind: 'cardio', slots: ['cardio', 'core', 'core']
    },
    mobility: {
      name: 'Movilidad', subtitle: 'Recuperación activa', letter: 'M',
      kind: 'recovery', slots: ['mobility']
    }
  };

  const REST_SESSION = {
    id: 'descanso', name: 'Descanso', subtitle: 'Recuperación', kind: 'rest',
    letter: 'D', duration: '—', focus: 'La recuperación forma parte del progreso',
    exercises: [], tips: ['Camina, hidrátate y duerme bien. No hay nada que compensar.']
  };

  const BASE_WEEK_GUIDE = [
    { week: 1, focus: 'Aprender los movimientos. 2 series por ejercicio y esfuerzo moderado (RPE 6–7).' },
    { week: 2, focus: 'Repetir y mejorar el control. Mantener 2 series.' },
    { week: 3, focus: 'Subir a las series objetivo si la recuperación es buena.' },
    { week: 4, focus: 'Consolidar repeticiones y registrar cargas.' },
    { week: 5, focus: 'Progresar una variable: +1–2 repeticiones o un poco de resistencia, no ambas.' },
    { week: 6, focus: 'Mantener técnica y ajustar si aparece fatiga.' },
    { week: 7, focus: 'Repetir cargas o progresar solo si el rango se completa con comodidad.' },
    { week: 8, focus: 'Revisar registros, energía y medidas. Planificar la siguiente etapa.' }
  ];

  const SOURCES = [
    { label: 'OMS · Actividad física (150–300 min/semana y fuerza 2+ días)', url: 'https://www.who.int/publications/i/item/9789240015128' },
    { label: 'ACSM 2026 · Position Stand de entrenamiento de fuerza', url: 'https://acsm.org/resistance-training-guidelines-update-2026/' },
    { label: 'Entrenamiento de fuerza en casa · revisión (2021)', url: 'https://doi.org/10.1016/j.arr.2021.101368' },
    { label: 'Glúteos · revisión sistemática y metaanálisis (2025)', url: 'https://www.frontiersin.org/articles/10.3389/fphys.2025.1542334/full' }
  ];

  const DEFAULT_DAYS = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5] };

  function defaultDays(n) {
    return (DEFAULT_DAYS[n] || DEFAULT_DAYS[3]).slice();
  }

  function normalize(input) {
    const a = Object.assign({}, input || {});
    const days = [2, 3, 4, 5].indexOf(Number(a.days)) >= 0 ? Number(a.days) : 3;
    const time = [20, 30, 45, 60].indexOf(Number(a.time)) >= 0 ? Number(a.time) : 45;
    const experience = ['new', 'some', 'inter'].indexOf(a.experience) >= 0 ? a.experience : 'new';
    const goal = ['recomp', 'fat', 'glutes', 'health'].indexOf(a.goal) >= 0 ? a.goal : 'recomp';

    let equipment = Array.isArray(a.equipment) && a.equipment.length ? a.equipment.slice() : ['body', 'band', 'bar', 'chair', 'stepper'];
    if (equipment.indexOf('body') < 0) equipment.push('body');

    let focus = Array.isArray(a.focus) && a.focus.length ? a.focus.slice(0, 3) : [];
    if (!focus.length) {
      focus = goal === 'glutes' ? ['glutes', 'legs', 'back']
        : goal === 'fat' ? ['glutes', 'legs', 'core']
          : goal === 'health' ? ['core', 'back', 'legs']
            : ['glutes', 'back', 'arms'];
    }

    let limitations = Array.isArray(a.limitations) ? a.limitations.filter((x) => x !== 'none' && LIMIT_LABEL[x]) : [];
    limitations = Array.from(new Set(limitations));

    let weekdays = Array.isArray(a.weekdays) ? Array.from(new Set(a.weekdays.map(Number).filter((d) => d >= 0 && d <= 6))) : [];
    if (weekdays.length !== days) weekdays = defaultDays(days);
    weekdays.sort((x, y) => ((x + 6) % 7) - ((y + 6) % 7));

    const cardio = ['stepper', 'walk', 'both', 'none'].indexOf(a.cardio) >= 0 ? a.cardio : 'stepper';

    return {
      name: String(a.name || '').trim(),
      goal, experience, days, time,
      weekdays, equipment, focus, limitations, cardio,
      startDate: a.startDate || '',
      reminderTime: a.reminderTime || '18:30'
    };
  }

  function equipmentOk(item, equipment) {
    return (item.equip || ['body']).some((e) => e === 'body' || equipment.indexOf(e) >= 0);
  }

  function limitationOk(item, limitations) {
    return !(item.contra || []).some((c) => limitations.indexOf(c) >= 0);
  }

  function levelOk(item, cap) {
    return (item.level || 1) <= cap;
  }

  function slotMatches(item, slot) {
    if (slot === 'glute') return ['bridge', 'isolation', 'abduction'].indexOf(item.pattern) >= 0 && item.primary.indexOf('glutes') >= 0;
    if (slot === 'arms') return item.pattern === 'biceps' || item.pattern === 'triceps';
    return item.pattern === slot;
  }

  const FALLBACKS = {
    squat: ['sentadilla-silla', 'sentadilla', 'puente-gluteos'],
    hinge: ['peso-muerto-rumano', 'buenos-dias-banda', 'puente-gluteos'],
    lunge: ['zancada-atras', 'step-up', 'sentadilla-silla'],
    bridge: ['puente-gluteos', 'hip-thrust'],
    glute: ['puente-gluteos', 'patada-gluteo', 'abduccion-cadera'],
    abduct: ['caminata-lateral', 'abduccion-cadera'],
    push: ['flexiones', 'flexiones-inclinadas'],
    pull: ['pull-apart', 'remo-banda', 'remo-barra', 'remo-mancuerna', 'superman'],
    shoulders: ['elevacion-lateral'],
    biceps: ['curl-banda', 'curl-mancuerna'],
    triceps: ['patada-triceps', 'triceps-banda'],
    arms: ['patada-triceps', 'curl-banda', 'triceps-banda', 'curl-mancuerna'],
    core: ['dead-bug', 'bird-dog', 'plancha', 'plancha-lateral', 'superman'],
    cardio: ['stepper', 'caminata'],
    mobility: ['movilidad']
  };

  function byId(id) {
    return LIB.find((x) => x.id === id) || null;
  }

  function cardioAllowed(item, answers, sessionIndex) {
    if (answers.cardio === 'none') return false;
    if (answers.cardio === 'walk') return item.id === 'caminata';
    if (answers.cardio === 'stepper') {
      if (item.id === 'stepper') return answers.equipment.indexOf('stepper') >= 0;
      return item.id === 'caminata';
    }
    // both: alternar stepper y caminata
    if (item.id === 'stepper') return answers.equipment.indexOf('stepper') >= 0;
    return item.id === 'caminata';
  }

  function pick(slot, ctx) {
    const a = ctx.answers;
    const cap = LEVEL_CAP[a.experience] || 1;
    const used = ctx.usedInSession;
    const sessionIndex = ctx.sessionIndex;

    const usable = LIB.filter((item) =>
      slotMatches(item, slot) &&
      equipmentOk(item, a.equipment) &&
      limitationOk(item, a.limitations) &&
      levelOk(item, cap) &&
      !used.has(item.id) &&
      (slot !== 'cardio' || cardioAllowed(item, a, sessionIndex))
    );

    const score = (item) => {
      let s = 0;
      if (item.primary.some((m) => a.focus.indexOf(m) >= 0)) s += 4;
      if (item.secondary.some((m) => a.focus.indexOf(m) >= 0)) s += 2;
      if (a.goal === 'glutes' && item.primary.indexOf('glutes') >= 0) s += 2;
      if (a.goal === 'fat' && item.pattern === 'cardio') s += 1;
      if (a.goal === 'health' && ['core', 'mobility', 'cardio'].indexOf(item.pattern) >= 0) s += 1;
      if (slot === 'arms') {
        const preferred = sessionIndex % 2 === 0 ? 'biceps' : 'triceps';
        if (item.pattern === preferred) s += 2;
      }
      if (slot === 'glute') {
        if (item.pattern === 'bridge') s += 2;
        if (item.pattern === 'isolation') s += 1;
      }
      if (slot === 'hinge' && item.id === 'peso-muerto-rumano') s += 1;
      if (slot === 'squat' && item.id === 'sentadilla') s += 1;
      if (slot === 'push' && item.id === 'flexiones') s += 1;
      if (slot === 'pull' && item.id.indexOf('remo') === 0) s += 1;
      if (slot === 'cardio' && a.cardio === 'both' && sessionIndex % 2 === 1) {
        if (item.id === 'caminata') s += 2;
        if (item.id === 'stepper') s -= 1;
      }
      s -= (ctx.usage[item.id] || 0) * 2;
      if (['squat', 'hinge', 'push', 'pull'].indexOf(slot) >= 0 && item.sets >= 3) s += 1;
      return s;
    };

    usable.sort((x, y) => {
      const d = score(y) - score(x);
      if (d !== 0) return d;
      const ux = ctx.usage[x.id] || 0;
      const uy = ctx.usage[y.id] || 0;
      if (ux !== uy) return ux - uy;
      return LIB.indexOf(x) - LIB.indexOf(y);
    });
    if (usable.length) return usable[0];

    // Si el patrón no tiene candidatos, completar con una alternativa segura.
    const fallbackIds = FALLBACKS[slot] || [];
    for (let i = 0; i < fallbackIds.length; i++) {
      const item = byId(fallbackIds[i]);
      if (!item || used.has(item.id)) continue;
      if (!equipmentOk(item, a.equipment)) continue;
      if (!limitationOk(item, a.limitations)) continue;
      if (!levelOk(item, cap)) continue;
      if (slot === 'cardio' && !cardioAllowed(item, a, sessionIndex)) continue;
      return item;
    }
    return null;
  }

  function repsFor(item, a) {
    if (item.timed) {
      if (item.pattern === 'cardio') return a.time <= 30 ? '10–15' : '15–20';
      if (item.pattern === 'mobility') return '5–8';
      return item.reps;
    }
    if (a.goal === 'fat' || a.goal === 'health') {
      if (['squat', 'hinge', 'lunge', 'push', 'pull'].indexOf(item.pattern) >= 0) return '10–15';
      if (item.pattern === 'isolation' || item.pattern === 'abduction') return '15–20';
    }
    if (a.focus.indexOf('glutes') >= 0 && item.primary.indexOf('glutes') >= 0 && item.pattern !== 'squat') {
      return '12–20';
    }
    return item.reps;
  }

  function makeExercise(item, a, sessionIndex) {
    const timed = !!item.timed;
    let sets;
    if (timed) {
      sets = item.pattern === 'cardio' ? 1 : (item.pattern === 'mobility' ? 1 : 2);
    } else {
      const cap = a.time <= 30 ? 2 : 3;
      sets = Math.min(item.sets || 3, cap);
    }
    const rest = timed ? (item.pattern === 'core' ? 45 : 0) : (a.time <= 30 ? Math.min(item.rest || 60, 75) : (item.rest || 60));
    return {
      id: item.id,
      name: item.name,
      sets: sets,
      reps: repsFor(item, a),
      rest: rest,
      load: item.load || 'none',
      note: item.note || '',
      demoNote: item.demoNote || '',
      demo: item.demo || item.id,
      tags: item.tags || [],
      perSide: !!item.perSide,
      timed: timed,
      unit: item.unit,
      primary: item.primary,
      secondary: item.secondary
    };
  }

  function exerciseCount(a) {
    if (a.time <= 20) return 4;
    if (a.time <= 30) return 5;
    return 7;
  }

  function estimateMinutes(exercises, kind) {
    if (kind === 'recovery') return 15;
    let minutes = kind === 'cardio' ? 4 : 6;
    exercises.forEach((ex) => {
      if (ex.timed && ex.unit === 'min') {
        const low = parseInt(String(ex.reps), 10) || 10;
        minutes += low * ex.sets;
      } else if (ex.timed) {
        const secs = parseInt(String(ex.reps), 10) || 15;
        minutes += ex.sets * ((secs + (ex.rest || 0)) / 60);
      } else {
        minutes += ex.sets * ((40 + (ex.rest || 60)) / 60);
      }
      minutes += 0.5;
    });
    return Math.max(15, Math.round(minutes / 5) * 5);
  }

  function buildSession(templateName, sessionIndex, a, usage) {
    const template = TEMPLATES[templateName];
    if (!template) return null;
    const slots = template.slots.slice();
    if (['fullA', 'fullB', 'fullC'].indexOf(templateName) >= 0) {
      if (a.focus.indexOf('shoulders') >= 0 && a.focus.indexOf('arms') < 0) {
        const i = slots.indexOf('arms');
        if (i >= 0) slots[i] = 'shoulders';
      }
    }
    let count;
    if (template.kind === 'cardio') count = a.time <= 20 ? 2 : 3;
    else if (template.kind === 'recovery') count = 1;
    else count = exerciseCount(a);

    const usedInSession = new Set();
    const exercises = [];
    const ctx = { answers: a, usage: usage, usedInSession: usedInSession, sessionIndex: sessionIndex };

    slots.slice(0, count).forEach((slot) => {
      const item = pick(slot, ctx);
      if (!item) return;
      usedInSession.add(item.id);
      usage[item.id] = (usage[item.id] || 0) + 1;
      exercises.push(makeExercise(item, a, sessionIndex));
    });

    if (!exercises.length) return null;

    const minutes = estimateMinutes(exercises, template.kind);
    const focusText = a.focus.map((f) => FOCUS_LABEL[f] || f).join(', ');
    return {
      id: 'pending',
      name: template.name,
      subtitle: template.subtitle,
      kind: template.kind,
      letter: template.letter,
      duration: '~' + minutes + ' min',
      focus: template.subtitle,
      exercises: exercises,
      tips: template.kind === 'strength'
        ? ['Semanas 1–2: 2 series por ejercicio.', 'Deja 2–3 repeticiones en reserva; no entrenes al fallo.', 'Enfoque: ' + focusText + '.']
        : template.kind === 'cardio'
          ? ['Ritmo cómodo; deberías poder hablar en frases.', 'Si estás cansada, acorta el cardio.']
          : ['Sin dolor; respira lento y no busques el máximo rango.']
    };
  }

  function spreadIndices(n, k) {
    if (k <= 0) return [];
    if (k >= n) return Array.from({ length: n }, (_, i) => i);
    if (k === 1) return [Math.floor(n / 2)];
    const out = [];
    for (let i = 0; i < k; i++) {
      let idx = Math.round((i * (n - 1)) / (k - 1));
      while (out.indexOf(idx) >= 0) idx = (idx + 1) % n;
      out.push(idx);
    }
    out.sort((a, b) => a - b);
    return out;
  }

  function buildPlan(input, opts) {
    const a = normalize(input);
    const seed = (opts && opts.seed) || Date.now().toString(36);
    const usage = {};

    let strengthCount;
    if (a.days <= 3) strengthCount = a.days;
    else if (a.days === 4) strengthCount = a.experience === 'new' ? 3 : 4;
    else strengthCount = a.experience === 'new' ? 3 : 4;

    // Para perder grasa, si hay días disponibles, cambio una sesión de fuerza
    // por cardio sin bajar de 3 días de fuerza.
    if (a.goal === 'fat' && a.days >= 4 && a.experience !== 'inter' && a.cardio !== 'none' && strengthCount > 3) {
      strengthCount = 3;
    }

    let extra = a.days - strengthCount;
    let cardioCount = extra > 0 && a.cardio !== 'none' ? 1 : 0;
    let mobilityCount = extra - cardioCount;
    if (extra >= 2 && a.cardio !== 'none') {
      cardioCount = 1;
      mobilityCount = extra - 1;
    }
    if (a.cardio === 'none') {
      cardioCount = 0;
      mobilityCount = extra;
    }

    let strengthTemplates;
    if (strengthCount === 2) strengthTemplates = ['fullA', 'fullB'];
    else if (strengthCount === 3) strengthTemplates = ['fullA', 'fullB', 'fullC'];
    else strengthTemplates = ['upperA', 'lowerA', 'upperB', 'lowerB'];

    const sessionList = [];
    let sessionIndex = 0;
    strengthTemplates.forEach((name) => {
      const s = buildSession(name, sessionIndex, a, usage);
      sessionIndex++;
      if (s) s.id = 'c' + seed + '-' + sessionList.length;
      if (s) sessionList.push({ session: s, type: 'strength' });
    });
    for (let i = 0; i < cardioCount; i++) {
      const s = buildSession('cardio', sessionIndex, a, usage);
      sessionIndex++;
      if (s) s.id = 'c' + seed + '-' + sessionList.length;
      if (s) sessionList.push({ session: s, type: 'extra' });
    }
    for (let i = 0; i < mobilityCount; i++) {
      const s = buildSession('mobility', sessionIndex, a, usage);
      sessionIndex++;
      if (s) s.id = 'c' + seed + '-' + sessionList.length;
      if (s) sessionList.push({ session: s, type: 'extra' });
    }

    const strengths = sessionList.filter((x) => x.type === 'strength').map((x) => x.session);
    const extras = sessionList.filter((x) => x.type === 'extra').map((x) => x.session);

    const dayCount = a.weekdays.length;
    const sDays = spreadIndices(dayCount, strengths.length);
    const usedDay = new Set(sDays);
    const extraDays = [];
    for (let i = 0; i < dayCount; i++) if (!usedDay.has(i)) extraDays.push(i);

    const schedule = [];
    strengths.forEach((s, i) => {
      if (sDays[i] == null) return;
      schedule.push({ dow: a.weekdays[sDays[i]], sessionId: s.id });
    });
    extras.forEach((s, i) => {
      if (extraDays[i] == null) return;
      schedule.push({ dow: a.weekdays[extraDays[i]], sessionId: s.id });
    });
    schedule.sort((x, y) => ((x.dow + 6) % 7) - ((y.dow + 6) % 7));

    const sessions = { descanso: Object.assign({}, REST_SESSION) };
    sessionList.forEach((x) => { sessions[x.session.id] = x.session; });

    const plan = {
      id: 'plan-' + seed,
      title: 'Plan personalizado',
      weeks: 8,
      startDate: a.startDate,
      reminderTime: a.reminderTime,
      answers: a,
      sessions: sessions,
      schedule: schedule,
      weekGuide: BASE_WEEK_GUIDE.map((w) => Object.assign({}, w)),
      sources: SOURCES.slice(),
      createdAt: new Date().toISOString(),
      rationale: [],
      focusLabel: a.focus.map((f) => FOCUS_LABEL[f] || f).join(', '),
      equipmentLabel: a.equipment.filter((e) => e !== 'body').map((e) => EQUIP_LABEL[e] || e).join(', ') || 'peso corporal'
    };

    const total = strengths.length + extras.length;
    plan.rationale.push('Armé ' + total + ' sesiones para ' + a.days + ' días por semana: ' + strengths.length + ' de fuerza' + (extras.length ? ' y ' + extras.length + ' de cardio/movilidad.' : '.'));
    plan.rationale.push('Cada sesión está pensada para ~' + a.time + ' min. La semana 1–2 usa 2 series por ejercicio; desde la semana 3 subes a las series objetivo.');
    plan.rationale.push('Trabajamos los grupos principales al menos dos veces por semana, que es la base de las guías de fuerza (OMS/ACSM).');
    if (a.focus.length) plan.rationale.push('Prioridad: ' + plan.focusLabel + '.');
    plan.rationale.push('Equipo disponible: ' + plan.equipmentLabel + '.');
    if (a.limitations.length) {
      plan.rationale.push('Por tu molestia en ' + a.limitations.map((l) => LIMIT_LABEL[l]).join(' y ') + ', evité los movimientos que más la cargan. Si algo duele, detente y consulta a un profesional.');
    }
    plan.rationale.push('Progresión: suma 1–2 repeticiones o un poco de resistencia, nunca ambas a la vez.');
    plan.rationale.push('Esto es una guía general de ejercicio, no una evaluación ni prescripción médica.');

    return plan;
  }

  global.PulsoPlanner = { buildPlan: buildPlan };
  if (typeof module !== 'undefined' && module.exports) module.exports = { buildPlan: buildPlan };
})(typeof window !== 'undefined' ? window : globalThis);
