// YouTube IFrame API
var ytPlayer;
var ytAudioHistory = JSON.parse(localStorage.getItem('ytAudioHistory') || '[]');
var ytSearchKeywords = JSON.parse(localStorage.getItem('ytSearchKeywords') || '[]');
var ytApiKey = localStorage.getItem('ytApiKey') || '';
var currentVideoTitle = '';
var currentVideoId = '';

// ==========================================
// API CACHING SYSTEM (Saves 50-80% quota)
// ==========================================
var ytSearchCache = JSON.parse(localStorage.getItem('ytSearchCache') || '{}');
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour
var quotaCountdownInterval = null;

// Calculate time until next Midnight Pacific Time (PT)
function getMsUntilPacificMidnight() {
    const now = new Date();
    // Create a date object for the current time in PT
    const ptDateStr = now.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' });
    const ptDate = new Date(ptDateStr);

    // Create target date (Midnight next day in PT)
    const ptMidnight = new Date(ptDate);
    ptMidnight.setHours(24, 0, 0, 0); // Next midnight

    // Calculate difference
    return ptMidnight.getTime() - ptDate.getTime();
}

function startQuotaCountdown() {
    if (quotaCountdownInterval) clearInterval(quotaCountdownInterval);

    const container = document.getElementById('ytSearchResults');
    if (!container) return;

    function updateTimer() {
        const ms = getMsUntilPacificMidnight();
        if (ms <= 0) {
            clearInterval(quotaCountdownInterval);
            container.innerHTML = '<div style="padding:20px; text-align:center; color:#22c55e;">✅ Quota đã được reset! Hãy thử lại.</div>';
            return;
        }

        const hours = Math.floor(ms / (1000 * 60 * 60));
        const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((ms % (1000 * 60)) / 1000);

        const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        container.innerHTML = `
            <div style="padding:20px; text-align:center; background:rgba(239, 68, 68, 0.1); border:1px solid #ef4444; border-radius:12px; margin-top:20px;">
                <h3 style="color:#ef4444; margin:0 0 10px 0;">⚠️ Hết Quota YouTube API</h3>
                <p style="color:var(--mac-text); margin-bottom:5px;">Quota sẽ reset vào 00:00 (Pacific Time)</p>
                <div style="font-size:24px; font-weight:bold; font-family:monospace; color:var(--mac-text);">
                    Reset sau: ${timeStr}
                </div>
            </div>
        `;
    }

    updateTimer(); // Run immediately
    quotaCountdownInterval = setInterval(updateTimer, 1000);
}

function getCachedSearch(query) {
    const cached = ytSearchCache[query];
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        console.log('[Cache] Hit:', query);
        return cached.data;
    }
    return null;
}

function setCachedSearch(query, data) {
    ytSearchCache[query] = { data: data, timestamp: Date.now() };
    const keys = Object.keys(ytSearchCache);
    if (keys.length > 50) delete ytSearchCache[keys[0]];
    localStorage.setItem('ytSearchCache', JSON.stringify(ytSearchCache));
}

// Wrapper for YouTube API fetch with caching
async function ytApiFetch(url, useCache = true) {
    const queryMatch = url.match(/[?&]q=([^&]+)/);
    const cacheKey = queryMatch ? decodeURIComponent(queryMatch[1]) : url;

    if (useCache) {
        const cached = getCachedSearch(cacheKey);
        if (cached) return cached;
    }

    const currentUrl = url.replace(/key=[^&]*/, `key=${encodeURIComponent(ytApiKey)}`);
    const response = await fetch(currentUrl);
    const data = await response.json();

    if (data.error && data.error.errors) {
        const isQuotaError = data.error.errors.some(e =>
            e.reason === 'quotaExceeded' || e.reason === 'dailyLimitExceeded'
        );
        if (isQuotaError) {
            toast('⚠️ Hết quota API hôm nay!');
            startQuotaCountdown();
        }
    }

    if (!data.error && useCache) setCachedSearch(cacheKey, data);
    return data;
}

// Partial response fields (must match fields used in renderYTSearchResults)
const YT_SEARCH_FIELDS = 'items(id,snippet(title,channelTitle,thumbnails(default,medium)))';

// ==========================================
// INTERNAL QUOTA TRACKING (ESTIMATE)
// ==========================================
const YT_QUOTA_LIMIT = 10000;
const YT_QUOTA_COSTS = { search: 100, read: 1, playlistInfo: 3, playlistItems: 3 };

// Load saved quota data
var ytQuotaData = JSON.parse(localStorage.getItem('ytQuotaData') || '{"used": 0, "lastReset": null}');

// Check if quota should reset (new day in PT)
function checkQuotaReset() {
    const now = new Date();
    const ptDateStr = now.toLocaleDateString('en-US', { timeZone: 'America/Los_Angeles' });

    if (ytQuotaData.lastReset !== ptDateStr) {
        ytQuotaData = { used: 0, lastReset: ptDateStr };
        localStorage.setItem('ytQuotaData', JSON.stringify(ytQuotaData));
        console.log('[Quota] Reset for new day:', ptDateStr);
    }
}

function trackQuotaUsage(cost) {
    checkQuotaReset();
    ytQuotaData.used += cost;
    localStorage.setItem('ytQuotaData', JSON.stringify(ytQuotaData));
    updateQuotaDisplay();
}

function getEstimatedQuotaRemaining() {
    checkQuotaReset();
    return Math.max(0, YT_QUOTA_LIMIT - ytQuotaData.used);
}

function updateQuotaDisplay() {
    const remaining = getEstimatedQuotaRemaining();
    const percent = Math.round((remaining / YT_QUOTA_LIMIT) * 100);
    const el = document.getElementById('ytQuotaDisplay');
    if (el) {
        const color = percent > 50 ? '#22c55e' : percent > 20 ? '#f59e0b' : '#ef4444';
        el.innerHTML = `<span style="color:${color};">~${remaining.toLocaleString()}</span>/${YT_QUOTA_LIMIT.toLocaleString()} units`;
    }
}

function buildSearchUrl(query, maxResults = 10) {
    return `https://www.googleapis.com/youtube/v3/search?part=snippet&fields=${encodeURIComponent(YT_SEARCH_FIELDS)}&q=${encodeURIComponent(query)}&type=video&videoCategoryId=10&order=viewCount&maxResults=${maxResults}&key=${ytApiKey}`;
}
var playSource = 'search'; // 'search' | 'favorites' | 'playlist'
var silentAudio = null;
var wakeLock = null;
var ytPlayerReady = false;
var pendingYtLoad = null;

// Load YouTube IFrame API
var tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
var firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

function onYouTubeIframeAPIReady() {
    console.log('YouTube IFrame API Ready');
    initBackgroundAudioSupport();
    if (pendingYtLoad) {
        const req = pendingYtLoad;
        pendingYtLoad = null;
        if (req.type === 'playlist') {
            loadYTPlaylistById(req.id, req.title);
        } else {
            loadYTAudio(req.id, req.title, req.source);
        }
    }
}

// ==========================================
// BACKGROUND AUDIO TRICKS
// ==========================================

// 1. Silent Audio Trick - Keep browser active in background
function initSilentAudio() {
    if (silentAudio) return;

    // Create a silent audio element (base64 encoded silent MP3)
    silentAudio = new Audio('data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA/+M4wAAAAAAAAAAAAEluZm8AAAAPAAAAAwAAAbAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqo//MUZAAAAAGkAAAAAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MUZDsAAAGkAAAAAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV');
    silentAudio.loop = true;
    silentAudio.volume = 0.01;
    console.log('[Background Audio] Silent audio initialized');
}

function startSilentAudio() {
    if (!silentAudio) initSilentAudio();
    silentAudio.play().catch(e => console.log('[Background Audio] Silent audio play failed:', e));
}

function stopSilentAudio() {
    if (silentAudio) {
        silentAudio.pause();
    }
}

// 2. Media Session API - Lock screen controls
function updateMediaSession(title, artist, thumbnail) {
    if (!('mediaSession' in navigator)) {
        console.log('[Background Audio] Media Session API not supported');
        return;
    }

    navigator.mediaSession.metadata = new MediaMetadata({
        title: title || 'YouTube Audio',
        artist: artist || 'Media Search Pro',
        album: 'YouTube',
        artwork: thumbnail ? [
            { src: thumbnail, sizes: '96x96', type: 'image/jpeg' },
            { src: thumbnail.replace('default', 'mqdefault'), sizes: '320x180', type: 'image/jpeg' },
            { src: thumbnail.replace('default', 'hqdefault'), sizes: '480x360', type: 'image/jpeg' }
        ] : []
    });

    // Media Session action handlers
    navigator.mediaSession.setActionHandler('play', () => {
        if (ytPlayer && ytPlayer.playVideo) ytPlayer.playVideo();
    });

    navigator.mediaSession.setActionHandler('pause', () => {
        if (ytPlayer && ytPlayer.pauseVideo) ytPlayer.pauseVideo();
    });

    navigator.mediaSession.setActionHandler('previoustrack', () => {
        playPreviousTrack();
    });

    navigator.mediaSession.setActionHandler('nexttrack', () => {
        playNextTrack();
    });

    // Seek backward 10 seconds
    navigator.mediaSession.setActionHandler('seekbackward', (details) => {
        seekBackward(details?.seekOffset || 10);
    });

    // Seek forward 10 seconds
    navigator.mediaSession.setActionHandler('seekforward', (details) => {
        seekForward(details?.seekOffset || 10);
    });

    console.log('[Background Audio] Media Session updated:', title);
}

// ==========================================
// PLAYBACK NAVIGATION FUNCTIONS
// ==========================================

