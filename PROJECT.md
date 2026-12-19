# 📋 Tim-tat-ca Project Documentation

> **Cập nhật lần cuối:** 19/12/2026 09:50 (v2.1 Cloudflare Sync Hub)
> **File này được Antigravity đọc trước mỗi lần sửa code để hiểu project.**

---

## 🎯 Mô Tả Project

**Tim-tat-ca** là Creator Research & AI Pre-production Workspace (giao diện macOS-like, pure static HTML/CSS/JS cho GitHub Pages + PWA), bao gồm:
- Tìm kiếm media đa nền tảng (Video, Image, YT Audio) + Google Search Grounding (Gemini 2026)
- **Create Studio**: Nano Banana (Gemini Native Image Gen + Image-to-Image ref), Documentary B-roll mode, Video AI 2026 (Veo/Flow, Kling, Seedance, Runway, Sora, LTX, Wan)
- **AI Director 2026**: Phân tích kịch bản -> Shot Breakdown + Search Grounding + Stock Video Preview (Wikimedia/Pexels/Pixabay) + Keyframe Sketch + NLE Export (CSV, MD, CMX 3600 EDL, OpenTimelineIO `.otio`)
- **Reverse & Vision AI Inspector**: Phân tích ảnh trực tiếp bằng Gemini Vision (không cần upload/không CORS) + tùy chọn Cloudflare Worker CORS Proxy / ImgBB
- Prompt Manager, Movie, Ebook, APK, Software (nhóm gọn trong `Extra ▾` trên sidebar), Chrome Side Panel Extension (`extension/`)

---

## 📁 Cấu Trúc File (Modularized v2.0)

```
Tim-tat-ca/
├── index.html            # Shell HTML (~2,750 dòng)
├── prompt_manager.html   # Trang quản lý Prompt
├── manifest.json · sw.js # PWA Install + Offline Shell Cache
├── css/
│   ├── main.css          # CSS gốc
│   └── studio-2026.css   # Styles cho v2.0 features (Nano Banana, Lightbox, Grounding, Director, Vision AI)
├── js/
│   ├── gemini.js         # Gemini / Vertex AI Express API client + Search Grounding + Image Gen + Lightbox
│   ├── core.js           # Tabs, sidebar, Video/Image/Reverse upload & search
│   ├── cf-sync.js        # Cloudflare Sync Hub client (D1 + AES-GCM E2EE + 1 Master PIN)
│   ├── create-studio.js  # Create tab, Prompt Builder, Documentary B-roll, Nano Banana
│   ├── yt-audio.js       # YouTube Audio Player
│   ├── vision-reverse.js # Vision AI Inspector + CORS upload config + Vision tools
│   ├── director.js       # AI Director, Stock Preview, Keyframes, CSV/MD/EDL/OTIO Export
│   └── app-init.js       # Khởi tạo PWA, Sidebar Extra toggle, version clock
├── worker/               # Cloudflare Worker CORS proxy (deploy: npx wrangler deploy)
├── extension/            # Chrome MV3 Side Panel extension (load unpacked)
├── guides/               # Markdown guides cho Knowledge Base
└── PROJECT.md            # File này
```

---

## 🗂️ Các Tab Chính (HTML)

| Tab ID | Nhóm Sidebar | Mô tả |
|--------|--------------|-------|
| `video-tab` | Research & Media | Tìm video + Google Search Grounding |
| `image-tab` | Research & Media | Tìm ảnh |
| `ytaudio-tab` | Research & Media | 🎵 Nghe nhạc YouTube |
| `create-tab` | AI Studio | Prompt Builder, Documentary B-roll, Nano Banana, AI Video 2026 |
| `director-tab` | AI Studio | Shot Breakdown, Stock Preview, Keyframes, CSV/MD/EDL/OTIO |
| `reverse-tab` | AI Studio | Tìm kiếm ngược ảnh + Gemini Vision Inspector + Worker/ImgBB upload |
| `vision-tab` | AI Studio | Gemini Vision AI Inspector + Storyboard/Caption tools |
| `prompt-tab` | Workspace | Quản lý prompts |
| `movie-tab` / `ebook-tab` / `apk-tab` / `software-tab` | 📦 Extra (thu gọn mặc định) | Tìm phim, sách, APK, phần mềm |

---

## 🎵 YOUTUBE AUDIO PLAYER (Chi tiết)

### Vị trí code: Dòng 13930 - 16200

### Biến Global
```javascript
// Dòng 13932-13945
var ytPlayer;                  // YouTube IFrame player instance
var ytAudioHistory;            // Lịch sử phát
var ytSearchKeywords;          // Lịch sử từ khóa search
var ytApiKey;                  // YouTube Data API key
var currentVideoTitle;         // Tên bài đang phát
var currentVideoId;            // ID video đang phát
var playSource;                // 'search' | 'favorites' | 'playlist'
```

### Core Functions

| Function | Dòng | Chức năng |
|----------|------|-----------|
| `ytApiFetch(url, useCache)` | 13978 | Gọi API với **caching 1 giờ** |
| `getCachedSearch(query)` | 13958 | Lấy kết quả từ cache |
| `setCachedSearch(query, data)` | 13967 | Lưu kết quả vào cache |
| `buildSearchUrl(query, max)` | 14020 | Tạo URL search tối ưu (partial response) |
| `loadYTAudio(id, title, source)` | ~14100 | Phát nhạc từ video ID |
| `handleYTSearch()` | ~14485 | Xử lý khi user search |
| `searchYTAudio(keyword)` | ~14530 | Gọi API search YouTube |
| `fetchRelatedVideo()` | ~14250 | Tìm bài liên quan khi hết nhạc |
| `fetchPersonalizedRecommendations()` | ~14360 | Đề xuất dựa trên lịch sử |
| `saveYTApiKey()` | ~14460 | Lưu API key |
| `enterCinemaMode()` | ~14600 | Chế độ Cinema (CSS-only) |
| `exitCinemaMode()` | ~14630 | Thoát Cinema |

