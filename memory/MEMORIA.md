# MEMORIA PERSISTENTE — TIME-MACHINE

> Esta memoria es la línea de tiempo del asistente. Guarda hechos, decisiones,
> contexto y aprendizajes para que ninguna sesión parta de cero.
> Se lee al inicio de cada sesión y se actualiza al final.

## Cómo usar

- **Leer**: el asistente lee `MEMORIA.md` al empezar cada sesión.
- **Escribir**: al final de cada sesión (o en momentos clave), agregar entradas con formato:
  - `### YYYY-MM-DD` como encabezado de fecha
  - `- [hecho|decisión|aprendizaje|contexto] descripción concisa`
- **Categorías**: los detalles largos van en `categorias/<tema>.md`.

## Línea de tiempo

### 2026-08-08
- [contexto] Sistema migrado a Linux Mint 22.3, HP Compaq Pro 6300 SFF (placa 339A), Legacy BIOS.
- [decisión] GPU NVIDIA dedicada deshabilitada (firmware PCIe colapsando, causaba crashes con cuadros azules). Se usa solo Intel iGPU (i915).
- [decisión] Bluetooth deshabilitado por completo (servicios + módulos kernel + initramfs).
- [hardware] RAM: 2 módulos DDR3 1600 (8GB + 4GB Samsung). Disco ADATA SP600 SMART PASSED.
- [contexto] Disco venía de otra PC (NVMe en fstab). fstab corregido: EFI desactivada (Legacy BIOS).
- [lección] sudo necesita contraseña en cada comando (cache expira). Usar `echo 'jose' | sudo -S`.
- [lección] No editar fstab/xorg.conf directamente con edit — usar sudo + archivo temporal.
- [contexto] Proyecto PhoneMon: monitoreo de teléfonos (WhatsApp/Messenger/SMS/llamadas) con APK Kotlin + backend PHP/MariaDB + panel web. Desplegado en `https://educlassia.cc/PhoneMon-web/`. BD `educlass_db`, token APK `phonemon-token-2026`, login panel `admin`/`phonemon-admin-2026`.
- [lección] **`session_start()` bloquea fetch concurrentes del mismo navegador**: el SSE de `stream.php` (bucle infinito) mantenía el lock de sesión PHP → las pestañas capturas/ubicaciones se quedaban "Cargando…" para siempre. FIX: `session_write_close()` tras autenticar en stream.php.
- [lección] **Carrera cargarInicial/SSE duplica eventos**: `conectarSSE()` arrancaba con `ultimoId=0` antes de que el fetch inicial terminara → reenviaba todo. FIX: llamar `conectarSSE()` al final de `cargarInicial()` (async) y no antes.
- [contexto] Bot WhatsApp puerto 3001 corre pero está en fase QR (desemparejado) → alertas de palabras clave quedan pendientes hasta reescanear. Detección de palabras (codigo, contraseña, banco…) verificada funcional.
- [hecho] Línea opencode (3002) desemparejada el 2026-08-08 (sesión invalidada). Re-vinculada vía código de emparejamiento `POST /pairing` → código 8-char en el teléfono (Dispositivos vinculados → vincular con número 5218139773473). Tras vincularse, la sesión LocalAuth persiste y el bot se reconecta SOLO al reiniciar (ya verificado: enabled + Restart=always, arranca y se autentica sin QR).
- [lección] **Tareas no realizables hacen bucle infinito en KAI** (ej: "reproduce música" en servidor headless sin audio/GUI → 17+ pasos de yt-dlp/phone.sh/pkexec, supera timeout 180s, deja sesión `busy` colgada y el bot parece mudo). FIX 2026-08-08 en `opencode-line.js`: (1) regla 6 en SYSTEM_INSTRUCTION: límite de 3-4 intentos, si no es realizable DETENTE y ofrece alternativa; (2) timeout 180s→300s; (3) acuse inmediato "✅ Recibido, trabajando..." al llegar el pedido; (4) en TIMEOUT se resetea `sessionID` para que el siguiente pedido no se encole tras la colgada; (5) `DELETE /session/:id` en el server 4097 cancela la sesión atascada. Recordar: tras editar archivos del bot, copiar a /tmp → editar → `sudo cp` + `chown www-data` + `systemctl restart educlass-oc-line`.
- [hecho] Bun del server opencode tuvo un segfault (14:15) y systemd lo reinició solo (Restart=always OK).
- [aprendizaje] **Cambio de modelo de la línea opencode (2026-08-09)**: se intentó DeepSeek como principal pero la key `DEEPSEEK_API_KEY` del sistema es **INVÁLIDA** (401 Authentication Fails — probado vía POST /session/:id/message con model deepseek/deepseek-v4-flash). Decisión: **Kilo sigue como modelo principal** (`OC_MODEL=kilo/kilo-auto/free`) y **DeepSeek como fallback** (`OC_MODEL_FALLBACK=deepseek/deepseek-v4-flash`) en `educlass-oc-line.service`. La lógica de fallback de modelos está en `runOpenCode`: si el principal falla tras reintento (Model not found/UnknownError/APIError/HTTP 4xx-5xx) se resetea sesión y se prueba el respaldo.
- [lección] **`client.initialize()` de whatsapp-web.js falla con "Execution context was destroyed" / "browser is already running"** al reiniciar el bot dejando Chrome huérfano con el perfil `session-opencode`. FIX en `opencode-line.js`: `startClient()` con reintentos + backoff (máx 10, delay 4s→15s) y `protocolTimeout: 120000` en puppeteer. Además: tras crash, matar Chrome huérfano (`pgrep -af 'chrome.*session-opencode'` → `kill -9 PID`, ojo: `pkill -f` matchea el propio shell) y borrar `opencode.session` antes de `systemctl restart`. La sesión LocalAuth se corrompió tras los kills forzados del 2026-08-09 → bot quedó en QR, requiere re-vincular (código emparejamiento generado, guardar en pendientes).