// Seek backward by seconds (default 10s)
function seekBackward(seconds = 10) {
    if (!ytPlayer || !ytPlayer.getCurrentTime) {
        toast('Player chưa sẵn sàng');
        return;
    }
    const currentTime = ytPlayer.getCurrentTime();
    const newTime = Math.max(0, currentTime - seconds);
    ytPlayer.seekTo(newTime, true);
    toast(`⏪ -${seconds}s`);
}

// Seek forward by seconds (default 10s)
function seekForward(seconds = 10) {
    if (!ytPlayer || !ytPlayer.getCurrentTime || !ytPlayer.getDuration) {
        toast('Player chưa sẵn sàng');
        return;
    }
    const currentTime = ytPlayer.getCurrentTime();
    const duration = ytPlayer.getDuration();
    const newTime = Math.min(duration, currentTime + seconds);
    ytPlayer.seekTo(newTime, true);
    toast(`⏩ +${seconds}s`);
}

// Play previous track from history (skip current song which is at index 0)
function playPreviousTrack() {
    if (ytAudioHistory.length > 1) {
        // Index 0 is current song, index 1 is previous
        const prev = ytAudioHistory[1];
        if (prev) {
            const id = typeof prev === 'string' ? prev : prev.id;
            const title = typeof prev === 'object' ? (prev.title || id) : id;
            loadYTAudio(id, title);
            toast('⏮️ Bài trước');
        }
    } else {
        // If no history, restart current song
        if (ytPlayer && ytPlayer.seekTo) {
            ytPlayer.seekTo(0, true);
            toast('⏮️ Phát lại từ đầu');
        }
    }
}

// Smart auto-play based on playSource
// playSource: 'search' | 'favorites' | 'playlist' | 'history'
// isAutoPlay: true = bài tự kết thúc, false = nhấn nút Next
function playNextTrack(isAutoPlay = false) {
    console.log('[Auto-play] playSource:', playSource, '| isAutoPlay:', isAutoPlay);

    // 1. PLAYLIST: Continue with next song in playlist
    if (playSource === 'playlist' && currentPlaylist && currentPlaylist.videos && currentPlaylist.videos.length > 0) {
        currentPlaylistIndex++;
        if (currentPlaylistIndex >= currentPlaylist.videos.length) {
            currentPlaylistIndex = 0; // Loop back to start
        }
        const video = currentPlaylist.videos[currentPlaylistIndex];
        if (video) {
            loadYTAudio(video.id, video.title, 'playlist');
            toast(`⏭️ ${currentPlaylistIndex + 1}/${currentPlaylist.videos.length} - ${currentPlaylist.name}`);
            return;
        }
    }

    // 2. FAVORITES: Play next in favorites list
    if (playSource === 'favorites' && ytAudioFavorites.length > 0) {
        const currentIndex = ytAudioFavorites.findIndex(item => {
            const id = typeof item === 'string' ? item : item.id;
            return id === currentVideoId;
        });

        let nextIndex;
        if (currentIndex >= 0 && currentIndex < ytAudioFavorites.length - 1) {
            nextIndex = currentIndex + 1;
        } else {
            nextIndex = 0; // Loop back to first
        }

        const next = ytAudioFavorites[nextIndex];
        if (next) {
            const id = typeof next === 'string' ? next : next.id;
            const title = typeof next === 'object' ? (next.title || id) : id;
            loadYTAudio(id, title, 'favorites');
            toast(`⏭️ Yêu thích ${nextIndex + 1}/${ytAudioFavorites.length}`);
            return;
        }
    }

    // 3. SEARCH/HISTORY: Fetch related video from YouTube API
    if (playSource === 'search' || playSource === 'history') {
        toast('🔍 Đang tìm bài liên quan...');
        fetchRelatedVideo(currentVideoId);
    }
}

// Fetch related video using YouTube API (keyword-based since relatedToVideoId is deprecated)
// Use video title keywords + exclude recently played videos
var recentlyPlayedIds = []; // Track to avoid repeating

async function fetchRelatedVideo(videoId) {
    if (!ytApiKey) {
        toast('⚠️ Cần API Key YouTube để tìm bài liên quan');
        return;
    }

    // Add current video to recently played
    if (!recentlyPlayedIds.includes(videoId)) {
        recentlyPlayedIds.push(videoId);
        if (recentlyPlayedIds.length > 20) recentlyPlayedIds.shift(); // Keep last 20
    }

    // Extract keywords from title - be smarter about it
    let searchQuery = '';
    if (currentVideoTitle) {
        // Clean title: remove common noise words, special chars, numbers
        searchQuery = currentVideoTitle
            .replace(/[\[\]【】\(\)（）\|｜\-－""''\"\']/g, ' ')
            .replace(/official|video|mv|lyric|lyrics|audio|hd|4k|full|remix|cover|karaoke|vietsub|engsub|sub|viet|eng/gi, '')
            .replace(/\d{4}/g, '') // Remove years like 2024, 2025
            .split(' ')
            .filter(w => w.length > 1 && !/^\d+$/.test(w)) // Keep words > 1 char, no pure numbers
            .slice(0, 5) // Take more keywords for better matching
            .join(' ')
            .trim();
    }

    if (!searchQuery || searchQuery.length < 3) {
        // Fallback: use first few words of title as-is
        searchQuery = currentVideoTitle.split(' ').slice(0, 3).join(' ');
    }

    console.log('[Related] Searching with keywords:', searchQuery);

    try {
        // Search for music videos sorted by view count (most popular)
        const response = await fetch(
            `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(searchQuery)}&type=video&videoCategoryId=10&order=viewCount&maxResults=25&key=${ytApiKey}`
        );


        const data = await response.json();

        if (data.error) {
            console.error('[Related] API Error:', data.error);
            toast('Lỗi API: ' + (data.error.message || 'Unknown'));
            return;
        }

        if (data.items && data.items.length > 0) {
            processRelatedVideos(data.items);
        } else {
            // Retry with simpler query (first 2 words + "music")
            console.log('[Related] No results, retrying with simpler query...');
            const simpleQuery = currentVideoTitle.split(' ').slice(0, 2).join(' ') + ' music';

            const retryResponse = await fetch(
                `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(simpleQuery)}&type=video&videoCategoryId=10&order=viewCount&maxResults=15&key=${ytApiKey}`
            );
            const retryData = await retryResponse.json();

            if (retryData.items && retryData.items.length > 0) {
                processRelatedVideos(retryData.items);
            } else {
                toast('Không tìm được bài liên quan');
            }
        }
    } catch (err) {
        console.error('[Related] Error:', err);
        toast('Lỗi tìm bài liên quan');
    }
}

function processRelatedVideos(items) {
    // Filter out recently played videos
    const availableVideos = items.filter(item =>
        item.id.videoId && !recentlyPlayedIds.includes(item.id.videoId)
    );

    if (availableVideos.length > 0) {
        // Pick random from available
        const randomIndex = Math.floor(Math.random() * Math.min(5, availableVideos.length));
        const video = availableVideos[randomIndex];

        console.log('[Related] Playing:', video.snippet.title);
        loadYTAudio(video.id.videoId, video.snippet.title, 'search');
        toast('⏭️ Bài liên quan');
    } else {
        // All results were recently played, clear history and try again
        console.log('[Related] All videos recently played, clearing history');
        recentlyPlayedIds = [currentVideoId];
        const randomIndex = Math.floor(Math.random() * Math.min(5, items.length));
        const video = items[randomIndex];
        if (video.id.videoId) {
            loadYTAudio(video.id.videoId, video.snippet.title, 'search');
            toast('⏭️ Bài liên quan (Replay)');
        }
    }
}


// Track page tokens for pagination
var trendingPageTokens = { VN: '', US: '' };
var trendingSearchIndex = { VN: 0, US: 0 };

// Fallback search queries when trending exhausted
const FALLBACK_SEARCHES = {
    VN: ['nhạc trẻ hay nhất 2026', 'nhạc remix 2026', 'ballad việt nam', 'rap việt hot', 'nhạc EDM việt', 'acoustic cover việt', 'nhạc chill 2026', 'top hits vpop', 'nhạc tiktok trending', 'nhạc buồn hay'],
    US: ['top hits 2026', 'pop music 2026', 'hip hop trending', 'EDM hits', 'acoustic covers', 'R&B songs 2026', 'rock music hits', 'indie music', 'workout music', 'chill vibes playlist']
};

async function fetchTrendingKeywords(regionCode = 'VN') {
    if (!ytApiKey) {
        openYTApiConfig('⚠️ Cần YouTube Data API v3 Key để tải Trending. Hoặc dán trực tiếp link video/playlist YouTube vào ô phía trên để phát ngay.');
        toast('⚠️ Cần YouTube Data API Key để tải Trending');
        return;
    }

    const regionName = regionCode === 'VN' ? 'Việt Nam' : 'Quốc tế';

    try {
        let response;
        let isSearchFallback = false;

        // Try trending first if not exhausted
        if (trendingPageTokens[regionCode] !== 'EXHAUSTED') {
            toast(`🔥 Đang tải Trending (${regionName})...`);
            let apiUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet&chart=mostPopular&regionCode=${regionCode}&videoCategoryId=10&maxResults=20&key=${ytApiKey}`;
            if (trendingPageTokens[regionCode]) {
                apiUrl += `&pageToken=${trendingPageTokens[regionCode]}`;
            }
            response = await ytApiFetch(apiUrl, false);

            if (response.nextPageToken) {
                trendingPageTokens[regionCode] = response.nextPageToken;
            } else {
                trendingPageTokens[regionCode] = 'EXHAUSTED';
            }
        } else {
            // Fallback: Use search API
            isSearchFallback = true;
            const searchQueries = FALLBACK_SEARCHES[regionCode] || FALLBACK_SEARCHES.US;
            const queryIndex = trendingSearchIndex[regionCode] % searchQueries.length;
            const searchQuery = searchQueries[queryIndex];
            trendingSearchIndex[regionCode]++;

            toast(`🔍 Tìm: "${searchQuery}"...`);

            const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&q=${encodeURIComponent(searchQuery)}&maxResults=15&regionCode=${regionCode}&key=${ytApiKey}`;
            response = await ytApiFetch(searchUrl, false);
        }

        if (response.error) {
            const msg = response.error.message || 'Unknown error';
            showYTSearchNotice(`❌ Lỗi YouTube API: ${msg}`, true);
            toast('Lỗi API: ' + msg);
            return;
        }

        if (response.items && response.items.length > 0) {
            const existingKeywords = JSON.parse(localStorage.getItem('ytSearchKeywords') || '[]');
            const existingSet = new Set(existingKeywords.map(k => k.toLowerCase()));
            const newKeywords = [];

            response.items.forEach(item => {
                let title = item.snippet.title;
                title = title.replace(/[\[\(].*?[\]\)]/g, '');
                title = title.replace(/Official|Video|Music|MV|4K|HD|Cover|Remix|Lyric|Lyrics/gi, '');
                title = title.trim();
                title = title.replace(/^[\s\|\-\.]+|[\s\|\-\.]+$/g, '');

                if (title.length > 2 && title.length < 40 && !existingSet.has(title.toLowerCase())) {
                    newKeywords.push(title);
                    existingSet.add(title.toLowerCase());
                }
            });

            if (newKeywords.length > 0) {
                ytSearchKeywords = [...newKeywords, ...existingKeywords].slice(0, 40);
                localStorage.setItem('ytSearchKeywords', JSON.stringify(ytSearchKeywords));
                renderYTKeywordHistory();
                const source = isSearchFallback ? 'tìm kiếm' : 'Trending';
                toast(`✅ +${newKeywords.length} từ khóa từ ${source}!`);
            } else if (isSearchFallback) {
                toast(`🔄 Thử tìm kiếm khác...`);
                setTimeout(() => fetchTrendingKeywords(regionCode), 300);
            } else {
                toast(`ℹ️ Hết trending, chuyển sang tìm kiếm...`);
            }
        }
    } catch (e) {
        console.error('Trending fetch error:', e);
        toast('Lỗi khi tải');
    }
}







// 3. Wake Lock API - Prevent screen from turning off (optional)
async function requestWakeLock() {
    if (!('wakeLock' in navigator)) {
        console.log('[Background Audio] Wake Lock API not supported');
        return;
    }

    try {
        wakeLock = await navigator.wakeLock.request('screen');
        console.log('[Background Audio] Wake Lock acquired');

        wakeLock.addEventListener('release', () => {
            console.log('[Background Audio] Wake Lock released');
        });
    } catch (err) {
        console.log('[Background Audio] Wake Lock error:', err.message);
    }
}

function releaseWakeLock() {
    if (wakeLock) {
        wakeLock.release();
        wakeLock = null;
    }
}

// Re-acquire wake lock on visibility change
document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'visible' && ytPlayer && ytPlayer.getPlayerState && ytPlayer.getPlayerState() === 1) {
        await requestWakeLock();
    }
});

