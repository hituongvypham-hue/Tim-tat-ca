// Cloudflare Worker — Personal Sync Hub (D1) + CORS Image Upload Proxy
// Serves multiple personal GitHub Pages apps with 1 Master PIN (encrypted client-side via AES-GCM).
// Deploy with: npx wrangler deploy (see worker/README.md)

const ALLOWED_STATIC_ORIGINS = new Set([
    'https://hituongvypham-hue.github.io'
]);

const APP_ID_RE = /^[a-z0-9_-]{2,40}$/;
const MAX_SYNC_PAYLOAD_BYTES = 4 * 1024 * 1024; // 4 MB
const MAX_UPLOAD_BYTES = 32 * 1024 * 1024; // 32 MB
const MAX_BACKUPS_PER_APP = 5;

function isAllowedOrigin(origin) {
    if (!origin) return false;
    if (ALLOWED_STATIC_ORIGINS.has(origin)) return true;
    if (/^http:\/\/localhost(?::\d+)?$/i.test(origin)) return true;
    if (/^http:\/\/127\.0\.0\.1(?::\d+)?$/i.test(origin)) return true;
    if (/^chrome-extension:\/\/[a-z]{32}$/i.test(origin)) return true;
    return false;
}

function buildCorsHeaders(origin) {
    const headers = {
        'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
        'Vary': 'Origin'
    };
    if (origin && isAllowedOrigin(origin)) {
        headers['Access-Control-Allow-Origin'] = origin;
    }
    return headers;
}

function jsonResponse(payload, status, origin) {
    return new Response(JSON.stringify(payload), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            ...buildCorsHeaders(origin)
        }
    });
}

function timingSafeEqual(a, b) {
    const strA = String(a || '');
    const strB = String(b || '');
    const len = Math.max(strA.length, strB.length);
    let diff = strA.length ^ strB.length;
    for (let i = 0; i < len; i++) {
        diff |= (strA.charCodeAt(i) || 0) ^ (strB.charCodeAt(i) || 0);
    }
    return diff === 0;
}

function isAuthorized(request, env) {
    const expected = String(env.SYNC_PIN_HASH || '').trim().toLowerCase();
    if (!expected) return false;
    const auth = request.headers.get('Authorization') || '';
    const match = auth.match(/^Bearer\s+(.+)$/i);
    if (!match) return false;
    const token = match[1].trim().toLowerCase();
    return timingSafeEqual(token, expected);
}

async function uploadToLitterbox(file) {
    const fd = new FormData();
    fd.append('reqtype', 'fileupload');
    fd.append('time', '1h');
    fd.append('fileToUpload', file, file.name || 'image.png');

    const res = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', {
        method: 'POST',
        body: fd
    });
    const text = (await res.text()).trim();
    if (res.ok && /^https:\/\/\S+/.test(text)) {
        return { url: text, provider: 'litterbox' };
    }
    throw new Error(`Litterbox returned ${res.status}: ${text.slice(0, 120)}`);
}

