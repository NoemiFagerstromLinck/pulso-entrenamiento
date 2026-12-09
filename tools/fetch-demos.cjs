/* Descarga las dos fases (inicio/fin) de cada ejercicio desde free-exercise-db.
   Dataset y fotos: dominio público (Unlicense). */
const fs = require('fs');
const path = require('path');

const MAP = {
  'puente-gluteos': 'Butt Lift (Bridge)',
  'peso-muerto-rumano': 'Romanian Deadlift',
  'remo-banda': 'Seated Cable Rows',
  'curl-banda': 'Dumbbell Bicep Curl',
  'triceps-banda': 'Cable Rope Overhead Triceps Extension',
  'sentadilla': 'Bodyweight Squat',
  'zancada-atras': 'Dumbbell Rear Lunge',
  'aduccion-cadera': 'Band Hip Adductions',
  'caminata-lateral': 'Monster Walk',
  'elevacion-lateral': 'Lateral Raise - With Bands',
  'remo-barra': 'Bent Over Barbell Row',
  'pull-apart': 'Band Pull Apart',
  'puente-gluteos-2': 'Barbell Glute Bridge',
  'curl-banda-2': 'Dumbbell Bicep Curl',
  'patada-triceps': 'Tricep Dumbbell Kickback',
  'plancha-lateral': 'Side Bridge',
  'flexiones': 'Push-Up Wide',
  'flexiones-inclinadas': 'Incline Push-Up',
  'superman': 'Superman',
  'stepper': 'Step-up with Knee Raise',
  'dead-bug': 'Dead Bug',
  'bird-dog': 'Glute Kickback',
  'plancha': 'Plank',
  'caminata': 'Trail Running/Walking',
  'movilidad': 'Cat Stretch',
  'cardio-suave': 'Walking, Treadmill'
};

const BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main';
const OUT = path.join(__dirname, '..', 'assets', 'img', 'exercises');

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const res = await fetch(BASE + '/dist/exercises.json');
  const data = await res.json();
  const byName = new Map(data.map((e) => [e.name, e]));
  let total = 0;

  for (const [id, name] of Object.entries(MAP)) {
    const e = byName.get(name);
    if (!e) {
      console.error('NO ENCONTRADO:', name, '(para', id + ')');
      continue;
    }
    for (let i = 0; i < 2; i++) {
      const rel = e.images[i];
      if (!rel) {
        console.error('SIN IMAGEN', i, name);
        continue;
      }
      const r = await fetch(BASE + '/exercises/' + rel);
      if (!r.ok) {
        console.error('ERROR', r.status, rel);
        continue;
      }
      const buf = Buffer.from(await r.arrayBuffer());
      fs.writeFileSync(path.join(OUT, id + '-' + i + '.jpg'), buf);
      total += buf.length;
      console.log(id + '-' + i + '.jpg', Math.round(buf.length / 1024) + ' KB', '←', name);
    }
  }
  console.log('\nTotal:', (total / 1024 / 1024).toFixed(2), 'MB');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