// Initialize background audio support
function initBackgroundAudioSupport() {
    initSilentAudio();
    console.log('[Background Audio] Support initialized');
}

// Start all background audio tricks when playing
function enableBackgroundPlayback(title, videoId) {
    startSilentAudio();
    const thumbnail = `https://img.youtube.com/vi/${videoId}/default.jpg`;
    updateMediaSession(title, 'YouTube', thumbnail);
    requestWakeLock();

    // Update playback state
    if ('mediaSession' in navigator) {
        navigator.mediaSession.playbackState = 'playing';
    }
}

// Stop all background audio tricks when paused/stopped
function disableBackgroundPlayback() {
    stopSilentAudio();
    releaseWakeLock();

    if ('mediaSession' in navigator) {
        navigator.mediaSession.playbackState = 'paused';
    }
}


function _escYtHtml(str) {
    if (typeof escapeHtml === 'function') return escapeHtml(str);
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function updateYTApiKeyBadge() {
    const badge = document.getElementById('ytApiKeyBadge');
    const stored = (ytApiKey || localStorage.getItem('ytApiKey') || '').trim();
    if (!badge) return;
    if (stored) {
        badge.textContent = '✅ Đã có key';
        badge.style.background = '#dcfce7';
        badge.style.color = '#166534';
    } else {
        badge.textContent = '⚠️ Chưa có key';
        badge.style.background = '#fef3c7';
        badge.style.color = '#92400e';
    }
}

function openYTApiConfig(noticeText = '') {
    const body = document.getElementById('ytApiConfigBody');
    if (body) body.style.display = 'block';
    const input = document.getElementById('ytApiKey');
    if (input) input.focus();
    if (noticeText) {
        showYTSearchNotice(noticeText, false, document.getElementById('ytAudioInput')?.value.trim() || '');
    }
}

function showYTSearchNotice(message, isError = false, rawQuery = '') {
    const container = document.getElementById('ytSearchResults');
    if (!container) return;
    const ytSearchLink = rawQuery
        ? `https://www.youtube.com/results?search_query=${encodeURIComponent(rawQuery)}`
        : 'https://www.youtube.com/';
    container.innerHTML = `
        <div class="yt-api-notice${isError ? ' error' : ''}">
            <div>${_escYtHtml(message)}</div>
            <div class="yt-api-notice-actions">
                <a class="studio-btn-sm" href="${ytSearchLink}" target="_blank" rel="noopener noreferrer">🔎 Mở tìm trên YouTube ↗</a>
                <a class="studio-btn-sm" href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener noreferrer">🔑 Tạo YouTube API v3 Key ↗</a>
                <button type="button" class="studio-btn-sm" onclick="document.getElementById('ytSearchResults').innerHTML=''">✕ Đóng</button>
            </div>
        </div>
    `;
}

function saveYTApiKey() {
    const inputEl = document.getElementById('ytApiKey');
    const statusEl = document.getElementById('ytApiKeyStatus');
    const key = (inputEl ? inputEl.value : '').trim();
    if (key) {
        ytApiKey = key;
        localStorage.setItem('ytApiKey', key);
        updateYTApiKeyBadge();
        toast('Đã lưu YouTube API Key!', 'success');
        if (statusEl) {
            statusEl.style.display = 'block';
            statusEl.style.color = '#166534';
            statusEl.textContent = '💾 Đã lưu key! Bạn có thể bấm "🧪 Kiểm tra" để xác nhận key hoạt động với YouTube Data API v3.';
        }

        const bodyEl = document.getElementById('ytApiConfigBody');
        if (bodyEl) bodyEl.style.display = 'none';

        if (typeof GDriveSync !== 'undefined' && typeof GDriveSync.autoSync === 'function') {
            GDriveSync.autoSync();
        } else if (typeof autoSyncToDrive === 'function') {
            autoSyncToDrive();
        }
    } else {
        toast('Vui lòng nhập YouTube Data API v3 Key', 'error');
    }
}

function clearYTApiKey() {
    ytApiKey = '';
    localStorage.removeItem('ytApiKey');
    const inputEl = document.getElementById('ytApiKey');
    const statusEl = document.getElementById('ytApiKeyStatus');
    if (inputEl) inputEl.value = '';
    if (statusEl) {
        statusEl.style.display = 'none';
        statusEl.textContent = '';
    }
    updateYTApiKeyBadge();
    toast('🗑️ Đã xóa YouTube API Key');
}

async function testYTApiKey() {
    const inputEl = document.getElementById('ytApiKey');
    const statusEl = document.getElementById('ytApiKeyStatus');
    const key = (inputEl?.value || ytApiKey || localStorage.getItem('ytApiKey') || '').trim();
    if (!key) {
        if (statusEl) {
            statusEl.style.display = 'block';
            statusEl.style.color = '#dc2626';
            statusEl.textContent = '⚠️ Vui lòng dán YouTube Data API v3 Key trước khi kiểm tra.';
        }
        return;
    }
    if (statusEl) {
        statusEl.style.display = 'block';
        statusEl.style.color = '#1d4ed8';
        statusEl.textContent = '⏳ Đang kiểm tra key với YouTube Data API v3...';
    }
    try {
        const res = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=id&chart=mostPopular&regionCode=VN&maxResults=1&key=${encodeURIComponent(key)}`);
        const data = await res.json();
        if (res.ok && data.items) {
            ytApiKey = key;
            localStorage.setItem('ytApiKey', key);
            updateYTApiKeyBadge();
            if (statusEl) {
                statusEl.style.color = '#166534';
                statusEl.textContent = '✅ Key hợp lệ và đã bật YouTube Data API v3! Tự động lưu thành công.';
            }
            toast('✅ YouTube API Key hoạt động tốt!', 'success');
        } else {
            const reason = data?.error?.message || `HTTP ${res.status}`;
            if (statusEl) {
                statusEl.style.color = '#dc2626';
                statusEl.textContent = `❌ Key lỗi: ${reason}`;
            }
        }
    } catch (err) {
        if (statusEl) {
            statusEl.style.color = '#dc2626';
            statusEl.textContent = `❌ Lỗi mạng khi kiểm tra: ${err.message}`;
        }
    }
}

// Populate API Key field on load (keep toggle header accessible!)
document.addEventListener('DOMContentLoaded', () => {
    const inputEl = document.getElementById('ytApiKey');
    const storedKey = (ytApiKey || localStorage.getItem('ytApiKey') || '').trim();
    if (storedKey) {
        ytApiKey = storedKey;
        if (inputEl) inputEl.value = storedKey;
    } else {
        const bodyEl = document.getElementById('ytApiConfigBody');
        if (bodyEl) bodyEl.style.display = 'none';
    }
    updateYTApiKeyBadge();
});

// Mood-based music search queries
const MOOD_QUERIES = {
    chill: ['nhạc chill lofi', 'nhạc acoustic nhẹ nhàng', 'nhạc thư giãn 2026', 'cafe music vietnam'],
    sad: ['nhạc buồn tâm trạng', 'ballad việt buồn', 'nhạc thất tình hay nhất', 'sad songs vietnamese'],
    happy: ['nhạc vui nhộn', 'nhạc tiktok vui', 'nhạc edm sôi động', 'happy vietnamese songs'],
    workout: ['nhạc tập gym', 'workout music vietnam', 'nhạc chạy bộ sôi động', 'EDM remix việt'],
    party: ['nhạc quẩy remix', 'nhạc bar club việt', 'EDM việt remix 2026', 'nhạc sàn hay'],
    focus: ['nhạc tập trung học bài', 'study music lofi', 'nhạc làm việc hiệu quả', 'focus music'],
    sleep: ['nhạc ru ngủ', 'nhạc piano nhẹ nhàng', 'relaxing sleep music', 'nhạc ngủ sâu']
};
var moodQueryIndex = { chill: 0, sad: 0, happy: 0, workout: 0, party: 0, focus: 0, sleep: 0 };

async function searchByMood(mood) {
    if (!ytApiKey) {
        openYTApiConfig('⚠️ Tính năng Mood DJ cần YouTube Data API v3 Key để tìm nhạc tự động. Bạn vẫn có thể dán link video/playlist YouTube vào ô phía trên để phát ngay không cần key.');
        toast('⚠️ Cần YouTube API Key để tìm theo mood');
        return;
    }

    const queries = MOOD_QUERIES[mood] || MOOD_QUERIES.chill;
    const queryIndex = moodQueryIndex[mood] % queries.length;
    const searchQuery = queries[queryIndex];
    moodQueryIndex[mood]++;

    const moodNames = { chill: 'Chill', sad: 'Buồn', happy: 'Vui', workout: 'Workout', party: 'Party', focus: 'Focus', sleep: 'Sleep' };
    toast(`🎧 Đang tìm nhạc ${moodNames[mood]}...`);

    try {
        const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&fields=${encodeURIComponent(YT_SEARCH_FIELDS)}&type=video&videoCategoryId=10&q=${encodeURIComponent(searchQuery)}&maxResults=10&key=${ytApiKey}`;
        const response = await ytApiFetch(searchUrl, true);

        if (response.error) {
            const msg = response.error.message || 'Unknown error';
            showYTSearchNotice(`❌ Lỗi YouTube API: ${msg}`, true, searchQuery);
            toast('Lỗi: ' + msg);
            return;
        }

        if (response.items && response.items.length > 0) {
            renderYTSearchResults(response.items);
            const firstItem = response.items[0];
            const videoId = firstItem.id?.videoId || firstItem.id;
            const title = firstItem.snippet?.title || videoId;
            loadYTAudio(videoId, title);
            toast(`✅ Đang phát: ${moodNames[mood]} mix`);
        } else {
            toast('Không tìm thấy kết quả');
        }
    } catch (e) {
        console.error('Mood search error:', e);
        toast('Lỗi khi tìm kiếm');
    }
}

function handleYTSearch() {
    const input = document.getElementById('ytAudioInput').value.trim();
    if (!input) {
        toast('ℹ️ Nhập từ khóa hoặc dán link YouTube...');
        return;
    }

    // 1. Check if input is a direct video URL or 11-char ID (works with ZERO API key)
    const videoId = extractVideoId(input);
    if (videoId) {
        loadYTAudio(videoId);
        return;
    }

    // 2. Check if input is a direct Playlist URL (works with ZERO API key)
    const playlistId = extractPlaylistIdFromInput(input);
    if (playlistId) {
        loadYTPlaylistById(playlistId);
        return;
    }

    // 3. Keyword search requires YouTube Data API v3 Key
    if (!ytApiKey) {
        openYTApiConfig(`⚠️ Tìm kiếm theo từ khóa "${input}" cần YouTube Data API v3 Key (khác Gemini Key). Bạn có thể mở tìm trên YouTube bằng nút dưới rồi dán link video vào đây để phát ngay không cần key!`);
        toast('⚠️ Cần YouTube API Key để tìm từ khóa (hoặc dán link trực tiếp)', 'warning');
        return;
    }

    searchYoutubeVideo(input);
}

function extractVideoId(input) {
    if (!input) return null;
    if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;
    try {
        if (/^https?:\/\//i.test(input)) {
            const u = new URL(input);
            const host = u.hostname.replace(/^www\.|^m\.|^music\./, '').toLowerCase();
            if (host === 'youtu.be') {
                const seg = u.pathname.split('/').filter(Boolean)[0];
                if (seg && /^[a-zA-Z0-9_-]{11}$/.test(seg)) return seg;
            }
            if (host === 'youtube.com' || host.endsWith('.youtube.com')) {
                const v = u.searchParams.get('v');
                if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
                const pathMatch = u.pathname.match(/^\/(?:shorts|embed|live|v)\/([a-zA-Z0-9_-]{11})/);
                if (pathMatch) return pathMatch[1];
            }
        }
    } catch (e) { /* fallback to regex */ }
    const patterns = [
        /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/(?:embed|shorts|live|v)\/)([a-zA-Z0-9_-]{11})/
    ];
    for (const pattern of patterns) {
        const match = input.match(pattern);
        if (match) return match[1];
    }
    return null;
}

