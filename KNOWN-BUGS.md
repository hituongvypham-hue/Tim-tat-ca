# 🐛 KNOWN-BUGS.md - Bugs Đã Biết & Cách Tránh

> **Tham khảo file này khi gặp lỗi hoặc trước khi sửa code.**

---

## ✅ Bugs Đã Sửa

### 1. Cinema Mode Reload Video
- **Triệu chứng:** Video reload khi vào Cinema Mode
- **Nguyên nhân:** Dùng `appendChild` di chuyển DOM → iframe reload
- **Giải pháp:** Dùng CSS positioning thay vì DOM manipulation
- **Commit:** `a7d1973`
- **Ngày sửa:** 09/01/2026

### 2. API Quota Exceeded Nhanh
- **Triệu chứng:** Hết 10,000 units/ngày nhanh
- **Nguyên nhân:** Không cache, maxResults cao, gọi API liên tục
- **Giải pháp:** Thêm caching 1h, giảm maxResults, partial response
- **Commit:** `da1e101`
- **Ngày sửa:** 09/01/2026

### 3. Code Bị Corrupted (Lines Merged)
- **Triệu chứng:** JavaScript syntax error, lines run together
- **Nguyên nhân:** AI formatting issue khi replace code
- **Giải pháp:** Luôn view file trước khi sửa, sửa từng chunk nhỏ
- **Commit:** `da1e101`
- **Ngày sửa:** 09/01/2026

### 4. Cinema Mode Player Không Hiển Thị
- **Triệu chứng:** Bật Cinema Mode chỉ thấy backdrop tối, không thấy player
- **Nguyên nhân GỐC:** CSS cho `.player-cinema-mode` bị đặt **trong @media (max-width: 768px)** → chỉ hoạt động trên mobile, không hoạt động trên desktop!
- **Giải pháp:** 
  - Chuyển toàn bộ Cinema CSS ra khỏi media query → global scope (lines 4625-4721)
  - Xóa duplicate CSS trong media query
- **Bài học:** **LUÔN kiểm tra xem CSS có nằm trong media query không** khi styles không được áp dụng
- **Commit:** `8b3fdc6`
- **Ngày sửa:** 10/01/2026

### 5. Cinema Mode Code Bị Mất Sau Revert
- **Triệu chứng:** Nút 🎬 Cinema không có, code bị xóa
- **Nguyên nhân:** Khi revert code để fix lỗi khác, Cinema Mode code bị mất theo
- **Giải pháp:** Dùng `git show <commit>:index.html` để xem và khôi phục code cũ
- **Bài học:** Trước khi revert, kiểm tra xem commit đó có features nào quan trọng không
- **Commit:** `0f476d6`
- **Ngày sửa:** 10/01/2026

