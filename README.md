# Pulso — Entrenamiento y bienestar

App web instalable (PWA) con **Momo**, una chinchilla que te acompaña: plan de entrenamiento en casa, hidratación, respiración, pausas y diario. Funciona sin internet una vez cargada y guarda todo en el propio dispositivo.

**En vivo:** <https://noemifagerstromlinck.github.io/pulso-entrenamiento/>

> Basada en `plan_entrenamiento_casa.md`. Es una guía general de ejercicio, no una evaluación médica. Si algo duele, detente.

---

## Qué incluye

- **Momo**, la mascota: te saluda por tu nombre, celebra contigo, se duerme cuando toca descansar y te acompaña en las pausas.
- **Bienestar**: hidratación con meta diaria, respiración guiada, pausas de un minuto, check-in de ánimo y diario.
- **Detalles cute**: confeti cuando cumples una meta, saludo personalizado y avisos dulces de Momo mientras la app está abierta.
- **Plan personalizado**: cuestionario de 12 pasos (objetivo, experiencia, días, tiempo, equipo, prioridades, molestias y cardio) que arma la rutina y la progresión.
- **Calendario semanal** con las sesiones de fuerza, cardio, recuperación y descanso.
- **Acceso a la rutina de ayer** en la portada, pensado para quienes entrenan después de medianoche (a las 00:xx se marca con la hora).
- **Rutina completa**: series, repeticiones, descanso, indicaciones y etiquetas por ejercicio.
- **Demos animadas**: cada ejercicio tiene una miniatura en movimiento (inicio/fin) y una ficha "Cómo se hace" a pantalla completa.
- **Registro serie por serie**: peso en kg, banda de 5/6/7 kg, repeticiones o tiempo, y esfuerzo percibido (1–10).
- **Temporizador de descanso** con anillo, sonido, vibración y botón +15 s. Se inicia solo al marcar una serie.
- **Progreso**: evolución de carga por ejercicio, series por semana, historial de sesiones y mapa de constancia de las 8 semanas.
- **Medidas** cada 4 semanas: cintura, cadera, muslo y brazo, con gráfico.
- **Diario** con estado de ánimo y notas.
- **Respaldo** completo en JSON y exportación del calendario en `.ics`.
- **Modo offline** y diseño mobile-first.

Las semanas 1 y 2 usan **2 series por ejercicio** automáticamente; desde la semana 3 aparecen las series objetivo. Todo se puede editar o saltar sin que la app lo trate como un fracaso.

---

## Plan a tu medida

La primera vez que abres Pulso te hace 12 preguntas:

1. Objetivo (recomposición, glúteos/piernas, perder grasa o salud).
2. Experiencia.
3. Días por semana.
4. Tiempo real por sesión.
5. Días concretos.
6. Equipo disponible (peso corporal, bandas, barra, mancuernas, silla, stepper).
7. Hasta 3 prioridades (glúteos, piernas, espalda, brazos, core, hombros, cardio).
8. Molestias o lesiones (rodillas, espalda baja, hombros).
9. Cardio preferido.
10. Fecha de inicio y hora del recordatorio.
11. Revisión con resumen, sesiones y fuentes.
12. Crear el plan.

El generador elige el split (full-body o tren superior/inferior), los ejercicios disponibles según tu equipo, las series y descansos según el tiempo, y evita los movimientos que cargan una zona sensible. Las semanas 1–2 son de técnica con 2 series; desde la semana 3 suben las series y la progresión.

Puedes **ajustarlo** desde **Plan → Ajustar** o **Ajustes → Mi plan**. También puedes **volver al plan original** de la etapa 1 sin perder tus registros.

> Es una guía general de ejercicio, no una evaluación médica ni una prescripción individual.

---

## Bienestar con Momo

La pestaña **Bienestar** está pensada para los días en que el cuerpo pide otra cosa:

- **Hidratación**: meta diaria de agua (2.000 ml por defecto, ajustable en Ajustes), botones de +250 ml y −250 ml, vasos, historial de 7 días y Momo que se pone feliz al llegar.
- **Respiración guiada**: patrones Calma 4-4, Caja 4-4-4-4 y 4-7-8, con sesiones de 1, 3 o 5 minutos, círculo que crece y se achica, y un chime suave al terminar.
- **Pausa de 1 minuto**: un micro-descanso para soltar los hombros, mirar lejos y respirar.
- **Check-in de ánimo**: cinco caritas, historial de la semana y un mensaje de Momo. No hay respuestas incorrectas.
- **Diario**: las notas siguen ahí, ahora dentro del espacio de bienestar.
- **Recordatorios suaves**: si activas los avisos, Momo te recuerda entrenar, beber agua o hacer un check-in mientras la app está abierta. Para avisos con la app cerrada, el calendario de entrenamiento sigue siendo la vía.

> Momo es un acompañamiento amable, **no terapia ni un servicio de salud mental**. Si estás pasando por un momento difícil, habla con alguien de confianza o con un profesional. Si necesitas ayuda urgente, contacta a tu servicio de emergencia local.

### Base de las recomendaciones

