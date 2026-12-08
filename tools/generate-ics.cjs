/* Genera un archivo .ics con los 6 eventos semanales de la etapa (8 semanas). */
const fs = require('fs');
const path = require('path');
const { PLAN } = require('../assets/data.js');

const START = process.env.PULSO_START || '2026-12-07'; // lunes de la semana 1
const TIME = process.env.PULSO_TIME || '18:30';

const pad = (n) => String(n).padStart(2, '0');
const parseISO = (s) => {
  const p = s.split('-').map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
};
const addDays = (d, n) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + n);
  return x;
};
const icsTime = (d) =>
  d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';

function fold(line) {
  if (line.length <= 73) return line;
  let out = line.slice(0, 73);
  let rest = line.slice(73);
  while (rest.length) {
    out += '\r\n ' + rest.slice(0, 72);
    rest = rest.slice(72);
  }
  return out;
}
const esc = (s) =>
  String(s == null ? '' : s)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');

const start = parseISO(START);
const [hh, mm] = TIME.split(':').map(Number);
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

PLAN.schedule.forEach((item) => {
  const s = PLAN.sessions[item.sessionId];
  if (s.kind === 'rest') return;
  const offset = (item.dow + 6) % 7;
  const first = addDays(start, offset);
  const dur = s.kind === 'strength' ? 55 : s.kind === 'cardio' ? 30 : s.kind === 'recovery' ? 30 : 20;
  const d1 = new Date(first.getFullYear(), first.getMonth(), first.getDate(), hh, mm);
  const d2 = new Date(d1.getTime() + dur * 60000);
  const exercises = s.exercises
    .map((e) => e.name + ' · ' + e.sets + ' × ' + e.reps + (e.rest ? ' · ' + e.rest + ' s descanso' : ''))
    .join('\n');
  const desc =
    s.focus + '.\n\n' + exercises +
    '\n\nSemanas 1–2: 2 series por ejercicio.\nAbre Pulso para registrar la sesión.';

  lines.push('BEGIN:VEVENT');
  lines.push('UID:pulso-' + s.id + '-' + icsTime(first) + '@pulso.local');
  lines.push('DTSTAMP:' + stamp);
  lines.push('DTSTART:' + icsTime(d1));
  lines.push('DTEND:' + icsTime(d2));
  lines.push('SUMMARY:' + esc('Pulso · ' + s.name + (s.kind === 'optional' ? ' (opcional)' : '')));
  lines.push('DESCRIPTION:' + esc(desc));
  lines.push('LOCATION:' + esc('Casa'));
  lines.push('RRULE:FREQ=WEEKLY;COUNT=8');
  lines.push('STATUS:CONFIRMED');
  lines.push('TRANSP:OPAQUE');
  lines.push('BEGIN:VALARM');
  lines.push('TRIGGER:-PT30M');
  lines.push('ACTION:DISPLAY');
  lines.push('DESCRIPTION:' + esc('Hoy toca ' + s.name + ' · Pulso'));
  lines.push('END:VALARM');
  lines.push('END:VEVENT');
});

lines.push('END:VCALENDAR');
const out = lines.map(fold).join('\r\n') + '\r\n';
const dest = path.join(__dirname, '..', 'pulso-rutina.ics');
fs.writeFileSync(dest, out, 'utf8');
console.log('Calendario generado:', dest);