### Cách Hoạt Động
```
User nhập từ khóa 
    → handleYTSearch()
    → ytApiFetch() (kiểm tra cache trước)
    → Hiển thị kết quả
    → User click → loadYTAudio()
    → Khi hết bài → fetchRelatedVideo()
```

### Tối Ưu Quota (ĐÃ TRIỂN KHAI)
- ✅ **Caching:** Kết quả search cache 1 giờ, max 50 queries
- ✅ **Partial Response:** Chỉ lấy `items(id,snippet(title,thumbnails/medium))`
- ✅ **Reduced Results:** `maxResults=5-10` thay vì 25
- ❌ ~~Multi-key rotation~~ (đã xóa vì vi phạm ToS)

---

## 🔗 GOOGLE DRIVE SYNC

### Vị trí: Dòng 10946 - 11450

| Function | Chức năng |
|----------|-----------|
| `initGoogleIdentity()` | Khởi tạo Google OAuth |
| `handleCredentialResponse()` | Xử lý response đăng nhập |
| `syncToGoogleDrive()` | Upload data lên Drive |
| `loadFromGoogleDrive()` | Download data từ Drive |
| `autoSyncToDrive()` | Tự động sync khi thay đổi |

---

## 🎨 FORMULA CARDS (Suggestions)

### Vị trí: Dòng 8540 - 8750

Các công thức tìm kiếm theo chủ đề:
- Infrastructure, Technology, Famous People
- Historical Events, Nature, Business
- Sports, Entertainment, Health, Food
- Country Specific

---

## ⚙️ CÁC TÍNH NĂNG KHÁC

| Feature | Dòng bắt đầu | Mô tả |
|---------|--------------|-------|
| AI Analysis (Gemini) | 8817 | Phân tích với Gemini API |
| Settings | 8898 | Cài đặt người dùng |
| Country Dropdown | 8930 | Chọn quốc gia |
| Image Upload (Reverse) | 9787 | Upload ảnh tìm kiếm ngược |
| Draggable Tabs | 10003 | Kéo thả thứ tự tabs |
| Platform Drag-Drop | 10590 | Kéo thả platforms |
| Custom Sites | 10737 | Thêm site tùy chỉnh |
| Wikipedia Preview | 12663 | Xem trước Wikipedia |
| My Tool Tab | 12925 | Công cụ cá nhân |
| Prompt Manager | 13042 | Quản lý prompts |
| Knowledge Base | 13355 | Cơ sở kiến thức |

---

## ⚠️ VẤN ĐỀ ĐÃ BIẾT

- [ ] File `index.html` quá lớn (16,200 dòng) - cần tách modules
- [x] Cinema Mode reload video - ĐÃ SỬA (dùng CSS thay vì DOM)
- [x] API quota cao - ĐÃ SỬA (caching 50-80%)

---

## 📝 LỊCH SỬ THAY ĐỔI

| Ngày | Commit | Mô tả |
|------|--------|-------|
| 18/12/2026 | - | Full debug & upgrade: fix DOM/init crashes, upgrade Gemini API via `callGeminiGenerateContent` + ListModels auto-fallback, fix GDriveSync/Create/Reverse/Wiki/YouTube search caching, update dead/redirected URLs & favicons |
| 10/01/2026 | `e3d9e48` | Fix Cinema Mode CSS global, player display |
| 10/01/2026 | `0f476d6` | Restore Cinema Mode button và functionality |
| 10/01/2026 | `512222f` | Refine quota tracking for playlist imports |
| 10/01/2026 | `4c32270` | Add internal quota tracker + GCloud link |
| 09/01/2026 | `419a7da` | Add API quota countdown timer (Midnight PT) |
| 09/01/2026 | `e7671c9` | Remove Delete All buttons, add keyword delete |
| 09/01/2026 | `2401907` | Xóa multi-key rotation, giữ caching |
| 09/01/2026 | `da1e101` | Thêm caching + partial response |
| 09/01/2026 | `a7d1973` | Tối ưu quota, giảm maxResults |
| 08/01/2026 | - | Sửa Cinema Mode reload |
| 07/01/2026 | - | Thêm Personalized Recommendations |

---

## 📌 HƯỚNG DẪN CHO ANTIGRAVITY

### Khi bắt đầu session mới:
1. Đọc file `PROJECT.md` này trước
2. Kiểm tra header timestamp trong code (`APP_LAST_UPDATE`)
3. Hỏi user về tính năng cần sửa/thêm

### Khi sửa code:
1. Tìm đúng dòng code bằng bảng trên
2. Không sửa code không liên quan
3. Cập nhật `APP_LAST_UPDATE` sau mỗi thay đổi

### Sau khi sửa xong:
1. Cập nhật mục "LỊCH SỬ THAY ĐỔI" trong file này
2. Commit với message rõ ràng
3. Push lên GitHub

---

## 🔑 API KEYS LOCATION

| API | Vị trí lưu | Ghi chú |
|-----|------------|---------|
| YouTube Data API | `localStorage.ytApiKey` | Có caching 1h |
| Gemini API | `localStorage.geminiApiKey` | Dùng `callGeminiGenerateContent` (`gemini-flash-latest` + auto-discovery fallback) |
| Google OAuth | `localStorage.googleToken` | Drive Sync |

---

*File này được cập nhật thủ công hoặc bởi Antigravity sau mỗi thay đổi lớn.*
