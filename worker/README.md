# Cloudflare Worker — Personal Sync Hub (`personal-sync-hub` + D1)

Worker dùng chung cho các ứng dụng GitHub Pages cá nhân trên `https://hituongvypham-hue.github.io`:
1. **Đồng bộ cấu hình đa app** qua **Cloudflare D1** (`personal-sync-db`) tách riêng theo `app_id` (vd: `tim-tat-ca`, sau này có thể gộp thêm `plainreader`, `duoscreen`).
2. **Bảo mật đầu cuối (E2EE):** Dữ liệu (gồm cả API key) được mã hóa **AES-GCM-256** ngay trên trình duyệt bằng **1 Master PIN** duy nhất trước khi gửi lên D1. Worker chỉ lưu hash SHA-256 trong secret `SYNC_PIN_HASH` (không lưu plain text PIN).
3. **Backup tự động:** Mỗi `app_id` giữ sẵn **5 bản snapshot gần nhất** trên D1 để khôi phục 1 chạm khi cần.
4. **Upload Proxy không lỗi CORS:** Endpoint `POST /upload` chuyển tiếp ảnh tạm cho tab Reverse Image Search (`litterbox.catbox.moe` 1h / fallback `catbox.moe`).

## URL đang hoạt động

- **Hub URL:** `https://personal-sync-hub.dinoleeht2m.workers.dev`
- **Database D1:** `personal-sync-db` (`bfac3aa2-2c17-4ed3-8df7-0b1cd5889c0e`)

## Endpoints

| Method | Path | Auth | Mô tả |
|---|---|---|---|
| `GET` | `/health` | Không | Kiểm tra Worker đang hoạt động |
| `GET` | `/sync/:appId` | `Bearer <sha256>` | Đọc bản sync hiện tại của `appId` |
| `PUT` | `/sync/:appId` | `Bearer <sha256>` | Lưu bản sync mới & tự tạo backup (giữ 5 bản gần nhất) |
| `GET` | `/backups/:appId` | `Bearer <sha256>` | Liệt kê 5 bản backup gần nhất (thêm `?id=<id>` để lấy nội dung) |
| `POST` | `/upload` | `Bearer` hoặc Origin allowlist | Upload ảnh tạm HTTPS không lỗi CORS |

## Dùng chung 1 Master PIN trên nhiều trang GitHub Pages

Vì tất cả repo GitHub Pages cùng tài khoản đều chạy chung origin `https://hituongvypham-hue.github.io`, chúng dùng chung `localStorage`. Lưu Master PIN vào key `cf_personal_sync_pin` (và Hub URL vào `cf_personal_sync_url`) để nhập 1 lần dùng chung cho cả 3 trang!

## Cập nhật Worker / Đổi Master PIN (tùy chọn bằng CLI)

```bash
cd worker
npx wrangler deploy
# Đổi PIN: tính SHA-256("personal-sync-v1:<PIN_MỚI>") rồi:
npx wrangler secret put SYNC_PIN_HASH
```
