// ==========================================
// VISION TAB LOGIC
// ==========================================
let visionImageFile = null;
window.visionImageBase64 = '';
window.visionImageMimeType = '';
window._visionInspectorState = {};

const VISION_URLS = {
    'chatgptvision': 'https://chatgpt.com/',
    'geminivision': 'https://gemini.google.com/',
    'claudevision': 'https://claude.ai/',
    'llava': 'https://llava-vl.github.io/',
    'huggingfacecaption': 'https://huggingface.co/spaces/Salesforce/BLIP',
    'storyboardhero': 'https://storyboardhero.ai/',
    'adobefirefly': 'https://firefly.adobe.com/',
    'ltxstudio': 'https://ltx.io/',
    'boords': 'https://boords.com/',
    'katalist': 'https://www.katalist.ai/',
    'higgsfield': 'https://higgsfield.ai/',
    'qwenvl': 'https://tongyi.aliyun.com/qianwen/',
    'glm4v': 'https://chatglm.cn/',
    'doubaovision': 'https://www.doubao.com/',
    'deepseekv': 'https://chat.deepseek.com/',
    'kemengai': 'https://kemeng.ai/',
    'senseseko': 'https://www.sensecore.cn/',
    'submagic': 'https://www.submagic.co/',
    'captionsai': 'https://www.captions.ai/',
    'veedio': 'https://www.veed.io/',
    'vmakerai': 'https://www.vmaker.com/'
};

function setupVisionTabInteraction() {
    const dropArea = document.getElementById('visionUploadArea');
    const fileInput = document.getElementById('visionImageFile');
    const urlInput = document.getElementById('visionImageUrlInput');
    const searchBtn = document.getElementById('visionSearchBtn');

    if (searchBtn) {
        // Remove existing listeners if any (clone node)
        // searchBtn.replaceWith(searchBtn.cloneNode(true)); // Careful with this
        // Just add listener
        searchBtn.onclick = handleVisionSearch;
    }

    if (!dropArea || !fileInput) return;

    // Click to open file dialog
    dropArea.addEventListener('click', () => fileInput.click());

    // File select change
    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            handleVisionFile(e.target.files[0]);
        }
    });

    // Drag & Drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    dropArea.addEventListener('dragover', () => dropArea.classList.add('highlight'));
    dropArea.addEventListener('dragleave', () => dropArea.classList.remove('highlight'));
    dropArea.addEventListener('drop', (e) => {
        dropArea.classList.remove('highlight');
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files && files[0]) {
            handleVisionFile(files[0]);
        }
    });

    // URL Input Paste
    if (urlInput) {
        urlInput.addEventListener('input', (e) => {
            const url = e.target.value.trim();
            if (url) {
                displayVisionPreview(url);
                visionImageFile = url; // Store URL string
            }
        });
    }
}

function handleVisionSearch() {
    const selected = [];
    document.querySelectorAll('#vision-tab .platform input:checked').forEach(cb => selected.push(cb.dataset.p));

    if (selected.length === 0) {
        toast('⚠️ Vui lòng chọn ít nhất 1 công cụ!');
        return;
    }

    if (visionImageFile) {
        // If local file, we can't easily pass it.
        // If URL, maybe.
        // For now, just copy to clipboard if it's a URL
        if (typeof visionImageFile === 'string') {
            navigator.clipboard.writeText(visionImageFile).then(() => {
                toast('📋 Đã copy link ảnh! Dán vào công cụ...');
            });
        } else {
            toast('📸 Ảnh đã sẵn sàng! Upload thủ công vào tool...');
        }
    }

    // Open tools
    let opened = 0;
    selected.forEach((p, index) => {
        const url = VISION_URLS[p];
        if (url) {
            setTimeout(() => {
                window.open(url, '_blank');
            }, index * 300);
            opened++;
        }
    });

    if (opened > 0) {
        toast(`🚀 Đang mở ${opened} công cụ Vision...`);
    }
}

function handleVisionFile(file) {
    if (!file.type.startsWith('image/')) {
        toast('⚠️ Vui lòng chọn file ảnh!', 'error');
        return;
    }
    visionImageFile = file;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = function () {
        const resStr = String(reader.result || '');
        const parts = resStr.split(',');
        window.visionImageBase64 = parts[1] || '';
        window.visionImageMimeType = file.type || 'image/png';
        displayVisionPreview(resStr);
    };
}

