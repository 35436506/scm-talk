# Slide · Phát triển năng lực người làm SCM (YEP ERX 12/12/2026)

Bản trình chiếu chạy trên web, không cần cài thư viện nào. Railway chỉ cần Node 18 trở lên.

## Cấu trúc

```
index.html            12 slide và ghi chú người nói
assets/deck.css       giao diện slide
assets/player.css     khung trình chiếu, chế độ người nói
assets/player.js      điều khiển chuyển slide
assets/erx-logo-white.png
server.js             máy chủ tĩnh cho Railway (đọc biến PORT)
package.json          lệnh start: node server.js
```

## Chạy thử trên máy

```bash
node server.js
# mở http://localhost:3000
```

## Đưa lên GitHub

```bash
cd scm-talk-deck
git init
git add .
git commit -m "Slide YEP ERX: phát triển năng lực người làm SCM"
git branch -M main
git remote add origin https://github.com/<tai-khoan>/scm-talk-deck.git
git push -u origin main
```

## Deploy lên Railway

1. Vào railway.app → **New Project** → **Deploy from GitHub repo** → chọn `scm-talk-deck`.
2. Railway tự nhận ra dự án Node và chạy `npm start`. Không cần đặt biến môi trường.
3. Vào **Settings → Networking → Generate Domain** để có đường link.
4. (Tùy chọn) Trong **Settings → Deploy → Healthcheck Path**, điền `/health`.

Mỗi lần `git push` lên nhánh `main`, Railway sẽ tự deploy lại.

## Phím tắt khi trình chiếu

| Phím | Tác dụng |
|---|---|
| → , Space, Enter, PageDown | Slide tiếp (slide 2 bấm thêm một lần để hiện đáp án) |
| ← , PageUp | Lùi lại |
| F | Toàn màn hình |
| P | Mở màn hình người nói ở cửa sổ mới |
| N | Hiện/ẩn ghi chú ngay dưới slide (dùng khi tập) |
| Home / End | Về slide đầu / cuối |

Bấm chuột nửa phải màn hình để đi tiếp, một phần tư bên trái để lùi; trên điện thoại vuốt trái/phải.

**Màn hình người nói:** bấm P trên cửa sổ đang chiếu, kéo cửa sổ người nói sang laptop, còn cửa sổ chính để trên máy chiếu và bấm F. Hai cửa sổ tự đồng bộ: bấm tiếp ở bên nào thì bên kia cũng chuyển theo. Màn hình người nói có slide hiện tại, slide kế tiếp, đồng hồ đếm giờ và lời nói của từng slide.

Có thể mở thẳng một slide bằng `#số`, ví dụ `.../#8`.

## Lưu ý

- Ghi chú người nói nằm trong `index.html`. Ai xem mã nguồn trang cũng đọc được. Nếu không muốn công khai, xóa các thẻ `<aside>…</aside>` trước khi push (khi đó màn hình người nói sẽ không còn lời nói).
- Trang trên Railway cần có mạng để mở. Nếu lo mạng hội trường yếu, mở sẵn trang trước khi lên nói (đã tải xong thì chuyển slide không cần mạng), hoặc chạy `node server.js` ngay trên laptop. Khi hoàn toàn không có mạng, slide vẫn chạy nhưng phông Be Vietnam Pro (tải từ Google Fonts) sẽ được thay bằng Arial.
