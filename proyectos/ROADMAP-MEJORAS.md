# 🚀 ROADMAP DE MEJORAS — EduClass AI + opencode

> Última actualización: 2026-08-14
> Estado: Activo — implementando en orden de prioridad

---

## 📊 Resumen de Estado

| Estado | Count |
|--------|-------|
| ✅ Completado | 18 |
| 🔄 En progreso | 0 |
| ⏳ Pendiente | 15 |
| 🔮 Futuro | 8 |

---

## ✅ COMPLETADO

### Sistema EduClass (ya en producción)

| # | Componente | Estado | Archivos clave |
|---|-----------|--------|----------------|
| 1 | Agenda automática WhatsApp → Calendar | ✅ | `agenda_processor.php`, `gmail_watcher.php`, `event_reminders.php` |
| 2 | Confirmación eventos urgentes (SI/NO) | ✅ | `confirm_endpoint.php`, `agenda_confirm.php` |
| 3 | Bot opencode único emisor (3002) | ✅ | `opencode-line.js` |
| 4 | Dashboard agenda web (6 secciones) | ✅ | `proyectos/agenda-automatica/dashboard/` |
| 5 | Detección deadlines ("antes del 18") | ✅ | `agenda_processor.php` prompt |
| 6 | Análisis adjuntos Gmail (PDF/imagen → Gemini) | ✅ | `google_gmail.php`, `gmail_watcher.php` |
| 7 | Eventos recurrentes (RRULE) | ✅ | `google_calendar.php` |
| 8 | Fallback multinivel IA (5 candidatos + circuit breaker) | ✅ | `opencode-line.js`, `ia_breaker.php` |
| 9 | Calidad IA (stats + dashboard) | ✅ | `ia_stats.php`, `ia_client.php` |
| 10 | Agenda por voz (STT Gemini → intentos) | ✅ | `voice_agenda.php` |
| 11 | Backups mejorados (rotación + SHA256 + notifs) | ✅ | `backup-educlass.sh`, `backup.conf` |

### Sistema Autoconocimiento

| # | Componente | Estado | Archivos clave |
|---|-----------|--------|----------------|
| 12 | Hook automático cierre sesión opencode | ✅ | `hooks/opencode-wrapper.sh`, `hooks/on_session_end.sh` |
| 13 | Dashboard memoria web (editor + API) | ✅ | `proyectos/memory-dashboard/` |
| 14 | Prompts reflexión semanal (8 preguntas) | ✅ | `proyectos/reflection-prompts/weekly_reflection.php` |
| 15 | Integración agenda ↔ memoria (recordatorios) | ✅ | `agenda_reminder.php`, `agenda_reminder_monday.php` |

### infraestructura

| # | Componente | Estado | Archivos clave |
|---|-----------|--------|----------------|
| 16 | MCP Server memoria (save/read/search/decide/learn) | ✅ | `memory/mcp-server/` |
| 17 | Wrapper fallback MI opencode raíz (5 providers) | ✅ | `scripts/opencode-with-fallback.sh` |
| 18 | AGENTS.md global actualizado | ✅ | `/var/www/educlass/AGENTS.md` |

---

## ⏳ PENDIENTE — Implementar Ahora

### FASE 1: Infraestructura Crítica (esta semana)

#### P1. Cron Jobs Pendientes
**Prioridad**: 🔴 Crítico | **Esfuerzo**: 5 min | **Estado**: Pendiente manual (sudo)

```bash
# Agregar a /etc/cron.d/educlass:
0 20 * * 5 www-data php /var/www/educlass/proyectos/reflection-prompts/weekly_reflection.php >> /var/log/educlass-reflection.log 2>&1
0 18 * * 5 www-data php /var/www/educlass/proyectos/memory-dashboard/agenda_reminder.php >> /var/log/educlass-memory-agenda.log 2>&1
0 9 * * 1 www-data php /var/www/educlass/proyectos/memory-dashboard/agenda_reminder_monday.php >> /var/log/educlass-memory-agenda.log 2>&1
```

#### P2. Health Check Script
**Prioridad**: 🔴 Crítico | **Esfuerzo**: 15 min

Script `opencode-health-check.sh` que verifica:
- [ ] Servicios systemd (apache2, mariadb, educlass-wa, educlass-oc-line, educlass-oc-server, cloudflared)
- [ ] Puertos abiertos (80, 3001, 3002, 3306, 4097)
- [ ] Disco (`df -h` / <80%)
- [ ] Memoria (`free -m` disponible >500MB)
- [ ] Logs recientes (errores PHP/Node)
- [ ] Breaker state (logs/ia_breaker.json)
- [ ] Conexión Tailscale al teléfono
- [ ] Notificación WhatsApp si algo falla
- [ ] Cron job ejecutándose cada 5 min

