# Cloudflare Worker — CORS Image Upload Proxy

Worker này giúp tính năng **Reverse Image Search** trên GitHub Pages upload file ảnh cục bộ sang link tạm HTTPS (`litterbox.catbox.moe` 1h hoặc fallback `catbox.moe`) mà **không bị trình duyệt chặn CORS**.

> Mẹo: Nếu bạn không muốn deploy Worker, có 2 cách miễn phí khác ngay trong app:
> 1. Bấm **🤖 Phân tích ảnh bằng Gemini Vision** — chạy trực tiếp bằng API key Gemini, không cần upload ra ngoài.
> 2. Dán API Key miễn phí của **ImgBB** (`api.imgbb.com`) vào phần cài đặt Upload trong tab Reverse Image.

## Cách deploy (1 phút, Free Tier 100.000 requests/ngày)

1. Cài Wrangler hoặc dùng `npx`:
   ```bash
   cd worker
   npx wrangler login
   npx wrangler deploy
   ```
2. Copy URL Worker sau khi deploy (ví dụ `https://media-search-pro-cors-worker.<subdomain>.workers.dev`).
3. Mở **Media Search Pro** -> tab **Reverse Image** -> mở mục **⚙️ Cấu hình Upload không lỗi CORS** -> dán URL Worker -> **Lưu**.

## Endpoints

- `GET /health` — Kiểm tra Worker đang hoạt động
- `POST /upload` — Nhận `multipart/form-data` với field `file`, trả về `{ "ok": true, "url": "https://...", "provider": "litterbox" | "catbox" }`