- **Ngày sửa:** 10/01/2026
 
 ### 6. GitHub Pages Update Không Hiển Thị (Deployment Delay)
 - **Triệu chứng:** Push code thành công nhưng trang web vẫn hiện version cũ, check API thấy code mới.
 - **Nguyên nhân:**
   - 1. **Propagation Delay:** GitHub Pages CDNs mất 1-10 phút để update toàn cầu.
   - 2. **Network Timeout:** File lớn hoặc mạng yếu khiến `git push` bị treo/fail ngầm.
 - **Giải pháp:**
   - **Tăng Buffer Git:** `git config --global http.postBuffer 524288000` (500MB).
   - **Force Refresh:** `Ctrl + Shift + R` hoặc mở Incognito.
   - **Check URL:** Thêm query param để bypass cache: `?v=new_version`
 - **Ngày sửa:** 19/01/2026
 
 ### 7. Hardcoded Version String Overwrite
 - **Triệu chứng:** Đã update HTML version nhưng load lại vẫn thấy version cũ (vd: 15:52).
 - **Nguyên nhân:** Có code JS (vd: `updateHeaderClock`) hardcode string version và ghi đè lên HTML lúc runtime.
 - **Giải pháp:** Search toàn bộ project tìm string version cũ (grep "v2026...") và update trong cả HTML lẫn JS.
 - **Trạng thái:** [FIXED] 20/01/2026 (Updated JS & Removed HTML Duplicate)

 ### 8. Page-Load Crashes, Dead Gemini Models & Legacy `app.js` Collision
 - **Triệu chứng:** Lỗi JS ngay khi mở trang (`aiSearchBtn`, `loadSettings`, `customSites` TDZ, `app.js:701/892`, `updateCount`), các tính năng AI lỗi do `gemini-2.0-flash-exp`/`gemini-1.5-flash` đã ngừng hoạt động, `Create` tab thiếu 8 `AI_URLS` và `Templates` trống, `GDriveSync` modal không mở, `Wiki` trùng `toggleLangDropdown()`, nhiều link/favicon 404.
 - **Giải pháp:**
   - Gỡ bỏ `app.js` V1 khỏi `index.html`, null-check các DOM lookup (`loadSettings`, `saveSettings`, `updateCount`, search button listeners, `scrollTopBtn`, `directorSettingsArrow`).
   - Tập trung gọi Gemini qua `window.callGeminiGenerateContent()` với chuỗi model dự phòng (`gemini-flash-latest`, `gemini-flash-lite-latest`, `gemini-2.5-flash`) + tự động dò model qua `ListModels`.
   - Export `window.GDriveSync` (`showConfig`, `saveConfig`), fix `AI_URLS` & `#create-tab .ai-icon-btn.selected`, tách `toggleWikiLangDropdown`, xóa duplicate IDs/functions, cập nhật mirror & lọc favicon 404.
 - **Ngày sửa:** 18/12/2026

 ### 9. CORS Upload Blocks (Reverse Tab), Vertex AI Express `AQ.` Key & Monolith Scaling (v2.0 Upgrade)
 - **Triệu chứng:** Key Vertex AI Express (`AQ....`) báo lỗi HTTP 400/403 do endpoint AI Studio không nhận `AQ.` và thiếu `role: 'user'`; upload ảnh cục bộ trên GitHub Pages sang Catbox/Litterbox bị trình duyệt chặn CORS; file `index.html` >17.800 dòng khó bảo trì.
 - **Giải pháp:**
   - Tự nhận diện prefix `AQ.` -> chuyển sang `aiplatform.googleapis.com/v1/publishers/google/models/...` kèm `role: 'user'` trong `js/gemini.js`, đồng thời hỗ trợ Google Search Grounding (`tools: [{ googleSearch: {} }]`) và Nano Banana (`responseModalities: ['TEXT', 'IMAGE']`).
   - Tách `index.html` thành mô-đun (`css/*.css`, `js/*.js`), thêm PWA (`manifest.json`, `sw.js`), `worker/` CORS proxy, tùy chọn ImgBB, và `Gemini Vision AI Inspector` đọc ảnh cục bộ trực tiếp bằng `FileReader` (0 CORS).
 - **Ngày sửa:** 19/12/2026

 ### 10. YouTube Audio Player Search Crash (`thumbnails.default`), Key Config & Player Race Condition
 - **Triệu chứng:** Tìm kiếm từ khóa không ra kết quả dù đã nhập YouTube API Key; mở lại tab thấy `#ytApiConfigContainer` bị ẩn mất; dán link `watch?si=...&v=...` hoặc playlist không nhận diện; bấm phát ngay khi API IFrame chưa tải xong gây lỗi; trình duyệt tự điền `"Api Gemini"` vào ô tìm kiếm.
 - **Giải pháp (`js/yt-audio.js`, `index.html`, `css/studio-2026.css`):**
   - Sửa `YT_SEARCH_FIELDS` thành `items(id,snippet(title,channelTitle,thumbnails(default,medium)))` và thêm fallback thumbnail an toàn trong `renderYTSearchResults()`.
   - Giữ thanh cấu hình YouTube Data API v3 Key luôn truy cập được (`#ytApiConfigBody` thu gọn thay vì ẩn cả container), thêm badge trạng thái, nút `🧪 Kiểm tra` & `🗑️ Xóa`, và thẻ hướng dẫn + nút mở YouTube khi chưa có key.
   - Hỗ trợ phân tích URL bằng `new URL()` cho mọi định dạng (`watch?si=...&v=`, `youtu.be/`, `music.youtube.com`, `shorts/`, `live/`, `?list=` playlist không cần key), queue `pendingYtLoad` + fallback iframe sau 4s + `onYTPlayerError` cho mã 101/150/153.
   - Thêm `autocomplete="off"` trên ô tìm kiếm và bổ sung `--mac-input-bg`, `--mac-folder-border`.
 - **Ngày sửa:** 19/12/2026

 ### 11. Google Drive OAuth Hết Hạn Sau 1h & Nhiều Mã PIN Rời Rạc (v2.1)
 - **Triệu chứng:** OAuth client-side Google Drive hết hạn sau ~60 phút, phải tải `accounts.google.com/gsi/client` và đăng nhập lại thường xuyên.
 - **Giải pháp:** Gỡ bỏ hoàn toàn Google Drive Sync (`js/gdrive.js`, script Google Identity Services), thay bằng **Cloudflare Personal Sync Hub** (`personal-sync-hub.dinoleeht2m.workers.dev` + D1 `personal-sync-db` tách theo `app_id`, giữ 5 bản backup gần nhất, dùng chung **1 Master PIN** mã hóa đầu cuối **AES-GCM-256** qua `js/cf-sync.js` và dùng chung `/upload` cho tab Reverse Image).
 - **Ngày sửa:** 19/12/2026
 
 ---

