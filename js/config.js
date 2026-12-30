/* ====== CHỈNH Ở ĐÂY ====== */
const CONFIG={
  turns:5,                       // số lượt mỗi ván
  winRate:.75,                   // tỷ lệ gắp trúng, chỉ tính khi đặt càng đúng chỗ: 0 = luôn hụt, .75 = 75%, 1 = luôn trúng
  grabRadius:.45,                // tầm bắt của càng: đầu thú lệch quá mức này là gắp hụt (nhỏ = khó, lớn = dễ)
  missPenalty:10000,             // tiền bị trừ mỗi lần gắp hụt hoặc làm rớt thú, ví không xuống dưới 0đ (0 = không trừ)
  prizes:[                       // [mệnh giá, độ thường gặp] – số càng lớn càng dễ ra
    [5000,10],[10000,24],[20000,24.5],[50000,28],[100000,12],[200000,1.5]],
  wishes:{
    small:['Lộc nhỏ mà duyên to, cả năm vui phơi phới!','Khởi đầu nhẹ nhàng, tiền vào từ từ mà đều đều!','Của ít lòng nhiều, cười tươi đón Tết nha!'],
    mid:['Vạn sự như ý, phát tài phát lộc!','Năm mới bình an, tiền vô như nước!','Sức khoẻ dồi dào, lộc lá đầy nhà!'],
    big:['Lộc đỏ tay, may mắn cả năm!','An khang thịnh vượng, tấn tài tấn lộc!'],
    jackpot:['Trúng lớn rồi! Năm nay hứa hẹn đại phát!','Thần Tài gõ cửa đúng nhà bạn rồi!']}
};
