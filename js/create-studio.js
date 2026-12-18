            // Initialize all features - ORDER MATTERS!
            // 1. First add custom buttons so containers are ready
            addCustomButtonsToAllTabs();
            // 2. Then load custom sites into DOM
            loadCustomSites();
            // 3. THEN apply saved platform order (after all platforms are in DOM)
            loadPlatformOrder();
            // 4. Finally init drag-drop for all platforms
            initPlatformDragDrop();

            // 5. Update header clock
            // 5. Update header clock (Version Timestamp)
            // 5. Update header clock - Handled by global updateHeaderClock() at end of file

            // 6. Formula Cards functions
            function toggleFormulaCards() {
                const cards = document.getElementById('formulaCards');
                const icon = document.getElementById('formulaToggleIcon');
                if (cards.style.display === 'none') {
                    cards.style.display = 'block';
                    icon.textContent = '▲';
                } else {
                    cards.style.display = 'none';
                    icon.textContent = '▼';
                }
            }

            // Recipe presets mapping
            const recipePresets = {
                // Stock Photography
                'business': {
                    style: 'Stock - Business/Corporate',
                    lighting: 'Window Light',
                    composition: 'Medium Shot',
                    mood: 'Professional/Corporate',
                    color: 'Cool/Blue Tones'
                },
                'lifestyle': {
                    style: 'Stock - Lifestyle',
                    lighting: 'Golden Hour',
                    composition: 'Wide Shot',
                    mood: 'Authentic/Candid',
                    color: 'Warm Tones'
                },
                'food': {
                    style: 'Stock - Food',
                    lighting: 'Window Light',
                    composition: 'Overhead Flat Lay',
                    mood: 'Playful/Fun',
                    color: 'Warm Tones'
                },
                'product': {
                    style: 'Stock - Product',
                    lighting: 'High-Key',
                    composition: 'Close-up',
                    mood: 'Minimalist/Clean',
                    color: 'Monochromatic'
                },
                // Vector
                'vector-corporate': {
                    style: 'Vector - Corporate',
                    lighting: '',
                    composition: 'Isometric',
                    mood: 'Professional/Corporate',
                    color: 'Cool/Blue Tones'
                },
                'vector-icon': {
                    style: 'Vector - Icons/UI',
                    lighting: '',
                    composition: '',
                    mood: 'Minimalist/Clean',
                    color: 'Monochromatic'
                },
                'vector-mascot': {
                    style: 'Vector - Character/Mascot',
                    lighting: '',
                    composition: 'Portrait/Centered',
                    mood: 'Playful/Fun',
                    color: 'Vibrant/Saturated'
                },
                'vector-pattern': {
                    style: 'Vector - Pattern/Seamless',
                    lighting: '',
                    composition: '',
                    mood: 'Bold/Vibrant',
                    color: 'Pastel'
                },
                // Backgrounds
                'bg-gradient': {
                    style: 'BG - Gradient',
                    lighting: '',
                    composition: '',
                    mood: 'Dreamy/Ethereal',
                    color: 'Pastel'
                },
                'bg-tech': {
                    style: 'BG - Tech/Futuristic',
                    lighting: 'Neon',
                    composition: '',
                    mood: 'Mysterious/Moody',
                    color: 'Neon/Electric'
                },
                'bg-nature': {
                    style: 'BG - Nature Blur',
                    lighting: 'Golden Hour',
                    composition: '',
                    mood: 'Serene/Peaceful',
                    color: 'Earth Tones'
                },
                'bg-studio': {
                    style: 'BG - Studio/Solid',
                    lighting: 'High-Key',
                    composition: '',
                    mood: 'Minimalist/Clean',
                    color: 'Monochromatic'
                },
                // Trending
                'trend-authentic': {
                    style: 'Trend - Authentic Human',
                    lighting: 'Natural Daylight',
                    composition: 'Rule of Thirds',
                    mood: 'Authentic/Candid',
                    color: 'Muted/Cinematic'
                },
                'trend-hyperreal': {
                    style: 'Trend - Hyperreal AI',
                    lighting: 'Cinematic',
                    composition: 'Close-up',
                    mood: 'Dreamy/Ethereal',
                    color: 'Vibrant/Saturated'
                },
                'trend-y2k': {
                    style: 'Trend - Y2K Revival',
                    lighting: 'Neon',
                    composition: '',
                    mood: 'Nostalgic/Vintage',
                    color: 'Neon/Electric'
                },
                'trend-mixed': {
                    style: 'Trend - Mixed Media',
                    lighting: 'Dramatic',
                    composition: '',
                    mood: 'Bold/Vibrant',
                    color: 'Complementary'
                }
            };

            function applyRecipe(recipeId) {
                const recipe = recipePresets[recipeId];
                if (!recipe) return;

                // Helper to select option by partial text match
                const selectByText = (selectId, searchText) => {
                    if (!searchText) return;
                    const select = document.getElementById(selectId);
                    if (!select) return;
                    for (let opt of select.options) {
                        if (opt.text.includes(searchText) || opt.value.includes(searchText.toLowerCase())) {
                            select.value = opt.value;
                            break;
                        }
                    }
                };

                // Apply recipe values
                selectByText('pbStyle', recipe.style);
                selectByText('pbLighting', recipe.lighting);
                selectByText('pbComposition', recipe.composition);
                selectByText('pbMood', recipe.mood);
                selectByText('pbColorPalette', recipe.color);

                // Update the final prompt
                updateFinalPrompt();

                // Show toast
                toast(`✨ Đã áp dụng công thức: ${recipeId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}`);
            }

            // 7. Prompt Builder functions (Image + Documentary B-roll mode + Nano Banana direct)
            window.createPromptMode = 'image';
            let nbRefImageBase64 = '';
            let nbRefMimeType = '';

            window.setCreatePromptMode = function (mode) {
                window.createPromptMode = mode === 'broll' ? 'broll' : 'image';
                const imgBtn = document.getElementById('modeBtnImage');
                const brollBtn = document.getElementById('modeBtnBroll');
                const presetsBar = document.getElementById('docBrollPresets');
                if (imgBtn) imgBtn.classList.toggle('active', window.createPromptMode === 'image');
                if (brollBtn) brollBtn.classList.toggle('active', window.createPromptMode === 'broll');
                if (presetsBar) presetsBar.style.display = window.createPromptMode === 'broll' ? 'flex' : 'none';
                updateFinalPrompt();
            };

            const DOC_BROLL_PRESETS = {
                archival: {
                    details: 'weathered historical surface, subtle tactile textures, realistic patina',
                    lighting: 'soft overcast natural window light, gentle directional shadows',
                    composition: 'macro close-up shot, shallow depth of field, slow subtle push-in camera movement, archival 35mm documentary film grain'
                },
                aerial: {
                    details: 'large-scale industrial engineering structure, realistic terrain and scale',
                    lighting: 'golden hour directional sunlight, atmospheric depth haze',
                    composition: 'high-altitude drone aerial wide shot, slow smooth orbit camera movement, crisp documentary cinematography'
                },
                atmosphere: {
                    details: 'mist drifting across quiet environment, realistic environmental particles',
                    lighting: 'moody blue hour lighting, soft volumetric light shafts',
                    composition: 'wide establishing shot, slow steady dolly movement, cinematic documentary color grade'
                },
                tech: {
                    details: 'precision mechanical and robotic engineering components in motion, clean authentic workshop surface',
                    lighting: 'controlled studio overhead industrial lighting, crisp specular highlights',
                    composition: 'medium tracking shot, smooth slider pan movement, sharp 4K documentary lens look'
                }
            };

            window.applyDocBrollPreset = function (presetKey) {
                const p = DOC_BROLL_PRESETS[presetKey];
                if (!p) return;
                const detEl = document.getElementById('pbDetails');
                const setEl = document.getElementById('pbSetting');
                if (detEl && !detEl.value.trim()) detEl.value = p.details;
                if (setEl && !setEl.value.trim()) setEl.value = `${p.lighting}, ${p.composition}`;
                updateFinalPrompt();
                toast('🎬 Đã áp dụng cấu trúc B-roll tài liệu');
            };

            window.handleNanoBananaRefFile = function (input) {
                const file = input?.files?.[0];
                if (!file) return;
                if (!file.type.startsWith('image/')) {
                    toast('⚠️ Vui lòng chọn file ảnh!', 'error');
                    return;
                }
                const reader = new FileReader();
                reader.onload = function (e) {
                    const dataUrl = String(e.target.result || '');
                    const [header, b64] = dataUrl.split(',');
                    const mimeMatch = header.match(/data:([^;]+);/);
                    nbRefMimeType = mimeMatch ? mimeMatch[1] : file.type;
                    nbRefImageBase64 = b64 || '';
                    const preview = document.getElementById('nbRefPreview');
                    const nameEl = document.getElementById('nbRefFileName');
                    const clearBtn = document.getElementById('nbRefClearBtn');
                    if (preview) { preview.src = dataUrl; preview.style.display = 'block'; }
                    if (nameEl) nameEl.textContent = file.name;
                    if (clearBtn) clearBtn.style.display = 'inline-block';
                };
                reader.readAsDataURL(file);
            };

            window.clearNanoBananaRef = function () {
                nbRefImageBase64 = '';
                nbRefMimeType = '';
                const input = document.getElementById('nbRefImageInput');
                const preview = document.getElementById('nbRefPreview');
                const nameEl = document.getElementById('nbRefFileName');
                const clearBtn = document.getElementById('nbRefClearBtn');
                if (input) input.value = '';
                if (preview) { preview.src = ''; preview.style.display = 'none'; }
                if (nameEl) nameEl.textContent = 'Chưa chọn ảnh';
                if (clearBtn) clearBtn.style.display = 'none';
            };

            window.generateNanoBananaDirect = async function () {
                const apiKey = (localStorage.getItem('geminiApiKey') || '').trim();
                if (!apiKey) {
                    toast('⚠️ Cần cài đặt Gemini API Key trước!');
                    if (typeof showApiKeyModal === 'function') showApiKeyModal();
                    return;
                }
                const finalPromptEl = document.getElementById('finalPrompt');
                const subjectEl = document.getElementById('pbSubject');
                const promptText = (finalPromptEl?.value || subjectEl?.value || '').trim();
                if (!promptText) {
                    toast('⚠️ Hãy nhập Chủ thể hoặc tạo Prompt trước!');
                    return;
                }

                const btn = document.getElementById('nbGenerateBtn');
                const statusEl = document.getElementById('nbStatus');
                const gallery = document.getElementById('nanoBananaGallery');
                const ratio = document.getElementById('nbAspectRatio')?.value || '16:9';

                if (btn) btn.disabled = true;
                if (statusEl) statusEl.textContent = '⏳ Nano Banana đang tạo ảnh...';

                try {
                    const res = await window.callGeminiGenerateImage(apiKey, promptText, {
                        aspectRatio: ratio,
                        referenceImageBase64: nbRefImageBase64,
                        referenceMimeType: nbRefMimeType
                    });

                    if (statusEl) statusEl.textContent = `✅ Xong (${res.model})`;
                    if (gallery) {
                        const card = document.createElement('div');
                        card.className = 'nb-result-card';
                        const safePrompt = escapeHtml(promptText.slice(0, 120));
                        const safeModel = escapeHtml(res.model);
                        const fileName = `nano-banana-${Date.now()}.png`;
                        card.innerHTML = `
                            <img src="${res.dataUrl}" alt="${safePrompt}" title="Click để phóng to"
                                onclick="openStudioLightbox(this.src, '${escapeHtml(escapeJsString(promptText.slice(0, 80)))}', '${fileName}')">
                            <div class="nb-result-meta">
                                <span class="nb-model-tag">${safeModel} • ${escapeHtml(ratio)}</span>
                                <div class="nb-result-actions">
                                    <a href="${res.dataUrl}" download="${fileName}" class="studio-btn-sm">⬇️ PNG</a>
                                    <button type="button" class="studio-btn-sm" onclick="this.closest('.nb-result-card').remove()">🗑️</button>
                                </div>
                            </div>
                        `;
                        gallery.prepend(card);
                    }
                    toast('🍌 Đã tạo ảnh Nano Banana xong!');
                } catch (err) {
                    console.error('[NanoBanana] Error:', err);
                    if (statusEl) statusEl.textContent = `❌ ${err.message}`;
                    toast(`❌ ${err.message}`, 'error');
                } finally {
                    if (btn) btn.disabled = false;
                }
            };

            function updateFinalPrompt() {
                const subject = document.getElementById('pbSubject').value.trim();
                const details = document.getElementById('pbDetails').value.trim();
                const setting = document.getElementById('pbSetting').value.trim();
                const style = document.getElementById('pbStyle').value;
                const lighting = document.getElementById('pbLighting').value;
                const composition = document.getElementById('pbComposition').value;
                const aspectRatio = document.getElementById('pbAspectRatio').value;
                const mood = document.getElementById('pbMood')?.value || '';
                const colorPalette = document.getElementById('pbColorPalette')?.value || '';

                let parts = [];
                if (window.createPromptMode === 'broll') {
                    if (subject) parts.push(subject);
                    if (details) parts.push(details);
                    if (setting) parts.push(setting);
                    if (lighting) parts.push(lighting);
                    if (composition) parts.push(composition);
                    if (mood) parts.push(mood);
                    if (colorPalette) parts.push(colorPalette);
                    parts.push(style || 'cinematic documentary film footage, subtle organic movement, 35mm archival texture, realistic physics');
                    if (aspectRatio) parts.push(aspectRatio);
                } else {
                    if (subject) parts.push(subject);
                    if (details) parts.push(details);
                    if (setting) parts.push(setting);
                    if (style) parts.push(style);
                    if (lighting) parts.push(lighting);
                    if (composition) parts.push(composition);
                    if (aspectRatio) parts.push(aspectRatio);
                    if (mood) parts.push(mood);
                    if (colorPalette) parts.push(colorPalette);
                }

                // Build negative prompt
                let negatives = [];
                if (document.getElementById('negText')?.checked) negatives.push('no text', 'no watermark', 'no logo');
                if (document.getElementById('negBlur')?.checked) negatives.push('no blur', 'no artifacts', 'sharp focus');
                if (document.getElementById('negFingers')?.checked) negatives.push('no extra fingers', 'no extra limbs', 'correct anatomy');
                if (document.getElementById('negPlastic')?.checked) negatives.push('no plastic skin', 'natural skin texture', 'realistic');
                if (document.getElementById('negDeformed')?.checked) negatives.push('no deformed faces', 'proper facial features', 'symmetrical face');
                if (document.getElementById('negLowQuality')?.checked) negatives.push('no low quality', 'high resolution', '8K', 'ultra detailed');

                let finalPrompt = parts.join(', ');
                if (negatives.length > 0) {
                    finalPrompt += ' --neg ' + negatives.join(', ');
                }

                document.getElementById('finalPrompt').value = finalPrompt;
            }

            window.copyFinalPrompt = function () {
                const prompt = document.getElementById('finalPrompt').value;
                if (!prompt) {
                    toast('⚠️ Prompt trống!');
                    return;
                }
                navigator.clipboard.writeText(prompt).then(() => {
                    toast('✅ Đã copy prompt!');
                });
            };

            // Update create count when checkboxes change
            document.addEventListener('change', function (e) {
                if (e.target.name === 'aiModelCreate') {
                    const count = document.querySelectorAll('input[name="aiModelCreate"]:checked').length;
                    document.getElementById('createCount').textContent = count;
                }
            });

            window.generateAIImage = function () {
                const prompt = document.getElementById('finalPrompt').value.trim();
                // Select buttons across both International and Chinese AI grids
                const selectedModels = document.querySelectorAll('#create-tab .ai-icon-btn.selected');

                if (!prompt) {
                    toast('⚠️ Chưa có prompt! Hãy bấm "Tạo Prompt" trước.', 'error');
                    return;
                }

                if (selectedModels.length === 0) {
                    toast('⚠️ Hãy chọn ít nhất 1 AI Model (bấm vào icon)!', 'error');
                    return;
                }

                // AI Service URLs (Map ID to URL)
                const AI_URLS = {
                    'chatgpt-dalle': 'https://chatgpt.com/',
                    'midjourney': 'https://www.midjourney.com/imagine',
                    'midjourney-web': 'https://www.midjourney.com/imagine',
                    'flux': 'https://playground.bfl.ai/',
                    'ideogram': 'https://ideogram.ai/',
                    'leonardo': 'https://app.leonardo.ai/',
                    'leonardo-ai': 'https://app.leonardo.ai/',
                    'firefly': 'https://firefly.adobe.com/',
                    'adobe-firefly': 'https://firefly.adobe.com/',
                    'gemini-image': 'https://gemini.google.com/app',
                    'stable-diffusion': 'https://stability.ai/',
                    'aistudio': 'https://aistudio.google.com/',
                    'kittl': 'https://www.kittl.com/',
                    'recraft': 'https://www.recraft.ai/',
                    'bing-image': 'https://www.bing.com/images/create',
                    'clipdrop': 'https://clipdrop.co/stable-diffusion',
                    'tensor-art': 'https://tensor.art/',
                    'seaart': 'https://www.seaart.ai/',
                    'playground-ai': 'https://playgroundai.com/',
                    'krea-ai': 'https://www.krea.ai/',
                    // Chinese
                    'liblib-ai': 'https://www.liblib.art/',
                    'civita-ai': 'https://civitai.com/',
                    'tiamat': 'https://tiamat.ai/',
                    // Additional
                    'jimeng': 'https://jimeng.jianying.com/',
                    'doubao-image': 'https://www.doubao.com/',
                    'tongyi': 'https://tongyi.aliyun.com/wanxiang/',
                    'ernie-vilg': 'https://wenxin.baidu.com/',
                    'reve': 'https://app.reve.com/generate',
                    'freepik-ai': 'https://www.freepik.com/ai/image-generator',
                    'keling': 'https://kling.ai/',
                    // 2026 Video B-roll AI
                    'veo-flow': 'https://labs.google/fx/tools/flow',
                    'kling-video': 'https://kling.ai/',
                    'seedance': 'https://dreamina.capcut.com/',
                    'runway': 'https://app.runwayml.com/',
                    'sora': 'https://sora.chatgpt.com/',
                    'ltx-video': 'https://ltx.io/',
                    'wan-video': 'https://tongyi.aliyun.com/wanxiang/'
                };

                // Copy prompt to clipboard
                navigator.clipboard.writeText(prompt).then(() => {
                    toast(`📋 Đã copy prompt! Đang mở ${selectedModels.length} tool...`);
                }).catch(() => {
                    toast(`⚠️ Lỗi copy clipboard! Đang mở ${selectedModels.length} tool...`);
                });

                // Open all selected AI tools
                selectedModels.forEach((btn, index) => {
                    // Use dataset.ai instead of value
                    const aiKey = btn.dataset.ai;
                    let url = AI_URLS[aiKey];

                    // Fallback or specific logic
                    if (!url) {
                        // Attempt generic
                        url = 'https://gemini.google.com/app';
                    }

                    // For ChatGPT/Ideogram, append prompt if URL supports it ??
                    // NO, most need paste. Just open base URL.

                    setTimeout(() => {
                        window.open(url, '_blank');
                    }, index * 500); // 500ms delay to prevent popup blockers
                });

                // Increment Usage Count
                const countEl = document.getElementById('createCount');
                if (countEl) {
                    let c = parseInt(countEl.innerText || '0');
                    countEl.innerText = c + 1;
                }
            }

            // 7. AI Assist Function - Smart Presets + Gemini API
            // ATTRACTIVE IMAGE PRINCIPLES:
            // 1. Contrast: Warm subject + Cool background OR Cool subject + Warm background
            // 2. Focal Point: Clear subject with appropriate camera angle
            // 3. Mood Harmony: Lighting should match mood
            // 4. Color Balance: Complementary or harmonious palette

            const SMART_PRESETS = {
                // ==================== STOCK PHOTOGRAPHY ====================
                // Business/Corporate
                business: { style: 'corporate stock photography, professional business setting, modern office, diverse team collaboration, clean composition, commercial license', lighting: 'soft window light, indirect sunlight', composition: 'medium shot, waist up', aspectRatio: '16:9 horizontal landscape format', mood: 'professional, corporate, clean, business-appropriate', color: 'cool color palette, blue tones, teal, cyan' },
                corporate: { style: 'corporate stock photography, professional business setting, modern office, diverse team collaboration, clean composition, commercial license', lighting: 'soft window light, indirect sunlight', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'professional, corporate, clean, business-appropriate', color: 'cool color palette, blue tones, teal, cyan' },
                office: { style: 'corporate stock photography, professional business setting, modern office, diverse team collaboration, clean composition, commercial license', lighting: 'natural lighting, soft daylight', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'professional, corporate, clean, business-appropriate', color: 'cool color palette, blue tones, teal, cyan' },
                meeting: { style: 'corporate stock photography, professional business setting, modern office, diverse team collaboration, clean composition, commercial license', lighting: 'soft window light, indirect sunlight', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'professional, corporate, clean, business-appropriate', color: 'muted desaturated colors, film look, cinematic' },

                // Lifestyle
                lifestyle: { style: 'stock photography, authentic lifestyle, natural lighting, diverse subjects, commercial use, editorial quality, candid moment, genuine emotion', lighting: 'golden hour lighting, warm sun', composition: 'rule of thirds, off-center subject', aspectRatio: '4:3 landscape format', mood: 'authentic, candid, genuine emotion, real moment', color: 'warm color palette, golden tones, amber, orange' },
                family: { style: 'stock photography, authentic lifestyle, natural lighting, diverse subjects, commercial use, editorial quality, candid moment, genuine emotion', lighting: 'natural lighting, soft daylight', composition: 'wide shot, full body, environment', aspectRatio: '4:3 landscape format', mood: 'authentic, candid, genuine emotion, real moment', color: 'warm color palette, golden tones, amber, orange' },
                happy: { style: 'stock photography, authentic lifestyle, natural lighting, diverse subjects, commercial use, editorial quality, candid moment, genuine emotion', lighting: 'golden hour lighting, warm sun', composition: 'medium shot, waist up', aspectRatio: '3:4 portrait format', mood: 'playful, fun, cheerful, colorful', color: 'vibrant saturated colors, bold, vivid' },

                // Food
                food: { style: 'food photography, appetizing presentation, overhead flat lay, natural lighting, fresh ingredients, culinary art, food magazine style', lighting: 'soft window light, indirect sunlight', composition: 'overhead flat lay, product arrangement', aspectRatio: '1:1 square format', mood: 'playful, fun, cheerful, colorful', color: 'warm color palette, golden tones, amber, orange' },
                restaurant: { style: 'food photography, appetizing presentation, overhead flat lay, natural lighting, fresh ingredients, culinary art, food magazine style', lighting: 'natural lighting, soft daylight', composition: 'close-up portrait, face detail', aspectRatio: '4:3 landscape format', mood: 'luxury, premium, elegant, high-end', color: 'warm color palette, golden tones, amber, orange' },
                coffee: { style: 'food photography, appetizing presentation, overhead flat lay, natural lighting, fresh ingredients, culinary art, food magazine style', lighting: 'soft window light, indirect sunlight', composition: 'overhead flat lay, product arrangement', aspectRatio: '1:1 square format', mood: 'serene, peaceful, calm, tranquil', color: 'earth tones, natural colors, brown, green, beige' },

                // Product
                product: { style: 'product photography, clean white background, studio lighting, commercial quality, e-commerce ready, sharp focus, professional', lighting: 'high-key lighting, bright, minimal shadows, clean', composition: 'portrait composition, centered subject', aspectRatio: '1:1 square format', mood: 'minimalist, clean, simple, uncluttered', color: 'monochromatic, single color scheme, variations' },
                ecommerce: { style: 'product photography, clean white background, studio lighting, commercial quality, e-commerce ready, sharp focus, professional', lighting: 'softbox lighting, diffused, professional portrait', composition: 'portrait composition, centered subject', aspectRatio: '1:1 square format', mood: 'minimalist, clean, simple, uncluttered', color: 'monochromatic, single color scheme, variations' },

                // Travel
                travel: { style: 'travel stock photography, destination scenery, wanderlust, vibrant colors, tourism, adventure, landscape, cultural', lighting: 'golden hour lighting, warm sun', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'bold, vibrant, energetic, dynamic', color: 'vibrant saturated colors, bold, vivid' },
                adventure: { style: 'travel stock photography, destination scenery, wanderlust, vibrant colors, tourism, adventure, landscape, cultural', lighting: 'natural lighting, soft daylight', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'bold, vibrant, energetic, dynamic', color: 'vibrant saturated colors, bold, vivid' },

                // Technology
                tech: { style: 'technology stock, modern devices, startup environment, digital workspace, screens and gadgets, clean tech aesthetic', lighting: 'professional studio lighting, three-point setup', composition: 'close-up portrait, face detail', aspectRatio: '16:9 horizontal landscape format', mood: 'professional, corporate, clean, business-appropriate', color: 'cool color palette, blue tones, teal, cyan' },
                startup: { style: 'technology stock, modern devices, startup environment, digital workspace, screens and gadgets, clean tech aesthetic', lighting: 'natural lighting, soft daylight', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'bold, vibrant, energetic, dynamic', color: 'cool color palette, blue tones, teal, cyan' },

                // Healthcare
                healthcare: { style: 'healthcare stock photography, medical professionals, patient care, hospital setting, clinical, compassionate, clean', lighting: 'high-key lighting, bright, minimal shadows, clean', composition: 'medium shot, waist up', aspectRatio: '16:9 horizontal landscape format', mood: 'professional, corporate, clean, business-appropriate', color: 'cool color palette, blue tones, teal, cyan' },
                doctor: { style: 'healthcare stock photography, medical professionals, patient care, hospital setting, clinical, compassionate, clean', lighting: 'soft window light, indirect sunlight', composition: 'portrait composition, centered subject', aspectRatio: '3:4 portrait format', mood: 'serene, peaceful, calm, tranquil', color: 'cool color palette, blue tones, teal, cyan' },

                // ==================== VECTOR/ILLUSTRATION ====================
                vector: { style: 'flat vector illustration, clean geometric shapes, bold colors, minimalist design, 2D, scalable, consistent line weight, print-ready', lighting: '', composition: 'isometric view, 3D-like angle, vector style', aspectRatio: '1:1 square format', mood: 'minimalist, clean, simple, uncluttered', color: 'vibrant saturated colors, bold, vivid' },
                flat: { style: 'flat vector illustration, clean geometric shapes, bold colors, minimalist design, 2D, scalable, consistent line weight, print-ready', lighting: '', composition: 'portrait composition, centered subject', aspectRatio: '1:1 square format', mood: 'minimalist, clean, simple, uncluttered', color: 'pastel colors, soft muted tones, gentle' },
                isometric: { style: 'isometric vector illustration, 3D-like perspective, clean geometry, modern infographic style, technical precision, soft shadows', lighting: '', composition: 'isometric view, 3D-like angle, vector style', aspectRatio: '1:1 square format', mood: 'professional, corporate, clean, business-appropriate', color: 'cool color palette, blue tones, teal, cyan' },
                icon: { style: 'icon design, flat vector icons, consistent style, UI/UX ready, simple shapes, scalable SVG, professional iconography', lighting: '', composition: 'portrait composition, centered subject', aspectRatio: '1:1 square format', mood: 'minimalist, clean, simple, uncluttered', color: 'monochromatic, single color scheme, variations' },
                mascot: { style: 'character illustration, cartoon style, mascot design, friendly expression, vibrant colors, scalable vector', lighting: '', composition: 'portrait composition, centered subject', aspectRatio: '1:1 square format', mood: 'playful, fun, cheerful, colorful', color: 'vibrant saturated colors, bold, vivid' },
                logo: { style: 'icon design, flat vector icons, consistent style, UI/UX ready, simple shapes, scalable SVG, professional iconography', lighting: '', composition: 'portrait composition, centered subject', aspectRatio: '1:1 square format', mood: 'minimalist, clean, simple, uncluttered', color: 'monochromatic, single color scheme, variations' },
                infographic: { style: 'isometric vector illustration, 3D-like perspective, clean geometry, modern infographic style, technical precision, soft shadows', lighting: '', composition: 'isometric view, 3D-like angle, vector style', aspectRatio: '9:16 vertical portrait format', mood: 'professional, corporate, clean, business-appropriate', color: 'cool color palette, blue tones, teal, cyan' },
                pattern: { style: 'seamless pattern design, repeating tile, textile print, geometric or floral, vector pattern, surface design', lighting: '', composition: '', aspectRatio: '1:1 square format', mood: 'bold, vibrant, energetic, dynamic', color: 'pastel colors, soft muted tones, gentle' },

                // ==================== BACKGROUNDS ====================
                background: { style: 'soft gradient background, smooth color transition, abstract, minimalist, suitable for text overlay, clean design', lighting: '', composition: '', aspectRatio: '16:9 horizontal landscape format', mood: 'dreamy, ethereal, soft focus, romantic', color: 'pastel colors, soft muted tones, gentle' },
                gradient: { style: 'soft gradient background, smooth color transition, abstract, minimalist, suitable for text overlay, clean design', lighting: '', composition: '', aspectRatio: '16:9 horizontal landscape format', mood: 'dreamy, ethereal, soft focus, romantic', color: 'pastel colors, soft muted tones, gentle' },
                texture: { style: 'marble texture background, elegant stone surface, white and gray veins, luxurious, high-resolution, product backdrop', lighting: '', composition: '', aspectRatio: '1:1 square format', mood: 'luxury, premium, elegant, high-end', color: 'monochromatic, single color scheme, variations' },
                marble: { style: 'marble texture background, elegant stone surface, white and gray veins, luxurious, high-resolution, product backdrop', lighting: '', composition: '', aspectRatio: '1:1 square format', mood: 'luxury, premium, elegant, high-end', color: 'monochromatic, single color scheme, variations' },
                bokeh: { style: 'blurred nature background, soft bokeh, green foliage, out of focus, dreamy atmosphere, natural light', lighting: 'golden hour lighting, warm sun', composition: '', aspectRatio: '16:9 horizontal landscape format', mood: 'dreamy, ethereal, soft focus, romantic', color: 'earth tones, natural colors, brown, green, beige' },
                nature: { style: 'blurred nature background, soft bokeh, green foliage, out of focus, dreamy atmosphere, natural light', lighting: 'natural lighting, soft daylight', composition: '', aspectRatio: '16:9 horizontal landscape format', mood: 'serene, peaceful, calm, tranquil', color: 'earth tones, natural colors, brown, green, beige' },
                cyber: { style: 'futuristic tech background, neon lights, cyber grid, dark atmosphere, sci-fi aesthetic, digital matrix', lighting: 'neon lights, colorful glow, cyberpunk', composition: '', aspectRatio: '16:9 horizontal landscape format', mood: 'mysterious, moody, dark, atmospheric', color: 'neon colors, cyberpunk palette, electric' },
                futuristic: { style: 'futuristic tech background, neon lights, cyber grid, dark atmosphere, sci-fi aesthetic, digital matrix', lighting: 'neon lights, colorful glow, cyberpunk', composition: '', aspectRatio: '16:9 horizontal landscape format', mood: 'mysterious, moody, dark, atmospheric', color: 'neon colors, cyberpunk palette, electric' },
                abstract: { style: 'abstract geometric background, modern shapes, overlapping forms, bold colors, dynamic composition, contemporary art', lighting: '', composition: '', aspectRatio: '16:9 horizontal landscape format', mood: 'bold, vibrant, energetic, dynamic', color: 'complementary colors, color contrast, dynamic' },

                // ==================== TRENDING 2025-2026 ====================
                authentic: { style: 'authentic human storytelling, genuine emotion, candid documentary style, diverse representation, real moments, unposed, natural imperfections', lighting: 'natural lighting, soft daylight', composition: 'rule of thirds, off-center subject', aspectRatio: '4:3 landscape format', mood: 'authentic, candid, genuine emotion, real moment', color: 'muted desaturated colors, film look, cinematic' },
                hyperreal: { style: 'hyperreal AI photography, surreal details, impossible perfection combined with reality, dreamlike quality, cutting-edge visual', lighting: 'cinematic lighting, movie quality, depth', composition: 'close-up portrait, face detail', aspectRatio: '3:4 portrait format', mood: 'dreamy, ethereal, soft focus, romantic', color: 'vibrant saturated colors, bold, vivid' },
                y2k: { style: 'Y2K aesthetic, early 2000s nostalgia, chrome effects, bubble fonts, digital glitch, retro-futuristic', lighting: 'neon lights, colorful glow, cyberpunk', composition: 'portrait composition, centered subject', aspectRatio: '1:1 square format', mood: 'nostalgic, vintage, retro, film grain', color: 'neon colors, cyberpunk palette, electric' },
                retro: { style: 'Y2K aesthetic, early 2000s nostalgia, chrome effects, bubble fonts, digital glitch, retro-futuristic', lighting: 'neon lights, colorful glow, cyberpunk', composition: 'portrait composition, centered subject', aspectRatio: '1:1 square format', mood: 'nostalgic, vintage, retro, film grain', color: 'neon colors, cyberpunk palette, electric' },
                'mixed media': { style: 'mixed media collage, layered textures, scanned materials, digital meets analog, experimental composition, artistic fusion', lighting: 'dramatic lighting, strong contrast', composition: '', aspectRatio: '1:1 square format', mood: 'bold, vibrant, energetic, dynamic', color: 'complementary colors, color contrast, dynamic' },
                collage: { style: 'mixed media collage, layered textures, scanned materials, digital meets analog, experimental composition, artistic fusion', lighting: '', composition: '', aspectRatio: '1:1 square format', mood: 'bold, vibrant, energetic, dynamic', color: 'complementary colors, color contrast, dynamic' },
                maximalist: { style: 'maximalist psychedelia, hyper-colorful, intricate patterns, 70s retrofuturism, bold and vibrant, surreal dreamscape', lighting: 'dramatic lighting, strong contrast', composition: 'wide shot, full body, environment', aspectRatio: '1:1 square format', mood: 'bold, vibrant, energetic, dynamic', color: 'vibrant saturated colors, bold, vivid' },

                // ==================== PALEOART (existing enhanced) ====================
                dinosaur: { style: 'dinosaur art, detailed scales and feathers, Mesozoic era, lush prehistoric jungle', lighting: 'natural lighting, soft daylight', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'mysterious, moody, dark, atmospheric', color: 'earth tones, natural colors, brown, green, beige' },
                'trex': { style: 'dinosaur art, detailed scales and feathers, Mesozoic era, lush prehistoric jungle', lighting: 'dramatic lighting, strong contrast', composition: 'low angle shot, heroic perspective', aspectRatio: '16:9 horizontal landscape format', mood: 'bold, vibrant, energetic, dynamic', color: 'earth tones, natural colors, brown, green, beige' },
                prehistoric: { style: 'ecological paleoart, ancient ecosystem, prehistoric environment, flora and fauna coexisting', lighting: 'golden hour lighting, warm sun', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'serene, peaceful, calm, tranquil', color: 'earth tones, natural colors, brown, green, beige' },
                mammoth: { style: 'prehistoric mammal art, Ice Age, mammoth, saber-tooth, megafauna, tundra landscape', lighting: 'overcast lighting, soft diffused, no harsh shadows', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'mysterious, moody, dark, atmospheric', color: 'cool color palette, blue tones, teal, cyan' },
                fossil: { style: 'fossil reconstruction art, skeletal anatomy, museum display, scientific diagram', lighting: 'professional studio lighting, three-point setup', composition: 'portrait composition, centered subject', aspectRatio: '1:1 square format', mood: 'professional, corporate, clean, business-appropriate', color: 'earth tones, natural colors, brown, green, beige' },

                // ==================== PORTRAIT/PEOPLE (enhanced) ====================
                portrait: { style: 'photorealistic, 8K UHD, ultra-detailed, DSLR quality, shot on Canon EOS R5, 85mm f/1.4 lens, shallow depth of field, natural bokeh, detailed skin texture, visible pores', lighting: 'ring light, beauty lighting, even illumination', composition: 'close-up portrait, face detail', aspectRatio: '3:4 portrait format', mood: 'authentic, candid, genuine emotion, real moment', color: 'warm color palette, golden tones, amber, orange' },
                woman: { style: 'photorealistic, 8K UHD, ultra-detailed, DSLR quality, shot on Canon EOS R5, 85mm f/1.4 lens, shallow depth of field, natural bokeh, detailed skin texture, visible pores', lighting: 'golden hour lighting, warm sun', composition: 'portrait composition, centered subject', aspectRatio: '3:4 portrait format', mood: 'dreamy, ethereal, soft focus, romantic', color: 'warm color palette, golden tones, amber, orange' },
                man: { style: 'photorealistic, 8K UHD, ultra-detailed, DSLR quality, shot on Canon EOS R5, 85mm f/1.4 lens, shallow depth of field, natural bokeh, detailed skin texture, visible pores', lighting: 'natural lighting, soft daylight', composition: 'portrait composition, centered subject', aspectRatio: '3:4 portrait format', mood: 'professional, corporate, clean, business-appropriate', color: 'muted desaturated colors, film look, cinematic' },
                beauty: { style: 'photorealistic, 8K UHD, ultra-detailed, DSLR quality, shot on Canon EOS R5, 85mm f/1.4 lens, shallow depth of field, natural bokeh, detailed skin texture, visible pores', lighting: 'ring light, beauty lighting, even illumination', composition: 'close-up portrait, face detail', aspectRatio: '3:4 portrait format', mood: 'luxury, premium, elegant, high-end', color: 'pastel colors, soft muted tones, gentle' },
                fashion: { style: 'photorealistic, 8K UHD, ultra-detailed, DSLR quality, shot on Canon EOS R5, 85mm f/1.4 lens, shallow depth of field, natural bokeh, detailed skin texture, visible pores', lighting: 'professional studio lighting, three-point setup', composition: 'medium shot, waist up', aspectRatio: '3:4 portrait format', mood: 'bold, vibrant, energetic, dynamic', color: 'complementary colors, color contrast, dynamic' },

                // ==================== LANDSCAPE/NATURE ====================
                landscape: { style: 'landscape photography, golden hour, dramatic sky, wide angle lens, 16K resolution, HDR, vibrant colors, sharp details from foreground to background', lighting: 'golden hour lighting, warm sun', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'serene, peaceful, calm, tranquil', color: 'warm color palette, golden tones, amber, orange' },
                sunset: { style: 'landscape photography, golden hour, dramatic sky, wide angle lens, 16K resolution, HDR, vibrant colors, sharp details from foreground to background', lighting: 'golden hour lighting, warm sun', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'dreamy, ethereal, soft focus, romantic', color: 'warm color palette, golden tones, amber, orange' },
                ocean: { style: 'landscape photography, golden hour, dramatic sky, wide angle lens, 16K resolution, HDR, vibrant colors, sharp details from foreground to background', lighting: 'blue hour lighting, twilight, cool tones', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'serene, peaceful, calm, tranquil', color: 'cool color palette, blue tones, teal, cyan' },
                mountain: { style: 'landscape photography, golden hour, dramatic sky, wide angle lens, 16K resolution, HDR, vibrant colors, sharp details from foreground to background', lighting: 'natural lighting, soft daylight', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'bold, vibrant, energetic, dynamic', color: 'cool color palette, blue tones, teal, cyan' },

                // ==================== ART STYLES (enhanced) ====================
                anime: { style: 'anime style', lighting: 'high-key lighting, bright, minimal shadows, clean', composition: 'portrait composition, centered subject', aspectRatio: '9:16 vertical portrait format', mood: 'playful, fun, cheerful, colorful', color: 'vibrant saturated colors, bold, vivid' },
                cyberpunk: { style: 'cyberpunk style', lighting: 'neon lights, colorful glow, cyberpunk', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'mysterious, moody, dark, atmospheric', color: 'neon colors, cyberpunk palette, electric' },
                fantasy: { style: 'fantasy art', lighting: 'dramatic lighting, strong contrast', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'dreamy, ethereal, soft focus, romantic', color: 'vibrant saturated colors, bold, vivid' },
                ghibli: { style: 'Studio Ghibli style', lighting: 'overcast lighting, soft diffused, no harsh shadows', composition: 'wide shot, full body, environment', aspectRatio: '16:9 horizontal landscape format', mood: 'serene, peaceful, calm, tranquil', color: 'pastel colors, soft muted tones, gentle' },
                '3d': { style: '3D render', lighting: 'professional studio lighting, three-point setup', composition: 'portrait composition, centered subject', aspectRatio: '1:1 square format', mood: 'minimalist, clean, simple, uncluttered', color: 'cool color palette, blue tones, teal, cyan' },
                oil: { style: 'oil painting', lighting: 'natural lighting, soft daylight', composition: 'portrait composition, centered subject', aspectRatio: '4:3 landscape format', mood: 'nostalgic, vintage, retro, film grain', color: 'warm color palette, golden tones, amber, orange' },
                watercolor: { style: 'watercolor', lighting: 'overcast lighting, soft diffused, no harsh shadows', composition: 'portrait composition, centered subject', aspectRatio: '4:3 landscape format', mood: 'dreamy, ethereal, soft focus, romantic', color: 'pastel colors, soft muted tones, gentle' },

                // ==================== ANIMALS ====================
                animal: { style: 'wildlife photography, National Geographic style, sharp focus, natural habitat, authentic behavior', lighting: 'natural lighting, soft daylight', composition: 'rule of thirds, off-center subject', aspectRatio: '16:9 horizontal landscape format', mood: 'authentic, candid, genuine emotion, real moment', color: 'earth tones, natural colors, brown, green, beige' },
                wildlife: { style: 'wildlife photography, National Geographic style, sharp focus, natural habitat, authentic behavior', lighting: 'golden hour lighting, warm sun', composition: 'rule of thirds, off-center subject', aspectRatio: '16:9 horizontal landscape format', mood: 'bold, vibrant, energetic, dynamic', color: 'earth tones, natural colors, brown, green, beige' },
                pet: { style: 'pet photography, cute, adorable, studio or outdoor, sharp focus, playful', lighting: 'natural lighting, soft daylight', composition: 'close-up portrait, face detail', aspectRatio: '1:1 square format', mood: 'playful, fun, cheerful, colorful', color: 'warm color palette, golden tones, amber, orange' },
                cat: { style: 'pet photography, cute, adorable, studio or outdoor, sharp focus, playful', lighting: 'soft window light, indirect sunlight', composition: 'close-up portrait, face detail', aspectRatio: '1:1 square format', mood: 'serene, peaceful, calm, tranquil', color: 'warm color palette, golden tones, amber, orange' },
                dog: { style: 'pet photography, cute, adorable, studio or outdoor, sharp focus, playful', lighting: 'natural lighting, soft daylight', composition: 'medium shot, waist up', aspectRatio: '1:1 square format', mood: 'playful, fun, cheerful, colorful', color: 'warm color palette, golden tones, amber, orange' },
            };


            // ========== SUB-TABS NAVIGATION ==========
            function switchCreateSubTab(tabName) {
                // Update button states
                document.querySelectorAll('.sub-tab-btn').forEach(btn => {
                    btn.classList.remove('active');
                    if (btn.textContent.toLowerCase().includes(tabName.toLowerCase())) {
                        btn.classList.add('active');
                    }
                });

                // Update content visibility
                document.getElementById('subTabBasic').classList.remove('active');
                document.getElementById('subTabAdvanced').classList.remove('active');
                document.getElementById('subTabTemplates').classList.remove('active');

                if (tabName === 'basic') {
                    document.getElementById('subTabBasic').classList.add('active');
                } else if (tabName === 'advanced') {
                    document.getElementById('subTabAdvanced').classList.add('active');
                } else if (tabName === 'templates') {
                    const templatesTab = document.getElementById('subTabTemplates');
                    templatesTab.classList.add('active');
                    if (!document.getElementById('templatesFormulaGrid')) {
                        const formulaSrc = document.getElementById('formulaCards');
                        if (formulaSrc) {
                            const grid = document.createElement('div');
                            grid.id = 'templatesFormulaGrid';
                            grid.className = 'formula-cards';
                            grid.style.display = 'block';
                            grid.innerHTML = formulaSrc.innerHTML;
                            templatesTab.appendChild(grid);
                        }
                    }
                }
            }


            // ========== AI ICON BUTTONS ==========
            function toggleAiIcon(btn) {
                btn.classList.toggle('selected');
                updateCreateCount();
            }

            function getSelectedAiModels() {
                const selectedBtns = document.querySelectorAll('#create-tab .ai-icon-btn.selected');
                return Array.from(selectedBtns).map(btn => btn.dataset.ai);
            }

            function updateCreateCount() {
                const count = document.querySelectorAll('#create-tab .ai-icon-btn.selected').length;
                const countEl = document.getElementById('createCount');
                if (countEl) countEl.textContent = count;
            }
            updateCreateCount();


            async function aiAssistFill() {
                const subject = document.getElementById('pbSubject').value.trim().toLowerCase();
                const btn = document.querySelector('.ai-assist-btn');

                if (!subject) {
                    toast('⚠️ Vui lòng nhập chủ thể trước!');
                    return;
                }

                btn.disabled = true;
                btn.textContent = '⏳...';

                // Variation arrays for attractive combinations
                const LIGHTING_VARIATIONS = [
                    'golden hour lighting, warm sun',
                    'natural lighting, soft daylight',
                    'soft window light, indirect sunlight',
                    'cinematic lighting, movie quality, depth',
                    'dramatic lighting, strong contrast',
                    'professional studio lighting, three-point setup',
                    'ring light, beauty lighting, even illumination',
                    'blue hour lighting, twilight, cool tones'
                ];

                const MOOD_VARIATIONS = [
                    'professional, corporate, clean, business-appropriate',
                    'authentic, candid, genuine emotion, real moment',
                    'dreamy, ethereal, soft focus, romantic',
                    'bold, vibrant, energetic, dynamic',
                    'serene, peaceful, calm, tranquil',
                    'playful, fun, cheerful, colorful',
                    'luxury, premium, elegant, high-end',
                    'mysterious, moody, dark, atmospheric'
                ];

                const COLOR_VARIATIONS = [
                    'warm color palette, golden tones, amber, orange',
                    'cool color palette, blue tones, teal, cyan',
                    'pastel colors, soft muted tones, gentle',
                    'vibrant saturated colors, bold, vivid',
                    'muted desaturated colors, film look, cinematic',
                    'earth tones, natural colors, brown, green, beige',
                    'complementary colors, color contrast, dynamic',
                    'monochromatic, single color scheme, variations'
                ];

                const COMPOSITION_VARIATIONS = [
                    'portrait composition, centered subject',
                    'rule of thirds, off-center subject',
                    'close-up portrait, face detail',
                    'medium shot, waist up',
                    'wide shot, full body, environment',
                    'overhead flat lay, product arrangement',
                    'low angle shot, heroic perspective',
                    'isometric view, 3D-like angle, vector style'
                ];

                // Random picker
                const randomPick = (arr) => arr[Math.floor(Math.random() * arr.length)];

                // First try smart presets
                let preset = null;
                for (const [keyword, settings] of Object.entries(SMART_PRESETS)) {
                    if (subject.includes(keyword)) {
                        preset = { ...settings }; // Clone to avoid modifying original
                        break;
                    }
                }

                // Check if Gemini API key is saved
                const geminiApiKey = localStorage.getItem('geminiApiKey');
                const intent = document.getElementById('pbIntent').value.trim();

                if (intent && !geminiApiKey) {
                    toast('⚠️ Để AI phân tích "Ý tưởng", bạn cần nhập API Key (⚙️)!');
                }

                if (geminiApiKey) {
                    // Try Gemini API
                    try {
                        const suggestion = await callGeminiForSuggestion(subject, intent, geminiApiKey);
                        if (suggestion) {
                            applyAISuggestion(suggestion);
                            btn.disabled = false;
                            btn.textContent = '🔄 Khác';
                            btn.title = 'Thử kết hợp khác';
                            return;
                        }
                    } catch (e) {
                        console.error('Gemini API error:', e);
                        toast('⚠️ Lỗi AI (' + e.message + '). Dùng gợi ý có sẵn.', 'error');
                    }
                }

                // Fallback to smart presets with variations
                if (preset) {
                    // Check if this is a re-click (button already shows 🔄)
                    const isVariation = btn.title && btn.title.includes('kết hợp');

                    if (isVariation) {
                        // Apply random variations for attractive combinations
                        preset.lighting = randomPick(LIGHTING_VARIATIONS);
                        preset.mood = randomPick(MOOD_VARIATIONS);
                        preset.color = randomPick(COLOR_VARIATIONS);
                        // Sometimes vary composition too (50% chance)
                        if (Math.random() > 0.5) {
                            preset.composition = randomPick(COMPOSITION_VARIATIONS);
                        }
                    }

                    applyPreset(preset);
                    toast(isVariation ? '🎲 Đã tạo kết hợp mới!' : '💡 Đã áp dụng gợi ý thông minh!');
                } else {
                    // Default preset with random elements for attractive results
                    applyPreset({
                        style: 'digital art, high quality, detailed',
                        lighting: randomPick(LIGHTING_VARIATIONS),
                        composition: randomPick(COMPOSITION_VARIATIONS),
                        aspectRatio: '1:1 square format',
                        mood: randomPick(MOOD_VARIATIONS),
                        color: randomPick(COLOR_VARIATIONS)
                    });
                    toast('🎲 Đã tạo kết hợp ngẫu nhiên!');
                }

                btn.disabled = false;
                btn.textContent = '🔄 Khác';
                btn.title = 'Thử kết hợp khác';
            }

            function applyPreset(preset) {
                if (preset.style) setSelectByValue('pbStyle', preset.style);
                if (preset.lighting) setSelectByValue('pbLighting', preset.lighting);
                if (preset.composition) setSelectByValue('pbComposition', preset.composition);
                if (preset.aspectRatio) setSelectByValue('pbAspectRatio', preset.aspectRatio);
                if (preset.mood) setSelectByValue('pbMood', preset.mood);
                if (preset.color) setSelectByValue('pbColorPalette', preset.color);
                updateFinalPrompt();
            }

            function setSelectByValue(selectId, value) {
                const select = document.getElementById(selectId);
                if (!value) return;
                const cleanValue = value.toLowerCase().trim();

                // 1. Try exact match first
                for (let i = 0; i < select.options.length; i++) {
                    if (select.options[i].value.toLowerCase() === cleanValue) {
                        select.selectedIndex = i;
                        return;
                    }
                }

                // 2. Try fuzzy match (contains)
                let bestMatchIndex = -1;
                let maxOverlap = 0;

                for (let i = 0; i < select.options.length; i++) {
                    const optionVal = select.options[i].value.toLowerCase();
                    // Skip placeholder options
                    if (!optionVal || optionVal.includes('chọn')) continue;

                    if (optionVal.includes(cleanValue) || cleanValue.includes(optionVal)) {
                        // Simple length check for "best" overlap
                        const overlap = Math.min(optionVal.length, cleanValue.length);
                        if (overlap > maxOverlap) {
                            maxOverlap = overlap;
                            bestMatchIndex = i;
                        }
                    }
                }

                if (bestMatchIndex !== -1) {
                    select.selectedIndex = bestMatchIndex;
                }
            }

            function applyAISuggestion(data) {
                // Support both new (Creative Director) and old formats
                const suggestion = data.technical_params || data;

                if (suggestion.details) document.getElementById('pbDetails').value = suggestion.details;
                if (suggestion.setting) document.getElementById('pbSetting').value = suggestion.setting;
                if (suggestion.style) setSelectByValue('pbStyle', suggestion.style);
                if (suggestion.lighting) setSelectByValue('pbLighting', suggestion.lighting);
                if (suggestion.composition) setSelectByValue('pbComposition', suggestion.composition);
                if (suggestion.aspectRatio) setSelectByValue('pbAspectRatio', suggestion.aspectRatio);
                if (suggestion.mood) setSelectByValue('pbMood', suggestion.mood);
                if (suggestion.color) setSelectByValue('pbColorPalette', suggestion.color);

                updateFinalPrompt();

                // Handle Creative Director Features (Analysis & Template)
                if (data.analysis && data.template) {
                    // Copy template to clipboard
                    navigator.clipboard.writeText(data.template).then(() => {
                        toast('📋 Đã copy Template mẫu vào Clipboard!');
                    });

                    // Show Analysis Modal/Alert (Simple formatted string for now)
                    const analysisMsg = `🧠 AI STYLE ANALYSIS:\n\n` +
                        `🎨 Style: ${data.style_name}\n` +
                        `🔎 Phân tích: ${data.analysis}\n\n` +
                        `👉 Template đã được copy! Bạn có thể paste và thay đổi {{subject}} ngay.`;


                    // SAVE AS PRESET (Auto-save)
                    saveStylePreset(data);

                    alert(analysisMsg);
                } else {
                    toast(`✨ AI đã gợi ý bố cục hình ảnh thu hút!`);
                }
            }

            // --- Style Preset Management ---
            let stylePresets = JSON.parse(localStorage.getItem('stylePresets') || '[]');

            function saveStylePreset(data) {
                if (!data.style_name) return; // Only save Creative Director results

                const newPreset = {
                    id: Date.now().toString(),
                    name: data.style_name,
                    analysis: data.analysis,
                    template: data.template,
                    technical_params: data.technical_params,
                    timestamp: new Date().toISOString()
                };

                // Check duplicates (by name)
                const exists = stylePresets.find(p => p.name === newPreset.name);
                if (!exists) {
                    stylePresets.unshift(newPreset);
                    localStorage.setItem('stylePresets', JSON.stringify(stylePresets));
                    autoSyncToDrive();
                    renderStylePresets();
                    toast('💾 Đã lưu Style Preset mới!');
                }
            }

            function renderStylePresets() {
                const container = document.getElementById('stylePresetsList');
                if (!container) return;

                if (stylePresets.length === 0) {
                    container.innerHTML = '<div class="empty-state" style="padding:20px; text-align:center; color:#888;">Chưa có style nào được lưu. Hãy dùng tính năng <b>Copy Style</b> để thêm mới!</div>';
                    return;
                }

                container.innerHTML = stylePresets.map(p => `
                    <div class="preset-item" style="background:var(--mac-bg); border:1px solid var(--mac-border); border-radius:8px; padding:12px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:start;">
                        <div style="flex:1;">
                            <div style="font-weight:600; color:var(--mac-text); font-size:14px; margin-bottom:4px;">${escapeHtml(p.name)}</div>
                            <div style="font-size:12px; color:var(--mac-text-secondary); line-height:1.4; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${escapeHtml(p.analysis || '')}</div>
                        </div>
                        <div style="display:flex; gap:6px; margin-left:10px;">
                            <button onclick="applyStylePreset('${p.id}')" title="Apply" style="border:none; background:#e3f2fd; color:#1976d2; padding:6px; border-radius:4px; cursor:pointer;">⚡</button>
                            <button onclick="copyPresetTemplate('${p.id}')" title="Copy Template" style="border:none; background:#f5f5f5; color:#555; padding:6px; border-radius:4px; cursor:pointer;">📋</button>
                            <button onclick="deleteStylePreset('${p.id}')" title="Delete" style="border:none; background:#ffebee; color:#d32f2f; padding:6px; border-radius:4px; cursor:pointer;">✕</button>
                        </div>
                    </div>
                `).join('');
            }

            function deleteStylePreset(id) {
                if (!confirm('Xóa style preset này?')) return;
                stylePresets = stylePresets.filter(p => p.id !== id);
                localStorage.setItem('stylePresets', JSON.stringify(stylePresets));
                autoSyncToDrive();
                renderStylePresets();
                toast('🗑️ Đã xóa preset');
            }

            function applyStylePreset(id) {
                const p = stylePresets.find(item => item.id === id);
                if (p && p.technical_params) {
                    applyAISuggestion(p); // Re-use existing apply logic
                    // Also copy template if exists
                    if (p.template) {
                        navigator.clipboard.writeText(p.template);
                        toast('⚡ Đã áp dụng Style & Copy Template!');
                    } else {
                        toast('⚡ Đã áp dụng Style!');
                    }
                }
            }

            function copyPresetTemplate(id) {
                const p = stylePresets.find(item => item.id === id);
                if (p && p.template) {
                    navigator.clipboard.writeText(p.template);
                    toast('📋 Đã copy template!');
                }
            }

            async function callGeminiForSuggestion(subject, intent, apiKey) {
                // Validate API key first
                if (!apiKey || apiKey.length < 20) {
                    throw new Error('API Key không hợp lệ (quá ngắn). Vui lòng kiểm tra lại.');
                }

                let contextPrompt = "";
                if (intent) {
                    contextPrompt = `\nMỤC ĐÍCH & Ý TƯỞNG CỦA NGƯỜI DÙNG: "${intent}"\nBạn hãy đóng vai trò là một Creative Director/Art Director chuyên nghiệp. Hãy phân tích kỹ mục đích này để đưa ra định hướng nghệ thuật tối ưu nhất (ví dụ: thumbnail phải nổi bật, banner phải hài hòa, ảnh minh họa phải rõ ràng...).`;
                }

                const prompt = `Bạn là một đạo diễn hình ảnh chuyên nghiệp. Hãy phân tích chủ thể và tư duy theo MOOD để tạo ra 1 bức ảnh chất lượng.${contextPrompt}

CHỦ THỂ: "${subject}"

BƯỚC 1 - PHÂN TÍCH: Chủ thể này gợi lên cảm xúc gì? Câu chuyện nào phù hợp? Mood nào sẽ làm nổi bật được chủ thể?

BƯỚC 2 - TƯ DUY MOOD: Chọn 1 mood phù hợp nhất với chủ thể (ví dụ: cinematic, dreamy, dark moody, vintage, epic, intimate, mysterious, joyful...)

BƯỚC 3 - GỢI Ý HOÀN CHỈNH: Dựa trên mood đã chọn, đưa ra các gợi ý ĐỒNG BỘ để tạo ra 1 bức ảnh chất lượng và có hồn.

Trả về JSON duy nhất, không giải thích:
{
  "mood": "mood đã chọn và lý do ngắn gọn (10-20 từ)",
  "details": "chi tiết cụ thể phù hợp với mood: quần áo, biểu cảm, texture, màu sắc (20-40 từ)",
  "setting": "bối cảnh và atmosphere đồng bộ với mood (15-30 từ)",
  "style": "chọn 1 từ: photorealistic 8K UHD DSLR Canon EOS R5 85mm f/1.4 shallow depth of field | digital art | oil painting | anime style | cyberpunk style | fantasy art | Studio Ghibli style | watercolor",
  "lighting": "chọn 1 từ: natural lighting | golden hour lighting | dramatic lighting | soft diffused lighting | neon lights | cinematic lighting | studio lighting | backlit rim lighting",
  "composition": "chọn 1 từ: close-up portrait | wide shot | portrait centered | bird's eye view | low angle shot | rule of thirds | macro shot",
  "aspectRatio": "chọn 1 từ: 1:1 square format | 9:16 vertical portrait format | 16:9 horizontal landscape format | 3:4 portrait format"
}`;

                const data = await callGeminiGenerateContent(apiKey, {
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.9 }
                }, { timeoutMs: 30000 });

                const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
                // Robust JSON extraction
                let jsonStr = text;
                const jsonMatch = text.match(/\{[\s\S]*\}/);
                if (jsonMatch) jsonStr = jsonMatch[0];

                try {
                    return JSON.parse(jsonStr);
                } catch (e) {
                    console.error("JSON Parse Error:", e, text);
                    throw new Error("AI trả về dữ liệu không hợp lệ");
                }
            }

            // --- Style Transfer Logic ---
            // --- Style Transfer Logic ---
            function showProcessing(msg) {
                const overlay = document.getElementById('styleProcessingOverlay');
                const text = document.getElementById('styleProcessingText');
                if (overlay && text) {
                    overlay.style.display = 'flex';
                    text.textContent = msg;
                }
            }

            function hideProcessing() {
                const overlay = document.getElementById('styleProcessingOverlay');
                if (overlay) overlay.style.display = 'none';
            }

            function openCopyStyleModal() {
                document.getElementById('copyStyleModal').style.display = 'flex';
            }

            function closeCopyStyleModal() {
                document.getElementById('copyStyleModal').style.display = 'none';
                hideProcessing();
            }

            function switchStyleTab(type) {
                document.querySelectorAll('.style-tab-btn').forEach(btn => btn.classList.remove('active'));
                event.target.classList.add('active');

                if (type === 'image') {
                    document.getElementById('styleInputImage').style.display = 'block';
                    document.getElementById('styleInputText').style.display = 'none';
                } else {
                    document.getElementById('styleInputImage').style.display = 'none';
                    document.getElementById('styleInputText').style.display = 'block';
                }
            }

            function previewStyleImage(input) {
                if (input.files && input.files[0]) {
                    const file = input.files[0];
                    if (file.size > 5 * 1024 * 1024) {
                        alert('⚠️ Ảnh quá lớn (>5MB). Vui lòng chọn ảnh nhỏ hơn để AI xử lý nhanh hơn.');
                        input.value = ''; // Reset input
                        return;
                    }

                    const reader = new FileReader();
                    reader.onload = function (e) {
                        document.getElementById('styleImagePreview').src = e.target.result;
                        document.getElementById('styleImagePreview').style.display = 'block';
                        document.getElementById('uploadPlaceholder').style.display = 'none';
                    }
                    reader.readAsDataURL(file);
                }
            }

            async function analyzeAndApplyStyle() {
                const apiKey = localStorage.getItem('geminiApiKey');
                if (!apiKey) {
                    alert('⚠️ Vui lòng lưu API Key trong phần Cài đặt (icon ⚙️) trước khi sử dụng tính năng này.');
                    return;
                }

                const btn = document.getElementById('copyStyleAnalyzeBtn');
                const originalText = btn ? btn.innerHTML : '';
                if (btn) btn.disabled = true;

                try {
                    showProcessing('Đang khởi tạo...');

                    const isImageTab = document.getElementById('styleInputImage').style.display !== 'none';
                    let prompt = "";
                    let imagePart = null;

                    if (isImageTab) {
                        const fileInput = document.getElementById('styleImageInput');
                        if (!fileInput.files[0]) {
                            hideProcessing();
                            toast('⚠️ Vui lòng chọn ảnh!');
                            throw new Error("Chưa chọn ảnh");
                        }

                        showProcessing('Đang xử lý ảnh (Nén & Mã hóa)...');

                        // Convert file to base64
                        const base64 = await new Promise((resolve) => {
                            const reader = new FileReader();
                            reader.onloadend = () => resolve(reader.result.split(',')[1]);
                            reader.readAsDataURL(fileInput.files[0]);
                        });

                        imagePart = {
                            inlineData: {
                                data: base64,
                                mimeType: fileInput.files[0].type
                            }
                        };

                        prompt = `ACT AS A WORLD-CLASS AI ART DIRECTOR \u0026 PROMPT ENGINEER.
Your goal is to reverse-engineer the "Style DNA" of this visual concept so a user can recreate it with DIFFERENT subjects.

Analyze the input deeply. Think about:
1. **The "Vibe"**: Is it whimsical, dark, corporate, retro, cinematic?
2. **The Technique**: Is it 3D render, watercolor, vector, thick oil impasto?
3. **The Light**: How does light interact with the subject?
4. **The User's Goal**: They want to make *other* things look like this.

RETURN ONLY A VALID JSON OBJECT (No markdown, no intro):
{
  "style_name": "A short, catchy name for this style (e.g. 'Neon Cyberpunk 3D', 'Vintage Ghibli Watercolor')",
  "analysis": "A concise (2-3 sentences) explanation of what makes this style unique. Explain the key visual elements clearly to the user.",
  "template": "A high-quality, reusable prompt template. Use {{subject}} as a placeholder. Example: 'A cute {{subject}} in the style of 3D Pixar, soft volumetric lighting...'",
  "technical_params": {
      "style": "best matching keyword for Style dropdown (e.g. 3D Render, Anime, Oil Painting...)",
      "lighting": "best matching keyword for Lighting dropdown",
      "composition": "best matching keyword for Composition dropdown",
      "aspectRatio": "estimated aspect ratio (e.g. 16:9, 1:1)",
      "mood": "best matching keyword for Mood dropdown",
      "color": "best matching keyword for Color Palette dropdown",
      "details": "comma separated list of critical technical keywords (e.g. octane render, 8k, bokeh, thick brushstrokes)"
  }
}`;

                    } else {
                        const textInput = document.getElementById('stylePromptInput').value.trim();
                        if (!textInput) {
                            hideProcessing();
                            toast('⚠️ Vui lòng nhập prompt!');
                            throw new Error("Chưa nhập prompt");
                        }

                        showProcessing('Đang phân tích text...');

                        prompt = `ACT AS A WORLD-CLASS AI ART DIRECTOR \u0026 PROMPT ENGINEER.
Your goal is to reverse-engineer the "Style DNA" of this visual concept so a user can recreate it with DIFFERENT subjects.

Analyze the input deeply. Think about:
1. **The "Vibe"**: Is it whimsical, dark, corporate, retro, cinematic?
2. **The Technique**: Is it 3D render, watercolor, vector, thick oil impasto?
3. **The Light**: How does light interact with the subject?
4. **The User's Goal**: They want to make *other* things look like this.

RETURN ONLY A VALID JSON OBJECT (No markdown, no intro):
{
  "style_name": "A short, catchy name for this style (e.g. 'Neon Cyberpunk 3D', 'Vintage Ghibli Watercolor')",
  "analysis": "A concise (2-3 sentences) explanation of what makes this style unique. Explain the key visual elements clearly to the user.",
  "template": "A high-quality, reusable prompt template. Use {{subject}} as a placeholder. Example: 'A cute {{subject}} in the style of 3D Pixar, soft volumetric lighting...'",
  "technical_params": {
      "style": "best matching keyword for Style dropdown (e.g. 3D Render, Anime, Oil Painting...)",
      "lighting": "best matching keyword for Lighting dropdown",
      "composition": "best matching keyword for Composition dropdown",
      "aspectRatio": "estimated aspect ratio (e.g. 16:9, 1:1)",
      "mood": "best matching keyword for Mood dropdown",
      "color": "best matching keyword for Color Palette dropdown",
      "details": "comma separated list of critical technical keywords (e.g. octane render, 8k, bokeh, thick brushstrokes)"
  }
}`;
                    }

                    showProcessing('Đang gửi tới Gemini AI (Vision)...');

                    const parts = [{
                        text: prompt
                    }];
                    if (imagePart) parts.push(imagePart);

                    const data = await callGeminiGenerateContent(apiKey, {
                        contents: [{
                            parts: parts
                        }],
                        generationConfig: {
                            temperature: 0.4
                        }
                    }, { timeoutMs: 45000 });

                    showProcessing('AI đang phân tích style...');

                    let resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (!resultText) throw new Error("AI không trả về kết quả.");

                    // Clean markdown if present
                    resultText = resultText.replace(/```json/g, '').replace(/```/g, '').trim();

                    showProcessing('Đang áp dụng style...');
                    const jsonMatch = resultText.match(/\{[\s\S]*\}/);
                    const analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(resultText);

                    // Apply results
                    applyAISuggestion(analysis);

                    hideProcessing();
                    closeCopyStyleModal();
                    toast('✅ Đã Copy Style thành công!');
                    // Auto scroll to prompt builder
                    document.querySelector('.prompt-builder').scrollIntoView({
                        behavior: 'smooth'
                    });

                } catch (error) {
                    console.error("Analysis Error:", error);
                    hideProcessing();

                    if (error.message.includes("429") || error.message.includes("Resource exhausted")) {
                        alert('⏳ Server đang bận (429 Too Many Requests).\n\nAPI miễn phí có giới hạn số lần gọi trong 1 phút.\nVui lòng đợi khoảng 30-60 giây rồi thử lại!');
                    } else {
                        alert('❌ Lỗi xử lý: ' + error.message + '\n\n(Vui lòng kiểm tra lại API Key hoặc kết nối mạng)');
                    }
                } finally {
                    btn.innerHTML = originalText;
                    btn.disabled = false;
                }
            }


            // 8. Gemini API Key Management
            function saveGeminiApiKey(key) {
                if (key && key.trim()) {
                    localStorage.setItem('geminiApiKey', key.trim());
                    toast('✅ API key đã lưu!');
                } else {
                    localStorage.removeItem('geminiApiKey');
                    toast('🗑️ API key đã xóa!');
                }
                autoSyncToDrive();
            }

            function toggleApiKeyVisibility() {
                const input = document.getElementById('geminiApiKeyInput');
                const btn = document.querySelector('.toggle-key-btn');
                if (input.type === 'password') {
                    input.type = 'text';
                    btn.textContent = '🙈';
                } else {
                    input.type = 'password';
                    btn.textContent = '👁️';
                }
            }

            function toggleModalKeyVisibility() {
                const input = document.getElementById('modalApiKeyInput');
                const btn = input.parentElement.querySelector('.toggle-key-btn');
                if (input.type === 'password') {
                    input.type = 'text';
                    btn.textContent = '🙈';
                } else {
                    input.type = 'password';
                    btn.textContent = '👁️';
                }
            }

            // Load saved API key on page load
            (function loadSavedApiKey() {
                const savedKey = localStorage.getItem('geminiApiKey');
                if (savedKey) {
                    const input = document.getElementById('geminiApiKeyInput');
                    if (input) input.value = savedKey;
                }
            })();

            // 9. API Key Modal Management (Unified single source of truth)
            function clearCachedGeminiModel() {
                localStorage.removeItem('geminiWorkingModel');
                localStorage.removeItem('geminiWorkingKeyType');
                localStorage.removeItem('geminiWorkingModelAt');
                window._lastGeminiError = '';
            }

            function setApiKeyTestStatus(msg, color = 'var(--text-secondary)') {
                const statusEl = document.getElementById('apiKeyTestStatus');
                if (!statusEl) return;
                if (!msg) {
                    statusEl.style.display = 'none';
                    statusEl.textContent = '';
                    return;
                }
                statusEl.style.display = 'block';
                statusEl.style.color = color;
                statusEl.textContent = msg;
            }

            window.showApiKeyModal = function () {
                const modal = document.getElementById('apiKeyModal');
                const input = document.getElementById('modalApiKeyInput');
                const savedKey = localStorage.getItem('geminiApiKey');
                if (input) input.value = savedKey || '';
                setApiKeyTestStatus('');
                if (modal) {
                    modal.classList.add('active');
                    modal.style.display = 'flex';
                }
            };

            window.hideApiKeyModal = function () {
                const modal = document.getElementById('apiKeyModal');
                if (modal) {
                    modal.classList.remove('active');
                    modal.style.display = 'none';
                }
            };
            window.closeApiKeyModal = window.hideApiKeyModal;

            window.saveApiKeyFromModal = function () {
                const input = document.getElementById('modalApiKeyInput');
                const key = input ? input.value.trim() : '';
                if (key) {
                    localStorage.setItem('geminiApiKey', key);
                    clearCachedGeminiModel();
                    if (typeof autoSyncToDrive === 'function') autoSyncToDrive();
                    window.updateApiStatusBadge(true);
                    window.hideApiKeyModal();
                    toast('✅ API key đã lưu!');
                } else {
                    toast('⚠️ Vui lòng nhập API key!');
                }
            };

            window.testGeminiApiKey = async function () {
                const input = document.getElementById('modalApiKeyInput');
                const key = input ? input.value.trim() : '';
                if (!key) {
                    setApiKeyTestStatus('⚠️ Vui lòng dán API Key trước khi kiểm tra.', '#e53935');
                    return;
                }
                setApiKeyTestStatus('⏳ Đang kiểm tra kết nối Gemini API...', 'var(--primary)');
                try {
                    clearCachedGeminiModel();
                    const res = await window.callGeminiGenerateContent(key, {
                        contents: [{ role: 'user', parts: [{ text: 'Reply with OK' }] }],
                        generationConfig: { maxOutputTokens: 16 }
                    }, { timeoutMs: 15000, returnMeta: true });
                    const providerLabel = res?._meta?.provider === 'vertex' ? 'Vertex AI Express' : 'Google AI Studio';
                    const modelLabel = res?._meta?.model || 'gemini';
                    localStorage.setItem('geminiApiKey', key);
                    window.updateApiStatusBadge(true);
                    if (typeof autoSyncToDrive === 'function') autoSyncToDrive();
                    setApiKeyTestStatus(`✅ Kết nối thành công & đã lưu! (${providerLabel} • ${modelLabel})`, '#28a745');
                    toast(`✅ Key hợp lệ (${modelLabel})!`);
                } catch (err) {
                    setApiKeyTestStatus(`❌ Không kết nối được: ${err.message}`, '#e53935');
                }
            };

            window.saveGeminiApiKey = function (directKey) {
                if (typeof directKey === 'string') {
                    const clean = directKey.trim();
                    clearCachedGeminiModel();
                    if (clean) {
                        localStorage.setItem('geminiApiKey', clean);
                        window.updateApiStatusBadge(true);
                        toast('✅ API key đã lưu!');
                    } else {
                        localStorage.removeItem('geminiApiKey');
                        window.updateApiStatusBadge(false);
                        toast('🗑️ API key đã xóa!');
                    }
                    if (typeof autoSyncToDrive === 'function') autoSyncToDrive();
                    return;
                }
                const input = document.getElementById('modalApiKeyInput');
                if (!input) return;
                const key = input.value.trim();
                if (key) {
                    localStorage.setItem('geminiApiKey', key);
                    clearCachedGeminiModel();
                    window.updateApiStatusBadge(true);
                    window.hideApiKeyModal();
                    if (typeof autoSyncToDrive === 'function') autoSyncToDrive();
                    toast('✅ API Key saved!');
                } else {
                    window.removeApiKey();
                }
            };

            window.removeApiKey = function () {
                localStorage.removeItem('geminiApiKey');
                clearCachedGeminiModel();
                const input = document.getElementById('modalApiKeyInput');
                if (input) input.value = '';
                setApiKeyTestStatus('');
                window.updateApiStatusBadge(false);
                window.hideApiKeyModal();
                toast('🗑️ API key đã xóa!');
            };

            window.updateApiStatusBadge = function (connected) {
                const isConnected = typeof connected === 'boolean' ? connected : !!localStorage.getItem('geminiApiKey');
                const badge = document.getElementById('apiStatusBadge');
                if (!badge) return;
                if (isConnected) {
                    badge.className = 'api-status-badge connected';
                    badge.innerHTML = '<span class="status-icon">✅</span><span class="status-text">AI</span>';
                } else {
                    badge.className = 'api-status-badge disconnected';
                    badge.innerHTML = '<span class="status-icon">❌</span><span class="status-text">AI</span>';
                }
            };
            window.updateApiStatus = () => window.updateApiStatusBadge();

            // Check API key on load and show modal if not set
            (function initApiKeyCheck() {
                const savedKey = localStorage.getItem('geminiApiKey');
                if (savedKey) {
                    updateApiStatusBadge(true);
                } else {
                    // Show modal on first visit to Create tab
                    setTimeout(() => {
                        if (document.getElementById('create-tab').classList.contains('active')) {
                            showApiKeyModal();
                        }
                    }, 500);
                }
            })();

            // ========== PLATFORM CONTEXT MENU & HOMEPAGE EDITING ==========
            let selectedPlatformKey = null;
            const customHomepages = JSON.parse(localStorage.getItem('customHomepages') || '{}');

            // Right-click on platform to show context menu
            document.addEventListener('contextmenu', e => {
                const platform = e.target.closest('.platform');
                if (platform) {
                    e.preventDefault();
                    const checkbox = platform.querySelector('input[data-p]');
                    if (checkbox) {
                        selectedPlatformKey = checkbox.dataset.p;
                        const menu = document.getElementById('platformContextMenu');
                        menu.style.left = e.pageX + 'px';
                        menu.style.top = e.pageY + 'px';
                        menu.classList.add('show');
                    }
                }
            });

            // Hide context menu on click elsewhere
            document.addEventListener('click', e => {
                const menu = document.getElementById('platformContextMenu');
                if (!menu.contains(e.target)) {
                    menu.classList.remove('show');
                }
            });

            function editPlatformHomepage() {
                document.getElementById('platformContextMenu').classList.remove('show');
                if (!selectedPlatformKey) return;

                const currentUrl = customHomepages[selectedPlatformKey] || HOMEPAGE_URLS[selectedPlatformKey] || '';
                document.getElementById('editPlatformName').textContent = selectedPlatformKey;
                document.getElementById('editHomepageUrl').value = currentUrl;
                document.getElementById('editHomepageModal').classList.add('show');
            }

            function openPlatformHomepage() {
                document.getElementById('platformContextMenu').classList.remove('show');
                if (!selectedPlatformKey) return;

                const url = customHomepages[selectedPlatformKey] || HOMEPAGE_URLS[selectedPlatformKey];
                if (url) window.open(url, '_blank');
            }

            function resetPlatformHomepage() {
                document.getElementById('platformContextMenu').classList.remove('show');
                if (!selectedPlatformKey) return;

                delete customHomepages[selectedPlatformKey];
                localStorage.setItem('customHomepages', JSON.stringify(customHomepages));
                autoSyncToDrive();
                toast('🔄 Đã đặt lại mặc định cho ' + selectedPlatformKey);
            }

            function closeEditHomepageModal() {
                document.getElementById('editHomepageModal').classList.remove('show');
            }

            function saveHomepageUrl() {
                const url = document.getElementById('editHomepageUrl').value.trim();
                if (!url) {
                    toast('⚠️ Vui lòng nhập URL!');
                    return;
                }

                customHomepages[selectedPlatformKey] = url;
                localStorage.setItem('customHomepages', JSON.stringify(customHomepages));
                autoSyncToDrive();

                // Also update HOMEPAGE_URLS for current session
                HOMEPAGE_URLS[selectedPlatformKey] = url;

                closeEditHomepageModal();
                toast('✅ Đã lưu homepage cho ' + selectedPlatformKey);
            }

            // Load custom homepages on startup
            Object.keys(customHomepages).forEach(key => {
                HOMEPAGE_URLS[key] = customHomepages[key];
            });

            // ========== WIKIPEDIA PREVIEW ==========
            let currentWikiLang = 'vi';
            let currentWikiQuery = '';
            let availableWikiLangs = [];

            const WIKI_LANGUAGES = {
                vi: { name: 'Tiếng Việt', flag: '🇻🇳' },
                en: { name: 'English', flag: '🇬🇧' },
                zh: { name: '中文', flag: '🇨🇳' },
                ru: { name: 'Русский', flag: '🇷🇺' },
                ja: { name: '日本語', flag: '🇯🇵' },
                ko: { name: '한국어', flag: '🇰🇷' },
                fr: { name: 'Français', flag: '🇫🇷' },
                de: { name: 'Deutsch', flag: '🇩🇪' },
                es: { name: 'Español', flag: '🇪🇸' },
                pt: { name: 'Português', flag: '🇵🇹' },
                ar: { name: 'العربية', flag: '🇸🇦' },
                th: { name: 'ไทย', flag: '🇹🇭' },
                id: { name: 'Indonesia', flag: '🇮🇩' },
                it: { name: 'Italiano', flag: '🇮🇹' },
                pl: { name: 'Polski', flag: '🇵🇱' },
                nl: { name: 'Nederlands', flag: '🇳🇱' },
                uk: { name: 'Українська', flag: '🇺🇦' },
                fa: { name: 'فارسی', flag: '🇮🇷' },
                hi: { name: 'हिन्दी', flag: '🇮🇳' }
            };

            async function previewWikipedia(lang = 'vi') {
                const query = document.getElementById('wikiInput').value.trim();
                if (!query) {
                    toast('Nhập từ khóa để preview Wikipedia');
                    return;
                }

                currentWikiLang = lang;
                currentWikiQuery = query;

                const container = document.getElementById('wikiPreviewResult');
                const loading = document.getElementById('wikiLoading');
                const content = document.getElementById('wikiPreviewContent');

                container.style.display = 'block';
                loading.style.display = 'flex';
                content.innerHTML = '';

                try {
                    // First fetch content
                    const data = await fetchWikipediaContent(query, lang);

                    if (data) {
                        // Now fetch languages using the ACTUAL page title
                        const langs = await fetchAvailableLanguages(data.title, lang);
                        availableWikiLangs = langs || [];

                        loading.style.display = 'none';
                        const langInfo = WIKI_LANGUAGES[lang] || { name: lang, flag: '🌐' };
                        const langCount = availableWikiLangs.length;

                        content.innerHTML = `
                        <div class="wiki-article">
                            <div class="wiki-article-header">
                                <h2 class="wiki-article-title">${data.title}</h2>
                                <div class="wiki-header-actions">
                                    <div class="wiki-lang-selector">
                                        <button class="wiki-lang-btn" onclick="toggleWikiLangDropdown()">
                                            ${langInfo.flag} ${langCount > 0 ? langCount + ' ngôn ngữ' : 'Ngôn ngữ'} ▾
                                        </button>
                                        <div class="wiki-lang-dropdown" id="wikiLangDropdown">
                                            <div class="wiki-lang-search">
                                                <input type="text" placeholder="Tìm ngôn ngữ..." oninput="filterWikiLangs(this.value)">
                                            </div>
                                            <div class="wiki-lang-list" id="wikiLangList"></div>
                                        </div>
                                    </div>
                                    <a href="https://${lang}.wikipedia.org/wiki/${encodeURIComponent(data.title)}" target="_blank" class="wiki-open-link">🔗 Mở</a>
                                </div>
                            </div>
                            <div class="wiki-article-body">${data.html}</div>
                            <div class="wiki-article-footer">
                                <button class="wiki-btn" onclick="copyToClipboard(document.querySelector('.wiki-article-body').innerText.substring(0,2000))">📋 Copy</button>
                                <button class="wiki-btn" onclick="speakText(document.querySelector('.wiki-article-body').innerText.substring(0,1000))">🔊 Đọc</button>
                                <button class="wiki-btn primary" onclick="window.open('https://${lang}.wikipedia.org/wiki/${encodeURIComponent(data.title)}', '_blank')">📖 Xem đầy đủ</button>
                            </div>
                        </div>
                    `;

                        // Populate language list
                        renderWikiLangList();
                    } else {
                        loading.style.display = 'none';
                        content.innerHTML = `
                        <div class="wiki-no-results">
                            <div style="font-size:3rem;margin-bottom:1rem;">🔍</div>
                            <p>Không tìm thấy "<strong>${escapeHtml(query)}</strong>"</p>
                            <button class="wiki-btn primary" style="margin-top:1rem;" onclick="window.open('https://${lang}.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}', '_blank')">🔍 Tìm trên Wikipedia</button>
                        </div>
                    `;
                    }
                } catch (error) {
                    loading.style.display = 'none';
                    content.innerHTML = `<div class="wiki-no-results"><p>⚠️ Lỗi kết nối Wikipedia</p></div>`;
                }
            }

            function toggleWikiLangDropdown() {
                const dropdown = document.getElementById('wikiLangDropdown');
                if (dropdown) dropdown.classList.toggle('show');
            }

            function renderWikiLangList(filter = '') {
                const list = document.getElementById('wikiLangList');
                if (!list) return;

                let html = '';
                const filterLower = filter.toLowerCase();

                // Current language first
                const currentLangInfo = WIKI_LANGUAGES[currentWikiLang] || { name: currentWikiLang, flag: '🌐' };
                html += `<div class="wiki-lang-item active">${currentLangInfo.flag} ${currentLangInfo.name}</div>`;

                // Available languages
                availableWikiLangs.forEach(lang => {
                    if (lang.code === currentWikiLang) return;
                    const info = WIKI_LANGUAGES[lang.code] || { name: lang.name, flag: '🌐' };
                    const name = info.name || lang.name;
                    if (filterLower && !name.toLowerCase().includes(filterLower) && !lang.code.includes(filterLower)) return;
                    html += `<div class="wiki-lang-item" onclick="switchWikiLang('${lang.code}', '${lang.title.replace(/'/g, "\\'")}')">${info.flag} ${name}</div>`;
                });

                list.innerHTML = html;
            }

            function filterWikiLangs(filter) {
                renderWikiLangList(filter);
            }

            async function switchWikiLang(langCode, pageTitle) {
                document.getElementById('wikiLangDropdown').classList.remove('show');

                const loading = document.getElementById('wikiLoading');
                const content = document.getElementById('wikiPreviewContent');

                loading.style.display = 'flex';
                content.innerHTML = '';

                try {
                    const data = await fetchWikipediaContentByTitle(pageTitle, langCode);
                    loading.style.display = 'none';
                    currentWikiLang = langCode;

                    if (data) {
                        const langInfo = WIKI_LANGUAGES[langCode] || { name: langCode, flag: '🌐' };
                        const langCount = availableWikiLangs.length;

                        content.innerHTML = `
                        <div class="wiki-article">
                            <div class="wiki-article-header">
                                <h2 class="wiki-article-title">${data.title}</h2>
                                <div class="wiki-header-actions">
                                    <div class="wiki-lang-selector">
                                        <button class="wiki-lang-btn" onclick="toggleWikiLangDropdown()">
                                            ${langInfo.flag} ${langCount} ngôn ngữ ▾
                                        </button>
                                        <div class="wiki-lang-dropdown" id="wikiLangDropdown">
                                            <div class="wiki-lang-search">
                                                <input type="text" placeholder="Tìm ngôn ngữ..." oninput="filterWikiLangs(this.value)">
                                            </div>
                                            <div class="wiki-lang-list" id="wikiLangList"></div>
                                        </div>
                                    </div>
                                    <a href="https://${langCode}.wikipedia.org/wiki/${encodeURIComponent(data.title)}" target="_blank" class="wiki-open-link">🔗 Mở</a>
                                </div>
                            </div>
                            <div class="wiki-article-body">${data.html}</div>
                            <div class="wiki-article-footer">
                                <button class="wiki-btn" onclick="copyToClipboard(document.querySelector('.wiki-article-body').innerText.substring(0,2000))">📋 Copy</button>
                                <button class="wiki-btn" onclick="speakText(document.querySelector('.wiki-article-body').innerText.substring(0,1000))">🔊 Đọc</button>
                                <button class="wiki-btn primary" onclick="window.open('https://${langCode}.wikipedia.org/wiki/${encodeURIComponent(data.title)}', '_blank')">📖 Xem đầy đủ</button>
                            </div>
                        </div>
                    `;
                        renderWikiLangList();
                    }
                } catch (error) {
                    loading.style.display = 'none';
                    content.innerHTML = `<div class="wiki-no-results"><p>⚠️ Lỗi tải ngôn ngữ</p></div>`;
                }
            }

            async function fetchAvailableLanguages(query, lang) {
                try {
                    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(query)}&prop=langlinks&lllimit=500&format=json&origin=*`;
                    const response = await fetch(url);
                    const data = await response.json();
                    const pages = data.query?.pages;
                    if (pages) {
                        const pageId = Object.keys(pages)[0];
                        const langlinks = pages[pageId]?.langlinks || [];
                        return langlinks.map(l => ({ code: l.lang, name: l.langname || l.lang, title: l['*'] }));
                    }
                } catch (e) { }
                return [];
            }

            async function fetchWikipediaContent(query, lang = 'vi') {
                const parseUrl = `https://${lang}.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(query)}&format=json&origin=*&prop=text`;
                let response = await fetch(parseUrl);
                let data = await response.json();

                if (data.error) {
                    const searchUrl = `https://${lang}.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=1&format=json&origin=*`;
                    const searchResponse = await fetch(searchUrl);
                    const searchData = await searchResponse.json();
                    if (searchData[1] && searchData[1].length > 0) {
                        const retryUrl = `https://${lang}.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(searchData[1][0])}&format=json&origin=*&prop=text`;
                        response = await fetch(retryUrl);
                        data = await response.json();
                    } else { return null; }
                }
                if (!data.parse) return null;

                let html = data.parse.text['*'];
                html = html.replace(/<span class="mw-editsection">[\s\S]*?<\/span>/g, '');
                html = html.replace(/href="\/wiki\//g, `href="https://${lang}.wikipedia.org/wiki/`);
                html = html.replace(/src="\/\//g, 'src="https://');
                return { title: data.parse.title, html: html };
            }

            async function fetchWikipediaContentByTitle(title, lang) {
                const parseUrl = `https://${lang}.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(title)}&format=json&origin=*&prop=text`;
                const response = await fetch(parseUrl);
                const data = await response.json();
                if (!data.parse) return null;

                let html = data.parse.text['*'];
                html = html.replace(/<span class="mw-editsection">[\s\S]*?<\/span>/g, '');
                html = html.replace(/href="\/wiki\//g, `href="https://${lang}.wikipedia.org/wiki/`);
                html = html.replace(/src="\/\//g, 'src="https://');
                return { title: data.parse.title, html: html };
            }

            function escapeQuotes(str) { return str.replace(/'/g, "\\'").replace(/"/g, '\\"'); }
            function copyToClipboard(text) { navigator.clipboard.writeText(text).then(() => toast('📋 Đã copy!')); }
            function speakText(text) {
                if ('speechSynthesis' in window) {
                    speechSynthesis.cancel();
                    const u = new SpeechSynthesisUtterance(text);
                    u.lang = currentWikiLang === 'vi' ? 'vi-VN' : currentWikiLang;
                    u.rate = 0.9;
                    speechSynthesis.speak(u);
                    toast('🔊 Đang đọc...');
                }
            }

            // Close dropdown when clicking outside
            document.addEventListener('click', e => {
                const dropdown = document.getElementById('wikiLangDropdown');
                if (dropdown && !e.target.closest('.wiki-lang-selector')) {
                    dropdown.classList.remove('show');
                }
            });



            // Render on page load
            document.addEventListener('DOMContentLoaded', () => {

                renderPrompts();
            });

            // ========== PROMPT MANAGER ==========
            let prompts = JSON.parse(localStorage.getItem('promptLibrary') || '[]');
            let editingPromptIndex = -1;

            // Multi-select state
            let selectedPrompts = new Set();
            let lastClickedIndex = -1;
            let promptTrash = JSON.parse(localStorage.getItem('promptTrash') || '[]');
            let viewingTrash = false;

            // Update trash count display
            function updateTrashCount() {
                const countEl = document.getElementById('trashCount');
                if (countEl) countEl.textContent = promptTrash.length;
            }

            // Handle click with Ctrl/Shift support
            function handlePromptClick(index, event) {
                event.stopPropagation();

                if (event.ctrlKey || event.metaKey) {
                    // Ctrl+Click: Toggle selection
                    if (selectedPrompts.has(index)) {
                        selectedPrompts.delete(index);
                    } else {
                        selectedPrompts.add(index);
                    }
                } else if (event.shiftKey && lastClickedIndex >= 0) {
                    // Shift+Click: Range selection
                    const start = Math.min(lastClickedIndex, index);
                    const end = Math.max(lastClickedIndex, index);
                    for (let i = start; i <= end; i++) {
                        selectedPrompts.add(i);
                    }
                } else {
                    // Normal click: Clear and select one
                    selectedPrompts.clear();
                    selectedPrompts.add(index);
                }

                lastClickedIndex = index;
                updateSelectionUI();
            }

            // Update visual selection state
            function updateSelectionUI() {
                document.querySelectorAll('.prompt-item').forEach((item, i) => {
                    if (selectedPrompts.has(i)) {
                        item.classList.add('selected');
                    } else {
                        item.classList.remove('selected');
                    }
                });
            }

            // Clear selection when clicking outside
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.prompt-item') && !e.target.closest('.prompt-trash-zone')) {
                    selectedPrompts.clear();
                    updateSelectionUI();
                }
            });

            // Move selected prompts to trash
            function moveToTrash(indices) {
                const toTrash = [];
                const sortedIndices = [...indices].sort((a, b) => b - a); // Sort descending

                sortedIndices.forEach(i => {
                    if (prompts[i]) {
                        toTrash.push({ ...prompts[i], deletedAt: new Date().toISOString() });
                        prompts.splice(i, 1);
                    }
                });

                promptTrash = [...toTrash, ...promptTrash];
                localStorage.setItem('promptLibrary', JSON.stringify(prompts));
                localStorage.setItem('promptTrash', JSON.stringify(promptTrash));

                selectedPrompts.clear();
                lastClickedIndex = -1;
                updateTrashCount();
                renderPrompts();
                toast(`🗑️ Đã chuyển ${toTrash.length} prompt vào thùng rác`);
                autoSyncToDrive();
            }

            // Restore prompt from trash
            function restoreFromTrash(trashIndex) {
                const item = promptTrash[trashIndex];
                if (item) {
                    delete item.deletedAt;
                    prompts.unshift(item);
                    promptTrash.splice(trashIndex, 1);
                    localStorage.setItem('promptLibrary', JSON.stringify(prompts));
                    localStorage.setItem('promptTrash', JSON.stringify(promptTrash));
                    updateTrashCount();
                    renderPrompts();
                    toast('✅ Đã khôi phục prompt');
                    autoSyncToDrive();
                }
            }

            // Empty all trash permanently
            function emptyTrash() {
                if (promptTrash.length === 0) return;
                if (confirm(`Xóa vĩnh viễn ${promptTrash.length} prompt trong thùng rác?`)) {
                    promptTrash = [];
                    localStorage.setItem('promptTrash', JSON.stringify(promptTrash));
                    updateTrashCount();
                    if (viewingTrash) renderPrompts();
                    toast('🗑️ Đã dọn sạch thùng rác');
                }
            }

            // Toggle trash view
            function toggleTrashView() {
                viewingTrash = !viewingTrash;
                selectedPrompts.clear();
                lastClickedIndex = -1;
                renderPrompts();
            }

            // Setup drag-to-trash handlers
            function setupTrashDropZone() {
                const trashZone = document.getElementById('promptTrashZone');
                if (!trashZone) return;

                trashZone.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    trashZone.classList.add('drag-over');
                });

                trashZone.addEventListener('dragleave', () => {
                    trashZone.classList.remove('drag-over');
                });

                trashZone.addEventListener('drop', (e) => {
                    e.preventDefault();
                    trashZone.classList.remove('drag-over');

                    if (selectedPrompts.size > 0) {
                        moveToTrash(selectedPrompts);
                    }
                });
            }

            // Initialize trash on page load
            document.addEventListener('DOMContentLoaded', () => {
                updateTrashCount();
                setupTrashDropZone();
            });

            function renderPrompts() {
                const list = document.getElementById('promptList');
                const countEl = document.getElementById('promptCount');
                const searchVal = document.getElementById('promptSearch')?.value?.toLowerCase() || '';
                const categoryFilter = document.getElementById('promptCategoryFilter')?.value || '';
                const workflowFilter = document.getElementById('promptWorkflowFilter')?.value || '';
                const copyBtn = document.getElementById('btnCopyWorkflow');

                // Update workflow filter dropdown options
                updateWorkflowDropdown();

                // Show/hide Copy All Steps button
                copyBtn.style.display = workflowFilter ? 'inline-block' : 'none';

                // Trash Mode Logic
                let sourceData = viewingTrash ? promptTrash : prompts;
                if (viewingTrash) {
                    list.classList.add('trash-view');
                    document.getElementById('promptTrashZone').innerHTML =
                        `<button class="btn-restore-all" onclick="emptyTrash()" style="background:#ef4444;color:white;border:none;padding:5px 10px;border-radius:4px;">🗑️ Xóa sạch thùng rác</button> 
                         <button onclick="toggleTrashView()" style="margin-left:10px;">🔙 Quay lại</button>`;
                } else {
                    list.classList.remove('trash-view');
                    document.getElementById('promptTrashZone').innerHTML =
                        `🗑️ Thùng rác (<span class="trash-count" id="trashCount">${promptTrash.length}</span>)`;
                }

                let filtered = sourceData.filter(p => {
                    const matchSearch = !searchVal ||
                        p.name.toLowerCase().includes(searchVal) ||
                        p.content.toLowerCase().includes(searchVal) ||
                        (p.tags && p.tags.some(t => t.toLowerCase().includes(searchVal))) ||
                        (p.workflow && p.workflow && p.workflow.toLowerCase().includes(searchVal));
                    const matchCategory = !categoryFilter || p.category === categoryFilter;
                    const matchWorkflow = !workflowFilter || p.workflow === workflowFilter;
                    return matchSearch && matchCategory && matchWorkflow;
                });

                // Sort by step if filtering by workflow (only in normal view)
                if (workflowFilter && !viewingTrash) {
                    filtered.sort((a, b) => (a.step || 999) - (b.step || 999));
                }

                countEl.textContent = viewingTrash ? `🗑️ ${filtered.length} deleted prompts` : `${filtered.length} prompts`;

                if (filtered.length === 0) {
                    list.innerHTML = viewingTrash
                        ? '<div class="prompt-empty">Thùng rác rỗng 🗑️</div>'
                        : '<div class="prompt-empty">Chưa có prompt nào. Thêm prompt mới ở trên! 👆</div>';
                    return;
                }

                list.innerHTML = filtered.map((p, i) => {
                    const realIndex = prompts.indexOf(p);
                    const contentHtml = escapeHtml(p.content).replace(/\{\{(\w+)\}\}/g, '<span class="variable">{{$1}}</span>');
                    const tagsHtml = p.tags && p.tags.length ?
                        p.tags.map(t => `<span class="prompt-tag">#${t}</span>`).join('') : '';
                    const noteHtml = p.note ? `<div class="prompt-item-note">💡 ${escapeHtml(p.note)}</div>` : '';

                    // Format timestamp
                    const timestamp = p.createdAt ? formatTimestamp(p.createdAt) : '';

                    // Build meta line with timestamp and workflow only
                    let metaHtml = '<div class="prompt-item-meta">';
                    if (timestamp) {
                        metaHtml += `<span class="prompt-timestamp">📅 ${timestamp}</span>`;
                    }
                    if (p.workflow) {
                        metaHtml += `<span class="prompt-workflow-badge">🔄 ${escapeHtml(p.workflow)}</span>`;
                    }
                    metaHtml += '</div>';

                    return `
                    <div class="prompt-item" draggable="true" 
                         onclick="handlePromptClick(${realIndex}, event)"
                         ondragstart="handleDragStart(event, ${realIndex})" 
                         ondragover="handleDragOver(event)" 
                         ondrop="handleDrop(event, ${realIndex})"
                         data-index="${realIndex}">
                        <div class="prompt-item-header">
                            <span class="prompt-drag-handle">≡</span>
                            ${p.category ? `<span class="prompt-item-category">${p.category}</span>` : ''}
                        </div>
                        ${metaHtml}
                        <div class="prompt-item-content">${contentHtml}</div>
                        ${tagsHtml ? `<div class="prompt-item-tags">${tagsHtml}</div>` : ''}
                        ${noteHtml}
                        <div class="prompt-item-actions">
                            ${viewingTrash ?
                            `<button class="prompt-action-btn" onclick="restoreFromTrash(${realIndex})">♻️ Khôi phục</button>
                                 <button class="prompt-action-btn delete" onclick="deletePrompt(${realIndex})" style="color:#ef4444;">🗑️ Xóa vĩnh viễn</button>`
                            :
                            `<button class="prompt-action-btn copy" onclick="copyPrompt(${realIndex})">📋 Copy</button>
                                 <button class="prompt-action-btn" onclick="editPrompt(${realIndex})">✏️ Sửa</button>
                                 <button class="prompt-action-btn delete" onclick="deletePrompt(${realIndex})">🗑️ Xóa</button>`
                        }
                        </div>
                    </div>
                `;
                }).join('');

                // Setup drag event listeners
                setupDragListeners();
            }

            // Format timestamp helper
            function formatTimestamp(isoString) {
                try {
                    const date = new Date(isoString);
                    return date.toLocaleDateString('vi-VN') + ' ' + date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
                } catch (e) {
                    return '';
                }
            }

            // Update workflow dropdown for filter
            function updateWorkflowDropdown() {
                const dropdown = document.getElementById('promptWorkflowFilter');
                const currentValue = dropdown.value;
                const workflows = [...new Set(prompts.filter(p => p.workflow).map(p => p.workflow))].sort();

                dropdown.innerHTML = '<option value="">🔄 Tất cả Workflow</option>' +
                    workflows.map(w => `<option value="${escapeHtml(w)}">${escapeHtml(w)}</option>`).join('');

                dropdown.value = currentValue;
            }

            // Update workflow dropdown for form (adding prompts)
            function updateWorkflowFormDropdown() {
                const dropdown = document.getElementById('promptWorkflow');
                const currentValue = dropdown.value;
                const workflows = [...new Set(prompts.filter(p => p.workflow).map(p => p.workflow))].sort();

                dropdown.innerHTML = '<option value="">-- Không thuộc Workflow --</option>' +
                    workflows.map(w => `<option value="${escapeHtml(w)}">${escapeHtml(w)}</option>`).join('') +
                    '<option value="__new__">➕ Tạo Workflow mới...</option>';

                dropdown.value = currentValue;
            }

            // Handle workflow dropdown change
            function onWorkflowSelectChange() {
                const select = document.getElementById('promptWorkflow');
                const newInput = document.getElementById('promptWorkflowNew');
                if (select.value === '__new__') {
                    newInput.style.display = 'block';
                    newInput.focus();
                } else {
                    newInput.style.display = 'none';
                }
            }

            // Copy all prompts in workflow (in position order)
            function copyWorkflowSteps() {
                const workflowFilter = document.getElementById('promptWorkflowFilter')?.value;
                if (!workflowFilter) return;

                // Get prompts in their current position order (not by step number)
                const workflowPrompts = prompts.filter(p => p.workflow === workflowFilter);

                if (workflowPrompts.length === 0) {
                    toast('❌ Không tìm thấy prompt nào trong workflow này');
                    return;
                }

                const allContent = workflowPrompts.map((p, i) => {
                    return `[${i + 1}] ${p.name}\n${p.content}`;
                }).join('\n\n---\n\n');

                navigator.clipboard.writeText(allContent).then(() => {
                    toast(`📋 Đã copy ${workflowPrompts.length} prompts trong workflow "${workflowFilter}"`);
                });
            }

            function addPrompt() {
                const contentInput = document.getElementById('promptContent');
                const categoryInput = document.getElementById('promptCategory');
                const tagsInput = document.getElementById('promptTags');
                const noteInput = document.getElementById('promptNote');
                const workflowSelect = document.getElementById('promptWorkflow');
                const workflowNewInput = document.getElementById('promptWorkflowNew');

                const content = contentInput.value.trim();
                const category = categoryInput.value;
                const tags = tagsInput.value.split(',').map(t => t.trim()).filter(t => t);
                const note = noteInput.value.trim();

                // Handle workflow selection
                let workflow = null;
                if (workflowSelect.value === '__new__') {
                    workflow = workflowNewInput.value.trim() || null;
                } else if (workflowSelect.value) {
                    workflow = workflowSelect.value;
                }

                if (!content) {
                    toast('⚠️ Nhập nội dung prompt');
                    return;
                }

                // Auto-generate name from first 50 chars
                const autoName = content.substring(0, 50).replace(/\n/g, ' ') + (content.length > 50 ? '...' : '');

                const promptData = {
                    id: Date.now().toString(),
                    name: autoName,
                    content,
                    category,
                    tags,
                    note,
                    workflow,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };

                if (editingPromptIndex >= 0) {
                    promptData.id = prompts[editingPromptIndex].id;
                    promptData.createdAt = prompts[editingPromptIndex].createdAt;
                    prompts[editingPromptIndex] = promptData;
                    editingPromptIndex = -1;
                    document.getElementById('btnCancelPromptEdit').style.display = 'none';
                    document.querySelector('.btn-add-prompt').textContent = '➕ Lưu Prompt';
                    toast('✅ Đã cập nhật prompt');
                } else {
                    prompts.unshift(promptData);
                    toast('✅ Đã lưu prompt');
                }

                localStorage.setItem('promptLibrary', JSON.stringify(prompts));
                autoSyncToDrive();
                clearPromptForm();
                renderPrompts();
            }

            function clearPromptForm() {
                document.getElementById('promptContent').value = '';
                document.getElementById('promptCategory').value = '';
                document.getElementById('promptTags').value = '';
                document.getElementById('promptNote').value = '';
                document.getElementById('promptWorkflow').value = '';
                document.getElementById('promptWorkflowNew').value = '';
                document.getElementById('promptWorkflowNew').style.display = 'none';
            }

            function editPrompt(index) {
                const p = prompts[index];
                updateWorkflowFormDropdown(); // Populate dropdown first
                document.getElementById('promptContent').value = p.content;
                document.getElementById('promptCategory').value = p.category || '';
                document.getElementById('promptTags').value = p.tags ? p.tags.join(', ') : '';
                document.getElementById('promptNote').value = p.note || '';
                // Set workflow dropdown value
                const workflowSelect = document.getElementById('promptWorkflow');
                if (p.workflow && [...workflowSelect.options].some(o => o.value === p.workflow)) {
                    workflowSelect.value = p.workflow;
                } else {
                    workflowSelect.value = '';
                }
                document.getElementById('promptWorkflowNew').style.display = 'none';
                editingPromptIndex = index;
                document.getElementById('btnCancelPromptEdit').style.display = 'inline-block';
                document.querySelector('.btn-add-prompt').textContent = '💾 Lưu thay đổi';
                document.getElementById('promptContent').focus();
                document.getElementById('promptForm').scrollIntoView({ behavior: 'smooth' });
            }

            function cancelEditPrompt() {
                editingPromptIndex = -1;
                clearPromptForm();
                document.getElementById('btnCancelPromptEdit').style.display = 'none';
                document.querySelector('.btn-add-prompt').textContent = '➕ Lưu Prompt';
            }

            let draggedIndex = null;

            function handleDragStart(event, index) {
                draggedIndex = index;
                event.target.classList.add('dragging');
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', index);

                // If dragging a selected item, we might be dragging multiple
                if (selectedPrompts.has(index)) {
                    const count = selectedPrompts.size;
                    const ghost = document.createElement('div');
                    ghost.textContent = `Moving ${count} items...`;
                    ghost.style.background = '#667eea';
                    ghost.style.color = 'white';
                    ghost.style.padding = '5px 10px';
                    ghost.style.borderRadius = '4px';
                    ghost.style.position = 'absolute';
                    ghost.style.top = '-1000px';
                    document.body.appendChild(ghost);
                    event.dataTransfer.setDragImage(ghost, 0, 0);
                    setTimeout(() => document.body.removeChild(ghost), 0);
                }
            }

            function handleDragOver(event) {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
            }

            function handleDrop(event, dropIndex) {
                event.preventDefault();
                if (draggedIndex === null || draggedIndex === dropIndex) return;

                // Reorder prompts
                const [draggedItem] = prompts.splice(draggedIndex, 1);
                prompts.splice(dropIndex, 0, draggedItem);

                draggedIndex = null;
                localStorage.setItem('promptLibrary', JSON.stringify(prompts));
                renderPrompts();
                autoSyncToDrive();
            }

            function setupDragListeners() {
                document.querySelectorAll('.prompt-item').forEach(item => {
                    item.addEventListener('dragend', () => {
                        item.classList.remove('dragging');
                        draggedIndex = null;
                        document.querySelectorAll('.prompt-trash-zone').forEach(z => z.classList.remove('drag-over'));
                    });
                });
            }

            function deletePrompt(index) {
                if (viewingTrash) {
                    if (confirm('⚠️ Xóa vĩnh viễn prompt này? Hành động này không thể hoàn tác!')) {
                        promptTrash.splice(index, 1);
                        localStorage.setItem('promptTrash', JSON.stringify(promptTrash));
                        renderPrompts();
                        updateTrashCount();
                        toast('🗑️ Đã xóa vĩnh viễn prompt');
                    }
                } else {
                    if (confirm('Chuyển prompt "' + prompts[index].name + '" vào thùng rác?')) {
                        // Move single item to trash
                        const item = { ...prompts[index], deletedAt: new Date().toISOString() };
                        prompts.splice(index, 1);
                        promptTrash.unshift(item);

                        localStorage.setItem('promptLibrary', JSON.stringify(prompts));
                        localStorage.setItem('promptTrash', JSON.stringify(promptTrash));
                        renderPrompts();
                        updateTrashCount();
                        toast('🗑️ Đã chuyển vào thùng rác');
                        autoSyncToDrive();
                    }
                }
            }

            function copyPrompt(index) {
                const p = prompts[index];
                navigator.clipboard.writeText(p.content).then(() => {
                    toast('📋 Đã copy prompt!');
                });
            }

            function filterPrompts() {
                renderPrompts();
            }



            // Unified escapeHtml is defined in Script #4 above

        // macOS Sidebar Tab Switching - Removed duplicate


        // Initialize: show video tab by default - Removed duplicate


        // Close Copy Style Modal handled by closeCopyStyleModal() in Script #6 above

        // Also add click handler to close modal when clicking backdrop
        document.addEventListener('click', function (e) {
            if (e.target.id === 'copyStyleModal') {
                closeCopyStyleModal();
            }
        });

        // FORCE HIDE MODAL ON LOAD (Temporary fix as requested)
        window.addEventListener('load', function () {
            const modal = document.getElementById('copyStyleModal');
            if (modal) {
                modal.style.display = 'none';
            }
            // Timestamp is now set by updateClock() - DO NOT overwrite here
        });