async function uploadToCatbox(file) {
    const fd = new FormData();
    fd.append('reqtype', 'fileupload');
    fd.append('fileToUpload', file, file.name || 'image.png');

    const res = await fetch('https://catbox.moe/user/api.php', {
        method: 'POST',
        body: fd
    });
    const text = (await res.text()).trim();
    if (res.ok && /^https:\/\/\S+/.test(text)) {
        return { url: text, provider: 'catbox' };
    }
    throw new Error(`Catbox returned ${res.status}: ${text.slice(0, 120)}`);
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const origin = request.headers.get('Origin') || '';

        if (request.method === 'OPTIONS') {
            return new Response(null, {
                status: 204,
                headers: buildCorsHeaders(origin)
            });
        }

        // Health check
        if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
            return jsonResponse({
                ok: true,
                service: 'personal-sync-hub',
                version: '2.1.0',
                endpoints: ['GET /health', 'GET /sync/:appId', 'PUT /sync/:appId', 'GET /backups/:appId', 'POST /upload']
            }, 200, origin);
        }

        // Sync routes: GET / PUT /sync/:appId
        const syncMatch = url.pathname.match(/^\/sync\/([^/]+)$/);
        if (syncMatch) {
            if (!isAuthorized(request, env)) {
                return jsonResponse({ ok: false, error: 'Unauthorized: invalid or missing Master PIN token.' }, 401, origin);
            }
            if (!env.DB) {
                return jsonResponse({ ok: false, error: 'D1 database binding "DB" is not configured.' }, 500, origin);
            }

            const appId = syncMatch[1].toLowerCase();
            if (!APP_ID_RE.test(appId)) {
                return jsonResponse({ ok: false, error: 'Invalid appId format.' }, 400, origin);
            }

            if (request.method === 'GET') {
                const row = await env.DB
                    .prepare('SELECT app_id, payload, encrypted, client_updated_at, server_updated_at, device_label FROM app_sync_state WHERE app_id = ?')
                    .bind(appId)
                    .first();

                if (!row) {
                    return jsonResponse({ ok: true, exists: false, appId }, 200, origin);
                }

                return jsonResponse({
                    ok: true,
                    exists: true,
                    appId: row.app_id,
                    payload: row.payload,
                    encrypted: Boolean(row.encrypted),
                    clientUpdatedAt: row.client_updated_at,
                    serverUpdatedAt: row.server_updated_at,
                    deviceLabel: row.device_label || ''
                }, 200, origin);
            }

            if (request.method === 'PUT') {
                let body;
                try {
                    body = await request.json();
                } catch {
                    return jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400, origin);
                }

                const payload = typeof body?.payload === 'string' ? body.payload : '';
                if (!payload) {
                    return jsonResponse({ ok: false, error: 'Missing "payload" string.' }, 400, origin);
                }
                if (payload.length > MAX_SYNC_PAYLOAD_BYTES) {
                    return jsonResponse({ ok: false, error: 'Payload exceeds 4MB limit.' }, 413, origin);
                }

                const encrypted = body.encrypted === false ? 0 : 1;
                const clientUpdatedAt = Number.isFinite(Number(body.clientUpdatedAt)) ? Math.floor(Number(body.clientUpdatedAt)) : Date.now();
                const serverUpdatedAt = Date.now();
                const deviceLabel = String(body.deviceLabel || '').slice(0, 80);

                await env.DB.batch([
                    env.DB.prepare(
                        `INSERT INTO app_sync_state (app_id, payload, encrypted, client_updated_at, server_updated_at, device_label)
                         VALUES (?, ?, ?, ?, ?, ?)
                         ON CONFLICT(app_id) DO UPDATE SET
                           payload = excluded.payload,
                           encrypted = excluded.encrypted,
                           client_updated_at = excluded.client_updated_at,
                           server_updated_at = excluded.server_updated_at,
                           device_label = excluded.device_label`
                    ).bind(appId, payload, encrypted, clientUpdatedAt, serverUpdatedAt, deviceLabel),
                    env.DB.prepare(
                        `INSERT INTO app_sync_backups (app_id, payload, encrypted, client_updated_at, created_at)
                         VALUES (?, ?, ?, ?, ?)`
                    ).bind(appId, payload, encrypted, clientUpdatedAt, serverUpdatedAt),
                    env.DB.prepare(
                        `DELETE FROM app_sync_backups
                         WHERE app_id = ? AND id NOT IN (
                           SELECT id FROM app_sync_backups
                           WHERE app_id = ?
                           ORDER BY created_at DESC, id DESC
                           LIMIT ?
                         )`
                    ).bind(appId, appId, MAX_BACKUPS_PER_APP)
                ]);

                return jsonResponse({ ok: true, appId, clientUpdatedAt, serverUpdatedAt }, 200, origin);
            }

            return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, origin);
        }

        // Backups route: GET /backups/:appId (?id=123 for full snapshot)
        const backupMatch = url.pathname.match(/^\/backups\/([^/]+)$/);
        if (backupMatch && request.method === 'GET') {
            if (!isAuthorized(request, env)) {
                return jsonResponse({ ok: false, error: 'Unauthorized: invalid or missing Master PIN token.' }, 401, origin);
            }
            if (!env.DB) {
                return jsonResponse({ ok: false, error: 'D1 database binding "DB" is not configured.' }, 500, origin);
            }

            const appId = backupMatch[1].toLowerCase();
            if (!APP_ID_RE.test(appId)) {
                return jsonResponse({ ok: false, error: 'Invalid appId format.' }, 400, origin);
            }

            const idParam = url.searchParams.get('id');
            if (idParam) {
                const numericId = Number(idParam);
                if (!Number.isInteger(numericId) || numericId <= 0) {
                    return jsonResponse({ ok: false, error: 'Invalid backup id.' }, 400, origin);
                }
                const row = await env.DB
                    .prepare('SELECT id, app_id, payload, encrypted, client_updated_at, created_at FROM app_sync_backups WHERE id = ? AND app_id = ?')
                    .bind(numericId, appId)
                    .first();
                if (!row) {
                    return jsonResponse({ ok: false, error: 'Backup not found.' }, 404, origin);
                }
                return jsonResponse({ ok: true, backup: row }, 200, origin);
            }

            const res = await env.DB
                .prepare('SELECT id, app_id, encrypted, client_updated_at, created_at, length(payload) AS size_bytes FROM app_sync_backups WHERE app_id = ? ORDER BY created_at DESC, id DESC LIMIT ?')
                .bind(appId, MAX_BACKUPS_PER_APP)
                .all();

            return jsonResponse({ ok: true, appId, backups: res.results || [] }, 200, origin);
        }

        // CORS image upload proxy: POST /upload
        if (request.method === 'POST' && url.pathname === '/upload') {
            if (!isAuthorized(request, env) && !isAllowedOrigin(origin)) {
                return jsonResponse({ ok: false, error: 'Forbidden: provide Bearer token or call from an allowed origin.' }, 403, origin);
            }

            try {
                const formData = await request.formData();
                const file = formData.get('file') || formData.get('fileToUpload');
                if (!file || typeof file === 'string') {
                    return jsonResponse({ ok: false, error: 'Missing multipart file field "file".' }, 400, origin);
                }
                if (file.size > MAX_UPLOAD_BYTES) {
                    return jsonResponse({ ok: false, error: 'File exceeds 32MB limit.' }, 413, origin);
                }

                try {
                    const result = await uploadToLitterbox(file);
                    return jsonResponse({ ok: true, ...result }, 200, origin);
                } catch (litterboxErr) {
                    const result = await uploadToCatbox(file);
                    return jsonResponse({ ok: true, ...result, fallbackFrom: litterboxErr.message }, 200, origin);
                }
            } catch (err) {
                return jsonResponse({ ok: false, error: err?.message || 'Upload failed' }, 502, origin);
            }
        }

        return jsonResponse({ ok: false, error: 'Not found.' }, 404, origin);
    }
};
