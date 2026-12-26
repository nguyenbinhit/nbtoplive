# Trang giới thiệu NBTopLive

Trang tĩnh, sửa thẳng HTML và CSS rồi đẩy lên `main`. Xem thử:

```powershell
py -3 -m http.server 4173 --bind 127.0.0.1
```

- `index.html`, `assets/home.css`, `assets/home.js`: trang chủ. `assets/site.css`, `assets/site.js`: phần dùng chung với hai trang pháp lý.
- **Nút tải:** đang mở, trỏ tới bản mới nhất trên GitHub Releases. Muốn đóng lại, đổi `DOWNLOAD_OPEN` thành `false` ở đầu `assets/home.js`.
- **Địa chỉ trang:** https://nbtoplive.pages.dev/ (Cloudflare Pages, dự án `nbtoplive`). Trang KHÔNG tự cập nhật khi đẩy lên git: sửa xong phải đưa lên lại bằng `wrangler pages deploy`. GitHub Pages đã tắt.
- `assets/quay/`: cảnh quay thẳng từ overlay của app (tên người xem là mẫu), mỗi cảnh một `.mp4` (H.264, không tiếng) và một `.webp` cùng tên làm ảnh tĩnh. Cảnh dọc 720×1280, trò chơi 720×720. Thêm một thẻ mới: đặt hai file vào đây rồi chép một dòng `<button class="it" data-c="tên">`; `--y` là vị trí cắt theo chiều dọc.
- `assets/app/`: ảnh chụp cửa sổ app.
- `src/stage.js` + `src/gifts.js`: điện thoại 3D ở đầu trang (three.js), phát chính thẻ `<video id="live">`. Sửa xong thì đóng gói lại, không sửa trực tiếp `assets/stage.js`:

      npx esbuild src/stage.js --bundle --minify --format=esm --target=es2020 --legal-comments=none --alias:three=<đường dẫn three.module.js> --outfile=assets/stage.js

`assets/stage.js` có chứa three.js (giấy phép MIT, © 2010-2023 three.js authors). Phông Lalezar và Be Vietnam Pro theo giấy phép SIL OFL 1.1.

Trang chỉ giới thiệu vài mẫu (7 trò chơi, 8 hũ), không có nút "xem tất cả": muốn dùng hết thì tải app. Đừng đưa đủ danh sách lên trang.
