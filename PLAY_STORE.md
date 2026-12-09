# Publicar Pulso en Android / Google Play

Pulso hoy es una **PWA** (app web instalable). En Android ya se puede instalar desde Chrome con **“Instalar app”**, pero eso no la pone en la Play Store. Para publicarla hay dos caminos y esto es lo que falta.

---

## Opción A — TWA (Trusted Web Activity): la más rápida

Envuelve la web en una app Android sin reescribirla. Es la vía típica para una PWA.

**Ventajas:** reutiliza todo el código, actualizas la web y la app se actualiza sola.  
**Límite:** las notificaciones locales nativas siguen dependiendo del calendario; para avisos programados propios conviene la Opción B.

### Lo que falta

1. **Cuenta de Google Play Console** (pago único de USD 25) con verificación de identidad.
2. **Package ID** definitivo, por ejemplo `com.noemifagerstrom.pulso`.
3. **Android App Bundle (`.aab`) firmado** con tu upload key.
4. **Digital Asset Links**: archivo `/.well-known/assetlinks.json` en el dominio con el package y la huella SHA-256 del certificado. Sin esto, la TWA muestra la barra del navegador.
5. **Generar la app** con [PWABuilder](https://www.pwabuilder.com/) o [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) usando la URL:
   `https://noemifagerstromlinck.github.io/pulso-entrenamiento/`
6. **Ficha de Play Store**:
   - Ícono 512×512 (ya existe `icons/icon-512.png`).
   - Feature graphic 1024×500.
   - Al menos 2 capturas de teléfono.
   - Descripción corta (80 caracteres) y descripción completa.
   - Política de privacidad: `https://noemifagerstromlinck.github.io/pulso-entrenamiento/privacidad.html` (ya está creada).
   - Formulario **Data safety**: declarar que no se recopilan ni comparten datos; todo queda local (incluidos agua, ánimo y respiración).
   - Clasificación de contenido y audiencia objetivo (app de fitness para adultos; sin contenido sensible).
   - Declaración de salud: es una guía general de ejercicio, no diagnóstico ni tratamiento.
7. **Nivel de API objetivo** que exija Google Play en el momento de publicar (se actualiza cada año).
8. **Prueba cerrada** antes de producción. Las cuentas personales nuevas suelen exigir un período de testers; revisa el requisito vigente en Play Console.
9. **Firma y versionado**: `versionCode`, `versionName`, keystore resguardado.

---

## Opción B — Capacitor: recomendada si quieres notificaciones nativas

Envuelve la misma web en una app Android real y permite usar plugins nativos, sobre todo **notificaciones locales programadas**.

Con esto podrías tener, sin depender del calendario:

- Aviso 30 min antes de cada sesión, programado en el teléfono.
- Recordatorio semanal recurrente.
- Sonido/vibración nativos.
- Funcionamiento sin abrir la app.

### Lo que falta

1. **Android Studio + JDK + Android SDK** en el equipo de desarrollo.
2. Crear el proyecto con Capacitor y apuntar a `mi-entrenamiento/` como web assets.
3. Instalar `@capacitor/local-notifications` y programar los recordatorios desde el plan.
4. Ícono adaptativo y splash screen.
5. Firmar el AAB con una **upload key**.
6. Todo lo de Play Console de la Opción A (cuenta, ficha, privacidad, data safety, testing, etc.).

> Nota: el calendario `.ics` actual ya funciona y no requiere nada de esto. La Opción B es para que los recordatorios sean 100 % nativos y no dependan de la app de calendario.

---

## Estado actual del proyecto

| Requisito | Estado |
|---|---|
| HTTPS | ✅ GitHub Pages |
| PWA instalable | ✅ manifest + service worker |
| Funciona offline | ✅ app y demos cacheadas |
| Ícono 512 | ✅ `icons/icon-512.png` |
| Ícono maskable | ✅ `icons/icon-512-maskable.png` |
| Política de privacidad | ✅ `privacidad.html` |
| Datos locales, sin backend | ✅ |
| Assets de Play (feature graphic, capturas) | ⬜ por generar |
| Cuenta Play Console | ⬜ a nombre de la dueña |
| Package ID + AAB firmado | ⬜ |
| Asset links (si TWA) | ⬜ |
| Data safety / content rating | ⬜ |

---

## Recomendación

- **Ahora:** sigue usando la PWA instalada; ya funciona y recuerda con el calendario.
- **Para la Play Store:** si el objetivo principal es aparecer en la tienda, parte con **TWA**. Si el objetivo es que el teléfono avise solo y sin calendario, invierte en **Capacitor + notificaciones locales**.
- **Siguiente paso técnico:** preparar el proyecto Capacitor y el plugin de notificaciones, luego generar el AAB. Eso requiere Android Studio/SDK y la cuenta de Play.

---

## Texto sugerido para la ficha

**Nombre:** Pulso — Entrenamiento y bienestar  
**Descripción corta:** Rutina, hidratación, pausas y bienestar con Momo.  
**Descripción completa:** Pulso arma un plan de 8 semanas según tus días, tiempo, equipo y foco. Registra series, pesos y medidas, usa el temporizador de descanso y sigue tu progreso. En Bienestar puedes hidratarte, respirar, tomar pausas, registrar tu ánimo y escribir en tu diario junto a Momo. Funciona sin internet y tus datos se quedan en tu teléfono.

**Disclaimer:** Pulso es una guía general de ejercicio y un acompañamiento de hábitos, no una evaluación médica ni terapia. Si tienes dolor, una condición de salud o estás pasando por un momento difícil, consulta a un profesional. Si necesitas ayuda urgente, contacta a tu servicio de emergencia local.