#### P3. Monitoreo Automático de Errores
**Prioridad**: 🟡 Alto | **Esfuerzo**: 20 min

- [ ] Script que lee `logs/errores.jsonl` y `logs/pendientes_ia.json`
- [ ] Detecta errores repetidos (>3 veces en 1 hora)
- [ ] Notifica por WhatsApp con contexto
- [ ] Sugiere fix automático basado en patrones conocidos

### FASE 2: Integraciones MCP (esta semana)

#### P4. MCP PostgreSQL
**Prioridad**: 🟡 Alto | **Esfuerzo**: 30 min

Query directa a BD EduClass sin PHP intermediario:
- [ ] Instalar MCP: `@modelcontextprotocol/server-postgres`
- [ ] Configurar conexión: `educlass`/`c2743d88fe1fa5f4e5a82b6a037d7552`/`educlass_db`
- [ ] Tools: `query`, `list-tables`, `describe-table`, `insert`, `update`
- [ ] Testing con queries comunes (usuarios, tareas, entregas)

#### P5. MCP GitHub
**Prioridad**: 🟡 Alto | **Esfuerzo**: 30 min

- [ ] Auto-commit de cambios en memoria (`MEMORIA.md`, categorías)
- [ ] PR reviews automáticos (analizar diff → sugerir mejoras)
- [ ] Issue creation desde WhatsApp ("abre issue: X")
- [ ] Changelog automático semanal

#### P6. MCP Filesystem Avanzado
**Prioridad**: 🟢 Medio | **Esfuerzo**: 15 min

- [ ] `@modelcontextprotocol/server-filesystem` para workspace root
- [ ] Permisos por directorio (no accidentalmente borrar /)
- [ ] Watch para cambios en archivos críticos

### FASE 3: Mejoras opencode Agent (próxima semana)

#### P7. Contexto Persistente Cross-Session
**Prioridad**: 🟡 Alto | **Esfuerzo**: 45 min

- [ ] SQLite en `~/.config/opencode/memory/session-context.db`
- [ ] Tabla `decisions` (qué decidí, por qué, resultado)
- [ ] Tabla `patterns` (qué funcionó, qué no)
- [ ] Tabla `preferences` (configuraciones del usuario)
- [ ] Embeddings para búsqueda semántica (local con `nomic-embed-text` via Ollama)
- [ ] Auto-save al final de cada sesión
- [ ] Auto-load al inicio de cada sesión

#### P8. Auto-Evaluación Post-Tarea
**Prioridad**: 🟢 Medio | **Esfuerzo**: 30 min

- [ ] Hook `on_task_complete` que ejecuta LLM evaluator
- [ ] Métricas: tiempo, cambios, éxito, satisfacción
- [ ] Guarda en `session-context.db` para análisis futuro
- [ ] Dashboard con tendencias (¿estoy mejorando?)

#### P9. Detección Proactiva de Deuda Técnica
**Prioridad**: 🟢 Medio | **Esfuerzo**: 20 min

- [ ] Cron semanal que escanea:
  - `TODO` / `FIXME` / `HACK` en código
  - Tests faltantes (archivos PHP sin test asociado)
  - Dependencias desactualizadas (`npm audit`, `composer audit`)
  - Archivos >500 líneas (candidatos a refactor)
- [ ] Genera reporte en `logs/tech-debt.json`
- [ ] Notifica resumen por WhatsApp

#### P10. Predicción de Fallos
**Prioridad**: 🔵 Bajo | **Esfuerzo**: 45 min

- [ ] Analiza patrones en `logs/errores.jsonl`:
  - Horarios pico de errores
  - Proveedores IA más fallidos
  - Errores recurrentes (mismo fix necesario)
- [ ] ML simple (regresión) sobre datos históricos
- [ ] Alertas preventivas: "DeepSeek ha fallado 5 veces hoy, podría caer pronto"

---

## 🔄 EN PROCESO

| # | Componente | Estado | Notas |
|---|-----------|--------|-------|
| — | (ninguno activo) | — | Esperando priorización de José |

---

## 🔮 FUTURO — Ideas Moon-shot

### FASE 4: Agentes Especializados

#### F1. Agente Frontend
- [ ] Sub-agente especializado en React/Vue/CSS
- [ ] Acceso a browser MCP para testing visual
- [ ] Auto-fix de errores de UI/UX

#### F2. Agente DevOps
- [ ] Sub-agente para deployment, Docker, K8s
- [ ] Monitoreo de servicios en tiempo real
- [ ] Auto-scaling basado en carga