function displayVisionPreview(src) {
    const previewArea = document.getElementById('visionUploadPreview');
    const previewImg = document.getElementById('visionPreviewImg');
    const uploadSection = document.getElementById('visionUploadArea');
    const orDiv = document.querySelector('#visionUploadSection .upload-or');
    const pasteArea = document.querySelector('#visionUploadSection .paste-area');

    if (previewArea && previewImg) {
        previewImg.src = src;
        previewArea.style.display = 'flex';
        // Hide upload controls
        if (uploadSection) uploadSection.style.display = 'none';
        if (orDiv) orDiv.style.display = 'none';
        if (pasteArea) pasteArea.style.display = 'none';
    }
}

function removeVisionPreview() {
    visionImageFile = null;
    window.visionImageBase64 = '';
    window.visionImageMimeType = '';
    const previewArea = document.getElementById('visionUploadPreview');
    const previewImg = document.getElementById('visionPreviewImg');
    const uploadSection = document.getElementById('visionUploadArea');
    const orDiv = document.querySelector('#visionUploadSection .upload-or');
    const pasteArea = document.querySelector('#visionUploadSection .paste-area');
    const fileInput = document.getElementById('visionImageFile');
    const urlInput = document.getElementById('visionImageUrlInput');
    const aiRes = document.getElementById('visionAiResult');

    if (previewArea) previewArea.style.display = 'none';
    if (previewImg) previewImg.src = '';
    if (uploadSection) uploadSection.style.display = 'block';
    if (orDiv) orDiv.style.display = 'block';
    if (pasteArea) pasteArea.style.display = 'block';
    if (fileInput) fileInput.value = ''; // Reset input
    if (urlInput) urlInput.value = '';
    if (aiRes) {
        aiRes.innerHTML = '';
        aiRes.style.display = 'none';
    }
}

function saveCorsUploadConfig() {
    const workerEl = document.getElementById('cfWorkerUrlInput');
    const imgbbEl = document.getElementById('imgbbApiKeyInput');
    const workerUrl = (workerEl ? workerEl.value : '').trim().replace(/\/+$/, '');
    const imgbbKey = (imgbbEl ? imgbbEl.value : '').trim();

    if (workerUrl) localStorage.setItem('cfWorkerUrl', workerUrl);
    else localStorage.removeItem('cfWorkerUrl');
    if (imgbbKey) localStorage.setItem('imgbbApiKey', imgbbKey);
    else localStorage.removeItem('imgbbApiKey');

    if (typeof GDriveSync !== 'undefined' && typeof GDriveSync.autoSync === 'function') {
        GDriveSync.autoSync();
    }
    toast('💾 Đã lưu cấu hình Upload CORS!');
}

function loadCorsUploadConfig() {
    const workerEl = document.getElementById('cfWorkerUrlInput');
    const imgbbEl = document.getElementById('imgbbApiKeyInput');
    if (workerEl) workerEl.value = localStorage.getItem('cfWorkerUrl') || '';
    if (imgbbEl) imgbbEl.value = localStorage.getItem('imgbbApiKey') || '';
}

async function _resolveImagePayloadForInspector(tab) {
    if (tab === 'reverse' && window.reverseImageBase64) {
        return { base64: window.reverseImageBase64, mimeType: window.reverseImageMimeType || 'image/png' };
    }
    if (tab === 'vision' && window.visionImageBase64) {
        return { base64: window.visionImageBase64, mimeType: window.visionImageMimeType || 'image/png' };
    }

    const urlInputId = tab === 'reverse' ? 'imageUrlInput' : 'visionImageUrlInput';
    const urlVal = (document.getElementById(urlInputId)?.value || '').trim();
    if (urlVal && /^https?:\/\//i.test(urlVal)) {
        try {
            const res = await fetch(urlVal);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const blob = await res.blob();
            const dataUrl = await new Promise((resolve, reject) => {
                const r = new FileReader();
                r.onload = () => resolve(String(r.result || ''));
                r.onerror = reject;
                r.readAsDataURL(blob);
            });
            const parts = dataUrl.split(',');
            if (parts[1]) {
                return { base64: parts[1], mimeType: blob.type || 'image/jpeg' };
            }
        } catch (err) {
            throw new Error('Không đọc được ảnh từ URL này do CORS của server nguồn. Hãy tải ảnh về máy rồi kéo thả trực tiếp vào ô trên.');
        }
    }
    return null;
}

