// ========== CLOUDFLARE PERSONAL SYNC HUB v2.1 (E2EE AES-GCM + D1) ==========
// Shares 1 Master PIN across personal GitHub Pages apps on the same origin via localStorage.
(function CloudflareSyncModule() {
    'use strict';

    const APP_ID = 'tim-tat-ca';
    const DEFAULT_HUB_URL = 'https://personal-sync-hub.dinoleeht2m.workers.dev';
    const LS_PIN_KEY = 'cf_personal_sync_pin';
    const LS_URL_KEY = 'cf_personal_sync_url';
    const LS_LAST_SYNC_KEY = 'cf_sync_last_updated_tim_tat_ca';
    const AUTO_SYNC_DELAY_MS = 5000;
    const PBKDF2_ITERATIONS = 100000;

    const SYNC_KEYS = {
        strings: [
            'geminiApiKey', 'ytApiKey', 'enableAI', 'lang',
            'pexelsApiKey', 'pixabayApiKey', 'imgbbApiKey', 'cfWorkerUrl', 'enableSearchGrounding'
        ],
        json: [
            'tabOrder', 'platformOrder', 'customSites', 'customHomepages',
            'defaultHomepages', 'searchHistory', 'myTools', 'promptLibrary',
            'stylePresets', 'favorites', 'ytAudioHistory', 'ytAudioFavorites',
            'ytAudioPlaylists', 'prompt_manager_v4', 'directorRecentNotes', 'directorRecentFiles'
        ]
    };

    const State = {
        connected: false,
        syncTimer: null,
        isSyncing: false,
        authTokenCache: { pin: '', token: '' }
    };

    function _esc(str) {
        if (typeof escapeHtml === 'function') return escapeHtml(str);
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function _notify(msg, type) {
        if (typeof toast === 'function') toast(msg, type);
    }

    function _bytesToBase64(bytes) {
        let bin = '';
        const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
        for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
        return btoa(bin);
    }

    function _base64ToBytes(b64) {
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return bytes;
    }

    function _bytesToHex(buffer) {
        return Array.from(new Uint8Array(buffer))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');
    }

    function getHubUrl() {
        const saved = (localStorage.getItem(LS_URL_KEY) || '').trim();
        return (saved || DEFAULT_HUB_URL).replace(/\/+$/, '');
    }

    function getPin() {
        return (localStorage.getItem(LS_PIN_KEY) || '').trim();
    }

    async function deriveAuthToken(pin) {
        const cleanPin = String(pin || '').trim();
        if (!cleanPin) return '';
        if (State.authTokenCache.pin === cleanPin && State.authTokenCache.token) {
            return State.authTokenCache.token;
        }
        const data = new TextEncoder().encode('personal-sync-v1:' + cleanPin);
        const digest = await crypto.subtle.digest('SHA-256', data);
        const hex = _bytesToHex(digest);
        State.authTokenCache = { pin: cleanPin, token: hex };
        return hex;
    }

    async function getAuthHeader(overridePin) {
        const pin = (overridePin != null ? String(overridePin) : getPin()).trim();
        if (!pin) return null;
        const token = await deriveAuthToken(pin);
        return token ? { Authorization: `Bearer ${token}` } : null;
    }

    async function _deriveAesKey(pin, saltBytes) {
        const enc = new TextEncoder();
        const keyMaterial = await crypto.subtle.importKey(
            'raw',
            enc.encode(String(pin).trim()),
            'PBKDF2',
            false,
            ['deriveKey']
        );
        return crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: saltBytes,
                iterations: PBKDF2_ITERATIONS,
                hash: 'SHA-256'
            },
            keyMaterial,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt', 'decrypt']
        );
    }

    async function encryptPayload(pin, obj) {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const aesKey = await _deriveAesKey(pin, salt);
        const plainBytes = new TextEncoder().encode(JSON.stringify(obj));
        const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, plainBytes);
        return JSON.stringify({
            v: 1,
            alg: 'AES-GCM',
            salt: _bytesToBase64(salt),
            iv: _bytesToBase64(iv),
            ct: _bytesToBase64(new Uint8Array(cipherBuf))
        });
    }

    async function decryptPayload(pin, rawPayload, encrypted) {
        if (!encrypted) {
            return JSON.parse(rawPayload);
        }
        const env = JSON.parse(rawPayload);
        if (!env || env.alg !== 'AES-GCM' || !env.salt || !env.iv || !env.ct) {
            throw new Error('Định dạng dữ liệu mã hóa không hợp lệ.');
        }
        const salt = _base64ToBytes(env.salt);
        const iv = _base64ToBytes(env.iv);
        const ct = _base64ToBytes(env.ct);
        const aesKey = await _deriveAesKey(pin, salt);
        try {
            const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, ct);
            return JSON.parse(new TextDecoder().decode(plainBuf));
        } catch {
            throw new Error('Giải mã thất bại — hãy kiểm tra lại Master PIN.');
        }
    }

    function collectLocalData() {
        const data = {
            _version: 5,
            _appId: APP_ID,
            _exportedAt: Date.now(),
            strings: {},
            json: {}
        };
        SYNC_KEYS.strings.forEach((k) => {
            const v = localStorage.getItem(k);
            if (v !== null) data.strings[k] = v;
        });
        SYNC_KEYS.json.forEach((k) => {
            const v = localStorage.getItem(k);
            if (v !== null) {
                try {
                    data.json[k] = JSON.parse(v);
                } catch {
                    // ignore malformed entry
                }
            }
        });
        return data;
    }

    function applyCloudData(data) {
        if (!data || typeof data !== 'object') return 0;
        let count = 0;
        if (data.strings && typeof data.strings === 'object') {
            SYNC_KEYS.strings.forEach((k) => {
                if (Object.prototype.hasOwnProperty.call(data.strings, k) && data.strings[k] !== null && data.strings[k] !== undefined) {
                    localStorage.setItem(k, String(data.strings[k]));
                    count++;
                }
            });
        }
        if (data.json && typeof data.json === 'object') {
            SYNC_KEYS.json.forEach((k) => {
                if (Object.prototype.hasOwnProperty.call(data.json, k) && data.json[k] !== undefined) {
                    localStorage.setItem(k, JSON.stringify(data.json[k]));
                    count++;
                }
            });
        }

        // Refresh active UI modules
        try { if (typeof window.updateApiStatus === 'function') window.updateApiStatus(); } catch {}
        try { if (typeof window.loadDirectorSettingsUI === 'function') window.loadDirectorSettingsUI(); } catch {}
        try { if (typeof window.loadCorsUploadConfig === 'function') window.loadCorsUploadConfig(); } catch {}
        try { if (typeof renderYTHistory === 'function') renderYTHistory(); } catch {}
        try { if (typeof renderYTKeywordHistory === 'function') renderYTKeywordHistory(); } catch {}
        try { if (typeof renderYTFavorites === 'function') renderYTFavorites(); } catch {}
        try { if (typeof renderYTPlaylists === 'function') renderYTPlaylists(); } catch {}
        try { if (typeof updateYTApiKeyBadge === 'function') updateYTApiKeyBadge(); } catch {}
        try {
            const ytInput = document.getElementById('ytApiKey');
            if (ytInput) ytInput.value = localStorage.getItem('ytApiKey') || '';
        } catch {}
        try {
            const frame = document.getElementById('promptManagerFrame');
            if (frame && frame.contentWindow) {
                frame.contentWindow.location.reload();
            }
        } catch {}

        return count;
    }

    function _setStatusText(text, isError = false) {
        const el = document.getElementById('cfSyncStatus');
        if (el) {
            el.textContent = text;
            el.style.color = isError ? '#dc2626' : '#166534';
        }
    }

    function updateUI(connected, statusNote = '') {
        State.connected = Boolean(connected);
        const notConn = document.getElementById('cfSyncNotConnected');
        const conn = document.getElementById('cfSyncConnected');
        const hubLabel = document.getElementById('cfSyncHubBadge');
        if (notConn) notConn.style.display = State.connected ? 'none' : 'block';
        if (conn) conn.style.display = State.connected ? 'block' : 'none';
        if (hubLabel) {
            try {
                hubLabel.textContent = new URL(getHubUrl()).hostname;
            } catch {
                hubLabel.textContent = 'personal-sync-hub';
            }
        }
        if (statusNote) {
            _setStatusText(statusNote, false);
        } else if (State.connected) {
            const last = Number(localStorage.getItem(LS_LAST_SYNC_KEY) || 0);
            _setStatusText(last ? `🕒 Sync gần nhất: ${new Date(last).toLocaleString('vi-VN')}` : '✅ Sẵn sàng đồng bộ');
        }
    }

    function _deviceLabel() {
        const ua = navigator.userAgent || '';
        if (/Mobile|Android|iPhone|iPad/i.test(ua)) return 'Mobile';
        if (/Windows/i.test(ua)) return 'Windows';
        if (/Mac/i.test(ua)) return 'macOS';
        return 'Browser';
    }

    async function verifyWithHub(pin, hubUrl) {
        const targetUrl = (hubUrl || getHubUrl()).replace(/\/+$/, '');
        const authHeader = await getAuthHeader(pin);
        if (!authHeader) throw new Error('Vui lòng nhập Master PIN.');
        const res = await fetch(`${targetUrl}/sync/${APP_ID}`, {
            method: 'GET',
            headers: { ...authHeader }
        });
        if (res.status === 401) {
            throw new Error('Master PIN không đúng (401 Unauthorized).');
        }
        if (!res.ok) {
            throw new Error(`Hub trả lỗi HTTP ${res.status}.`);
        }
        return res.json();
    }

    async function connect(pinInput, urlInput, silent = false) {
        const pin = String(pinInput || '').trim();
        const hubUrl = String(urlInput || getHubUrl()).trim().replace(/\/+$/, '');
        if (!pin) {
            if (!silent) _notify('⚠️ Vui lòng nhập Master PIN!', 'warning');
            return false;
        }
        try {
            const cloudInfo = await verifyWithHub(pin, hubUrl);
            localStorage.setItem(LS_PIN_KEY, pin);
            localStorage.setItem(LS_URL_KEY, hubUrl);
            updateUI(true);

            const localLast = Number(localStorage.getItem(LS_LAST_SYNC_KEY) || 0);
            if (cloudInfo.exists && cloudInfo.clientUpdatedAt && cloudInfo.clientUpdatedAt > localLast) {
                const parsed = await decryptPayload(pin, cloudInfo.payload, cloudInfo.encrypted);
                const applied = applyCloudData(parsed);
                localStorage.setItem(LS_LAST_SYNC_KEY, String(cloudInfo.clientUpdatedAt));
                updateUI(true, `⬇️ Đã tải ${applied} mục từ Cloudflare (${new Date(cloudInfo.clientUpdatedAt).toLocaleString('vi-VN')})`);
                if (!silent) _notify(`✅ Đã kết nối & đồng bộ ${applied} mục từ Cloudflare!`, 'success');
            } else {
                if (!silent) _notify('✅ Đã kết nối Cloudflare Sync Hub!', 'success');
            }
            return true;
        } catch (err) {
            if (!silent) {
                _setStatusText(`❌ ${err.message}`, true);
                _notify(`❌ ${err.message}`, 'error');
            }
            updateUI(false);
            return false;
        }
    }

    async function connectFromDropdown() {
        const pinEl = document.getElementById('cfSyncPinInput');
        const pin = (pinEl ? pinEl.value : '').trim();
        const ok = await connect(pin, getHubUrl(), false);
        if (ok && pinEl) pinEl.value = '';
    }

    function disconnect() {
        localStorage.removeItem(LS_PIN_KEY);
        State.authTokenCache = { pin: '', token: '' };
        if (State.syncTimer) {
            clearTimeout(State.syncTimer);
            State.syncTimer = null;
        }
        updateUI(false);
        _notify('🔌 Đã ngắt kết nối Cloudflare Sync (dữ liệu trên máy vẫn giữ nguyên)');
    }

    async function upload(silent = false) {
        const pin = getPin();
        if (!pin) {
            if (!silent) {
                _notify('⚠️ Chưa nhập Master PIN — mở ⚙️ để kết nối Cloudflare Sync');
                showConfig();
            }
            return false;
        }
        if (State.isSyncing) return false;
        State.isSyncing = true;
        if (!silent) _setStatusText('⏳ Đang mã hóa & lưu lên Cloudflare D1...');

        try {
            const localData = collectLocalData();
            const encryptedPayload = await encryptPayload(pin, localData);
            const authHeader = await getAuthHeader(pin);
            const clientUpdatedAt = Date.now();
            const res = await fetch(`${getHubUrl()}/sync/${APP_ID}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeader
                },
                body: JSON.stringify({
                    payload: encryptedPayload,
                    encrypted: true,
                    clientUpdatedAt,
                    deviceLabel: _deviceLabel()
                })
            });
            if (res.status === 401) throw new Error('Master PIN không đúng (401).');
            const json = await res.json();
            if (!res.ok || !json.ok) throw new Error(json?.error || `HTTP ${res.status}`);

            localStorage.setItem(LS_LAST_SYNC_KEY, String(clientUpdatedAt));
            updateUI(true, `✅ Đã lưu E2EE lúc ${new Date(clientUpdatedAt).toLocaleTimeString('vi-VN')}`);
            if (!silent) _notify('✅ Đã mã hóa & lưu lên Cloudflare D1!', 'success');
            return true;
        } catch (err) {
            _setStatusText(`❌ Lỗi lưu: ${err.message}`, true);
            if (!silent) _notify(`❌ Lỗi sync: ${err.message}`, 'error');
            return false;
        } finally {
            State.isSyncing = false;
        }
    }

    async function download(silent = false) {
        const pin = getPin();
        if (!pin) {
            if (!silent) {
                _notify('⚠️ Chưa nhập Master PIN — mở ⚙️ để kết nối Cloudflare Sync');
                showConfig();
            }
            return false;
        }
        if (State.isSyncing) return false;
        State.isSyncing = true;
        if (!silent) _setStatusText('⏳ Đang tải & giải mã từ Cloudflare D1...');

        try {
            const authHeader = await getAuthHeader(pin);
            const res = await fetch(`${getHubUrl()}/sync/${APP_ID}`, {
                method: 'GET',
                headers: { ...authHeader }
            });
            if (res.status === 401) throw new Error('Master PIN không đúng (401).');
            const json = await res.json();
            if (!res.ok || !json.ok) throw new Error(json?.error || `HTTP ${res.status}`);

            if (!json.exists) {
                _setStatusText('ℹ️ Chưa có dữ liệu trên Cloud — hãy bấm "Lưu lên Cloud".');
                if (!silent) _notify('ℹ️ Chưa có dữ liệu trên Cloudflare D1 cho app này.');
                return false;
            }

            const decrypted = await decryptPayload(pin, json.payload, json.encrypted);
            const count = applyCloudData(decrypted);
            const ts = json.clientUpdatedAt || Date.now();
            localStorage.setItem(LS_LAST_SYNC_KEY, String(ts));
            updateUI(true, `⬇️ Đã tải ${count} mục (${new Date(ts).toLocaleTimeString('vi-VN')})`);
            if (!silent) _notify(`✅ Đã tải & giải mã ${count} mục từ Cloudflare D1!`, 'success');
            return true;
        } catch (err) {
            _setStatusText(`❌ Lỗi tải: ${err.message}`, true);
            if (!silent) _notify(`❌ Lỗi tải: ${err.message}`, 'error');
            return false;
        } finally {
            State.isSyncing = false;
        }
    }

    function scheduleAutoSync() {
        if (!getPin()) return;
        if (State.syncTimer) clearTimeout(State.syncTimer);
        State.syncTimer = setTimeout(() => {
            State.syncTimer = null;
            upload(true);
        }, AUTO_SYNC_DELAY_MS);
    }

    async function listBackups() {
        const listEl = document.getElementById('cfBackupList');
        const pin = getPin();
        if (!listEl) return [];
        if (!pin) {
            listEl.innerHTML = '<div style="font-size:12px;color:var(--mac-text-secondary);">Kết nối Master PIN để xem 5 bản backup gần nhất trên D1.</div>';
            return [];
        }
        listEl.innerHTML = '<div style="font-size:12px;color:var(--mac-text-secondary);">⏳ Đang tải danh sách backup...</div>';
        try {
            const authHeader = await getAuthHeader(pin);
            const res = await fetch(`${getHubUrl()}/backups/${APP_ID}`, {
                method: 'GET',
                headers: { ...authHeader }
            });
            const json = await res.json();
            if (!res.ok || !json.ok) throw new Error(json?.error || `HTTP ${res.status}`);
            const backups = json.backups || [];
            if (backups.length === 0) {
                listEl.innerHTML = '<div style="font-size:12px;color:var(--mac-text-secondary);">Chưa có bản backup nào trên D1.</div>';
                return [];
            }
            listEl.innerHTML = backups.map((b) => {
                const when = new Date(b.created_at).toLocaleString('vi-VN');
                const kb = Math.max(0.1, (b.size_bytes || 0) / 1024).toFixed(1);
                return `
                    <div class="cf-backup-item">
                        <span>🕒 ${_esc(when)} <small style="opacity:0.7;">(${kb} KB)</small></span>
                        <button type="button" class="studio-btn-sm" onclick="CloudflareSync.restoreBackup(${Number(b.id)})">Khôi phục</button>
                    </div>
                `;
            }).join('');
            return backups;
        } catch (err) {
            listEl.innerHTML = `<div style="font-size:12px;color:#dc2626;">❌ ${_esc(err.message)}</div>`;
            return [];
        }
    }

    async function restoreBackup(backupId) {
        const pin = getPin();
        if (!pin) return;
        try {
            const authHeader = await getAuthHeader(pin);
            const res = await fetch(`${getHubUrl()}/backups/${APP_ID}?id=${encodeURIComponent(backupId)}`, {
                method: 'GET',
                headers: { ...authHeader }
            });
            const json = await res.json();
            if (!res.ok || !json.ok || !json.backup) throw new Error(json?.error || 'Không tìm thấy backup.');
            const decrypted = await decryptPayload(pin, json.backup.payload, json.backup.encrypted);
            const count = applyCloudData(decrypted);
            localStorage.setItem(LS_LAST_SYNC_KEY, String(json.backup.client_updated_at || Date.now()));
            updateUI(true, `⏪ Đã khôi phục backup #${backupId} (${count} mục)`);
            _notify(`✅ Đã khôi phục ${count} mục từ backup #${backupId}!`, 'success');
        } catch (err) {
            _notify(`❌ Lỗi khôi phục: ${err.message}`, 'error');
        }
    }

    function showConfig() {
        const modal = document.getElementById('cfSyncConfigModal');
        const urlEl = document.getElementById('cfHubUrlInput');
        const pinEl = document.getElementById('cfModalPinInput');
        const statusEl = document.getElementById('cfConfigStatus');
        if (urlEl) urlEl.value = getHubUrl();
        if (pinEl) pinEl.value = getPin();
        if (statusEl) {
            statusEl.style.display = 'none';
            statusEl.textContent = '';
        }
        if (modal) modal.classList.add('show');
        listBackups();
    }

    async function testConnection() {
        const urlEl = document.getElementById('cfHubUrlInput');
        const pinEl = document.getElementById('cfModalPinInput');
        const statusEl = document.getElementById('cfConfigStatus');
        const targetUrl = (urlEl?.value || getHubUrl()).trim().replace(/\/+$/, '');
        const pin = (pinEl?.value || '').trim();
        if (statusEl) {
            statusEl.style.display = 'block';
            statusEl.style.color = '#1d4ed8';
            statusEl.textContent = '⏳ Đang kiểm tra kết nối tới Cloudflare Hub...';
        }
        try {
            const info = await verifyWithHub(pin, targetUrl);
            if (statusEl) {
                statusEl.style.color = '#166534';
                statusEl.textContent = info.exists
                    ? `✅ Kết nối thành công! Đã có bản sync trên D1 (${new Date(info.clientUpdatedAt).toLocaleString('vi-VN')}).`
                    : '✅ Kết nối & Master PIN hợp lệ! D1 sẵn sàng lưu bản sync đầu tiên.';
            }
        } catch (err) {
            if (statusEl) {
                statusEl.style.color = '#dc2626';
                statusEl.textContent = `❌ ${err.message}`;
            }
        }
    }

    async function saveConfig() {
        const urlEl = document.getElementById('cfHubUrlInput');
        const pinEl = document.getElementById('cfModalPinInput');
        const targetUrl = (urlEl?.value || DEFAULT_HUB_URL).trim().replace(/\/+$/, '');
        const pin = (pinEl?.value || '').trim();
        if (!pin) {
            localStorage.setItem(LS_URL_KEY, targetUrl);
            disconnect();
            return;
        }
        const ok = await connect(pin, targetUrl, false);
        if (ok) {
            listBackups();
        }
    }

    function init() {
        const savedPin = getPin();
        if (savedPin) {
            connect(savedPin, getHubUrl(), true);
        } else {
            updateUI(false);
        }
    }

    const api = {
        APP_ID,
        DEFAULT_HUB_URL,
        getHubUrl,
        getPin,
        getAuthHeader,
        deriveAuthToken,
        connect,
        connectFromDropdown,
        disconnect,
        upload,
        download,
        scheduleAutoSync,
        autoSync: scheduleAutoSync,
        listBackups,
        restoreBackup,
        showConfig,
        saveConfig,
        testConnection,
        signIn: showConfig
    };

    window.CloudflareSync = api;
    // Backward-compatible aliases so existing modules trigger Cloudflare Sync automatically
    window.GDriveSync = api;
    window.autoSyncToDrive = (key) => scheduleAutoSync(key);

    window.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'SYNC_DRIVE') {
            scheduleAutoSync('prompt_manager_v4');
        }
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
