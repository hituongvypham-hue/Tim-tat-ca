// ========== SHARED GEMINI API HELPER (AI STUDIO + VERTEX EXPRESS + SEARCH GROUNDING + NANO BANANA) ==========
window._lastGeminiError = '';

function _extractGroundingMeta(data) {
    const gm = data?.candidates?.[0]?.groundingMetadata;
    if (!gm) return null;
    const queries = Array.isArray(gm.webSearchQueries) ? gm.webSearchQueries : [];
    const seen = new Set();
    const sources = [];
    (gm.groundingChunks || []).forEach(chunk => {
        const w = chunk?.web;
        if (w?.uri && !seen.has(w.uri)) {
            seen.add(w.uri);
            sources.push({
                title: w.title || w.domain || 'Nguồn web',
                uri: w.uri,
                domain: w.domain || ''
            });
        }
    });
    if (!queries.length && !sources.length) return null;
    return { queries, sources };
}

window.callGeminiGenerateContent = async function (apiKey, payload, options = {}) {
    if (!apiKey || apiKey.trim().length < 20) {
        const err = new Error('API Key không hợp lệ (quá ngắn). Vui lòng kiểm tra lại.');
        window._lastGeminiError = err.message;
        throw err;
    }
    const cleanKey = apiKey.trim();
    const timeoutMs = options.timeoutMs || 30000;
    const isVertexKey = cleanKey.startsWith('AQ.');
    const primaryProvider = isVertexKey ? 'vertex' : 'aistudio';
    const wantGrounding = !!options.useSearchGrounding;

    const basePayload = {
        ...payload,
        contents: Array.isArray(payload?.contents)
            ? payload.contents.map(c => ({ role: c.role || 'user', ...c }))
            : []
    };

    const normalizedPayload = wantGrounding
        ? { ...basePayload, tools: basePayload.tools || [{ googleSearch: {} }] }
        : basePayload;

    function buildEndpoint(provider, modelName) {
        if (provider === 'vertex') {
            return `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(modelName)}:generateContent`;
        }
        return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent`;
    }

    const customModel = (localStorage.getItem('geminiModel') || '').trim();
    const cachedModel = (localStorage.getItem('geminiWorkingModel') || '').trim();
    const cachedProvider = (localStorage.getItem('geminiWorkingKeyType') || '').trim();
    const cachedAt = parseInt(localStorage.getItem('geminiWorkingModelAt') || '0', 10);
    const cacheFresh = cachedModel && (Date.now() - cachedAt < 24 * 60 * 60 * 1000);

    function getCandidates(provider) {
        const list = [];
        if (customModel) list.push(customModel);
        if (cacheFresh && cachedProvider === provider) list.push(cachedModel);
        if (provider === 'vertex') {
            ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3-flash-preview'].forEach(m => list.push(m));
        } else {
            ['gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-2.5-flash'].forEach(m => list.push(m));
        }
        return [...new Set(list)];
    }

    const tried = new Set();

    async function postGenerate(provider, modelName, bodyObj) {
        tried.add(`${provider}:${modelName}`);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const res = await fetch(buildEndpoint(provider, modelName), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': cleanKey
                },
                body: JSON.stringify(bodyObj),
                signal: controller.signal
            });
            clearTimeout(timer);
            if (res.ok) {
                const data = await res.json();
                localStorage.setItem('geminiWorkingModel', modelName);
                localStorage.setItem('geminiWorkingKeyType', provider);
                localStorage.setItem('geminiWorkingModelAt', String(Date.now()));
                window._lastGeminiError = '';
                const grounding = _extractGroundingMeta(data);
                if (grounding) data._grounding = grounding;
                if (options.returnMeta) {
                    data._meta = { model: modelName, provider };
                }
                return { data, model: modelName };
            }
            const errData = await res.json().catch(() => ({}));
            const errMsg = errData?.error?.message || res.statusText || `HTTP ${res.status}`;
            if (res.status === 400 && bodyObj.tools && /tool|search|grounding/i.test(errMsg)) {
                console.warn(`[Gemini:${provider}] ${modelName} rejected search grounding, retrying without tools`);
                const withoutTools = { ...bodyObj };
                delete withoutTools.tools;
                return await postGenerate(provider, modelName, withoutTools);
            }
            if (res.status === 401 || res.status === 403 || /api key/i.test(errMsg)) {
                const authErr = new Error(`API Key không hợp lệ (${res.status}): ${errMsg}`);
                authErr.isAuth = true;
                return { error: authErr, stopProvider: true };
            }
            if (res.status === 429 || /quota|rate|resource exhausted/i.test(errMsg)) {
                const rateErr = new Error(`429 Too Many Requests / Hết quota: ${errMsg}`);
                rateErr.fatal = true;
                throw rateErr;
            }
            console.warn(`[Gemini:${provider}] Model ${modelName} failed (${res.status}): ${errMsg}`);
            return { error: new Error(`[${provider}] ${modelName} (${res.status}): ${errMsg}`) };
        } catch (err) {
            clearTimeout(timer);
            if (err.fatal) throw err;
            if (err.name === 'AbortError') {
                const timeoutErr = new Error(`Timeout: AI không phản hồi trong ${Math.round(timeoutMs / 1000)} giây`);
                timeoutErr.fatal = true;
                throw timeoutErr;
            }
            return { error: err };
        }
    }

    async function tryProvider(provider) {
        let lastErr = null;
        let sawAuthError = false;
        for (const modelName of getCandidates(provider)) {
            const result = await postGenerate(provider, modelName, normalizedPayload);
            if (result.data) return { data: result.data };
            if (result.error) lastErr = result.error;
            if (result.stopProvider) {
                sawAuthError = !!result.error?.isAuth;
                break;
            }
        }
        return { error: lastErr, sawAuthError };
    }

    try {
        const primaryRes = await tryProvider(primaryProvider);
        if (primaryRes.data) return primaryRes.data;

        let lastError = primaryRes.error;

        if (isVertexKey && primaryRes.sawAuthError) {
            const aiStudioFallback = await tryProvider('aistudio');
            if (aiStudioFallback.data) return aiStudioFallback.data;
            if (aiStudioFallback.error && !aiStudioFallback.sawAuthError) {
                lastError = aiStudioFallback.error;
            }
        }

        if (!isVertexKey && !primaryRes.sawAuthError) {
            try {
                const listRes = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
                    headers: { 'x-goog-api-key': cleanKey }
                });
                if (listRes.ok) {
                    const listData = await listRes.json();
                    const discovered = (listData.models || [])
                        .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
                        .map(m => (m.name || '').replace(/^models\//, ''))
                        .filter(n => /gemini-.*flash/i.test(n) && !/embedding|tts|image|audio|live|thinking|-exp/i.test(n) && !tried.has(`aistudio:${n}`))
                        .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));

                    if (discovered.length > 0) {
                        const fallbackResult = await postGenerate('aistudio', discovered[0], normalizedPayload);
                        if (fallbackResult.data) return fallbackResult.data;
                        if (fallbackResult.error) lastError = fallbackResult.error;
                    }
                }
            } catch (listErr) {
                console.warn('[Gemini] ListModels fallback failed:', listErr);
            }
        }

        const finalErr = lastError || new Error('Tất cả Gemini model đều thất bại.');
        window._lastGeminiError = finalErr.message;
        throw finalErr;
    } catch (outerErr) {
        window._lastGeminiError = outerErr.message || String(outerErr);
        throw outerErr;
    }
};

// ========== NANO BANANA (NATIVE GEMINI IMAGE GENERATION & EDITING) ==========
window.callGeminiGenerateImage = async function (apiKey, promptText, options = {}) {
    if (!apiKey || apiKey.trim().length < 20) {
        throw new Error('Cần có Gemini API Key hợp lệ để tạo ảnh Nano Banana.');
    }
    if (!promptText || !promptText.trim()) {
        throw new Error('Vui lòng nhập mô tả / prompt trước khi tạo ảnh.');
    }

    const cleanKey = apiKey.trim();
    const timeoutMs = options.timeoutMs || 60000;
    const isVertexKey = cleanKey.startsWith('AQ.');
    const primaryProvider = isVertexKey ? 'vertex' : 'aistudio';

    const ratioHint = options.aspectRatio ? `\nAspect ratio: ${options.aspectRatio}.` : '';
    const parts = [{ text: `${promptText.trim()}${ratioHint}` }];
    if (options.referenceImageBase64 && options.referenceMimeType) {
        parts.push({
            inlineData: {
                mimeType: options.referenceMimeType,
                data: options.referenceImageBase64
            }
        });
    }

    const bodyObj = {
        contents: [{ role: 'user', parts }],
        generationConfig: {
            responseModalities: ['TEXT', 'IMAGE']
        }
    };

    function buildEndpoint(provider, modelName) {
        if (provider === 'vertex') {
            return `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(modelName)}:generateContent`;
        }
        return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent`;
    }

    function getImageCandidates(provider) {
        const customImgModel = (localStorage.getItem('geminiImageModel') || '').trim();
        const defaults = provider === 'vertex'
            ? ['gemini-2.5-flash-image', 'gemini-2.5-flash-image-preview']
            : ['gemini-2.5-flash-image', 'gemini-3-pro-image-preview', 'gemini-nano-banana-2.1', 'gemini-nano-banana-3'];
        return [...new Set([customImgModel, ...defaults].filter(Boolean))];
    }

    const tried = new Set();

    async function postImage(provider, modelName) {
        tried.add(`${provider}:${modelName}`);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const res = await fetch(buildEndpoint(provider, modelName), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': cleanKey
                },
                body: JSON.stringify(bodyObj),
                signal: controller.signal
            });
            clearTimeout(timer);
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                const errMsg = errData?.error?.message || res.statusText || `HTTP ${res.status}`;
                if (res.status === 401 || res.status === 403 || /api key/i.test(errMsg)) {
                    const authErr = new Error(`API Key không hợp lệ (${res.status}): ${errMsg}`);
                    authErr.isAuth = true;
                    return { error: authErr, stopProvider: true };
                }
                if (res.status === 429 || /quota|rate|resource exhausted/i.test(errMsg)) {
                    const rateErr = new Error(`429 Hết quota tạo ảnh: ${errMsg}`);
                    rateErr.fatal = true;
                    throw rateErr;
                }
                return { error: new Error(`[${provider}] ${modelName} (${res.status}): ${errMsg}`) };
            }
            const data = await res.json();
            const resParts = data?.candidates?.[0]?.content?.parts || [];
            const imgPart = resParts.find(p => p.inlineData?.data);
            if (!imgPart) {
                return { error: new Error(`Model ${modelName} không trả về dữ liệu ảnh.`) };
            }
            const mimeType = imgPart.inlineData.mimeType || 'image/png';
            const textNote = resParts.filter(p => p.text).map(p => p.text).join('\n').trim();
            return {
                result: {
                    dataUrl: `data:${mimeType};base64,${imgPart.inlineData.data}`,
                    mimeType,
                    text: textNote,
                    model: modelName,
                    provider
                }
            };
        } catch (err) {
            clearTimeout(timer);
            if (err.fatal) throw err;
            if (err.name === 'AbortError') {
                const timeoutErr = new Error(`Timeout: Tạo ảnh quá ${Math.round(timeoutMs / 1000)} giây`);
                timeoutErr.fatal = true;
                throw timeoutErr;
            }
            return { error: err };
        }
    }

    async function tryImageProvider(provider) {
        let lastErr = null;
        let sawAuthError = false;
        for (const modelName of getImageCandidates(provider)) {
            const out = await postImage(provider, modelName);
            if (out.result) return { result: out.result };
            if (out.error) lastErr = out.error;
            if (out.stopProvider) {
                sawAuthError = !!out.error?.isAuth;
                break;
            }
        }
        return { error: lastErr, sawAuthError };
    }

    const primary = await tryImageProvider(primaryProvider);
    if (primary.result) return primary.result;

    let lastError = primary.error;
    if (isVertexKey && primary.sawAuthError) {
        const aiStudioRes = await tryImageProvider('aistudio');
        if (aiStudioRes.result) return aiStudioRes.result;
        if (aiStudioRes.error && !aiStudioRes.sawAuthError) lastError = aiStudioRes.error;
    }

    if (!isVertexKey && !primary.sawAuthError) {
        try {
            const listRes = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
                headers: { 'x-goog-api-key': cleanKey }
            });
            if (listRes.ok) {
                const listData = await listRes.json();
                const discovered = (listData.models || [])
                    .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
                    .map(m => (m.name || '').replace(/^models\//, ''))
                    .filter(n => /image|nano-banana/i.test(n) && !tried.has(`aistudio:${n}`))
                    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
                if (discovered.length > 0) {
                    const out = await postImage('aistudio', discovered[0]);
                    if (out.result) return out.result;
                    if (out.error) lastError = out.error;
                }
            }
        } catch (e) {
            console.warn('[NanoBanana] ListModels fallback failed:', e);
        }
    }

    throw lastError || new Error('Không thể tạo ảnh Nano Banana. Kiểm tra API Key hoặc quota.');
};

// ========== STUDIO LIGHTBOX (NATIVE DIALOG) ==========
window.openStudioLightbox = function (src, caption = '', downloadName = 'nano-banana-image.png') {
    const dialog = document.getElementById('studioLightbox');
    const img = document.getElementById('studioLightboxImg');
    const cap = document.getElementById('studioLightboxCaption');
    const dl = document.getElementById('studioLightboxDownload');
    if (!dialog || !img) return;
    img.src = src;
    if (cap) cap.textContent = caption || 'Preview';
    if (dl) {
        dl.href = src;
        dl.download = downloadName;
    }
    if (!dialog.open) {
        dialog.showModal();
    }
};

window.closeStudioLightbox = function () {
    const dialog = document.getElementById('studioLightbox');
    if (dialog && dialog.open) dialog.close();
};