async function analyzeImageWithVisionAI(tab) {
    const resultId = tab === 'reverse' ? 'reverseVisionResult' : 'visionAiResult';
    const container = document.getElementById(resultId);
    if (!container) return;

    const apiKey = (localStorage.getItem('geminiApiKey') || '').trim();
    if (!apiKey) {
        toast('⚠️ Cần Gemini API Key để phân tích ảnh!', 'error');
        if (typeof showApiKeyModal === 'function') showApiKeyModal();
        return;
    }

    let payloadImg = null;
    try {
        payloadImg = await _resolveImagePayloadForInspector(tab);
    } catch (err) {
        toast(`⚠️ ${err.message}`, 'error');
        return;
    }

    if (!payloadImg) {
        toast('⚠️ Vui lòng chọn hoặc kéo thả một bức ảnh trước!', 'error');
        return;
    }

    container.style.display = 'block';
    container.innerHTML = '<div class="vision-ai-loading">🤖 Gemini Vision đang phân tích nội dung, bối cảnh, ánh sáng &amp; tạo prompt...</div>';

    const visionPrompt = `Bạn là chuyên gia AI Vision & Reverse Image Researcher cho nhà sáng tạo video (YouTube Documentary / Film).
Hãy phân tích bức ảnh này thật kỹ và trả về JSON thuần túy (KHÔNG bọc markdown \`\`\`json), đúng schema sau:
{
  "subject": "Tên chủ thể / địa điểm / nhân vật / công trình / tác phẩm cụ thể (nếu nhận diện được)",
  "probableSource": "Nguồn gốc có khả năng cao (tên phim, địa danh thật, game, tác giả, sự kiện, hoặc Stock/AI-generated)",
  "category": "Loại ảnh (Ảnh tư liệu / Kiến trúc / Phim ảnh / Anime / Chân dung / Phong cảnh / Infographic...)",
  "descriptionVi": "Mô tả chi tiết bức ảnh bằng tiếng Việt trong 2-3 câu",
  "lightingAndStyle": "Phong cách hình ảnh, ánh sáng, màu sắc, lens/tiêu cự ước lượng",
  "cameraAngle": "Góc máy và bố cục (ví dụ: Wide aerial shot, Low-angle close-up, Rule of thirds)",
  "aiPromptEn": "Prompt tiếng Anh chuẩn 2026 (rõ ràng, tự nhiên, đầy đủ subject + action + lighting + camera + lens + mood) để tái tạo hoặc biến tấu ảnh tương tự bằng Nano Banana / Flux 2.0",
  "reverseKeywords": ["4-6 từ khóa tìm kiếm tiếng Anh/Việt chính xác để tra lại nguồn gốc trên Google, YouTube, Wikimedia hoặc Stock"]
}`;

    try {
        const useSearchGrounding = typeof isSearchGroundingEnabled === 'function'
            ? isSearchGroundingEnabled()
            : (localStorage.getItem('enableSearchGrounding') !== 'false');

        const data = await callGeminiGenerateContent(apiKey, {
            contents: [{
                parts: [
                    { text: visionPrompt },
                    { inlineData: { mimeType: payloadImg.mimeType, data: payloadImg.base64 } }
                ]
            }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 2048 }
        }, { timeoutMs: 45000, useSearchGrounding });

        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error('Gemini không trả về JSON hợp lệ');
        const parsed = JSON.parse(jsonMatch[0]);

        window._visionInspectorState[tab] = {
            parsed,
            base64: payloadImg.base64,
            mimeType: payloadImg.mimeType
        };

        const keywords = Array.isArray(parsed.reverseKeywords) ? parsed.reverseKeywords : [];
        const sources = Array.isArray(data._grounding?.sources) ? data._grounding.sources : [];

        container.innerHTML = `
            <div class="vision-ai-card">
                <div class="vision-ai-header">
                    <div>
                        <div class="vision-ai-title">🔎 ${escapeHtml(parsed.subject || 'Kết quả phân tích Vision AI')}</div>
                        <div class="vision-ai-sub">${escapeHtml(parsed.category || '')}${parsed.probableSource ? ' · Nguồn dự đoán: ' + escapeHtml(parsed.probableSource) : ''}</div>
                    </div>
                    <button type="button" class="studio-btn-sm ai-btn" onclick="sendVisionPromptToCreate('${tab}')">🎨 Gửi sang Create Tab</button>
                </div>
                <p class="vision-ai-desc">${escapeHtml(parsed.descriptionVi || '')}</p>
                <div class="vision-ai-meta">
                    ${parsed.lightingAndStyle ? `<span>💡 <strong>Style &amp; Ánh sáng:</strong> ${escapeHtml(parsed.lightingAndStyle)}</span>` : ''}
                    ${parsed.cameraAngle ? `<span>🎥 <strong>Góc máy:</strong> ${escapeHtml(parsed.cameraAngle)}</span>` : ''}
                </div>
                ${keywords.length > 0 ? `
                <div class="vision-ai-section">
                    <div class="vision-ai-label">🔑 Từ khóa truy nguồn (click để tìm trên Video tab):</div>
                    <div class="vision-ai-chips">
                        ${keywords.map(k => `<span class="keyword-chip ai" onclick="searchVisionKeyword('${escapeHtml(escapeJsString(k))}')">${escapeHtml(k)}</span>`).join('')}
                    </div>
                </div>` : ''}
                ${parsed.aiPromptEn ? `
                <div class="vision-ai-section">
                    <div class="vision-ai-label">✨ English Recreation Prompt (2026):</div>
                    <div class="vision-ai-prompt-box">${escapeHtml(parsed.aiPromptEn)}</div>
                    <div style="display:flex; gap:8px; margin-top:6px;">
                        <button type="button" class="studio-btn-sm" onclick="copyVisionPrompt('${tab}')">📋 Copy Prompt</button>
                        <button type="button" class="studio-btn-sm ai-btn" onclick="sendVisionPromptToCreate('${tab}')">🍌 Tạo biến thể với Nano Banana</button>
                    </div>
                </div>` : ''}
                ${sources.length > 0 ? `
                <div class="grounding-sources" style="margin-top:10px;">
                    <div class="grounding-sources-title">🌐 Nguồn đối chiếu Google Search (${sources.length})</div>
                    <div class="grounding-source-list">
                        ${sources.slice(0, 6).map(s => `<a class="grounding-source-pill" href="${escapeHtml(s.uri)}" target="_blank" rel="noopener noreferrer">🔗 ${escapeHtml(s.domain || s.title || 'Source')}</a>`).join('')}
                    </div>
                </div>` : ''}
            </div>
        `;
        toast('✅ Đã phân tích ảnh xong!');
    } catch (err) {
        console.error('analyzeImageWithVisionAI error:', err);
        container.innerHTML = `<div class="vision-ai-card" style="border-color:#fca5a5;"><p style="color:#dc2626;margin:0;">❌ Lỗi phân tích: ${escapeHtml(err.message || 'Không thể kết nối Gemini API')}</p></div>`;
    }
}

