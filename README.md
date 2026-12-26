# Trang web NBTopLive

Trang tĩnh (HTML, CSS, JS), không cần bước build để đăng: đưa cả thư mục lên bất kỳ nơi chứa web tĩnh nào.

Xem thử trên máy, rồi mở http://localhost:4173

    py -3 -m http.server 4173 --bind 127.0.0.1

## Khi phát hành bản cài

Mở `assets/home.js`, đổi `DOWNLOAD_OPEN = false` thành `true`. Nút tải và dòng lệnh cài sẽ hiện, trỏ tới bản phát hành mới nhất trên GitHub.

## Sửa gì ở đâu

- Nội dung: `index.html`. Màu, chữ dùng chung: `assets/site.css`. Bố cục trang chủ: `assets/home.css`.
- Zalo, Messenger, email: đầu file `assets/site.js` và các link trong `index.html`.
- Sân khấu 3D: `src/stage.js` và `src/gifts.js`. Sửa xong phải đóng gói lại ra `assets/stage.js` (three.js r160):

      npx esbuild src/stage.js --bundle --minify --format=esm --target=es2020 --legal-comments=none --alias:three=<đường dẫn three.module.js> --outfile=assets/stage.js

- Ảnh minh hoạ trong `assets/art/`: `tools/art.js` vẽ, chạy `node tools/art.mjs <esbuild> <three.module.js> <thư mục public của app>`.

`assets/stage.js` có chứa three.js (giấy phép MIT, © 2010-2023 three.js authors). Phông Archivo theo giấy phép SIL OFL 1.1.
