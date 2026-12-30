/* ====== CHỈNH Ở ĐÂY ====== */
const CONFIG={
  turns:5,                       // số lượt mỗi ván
  winRate:.5,                    // tỷ lệ gắp trúng mỗi lượt: 0 = luôn hụt, .5 = 50%, 1 = luôn trúng
  prizes:[                       // [mệnh giá, độ thường gặp] – số càng lớn càng dễ ra
    [1000,4],[2000,6],[5000,10],[10000,28],[20000,26],[50000,20],[100000,4.5],[200000,1.5]],
  wishes:{
    small:['Lộc nhỏ mà duyên to, cả năm vui phơi phới!','Khởi đầu nhẹ nhàng, tiền vào từ từ mà đều đều!','Của ít lòng nhiều, cười tươi đón Tết nha!'],
    mid:['Vạn sự như ý, phát tài phát lộc!','Năm mới bình an, tiền vô như nước!','Sức khoẻ dồi dào, lộc lá đầy nhà!'],
    big:['Lộc đỏ tay, may mắn cả năm!','An khang thịnh vượng, tấn tài tấn lộc!'],
    jackpot:['Trúng lớn rồi! Năm nay hứa hẹn đại phát!','Thần Tài gõ cửa đúng nhà bạn rồi!']}
};
