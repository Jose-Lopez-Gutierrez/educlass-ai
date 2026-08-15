#!/usr/bin/env node
/**
 * MCP server para memoria persistente de opencode.
 *
 * Tools expuestas:
 *   - memory_save: agrega una entrada a MEMORIA.md (y opcionalmente categorias/<tema>.md)
 *   - memory_read: lee MEMORIA.md (línea de tiempo completa o por fecha)
 *   - memory_search: busca términos en MEMORIA.md + categorias/
 *   - memory_decide: agrega una decisión importante (a decisiones.md)
 *   - memory_learn: agrega un aprendizaje (a aprendizaje.md)
 *
 * Categorías se infieren del tag [categoria] en la entrada.
 */
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

const MEM_DIR = process.env.MEM_DIR || path.join(os.homedir(), '.config/opencode/memory');
const MEMORIA_FILE = path.join(MEM_DIR, 'MEMORIA.md');
const CAT_DIR = path.join(MEM_DIR, 'categorias');

async function ensureDirs() {
    await fs.mkdir(MEM_DIR, { recursive: true });
    await fs.mkdir(CAT_DIR, { recursive: true });
}

function todayISO() { return new Date().toISOString().slice(0, 10); }

async function readIfExists(p) {
    try { return await fs.readFile(p, 'utf8'); } catch { return ''; }
}

async function memorySave({ entries, category, toFile }) {
    await ensureDirs();
    let content = await readIfExists(MEMORIA_FILE);
    const date = todayISO();
    const tag = category ? `[${category}] ` : '';
    const lines = (entries || []).map(e => {
        const t = e.type || 'contexto';
        const text = String(e.text || '').replace(/\n/g, ' ');
        return `- [${t}] ${text}`;
    });
    if (lines.length === 0) return { ok: false, error: 'no_entries' };

    // Insertar bajo "### YYYY-MM-DD" (crearlo si no existe)
    const header = `### ${date}`;
    if (content.includes(header)) {
        // Añadir al final de la sección de hoy
        content = content.replace(header, `${header}\n${lines.join('\n')}`);
    } else {
        // Buscar último "###" para insertar antes
        const idx = content.lastIndexOf('###');
        if (idx === -1) {
            content += `\n${header}\n${lines.join('\n')}\n`;
        } else {
            const before = content.slice(0, idx);
            const after = content.slice(idx);
            content = `${before}${header}\n${lines.join('\n')}\n${after}`;
        }
    }
    await fs.writeFile(MEMORIA_FILE, content);

    // Si hay category y toFile, agregar al archivo de categoría
    if (toFile && category) {
        const catFile = path.join(CAT_DIR, `${toFile}.md`);
        let catContent = await readIfExists(catFile);
        if (!catContent) catContent = `# ${toFile}\n\n`;
        catContent += `### ${date}\n${lines.join('\n')}\n\n`;
        await fs.writeFile(catFile, catContent);
    }

    return { ok: true, saved: lines.length, file: MEMORIA_FILE, category: toFile || null };
}

async function memoryRead({ date, limit = 50 }) {
    const content = await readIfExists(MEMORIA_FILE);
    if (!content) return { ok: true, content: '', entries: [] };

    if (date) {
        // Filtrar por fecha exacta
        const re = new RegExp(`### ${date}\\b([\\s\\S]*?)(?=### |$)`, 'm');
        const m = content.match(re);
        return { ok: true, content: m ? m[1].trim() : '', entries: m ? m[1].trim().split('\n').filter(Boolean) : [] };
    }

    // Devolver últimas N líneas de la sección de tiempo
    const lines = content.split('\n').filter(l => l.startsWith('- ['));
    return { ok: true, entries: lines.slice(-limit), total: lines.length };
}

async function memorySearch({ query, inCategory }) {
    const q = String(query || '').toLowerCase();
    if (!q) return { ok: false, error: 'query_required' };

    const results = [];
    // Buscar en MEMORIA.md
    const memContent = await readIfExists(MEMORIA_FILE);
    memContent.split('\n').forEach((line, i) => {
        if (line.toLowerCase().includes(q)) {
            const ctx = memContent.split('\n').slice(Math.max(0, i - 3), i + 2).join('\n');
            results.push({ file: 'MEMORIA.md', line: i + 1, snippet: line, context: ctx });
        }
    });

    // Buscar en categorías
    if (inCategory) {
        const catFile = path.join(CAT_DIR, `${inCategory}.md`);
        const catContent = await readIfExists(catFile);
        catContent.split('\n').forEach((line, i) => {
            if (line.toLowerCase().includes(q)) {
                results.push({ file: `categorias/${inCategory}.md`, line: i + 1, snippet: line });
            }
        });
    } else {
        // Buscar en todas las categorías
        try {
            const files = await fs.readdir(CAT_DIR);
            for (const f of files) {
                if (!f.endsWith('.md')) continue;
                const c = await readIfExists(path.join(CAT_DIR, f));
                c.split('\n').forEach((line, i) => {
                    if (line.toLowerCase().includes(q)) {
                        results.push({ file: `categorias/${f}`, line: i + 1, snippet: line });
                    }
                });
            }
        } catch {}
    }
    return { ok: true, query: q, count: results.length, results: results.slice(0, 50) };
}