- **OMS 2020**: 150–300 minutos de actividad moderada por semana y fuerza de todos los grupos principales al menos 2 días por semana. [Guía](https://www.who.int/publications/i/item/9789240015128)
- **ACSM 2026** (position stand): entrenar todos los grupos al menos 2 veces por semana, 2–3 series por ejercicio, ~10 series por grupo muscular por semana para hipertrofia; la constancia pesa más que el plan perfecto. Bandas y peso corporal son efectivos. [Resumen](https://acsm.org/resistance-training-guidelines-update-2026/)
- **Entrenamiento en casa**: las revisiones de programas no supervisados muestran mejoras en fuerza y función, con la adherencia como principal desafío. [Revisión 2021](https://doi.org/10.1016/j.arr.2021.101368)
- **Glúteos**: 2–3 sesiones por semana, 10–20 series duras semanales y variedad de empuje de cadera, sentadilla, bisagra, zancada y abducción. [Revisión 2025](https://www.frontiersin.org/articles/10.3389/fphys.2025.1542334/full)

---

## Usarla en el celular

### 1. Ábrela desde el celular

Abre esta URL en el navegador del teléfono:

**<https://noemifagerstromlinck.github.io/pulso-entrenamiento/>**

También puedes probarla en el computador con:

```powershell
cd mi-entrenamiento
python -m http.server 4173
```

Y abrir `http://localhost:4173`.

### 2. Instalarla

- **iPhone (Safari):** botón Compartir → **Añadir a pantalla de inicio**.
- **Android (Chrome):** menú ⋮ → **Instalar app** (o el botón que aparece en Ajustes dentro de Pulso).

También queda disponible el botón **Instalar Pulso** en *Ajustes* cuando el navegador lo permite.

La primera vez que la abras te hará el cuestionario para armar tu plan. Puedes saltarlo y usar el plan original, o personalizarlo después desde **Plan → Ajustar**.

### 3. Recordatorios constantes (lo importante)

El navegador solo puede enviar avisos mientras la app está abierta. Para que el celular te avise **siempre**, el plan se agrega al calendario del sistema:

1. En Pulso: **Ajustes → Añadir rutina al calendario** (o el botón en **Plan**).
2. Se descarga `pulso-rutina.ics`.
3. Ábrelo:
   - **iPhone:** se abre en Calendario → *Añadir todos*.
   - **Android:** con Google Calendar → *Importar*.
   - **Google Calendar en computador:** Configuración → Importar y exportar → Importar.
4. Quedan los **eventos semanales de tu plan durante 8 semanas** (6 en el plan original; 4 o más en el personalizado), cada uno con aviso **30 minutos antes**.

La hora del recordatorio se configura en *Ajustes → Hora del recordatorio* antes de descargar el archivo. El archivo `pulso-rutina.ics` incluido en esta carpeta ya está generado con inicio el **lunes 7 de diciembre de 2026 a las 18:30**.

> Si cambias la fecha de inicio en la app, vuelve a descargar el calendario para regenerarlo.

---

## Tus datos

- Se guardan en `localStorage` del navegador, en tu dispositivo. No se envían a ningún servidor.
- **Ajustes → Descargar respaldo** genera un `.json` con historial, medidas y diario.
- **Ajustes → Restaurar respaldo** lo recupera.
- Si borras los datos del navegador o desinstalas la app, se pierde el historial. Descarga un respaldo de vez en cuando.

---

## Estructura

```
mi-entrenamiento/
├─ index.html               # shell de la app
├─ privacidad.html          # política de privacidad
├─ PLAY_STORE.md            # checklist para Android
├─ manifest.webmanifest     # instalación PWA
├─ sw.js                    # caché offline
├─ pulso-rutina.ics         # calendario listo para importar
├─ assets/
│  ├─ styles.css            # sistema visual
│  ├─ app.js                # lógica, rutas, gráficos, temporizador
│  ├─ data.js               # plan original de 8 semanas
│  ├─ library.js            # biblioteca de ejercicios con demos
│  ├─ planner.js            # generador del plan personalizado
│  ├─ fonts/                # Fredoka + Nunito (autoalojadas)
│  └─ img/exercises/        # demos: 2 fases por ejercicio
├─ icons/                   # íconos PWA con Momo
└─ tools/
   ├─ make-icons.cjs        # regenera los PNG del ícono
   ├─ generate-ics.cjs      # regenera el calendario
   └─ fetch-demos.cjs       # descarga las demos públicas
```

## Demos de movimiento

Las miniaturas y fichas animadas usan las dos fases (inicio y fin) del dataset [free-exercise-db](https://github.com/yuhonas/free-exercise-db), publicado bajo **Unlicense (dominio público)**. La app las alterna con CSS para mostrar el recorrido del ejercicio.

Son referencias visuales: el equipo y el rango pueden variar respecto a tu casa. Cada ficha incluye una nota para adaptar la demo a banda, barra o peso corporal. Para regenerarlas:

```powershell
node tools/fetch-demos.cjs
```

## Desarrollo

```powershell
# regenerar íconos (sin dependencias)
node tools/make-icons.cjs

# regenerar las demos desde free-exercise-db
node tools/fetch-demos.cjs

# regenerar el calendario con otra fecha/hora
$env:PULSO_START="2026-12-07"; $env:PULSO_TIME="18:30"; node tools/generate-ics.cjs
```

Al publicar cambios, sube el número de `CACHE` en `sw.js` (`pulso-v15`, `pulso-v16`…) para que los dispositivos tomen la versión nueva.

---

## Android / Play Store

La PWA ya se instala desde Chrome. Para publicarla en Google Play falta la cuenta de desarrollador, la app Android (TWA o Capacitor), la firma, los assets de la ficha y los formularios de Play. El checklist completo está en **[PLAY_STORE.md](PLAY_STORE.md)**.

La política de privacidad para la ficha está en **<https://noemifagerstromlinck.github.io/pulso-entrenamiento/privacidad.html>**.

---

## Nota de seguridad

El plan original recuerda revisar barra, discos, cierres y bandas; no anclar bandas a muebles inestables; usar calzado estable en el stepper y detenerse ante dolor agudo, mareos o síntomas preocupantes. La app incluye estas reglas en **Plan → Ten en cuenta**.