function extractPlaylistIdFromInput(input) {
    if (!input) return null;
    try {
        if (/^https?:\/\//i.test(input)) {
            const u = new URL(input);
            const list = u.searchParams.get('list');
            if (list && /^[a-zA-Z0-9_-]{10,}$/.test(list)) return list;
        }
    } catch (e) { /* ignore */ }
    const m = input.match(/[?&]list=([a-zA-Z0-9_-]{10,})/);
    return m ? m[1] : null;
}

// Use YouTube Data API to search (with 1h cache + partial response)
async function searchYoutubeVideo(keyword) {
    toast('Đang tìm kiếm trên YouTube...');

    saveSearchKeyword(keyword);

    const wasCached = !!getCachedSearch(keyword);
    const url = buildSearchUrl(keyword, 10);

    try {
        const data = await ytApiFetch(url, true);

        if (!wasCached) {
            trackQuotaUsage(YT_QUOTA_COSTS.search);
        }

        if (data.items) {
            renderYTSearchResults(data.items);
        } else if (data.error) {
            const isQuotaError = data.error.errors?.some(e =>
                e.reason === 'quotaExceeded' || e.reason === 'dailyLimitExceeded'
            );
            if (isQuotaError) {
                toast('⚠️ Hết quota API hôm nay!');
                startQuotaCountdown();
            } else {
                const msg = data.error.message || 'Lỗi YouTube Data API v3';
                openYTApiConfig();
                showYTSearchNotice(`❌ YouTube API báo lỗi: ${msg}`, true, keyword);
                toast('Lỗi YouTube API: ' + msg, 'error');
            }
        } else {
            toast('Không tìm thấy kết quả', 'error');
        }
    } catch (err) {
        console.error(err);
        showYTSearchNotice(`❌ Lỗi kết nối YouTube API: ${err.message}`, true, keyword);
        toast('Lỗi kết nối YouTube API', 'error');
    }
}

// Save search keyword to history
function saveSearchKeyword(keyword) {
    if (!keyword || keyword.trim().length < 2) return;

    const trimmed = keyword.trim();

    // Remove duplicates
    ytSearchKeywords = ytSearchKeywords.filter(k => k.toLowerCase() !== trimmed.toLowerCase());

    // Add to front
    ytSearchKeywords.unshift(trimmed);

    // Keep last 20
    ytSearchKeywords = ytSearchKeywords.slice(0, 20);

    localStorage.setItem('ytSearchKeywords', JSON.stringify(ytSearchKeywords));
    renderYTKeywordHistory();
}

// Render keyword history as pills
// Render keyword history as pills
function renderYTKeywordHistory() {
    // Refresh from localStorage (important for Drive sync)
    ytSearchKeywords = JSON.parse(localStorage.getItem('ytSearchKeywords') || '[]');

    const container = document.getElementById('ytKeywordHistory');
    if (!container) return;

    // Update count badge
    const countEl = document.getElementById('ytKeywordsCount');
    if (countEl) countEl.textContent = ytSearchKeywords.length;

    if (ytSearchKeywords.length === 0) {
        container.innerHTML = '<div style="color:var(--mac-text-secondary); font-style:italic; width:100%; text-align:center; padding:20px;">Chưa có từ khóa tìm kiếm</div>';
        return;
    }

    container.innerHTML = ytSearchKeywords.map(keyword => `
        <span class="keyword-pill" style="display:inline-flex; align-items:center; gap:6px; padding:6px 12px; background:var(--mac-bg); border:1px solid var(--mac-border); border-radius:20px; font-size:13px; color:var(--mac-text); transition:all 0.2s;">
            <span onclick="searchFromKeyword('${keyword.replace(/'/g, "\\'")}')" style="cursor:pointer;" 
                  onmouseover="this.parentElement.style.background='var(--mac-accent)'; this.parentElement.style.color='white';"
                  onmouseout="this.parentElement.style.background='var(--mac-bg)'; this.parentElement.style.color='var(--mac-text)';">
                ${keyword}
            </span>
            <span onclick="deleteYTKeyword('${keyword.replace(/'/g, "\\'")}')" 
                  style="cursor:pointer; font-size:14px; opacity:0.6; padding-left:4px; border-left:1px solid var(--mac-border); display:flex; align-items:center;"
                  onmouseover="this.style.opacity='1'; this.style.color='#ef4444';"
                  onmouseout="this.style.opacity='0.6'; this.style.color='inherit';">
                ×
            </span>
        </span>
    `).join('');
}