async function memoryDecide({ decision, reason }) {
    const decFile = path.join(CAT_DIR, 'decisiones.md');
    let content = await readIfExists(decFile);
    if (!content) content = '# Decisiones importantes\n\n';
    const date = todayISO();
    content += `### ${date}\n- **${decision}**\n  - Razón: ${reason || 'no especificada'}\n\n`;
    await fs.writeFile(decFile, content);
    return { ok: true, file: decFile, decision };
}

async function memoryLearn({ lesson, context }) {
    const learnFile = path.join(CAT_DIR, 'aprendizajes.md');
    let content = await readIfExists(learnFile);
    if (!content) content = '# Aprendizajes y lecciones\n\n';
    const date = todayISO();
    content += `### ${date}\n- **${lesson}**\n  - Contexto: ${context || 'general'}\n\n`;
    await fs.writeFile(learnFile, content);
    return { ok: true, file: learnFile, lesson };
}

const server = new Server(
    { name: 'opencode-memory', version: '1.0.0' },
    { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
        {
            name: 'memory_save',
            description: 'Guarda una o varias entradas en MEMORIA.md (línea de tiempo) y opcionalmente en categorias/<archivo>.md',
            inputSchema: {
                type: 'object',
                properties: {
                    entries: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                type: { type: 'string', enum: ['hecho', 'decision', 'aprendizaje', 'contexto'], description: 'Tipo de entrada' },
                                text: { type: 'string', description: 'Texto de la entrada' },
                            },
                            required: ['text'],
                        },
                    },
                    category: { type: 'string', description: 'Categoría (opcional, ej: hardware, agenda, fallback)' },
                    toFile: { type: 'string', description: 'Archivo en categorias/ donde guardar también (sin extensión)' },
                },
                required: ['entries'],
            },
        },
        {
            name: 'memory_read',
            description: 'Lee MEMORIA.md (últimas N entradas o una fecha específica)',
            inputSchema: {
                type: 'object',
                properties: {
                    date: { type: 'string', description: 'Fecha en formato YYYY-MM-DD (opcional)' },
                    limit: { type: 'integer', description: 'Máximo de entradas (default 50)' },
                },
            },
        },
        {
            name: 'memory_search',
            description: 'Busca un término en MEMORIA.md y/o en categorías',
            inputSchema: {
                type: 'object',
                properties: {
                    query: { type: 'string', description: 'Término a buscar' },
                    inCategory: { type: 'string', description: 'Buscar solo en una categoría específica (opcional)' },
                },
                required: ['query'],
            },
        },
        {
            name: 'memory_decide',
            description: 'Registra una decisión importante con su razón',
            inputSchema: {
                type: 'object',
                properties: {
                    decision: { type: 'string', description: 'La decisión tomada' },
                    reason: { type: 'string', description: 'Razón / contexto de la decisión' },
                },
                required: ['decision'],
            },
        },
        {
            name: 'memory_learn',
            description: 'Registra un aprendizaje o lección aprendida',
            inputSchema: {
                type: 'object',
                properties: {
                    lesson: { type: 'string', description: 'La lección' },
                    context: { type: 'string', description: 'Contexto en el que se aprendió' },
                },
                required: ['lesson'],
            },
        },
    ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        let result;
        switch (name) {
            case 'memory_save':    result = await memorySave(args); break;
            case 'memory_read':    result = await memoryRead(args); break;
            case 'memory_search':  result = await memorySearch(args); break;
            case 'memory_decide':  result = await memoryDecide(args); break;
            case 'memory_learn':   result = await memoryLearn(args); break;
            default: return { content: [{ type: 'text', text: JSON.stringify({ ok: false, error: 'unknown_tool' }) }] };
        }
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ ok: false, error: e.message }) }], isError: true };
    }
});

const transport = new StdioServerTransport();
await server.connect(transport);
console.error('memory-mcp: ready on stdio');
