// ========== GOOGLE DRIVE SYNC v2.0 (MODULAR) ==========
// Wrapped in setTimeout to ensure execution even if preceding code errors
setTimeout(function () {
    try {
        (function GDriveSyncModule() {
            'use strict';
            console.log('[GDrive] Module loading...');

            // ==================== CONFIG ====================
            const DEFAULT_GDRIVE_CLIENT_ID = '676557816670-38kek48cab0ge88hmsvbo8lcpslp82fv.apps.googleusercontent.com';
            const GDriveConfig = {
                CLIENT_ID: localStorage.getItem('gdrive_client_id') || DEFAULT_GDRIVE_CLIENT_ID,
                SCOPES: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile',
                FILE_NAME: 'media-search-pro-settings.json',
                DATA_VERSION: 4,

                // Sync registry - single source of truth for all synced keys
                SYNC_KEYS: {
                    strings: ['geminiApiKey', 'ytApiKey', 'enableAI', 'lang', 'pexelsApiKey', 'pixabayApiKey', 'imgbbApiKey', 'cfWorkerUrl', 'enableSearchGrounding'],
                    json: [
                        'tabOrder', 'platformOrder', 'customSites', 'customHomepages',
                        'defaultHomepages', 'searchHistory', 'myTools', 'promptLibrary',
                        'stylePresets', 'favorites', 'ytAudioHistory', 'ytAudioFavorites',
                        'ytAudioPlaylists', 'prompt_manager_v4', 'directorRecentNotes', 'directorRecentFiles'
                    ]
                },

                // Auto-sync settings
                AUTO_SYNC_DELAY: 5000,  // 5 seconds debounce
                TOKEN_REFRESH_BUFFER: 300000  // 5 minutes before expiry
            };

            // ==================== STATE ====================
            const State = {
                accessToken: null,
                tokenExpiry: null,
                currentUser: null,
                isInitialized: false,
                syncQueue: new Set(),
                syncTimer: null,
                isSyncing: false
            };

            // ==================== AUTH MODULE ====================
            const GDriveAuth = {
                tokenClient: null,

                init() {
                    console.log('[GDrive] Auth initializing...');

                    if (location.protocol === 'file:') {
                        console.warn('[GDrive] Cannot run on file:// protocol');
                        GDriveUI.update('file-protocol');
                        return false;
                    }

                    if (typeof google === 'undefined' || !google?.accounts?.oauth2) {
                        console.log('[GDrive] Waiting for Google API...');
                        setTimeout(() => GDriveAuth.init(), 500);
                        return false;
                    }

                    try {
                        this.tokenClient = google.accounts.oauth2.initTokenClient({
                            client_id: GDriveConfig.CLIENT_ID,
                            scope: GDriveConfig.SCOPES,
                            callback: this.onTokenResponse.bind(this),
                            error_callback: this.onTokenError.bind(this)
                        });

                        State.isInitialized = true;
                        console.log('[GDrive] Auth initialized successfully');

                        this.restoreSession();
                        return true;
                    } catch (err) {
                        console.error('[GDrive] Auth init error:', err);
                        GDriveUI.update('init-error', err.message);
                        return false;
                    }
                },

                restoreSession() {
                    const savedToken = localStorage.getItem('gdrive_token');
                    const savedUser = localStorage.getItem('gdrive_user');
                    const savedExpiry = localStorage.getItem('gdrive_token_expiry');

                    if (savedToken && savedUser) {
                        State.accessToken = savedToken;
                        State.tokenExpiry = savedExpiry ? parseInt(savedExpiry) : null;

                        try {
                            State.currentUser = JSON.parse(savedUser);

                            this.validateToken().then(valid => {
                                if (valid) {
                                    GDriveUI.update('signed-in');
                                    // Check for cloud updates after login restore
                                    setTimeout(() => GDriveSync.checkCloudUpdates(), 1500);
                                } else {
                                    this.clearSession();
                                    GDriveUI.update('signed-out');
                                }
                            });
                        } catch (e) {
                            this.clearSession();
                            GDriveUI.update('signed-out');
                        }
                    } else {
                        GDriveUI.update('signed-out');
                    }
                },

                async validateToken() {
                    if (!State.accessToken) return false;

                    // Check expiry first
                    if (State.tokenExpiry && Date.now() > State.tokenExpiry) {
                        console.log('[GDrive] Token expired');
                        return false;
                    }

                    try {
                        const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
                            headers: { 'Authorization': `Bearer ${State.accessToken}` }
                        });
                        return res.ok;
                    } catch (e) {
                        return false;
                    }
                },

                clearSession() {
                    State.accessToken = null;
                    State.tokenExpiry = null;
                    State.currentUser = null;
                    localStorage.removeItem('gdrive_token');
                    localStorage.removeItem('gdrive_user');
                    localStorage.removeItem('gdrive_token_expiry');
                },

                onTokenResponse(response) {
                    console.log('[GDrive] Token received');

                    if (response.error) {
                        console.error('[GDrive] Token error:', response);
                        toast('Đăng nhập thất bại: ' + (response.error_description || response.error));
                        GDriveUI.update('signed-out');
                        return;
                    }

                    State.accessToken = response.access_token;
                    State.tokenExpiry = Date.now() + (response.expires_in * 1000);

                    localStorage.setItem('gdrive_token', State.accessToken);
                    localStorage.setItem('gdrive_token_expiry', State.tokenExpiry.toString());

                    // Fetch user info
                    fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
                        headers: { 'Authorization': `Bearer ${State.accessToken}` }
                    })
                        .then(res => res.json())
                        .then(user => {
                            State.currentUser = user;
                            localStorage.setItem('gdrive_user', JSON.stringify(user));
                            GDriveUI.update('signed-in');
                            toast('✓ Đăng nhập Google thành công!');

                            // Check cloud updates after fresh login
                            setTimeout(() => GDriveSync.checkCloudUpdates(), 1000);
                        })
                        .catch(err => {
                            console.error('[GDrive] User info error:', err);
                            toast('Lỗi: ' + err.message);
                        });
                },

                onTokenError(error) {
                    console.error('[GDrive] Token error callback:', error);

                    const messages = {
                        'popup_closed': 'Bạn đã đóng cửa sổ đăng nhập',
                        'popup_blocked': 'Popup bị chặn. Vui lòng cho phép popup.'
                    };

                    toast(messages[error.type] || 'Lỗi đăng nhập Google');
                    GDriveUI.update('signed-out');
                },

                signIn() {
                    console.log('[GDrive] Sign in clicked');

                    if (location.protocol === 'file:') {
                        alert('⚠️ Cần chạy qua HTTP Server (localhost) hoặc deploy web!');
                        return;
                    }

                    if (typeof google === 'undefined' || !google?.accounts) {
                        alert('⚠️ Không thể kết nối Google Services!\n\nVui lòng kiểm tra:\n1. Kết nối mạng\n2. Tắt AdBlock/Extension chặn quảng cáo\n3. Thử lại sau vài giây');
                        this.init();
                        return;
                    }

                    if (!State.isInitialized || !this.tokenClient) {
                        toast('Đang khởi tạo Google API...');
                        this.init();
                        return;
                    }

                    try {
                        this.tokenClient.requestAccessToken({ prompt: 'consent' });
                    } catch (err) {
                        console.error('[GDrive] Request token error:', err);
                        alert('Lỗi: ' + err.message);
                    }
                },

                signOut() {
                    console.log('[GDrive] Sign out clicked');

                    if (State.accessToken && google?.accounts?.oauth2) {
                        try {
                            google.accounts.oauth2.revoke(State.accessToken, () => {
                                console.log('[GDrive] Token revoked');
                            });
                        } catch (e) {
                            console.warn('[GDrive] Revoke error:', e);
                        }
                    }

                    this.clearSession();
                    GDriveUI.update('signed-out');
                    toast('Đã đăng xuất Google');
                }
            };

            // ==================== DATA MODULE ====================
            const GDriveData = {
                collect() {
                    const data = {
                        version: GDriveConfig.DATA_VERSION,
                        timestamp: Date.now(),
                        timestampISO: new Date().toISOString()
                    };

                    // Collect string values
                    GDriveConfig.SYNC_KEYS.strings.forEach(key => {
                        data[key] = localStorage.getItem(key) || '';
                    });

                    // Collect JSON values
                    GDriveConfig.SYNC_KEYS.json.forEach(key => {
                        try {
                            data[key] = JSON.parse(localStorage.getItem(key) || 'null') ||
                                (key.endsWith('Order') ? (key === 'platformOrder' ? {} : []) :
                                    key.includes('Sites') || key.includes('Homepages') || key.includes('_v4') ? {} : []);
                        } catch (e) {
                            data[key] = key.includes('Order') && key !== 'tabOrder' ? {} : [];
                        }
                    });

                    return data;
                },

                apply(cloudData) {
                    if (!cloudData) return;

                    console.log('[GDrive] Applying cloud data, version:', cloudData.version);

                    // Apply string values
                    GDriveConfig.SYNC_KEYS.strings.forEach(key => {
                        if (cloudData[key] !== undefined && cloudData[key] !== '') {
                            localStorage.setItem(key, cloudData[key]);
                        }
                    });

                    // Apply JSON values
                    GDriveConfig.SYNC_KEYS.json.forEach(key => {
                        if (cloudData[key] !== undefined && cloudData[key] !== null) {
                            localStorage.setItem(key, JSON.stringify(cloudData[key]));
                        }
                    });
                },

                // Smart merge: combine local and cloud data intelligently
                smartMerge(localData, cloudData) {
                    if (!cloudData) return localData;
                    if (!localData) return cloudData;

                    const merged = { ...localData };
                    merged.timestamp = Math.max(localData.timestamp || 0, cloudData.timestamp || 0);
                    merged.timestampISO = new Date(merged.timestamp).toISOString();

                    // Merge each JSON key intelligently
                    GDriveConfig.SYNC_KEYS.json.forEach(key => {
                        const local = localData[key];
                        const cloud = cloudData[key];

                        if (key === 'prompt_manager_v4') {
                            // Special handling for complex DB object: Atomic replacement based on timestamp
                            if (cloudData.timestamp > localData.timestamp) {
                                merged[key] = cloud;
                            }
                        } else if (Array.isArray(local) && Array.isArray(cloud)) {
                            // Merge arrays by unique identifier
                            merged[key] = this.mergeArrays(local, cloud, key);
                        } else if (typeof local === 'object' && typeof cloud === 'object') {
                            // Deep merge objects
                            merged[key] = this.mergeObjects(local, cloud);
                        } else if (cloudData.timestamp > localData.timestamp) {
                            // Cloud is newer, use cloud value
                            merged[key] = cloud;
                        }
                    });

                    return merged;
                },

                mergeArrays(local, cloud, keyName) {
                    // Determine ID field based on key name
                    const idField = keyName.includes('History') ? 'url' :
                        keyName.includes('Playlist') ? 'name' : 'id';

                    const merged = new Map();

                    // Add all local items
                    local.forEach(item => {
                        const id = item[idField] || JSON.stringify(item);
                        merged.set(id, item);
                    });

                    // Merge cloud items (prefer newer based on timestamp if available)
                    cloud.forEach(item => {
                        const id = item[idField] || JSON.stringify(item);
                        const existing = merged.get(id);

                        if (!existing) {
                            merged.set(id, item);
                        } else if (item.updatedAt && existing.updatedAt) {
                            // Keep newer item
                            if (new Date(item.updatedAt) > new Date(existing.updatedAt)) {
                                merged.set(id, item);
                            }
                        }
                    });

                    return Array.from(merged.values());
                },

                mergeObjects(local, cloud) {
                    // Prevent array corruption: if either is array, do not merge as object
                    if (Array.isArray(local) || Array.isArray(cloud)) {
                        return local; // Prefer local if conflict in type or handling nested array without ID
                    }

                    const merged = { ...local };

                    Object.keys(cloud).forEach(key => {
                        if (!(key in merged)) {
                            merged[key] = cloud[key];
                        } else if (typeof cloud[key] === 'object' && cloud[key] !== null && typeof merged[key] === 'object' && merged[key] !== null) {
                            merged[key] = this.mergeObjects(merged[key], cloud[key]);
                        }
                    });

                    return merged;
                },

                // Compare local vs cloud to detect changes
                hasChanges(localData, cloudData) {
                    if (!cloudData) return true;

                    // Quick check: compare item counts
                    for (const key of GDriveConfig.SYNC_KEYS.json) {
                        const local = localData[key];
                        const cloud = cloudData[key];

                        if (Array.isArray(local) && Array.isArray(cloud)) {
                            if (local.length !== cloud.length) return true;
                        }
                    }

                    // Deep check: compare timestamps
                    return (localData.timestamp || 0) !== (cloudData.timestamp || 0);
                }
            };

            // ==================== SYNC MODULE ====================
            const GDriveSync = {
                async upload(showToast = true) {
                    if (!State.accessToken) {
                        toast('Vui lòng đăng nhập Google trước');
                        return false;
                    }

                    if (State.isSyncing) {
                        console.log('[GDrive] Sync already in progress');
                        return false;
                    }

                    State.isSyncing = true;
                    const statusEl = document.getElementById('driveStatus');

                    if (statusEl) {
                        statusEl.textContent = '⏳ Đang lưu...';
                        statusEl.className = 'sync-status';
                    }

                    try {
                        const data = GDriveData.collect();

                        // Find existing file
                        const fileId = await this.findFile();

                        // Prepare upload
                        const metadata = { name: GDriveConfig.FILE_NAME, mimeType: 'application/json' };
                        const form = new FormData();
                        form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
                        form.append('file', new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));

                        const uploadUrl = fileId
                            ? `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart`
                            : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';

                        const uploadRes = await fetch(uploadUrl, {
                            method: fileId ? 'PATCH' : 'POST',
                            headers: { 'Authorization': `Bearer ${State.accessToken}` },
                            body: form
                        });

                        if (!uploadRes.ok) {
                            if (uploadRes.status === 401) {
                                GDriveAuth.clearSession();
                                GDriveUI.update('signed-out');
                                toast('Phiên hết hạn, vui lòng đăng nhập lại');
                                return false;
                            }
                            throw new Error(`Upload failed: ${uploadRes.status}`);
                        }

                        if (statusEl) {
                            statusEl.textContent = '✓ Đã lưu!';
                            statusEl.className = 'sync-status success';
                        }

                        if (showToast) toast('✓ Đã lưu lên Google Drive!');
                        console.log('[GDrive] Upload successful');
                        return true;

                    } catch (err) {
                        console.error('[GDrive] Upload error:', err);
                        if (statusEl) {
                            statusEl.textContent = '✗ Lỗi: ' + err.message;
                            statusEl.className = 'sync-status error';
                        }
                        if (showToast) toast('Lỗi: ' + err.message);
                        return false;
                    } finally {
                        State.isSyncing = false;
                    }
                },

                async download() {
                    if (!State.accessToken) {
                        toast('Vui lòng đăng nhập Google trước');
                        return false;
                    }

                    const statusEl = document.getElementById('driveStatus');
                    if (statusEl) {
                        statusEl.textContent = '⏳ Đang tải...';
                        statusEl.className = 'sync-status';
                    }

                    try {
                        const fileId = await this.findFile();

                        if (!fileId) {
                            if (statusEl) {
                                statusEl.textContent = 'Không tìm thấy backup';
                                statusEl.className = 'sync-status error';
                            }
                            return false;
                        }

                        const downloadRes = await fetch(
                            `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
                            { headers: { 'Authorization': `Bearer ${State.accessToken}` } }
                        );

                        if (!downloadRes.ok) throw new Error(`Download failed: ${downloadRes.status}`);

                        const cloudData = await downloadRes.json();
                        GDriveData.apply(cloudData);

                        if (statusEl) {
                            statusEl.textContent = '✓ Đã tải! Đang reload...';
                            statusEl.className = 'sync-status success';
                        }
                        toast('✓ Đã tải xuống từ Google Drive!');

                        setTimeout(() => location.reload(), 1500);
                        return true;

                    } catch (err) {
                        console.error('[GDrive] Download error:', err);
                        if (statusEl) {
                            statusEl.textContent = '✗ Lỗi: ' + err.message;
                            statusEl.className = 'sync-status error';
                        }
                        toast('Lỗi: ' + err.message);
                        return false;
                    }
                },

                async findFile() {
                    try {
                        const searchRes = await fetch(
                            `https://www.googleapis.com/drive/v3/files?q=name='${GDriveConfig.FILE_NAME}' and trashed=false&spaces=drive&fields=files(id,modifiedTime)`,
                            { headers: { 'Authorization': `Bearer ${State.accessToken}` } }
                        );

                        if (!searchRes.ok) {
                            if (searchRes.status === 401) {
                                GDriveAuth.clearSession();
                                GDriveUI.update('signed-out');
                            }
                            return null;
                        }

                        const data = await searchRes.json();
                        return data.files?.[0]?.id || null;
                    } catch (e) {
                        console.error('[GDrive] Find file error:', e);
                        return null;
                    }
                },

                // Check cloud for updates (called after login)
                async checkCloudUpdates() {
                    if (!State.accessToken) return;

                    console.log('[GDrive] Checking cloud for updates...');

                    try {
                        const fileId = await this.findFile();
                        if (!fileId) {
                            console.log('[GDrive] No cloud backup found');
                            return;
                        }

                        const downloadRes = await fetch(
                            `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
                            { headers: { 'Authorization': `Bearer ${State.accessToken}` } }
                        );

                        if (!downloadRes.ok) return;

                        const cloudData = await downloadRes.json();
                        const localData = GDriveData.collect();

                        // Check if cloud is newer
                        const cloudTime = cloudData.timestamp || 0;
                        const localTime = localData.timestamp || 0;

                        if (cloudTime > localTime) {
                            console.log('[GDrive] Cloud is newer, merging...');
                            const merged = GDriveData.smartMerge(localData, cloudData);
                            GDriveData.apply(merged);
                            toast('☁️ Đã đồng bộ dữ liệu từ cloud');

                            // Refresh UI if functions exist
                            if (typeof renderYTHistory === 'function') renderYTHistory();
                            if (typeof renderYTFavorites === 'function') renderYTFavorites();
                            if (typeof renderYTPlaylists === 'function') renderYTPlaylists();

                            // Refresh prompt manager if frame exists
                            const frame = document.getElementById('promptManagerFrame');
                            if (frame && frame.contentWindow && typeof frame.contentWindow.loadData === 'function') {
                                frame.contentWindow.loadData();
                                if (typeof frame.contentWindow.render === 'function') {
                                    frame.contentWindow.render();
                                }
                            }
                        } else {
                            console.log('[GDrive] Local data is up to date (or newer)');
                        }

                    } catch (err) {
                        console.error('[GDrive] Check cloud updates error:', err);
                    }
                },

                // Debounced auto-sync
                scheduleAutoSync(changedKey) {
                    if (!State.accessToken) return;

                    State.syncQueue.add(changedKey || 'all');

                    if (State.syncTimer) clearTimeout(State.syncTimer);

                    State.syncTimer = setTimeout(() => {
                        console.log('[GDrive] Auto-sync triggered for:', [...State.syncQueue]);
                        State.syncQueue.clear();
                        this.upload(false); // Silent upload
                    }, GDriveConfig.AUTO_SYNC_DELAY);
                }
            };

            // ==================== UI MODULE ====================
            const GDriveUI = {
                update(state, errorMsg) {
                    const notSignedIn = document.getElementById('driveNotSignedIn');
                    const signedIn = document.getElementById('driveSignedIn');
                    const loginBtn = document.querySelector('[onclick="signInGoogle()"]');
                    const userPhoto = document.getElementById('driveUserPhoto');
                    const userName = document.getElementById('driveUserName');

                    const states = {
                        'file-protocol': () => {
                            if (notSignedIn) notSignedIn.style.display = 'block';
                            if (signedIn) signedIn.style.display = 'none';
                            if (loginBtn) {
                                loginBtn.innerHTML = '⚠️ Cần HTTP Server';
                                loginBtn.disabled = true;
                                loginBtn.style.opacity = '0.6';
                                loginBtn.title = 'Chạy qua localhost hoặc deploy web';
                            }
                        },
                        'init-error': () => {
                            if (notSignedIn) notSignedIn.style.display = 'block';
                            if (signedIn) signedIn.style.display = 'none';
                            if (loginBtn) {
                                loginBtn.innerHTML = '⚠️ ' + (errorMsg || 'Lỗi khởi tạo');
                                loginBtn.disabled = true;
                                loginBtn.style.opacity = '0.6';
                            }
                        },
                        'signed-in': () => {
                            if (notSignedIn) notSignedIn.style.display = 'none';
                            if (signedIn) signedIn.style.display = 'block';
                            if (State.currentUser) {
                                if (userPhoto && State.currentUser.picture) {
                                    userPhoto.src = State.currentUser.picture;
                                    userPhoto.style.display = 'block';
                                }
                                if (userName) {
                                    userName.textContent = State.currentUser.email || State.currentUser.name || 'Đã đăng nhập';
                                }
                            }
                        },
                        'signed-out': () => {
                            if (notSignedIn) notSignedIn.style.display = 'block';
                            if (signedIn) signedIn.style.display = 'none';
                            if (loginBtn) {
                                loginBtn.innerHTML = '<img src="https://www.google.com/favicon.ico" style="width:14px;height:14px;margin-right:6px;vertical-align:middle;"> Đăng nhập Google';
                                loginBtn.disabled = false;
                                loginBtn.style.opacity = '1';
                            }
                        }
                    };

                    (states[state] || states['signed-out'])();
                }
            };

            // ==================== GLOBAL EXPORTS ====================
            window.GDriveSync = {
                upload: (showToast = true) => GDriveSync.upload(showToast),
                download: () => GDriveSync.download(),
                scheduleAutoSync: (key) => GDriveSync.scheduleAutoSync(key),
                checkCloudUpdates: () => GDriveSync.checkCloudUpdates(),
                signIn: () => GDriveAuth.signIn(),
                signOut: () => GDriveAuth.signOut(),
                showConfig() {
                    const modal = document.getElementById('driveConfigModal');
                    if (!modal) return;
                    const clientIdInput = document.getElementById('gDriveClientId');
                    const apiKeyInput = document.getElementById('gDriveApiKey');
                    const userInfoEl = document.getElementById('driveUserInfo');
                    const authBtn = document.getElementById('driveAuthBtn');

                    if (clientIdInput) clientIdInput.value = localStorage.getItem('gdrive_client_id') || GDriveConfig.CLIENT_ID || '';
                    if (apiKeyInput) apiKeyInput.value = localStorage.getItem('gdrive_api_key') || '';
                    if (userInfoEl) {
                        userInfoEl.textContent = State.accessToken && State.currentUser
                            ? `✅ Đã kết nối: ${State.currentUser.email || State.currentUser.name || 'Google Account'}`
                            : 'Chưa kết nối';
                    }
                    if (authBtn) {
                        authBtn.textContent = State.accessToken ? '🔄 Đăng nhập lại / Đổi tài khoản' : '🔗 Kết nối Google Drive';
                    }
                    modal.classList.add('show');
                },
                saveConfig() {
                    const clientIdInput = document.getElementById('gDriveClientId');
                    const apiKeyInput = document.getElementById('gDriveApiKey');
                    const modal = document.getElementById('driveConfigModal');

                    const newClientId = clientIdInput ? clientIdInput.value.trim() : '';
                    const newApiKey = apiKeyInput ? apiKeyInput.value.trim() : '';

                    if (newClientId) {
                        localStorage.setItem('gdrive_client_id', newClientId);
                        GDriveConfig.CLIENT_ID = newClientId;
                    } else {
                        localStorage.removeItem('gdrive_client_id');
                        GDriveConfig.CLIENT_ID = DEFAULT_GDRIVE_CLIENT_ID;
                    }

                    if (newApiKey) {
                        localStorage.setItem('gdrive_api_key', newApiKey);
                    } else {
                        localStorage.removeItem('gdrive_api_key');
                    }

                    State.isInitialized = false;
                    GDriveAuth.init();
                    if (modal) modal.classList.remove('show');
                    toast('✓ Đã lưu cấu hình Google Drive!');
                }
            };
            window.signInGoogle = () => GDriveAuth.signIn();
            window.signOutGoogle = () => GDriveAuth.signOut();
            window.syncToDrive = () => GDriveSync.upload();
            window.syncFromDrive = () => GDriveSync.download();
            window.autoSyncToDrive = (key) => GDriveSync.scheduleAutoSync(key);

            // Expose token for backward compatibility
            Object.defineProperty(window, 'googleAccessToken', {
                get: () => State.accessToken,
                set: (v) => { State.accessToken = v; }
            });

            // ==================== INITIALIZATION ====================
            function initGDrive() {
                if (document.readyState === 'loading') {
                    document.addEventListener('DOMContentLoaded', () => GDriveAuth.init());
                } else {
                    GDriveAuth.init();
                }

                // Backup init on window load
                window.addEventListener('load', () => {
                    if (!State.isInitialized) GDriveAuth.init();
                });
            }

            // Listen for sync requests from iframe
            window.addEventListener('message', (event) => {
                if (event.data && event.data.type === 'SYNC_DRIVE') {
                    console.log('[GDrive] External sync request received');
                    GDriveSync.scheduleAutoSync('prompt_manager_v4');
                }
            });

            initGDrive();
            console.log('[GDrive] Module loaded. signInGoogle defined:', typeof window.signInGoogle === 'function');

        })();
    } catch (gdriveError) {
        console.error('[GDrive] Module initialization error:', gdriveError);
    }
}, 0); // setTimeout with 0 ensures execution after current call stack
