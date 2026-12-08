/* Pulso — datos del plan de entrenamiento
   Basado en "Plan de entrenamiento en casa — Etapa 1" (8 semanas). */

(function (global) {
  'use strict';

  const WARMUP = [
    { name: 'Marcha suave en el lugar', detail: '60 segundos' },
    { name: 'Círculos de hombros', detail: '10 hacia cada lado' },
    { name: 'Bisagra de cadera sin peso', detail: '10 repeticiones' },
    { name: 'Sentadillas a rango cómodo', detail: '8 repeticiones, sin peso' },
    { name: 'Puentes de glúteos', detail: '10 repeticiones, sin peso' },
    { name: 'Serie muy liviana del primer ejercicio', detail: 'la mitad de las reps' }
  ];

  const SESSIONS = {
    fuerzaA: {
      id: 'fuerzaA',
      name: 'Fuerza A',
      subtitle: 'Glúteos · espalda · brazos',
      kind: 'strength',
      letter: 'A',
      duration: '45–55 min',
      focus: 'Glúteos, cadena posterior, espalda y brazos',
      exercises: [
        {
          id: 'puente-gluteos',
          name: 'Puente de glúteos en el suelo',
          sets: 3, reps: '12–15', rest: 90, load: 'bar',
          note: 'Empieza sin peso; luego añade la barra acolchada si es cómoda y segura. Protege la pelvis y asegura los discos.',
          tags: ['Glúteo', 'Cadena posterior']
        },
        {
          id: 'peso-muerto-rumano',
          name: 'Peso muerto rumano',
          sets: 3, reps: '10–12', rest: 120, load: 'bar',
          note: 'Barra liviana. Espalda neutra y movimiento desde la cadera, no desde la lumbar.',
          tags: ['Cadena posterior']
        },
        {
          id: 'remo-banda',
          name: 'Remo con banda',
          sets: 3, reps: '12–15', rest: 75, load: 'band',
          note: 'Tira llevando los codos hacia atrás. La banda debe estar bien asegurada.',
          tags: ['Espalda']
        },
        {
          id: 'curl-banda',
          name: 'Curl de bíceps con banda',
          sets: 2, reps: '10–12', rest: 60, load: 'band',
          note: 'Controla la bajada. Codos cerca del torso, sin balanceo.',
          tags: ['Bíceps']
        },
        {
          id: 'triceps-banda',
          name: 'Extensión de tríceps con banda',
          sets: 2, reps: '10–12', rest: 60, load: 'band',
          note: 'Mantén los codos estables y pegados al cuerpo.',
          tags: ['Tríceps']
        }
      ],
      tips: [
        'Semanas 1–2: haz 2 series de cada ejercicio.',
        'Si no puedes asegurar la banda de forma firme y segura, omite el ejercicio de banda anclada.'
      ]
    },

    cardioCore: {
      id: 'cardioCore',
      name: 'Cardio + core',
      subtitle: 'Stepper suave · estabilidad',
      kind: 'cardio',
      letter: 'C',
      duration: '20–30 min',
      focus: 'Stepper suave y estabilidad abdominal',
      exercises: [
        {
          id: 'stepper',
          name: 'Mini stepper',
          sets: 1, reps: '10–15', rest: 0, load: 'none', timed: true, unit: 'min',
          note: 'Ritmo cómodo, pudiendo hablar en frases. Aumenta gradualmente hasta 20 minutos si se tolera bien.',
          tags: ['Cardio']
        },
        {
          id: 'dead-bug',
          name: 'Dead bug',
          sets: 2, reps: '8–10', rest: 45, load: 'none', perSide: true,
          note: 'Lumbar pegada al suelo. Baja el brazo y la pierna opuestos sin arquear la espalda.',
          tags: ['Core']
        },
        {
          id: 'bird-dog',
          name: 'Bird dog',
          sets: 2, reps: '8', rest: 45, load: 'none', perSide: true,
          note: 'Extiende brazo y pierna contrarios. Cadera estable, sin rotar.',
          tags: ['Core', 'Espalda']
        },
        {
          id: 'plancha',
          name: 'Plancha (rodillas si hace falta)',
          sets: 2, reps: '15–20', rest: 45, load: 'none', timed: true, unit: 's',
          note: 'Cuerpo alineado, abdomen activo, respiración constante.',
          tags: ['Core']
        }
      ],
      tips: [
        'No es necesario acelerar al máximo en el stepper.',
        'Si el core está cansado, prioriza técnica sobre tiempo.'
      ]
    },

    fuerzaB: {
      id: 'fuerzaB',
      name: 'Fuerza B',
      subtitle: 'Piernas · glúteos · hombros',
      kind: 'strength',
      letter: 'B',
      duration: '45–55 min',
      focus: 'Piernas, glúteos, muslos y hombros',
      exercises: [
        {
          id: 'sentadilla',
          name: 'Sentadilla sin peso o con carga liviana',
          sets: 3, reps: '8–12', rest: 105, load: 'bar',
          note: 'Rango cómodo. Usa solo una carga que puedas controlar de principio a fin.',
          tags: ['Piernas', 'Glúteo']
        },
        {
          id: 'zancada-atras',
          name: 'Zancada hacia atrás asistida',
          sets: 2, reps: '8–10', rest: 90, load: 'none', perSide: true,
          note: 'Sujétate de un apoyo estable si hace falta. Si no se siente estable, cambia a sentarte y levantarte de una silla firme.',
          tags: ['Piernas', 'Glúteo']
        },
        {
          id: 'aduccion-cadera',
          name: 'Aducción de cadera acostada de lado',
          sets: 2, reps: '12–15', rest: 60, load: 'none', perSide: true,
          note: 'Eleva la pierna inferior lentamente. Movimiento corto y controlado.',
          tags: ['Muslos']
        },
        {
          id: 'caminata-lateral',
          name: 'Caminata lateral con banda',
          sets: 2, reps: '8–12', rest: 60, load: 'band', perSide: true, unit: 'pasos',
          note: 'Pasos cortos, rodillas alineadas con los pies. Banda firme sobre las rodillas o tobillos.',
          tags: ['Glúteo', 'Muslos']
        },
        {
          id: 'elevacion-lateral',
          name: 'Elevación lateral de hombros',
          sets: 2, reps: '10–12', rest: 60, load: 'band',
          note: 'Banda liviana o sin resistencia. Evita balancearte; sube con control.',
          tags: ['Hombros']
        }
      ],
      tips: [
        'Semanas 1–2: haz 2 series de cada ejercicio.',
        'Si las zancadas no se sienten estables, sustituye por sentarse y levantarse de una silla firme.'
      ]
    },

    recuperacion: {
      id: 'recuperacion',
      name: 'Recuperación activa',
      subtitle: 'Caminata · movilidad',
      kind: 'recovery',
      letter: 'R',
      duration: '20–33 min',
      focus: 'Caminata suave y movilidad',
      exercises: [
        {
          id: 'caminata',
          name: 'Caminata cómoda',
          sets: 1, reps: '15–25', rest: 0, load: 'none', timed: true, unit: 'min',
          note: 'Si es posible, al aire libre. Ritmo en el que puedas conversar.',
          tags: ['Recuperación']
        },
        {
          id: 'movilidad',
          name: 'Movilidad suave',
          sets: 1, reps: '5–8', rest: 0, load: 'none', timed: true, unit: 'min',
          note: 'Caderas, tobillos, columna torácica y hombros. Sin buscar dolor ni estiramientos intensos.',
          tags: ['Movilidad']
        }
      ],
      tips: ['No conviertas este día en otra sesión intensa.']
    },

    fuerzaC: {
      id: 'fuerzaC',
      name: 'Fuerza C',
      subtitle: 'Espalda · brazos · core',
      kind: 'strength',
      letter: 'C',
      duration: '45–55 min',
      focus: 'Espalda, brazos, glúteos y core',
      exercises: [
        {
          id: 'remo-barra',
          name: 'Remo con barra liviana o banda',
          sets: 3, reps: '10–12', rest: 90, load: 'bar',
          note: 'Elige la variante que te permita mantener la espalda estable. Sin tirones.',
          tags: ['Espalda']
        },
        {
          id: 'pull-apart',
          name: 'Aperturas con banda (pull-apart)',
          sets: 2, reps: '12–15', rest: 60, load: 'band',
          note: 'Banda delante del pecho, hombros lejos de las orejas. Aprieta la espalda al abrir.',
          tags: ['Espalda', 'Hombros']
        },
        {
          id: 'puente-gluteos-2',
          name: 'Puente de glúteos en el suelo',
          sets: 3, reps: '12–15', rest: 90, load: 'bar',
          note: 'Pausa breve arriba, sin arquear la zona lumbar. Aprieta glúteos.',
          tags: ['Glúteo']
        },
        {
          id: 'curl-banda-2',
          name: 'Curl de bíceps con banda',
          sets: 2, reps: '10–12', rest: 60, load: 'band',
          note: 'Movimiento controlado, sin balanceo.',
          tags: ['Bíceps']
        },
        {
          id: 'patada-triceps',
          name: 'Patada de tríceps sin peso o con banda',
          sets: 2, reps: '10–12', rest: 60, load: 'band',
          note: 'Mantén el codo quieto; solo se mueve el antebrazo.',
          tags: ['Tríceps']
        },
        {
          id: 'plancha-lateral',
          name: 'Plancha lateral con rodillas apoyadas',
          sets: 2, reps: '15–20', rest: 60, load: 'none', timed: true, unit: 's', perSide: true,
          note: 'Cuerpo alineado. Baja la cadera solo si puedes mantener el control.',
          tags: ['Core']
        }
      ],
      tips: ['Semanas 1–2: haz 2 series de cada ejercicio.']
    },

    cardioOpcional: {
      id: 'cardioOpcional',
      name: 'Cardio suave',
      subtitle: 'Opcional',
      kind: 'optional',
      letter: 'S',
      duration: '10–20 min',
      focus: 'Stepper o caminata a ritmo cómodo',
      exercises: [
        {
          id: 'cardio-suave',
          name: 'Stepper o caminata',
          sets: 1, reps: '10–20', rest: 0, load: 'none', timed: true, unit: 'min',
          note: 'Si hay cansancio o agujetas importantes, cambia por descanso sin culpa.',
          tags: ['Cardio']
        }
      ],
      tips: ['Este día es opcional. Descansar también cuenta.']
    },

    descanso: {
      id: 'descanso',
      name: 'Descanso',
      subtitle: 'Recuperación',
      kind: 'rest',
      letter: 'D',
      duration: '—',
      focus: 'La recuperación forma parte del progreso',
      exercises: [],
      tips: ['Descanso de entrenamiento. No hay nada que compensar.']
    }
  };

  /* Notas para adaptar la demo al equipamiento de casa */
  const DEMO_NOTES = {
    'puente-gluteos': 'Empuja con los talones y aprieta glúteos arriba; evita arquear la lumbar.',
    'peso-muerto-rumano': 'Bisagra de cadera: la barra roza las piernas y los codos quedan relajados.',
    'remo-banda': 'Si la banda no queda firme, omite el ejercicio; no la ancles a algo inestable.',
    'curl-banda': 'Sube sin balancear el torso; baja contando dos segundos.',
    'triceps-banda': 'Codos quietos y cerca del cuerpo; solo se mueve el antebrazo.',
    'sentadilla': 'Rodillas siguiendo la línea de los pies; no dejes que se metan hacia dentro.',
    'zancada-atras': 'Baja en vertical y empuja con el talón de adelante para volver.',
    'aduccion-cadera': 'Movimiento corto y lento; no dejes caer la pierna de golpe.',
    'caminata-lateral': 'Mantén la banda tensionada todo el tiempo; pasos cortos y sin arrastrar los pies.',
    'elevacion-lateral': 'Sube hasta la altura del hombro sin encoger el cuello.',
    'remo-barra': 'Tronco casi paralelo al suelo; tira con los codos hacia la cadera.',
    'pull-apart': 'Abre la banda y junta los omóplatos; vuelve lento.',
    'puente-gluteos-2': 'Pausa un segundo arriba; baja sin soltar la tensión.',
    'curl-banda-2': 'Sube sin balancear el torso; baja contando dos segundos.',
    'patada-triceps': 'Codo pegado al torso; extiende sin mover el brazo.',
    'plancha-lateral': 'Cadera arriba y cuerpo en línea; no aguantes la respiración.',
    'stepper': 'Postura erguida; apoya todo el pie y mantén un ritmo que te deje hablar.',
    'dead-bug': 'Exhala al bajar; si la lumbar se despega, reduce el rango.',
    'bird-dog': 'Extiende brazo y pierna contrarios; no rotes la cadera.',
    'plancha': 'Aprieta abdomen y glúteos; respira durante todo el tiempo.',
    'caminata': 'Camina a un ritmo que te permita conversar.',
    'movilidad': 'Respira lento y no busques el máximo rango.',
    'cardio-suave': 'Si aparece cansancio, cambia por descanso sin culpa.'
  };

  Object.keys(SESSIONS).forEach((sid) => {
    SESSIONS[sid].exercises.forEach((ex) => {
      if (DEMO_NOTES[ex.id]) ex.demoNote = DEMO_NOTES[ex.id];
    });
  });

  const SCHEDULE = [
    { dow: 1, sessionId: 'fuerzaA' },
    { dow: 2, sessionId: 'cardioCore' },
    { dow: 3, sessionId: 'fuerzaB' },
    { dow: 4, sessionId: 'recuperacion' },
    { dow: 5, sessionId: 'fuerzaC' },
    { dow: 6, sessionId: 'cardioOpcional' },
    { dow: 0, sessionId: 'descanso' }
  ];

  const WEEKS = [
    { week: 1, focus: 'Aprender técnica. 2 series por ejercicio, cardio 10–15 min.' },
    { week: 2, focus: 'Repetir técnica y mejorar control. Mantener 2 series.' },
    { week: 3, focus: 'Pasar a las series objetivo si la recuperación es buena.' },
    { week: 4, focus: 'Consolidar repeticiones y registrar cargas.' },
    { week: 5, focus: 'Aumentar un poco la resistencia o las repeticiones, no ambas.' },
    { week: 6, focus: 'Mantener técnica y progresión gradual.' },
    { week: 7, focus: 'Repetir cargas o progresar solo si el rango se completa con facilidad.' },
    { week: 8, focus: 'Revisar registros, energía y medidas. Planificar la siguiente etapa.' }
  ];

  const PRINCIPLES = [
    'Las primeras 2 semanas son de readaptación: 2 series por ejercicio y esfuerzo moderado.',
    'Desde la semana 3, si la recuperación es buena, sube a las series indicadas.',
    'Termina cada serie sintiendo que podrías hacer 2–3 repeticiones más con buena técnica.',
    'No entrenes al fallo durante esta etapa inicial.',
    'Descansa 60–90 segundos entre series; hasta 2 minutos en ejercicios principales.',
    'Haz 5–7 minutos de calentamiento antes de cada sesión de fuerza.'
  ];

  const SAFETY = [
    'Revisa que barra, cierres, discos y bandas estén en buen estado.',
    'No ancles bandas a muebles inestables ni a objetos que puedan soltarse.',
    'Usa calzado estable y mantén el stepper sobre una superficie firme y despejada.',
    'Detén la sesión ante dolor agudo, mareos, falta de aire inusual o dolor en el pecho.',
    'Si una molestia persiste, consulta a un profesional sanitario antes de progresar.'
  ];

  const NUTRITION = [
    'Prioriza comidas regulares y variadas, con una fuente de proteína en las principales.',
    'Incluye frutas, verduras, carbohidratos y grasas saludables. Mantén hidratación y sueño.',
    'No uses dietas extremas ni intentes compensar comidas con ejercicio.',
    'La pérdida de grasa no se dirige a una zona concreta. La fuerza desarrolla músculo donde entrenas.',
    'Referencia general: 1,4–1,8 g de proteína por kg al día si no hay restricciones médicas. No persigas un número exacto desde el primer día.'
  ];

  const LOADS = ['none', 'bar', 'band'];

  const PLAN = {
    title: 'Plan de entrenamiento en casa',
    stage: 'Etapa 1',
    weeks: 8,
    sessions: SESSIONS,
    schedule: SCHEDULE,
    weekGuide: WEEKS,
    warmup: WARMUP,
    principles: PRINCIPLES,
    safety: SAFETY,
    nutrition: NUTRITION,
    loads: LOADS
  };

  global.PLAN = PLAN;
  if (typeof module !== 'undefined' && module.exports) module.exports = { PLAN };
})(typeof window !== 'undefined' ? window : globalThis);
