# Lucky Tết – máy gắp thú nhận lì xì

## Chạy thử
Mở `index.html` bằng Chrome hoặc Edge (nhấp đúp là được). Cần có mạng, vì thư viện 3D (three.js 0.170.0) và phông chữ tải từ internet.

## Cấu trúc
- `index.html`: khung trang và phần chữ
- `css/style.css`: màu sắc, bố cục
- `js/config.js`: số lượt, mệnh giá, tỷ lệ, lời chúc
- `js/game.js`: âm thanh, cảnh 3D, vật lý, càng gắp, kết quả, lịch sử

## Chỉnh nhanh trong `js/config.js`
- `turns`: số lượt mỗi ván
- `winRate`: tỷ lệ gắp trúng khi đã đặt càng đúng chỗ, `.75` là 75%
- `grabRadius`: tầm bắt của càng. Lệch khỏi đầu thú quá mức này là gắp hụt, số càng nhỏ càng khó.
- `missPenalty`: tiền bị trừ mỗi lần gắp hụt hoặc làm rớt thú, mặc định 10.000đ. Ví không xuống dưới 0đ, đặt `0` để tắt.
- `prizes`: từng cặp `[mệnh giá, tỷ lệ]`. Tỷ lệ hiện cộng lại bằng 100, nên mỗi số chính là phần trăm.
- `wishes`: lời chúc theo mức. `small` dưới 10k, `mid` từ 10k, `big` từ 50k, `jackpot` từ 100k.

## Điều khiển
- Phím mũi tên hoặc kéo tay cầm: di chuyển càng
- Space hoặc nút Gắp!: gắp
- Kéo chuột (vuốt trên điện thoại): đổi góc nhìn

## Đưa lên mạng
Trang tĩnh, không cần máy chủ riêng. Tải cả thư mục lên Netlify, Vercel hoặc GitHub Pages là chạy.

Tải lại trang (F5) là chơi lại từ đầu: đủ lượt, ví lộc trống. Bấm Ván mới cũng làm trống ví lộc. Trang chỉ nhớ nút bật/tắt nhạc và âm thanh. Trò chơi chỉ để vui, không quy đổi tiền thật.