// Delete individual keyword
function deleteYTKeyword(keyword) {
    event.stopPropagation(); // Prevent search trigger
    ytSearchKeywords = ytSearchKeywords.filter(k => k !== keyword);
    localStorage.setItem('ytSearchKeywords', JSON.stringify(ytSearchKeywords));
    renderYTKeywordHistory();

    // Auto sync
    if (typeof autoSyncToDrive === 'function') {
        autoSyncToDrive();
    }
}

// Toggle collapsible sections
function toggleYtSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.toggle('collapsed');
        // Save state to localStorage
        const collapsed = JSON.parse(localStorage.getItem('ytSectionCollapsed') || '{}');
        collapsed[sectionId] = section.classList.contains('collapsed');
        localStorage.setItem('ytSectionCollapsed', JSON.stringify(collapsed));
    }
}

// Restore collapsed states on load
function restoreYtSectionStates() {
    const collapsed = JSON.parse(localStorage.getItem('ytSectionCollapsed') || '{}');
    Object.keys(collapsed).forEach(id => {
        const section = document.getElementById(id);
        if (section && collapsed[id]) {
            section.classList.add('collapsed');
        }
    });
}

// Search from keyword pill click
function searchFromKeyword(keyword) {
    const input = document.getElementById('ytAudioInput');
    if (input) input.value = keyword;
    searchYoutubeVideo(keyword);
}

// Clear keyword history
function clearYtKeywordHistory() {
    if (confirm('Xóa toàn bộ lịch sử từ khóa tìm kiếm?')) {
        ytSearchKeywords = [];
        localStorage.setItem('ytSearchKeywords', '[]');
        renderYTKeywordHistory();
    }
}


