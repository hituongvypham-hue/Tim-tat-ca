        // ==========================================
        // DIRECTOR TAB LOGIC
        // ==========================================
        let directorShotData = [];
        let directorFileContents = [];

        // File handling for Director context
        function handleDirectorFiles(event) {
            const files = event.target.files;
            processDirectorFiles(files);
        }

        function processDirectorFiles(files) {
            if (directorFileContents.length + files.length > 3) {
                toast('⚠️ Tối đa 3 file!');
                return;
            }

            Array.from(files).forEach(file => {
                if (file.size > 100 * 1024) {  // 100KB limit
                    toast(`⚠️ File "${file.name}" quá lớn (>100KB)`);
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    directorFileContents.push({
                        name: file.name,
                        size: file.size,
                        content: e.target.result
                    });
                    renderDirectorFileList();
                };
                reader.readAsText(file);
            });
        }

        function renderDirectorFileList() {
            const listEl = document.getElementById('directorFileList');
            if (!listEl) return;

            if (directorFileContents.length === 0) {
                listEl.innerHTML = '';
                return;
            }

            listEl.innerHTML = directorFileContents.map((file, index) => `
                <div class="uploaded-file-item">
                    <div class="uploaded-file-info">
                        <span class="uploaded-file-icon">📄</span>
                        <span class="uploaded-file-name">${escapeHtml(file.name)}</span>
                        <span class="uploaded-file-size">(${(file.size / 1024).toFixed(1)}KB)</span>
                    </div>
                    <button class="uploaded-file-remove" onclick="removeDirectorFile(${index})" title="Xóa file">✕</button>
                </div>
            `).join('');
        }

        function removeDirectorFile(index) {
            directorFileContents.splice(index, 1);
            renderDirectorFileList();
            toast('Đã xóa file');
        }

        // Drag and drop support
        document.addEventListener('DOMContentLoaded', () => {
            const dropZone = document.getElementById('directorFileZone');
            if (dropZone) {
                dropZone.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    dropZone.classList.add('dragover');
                });
                dropZone.addEventListener('dragleave', () => {
                    dropZone.classList.remove('dragover');
                });
                dropZone.addEventListener('drop', (e) => {
                    e.preventDefault();
                    dropZone.classList.remove('dragover');
                    processDirectorFiles(e.dataTransfer.files);
                });
            }
            // Load recent items on startup
            renderRecentNotes();
            renderRecentFiles();
        });

        // ========== RECENT NOTES/FILES MANAGEMENT ==========
        // Uses localStorage + auto-synced via existing GDrive module
        const MAX_RECENT_NOTES = 10;
        const MAX_RECENT_FILES = 10;

        function getRecentNotes() {
            try {
                return JSON.parse(localStorage.getItem('directorRecentNotes') || '[]');
            } catch { return []; }
        }

        function saveRecentNote(text) {
            if (!text || text.trim().length < 5) return;
            let notes = getRecentNotes();
            // Avoid duplicates
            notes = notes.filter(n => n.text !== text);
            notes.unshift({ text: text.substring(0, 500), timestamp: Date.now() });
            notes = notes.slice(0, MAX_RECENT_NOTES);
            localStorage.setItem('directorRecentNotes', JSON.stringify(notes));
            renderRecentNotes();
        }

        function deleteRecentNote(index) {
            let notes = getRecentNotes();
            notes.splice(index, 1);
            localStorage.setItem('directorRecentNotes', JSON.stringify(notes));
            renderRecentNotes();
            toast('Đã xóa ghi chú');
        }

        function useRecentNote(index) {
            const notes = getRecentNotes();
            if (notes[index]) {
                const textarea = document.getElementById('directorContext');
                if (textarea) {
                    textarea.value = notes[index].text;
                    toast('Đã load ghi chú');
                }
            }
        }

        function renderRecentNotes() {
            const el = document.getElementById('recentNotesList');
            if (!el) return;
            const notes = getRecentNotes();
            if (notes.length === 0) {
                el.innerHTML = '<span class="recent-empty">Chưa có ghi chú nào</span>';
                return;
            }
            el.innerHTML = notes.map((n, i) => `
                <div class="recent-chip" onclick="useRecentNote(${i})" title="${escapeHtml(n.text)}">
                    <span class="recent-chip-icon">📝</span>
                    <span class="recent-chip-text">${escapeHtml(n.text.substring(0, 30))}${n.text.length > 30 ? '...' : ''}</span>
                    <button class="recent-chip-delete" onclick="event.stopPropagation(); deleteRecentNote(${i})" title="Xóa">×</button>
                </div>
            `).join('');
        }

        function getRecentFiles() {
            try {
                return JSON.parse(localStorage.getItem('directorRecentFiles') || '[]');
            } catch { return []; }
        }

        function saveRecentFile(name, content) {
            if (!name || !content) return;
            let files = getRecentFiles();
            files = files.filter(f => f.name !== name);
            files.unshift({ name, content: content.substring(0, 50000), timestamp: Date.now() });
            files = files.slice(0, MAX_RECENT_FILES);
            localStorage.setItem('directorRecentFiles', JSON.stringify(files));
            renderRecentFiles();
        }

        function deleteRecentFile(index) {
            let files = getRecentFiles();
            files.splice(index, 1);
            localStorage.setItem('directorRecentFiles', JSON.stringify(files));
            renderRecentFiles();
            toast('Đã xóa file');
        }

        function useRecentFile(index) {
            const files = getRecentFiles();
            if (files[index]) {
                const file = files[index];
                // Check if already in current list
                if (!directorFileContents.find(f => f.name === file.name)) {
                    if (directorFileContents.length >= 3) {
                        toast('⚠️ Tối đa 3 file!');
                        return;
                    }
                    directorFileContents.push({ name: file.name, size: file.content.length, content: file.content });
                    renderDirectorFileList();
                    toast('Đã thêm file: ' + file.name);
                } else {
                    toast('File này đã có trong danh sách');
                }
            }
        }

        function renderRecentFiles() {
            const el = document.getElementById('recentFilesList');
            if (!el) return;
            const files = getRecentFiles();
            if (files.length === 0) {
                el.innerHTML = '<span class="recent-empty">Chưa có file nào</span>';
                return;
            }
            el.innerHTML = files.map((f, i) => `
                <div class="recent-chip recent-chip-file" onclick="useRecentFile(${i})" title="${escapeHtml(f.name)}">
                    <span class="recent-chip-icon">📄</span>
                    <span class="recent-chip-text">${escapeHtml(f.name)}</span>
                    <button class="recent-chip-delete" onclick="event.stopPropagation(); deleteRecentFile(${i})" title="Xóa">×</button>
                </div>
            `).join('');
        }

        function toggleDirectorSettings() {
            const settings = document.getElementById('directorSettings');
            const arrow = document.getElementById('directorSettingsArrow');
            if (!settings) return;
            if (settings.style.display === 'none') {
                settings.style.display = 'block';
                if (arrow) arrow.textContent = '▲';
            } else {
                settings.style.display = 'none';
                if (arrow) arrow.textContent = '▼';
            }
        }

        function clearDirectorResults() {
            document.getElementById('directorScript').value = '';
            document.getElementById('directorResults').style.display = 'none';
            document.getElementById('directorShotList').innerHTML = '';
            directorShotData = [];
            toast('Đã xóa kết quả');
        }

        async function analyzeDirectorScript() {
            const script = document.getElementById('directorScript').value.trim();
            if (!script) {
                toast('⚠️ Vui lòng nhập kịch bản voice-over!');
                return;
            }

            const apiKey = localStorage.getItem('geminiApiKey');
            if (!apiKey) {
                toast('⚠️ Cần có Gemini API Key. Vào Settings để cài đặt.');
                return;
            }

            const style = document.getElementById('directorStyle').value;
            const showStock = document.getElementById('directorShowStock').checked;
            const showCamera = document.getElementById('directorShowCamera').checked;
            const showMood = document.getElementById('directorShowMood').checked;

            // Get user context and file contents
            const userContext = document.getElementById('directorContext')?.value.trim() || '';
            const fileContextParts = directorFileContents.map(f => `[File: ${f.name}]\n${f.content}`).join('\n\n');

            const loadingEl = document.getElementById('directorLoading');
            const resultsEl = document.getElementById('directorResults');
            const shotListEl = document.getElementById('directorShotList');

            loadingEl.style.display = 'block';
            resultsEl.style.display = 'none';

            // Build context section for prompt
            let contextSection = '';
            if (userContext || fileContextParts) {
                contextSection = `\n\nNGƯỜI DÙNG YÊU CẦU BỔ SUNG:\n`;
                if (userContext) {
                    contextSection += `"${userContext}"\n`;
                }
                if (fileContextParts) {
                    contextSection += `\nTÀI LIỆU THAM KHẢO:\n${fileContextParts}\n`;
                }
                contextSection += `\nHãy điều chỉnh shot breakdown theo các yêu cầu và tài liệu trên.\n`;
            }

            const directorPrompt = `Bạn là một đạo diễn hình ảnh chuyên nghiệp (Visual Director) cho video YouTube/phim tài liệu.

PHONG CÁCH: ${style === 'documentary' ? 'Phim tài liệu - chuyên nghiệp, nhiều B-roll' :
                    style === 'cinematic' ? 'Điện ảnh - góc máy đẹp, ánh sáng nghệ thuật' :
                        style === 'youtube' ? 'YouTube casual - năng động, nhiều cutaway' :
                            style === 'news' ? 'Tin tức - rõ ràng, thông tin' : 'Giáo dục - minh họa dễ hiểu'}
${contextSection}
NHIỆM VỤ: Phân tích kịch bản voice-over dưới đây và tạo SHOT BREAKDOWN chi tiết.

KỊCH BẢN:
"""
${script}
"""

OUTPUT FORMAT (JSON):
{
  "title": "Tiêu đề/Chủ đề chính của video",
  "totalShots": số lượng shots,
  "shots": [
    {
      "id": 1,
      "voiceover": "Đoạn voice-over tương ứng (trích nguyên văn)",
      "duration": "Thời lượng ước tính (vd: 3-5s)",
      "shotType": "Wide/Medium/Close-up/Extreme Close-up/Aerial",
      "shotTypeVi": "Toàn cảnh/Trung cảnh/Cận cảnh/Cực cận/Flycam",
      "cameraMove": "Static/Pan/Tilt/Dolly/Handheld/Drone",
      "angle": "Eye level/High angle/Low angle/Bird's eye/Dutch angle",
      "visual": "Mô tả chi tiết hình ảnh cần có",
      "stockKeywords": ["từ khóa 1 tiếng Anh", "từ khóa 2", "..."],
      "mood": "Tông màu/cảm xúc (warm/cold/dramatic/neutral)",
      "notes": "Ghi chú thêm cho editor"
    }
  ],
  "brollSuggestions": ["từ khóa B-roll tổng quát 1", "từ khóa 2", "..."],
  "colorGrade": "Đề xuất color grade tổng thể"
}

HƯỚNG DẪN:
1. Chia kịch bản thành các shots hợp lý (mỗi câu hoặc mỗi ý = 1 shot)
2. shotType phải đa dạng, KHÔNG chỉ dùng 1 loại
3. stockKeywords phải bằng TIẾNG ANH, cụ thể và có thể tìm được trên Pexels/Pixabay
4. Mỗi shot cần có visual description chi tiết
5. Trả về JSON thuần túy, không markdown

Trả về JSON:`;

            try {
                const useSearchGrounding = typeof isSearchGroundingEnabled === 'function'
                    ? isSearchGroundingEnabled()
                    : (localStorage.getItem('enableSearchGrounding') !== 'false');

                const data = await callGeminiGenerateContent(apiKey, {
                    contents: [{ parts: [{ text: directorPrompt }] }],
                    generationConfig: { temperature: 0.7, maxOutputTokens: 4096 }
                }, { timeoutMs: 45000, useSearchGrounding });
                const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

                if (!text) {
                    throw new Error('No response from AI');
                }

                // Parse JSON from response
                const jsonMatch = text.match(/\{[\s\S]*\}/);
                if (!jsonMatch) {
                    throw new Error('Invalid JSON response');
                }

                const result = JSON.parse(jsonMatch[0]);
                if (data._grounding) {
                    result._grounding = data._grounding;
                }
                directorShotData = result;

                // Render results
                renderDirectorResults(result, showStock, showCamera, showMood);

                loadingEl.style.display = 'none';
                resultsEl.style.display = 'block';
                toast('✅ Đã phân tích xong ' + result.totalShots + ' shots!');

                // Auto-save to recent items (localStorage + GDrive auto-sync)
                if (userContext) {
                    saveRecentNote(userContext);
                }
                directorFileContents.forEach(file => {
                    saveRecentFile(file.name, file.content);
                });

            } catch (error) {
                console.error('Director analysis error:', error);
                loadingEl.style.display = 'none';
                toast('❌ Lỗi phân tích: ' + error.message);
            }
        }

        function renderDirectorResults(result, showStock, showCamera, showMood) {
            const shotListEl = document.getElementById('directorShotList');

            // Helper: Get shot type badge class
            function getShotTypeClass(type) {
                const t = (type || '').toLowerCase();
                if (t.includes('wide') || t.includes('toàn')) return 'wide';
                if (t.includes('medium') || t.includes('trung')) return 'medium';
                if (t.includes('close') || t.includes('cận')) return 'closeup';
                if (t.includes('extreme') || t.includes('cực')) return 'extreme';
                if (t.includes('aerial') || t.includes('flycam') || t.includes('drone')) return 'aerial';
                return 'default';
            }

            // Calculate estimated duration
            const estimatedDuration = result.shots ? result.shots.reduce((acc, shot) => {
                const match = (shot.duration || '3-5s').match(/(\d+)/);
                return acc + (match ? parseInt(match[1]) : 4);
            }, 0) : 0;

            let html = '';

            // ===== SUMMARY DASHBOARD =====
            html += `
                <div class="director-summary">
                    <div class="director-summary-title">
                        🎬 ${escapeHtml(result.title || 'Shot Breakdown')}
                    </div>
                    <div class="director-summary-stats">
                        <div class="director-stat">
                            <span class="director-stat-icon">📊</span>
                            <strong>${result.totalShots || result.shots?.length || 0}</strong> shots
                        </div>
                        <div class="director-stat">
                            <span class="director-stat-icon">⏱️</span>
                            ~${Math.floor(estimatedDuration / 60)}:${String(estimatedDuration % 60).padStart(2, '0')} min
                        </div>
                        ${result.colorGrade ? `
                        <div class="director-stat">
                            <span class="director-stat-icon">🎨</span>
                            ${escapeHtml(result.colorGrade)}
                        </div>` : ''}
                    </div>
                </div>
            `;

            // ===== B-ROLL SECTION =====
            if (result.brollSuggestions && result.brollSuggestions.length > 0) {
                html += `
                    <div class="director-broll">
                        <div class="director-broll-title">
                            🎥 B-roll Keywords
                            <span style="font-weight: 400; opacity: 0.7; font-size: 0.8rem;">— click để copy</span>
                        </div>
                        <div class="director-broll-grid">
                            ${result.brollSuggestions.map(kw =>
                    `<span class="broll-chip" onclick="copyKeyword(this, '${escapeHtml(kw)}')" title="Click to copy">${escapeHtml(kw)}</span>`
                ).join('')}
                        </div>
                    </div>
                `;
            }

            // ===== GROUNDING SOURCES =====
            if (result._grounding && Array.isArray(result._grounding.sources) && result._grounding.sources.length > 0) {
                html += `
                    <div class="grounding-sources" style="margin-bottom: 12px;">
                        <div class="grounding-sources-title">🌐 Nguồn tham chiếu Google Search (${result._grounding.sources.length})</div>
                        <div class="grounding-source-list">
                            ${result._grounding.sources.slice(0, 8).map(src => `<a class="grounding-source-pill" href="${escapeHtml(src.uri)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(src.title)}">🔗 ${escapeHtml(src.domain || src.title || 'Source')}</a>`).join('')}
                        </div>
                    </div>
                `;
            }

            // ===== TABLE-STYLE SHOT BREAKDOWN =====
            html += '<div class="director-table-wrapper">';
            html += '<table class="director-table">';

            // Table Header
            html += `
                <thead>
                    <tr>
                        <th>Shot</th>
                        <th>Thời lượng</th>
                        <th>Loại</th>
                        <th>Voiceover</th>
                        <th>Hình ảnh (Visual)</th>
                        ${showCamera ? '<th>Camera</th>' : ''}
                        ${showStock ? '<th>Keywords</th>' : ''}
                        <th>Preview & AI</th>
                    </tr>
                </thead>
            `;

            // Table Body
            html += '<tbody>';
            result.shots.forEach((shot, index) => {
                const typeClass = getShotTypeClass(shot.shotType);

                html += `
                    <tr>
                        <td>
                            <div class="table-shot-num">#${shot.id}</div>
                            ${showMood && shot.mood ? `<div style="font-size: 0.7rem; color: #8b5cf6; margin-top: 4px;">${escapeHtml(shot.mood)}</div>` : ''}
                        </td>
                        <td class="table-duration">${escapeHtml(shot.duration || '3-5s')}</td>
                        <td><span class="table-type ${typeClass}">${escapeHtml(shot.shotTypeVi || shot.shotType)}</span></td>
                        <td class="table-voiceover">"${escapeHtml(shot.voiceover)}"</td>
                        <td class="table-visual">
                            📷 ${escapeHtml(shot.visual)}
                            ${shot.notes ? `<div style="margin-top: 6px; font-size: 0.75rem; color: #f59e0b;">💡 ${escapeHtml(shot.notes)}</div>` : ''}
                        </td>
                        ${showCamera ? `
                        <td class="table-camera">
                            <div>🎥 ${escapeHtml(shot.cameraMove || 'Static')}</div>
                            <div>📐 ${escapeHtml(shot.angle || 'Eye level')}</div>
                        </td>
                        ` : ''}
                        ${showStock && shot.stockKeywords && shot.stockKeywords.length > 0 ? `
                        <td>
                            <div class="table-keywords">
                                ${shot.stockKeywords.map(kw =>
                    `<span class="table-keyword" onclick="copyKeyword(this, '${escapeHtml(escapeJsString(kw))}')" title="Click to copy">${escapeHtml(kw)}</span>`
                ).join('')}
                            </div>
                        </td>
                        ` : (showStock ? '<td>-</td>' : '')}
                        <td class="table-shot-actions">
                            <div class="shot-action-btns">
                                <button type="button" class="studio-btn-sm" onclick="fetchShotStockPreview(${index})" title="Tìm preview stock từ Wikimedia Commons / Pexels / Pixabay">🎬 Xem Stock</button>
                                <button type="button" class="studio-btn-sm ai-btn" onclick="generateShotKeyframe(${index})" title="Tạo Keyframe concept bằng Nano Banana">🎨 Tạo Keyframe</button>
                            </div>
                            <div id="shotStockPreview-${index}" class="director-shot-preview"></div>
                            <div id="shotKeyframe-${index}" class="director-shot-keyframe"></div>
                        </td>
                    </tr>
                `;
            });
            html += '</tbody>';
            html += '</table>';
            html += '</div>';

            shotListEl.innerHTML = html;
        }



        function searchFromDirector(keyword) {
            // Switch to video tab and fill in the keyword
            if (typeof switchTab === 'function') {
                switchTab('video');
            }
            const videoInput = document.getElementById('videoInput');
            if (videoInput) {
                videoInput.value = keyword;
                videoInput.focus();
            }
            toast(`🔍 Tìm kiếm: ${keyword}`);
        }

        function copyDirectorResults() {
            if (!directorShotData || !directorShotData.shots) {
                toast('Không có dữ liệu để copy');
                return;
            }

            let text = `🎬 SHOT BREAKDOWN: ${directorShotData.title || 'Video'}\n`;
            text += `Tổng: ${directorShotData.totalShots} shots\n`;
            text += `Color Grade: ${directorShotData.colorGrade || 'N/A'}\n\n`;

            if (directorShotData.brollSuggestions) {
                text += `🎥 B-ROLL KEYWORDS: ${directorShotData.brollSuggestions.join(', ')}\n\n`;
            }

            text += '─'.repeat(50) + '\n\n';

            directorShotData.shots.forEach(shot => {
                text += `📍 SHOT ${shot.id} (${shot.duration || '3-5s'})\n`;
                text += `   Type: ${shot.shotTypeVi || shot.shotType}\n`;
                text += `   VO: "${shot.voiceover}"\n`;
                text += `   Visual: ${shot.visual}\n`;
                text += `   Camera: ${shot.cameraMove || 'Static'} | Angle: ${shot.angle || 'Eye level'}\n`;
                if (shot.stockKeywords) {
                    text += `   Stock: ${shot.stockKeywords.join(', ')}\n`;
                }
                if (shot.notes) {
                    text += `   Notes: ${shot.notes}\n`;
                }
                text += '\n';
            });

            navigator.clipboard.writeText(text).then(() => {
                toast('📋 Đã copy Shot Breakdown!');
            }).catch(() => {
                toast('Lỗi copy');
            });
        }

        function exportDirectorPDF() {
            copyDirectorResults();
            toast('💡 Đã copy - Bạn có thể paste vào Word/Google Docs để in');
        }

        function saveDirectorStockKeys() {
            const pexelsEl = document.getElementById('directorPexelsKey');
            const pixabayEl = document.getElementById('directorPixabayKey');
            const pexelsKey = (pexelsEl ? pexelsEl.value : '').trim();
            const pixabayKey = (pixabayEl ? pixabayEl.value : '').trim();
            if (pexelsKey) localStorage.setItem('pexelsApiKey', pexelsKey);
            else localStorage.removeItem('pexelsApiKey');
            if (pixabayKey) localStorage.setItem('pixabayApiKey', pixabayKey);
            else localStorage.removeItem('pixabayApiKey');
            if (typeof GDriveSync !== 'undefined' && typeof GDriveSync.autoSync === 'function') {
                GDriveSync.autoSync();
            }
            toast('💾 Đã lưu Stock API Keys!');
        }

        function loadDirectorSettingsUI() {
            const pexelsEl = document.getElementById('directorPexelsKey');
            const pixabayEl = document.getElementById('directorPixabayKey');
            if (pexelsEl) pexelsEl.value = localStorage.getItem('pexelsApiKey') || '';
            if (pixabayEl) pixabayEl.value = localStorage.getItem('pixabayApiKey') || '';
            const gEnabled = localStorage.getItem('enableSearchGrounding') !== 'false';
            const dG = document.getElementById('directorGroundingToggle');
            const vG = document.getElementById('videoGroundingToggle');
            if (dG) dG.checked = gEnabled;
            if (vG) vG.checked = gEnabled;
        }

        function _getShotSearchQuery(shot) {
            if (!shot) return 'cinematic b-roll';
            if (Array.isArray(shot.stockKeywords) && shot.stockKeywords.length > 0 && shot.stockKeywords[0]) {
                return String(shot.stockKeywords[0]).trim();
            }
            const fallback = String(shot.visual || shot.voiceover || 'cinematic').replace(/[^\w\s-]/g, ' ').trim();
            return fallback.split(/\s+/).slice(0, 5).join(' ') || 'cinematic';
        }

        async function fetchShotStockPreview(index) {
            const container = document.getElementById(`shotStockPreview-${index}`);
            const shot = directorShotData?.shots?.[index];
            if (!container || !shot) return;

            const query = _getShotSearchQuery(shot);
            container.innerHTML = `<div class="shot-preview-loading">⏳ Đang tìm stock cho "${escapeHtml(query)}"...</div>`;

            const pexelsKey = (localStorage.getItem('pexelsApiKey') || '').trim();
            const pixabayKey = (pixabayKeyStorage => (pixabayKeyStorage || '').trim())(localStorage.getItem('pixabayApiKey'));

            const tasks = [];

            if (pexelsKey) {
                tasks.push(
                    fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=3`, {
                        headers: { Authorization: pexelsKey }
                    })
                        .then(r => r.ok ? r.json() : null)
                        .then(json => (json?.videos || []).map(v => ({
                            source: 'Pexels',
                            thumb: v.image,
                            url: v.url,
                            title: v.user?.name ? `Pexels (${v.user.name})` : 'Pexels Video',
                            badge: v.duration ? `${v.duration}s` : 'HD'
                        })))
                        .catch(() => [])
                );
            }

            if (pixabayKey) {
                tasks.push(
                    fetch(`https://pixabay.com/api/videos/?key=${encodeURIComponent(pixabayKey)}&q=${encodeURIComponent(query)}&per_page=3`)
                        .then(r => r.ok ? r.json() : null)
                        .then(json => (json?.hits || []).map(h => ({
                            source: 'Pixabay',
                            thumb: h.videos?.tiny?.thumbnail || h.videos?.small?.thumbnail || '',
                            url: h.pageURL,
                            title: h.tags || 'Pixabay Video',
                            badge: h.duration ? `${h.duration}s` : 'HD'
                        })).filter(x => x.thumb))
                        .catch(() => [])
                );
            }

            // Wikimedia Commons (always free, zero API key, CORS-friendly with origin=*)
            tasks.push(
                fetch(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=4&prop=imageinfo&iiprop=url|mime|thumburl&iiurlwidth=320&format=json&origin=*`)
                    .then(r => r.ok ? r.json() : null)
                    .then(json => {
                        const pages = Object.values(json?.query?.pages || {});
                        return pages.map(p => {
                            const info = p.imageinfo?.[0];
                            if (!info || !info.thumburl) return null;
                            if (info.mime && info.mime.includes('svg')) return null;
                            return {
                                source: 'Wikimedia',
                                thumb: info.thumburl,
                                url: info.descriptionurl || info.url,
                                title: (p.title || '').replace(/^File:/, ''),
                                badge: info.mime?.startsWith('video') ? 'Video' : 'CC/Public'
                            };
                        }).filter(Boolean).slice(0, 3);
                    })
                    .catch(() => [])
            );

            const settled = await Promise.allSettled(tasks);
            const items = [];
            settled.forEach(res => {
                if (res.status === 'fulfilled' && Array.isArray(res.value)) {
                    items.push(...res.value);
                }
            });

            const encodedQ = encodeURIComponent(query);
            let html = '<div class="director-stock-strip">';
            if (items.length > 0) {
                html += '<div class="stock-thumb-grid">';
                items.slice(0, 4).forEach(item => {
                    html += `
                        <a class="stock-thumb-card" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(item.title)} (${escapeHtml(item.source)})">
                            <img src="${escapeHtml(item.thumb)}" alt="${escapeHtml(item.source)}" referrerpolicy="no-referrer" onerror="this.parentElement.style.display='none'">
                            <span class="stock-thumb-badge">${escapeHtml(item.source)} · ${escapeHtml(item.badge)}</span>
                        </a>
                    `;
                });
                html += '</div>';
            } else {
                html += `<div class="stock-empty-note">Chưa có preview trực tiếp${!pexelsKey ? ' (thêm Pexels API Key để xem video stock tại đây)' : ''}.</div>`;
            }

            html += `
                <div class="stock-quick-links">
                    <a href="https://www.pexels.com/search/videos/${encodedQ}/" target="_blank" rel="noopener noreferrer">Pexels ↗</a>
                    <a href="https://pixabay.com/videos/search/${encodedQ}/" target="_blank" rel="noopener noreferrer">Pixabay ↗</a>
                    <a href="https://commons.wikimedia.org/w/index.php?search=${encodedQ}&title=Special:MediaSearch&type=image" target="_blank" rel="noopener noreferrer">Wikimedia ↗</a>
                    <a href="https://www.youtube.com/results?search_query=${encodedQ}+4k+footage" target="_blank" rel="noopener noreferrer">YouTube ↗</a>
                </div>
            `;
            html += '</div>';
            container.innerHTML = html;
        }

        async function generateShotKeyframe(index) {
            const shot = directorShotData?.shots?.[index];
            const container = document.getElementById(`shotKeyframe-${index}`);
            if (!shot || !container) return;

            const apiKey = (localStorage.getItem('geminiApiKey') || '').trim();
            if (!apiKey) {
                toast('⚠️ Cần Gemini API Key để tạo Keyframe!', 'error');
                if (typeof showApiKeyModal === 'function') showApiKeyModal();
                return;
            }
            if (typeof window.callGeminiGenerateImage !== 'function') {
                toast('❌ Chưa tải được module tạo ảnh Gemini!', 'error');
                return;
            }

            const styleEl = document.getElementById('directorStyle');
            const style = styleEl ? styleEl.value : 'cinematic';
            const colorGrade = directorShotData?.colorGrade ? `, color palette: ${directorShotData.colorGrade}` : '';
            const visualPrompt = [
                `Storyboard keyframe still for a ${style} film`,
                `Shot type: ${shot.shotType || 'Medium shot'}`,
                shot.angle ? `Camera angle: ${shot.angle}` : '',
                shot.cameraMove ? `Motion feel: ${shot.cameraMove}` : '',
                shot.mood ? `Mood: ${shot.mood}` : '',
                `Scene description: ${shot.visual || shot.voiceover}`,
                `Photorealistic 16:9 widescreen film still, sharp focus, natural film lighting${colorGrade}, no text overlay, no watermark.`
            ].filter(Boolean).join('. ');

            container.innerHTML = '<div class="shot-preview-loading">🎨 Đang vẽ Keyframe bằng Nano Banana...</div>';

            try {
                const res = await window.callGeminiGenerateImage(apiKey, visualPrompt, { aspectRatio: '16:9' });
                const fname = `shot-${shot.id || index + 1}-keyframe.png`;
                const safeCaption = `Shot #${shot.id || index + 1}: ${shot.visual || ''}`;
                window._directorKeyframes = window._directorKeyframes || {};
                window._directorKeyframes[index] = { dataUrl: res.dataUrl, prompt: visualPrompt, caption: safeCaption, fname };

                container.innerHTML = `
                    <div class="shot-keyframe-card">
                        <img src="${res.dataUrl}" alt="Shot ${escapeHtml(String(shot.id || index + 1))} Keyframe" onclick="openDirectorKeyframeLightbox(${index})" title="Click để phóng to">
                        <div class="shot-keyframe-meta">
                            <span>✨ ${escapeHtml(res.model)}</span>
                            <a href="${res.dataUrl}" download="${escapeHtml(fname)}" class="studio-btn-sm">💾 PNG</a>
                        </div>
                    </div>
                `;
                toast(`✅ Đã tạo Keyframe Shot #${shot.id || index + 1}!`);
            } catch (err) {
                console.error('generateShotKeyframe error:', err);
                container.innerHTML = `<div class="stock-empty-note" style="color:#dc2626;">❌ ${escapeHtml(err.message || 'Không tạo được keyframe')}</div>`;
            }
        }

        function openDirectorKeyframeLightbox(index) {
            const item = window._directorKeyframes?.[index];
            if (item && typeof window.openStudioLightbox === 'function') {
                window.openStudioLightbox(item.dataUrl, item.caption, item.fname);
            }
        }

        function _parseShotSeconds(durationStr) {
            if (!durationStr) return 4;
            const rangeMatch = String(durationStr).match(/(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)/);
            if (rangeMatch) {
                return Math.max(1, Math.round((parseFloat(rangeMatch[1]) + parseFloat(rangeMatch[2])) / 2));
            }
            const singleMatch = String(durationStr).match(/(\d+(?:\.\d+)?)/);
            return singleMatch ? Math.max(1, Math.round(parseFloat(singleMatch[1]))) : 4;
        }

        function _formatTimecode(totalSeconds, fps = 24) {
            const totalFrames = Math.max(0, Math.round(totalSeconds * fps));
            const ff = totalFrames % fps;
            const secs = Math.floor(totalFrames / fps) % 60;
            const mins = Math.floor(totalFrames / (fps * 60)) % 60;
            const hrs = Math.floor(totalFrames / (fps * 3600));
            return [hrs, mins, secs, ff].map(n => String(n).padStart(2, '0')).join(':');
        }

        function _downloadTextFile(filename, content, mimeType) {
            const blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }

        function _csvCell(val) {
            const str = String(val == null ? '' : val).replace(/"/g, '""');
            return `"${str}"`;
        }

        function exportDirectorCSV() {
            if (!directorShotData || !Array.isArray(directorShotData.shots) || directorShotData.shots.length === 0) {
                toast('⚠️ Chưa có dữ liệu Shot Breakdown để xuất CSV');
                return;
            }
            const headers = ['Shot', 'Duration', 'Seconds', 'Type', 'Voiceover', 'Visual', 'Camera', 'Angle', 'Mood', 'StockKeywords', 'Notes'];
            const rows = [headers.map(_csvCell).join(',')];
            directorShotData.shots.forEach(s => {
                rows.push([
                    s.id,
                    s.duration || '3-5s',
                    _parseShotSeconds(s.duration),
                    s.shotTypeVi || s.shotType || '',
                    s.voiceover || '',
                    s.visual || '',
                    s.cameraMove || 'Static',
                    s.angle || 'Eye level',
                    s.mood || '',
                    Array.isArray(s.stockKeywords) ? s.stockKeywords.join('; ') : '',
                    s.notes || ''
                ].map(_csvCell).join(','));
            });
            _downloadTextFile('shot-breakdown.csv', '\uFEFF' + rows.join('\r\n'), 'text/csv;charset=utf-8');
            toast('📊 Đã xuất shot-breakdown.csv!');
        }

        function exportDirectorMarkdown() {
            if (!directorShotData || !Array.isArray(directorShotData.shots) || directorShotData.shots.length === 0) {
                toast('⚠️ Chưa có dữ liệu Shot Breakdown để xuất Markdown');
                return;
            }
            const lines = [];
            lines.push(`# ${directorShotData.title || 'Shot Breakdown'}`);
            lines.push('');
            lines.push(`- **Total Shots:** ${directorShotData.totalShots || directorShotData.shots.length}`);
            if (directorShotData.colorGrade) lines.push(`- **Color Grade:** ${directorShotData.colorGrade}`);
            if (Array.isArray(directorShotData.brollSuggestions) && directorShotData.brollSuggestions.length > 0) {
                lines.push(`- **B-roll Keywords:** ${directorShotData.brollSuggestions.join(', ')}`);
            }
            lines.push('');
            lines.push('| Shot | Duration | Type | Voiceover | Visual | Camera / Angle | Stock Keywords |');
            lines.push('| :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
            directorShotData.shots.forEach(s => {
                const escPipe = (t) => String(t || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
                const kw = Array.isArray(s.stockKeywords) ? s.stockKeywords.join(', ') : '';
                lines.push(`| #${s.id} | ${escPipe(s.duration || '3-5s')} | ${escPipe(s.shotTypeVi || s.shotType)} | ${escPipe(s.voiceover)} | ${escPipe(s.visual)} | ${escPipe((s.cameraMove || 'Static') + ' / ' + (s.angle || 'Eye level'))} | ${escPipe(kw)} |`);
            });
            _downloadTextFile('shot-breakdown.md', lines.join('\n'), 'text/markdown;charset=utf-8');
            toast('📝 Đã xuất shot-breakdown.md!');
        }

        function exportDirectorEDL() {
            if (!directorShotData || !Array.isArray(directorShotData.shots) || directorShotData.shots.length === 0) {
                toast('⚠️ Chưa có dữ liệu Shot Breakdown để xuất EDL');
                return;
            }
            const fps = 24;
            const title = (directorShotData.title || 'DIRECTOR_BREAKDOWN').toUpperCase().replace(/[^A-Z0-9 _-]/g, '').slice(0, 48) || 'DIRECTOR_BREAKDOWN';
            const lines = [`TITLE: ${title}`, 'FCM: NON-DROP FRAME', ''];
            let recCursor = 3600; // Start timeline at 01:00:00:00

            directorShotData.shots.forEach((s, i) => {
                const sec = _parseShotSeconds(s.duration);
                const eventNum = String(i + 1).padStart(3, '0');
                const srcIn = _formatTimecode(0, fps);
                const srcOut = _formatTimecode(sec, fps);
                const recIn = _formatTimecode(recCursor, fps);
                const recOut = _formatTimecode(recCursor + sec, fps);
                recCursor += sec;

                lines.push(`${eventNum}  AX       V     C        ${srcIn} ${srcOut} ${recIn} ${recOut}`);
                lines.push(`* FROM CLIP NAME: SHOT_${String(s.id || i + 1).padStart(2, '0')}_${(s.shotType || 'SCENE').replace(/[^A-Za-z0-9_-]/g, '_').toUpperCase()}`);
                lines.push(`* COMMENT: VO: ${(s.voiceover || '').replace(/\r?\n/g, ' ')}`);
                lines.push(`* VISUAL: ${(s.visual || '').replace(/\r?\n/g, ' ')} | CAM: ${s.cameraMove || 'Static'} (${s.angle || 'Eye level'})`);
                if (Array.isArray(s.stockKeywords) && s.stockKeywords.length > 0) {
                    lines.push(`* KEYWORDS: ${s.stockKeywords.join(', ')}`);
                }
                lines.push('');
            });

            _downloadTextFile('timeline.edl', lines.join('\r\n'), 'text/plain;charset=utf-8');
            toast('🎞️ Đã xuất timeline.edl (CMX 3600, 24fps)!');
        }

        function exportDirectorOTIO() {
            if (!directorShotData || !Array.isArray(directorShotData.shots) || directorShotData.shots.length === 0) {
                toast('⚠️ Chưa có dữ liệu Shot Breakdown để xuất OTIO');
                return;
            }
            const fps = 24;
            let recOffset = 0;
            const clips = directorShotData.shots.map((s, i) => {
                const sec = _parseShotSeconds(s.duration);
                const frames = sec * fps;
                const kwList = Array.isArray(s.stockKeywords) ? s.stockKeywords : [];
                const clip = {
                    OTIO_SCHEMA: 'Clip.1',
                    name: `Shot ${s.id || i + 1}: ${(s.shotTypeVi || s.shotType || 'Scene').slice(0, 40)}`,
                    metadata: {
                        director: {
                            shotId: s.id || i + 1,
                            shotType: s.shotType || '',
                            shotTypeVi: s.shotTypeVi || '',
                            voiceover: s.voiceover || '',
                            visual: s.visual || '',
                            cameraMove: s.cameraMove || 'Static',
                            angle: s.angle || 'Eye level',
                            mood: s.mood || '',
                            stockKeywords: kwList,
                            notes: s.notes || ''
                        }
                    },
                    media_reference: {
                        OTIO_SCHEMA: 'MissingReference.1',
                        name: kwList[0] || `shot_${String(s.id || i + 1).padStart(2, '0')}`,
                        metadata: {
                            suggested_keywords: kwList
                        }
                    },
                    source_range: {
                        OTIO_SCHEMA: 'TimeRange.1',
                        start_time: { OTIO_SCHEMA: 'RationalTime.1', value: 0, rate: fps },
                        duration: { OTIO_SCHEMA: 'RationalTime.1', value: frames, rate: fps }
                    },
                    markers: [
                        {
                            OTIO_SCHEMA: 'Marker.2',
                            name: `Shot #${s.id || i + 1} (${s.shotType || 'Shot'})`,
                            color: 'GREEN',
                            comment: `${s.visual || ''}${kwList.length ? ' | Keywords: ' + kwList.join(', ') : ''}`,
                            marked_range: {
                                OTIO_SCHEMA: 'TimeRange.1',
                                start_time: { OTIO_SCHEMA: 'RationalTime.1', value: 0, rate: fps },
                                duration: { OTIO_SCHEMA: 'RationalTime.1', value: 1, rate: fps }
                            }
                        }
                    ]
                };
                recOffset += frames;
                return clip;
            });

            const otioDoc = {
                OTIO_SCHEMA: 'Timeline.1',
                name: directorShotData.title || 'AI Director Timeline',
                global_start_time: { OTIO_SCHEMA: 'RationalTime.1', value: 86400, rate: fps },
                metadata: {
                    generator: 'Media Search Pro 2026',
                    colorGrade: directorShotData.colorGrade || '',
                    brollSuggestions: directorShotData.brollSuggestions || [],
                    totalDurationSeconds: Math.round(recOffset / fps)
                },
                tracks: {
                    OTIO_SCHEMA: 'Stack.1',
                    name: 'tracks',
                    children: [
                        {
                            OTIO_SCHEMA: 'Track.1',
                            name: 'V1 - AI Shot Breakdown',
                            kind: 'Video',
                            children: clips
                        }
                    ]
                }
            };

            _downloadTextFile('timeline.otio', JSON.stringify(otioDoc, null, 2), 'application/json;charset=utf-8');
            toast('🎬 Đã xuất timeline.otio cho DaVinci Resolve!');
        }

        window.saveDirectorStockKeys = saveDirectorStockKeys;
        window.loadDirectorSettingsUI = loadDirectorSettingsUI;
        window.fetchShotStockPreview = fetchShotStockPreview;
        window.generateShotKeyframe = generateShotKeyframe;
        window.openDirectorKeyframeLightbox = openDirectorKeyframeLightbox;
        window.exportDirectorCSV = exportDirectorCSV;
        window.exportDirectorMarkdown = exportDirectorMarkdown;
        window.exportDirectorEDL = exportDirectorEDL;
        window.exportDirectorOTIO = exportDirectorOTIO;




