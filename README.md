# Pulso — Mi entrenamiento

App web instalable (PWA) para seguir el plan de entrenamiento en casa de 8 semanas. Funciona sin internet una vez cargada y guarda todo en el propio dispositivo.

**En vivo:** <https://noemifagerstromlinck.github.io/pulso-entrenamiento/>

> Basada en `plan_entrenamiento_casa.md`. Es una guía general de ejercicio, no una evaluación médica. Si algo duele, detente.

---

## Qué incluye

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

### 3. Recordatorios constantes (lo importante)

El navegador solo puede enviar avisos mientras la app está abierta. Para que el celular te avise **siempre**, el plan se agrega al calendario del sistema:

1. En Pulso: **Ajustes → Añadir rutina al calendario** (o el botón en **Plan**).
2. Se descarga `pulso-rutina.ics`.
3. Ábrelo:
   - **iPhone:** se abre en Calendario → *Añadir todos*.
   - **Android:** con Google Calendar → *Importar*.
   - **Google Calendar en computador:** Configuración → Importar y exportar → Importar.
4. Quedan **6 eventos semanales durante 8 semanas**, cada uno con aviso **30 minutos antes**.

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
├─ manifest.webmanifest     # instalación PWA
├─ sw.js                    # caché offline
├─ pulso-rutina.ics         # calendario listo para importar
├─ assets/
│  ├─ styles.css            # sistema visual
│  ├─ app.js                # lógica, rutas, gráficos, temporizador
│  ├─ data.js               # todo el plan convertido en datos
│  ├─ fonts/                # Clash Display + Satoshi (autoalojadas)
│  └─ img/exercises/        # demos: 2 fases por ejercicio
├─ icons/                   # íconos PWA generados
└─ tools/
   ├─ make-icons.cjs        # regenera los PNG del ícono
   └─ generate-ics.cjs      # regenera el calendario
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

# regenerar el calendario con otra fecha/hora
$env:PULSO_START="2026-12-07"; $env:PULSO_TIME="18:30"; node tools/generate-ics.cjs
```

Al publicar cambios, sube el número de `CACHE` en `sw.js` (`pulso-v2`, `pulso-v3`…) para que los dispositivos tomen la versión nueva.

---

## Nota de seguridad

El plan original recuerda revisar barra, discos, cierres y bandas; no anclar bandas a muebles inestables; usar calzado estable en el stepper y detenerse ante dolor agudo, mareos o síntomas preocupantes. La app incluye estas reglas en **Plan → Ten en cuenta**.