function searchVisionKeyword(keyword) {
    if (typeof switchMacTab === 'function') switchMacTab('video');
    else if (typeof switchTab === 'function') switchTab('video');
    const qInput = document.getElementById('searchQuery');
    if (qInput) {
        qInput.value = keyword;
        qInput.focus();
    }
    navigator.clipboard?.writeText(keyword).catch(() => {});
    toast(`🔍 Đã điền "${keyword}" vào tab Video!`);
}

function copyVisionPrompt(tab) {
    const prompt = window._visionInspectorState?.[tab]?.parsed?.aiPromptEn;
    if (!prompt) return;
    navigator.clipboard.writeText(prompt).then(() => toast('📋 Đã copy Prompt AI!'));
}

function sendVisionPromptToCreate(tab) {
    const state = window._visionInspectorState?.[tab];
    const prompt = state?.parsed?.aiPromptEn || '';
    if (!prompt) {
        toast('⚠️ Chưa có prompt để gửi!');
        return;
    }
    if (typeof switchMacTab === 'function') switchMacTab('create');
    else if (typeof switchTab === 'function') switchTab('create');

    const subjectInput = document.getElementById('pbSubject');
    if (subjectInput) {
        subjectInput.value = prompt;
        if (typeof updateFinalPrompt === 'function') updateFinalPrompt();
    }
    const finalBox = document.getElementById('finalPrompt');
    if (finalBox) {
        if ('value' in finalBox && (finalBox.tagName === 'TEXTAREA' || finalBox.tagName === 'INPUT')) {
            finalBox.value = prompt;
        } else {
            finalBox.textContent = prompt;
        }
    }

    if (state.base64) {
        window.nbRefImageBase64 = state.base64;
        window.nbRefMimeType = state.mimeType || 'image/png';
        const preview = document.getElementById('nbRefPreview');
        const previewImg = preview ? preview.querySelector('img') : null;
        if (preview && previewImg) {
            previewImg.src = `data:${window.nbRefMimeType};base64,${state.base64}`;
            preview.style.display = 'inline-flex';
        }
    }

    const nbPanel = document.getElementById('nanoBananaPanel');
    if (nbPanel && typeof nbPanel.scrollIntoView === 'function') {
        setTimeout(() => nbPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 150);
    }
    toast('🎨 Đã gửi Prompt & ảnh tham chiếu sang tab Create (Nano Banana)!');
}

window.saveCorsUploadConfig = saveCorsUploadConfig;
window.loadCorsUploadConfig = loadCorsUploadConfig;
window.analyzeImageWithVisionAI = analyzeImageWithVisionAI;
window.searchVisionKeyword = searchVisionKeyword;
window.copyVisionPrompt = copyVisionPrompt;
window.sendVisionPromptToCreate = sendVisionPromptToCreate;