function renderYTSearchResults(items) {
    const container = document.getElementById('ytSearchResults');
    if (!container) return;
    if (!Array.isArray(items) || items.length === 0) {
        container.innerHTML = '<div style="padding:14px; text-align:center; color:var(--mac-text-secondary);">Không có kết quả phù hợp.</div>';
        return;
    }
    container.innerHTML = items.map(item => {
        const videoId = item?.id?.videoId || (typeof item?.id === 'string' ? item.id : '');
        if (!videoId) return '';
        const title = item?.snippet?.title || videoId;
        const channel = item?.snippet?.channelTitle || '';
        const thumb = item?.snippet?.thumbnails?.medium?.url
            || item?.snippet?.thumbnails?.default?.url
            || `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
        return `
    <div class="yt-search-result-item" 
         data-id="${_escYtHtml(videoId)}" 
         data-title="${_escYtHtml(title)}"
         onclick="loadYTAudio(this.getAttribute('data-id'), this.getAttribute('data-title'))">
        <img src="${_escYtHtml(thumb)}" class="yt-thumb" alt="${_escYtHtml(title)}">
        <div class="yt-info">
            <div class="yt-title">${_escYtHtml(title)}</div>
            ${channel ? `<div class="yt-channel">${_escYtHtml(channel)}</div>` : ''}
        </div>
    </div>
    `;
    }).join('');
}

function _setYtPlayerStatus(htmlMessage, isVisible = true) {
    const el = document.getElementById('ytPlayerStatus');
    if (!el) return;
    if (!isVisible || !htmlMessage) {
        el.style.display = 'none';
        el.innerHTML = '';
        return;
    }
    el.style.display = 'block';
    el.innerHTML = htmlMessage;
}

function _mountFallbackEmbedIframe(videoId, playlistId) {
    const holder = document.getElementById('ytAudioPlayer');
    if (!holder) return;
    const src = playlistId
        ? `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(playlistId)}&autoplay=1`
        : `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1`;
    holder.innerHTML = `<iframe width="100%" height="225" src="${src}" title="YouTube Player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="border-radius:10px;"></iframe>`;
}

function loadYTPlaylistById(playlistId, title = '') {
    if (!playlistId) return;
    playSource = 'playlist';
    const resultsEl = document.getElementById('ytSearchResults');
    if (resultsEl) resultsEl.innerHTML = '';
    const playerContainer = document.getElementById('ytPlayerContainer');
    if (playerContainer) playerContainer.style.display = 'block';
    const titleEl = document.getElementById('ytCurrentTitle');
    if (titleEl) titleEl.textContent = title || `Playlist: ${playlistId}`;
    _setYtPlayerStatus('', false);

    if (typeof YT === 'undefined' || !YT.Player) {
        pendingYtLoad = { type: 'playlist', id: playlistId, title };
        _setYtPlayerStatus('<div class="yt-player-error-banner">⏳ Đang tải trình phát YouTube...</div>');
        setTimeout(() => {
            if (pendingYtLoad && pendingYtLoad.id === playlistId) {
                pendingYtLoad = null;
                _mountFallbackEmbedIframe('', playlistId);
                _setYtPlayerStatus('', false);
            }
        }, 4000);
        return;
    }

    if (ytPlayer && ytPlayerReady && typeof ytPlayer.loadPlaylist === 'function') {
        ytPlayer.loadPlaylist({ list: playlistId, listType: 'playlist' });
    } else {
        ytPlayerReady = false;
        const pVars = {
            autoplay: 1, controls: 1, modestbranding: 1, rel: 0,
            enablejsapi: 1, listType: 'playlist', list: playlistId
        };
        if (location.protocol.startsWith('http')) pVars.origin = location.origin;
        ytPlayer = new YT.Player('ytAudioPlayer', {
            height: '225',
            width: '100%',
            playerVars: pVars,
            events: {
                onReady: onYTPlayerReady,
                onStateChange: onYTPlayerStateChange,
                onError: onYTPlayerError
            }
        });
    }
    toast('▶️ Đang mở YouTube Playlist!');
}

function loadYTAudio(videoId, title = '', source = 'search') {
    if (!videoId) return;

    playSource = source;

    if (source !== 'playlist') {
        currentPlaylist = null;
        currentPlaylistIndex = -1;
    }

    const resultsEl = document.getElementById('ytSearchResults');
    if (resultsEl) resultsEl.innerHTML = '';

    const playerContainer = document.getElementById('ytPlayerContainer');
    if (playerContainer) playerContainer.style.display = 'block';

    const titleEl = document.getElementById('ytCurrentTitle');
    if (titleEl) titleEl.textContent = title ? title : `Playing: ${videoId}`;

    _setYtPlayerStatus('', false);

    currentVideoId = videoId;
    currentVideoTitle = title || videoId;

    updateFavoriteButton(checkIfFavorite(videoId));
    addToYTHistory(videoId, title);

    if (typeof YT === 'undefined' || !YT.Player) {
        pendingYtLoad = { type: 'video', id: videoId, title, source };
        _setYtPlayerStatus('<div class="yt-player-error-banner">⏳ Đang tải trình phát YouTube...</div>');
        setTimeout(() => {
            if (pendingYtLoad && pendingYtLoad.id === videoId) {
                pendingYtLoad = null;
                _mountFallbackEmbedIframe(videoId, '');
                _setYtPlayerStatus('', false);
            }
        }, 4000);
        return;
    }

    if (ytPlayer && ytPlayerReady && typeof ytPlayer.loadVideoById === 'function') {
        ytPlayer.loadVideoById(videoId);
        if (typeof ytPlayer.playVideo === 'function') ytPlayer.playVideo();
    } else if (ytPlayer && !ytPlayerReady) {
        pendingYtLoad = { type: 'video', id: videoId, title, source };
    } else {
        ytPlayerReady = false;
        const pVars = {
            autoplay: 1,
            controls: 1,
            modestbranding: 1,
            rel: 0,
            enablejsapi: 1
        };
        if (location.protocol.startsWith('http')) {
            pVars.origin = location.origin;
        }
        ytPlayer = new YT.Player('ytAudioPlayer', {
            height: '225',
            width: '100%',
            videoId: videoId,
            playerVars: pVars,
            events: {
                'onReady': onYTPlayerReady,
                'onStateChange': onYTPlayerStateChange,
                'onError': onYTPlayerError
            }
        });
    }

    enableBackgroundPlayback(currentVideoTitle, currentVideoId);
}


function closeYtPlayer() {
    if (ytPlayer && ytPlayer.stopVideo) ytPlayer.stopVideo();
    document.getElementById('ytPlayerContainer').style.display = 'none';
    disableBackgroundPlayback();
}

// ==========================================
// CINEMA MODE
// ==========================================
let cinemaMode = false;
let cinemaState = {
    pendingRestore: false,
    currentTime: 0,
    wasPlaying: false,
    videoId: null
};
let cinemaSettings = JSON.parse(localStorage.getItem('cinemaSettings') || '{"opacity":0.85,"atmosphere":true}');

function toggleCinemaMode() {
    if (cinemaMode) {
        exitCinemaMode();
    } else {
        enterCinemaMode();
    }
}

function enterCinemaMode() {
    const playerElement = document.getElementById('ytAudioPlayer');
    // Check if player exists and is either an iframe (loaded) or contains one
    if (!playerElement || (playerElement.tagName !== 'IFRAME' && !playerElement.querySelector('iframe'))) {
        toast('Vui lòng phát nhạc trước khi bật Cinema Mode');
        return;
    }

    // Save playback state
    if (ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
        cinemaState.currentTime = ytPlayer.getCurrentTime();
        const state = ytPlayer.getPlayerState();
        cinemaState.wasPlaying = (state === 1 || state === 3); // Playing or buffering
        cinemaState.videoId = currentVideoId; // Save current video ID
        cinemaState.pendingRestore = true;
    }

    // Create cinema container if not exists
    let cinemaContainer = document.getElementById('cinemaContainer');
    if (!cinemaContainer) {
        cinemaContainer = document.createElement('div');
        cinemaContainer.id = 'cinemaContainer';
        cinemaContainer.innerHTML = `
            <div class="cinema-backdrop" id="cinemaBackdrop"></div>
            <div class="cinema-content">
                <div class="cinema-title" id="cinemaTitleText">${currentVideoTitle || 'Now Playing'}</div>
                <div class="cinema-player-wrapper" id="cinemaPlayerWrapper"></div>
                <div class="cinema-controls">
                    <button onclick="playPreviousTrack()">⏮️ Trước</button>
                    <button onclick="seekBackward()">⏪ -10s</button>
                    <button onclick="seekForward()">⏩ +10s</button>
                    <button onclick="playNextTrack()">⏭️ Sau</button>
                    <button class="cinema-exit-btn" onclick="exitCinemaMode()">✕ Thoát</button>
                </div>
                <div class="cinema-settings">
                    <div class="cinema-setting-item">
                        <span>🌙 Độ tối:</span>
                        <input type="range" id="cinemaOpacitySlider" min="50" max="100" value="${cinemaSettings.opacity * 100}"
                               onchange="updateCinemaOpacity(this.value)">
                        <span id="cinemaOpacityValue">${Math.round(cinemaSettings.opacity * 100)}%</span>
                    </div>
                    <div class="cinema-setting-item">
                        <input type="checkbox" id="cinemaAtmosphereToggle" ${cinemaSettings.atmosphere ? 'checked' : ''}
                               onchange="toggleCinemaAtmosphere(this.checked)">
                        <span>✨ Atmosphere Glow</span>
                    </div>
                </div>
                <div style="color:rgba(255,255,255,0.5); font-size:12px; margin-top:10px;">Click vào nền tối hoặc nhấn ESC để thoát</div>
            </div>
        `;
        document.body.appendChild(cinemaContainer);

        // Click backdrop to exit
        document.getElementById('cinemaBackdrop').onclick = exitCinemaMode;
    }

    // Update title
    document.getElementById('cinemaTitleText').textContent = currentVideoTitle || 'Now Playing';

    // Move player element into cinema wrapper
    const cinemaWrapper = document.getElementById('cinemaPlayerWrapper');
    cinemaWrapper.appendChild(playerElement);

    // Apply atmosphere glow
    if (cinemaSettings.atmosphere) {
        cinemaWrapper.classList.add('atmosphere-glow');
    } else {
        cinemaWrapper.classList.remove('atmosphere-glow');
    }

    // Show cinema container
    cinemaContainer.style.display = 'flex';
    document.getElementById('cinemaBackdrop').style.background = `rgba(0,0,0,${cinemaSettings.opacity})`;

    cinemaMode = true;
    document.addEventListener('keydown', handleCinemaEscape);
    toast('🎬 Cinema Mode bật');
}

function updateCinemaOpacity(value) {
    const opacity = value / 100;
    cinemaSettings.opacity = opacity;
    localStorage.setItem('cinemaSettings', JSON.stringify(cinemaSettings));

    const backdrop = document.getElementById('cinemaBackdrop');
    if (backdrop) {
        backdrop.style.background = `rgba(0,0,0,${opacity})`;
    }
    const valueEl = document.getElementById('cinemaOpacityValue');
    if (valueEl) valueEl.textContent = value + '%';
}

function exitCinemaMode() {
    // Save playback state
    if (ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
        cinemaState.currentTime = ytPlayer.getCurrentTime();
        const state = ytPlayer.getPlayerState();
        cinemaState.wasPlaying = (state === 1 || state === 3);
        cinemaState.videoId = currentVideoId; // Save current video ID
        cinemaState.pendingRestore = true;
    }

    // Move player back to original container
    const playerElement = document.getElementById('ytAudioPlayer');
    const originalContainer = document.getElementById('ytPlayerContainer');
    if (playerElement && originalContainer) {
        // Find the position after the title bar (first child div)
        const titleBar = originalContainer.querySelector('div');
        if (titleBar && titleBar.nextSibling) {
            originalContainer.insertBefore(playerElement, titleBar.nextSibling);
        } else {
            originalContainer.appendChild(playerElement);
        }
    }

    // Hide cinema container
    const cinemaContainer = document.getElementById('cinemaContainer');
    if (cinemaContainer) cinemaContainer.style.display = 'none';

    cinemaMode = false;
    document.removeEventListener('keydown', handleCinemaEscape);
    toast('🎬 Cinema Mode tắt');
}

function handleCinemaEscape(e) {
    if (e.key === 'Escape' && cinemaMode) {
        toggleCinemaMode();
    }
}

function toggleCinemaAtmosphere(enabled) {
    cinemaSettings.atmosphere = enabled;
    localStorage.setItem('cinemaSettings', JSON.stringify(cinemaSettings));

    const cinemaWrapper = document.getElementById('cinemaPlayerWrapper');
    if (cinemaWrapper) {
        if (enabled) {
            cinemaWrapper.classList.add('atmosphere-glow');
        } else {
            cinemaWrapper.classList.remove('atmosphere-glow');
        }
    }
}

function onYTPlayerReady(event) {
    ytPlayer = event.target;
    ytPlayerReady = true;
    _setYtPlayerStatus('', false);
    const controlsEl = document.getElementById('ytAudioControls');
    if (controlsEl) controlsEl.style.display = 'flex';

    if (pendingYtLoad && pendingYtLoad.type === 'video' && pendingYtLoad.id !== currentVideoId) {
        const queued = pendingYtLoad;
        pendingYtLoad = null;
        loadYTAudio(queued.id, queued.title, queued.source);
        return;
    }
    pendingYtLoad = null;

    if (cinemaState.pendingRestore) {
        if (cinemaState.videoId && cinemaState.videoId !== '') {
            const loadParams = {
                videoId: cinemaState.videoId,
                startSeconds: cinemaState.currentTime > 0 ? cinemaState.currentTime : 0
            };

            if (cinemaState.wasPlaying) {
                event.target.loadVideoById(loadParams);
            } else {
                event.target.cueVideoById(loadParams);
            }
        } else {
            if (cinemaState.currentTime > 0) {
                event.target.seekTo(cinemaState.currentTime);
            }
            if (cinemaState.wasPlaying) {
                event.target.playVideo();
            } else {
                event.target.pauseVideo();
            }
        }
        cinemaState.pendingRestore = false;
    } else {
        event.target.playVideo();
    }
}

function onYTPlayerError(event) {
    const code = event?.data;
    let reason = `Lỗi YouTube Player (mã ${code}).`;
    if (code === 2) reason = 'ID video không hợp lệ.';
    else if (code === 5) reason = 'Trình phát HTML5 gặp sự cố với video này.';
    else if (code === 100) reason = 'Video đã bị xóa hoặc ở chế độ riêng tư.';
    else if (code === 101 || code === 150 || code === 153) {
        reason = 'Chủ sở hữu video (hoặc MV chính thức) không cho phép phát nhúng ngoài YouTube.';
    }
    const ytUrl = currentVideoId ? `https://www.youtube.com/watch?v=${encodeURIComponent(currentVideoId)}` : 'https://www.youtube.com/';
    _setYtPlayerStatus(`
        <div class="yt-player-error-banner">
            <span>⚠️ ${_escYtHtml(reason)}</span>
            <a class="studio-btn-sm" href="${ytUrl}" target="_blank" rel="noopener noreferrer">🔗 Mở trực tiếp trên YouTube ↗</a>
        </div>
    `);
    toast(`⚠️ ${reason}`);
}


function onYTPlayerStateChange(event) {
    // YT.PlayerState: -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (cued)
    const state = event.data;

    if (state === 1) {
        // Playing - enable background audio
        enableBackgroundPlayback(currentVideoTitle, currentVideoId);
        console.log('[YT Player] Playing');
    } else if (state === 2) {
        // Paused
        disableBackgroundPlayback();
        console.log('[YT Player] Paused');
    } else if (state === 0) {
        // Ended - auto play next track
        console.log('[YT Player] Ended - playing next track...');
        toast('Đang chuyển bài tiếp theo...');
        disableBackgroundPlayback();
        // Small delay before playing next (isAutoPlay = true)
        setTimeout(() => {
            playNextTrack(true);
        }, 500);
    }

}


function addToYTHistory(videoId, title = '') {
    if (!videoId) return;
    // Normalize: always store object {id, title, timestamp}
    let newItem = { id: videoId, title: title || videoId, timestamp: Date.now() };

    // Remove existing duplicates
    ytAudioHistory = ytAudioHistory.filter(item => {
        const id = typeof item === 'string' ? item : item.id;
        return id !== videoId;
    });

    ytAudioHistory.unshift(newItem);
    ytAudioHistory = ytAudioHistory.slice(0, 20); // Keep last 20
    localStorage.setItem('ytAudioHistory', JSON.stringify(ytAudioHistory));
    renderYTHistory();

    // Auto sync to Drive immediately
    if (typeof autoSyncToDrive === 'function') {
        autoSyncToDrive();
    }
}

function renderYTHistory() {
    const container = document.getElementById('ytAudioHistory');
    if (!container) return;

    container.innerHTML = ytAudioHistory.map(item => {
        // Handle legacy data (string) vs new data (object)
        let id = item;
        let title = item;
        if (typeof item === 'object' && item !== null) {
            id = item.id;
            title = item.title || id;
        }

        // Skip invalid items
        if (!id || typeof id !== 'string') return '';

        return `
    <div class="yt-history-item" onclick="loadYTAudio('${id}', '${title.replace(/'/g, "\\'")}', 'history')" title="${title}">
        <img src="https://img.youtube.com/vi/${id}/default.jpg" 
             style="width:40px;height:30px;border-radius:4px; object-fit:cover;">
        <span style="max-width:150px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${title}</span>
    </div>
    `;

    }).join('') || '<div style="color:var(--mac-text-secondary); font-style:italic; width:100%; text-align:center; padding:20px;">Chưa có lịch sử phát</div>';
}

function clearYtHistory() {
    if (confirm('Xóa toàn bộ lịch sử nghe nhạc?')) {
        ytAudioHistory = [];
        localStorage.setItem('ytAudioHistory', '[]');
        renderYTHistory();
        if (typeof autoSyncToDrive === 'function') {
            autoSyncToDrive();
        }
    }
}

// ==========================================
// OPEN YOUTUBE IN NEW TAB
// ==========================================
function openYTInNewTab() {
    if (!currentVideoId) {
        toast('Chưa có bài hát đang phát');
        return;
    }

    const videoUrl = `https://www.youtube.com/watch?v=${currentVideoId}`;
    window.open(videoUrl, '_blank');
    toast('🔗 Đã mở video trên YouTube');
}


// ==========================================
// FAVORITES / YÊU THÍCH
// ==========================================
var ytAudioFavorites = JSON.parse(localStorage.getItem('ytAudioFavorites') || '[]');

function toggleYTFavorite() {
    if (!currentVideoId) {
        toast('Chưa có bài hát đang phát');
        return;
    }

    const isFavorite = ytAudioFavorites.some(item => {
        const id = typeof item === 'string' ? item : item.id;
        return id === currentVideoId;
    });

    if (isFavorite) {
        // Remove from favorites
        ytAudioFavorites = ytAudioFavorites.filter(item => {
            const id = typeof item === 'string' ? item : item.id;
            return id !== currentVideoId;
        });
        toast('💔 Đã xóa khỏi yêu thích');
        updateFavoriteButton(false);
    } else {
        // Add to favorites
        ytAudioFavorites.unshift({
            id: currentVideoId,
            title: currentVideoTitle || currentVideoId,
            timestamp: Date.now()
        });
        toast('❤️ Đã thêm vào yêu thích');
        updateFavoriteButton(true);
    }

    localStorage.setItem('ytAudioFavorites', JSON.stringify(ytAudioFavorites));
    renderYTFavorites();

    // Auto sync to Drive immediately
    if (typeof autoSyncToDrive === 'function') {
        autoSyncToDrive();
    }
}

function updateFavoriteButton(isFavorite) {
    const btn = document.getElementById('ytFavoriteBtn');
    if (btn) {
        btn.textContent = isFavorite ? '❤️' : '🤍';
        btn.title = isFavorite ? 'Xóa khỏi yêu thích' : 'Thêm vào yêu thích';
    }
}

function checkIfFavorite(videoId) {
    return ytAudioFavorites.some(item => {
        const id = typeof item === 'string' ? item : item.id;
        return id === videoId;
    });
}

function renderYTFavorites() {
    // Refresh from localStorage (important for Drive sync)
    ytAudioFavorites = JSON.parse(localStorage.getItem('ytAudioFavorites') || '[]');

    const container = document.getElementById('ytAudioFavorites');
    if (!container) return;

    // Update count badge
    const countEl = document.getElementById('ytFavoritesCount');
    if (countEl) countEl.textContent = ytAudioFavorites.length;

    if (ytAudioFavorites.length === 0) {
        container.innerHTML = '<div style="color:var(--mac-text-secondary); font-style:italic; width:100%; text-align:center; padding:20px;">Chưa có bài hát yêu thích. Nhấn ❤️ để thêm.</div>';
        return;
    }

    container.innerHTML = ytAudioFavorites.map(item => {
        let id = typeof item === 'string' ? item : item.id;
        let title = typeof item === 'object' ? (item.title || id) : id;

        if (!id || typeof id !== 'string') return '';

        return `
    <div class="yt-history-item" style="position:relative;" title="${title}">
        <div onclick="loadYTAudio('${id}', '${title.replace(/'/g, "\\'")}', 'favorites')" style="display:flex; align-items:center; gap:8px; cursor:pointer;">

            <img src="https://img.youtube.com/vi/${id}/default.jpg" 
                 style="width:40px;height:30px;border-radius:4px; object-fit:cover;">
            <span style="max-width:120px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${title}</span>
        </div>
        <button onclick="removeFromFavorites('${id}')" 
            style="position:absolute; top:-5px; right:-5px; background:#ef4444; color:white; border:none; border-radius:50%; width:18px; height:18px; font-size:10px; cursor:pointer; line-height:1;">×</button>
    </div>
    `;
    }).join('');
}

function removeFromFavorites(videoId) {
    ytAudioFavorites = ytAudioFavorites.filter(item => {
        const id = typeof item === 'string' ? item : item.id;
        return id !== videoId;
    });
    localStorage.setItem('ytAudioFavorites', JSON.stringify(ytAudioFavorites));
    renderYTFavorites();

    // Update button if current video was removed
    if (currentVideoId === videoId) {
        updateFavoriteButton(false);
    }

    // Auto sync to Drive
    if (typeof autoSyncToDrive === 'function') {
        autoSyncToDrive();
    }

    toast('💔 Đã xóa khỏi yêu thích');
}

function clearYtFavorites() {
    if (confirm('Xóa toàn bộ bài hát yêu thích?')) {
        ytAudioFavorites = [];
        localStorage.setItem('ytAudioFavorites', '[]');
        renderYTFavorites();
        updateFavoriteButton(false);

        if (typeof autoSyncToDrive === 'function') {
            autoSyncToDrive();
        }
    }
}

// ==========================================
// PLAYLISTS / DANH SÁCH PHÁT
// ==========================================
var ytAudioPlaylists = JSON.parse(localStorage.getItem('ytAudioPlaylists') || '[]');
var currentPlaylistIndex = -1;
var currentPlaylist = null;

function showAddPlaylistModal() {
    const modal = document.createElement('div');
    modal.id = 'addPlaylistModal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.5); display: flex; align-items: center;
        justify-content: center; z-index: 10000;
    `;
    modal.innerHTML = `
        <div style="background: var(--mac-card); padding: 24px; border-radius: 16px; max-width: 500px; width: 90%; border: 1px solid var(--mac-border);">
            <h3 style="margin: 0 0 16px 0; color: var(--mac-text);">📋 Thêm Playlist YouTube</h3>
            <div style="margin-bottom: 16px;">
                <label style="display: block; margin-bottom: 6px; color: var(--mac-text-secondary); font-size: 13px;">URL Playlist:</label>
                <input type="text" id="playlistUrlInput" placeholder="https://www.youtube.com/playlist?list=..."
                    style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--mac-border); background: var(--mac-input-bg); color: var(--mac-text); font-size: 14px;">
            </div>
            <div style="margin-bottom: 16px;">
                <label style="display: block; margin-bottom: 6px; color: var(--mac-text-secondary); font-size: 13px;">Tên Playlist (tùy chọn):</label>
                <input type="text" id="playlistNameInput" placeholder="Tên để dễ nhận biết..."
                    style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--mac-border); background: var(--mac-input-bg); color: var(--mac-text); font-size: 14px;">
            </div>
            <div style="display: flex; gap: 10px; justify-content: flex-end;">
                <button onclick="closeAddPlaylistModal()" style="padding: 10px 20px; border-radius: 8px; border: 1px solid var(--mac-border); background: var(--mac-bg); color: var(--mac-text); cursor: pointer;">Hủy</button>
                <button onclick="importPlaylist()" style="padding: 10px 20px; border-radius: 8px; border: none; background: var(--mac-accent); color: white; cursor: pointer;">Import</button>
            </div>
        </div>
    `;
    modal.onclick = (e) => { if (e.target === modal) closeAddPlaylistModal(); };
    document.body.appendChild(modal);
}

function closeAddPlaylistModal() {
    const modal = document.getElementById('addPlaylistModal');
    if (modal) modal.remove();
}

function extractPlaylistId(url) {
    const match = url.match(/[?&]list=([a-zA-Z0-9_-]+)/);
    return match ? match[1] : null;
}

async function importPlaylist() {
    const urlInput = document.getElementById('playlistUrlInput');
    const nameInput = document.getElementById('playlistNameInput');

    if (!urlInput || !urlInput.value.trim()) {
        toast('Vui lòng nhập URL playlist');
        return;
    }

    const playlistId = extractPlaylistId(urlInput.value.trim());
    if (!playlistId) {
        toast('URL không hợp lệ. Vui lòng dùng URL từ YouTube playlist.');
        return;
    }

    if (!ytApiKey) {
        toast('Cần API Key để import playlist. Vui lòng cấu hình API Key trước.');
        return;
    }

    toast('Đang import playlist...');

    try {
        // Fetch playlist info
        const infoRes = await fetch(`https://www.googleapis.com/youtube/v3/playlists?part=snippet&id=${playlistId}&key=${ytApiKey}`);
        const infoData = await infoRes.json();

        // Track quota (playlists.list = 1 unit)
        if (infoRes.ok) trackQuotaUsage(1);

        let playlistName = nameInput?.value.trim() || 'Playlist';
        if (infoData.items && infoData.items.length > 0) {
            playlistName = nameInput?.value.trim() || infoData.items[0].snippet.title;
        }

        // Fetch playlist items (max 50)
        const itemsRes = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${playlistId}&maxResults=50&key=${ytApiKey}`);
        const itemsData = await itemsRes.json();

        // Track quota (playlistItems.list = 1 unit)
        if (itemsRes.ok) trackQuotaUsage(1);

        if (!itemsData.items || itemsData.items.length === 0) {
            toast('Playlist trống hoặc không thể truy cập');
            return;
        }

        const videos = itemsData.items.map(item => ({
            id: item.snippet.resourceId.videoId,
            title: item.snippet.title
        })).filter(v => v.id && v.title !== 'Private video' && v.title !== 'Deleted video');

        // Save playlist
        const playlist = {
            id: playlistId,
            name: playlistName,
            videos: videos,
            thumbnail: itemsData.items[0]?.snippet?.thumbnails?.default?.url || '',
            addedAt: Date.now()
        };

        // Check if already exists and update, or add new
        const existingIndex = ytAudioPlaylists.findIndex(p => p.id === playlistId);
        if (existingIndex >= 0) {
            ytAudioPlaylists[existingIndex] = playlist;
            toast(`✓ Đã cập nhật playlist: ${playlistName} (${videos.length} bài)`);
        } else {
            ytAudioPlaylists.unshift(playlist);
            toast(`✓ Đã thêm playlist: ${playlistName} (${videos.length} bài)`);
        }

        localStorage.setItem('ytAudioPlaylists', JSON.stringify(ytAudioPlaylists));
        renderYTPlaylists();
        closeAddPlaylistModal();

        // Auto sync to Drive
        if (typeof autoSyncToDrive === 'function') {
            autoSyncToDrive();
        }

    } catch (err) {
        console.error('[Playlist] Import error:', err);
        toast('Lỗi import: ' + err.message);
    }
}

function renderYTPlaylists() {
    // Refresh from localStorage (important for Drive sync)
    ytAudioPlaylists = JSON.parse(localStorage.getItem('ytAudioPlaylists') || '[]');

    const container = document.getElementById('ytAudioPlaylists');
    if (!container) return;

    // Update count badge
    const countEl = document.getElementById('ytPlaylistsCount');
    if (countEl) countEl.textContent = ytAudioPlaylists.length;

    if (ytAudioPlaylists.length === 0) {
        container.innerHTML = '<div style="color:var(--mac-text-secondary); font-style:italic; width:100%; text-align:center; padding:20px;">Chưa có playlist. Nhấn "+ Thêm Playlist" để import từ YouTube.</div>';
        return;
    }

    container.innerHTML = ytAudioPlaylists.map((playlist, index) => {
        const thumbnail = playlist.thumbnail || `https://img.youtube.com/vi/${playlist.videos[0]?.id}/default.jpg`;
        return `
        <div class="yt-playlist-item" style="position:relative; background:var(--mac-card); border:1px solid var(--mac-border); border-radius:12px; padding:12px; min-width:180px; max-width:220px;">
            <div onclick="playPlaylist(${index})" style="cursor:pointer;">
                <img src="${thumbnail}" style="width:100%; height:70px; object-fit:cover; border-radius:8px; margin-bottom:6px;">
                <div style="font-weight:600; color:var(--mac-text); margin-bottom:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-size:13px;" title="${playlist.name}">${playlist.name}</div>
                <div style="font-size:11px; color:var(--mac-text-secondary);">${playlist.videos.length} bài hát</div>
            </div>
            <div style="display:flex; gap:4px; margin-top:6px; flex-wrap:wrap;">
                <button onclick="playPlaylist(${index})" style="flex:1; padding:5px; border-radius:6px; border:none; background:var(--mac-accent); color:white; cursor:pointer; font-size:11px;" title="Phát">▶️</button>
                <button onclick="refreshPlaylist(${index})" style="padding:5px 8px; border-radius:6px; border:1px solid var(--mac-border); background:var(--mac-bg); cursor:pointer; font-size:11px;" title="Cập nhật từ YouTube">🔄</button>
                <button onclick="addPlaylistToFavorites(${index})" style="padding:5px 8px; border-radius:6px; border:1px solid var(--mac-border); background:var(--mac-bg); cursor:pointer; font-size:11px;" title="Thêm vào Yêu thích">❤️</button>
            </div>
            <button onclick="removePlaylist(${index})" 
                style="position:absolute; top:-5px; right:-5px; background:#ef4444; color:white; border:none; border-radius:50%; width:18px; height:18px; font-size:10px; cursor:pointer; line-height:1;">×</button>
        </div>
        `;
    }).join('');
}