## ⚠️ Bugs Cần Lưu Ý Khi Code

### 1. Regex Broken Khi Multi-line
```javascript
// ❌ SAI: Regex bị break khi trải nhiều dòng
const pattern = /karaoke|instrumental|beat|cover|remix|nightcore
    |slowed|reverb/i;

// ✅ ĐÚNG: Giữ regex trên 1 dòng
const pattern = /karaoke|instrumental|beat|cover|remix|nightcore|slowed|reverb/i;
```

### 2. Template Literal Bị Break
```javascript
// ❌ SAI: Template literal break giữa chừng
container.innerHTML = `<p>Hello
    World</p>`;

// ✅ ĐÚNG: Escape hoặc giữ trên 1 dòng
container.innerHTML = `<p>Hello World</p>`;
```

### 3. YouTube IFrame API Callback
```javascript
// ⚠️ KHÔNG BAO GIỜ xóa hoặc đổi tên function này
function onYouTubeIframeAPIReady() {
    // YouTube API calls this automatically
}
```

---

## 🔴 Anti-patterns Cần Tránh

### 1. Dùng `var` thay vì `const/let`
```javascript
// ❌ var có scope issues
var ytApiKey = '...';

// ✅ Dùng const cho immutable, let cho mutable
const API_URL = 'https://...';
let currentVideo = null;
```

### 2. Query DOM trong Loop
```javascript
// ❌ CHẬM: Query mỗi lần loop
items.forEach(item => {
    document.getElementById('container').appendChild(item);
});

// ✅ NHANH: Query 1 lần
const container = document.getElementById('container');
items.forEach(item => {
    container.appendChild(item);
});
```

### 3. Không Handle API Errors
```javascript
// ❌ SAI: Không handle lỗi
const data = await fetch(url).then(r => r.json());

// ✅ ĐÚNG: Handle errors
try {
    const response = await fetch(url);
    const data = await response.json();
    if (data.error) {
        toast('Lỗi: ' + data.error.message);
        return;
    }
} catch (err) {
    console.error(err);
    toast('Lỗi kết nối');
}
```

---

## 📋 Checklist Trước Khi Sửa Code

- [ ] Đã đọc `PROJECT.md` để hiểu cấu trúc
- [ ] Đã view file với line numbers
- [ ] Đã hiểu code xung quanh phần cần sửa
- [ ] Không sửa regex/template literals trải nhiều dòng
- [ ] Không xóa core functions (onYouTubeIframeAPIReady, toast, etc.)
- [ ] Có error handling cho API calls

---

*Thêm bug mới vào đây khi phát hiện.*