#### F3. Agente QA
- [ ] Generación automática de tests
- [ ] Ejecución de tests al commit
- [ ] Reportes de cobertura

### FASE 5: Experiencia de Usuario

#### F4. Voice-First Interface
- [ ] Control total por voz (ya tenemos STT/TTS)
- [ ] Confirmaciones por voz ("¿Confirmas crear evento?")
- [ ] Wake word "Kio" en todas las interfaces
- [ ] Multi-idioma (español, inglés)

#### F5. Dashboard Unificado
- [ ] Una sola vista: métricas + memoria + agenda + IA + salud
- [ ] Real-time updates (WebSocket)
- [ ] Mobile-first responsive
- [ ] Dark mode completo

#### F6. Pair Programming AI
- [ ] Dos instancias de opencode: una escribe, otra revisa
- [ ] Debate constructivo sobre diseño
- [ ] Auto-merge si ambos aprueban

### FASE 6: Conocimiento y Aprendizaje

#### F7. Knowledge Graph Auto
- [ ] Extraer entidades/relaciones de código y docs
- [ ] Grafo navegable (neo4j o JSON)
- [ ] "¿Qué depende de esta función?" → respuesta instantánea

#### F8. Auto-Rewrite de Código Legacy
- [ ] Detectar código legacy (>3 años, sin tests, >500 líneas)
- [ ] Proponer rewrite con tests completos
- [ ] Abrir PR para revisión humana

---

## 📋 Guía de Implementación

### Orden Recomendado
```
1. P1 (Cron jobs)          → 5 min
2. P2 (Health check)       → 15 min
3. P4 (MCP PostgreSQL)     → 30 min
4. P5 (MCP GitHub)         → 30 min
5. P3 (Monitoreo errores)  → 20 min
6. P7 (Contexto cross-session) → 45 min
7. P6 (MCP Filesystem)     → 15 min
8. P8 (Auto-evaluación)    → 30 min
9. P9 (Deuda técnica)      → 20 min
10. P10 (Predicción)       → 45 min
```

### Criterios de Éxito
- [ ] Health check corriendo cada 5 min, notifica por WhatsApp si falla
- [ ] MCP PostgreSQL funcional (queries directas sin PHP)
- [ ] Contexto persistente entre sesiones (memoria cross-session)
- [ ] Auto-evaluación de cada tarea completada
- [ ] Detección automática de deuda técnica semanal
- [ ] Dashboard unificado mostrando todo

### Dependencias
```
P1 (cron) → no tiene dependencias
P2 (health) → no tiene dependencias
P4 (MCP PG) → no tiene dependencias
P5 (MCP GitHub) → necesita token GitHub
P6 (MCP FS) → no tiene dependencias
P3 (monitoreo) → usa P2 (health)
P7 (contexto) → necesita SQLite + Ollama
P8 (auto-eval) → usa P7
P9 (deuda técnica) → necesita access a código fuente
P10 (predicción) → necesita datos de P3
```

---

## 🔧 Configuración Referencia

### Credenciales (NO commitear)
- MariaDB: `educlass` / `c2743d88fe1fa5f4e5a82b6a037d7552` / `educlass_db`
- Admin session: `user_id=7, user_rol=ADMIN`
- Token voz: `educlass-voz-2026`
- Token WA: `educlass-wa-2026`
- Sudo: `jose`

### Servicios
| Servicio | Puerto | Systemd |
|----------|--------|---------|
| Apache | 80 | `apache2.service` |
| Bot WA | 3001 | `educlass-wa.service` |
| Bot opencode | 3002 | `educlass-oc-line.service` |
| Server opencode | 4097 | `educlass-oc-server.service` |
| MariaDB | 3306 | `mariadb.service` |
| Tailscale | — | `tailscaled.service` |
| Cloudflared | — | `cloudflared.service` |

### Modelos IA
| Modelo | Provider | Costo |
|--------|----------|-------|
| `kilo/kilo-auto/free` | Kilo Gateway | Gratis |
| `opencode/deepseek-v4-flash-free` | OpenCode | Gratis |
| `opencode/nemotron-3.5-lightning-free` | OpenCode | Gratis |
| `kilo/nvidia/nemotron-3-ultra-550b-a55b:free` | Kilo | Gratis |
| `deepseek/deepseek-v4-flash` | DeepSeek API | ~$0.01/1k tokens |

---

> **Regla**: Al implementar una mejora, marcar como ✅ y actualizar fecha en este archivo.
> **Regla**: Cada mejora debe tener tests mínimos (PHP lint + curl endpoint).
> **Regla**: Documentar lecciones aprendidas en `AGENTS.md`.