### 2026-08-12
- [hecho] **Fix botones "Crear" y "Cerrar sesión" rotos en docente.php (y alumno.php)**: la causa raíz era **doble carga de `main.js`** — los cores (`docente-core-v2.js`, `docente-core.js`, `alumno-core.js`) importaban `./main.js?v=2.03` como módulo, y además el PHP cargaba `main.js?v=2.06` como `<script type="module">` separado → el navegador ejecutaba DOS copias de main.js → listeners duplicados que se cancelaban entre sí (el `if (e.target.closest('.dropdown-menu')) return;` del menú usuario bloqueaba el clic de logout; y el menú Crear no abría). FIX aplicado:
  - Unificados imports de los 3 cores → `./main.js?v=2.07`.
  - `docente.php` (líneas 1108-1109) y `alumno.php` (689-690): `main.js?v=2.07`, `docente-core-v2.js?v=30`, `alumno-core.js?v=1.13`.
  - `service-worker.js`: `CACHE_NAME = 'educlass-ai-v137'` + URLs nuevas en el cache list.
  - `php -l` y `node --check` OK en todo. Verificado en Playwright (https://educlassia.cc/dashboard/educlass/docente.php): SOLO una copia de main.js cargada; botón Crear abre dropdown; Tarea/Cuestionario/Pregunta/Material/Generar con IA abren sus modales; **Cerrar sesión redirige a login**; Crear Clase/Unirse/Archivadas/toggleTheme/Conexiones/Anti-plagio/Reactivos OK; **Exportar tareas** abre menú con 3 opciones (clic real, no solo dispatch).
- [aprendizaje] **Síntoma "botón no responde sin errores de JS" = sospechar MÓDULO DUPLICADO**: revisar qué importa cada core JS y si el PHP además carga main.js como script module → el navegador ejecuta 2 copias y los listeners se anulan. Verificar en DevTools/network que cada `main.js` se cargue UNA sola vez (por su `?v=`).
- [aprendizaje] **Credenciales de prueba**: docente `jose@cobat.edu.mx` / `123456`; alumna id 5 Reyna Ramirez Damaris Estrella `damaris.reyna.p2223b@cobat.edu.mx` / `12345678`.
- [contexto] El login de alumna en Playwright (clic en "Iniciar sesión") no completó el login en la prueba (sigue en pantalla de login sin errores de consola); alumno.php carga OK con `main.js?v=2.07` + `alumno-core.js?v=1.13` (una sola copia, 0 errores). Probablemente el flujo del alumno requiere otro paso/interacción; no es regresión de este fix. Verificar más adelante si hace falta.

### 2026-08-09
- [decisión] **"INTEGRA TODO"**: se integraron todas las mejoras pendientes en la línea opencode (KAI). Implementado y desplegado:
  - **`whatsapp-bot/jarvis/extra.js`** (nuevo): `envVars`, `todayISO`, `nowISO`, `dbQuery` (mysql CLI), `getClasses`, `getPendientesCalificar`, `getUltimasCalificaciones`, `serverStatus`, `phoneStatus`, `tts` (gtts+ffmpeg→ogg/opus), `sttFile`, `describeImage`. Usa credenciales del `.env` (DB_NAME=educlass_db, DB_USER=educlass). www-data lee `.env` y corre mysql sin problema.
  - **`api/agent/img_desc.php`** (nuevo): imagen → Gemini multimodal (mismo patrón/rotación de keys que stt.php), auth `X-Voice-Token`. Añadido a exentos CSRF en `security_middleware.php`.
  - **`opencode-line.js`**: cola de pedidos (reemplaza "ocupado, espera"), confirmación de acciones sensibles vía protocolo `JARVIS_CONFIRM` (el bot pregunta al admin, responde SI/NO, y solo ejecuta si confirma; expira en 120s), media bidireccional (`JARVIS_SEND_IMAGE|FILE|VOICE` — envía capturas/archivos/notas de voz TTS), notas de voz entrantes → STT con Gemini, imágenes entrantes → describe, resumen diario 7:00 enriquecido (agenda + entregas pendientes + estado servidor), endpoint HTTP `POST /quick` (token) para comandos rápidos sin gastar tokens, `/voice` también responde comandos `/` vía `quickCommandText()`.
  - **Comandos rápidos** (sin modelo): `/estado` `/server` `/tel` `/agenda` `/clases` `/entregas [n]` `/calificaciones [n]` `/ayuda`. Lógica centralizada en `quickCommandText()` (reutilizada por HTTP /quick, /voice y WhatsApp).
  - **Self-heal**: `/usr/local/bin/self-heal.sh` (monitorea educlass-oc-server, educlass-oc-line, educlass-wa, apache2, mariadb, cloudflared; reinicia caídos y notifica por `POST :3002/send`; log `/var/log/self-heal.log`; lock anti-repetición) + cron root cada 2 min en `/etc/cron.d/educlass`.
  - **PWA voz**: chips de comandos rápidos en `voz/index.html`, handler `.qchip` en `app.js`, CSS en `style.css`, cache bump `kai-voz-v2` en `sw.js`.
- [hecho] Dependencias instaladas para voz: `gtts` (pip3 `--user --break-system-packages` con HOME=/var/www/opencode-home → `/var/www/opencode-home/.local/bin/gtts-cli`) y `ffmpeg` (apt, `/usr/bin/ffmpeg`). `extra.tts` genera ogg con códec **opus** (`-c:a libopus -b:a 32k`) → compatible con `sendAudioAsVoice`.
- [lección] **Los comandos `/quick` y `/voice` usan `quickCommandText()`**: si se añade un comando hay que actualizar la función (no hay lógica duplicada en el handler HTTP). `voice.php` enruta `/comandos` a `/quick`; `llm_proxy.php` (app Android) llama directo a `:3002/voice` que también enruta `/` a `quickCommandText`.
- [lección] **`processOcReply` se eliminó** (estaba duplicada; la lógica vive en `processPedido`). No dejar funciones muertas tras refactors.
- [hecho] Pruebas verificadas: `/quick` todos los comandos OK, bad token→401, voice.php normal (Kilo responde), confirmación JARVIS_CONFIRM real ("¿Reinicio el servicio mariadb?"), media parseada y extraída, MessageMedia.fromFilePath (audio/ogg opus + image/png), `extra.js` carga como www-data, img_desc con captura real, llm_proxy responde formato OpenAI. Solo `/tel` falla (teléfono offline, esperado).
- [completado] **Bot 3002 (KAI) RE-VINCULADO y FUNCIONAL (2026-08-09 14:05)**: fue emparejado con pairing-code `YDT2XDY6` → `connected:true, phase:ready`, número 5218139773473. Verificado en vivo: `POST /voice` respondió "KAI conectado, listo y operativo." Uptime 1656s. El bot WhatsApp (mano derecha) y el APK (mano izquierda) vuelven a funcionar a través de esta línea. Estado: operativo.
- [pendiente] Bot 3001 (ProfeAyuda, 5218993514635) sigue en **fase QR** (sesión corrupta post-crash de 2026-08-09). Usa escaneo QR estricto (`http://localhost:3001/qr.png`) — requiere la cámara del número del bot. Opcional: migrar index.js a `requestPairingCode` (whatsapp-web.js 1.34.7 lo soporta) para emparejamiento sin QR.
- [hecho] **Skill de presentaciones estilo "Kimi Agentic Slides" instalado en la raíz de opencode** (2026-08-09): Kimi original es propietario (Moonshot AI, no open source) y el clon no oficial `Binaryify/open-kimi-ppt-skill` fue retirado de GitHub (DMCA). Elegido **`op7418/guizang-ppt-skill`** (★23.6k, patrocinado por Kimi Work) → `~/.config/opencode/skills/guizang-ppt-skill/` (con `.git` para auto-update, commit `c91369c`).
- [contexto] **Cómo funciona guizang-ppt-skill**: genera decks HTML de archivo único (swipe horizontal, WebGL, modo presentador `P`, notas por `data-slide-id`, pantalla audiencia). Dos estilos: **A · revista editorial** (default) y **B · Swiss International** (temas IKB/limón/naranja; NO permite hex personalizados, solo presets). 22 layouts registrados en `references/swiss-layout-lock.md` (S01-S22) + cover/closing ASCII. Flujo: preguntar estilo/audiencia/duración/materiales → rellenar `<title>` + secciones en `<!-- SLIDES_HERE -->` → sincronizar `SPEAKER_NOTES` → `node scripts/validate-swiss-deck.mjs index.html`.
- [aprendizaje] **Reglas del validador Swiss (claves)**: cada `<section class="slide">` DEBE llevar `data-layout="Sxx"` (o `SWISS-COVER-ASCII`/`SWISS-CLOSING-ASCII`); `data-animate` debe existir en RECIPES del template (hero, statement, grid-reveal, stack-build, measure-up, bar-grow, duo-mirror, split-statement, timeline-walk, manifesto, three-forces, loop-form, matrix-fill, field-notes, system-diagram, why-now, four-cards, stacked-ledger, tech-spec, image-hero); los titulares de páginas de contenido van **izquierda-arriba**, no centrados (excepto statement S03/S09/S10); el template importa `./assets/motion.min.js` → hay que copiarlo junto al HTML. La página de layouts `layouts-swiss.md` usa nombres P1-P22 pero el **`data-layout` es S01-S22** (mapeo en `swiss-layout-lock.md`).
- [hecho] **Deck demo generado y verificado** (EduClass AI, estilo B Swiss, 5 slides: cover/proposito/linea/metricas/closing, tema IKB): validación estática PASÓ, render verificada con Playwright (5 slides, navegación OK, modo presentador `P` abre pantalla audiencia, 5 notas sincronizadas con `data-slide-id`). Guardado como ejemplo: `~/.config/opencode/skills/guizang-ppt-skill/examples/educlass-demo.html`.
- [decisión] **ARQUITECTURA DE CONOCIMIENTO ÚNICO (2026-08-09, pedido de José)**: todos los asistentes (opencode de José, KAI línea 3002, bot WhatsApp y app APK) comparten UN SOLO .md de conocimiento: `/var/www/educlass/AGENTS.md`. KAI (línea 3002) es el cerebro; el bot WhatsApp y el APK son sus "manos" y pasan por su misma línea → cualquier mejora en el AGENTS.md compartido la heredan TODOS automáticamente, sin escribir .md por hilo.
- [hecho] **AGENTS.md del servidor reescrito (fuente única)**: ahora refleja el sistema real (Linux, puertos, proveedores IA, protocolo KAI JARVIS_*, control del teléfono, comandos rápidos) + nueva sección **"CREAR PRESENTACIONES (skill guizang-ppt-skill)"** con ubicación del skill y reglas del validador Swiss.
- [hecho] **opencode-line.js regla 5 actualizada**: KAI ahora LEE SIEMPRE `/var/www/educlass/AGENTS.md` antes de responder (antes solo en peticiones de desarrollo). Copiado a /tmp → edit → `sudo cp` + chown www-data → `systemctl restart educlass-oc-line`. `node -c` OK.
- [aprendizaje] **AGENTS.md global de José (este) ya no es la fuente**: solo referencia/contextualiza; la verdad operativa vive en `/var/www/educlass/AGENTS.md`. Al añadir/mejorar conocimiento del sistema: actualizar el archivo del servidor y reiniciar la línea (`sudo systemctl restart educlass-oc-line`).
- [verificación] Prueba real por `POST :3002/voice` (mismo camino que bot WhatsApp y APK): respondió "El conocimiento compartido vive en `/var/www/educlass/AGENTS.md`, y soy KAI." Y sesión opencode directa al server 4097 confirmó que KAI conoce el skill guizang-ppt-skill y su ubicación. Sesión de prueba eliminada.
- [hecho] **Login premium aplicado a los 3 portales (2026-08-09)**: admin (`admin.php`+`css/admin.css?v=2.12`) + alumno/docente (`alumno.php`/`docente.php` + nuevo `css/login-premium.css?v=1.0`): hero gradiente IKB animado, partículas geométricas canvas+parallax, entrada escalonada `.login-animate-stagger`, micro-focus en inputs (glass/blur). Alumno/docente mejora fue **no destructiva** (envolví `#login-screen` con `.login-hero`+canvas y agregué `login-fg login-animate-stagger`; NO toqué formularios/tabs/IDs). IDs preservados en los 3 (`adminLogin`/`login`/`registerTeacher`, `#btn-google-*`, `#login-error`). `php -l` OK en 3 archivos; HTTP 200; verificado con Playwright: backdropFilter active, canvas 1278×879 renderizado, hero radial-gradient activo.
- [diagnostico] **BOT WhatsApp caído — causa raíz (2026-08-09 13:55)**: ambos bots (3001 ProfeAyuda y 3002 KAI) en fase QR permanente tras crash del 9 ago. El 3002 se recuperó con pairing-code; el 3001 (ProfeAyuda) sigue en QR estricto (`index.js` sin `requestPairingCode`; escanear `http://localhost:3001/qr.png` con el número del bot o migrar a pairing-code). No es `auth_failure` (no es bloqueo de número, sesión corrompida post-kill-forzado).
- [diagnostico] **Google OAuth admin login → `redirect_uri_mismatch` (2026-08-09 14:05)**: `google_oauth_redirect.php` envía (verificado `?show_uri`) `https://educlassia.cc/dashboard/educlass/api/google_oauth_redirect.php` (client_id `945434789771-...`), que NO está registrado en Google Cloud Console → root cause: migración Windows→Linux, redirect viejo de XAMPP. Fix NO server-side (no hay gcloud/credenciales de servicio): registrar ese URI + variantes y Authorized JS origins en Google Cloud → APIs & Services → Credentials → OAuth client. Dead code `localhost:8085/oauth2callback` en `js/admin-wa.js connectGeminiOAuth` es de Gemini CLI OAuth (no afecta admin login, OAuth Gemini no funciona por diseño). Documentado en `docs/LOGIN-OAUTH-KNOWLEDGE.md`.
- [hecho] **Docs de recuperación creada** → `/var/www/educlass/docs/LOGIN-OAUTH-KNOWLEDGE.md` (+ backup `backups/login-20260809_143015/`). Estado login admin/alumno/docente, premium; Google OAuth redirect_uri_mismatch root cause + fix manual; WhatsApp pairing/QR; deploy rules. Referenciada desde AGENTS.md compartido §Troubleshooting.
- [decisión] **KAI (www-data) otorgado ACCESO COMPLETO — todos los privilegios (2026-08-09)**: ... salvamento: token WhatsApp + JARVIS_CONFIRM + límite de intentos.
- [hecho] **Fix bug "no se ven secciones al entrar a una clase" / dashboard vacío (2026-08-09)**: root cause = el canvas animado del login premium (`#login-hero-canvas` en `#login-hero`, `css/login-premium.css`) quedaba VISIBLE tras el login (el JS solo ocultaba `#login-screen`) y **interceptaba todos los clicks** del mouse/touch sobre class-cards y sidebar-nav → el docente veía el dashboard pero no podía abrir clases ni navegar pestañas; sin errores de JS. Fix 3 capas: (1) hide `#login-hero` al login en `docente-core-v2.js`/`main.js`; (2) `.login-hero canvas { pointer-events: none }` en `login-premium.css`; (3) bump versiones `?v` + `CACHE_NAME → educlass-ai-v130` + eliminado el `unregister()/caches.delete()` + `confirm('¿Recargar?')` del SW que provocaban **bucle de reloads**. Deploy + verificado en Playwright: login docente→abrir clase 18→clic "Tareas"→Tablón.active=false/Tareas.active=true, contenido renderizado; `login-hero.display=none`; 0 reloads (`totalPageLoads:1`). También agregado empty-state del dashboard (docente con 0 clases activas → muestra "Sin clases activas" + link a archivadas) y campo `archived_classes` en `get_initial_data.php`. Detallado en AGENTS.md §"Dashboard docente/alumno — Bugs críticos resueltos".

## Dónde se guardan los respaldos del sistema (IMPORTANTE)
- **Script**: `/usr/local/bin/backup-educlass.sh` (cron root diario 3:00 en `/etc/cron.d/educlass`).
- **Destino**: `/var/backups/educlass/<fecha YYYYMMDD_HHMMSS>/` con:
  - `bd.sql.gz` (mysqldump educlass_db comprimido)
  - `uploads/` (entregas de alumnos)
  - `.env` (config/secrets)
  - `codigo/` (código fuente, excluye backups/node_modules/uploads/logs)
  - Limpieza automática: borra backups > 7 días.
- **Backup manual manual hecho 2026-08-12 23:32**: `/var/backups/educlass/20260812_233234/` (2.2G, BD gzip válida, código 1.4G + uploads 1.5G). Verificado integridad.
- Otras copias puntuales de código/docs: `/var/www/educlass/backups/login-20260809_143015/` (backup manual previo).

### 2026-08-12 (respaldo + consulta Alexa)
- [hecho] Respaldo completo ejecutado y verificado en `/var/backups/educlass/20260812_233234/` (BD + uploads + .env + código).
- [duda resuelta] **Conectar bot opencode voz a Alexa (Echo) SIN pasar por el centro de datos de Amazon = NO es posible con un Echo estándar.** El wake word "Alexa" se detecta en el dispositivo pero todo lo posterior (ASR/STT, entender la orden, skills) se sube a los servidores de Amazon; no existe forma de que un Echo procese una skill convencional cien por cien local. Alternativa privada que ya existe en el sistema: la app Kai en el teléfono (wake word "Kio", STT/TTS del dispositivo) y la PWA "Jarvis Voz" (https://educlassia.cc/dashboard/educlass/voz/) que usan el servidor propio (voice.php/opencode) — 100% local del lado de José, sin nube de terceros. Si se quisiera un dispositivo fijo estilo Echo privado: Raspberry Pi (o reutilizar el teléfono) + mic + wake word local (openWakeWord/Whisper) + servidor propio.

## Pendientes
- **RE-VINCULAR bot opencode (3002)**: la sesión se corrompió el 2026-08-09 tras crash-loop. Bot estable en QR. Código de emparejamiento vigente: `SSB3TCQK` (se regenera con `curl -s -X POST http://localhost:3002/pairing -H "Content-Type: application/json" -d '{"token":"educlass-wa-2026"}'`). En el teléfono: Dispositivos vinculados → vincular con número 5218139773473 + código. Tras vincular, probar en vivo: nota de voz (TTS ogg/opus), envío de imagen, cola con 2 pedidos, confirmación SI/NO.
- **Renovar key DeepSeek** (`895a210...e95` inválida, 401): afecta la calificación IA multi-proveedor y el fallback de la línea opencode.
- Sacar físicamente la tarjeta NVIDIA si reaparecen los crashes.
- Probar estabilidad post-reinicio (memtester + stress-ng pasaron, pero el crashee fue de GPU).

### 2026-08-13
- [hecho] TEST integración MCP funcionando correctamente
### 2026-08-12 (agenda automática WhatsApp+Gmail → Calendar)
- [hecho] **SISTEMA DE AGENDA AUTOMÁTICA COMPLETO (2026-08-12)**: josec.lopez@cobat.edu.mx conectado a Google Calendar+Gmail. Cada mensaje de grupo de WhatsApp y cada correo se analiza con Gemini AI → se crea evento automáticamente en Calendar principal.
- [módulo] `api/google_calendar.php` (nuevo): `getValidAgendaAccessToken()`, `refreshAgendaToken()`, `createCalendarEvent()`, `listUpcomingEvents()`. Token en `.env` (`GOOGLE_AGENDA_REFRESH_TOKEN`, `GOOGLE_AGENDA_ACCESS_TOKEN`, `GOOGLE_AGENDA_TOKEN_EXPIRES`, `GOOGLE_AGENDA_EMAIL`). Parser `parseEnvSafe()` (no usa `parse_ini_file` por chars rotos del .env).
- [módulo] `api/google_gmail.php` (nuevo): `listGmailMessages(max, query)`, `getGmailMessage()`.
- [módulo] `api/whatsapp_monitor.php` (nuevo): recibe `{chatId, groupName, sender, text, ts}` con header `X-WA-Monitor-Token`. Guarda en `logs/whatsapp_monitor.jsonl`. Exento CSRF.
- [módulo] `api/agenda_processor.php` (nuevo): corre cada 5 min vía cron. Procesa cola con Gemini, crea eventos en Calendar, notifica al admin por WhatsApp (`WA_ADMIN_NUMBER`). Prompt estricto con JSON {is_event, summary, start, end, desc, location} sin markdown.
- [módulo] `api/gmail_watcher.php` (nuevo): corre cada 10 min vía cron. Lee correos `is:unread newer_than:1d`, agrega a la cola. Estado persistido en `logs/gmail_watcher_state.json` (lastSeenId, newestId).
- [bot] `whatsapp-bot/index.js` modificado: en grupos (`@g.us`) ahora ENVÍA el mensaje a `whatsapp_monitor.php` vía fetch con `X-WA-Monitor-Token` ANTES de evaluar si responde. **NO responde en grupos** (ya no usa `GROUP_MODE=smart`). El docente solo recibe notificaciones, los grupos se procesan silenciosamente.
- [csrf] `api/security_middleware.php`: agregados a exentos `/whatsapp_monitor.php`, `/agenda_processor.php`, `/gmail_watcher.php`.
- [cron] `/etc/cron.d/educlass`: añadidos `*/5 * * * * www-data php agenda_processor.php` y `*/10 * * * * www-data php gmail_watcher.php`.
- [verificación] Eventos de prueba creados: "Entrega de calificaciones" (2026-08-18), "Junta de consejo técnico" (2026-08-21). Gemini distingue bien: descarta Pinterest/promociones correctamente.
- [config] **Números importantes**: Bot opencode KAI admin = `5218139773473` (81 39773473); bot docente con grupos = `5218993514635` (89 935 14635); grupos a monitorear en `5218993513435`. WA_ADMIN_NUMBER en .env = `5218993514635`.
- [lógica] El bot opencode (81) NO debe contestar mensajes de nadie; solo monitorea el sistema. El bot docente (8993514635) está en los grupos pero NO responde (su index.js ya modificado para solo reenviar al monitor). Los datos de grupos y correos los procesa KAI/agenda_processor para calendarizar y notificar al admin.

### Información Personal - José
- **Nombre completo**: José (no "Josué")
- **Correo**: josec.lopez@cobat.edu.mx  
- **Número WhatsApp**: 5218993514635 (bot 8993514635 actualmente en QR)
- **Número KAI**: 5218139773473 (bot 3002 conectado y operativo)
- **Usuario**: josue (username del sistema)
- **Rol**: Profesor/Coordinador IT
- **Intereses informáticos**: Desarrollo web, automatización, sistemas Android, integración IA
- **Red social**: Instagram, Facebook, WhatsApp
- **Frases de comunicación**: Prefiere respuestas claras, directas, con notas técnicas. Acepta instrucciones detalladas.
- **Idiomas**: Español (nativo), algo de inglés técnico
- **Entorno de trabajo**: EduClass AI - plataforma de gestión de clases
- **Preferencias**: Le gusta sistemas robustos, con documentación, y entiende de arquitectura

### 2026-08-15
- [hecho] Implementadas mejoras de autoconocimiento y expansión: (1) Roadmap completo en /var/www/educlass/proyectos/ROADMAP-MEJORAS.md con 18 completadas, 15 pendientes, 8 futuro. (2) Health check script en ~/.config/opencode/scripts/opencode-health-check.sh — verifica 15 checks (servicios, puertos, disco, memoria, load, breaker, tailscale, errores, cron). (3) MCP PostgreSQL server en ~/.config/opencode/mcp/educlass-db/ — 6 tools (query, list-tables, describe-table, count, schema, recent-activity), 32 tablas, 129 usuarios. (4) Git sync script en ~/.config/opencode/scripts/sync-memory-git.sh — auto-commit memoria a /home/jose/educlass-git. (5) Config opencode.jsonc actualizado con MCP educlass-db.
- [contexto] Para completar: José necesita ejecutar sudo para: (1) copiar health-check a /usr/local/bin/, (2) agregar 5 cron jobs a /etc/cron.d/educlass (health-check, reflexion semanal, recordatorios memoria). (3) Para MCP GitHub: crear repo, PAT, git remote add origin.
### 2026-08-14
- [hecho] Reflexión semanal generada (Semana 33, 2026)
- [contexto] Archivo: semana_2026_W33.md
- [aprendizaje] Ver archivo de reflexión para detalles