// Refresh playlist from YouTube
async function refreshPlaylist(index) {
    if (index < 0 || index >= ytAudioPlaylists.length) return;

    const playlist = ytAudioPlaylists[index];
    const playlistId = playlist.id;

    if (!ytApiKey) {
        toast('Cần API Key để cập nhật playlist');
        return;
    }

    toast('🔄 Đang cập nhật playlist...');

    try {
        // Fetch playlist items (max 50)
        const itemsRes = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${playlistId}&maxResults=50&key=${ytApiKey}`);
        const itemsData = await itemsRes.json();

        if (!itemsData.items || itemsData.items.length === 0) {
            toast('Playlist trống hoặc không thể truy cập');
            return;
        }

        const videos = itemsData.items.map(item => ({
            id: item.snippet.resourceId.videoId,
            title: item.snippet.title
        })).filter(v => v.id && v.title !== 'Private video' && v.title !== 'Deleted video');

        // Update playlist
        ytAudioPlaylists[index].videos = videos;
        ytAudioPlaylists[index].thumbnail = itemsData.items[0]?.snippet?.thumbnails?.default?.url || playlist.thumbnail;
        ytAudioPlaylists[index].updatedAt = Date.now();

        localStorage.setItem('ytAudioPlaylists', JSON.stringify(ytAudioPlaylists));
        renderYTPlaylists();

        // Auto sync to Drive
        if (typeof autoSyncToDrive === 'function') {
            autoSyncToDrive();
        }

        toast(`✓ Đã cập nhật: ${playlist.name} (${videos.length} bài)`);

    } catch (err) {
        console.error('[Playlist] Refresh error:', err);
        toast('Lỗi cập nhật: ' + err.message);
    }
}


function playPlaylist(index) {
    if (index < 0 || index >= ytAudioPlaylists.length) return;

    currentPlaylist = ytAudioPlaylists[index];
    currentPlaylistIndex = 0;

    if (currentPlaylist.videos.length > 0) {
        const video = currentPlaylist.videos[0];
        loadYTAudio(video.id, video.title, 'playlist');
        toast(`▶️ Đang phát: ${currentPlaylist.name}`);
    }
}

function playNextFromPlaylist() {
    if (!currentPlaylist || !currentPlaylist.videos) return false;

    currentPlaylistIndex++;
    if (currentPlaylistIndex >= currentPlaylist.videos.length) {
        currentPlaylistIndex = 0; // Loop back
    }

    const video = currentPlaylist.videos[currentPlaylistIndex];
    if (video) {
        loadYTAudio(video.id, video.title, 'playlist');
        return true;
    }
    return false;
}


function addPlaylistToFavorites(index) {
    if (index < 0 || index >= ytAudioPlaylists.length) return;

    const playlist = ytAudioPlaylists[index];
    let addedCount = 0;

    playlist.videos.forEach(video => {
        const exists = ytAudioFavorites.some(item => {
            const id = typeof item === 'string' ? item : item.id;
            return id === video.id;
        });

        if (!exists) {
            ytAudioFavorites.push({
                id: video.id,
                title: video.title,
                timestamp: Date.now()
            });
            addedCount++;
        }
    });

    localStorage.setItem('ytAudioFavorites', JSON.stringify(ytAudioFavorites));
    renderYTFavorites();

    if (typeof autoSyncToDrive === 'function') {
        autoSyncToDrive();
    }

    toast(`❤️ Đã thêm ${addedCount} bài vào Yêu thích`);
}

function removePlaylist(index) {
    if (confirm('Xóa playlist này?')) {
        ytAudioPlaylists.splice(index, 1);
        localStorage.setItem('ytAudioPlaylists', JSON.stringify(ytAudioPlaylists));
        renderYTPlaylists();

        if (typeof autoSyncToDrive === 'function') {
            autoSyncToDrive();
        }

        toast('🗑️ Đã xóa playlist');
    }
}

function clearYtPlaylists() {
    if (confirm('Xóa toàn bộ danh sách phát?')) {
        ytAudioPlaylists = [];
        localStorage.setItem('ytAudioPlaylists', '[]');
        renderYTPlaylists();

        if (typeof autoSyncToDrive === 'function') {
            autoSyncToDrive();
        }
    }
}

// Initialize: show video tab by default
document.addEventListener('DOMContentLoaded', () => {
    renderYTHistory();
    renderYTKeywordHistory();
    renderYTFavorites();
    renderYTPlaylists();
    restoreYtSectionStates();
    setupVisionTabInteraction();
    updateQuotaDisplay(); // Show initial quota estimate
});

window.testYTApiKey = testYTApiKey;
window.clearYTApiKey = clearYTApiKey;
window.loadYTPlaylistById = loadYTPlaylistById;
window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;


