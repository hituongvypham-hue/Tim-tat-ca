// Cloudflare Worker — CORS-free Temporary Image Upload Proxy for Media Search Pro
// Deploy with: npx wrangler deploy (see worker/README.md)

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400'
};

function jsonResponse(payload, status = 200) {
    return new Response(JSON.stringify(payload), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            ...CORS_HEADERS
        }
    });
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
    async fetch(request) {
        const url = new URL(request.url);

        if (request.method === 'OPTIONS') {
            return new Response(null, { status: 204, headers: CORS_HEADERS });
        }

        if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
            return jsonResponse({
                ok: true,
                service: 'media-search-pro-cors-worker',
                version: '2.0.0',
                endpoints: ['GET /health', 'POST /upload']
            });
        }

        if (request.method === 'POST' && url.pathname === '/upload') {
            try {
                const formData = await request.formData();
                const file = formData.get('file') || formData.get('fileToUpload');
                if (!file || typeof file === 'string') {
                    return jsonResponse({ ok: false, error: 'Missing multipart file field "file".' }, 400);
                }

                if (file.size > 32 * 1024 * 1024) {
                    return jsonResponse({ ok: false, error: 'File exceeds 32MB limit.' }, 413);
                }

                try {
                    const result = await uploadToLitterbox(file);
                    return jsonResponse({ ok: true, ...result });
                } catch (litterboxErr) {
                    const result = await uploadToCatbox(file);
                    return jsonResponse({ ok: true, ...result, fallbackFrom: litterboxErr.message });
                }
            } catch (err) {
                return jsonResponse({ ok: false, error: err?.message || 'Upload failed' }, 502);
            }
        }

        return jsonResponse({ ok: false, error: 'Not found. Use GET /health or POST /upload.' }, 404);
    }
};
