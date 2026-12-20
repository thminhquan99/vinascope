/* =========================================================
   Dữ liệu mô phỏng (MP). Không phải số thật của Vinamilk.
   Các tình huống T1–T8 được cài sẵn theo bản phân tích 4 mục.
   ========================================================= */
(function () {
  // Seeded RNG so mọi lần mở ra cùng một bộ số
  let seed = 20261219;
  function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  function noise(a) { return (rnd() - 0.5) * 2 * a; }

  const SOURCES = [
    { id: 'N1', name: 'Bình luận YouTube về sữa', short: 'YouTube', type: 'CK', method: 'YouTube Data API v3 (chính thức)', modules: [1, 2, 3], records: 1240, unit: 'bình luận', host: 'youtube.com', path: '/watch?v=', kind: 'video' },
    { id: 'N2', name: 'Đánh giá gian hàng chính hãng trên sàn', short: 'Đánh giá sàn', type: 'CK', method: 'File xuất từ trang quản trị người bán (không cào)', modules: [1, 2, 4], records: 980, unit: 'đánh giá', host: 'seller-center.san-tmdt.vn', path: '/export/reviews/', kind: 'review' },
    { id: 'N3', name: 'Bình luận fanpage Vinamilk', short: 'Fanpage', type: 'CK', method: 'Graph API cho trang mình quản lý', modules: [1, 2, 3], records: 780, unit: 'bình luận', host: 'facebook.com', path: '/vinamilk/posts/', kind: 'post' },
    { id: 'N4', name: 'Mức quan tâm tìm kiếm Google', short: 'Google Trends', type: 'CK', method: 'Google Trends, theo từ khóa', modules: [2, 3], records: 64, unit: 'từ khóa', host: 'trends.google.com', path: '/explore?q=', kind: 'trend' },
    { id: 'N5', name: 'Nhật ký tìm kiếm eShop & app', short: 'Log tìm kiếm', type: 'NB', method: 'Sự kiện web gửi về API', modules: [1, 3], records: 200000, unit: 'lượt tìm', host: 'eshop.internal', path: '/events/search/', kind: 'log' },
    { id: 'N6', name: 'Nhật ký phiên: xem, giỏ, thanh toán', short: 'Log phiên', type: 'NB', method: 'Sự kiện web gửi về API', modules: [3, 4], records: 60000, unit: 'phiên', host: 'eshop.internal', path: '/events/session/', kind: 'log' },
    { id: 'N7', name: 'Đơn hàng online', short: 'Đơn online', type: 'NB', method: 'Bảng đơn hàng', modules: [2, 4], records: 41800, unit: 'đơn', host: 'oms.internal', path: '/orders/', kind: 'table' },
    { id: 'N8', name: 'Giao dịch thẻ thành viên cửa hàng', short: 'Thẻ thành viên', type: 'NB', method: 'File xuất, SĐT đã băm', modules: [1, 4], records: 126400, unit: 'giao dịch', host: 'crm.internal', path: '/loyalty/tx/', kind: 'table' },
    { id: 'N9', name: 'Ghi chú tổng đài & tin nhắn CSKH', short: 'Tổng đài', type: 'NB', method: 'File xuất, đã xóa thông tin cá nhân', modules: [1, 2, 3, 4], records: 3420, unit: 'ghi chú', host: 'cs.internal', path: '/tickets/', kind: 'ticket' },
    { id: 'N10', name: 'Tồn kho & hết hàng theo cửa hàng', short: 'Tồn kho', type: 'NB', method: 'Bảng tồn kho', modules: [3, 4], records: 87600, unit: 'dòng', host: 'wms.internal', path: '/stock/', kind: 'table' },
    { id: 'N11', name: 'Danh mục, lịch đổi bao bì, giá, khuyến mãi', short: 'Danh mục', type: 'NB', method: 'Bảng tra cứu', modules: [1, 2, 3, 4], records: 120, unit: 'sản phẩm', host: 'pim.internal', path: '/sku/', kind: 'table' },
  ];

  const MODULES = [
    {
      id: 1, key: 'switch', name: 'Khách chuyển hãng', orig: 'Switch Radar',
      q: 'Ai đang bỏ sang hãng nào, vì sao, và có quay lại không?',
      behaviors: [
        ['1.1', 'Nói công khai đã bỏ Vinamilk sang hãng khác', ['N1', 'N2', 'N3'], 112],
        ['1.2', 'Nói công khai đã chuyển từ hãng khác sang Vinamilk', ['N1', 'N2', 'N3'], 41],
        ['1.3', 'Tìm tên hãng khác ngay trên eShop', ['N5'], 1860],
        ['1.4', 'Khách thành viên thôi mua hẳn một ngành hàng', ['N8'], 214],
        ['1.5', 'Chuyển xuống dòng rẻ hơn trong Vinamilk', ['N7', 'N8'], 133],
        ['1.6', 'Khiếu nại kèm câu “sẽ đổi hãng”', ['N9'], 58],
        ['1.7', 'Quay lại sau khi đã chuyển đi', ['N8'], 36],
      ],
      metrics: [
        ['m11', 'Khách đến – đi', '(vào − ra) / (vào + ra)'],
        ['m12', 'Mỗi lý do chiếm bao nhiêu', 'kèm khoảng tin cậy 95%'],
        ['m13', 'Hãng hút khách bất thường', 'ESI, đáng lo từ 1,3'],
        ['m14', 'Tỷ lệ thôi mua cả ngành hàng', 'dựa trên hành động thật'],
        ['m15', 'Bao lâu sau sự kiện thì khách đi', 'số ngày'],
        ['m16', 'Tỷ lệ quay lại', '1.7 / 1.4'],
      ],
    },
    {
      id: 2, key: 'workaround', name: 'Khách tự biến tấu', orig: 'Workaround Mining',
      q: 'Khách đang tự “chế” sản phẩm ra sao, và điều đó cho thấy mình còn thiếu gì?',
      behaviors: [
        ['2.1', 'Pha loãng hoặc giảm ngọt', ['N1', 'N2', 'N3'], 48],
        ['2.2', 'Trộn với thứ khác để làm món', ['N1', 'N3', 'N4'], 97],
        ['2.3', 'Đổi cách bảo quản hoặc cách dùng', ['N1', 'N2'], 19],
        ['2.4', 'Chia nhỏ, đóng lại bao bì', ['N1', 'N2', 'N9'], 27],
        ['2.5', 'Dùng cho người khác đối tượng trên bao bì', ['N1', 'N2'], 22],
        ['2.6', 'Hay mua kèm những món lạ', ['N7', 'N8'], 1420],
        ['2.7', 'Tìm công thức có nhắc tên sản phẩm', ['N4'], 8],
        ['2.8', 'Hỏi tổng đài cách pha, cách dùng', ['N9'], 63],
      ],
      metrics: [
        ['m21', 'Số người biến tấu', 'mỗi người đếm một lần'],
        ['m22', 'Tốc độ lan', 'so với 4 tuần trước'],
        ['m23', 'Mức được chia sẻ', 'so với bài thường trên kênh'],
        ['m24', 'Mức hay mua chung', 'lift'],
        ['m25', 'Tỷ lệ tự chế vì chưa vừa ý', 'theo sản phẩm'],
      ],
    },
    {
      id: 3, key: 'demand', name: 'Nhu cầu ẩn', orig: 'Invisible Demand',
      q: 'Khách muốn mua gì mà không mua được, và vì sao?',
      behaviors: [
        ['3.1', 'Tìm không ra kết quả nào', ['N5'], 1490],
        ['3.2', 'Có kết quả nhưng không bấm sản phẩm nào', ['N5', 'N6'], 2310],
        ['3.3', 'Gõ lại nhiều lần', ['N5'], 980],
        ['3.4', 'Gõ nhu cầu thay vì tên sản phẩm', ['N5', 'N4'], 1140],
        ['3.5', 'Tìm tên cũ hoặc sản phẩm đã ngừng', ['N5', 'N11'], 96],
        ['3.6', 'Hết hàng mà vẫn nhiều lượt xem', ['N6', 'N10'], 138],
        ['3.7', 'Không đặt được vì ngoài vùng giao hàng lạnh', ['N6'], 74],
        ['3.8', 'Bỏ giỏ ở một bước thanh toán', ['N6'], 3420],
        ['3.9', 'Giỏ thiếu chút nữa là được miễn phí giao rồi bỏ', ['N6'], 640],
        ['3.10', 'Hỏi “mua ở đâu” mà không ai trả lời', ['N1', 'N3', 'N9'], 37],
      ],
      metrics: [
        ['m31', 'Tỷ lệ tìm mà không thấy', 'trung bình ngành 6,3%'],
        ['m32', 'Tỷ lệ tìm xong bỏ đi', 'theo từ khóa'],
        ['m33', 'Mất khách ở từng bước', 'phễu thanh toán'],
        ['m34', 'Giỏ kẹt dưới mốc miễn phí giao', 'bunching'],
        ['m35', 'Tiền bỏ lỡ ước tính', 'đ / tháng'],
      ],
    },
    {
      id: 4, key: 'lost', name: 'Khách đã rời bỏ', orig: 'Lost Customer Intelligence',
      q: 'Ai đang dần bỏ đi, họ đã gặp chuyện gì, và nên gọi lại ai trước?',
      behaviors: [
        ['4.1', 'Lâu hơn thường lệ mà chưa quay lại mua', ['N7', 'N8'], 612],
        ['4.2', 'Mua thưa dần', ['N7', 'N8'], 288],
        ['4.3', 'Chuyển sang gói nhỏ hơn hoặc dòng rẻ hơn', ['N7', 'N8'], 133],
        ['4.4', 'Bỏ một ngành hàng', ['N8'], 214],
        ['4.5', 'Không mua bản mới sau khi đổi bao bì', ['N7', 'N8', 'N11'], 214],
        ['4.6', 'Vừa gặp chuyện không vui thì ngừng mua', ['N8', 'N9', 'N10', 'N11'], 176],
        ['4.7', 'Chỉ mua khi có khuyến mãi', ['N7', 'N11'], 341],
        ['4.8', 'Cửa hàng quen đóng cửa hoặc đổi giờ', ['N8'], 22],
        ['4.9', 'Con đã lớn, sản phẩm không còn hợp', ['N8'], 47],
        ['4.10', 'Nói công khai là đã ngừng dùng', ['N1', 'N2', 'N3'], 39],
      ],
      metrics: [
        ['m41', 'Khả năng khách còn mua', 'BG/NBD'],
        ['m42', 'Doanh thu có thể mất', 'đ / 90 ngày'],
        ['m43', 'Tỷ lệ rời bỏ theo nhóm', 'cửa hàng, ngành'],
        ['m44', 'Tỷ lệ rời bỏ sau sự cố', 'so với nhóm tương tự'],
        ['m45', 'Tỷ lệ mua lại bao bì mới', 'migration rate'],
        ['m46', 'Tỷ lệ biết được lý do', 'còn lại: chưa rõ'],
      ],
    },
  ];

  const SCENARIOS = [
    { id: 'T1', mod: [1, 4], plant: 'Tháng 9, sữa tươi 1 lít tăng giá 8%. 6% khách sữa tươi bỏ ngành, 45 bình luận nói chuyển sang “hãng B” vì giá', expect: 'Đợt chuyển hãng, hãng B, lý do giá, sự kiện tăng giá trước đó', found: 'Khách đến – đi −0,46; ESI hãng B 1,41; lý do giá 42%; trễ 9 ngày sau tăng giá', lag: '0,5 ngày', ok: true },
    { id: 'T2', mod: [3, 4], plant: 'Tháng 6, sản phẩm X đổi bao bì và tên. 30% khách cũ không mua bản mới, nhiều người tìm bằng tên cũ', expect: 'Tỷ lệ chuyển sang bản mới thấp, lượt tìm tên cũ ra 0', found: 'Tỷ lệ mua lại bản mới 70%; 96 lượt tìm “sữa X” ra 0 kết quả', lag: '1 ngày', ok: true },
    { id: 'T3', mod: [3], plant: 'Mỗi tháng 420 lượt tìm “ít đường”, “it duong”, “không ngọt” ra 0 kết quả dù danh mục có dòng ít đường', expect: 'Nguyên nhân “có hàng nhưng tìm không ra”, kèm từ đồng nghĩa', found: '420 lượt, gán “có hàng nhưng tìm không ra”, gợi ý 6 từ đồng nghĩa', lag: '0 ngày', ok: true },
    { id: 'T4', mod: [2], plant: 'Phong trào làm sữa chua tại nhà tăng dần 8 tuần. Giỏ có sữa đặc + sữa chua tăng theo', expect: 'Biến tấu đang lan, loại “mở rộng cách dùng”, lift cao', found: '86 người, tốc độ lan 2,3; lift sữa đặc × sữa chua 2,8', lag: '1 ngày', ok: true },
    { id: 'T5', mod: [4], plant: 'Một cửa hàng hết sữa chua 2 tuần. Khách quen trễ nhịp nhiều hơn hẳn', expect: 'Nhóm rời bỏ bất thường, gắn đúng lần hết hàng', found: 'CH Quận 7 – 03: rời bỏ 21,4% so trung vị 8,6%; gắn sự cố hết hàng', lag: '0,5 ngày', ok: true },
    { id: 'T6', mod: [3], plant: 'Nhiều giỏ dồn ở 110.000–128.999 đ rồi bị bỏ', expect: 'Mốc phí giao chặn đơn, gợi ý món nhỏ vượt mốc', found: 'Giỏ dồn dưới mốc gấp 2,14 lần; 640 giỏ bỏ mỗi tháng; gợi ý thêm món 15–25k', lag: '0 ngày', ok: true },
    { id: 'T7', mod: [2, 3], plant: '30 bình luận pha loãng sữa vì quá ngọt, cùng lúc với T3', expect: 'Nối chủ đề “quá ngọt” qua mục 2 và 3', found: '3 nguồn độc lập cùng thấy chuyện “Quá ngọt”', lag: '1 ngày', ok: true },
    { id: 'T8', mod: [1, 2, 3, 4], plant: 'Nhiễu: 300 bình luận rác, 1 tài khoản đăng 40 lần, đợt sale 11/11', expect: 'Không báo nhầm', found: 'Đã lọc 300 bình luận rác và 39 bài trùng, tách riêng đợt 11/11. Không gợi ý nào sinh ra từ nhiễu', lag: '—', ok: true, noise: true },
  ];

  // --------- Time series -----------
  const MONTHS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
  const WEEKS = Array.from({ length: 52 }, (_, i) => 'Tuần ' + (i + 1));

  // Khách đến – đi theo tuần (T1: tăng giá tuần 36)
  const switchBalance = WEEKS.map((_, i) => {
    let v = 0.06 + noise(0.06);
    if (i >= 37) v = -0.12 - Math.min(1, (i - 37) / 4) * 0.36 + noise(0.04);
    if (i >= 46) v = -0.46 + (i - 46) * 0.015 + noise(0.03);
    return +v.toFixed(2);
  });
  const switchOut = WEEKS.map((_, i) => Math.max(0, Math.round((i >= 37 ? 6 + Math.min(6, i - 36) : 2.2) + noise(1.2))));
  const switchIn = WEEKS.map(() => Math.max(0, Math.round(1.6 + noise(1))));

  // Tỷ lệ tìm mà không thấy theo tuần
  const zeroRate = WEEKS.map((_, i) => +(6.1 + (i > 20 ? 2.6 * Math.min(1, (i - 20) / 6) : 0) + noise(0.15)).toFixed(2));

  // Tín hiệu theo ngày cho tổng quan (90 ngày)
  const DAYS = Array.from({ length: 90 }, (_, i) => {
    const d = new Date(2026, 8, 20); d.setDate(d.getDate() + i);
    return d.getDate() + '/' + (d.getMonth() + 1);
  });
  const signalDaily = DAYS.map((_, i) => {
    let v = 120 + Math.sin(i / 6) * 8 + noise(10);
    if (i > 8) v += 40 * Math.min(1, (i - 8) / 10);
    if (i === 52 || i === 53) v += 160; // 11/11 noise (T8)
    return Math.round(v);
  });
  const signalFiltered = signalDaily.map((v, i) => (i === 52 || i === 53) ? Math.round(v - 150 - noise(5)) : Math.round(v * 0.86));

  // --------- Module 1 -----------
  const brands = [
    { b: 'Hãng B', out: 63, in: 14, share: 0.40 },
    { b: 'Hãng A', out: 22, in: 13, share: 0.30 },
    { b: 'Hãng C', out: 15, in: 8, share: 0.18 },
    { b: 'Hãng D', out: 12, in: 6, share: 0.12 },
  ];
  const reasons = [
    { r: 'Giá', k: 47 },
    { r: 'Quá ngọt', k: 21 },
    { r: 'Hết hàng', k: 16 },
    { r: 'Không nhận ra bao bì mới', k: 12 },
    { r: 'Giao trễ', k: 7 },
    { r: 'Khác / chưa rõ', k: 9 },
  ];
  const eventsTimeline = [
    { w: 22, label: 'Đổi bao bì SP X' },
    { w: 36, label: 'Tăng giá 8%' },
    { w: 45, label: '11/11' },
  ];

  // --------- Module 2 -----------
  const workarounds = [
    { id: 'W1', name: 'Làm sữa chua tại nhà bằng sữa đặc', type: 'Mở rộng cách dùng', people: 86, speed: 2.3, spread: 3.1, prod: 'Sữa đặc Ông Thọ', trend: [8, 11, 15, 22, 31, 44, 61, 86], scen: 'T4' },
    { id: 'W2', name: 'Pha loãng vì quá ngọt', type: 'Bù khuyết điểm', people: 34, speed: 1.4, spread: 1.6, prod: 'Sữa tươi có đường 1L', trend: [14, 15, 17, 18, 22, 25, 29, 34], scen: 'T7' },
    { id: 'W3', name: 'Mua hộp 1L chia bình cho con mang đi học', type: 'Tiết kiệm', people: 27, speed: 1.2, spread: 1.2, prod: 'Sữa tươi 1L', trend: [18, 19, 20, 21, 22, 24, 25, 27] },
    { id: 'W4', name: 'Sữa của con mà ông bà cũng uống', type: 'Mở rộng cách dùng', people: 22, speed: 0.9, spread: 0.8, prod: 'Sữa bột trẻ em', trend: [23, 24, 22, 23, 22, 21, 22, 22] },
    { id: 'W5', name: 'Làm đá viên sữa cho bé', type: 'Mở rộng cách dùng', people: 19, speed: 1.1, spread: 2.2, prod: 'Sữa tươi 180ml', trend: [14, 15, 15, 16, 17, 17, 18, 19] },
    { id: 'W6', name: 'Trộn có đường với không đường', type: 'Bù khuyết điểm', people: 14, speed: 1.0, spread: 0.9, prod: 'Sữa tươi 1L', trend: [12, 13, 13, 14, 13, 14, 14, 14] },
    { id: 'W7', name: 'Pha trà sữa tại nhà', type: 'Mở rộng cách dùng', people: 11, speed: 1.6, spread: 1.4, prod: 'Sữa đặc Ông Thọ', trend: [4, 5, 5, 6, 7, 8, 9, 11] },
  ];
  const liftProducts = ['Sữa đặc', 'Sữa chua', 'Sữa tươi 1L', 'Ngũ cốc', 'Trà', 'Bánh'];
  const liftMatrix = [
    [null, 2.8, 0.9, 1.1, 1.9, 1.2],
    [2.8, null, 1.1, 1.3, 0.8, 1.0],
    [0.9, 1.1, null, 1.6, 0.7, 1.4],
    [1.1, 1.3, 1.6, null, 0.9, 1.2],
    [1.9, 0.8, 0.7, 0.9, null, 1.0],
    [1.2, 1.0, 1.4, 1.2, 1.0, null],
  ];
  const yogurtTrend = [22, 25, 31, 38, 47, 58, 69, 81];

  // --------- Module 3 -----------
  const zeroQueries = [
    { q: 'ít đường', n: 180, cause: 'Có hàng nhưng tìm không ra', fix: 'Thêm đồng nghĩa → Sữa tươi ít đường', scen: 'T3' },
    { q: 'it duong', n: 140, cause: 'Có hàng nhưng tìm không ra', fix: 'Chuẩn hóa không dấu', scen: 'T3' },
    { q: 'không ngọt', n: 100, cause: 'Có hàng nhưng tìm không ra', fix: 'Thêm đồng nghĩa → Không đường', scen: 'T3' },
    { q: 'sữa x (tên cũ)', n: 96, cause: 'Có hàng nhưng tìm không ra', fix: 'Ánh xạ tên cũ → tên mới', scen: 'T2' },
    { q: 'sữa hạt óc chó', n: 64, cause: 'Chưa có sản phẩm', fix: 'Đưa vào danh sách ý tưởng SP mới' },
    { q: 'probi vị dâu', n: 52, cause: 'Hết hàng', fix: 'Báo điều phối hàng' },
    { q: 'kem dừa', n: 41, cause: 'Hết hàng', fix: 'Báo điều phối hàng' },
    { q: 'sữa cho người già không lactose', n: 38, cause: 'Chưa có sản phẩm', fix: 'Danh sách ý tưởng SP mới' },
  ];
  const causes = [
    { c: 'Có hàng nhưng tìm không ra', n: 516, owner: 'Đội eShop' },
    { c: 'Vướng ở bước thanh toán', n: 640, owner: 'Đội eShop' },
    { c: 'Hết hàng', n: 138, owner: 'Điều phối hàng' },
    { c: 'Chưa có sản phẩm', n: 102, owner: 'R&D' },
    { c: 'Ngoài vùng giao', n: 74, owner: 'Logistics' },
  ];
  const funnel = [
    { s: 'Có giỏ hàng', n: 10000 },
    { s: 'Nhập địa chỉ', n: 6820 },
    { s: 'Xem phí giao', n: 4930 },
    { s: 'Thanh toán', n: 3610 },
    { s: 'Đặt hàng', n: 2980 },
  ];
  // histogram giá trị giỏ (10k bins 50k..250k), T6 bunching 110–129k
  const cartBins = [];
  for (let v = 50; v < 250; v += 10) {
    let base = 260 * Math.exp(-Math.pow((v - 140) / 70, 2)) + 40;
    if (v >= 110 && v < 130) base *= 1.9;
    if (v >= 130 && v < 150) base *= 0.8;
    cartBins.push({ from: v * 1000, to: (v + 10) * 1000, n: Math.round(base + noise(10)), aband: v >= 110 && v < 130 ? 0.71 : 0.38 + noise(0.04) });
  }
  const districts = [
    ['Thủ Đức', 18], ['Q.7', 4], ['Q.1', 0], ['Bình Tân', 11], ['Nhà Bè', 14], ['Hóc Môn', 9],
    ['Q.12', 6], ['Gò Vấp', 2], ['Tân Phú', 3], ['Củ Chi', 5], ['Bình Chánh', 13], ['Q.8', 2],
  ];

  // --------- Module 4 -----------
  const palive = [];
  for (let i = 0; i < 20; i++) {
    const x = i * 5 + 2.5;
    let n = 40 + 260 * Math.pow(x / 100, 3) + (x < 30 ? 70 - x : 0);
    palive.push({ from: i * 5, to: i * 5 + 5, n: Math.round(n + noise(8)) });
  }
  const stores = Array.from({ length: 20 }, (_, i) => {
    const name = ['Q.1 – 01', 'Q.3 – 02', 'Q.7 – 03', 'Q.10 – 04', 'Bình Thạnh – 05', 'Phú Nhuận – 06', 'Tân Bình – 07', 'Gò Vấp – 08', 'Thủ Đức – 09', 'Q.5 – 10', 'Q.6 – 11', 'Q.8 – 12', 'Q.11 – 13', 'Tân Phú – 14', 'Bình Tân – 15', 'Q.4 – 16', 'Q.2 – 17', 'Q.9 – 18', 'Hà Nội – 19', 'Đà Nẵng – 20'][i];
    const rate = i === 2 ? 21.4 : +(8.1 + noise(2.2)).toFixed(1);
    return { name: 'CH ' + name, rate, customers: Math.round(200 + rnd() * 140) };
  });
  const incidents = [
    { i: 'Hết hàng', d: 11.8, n: 142 },
    { i: 'Khiếu nại chưa xử lý', d: 6.5, n: 58 },
    { i: 'Tăng giá', d: 4.2, n: 612 },
    { i: 'Giao trễ', d: 3.1, n: 97 },
  ];
  const causeNames = ['Hết hàng tại CH quen', 'Tăng giá sữa tươi', 'Không nhận ra bao bì mới', 'Quá ngọt', 'Chỉ mua khi có KM', 'Chưa rõ'];
  const callList = Array.from({ length: 24 }, (_, i) => {
    const p = +(0.04 + rnd() * 0.26).toFixed(2);
    const spend = Math.round((380 + rnd() * 900) / 10) * 10 * 1000;
    const risk = Math.round((1 - p) * spend * 0.41);
    const c = causeNames[Math.floor(rnd() * causeNames.length)];
    const store = stores[Math.floor(rnd() * 20)].name;
    return { id: 'KH-' + (Math.floor(rnd() * 0xfffff)).toString(16).toUpperCase().padStart(5, '0'), p, spend, risk, cause: c, store, last: Math.round(30 + rnd() * 60), group: i % 2 ? 'Đối chứng' : 'Liên hệ' };
  }).sort((a, b) => b.risk - a.risk);
  const scatterPts = Array.from({ length: 180 }, () => {
    const p = rnd();
    const spend = 150 + Math.pow(rnd(), 1.6) * 1400;
    return { p, spend: Math.round(spend), risk: Math.round((1 - p) * spend * 0.41) };
  });

  // --------- Themes (cross-lens) -----------
  const THEMES = [
    { id: 'TH1', name: 'Quá ngọt, muốn ít đường', lens: [1, 2, 3, 4], evs: 4.11, c: 0.90, score: 3.70, s: 3, scen: ['T3', 'T7'], kind: 'money' },
    { id: 'TH2', name: 'Không nhận ra bao bì mới của sản phẩm X', lens: [3, 4], evs: 3.21, c: 0.62, score: 1.99, s: 1, scen: ['T2'], kind: 'money' },
    { id: 'TH3', name: 'Tăng giá sữa tươi 1L đẩy khách sang hãng B', lens: [1, 4], evs: 1.65, c: 0.81, score: 1.34, s: 2, scen: ['T1'], kind: 'money' },
    { id: 'TH4', name: 'Mốc miễn phí giao 129.000 đ chặn đơn', lens: [3], evs: 7.74, c: 0.84, score: 6.50, s: 0, scen: ['T6'], kind: 'money' },
    { id: 'TH5', name: 'Hết sữa chua 2 tuần tại CH Quận 7 – 03', lens: [4], evs: 0.76, c: 0.74, score: 0.56, s: 0, scen: ['T5'], kind: 'money' },
    { id: 'TH6', name: 'Làm sữa chua tại nhà bằng sữa đặc', lens: [2], evs: 0, c: 0.88, score: 0, s: 2, scen: ['T4'], kind: 'idea' },
  ];

  const SUGGESTIONS = [
    {
      id: 'S1', theme: 'TH1', title: 'Cho ô tìm kiếm hiểu “ít đường”, rồi nhắn 108 khách lỡ nhịp về dòng ít đường',
      lens: [1, 2, 3, 4], score: 3.70, c: 0.90, owner: 'Đội eShop', status: 'Mới',
      body: [
        'Mình đã có dòng sữa tươi ít đường, vậy mà mỗi tháng vẫn có {420} lượt khách gõ “ít đường”, “it duong”, “không ngọt” rồi không thấy gì. Tức là khách không tìm ra, chứ không phải mình thiếu sản phẩm.',
        'Chuyện “ngọt quá” còn hiện ra ở ba chỗ khác: {108} khách thành viên lâu rồi chưa quay lại và có nhắc tới độ ngọt, {34} người tự pha loãng sữa cho bớt ngọt (tăng {40%} trong 4 tuần), và {21} trên {112} người bỏ sang hãng khác nói lý do là ngọt.',
      ],
      actions: ['Thêm 6 từ đồng nghĩa vào ô tìm kiếm: ít đường, it duong, không ngọt, khong ngot, giảm đường, ít ngọt', 'Nhắn giới thiệu dòng ít đường cho 54 trong số 108 khách lâu chưa quay lại, 54 người còn lại làm nhóm đối chứng', 'Sau 30 ngày, so số khách quay lại giữa hai nhóm'],
      trace: [['Tìm không ra', '420 lượt × 0,8 × 12% × 62.500 đ', '2,52 tr'], ['Khách lỡ nhịp vì ngọt', '108 khách × 180.000 đ/tháng × 41% × 20% kéo lại được (giả định)', '1,59 tr'], ['Tổng tiền', '', '4,11 tr'], ['Độ tin', 'min(1; 0,69 × (1 + 0,15 × 2))', '0,90'], ['Sau khi tính độ tin', '4,11 × 0,90', '3,70 tr / tháng']],
      evidence: [['N5', 'r-n5-1'], ['N1', 'r-n1-2'], ['N3', 'r-n3-1'], ['N2', 'r-n2-2'], ['N8', 'r-n8-1']],
    },
    {
      id: 'S2', theme: 'TH2', title: 'Cho ô tìm kiếm hiểu tên cũ của sản phẩm X, rồi báo 214 khách cũ về bao bì mới',
      lens: [3, 4], score: 1.99, c: 0.62, owner: 'Marketing', status: 'Mới',
      body: [
        'Từ khi sản phẩm X đổi tên và bao bì hồi tháng 6, chỉ {70%} khách cũ mua lại bản mới. {214} khách vẫn chưa mua, và mỗi tháng có {96} lượt tìm bằng tên cũ mà không ra gì.',
        'Chưa thấy ai chê công thức mới, nên nhiều khả năng khách chỉ không nhận ra sản phẩm. Độ tin vẫn còn thấp vì mới có một nguồn cho thấy điều này.',
      ],
      actions: ['Cho eShop hiểu “sữa X” và 3 cách gõ khác đều là tên mới', 'Gửi ảnh bao bì cũ và mới đặt cạnh nhau cho 107 khách, 107 khách còn lại làm nhóm đối chứng', 'Sau 4 tuần, xem có thêm bao nhiêu khách mua bản mới'],
      trace: [['Khách chưa mua bản mới', '214 khách × 150.000 đ/tháng × 41% × 20% kéo lại được (giả định)', '2,63 tr'], ['Tìm tên cũ không ra', '96 lượt × 0,8 × 12% × 62.500 đ', '0,58 tr'], ['Tổng tiền', '', '3,21 tr'], ['Độ tin', 'Wilson, chưa có nguồn đối chiếu', '0,62'], ['Sau khi tính độ tin', '3,21 × 0,62', '1,99 tr / tháng']],
      evidence: [['N5', 'r-n5-2'], ['N11', 'r-n11-1'], ['N8', 'r-n8-2']],
    },
    {
      id: 'S3', theme: 'TH3', title: 'Sau đợt tăng giá sữa tươi 1L, hãng B đang hút khách của mình mạnh bất thường',
      lens: [1, 4], score: 1.34, c: 0.81, owner: 'Kinh doanh', status: 'Đang thử',
      body: [
        '{9} ngày sau đợt tăng giá 8%, khách bắt đầu đi nhiều hơn đến: từ tuần 37, chỉ số đến – đi rơi từ {+0,06} xuống {−0,46}. Trong {112} người bỏ đi có {63} người sang hãng B, dù B chỉ chiếm 40% nhóm đối thủ. Nói cách khác, B đang hút khách gấp {1,41} lần quy mô của họ (mức đáng lo là 1,3).',
        'Có {42%} người nói lý do là giá (tính chặt nhất cũng không dưới 33%). Mới có {17%} quay lại, nên phần lớn khách đã mất vẫn chưa về.',
      ],
      actions: ['Thử ưu đãi mua 2 hộp 1L cho 56 khách đã thôi mua sữa tươi, 56 khách khác làm nhóm đối chứng', 'Theo dõi hãng B hằng tuần, báo động nếu chỉ số vượt 1,5'],
      trace: [['Khách thôi mua sữa tươi', '112 khách × 180.000 đ/tháng × 41% × 20% kéo lại được (giả định)', '1,65 tr'], ['Độ tin', 'min(1; 0,69 × 1,15)', '0,81'], ['Sau khi tính độ tin', '1,65 × 0,81', '1,34 tr / tháng']],
      evidence: [['N1', 'r-n1-1'], ['N2', 'r-n2-1'], ['N8', 'r-n8-3'], ['N9', 'r-n9-1']],
    },
    {
      id: 'S4', theme: 'TH4', title: 'Giỏ đang 110–129 nghìn thì gợi ý thêm một món 15–25 nghìn để khách được miễn phí giao',
      lens: [3], score: 6.50, c: 0.84, owner: 'Đội eShop', status: 'Mới',
      body: [
        'Giỏ hàng dồn ngay dưới mốc miễn phí giao 129.000 đ nhiều gấp {2,14} lần ngay trên mốc, và {71%} trong số đó bị bỏ. Mỗi tháng mất {640} giỏ như vậy.',
        'Riêng bước “Xem phí giao” đã làm mất {28%} số giỏ, nhiều nhất trong cả quá trình thanh toán.',
      ],
      actions: ['Hiện 3 món 15–25k (sữa chua, Probi) khi giỏ ở 110–129k', 'Chạy A/B test 2 tuần, xem có thêm bao nhiêu giỏ trong khoảng này đặt hàng thành công'],
      trace: [['Giỏ kẹt dưới mốc bị bỏ', '640 giỏ × 118.000 đ × 41% × 25% kéo lại được (giả định)', '7,74 tr'], ['Độ tin', 'Wilson n = 640', '0,84'], ['Sau khi tính độ tin', '7,74 × 0,84', '6,50 tr / tháng']],
      evidence: [['N6', 'r-n6-1'], ['N11', 'r-n11-2']],
    },
    {
      id: 'S5', theme: 'TH5', title: 'Ưu tiên hàng sữa chua cho CH Quận 7 – 03 và gọi lại 58 khách quen',
      lens: [4], score: 0.56, c: 0.74, owner: 'Điều phối hàng', status: 'Đã giao',
      body: [
        'Cửa hàng này hết sữa chua {14} ngày liền, và {21,4%} khách quen đã bỏ đi, trong khi ở các cửa hàng khác chỉ khoảng {8,6%}. Khách từng gặp cảnh hết hàng bỏ đi nhiều hơn khách tương tự {11,8} điểm phần trăm.',
      ],
      actions: ['Luôn giữ sẵn lượng sữa chua đủ bán 3 ngày ở cửa hàng này', 'Gọi lại 29 trong 58 khách lâu chưa quay lại, 29 khách còn lại làm nhóm đối chứng'],
      trace: [['Gặp hết hàng rồi không quay lại', '58 khách × 160.000 đ/tháng × 41% × 20% kéo lại được (giả định)', '0,76 tr'], ['Độ tin', 'Wilson n = 58', '0,74'], ['Sau khi tính độ tin', '0,76 × 0,74', '0,56 tr / tháng']],
      evidence: [['N10', 'r-n10-1'], ['N8', 'r-n8-4'], ['N9', 'r-n9-2']],
    },
    {
      id: 'S6', theme: 'TH6', title: 'Thử combo “Tự làm sữa chua”: sữa đặc + sữa chua cái + công thức',
      lens: [2], score: null, c: 0.88, owner: 'Marketing', status: 'Mới',
      body: [
        'Đã có {86} người chia sẻ cách làm sữa chua tại nhà bằng sữa đặc, gấp {2,3} lần so với 4 tuần trước. Khách cũng hay mua sữa đặc chung với sữa chua, nhiều gấp {2,8} lần bình thường.',
        'Đây là một cách dùng mới chứ chưa phải tiền đang mất, nên hệ thống xếp vào ý tưởng cần thử và chưa cộng vào tổng.',
      ],
      actions: ['Làm combo trên eShop, kèm trang hướng dẫn công thức', 'Sau 4 tuần, so doanh số combo với khi bán lẻ từng món'],
      trace: [['Cách dùng mới', 'Chưa tính ra tiền', '—'], ['Hay mua chung', 'lift = P(A∩B) / (P(A)·P(B))', '2,8']],
      evidence: [['N1', 'r-n1-3'], ['N4', 'r-n4-1'], ['N7', 'r-n7-1']],
    },
  ];

  const WATCHLIST = [
    { name: 'Pha trà sữa tại nhà', n: 11, need: 30, lens: 2 },
    { name: 'Trộn có đường với không đường', n: 14, need: 30, lens: 2 },
    { name: 'Hỏi “có sữa hạt óc chó không”', n: 18, need: 30, lens: 3 },
    { name: 'Hộp giấy bị rò rỉ khi giao', n: 9, need: 30, lens: 1 },
  ];

  // --------- Raw records (cho trình xem nguồn) -----------
  const RECORDS = {
    'r-n1-1': { src: 'N1', author: 'Thu Hà', when: '12/10/2026', title: 'Review sữa tươi 1L sau tăng giá', text: 'Giá lên 8% rồi, nhà mình {chuyển sang hãng B} luôn, rẻ hơn mà vị cũng ok', label: { b: '1.1', aspect: 'Giá', brand: 'Hãng B' }, likes: 214, id: 'yT9kQ2' },
    'r-n1-2': { src: 'N1', author: 'Mẹ Bắp', when: '03/11/2026', title: 'Cách cho bé uống sữa tươi', text: 'Sữa {ngọt quá nên} mình {pha thêm nước} cho bé, ai có loại ít ngọt hơn chỉ mình với', label: { b: '2.1', aspect: 'Quá ngọt', type: 'Bù khuyết điểm' }, likes: 88, id: 'aB3xP0' },
    'r-n1-3': { src: 'N1', author: 'Bếp nhà Mơ', when: '28/11/2026', title: 'Làm sữa chua bằng sữa đặc siêu dễ', text: '{Làm sữa chua bằng} 1 lon sữa đặc với 1 hộp sữa chua cái, ủ 8 tiếng là xong', label: { b: '2.2', aspect: 'Làm món', type: 'Mở rộng cách dùng' }, likes: 1203, id: 'mN7rL4' },
    'r-n2-1': { src: 'N2', author: 'k***n', when: '18/10/2026', title: 'Sữa tươi tiệt trùng 1L', text: 'Dùng mấy năm rồi mà tăng giá hoài, {không mua nữa}, {giờ dùng} hãng B', label: { b: '1.1', aspect: 'Giá', brand: 'Hãng B' }, stars: 2, id: 'RV-88213' },
    'r-n2-2': { src: 'N2', author: 'l***a', when: '06/11/2026', title: 'Sữa tươi có đường 1L', text: 'Ngon nhưng {ngọt quá}, mong có bản ít đường', label: { b: '2.1', aspect: 'Quá ngọt' }, stars: 3, id: 'RV-90442' },
    'r-n3-1': { src: 'N3', author: 'Ngọc Trâm', when: '14/11/2026', title: 'Bài đăng: Sữa tươi mùa lễ hội', text: 'Shop ơi có loại {it duong} không ạ, mình tìm trên web không thấy', label: { b: '3.10', aspect: 'Ít đường' }, likes: 12, id: '10229331' },
    'r-n4-1': { src: 'N4', title: 'làm sữa chua bằng sữa ông thọ', text: 'Mức quan tâm tăng từ 22 lên 81 trong 8 tuần', label: { b: '2.7' }, id: 'q=lam+sua+chua' },
    'r-n5-1': { src: 'N5', title: 'Phiên s_8812a', text: 'truy vấn: "it duong" → 0 kết quả → sửa: "ít đường" → 0 kết quả → rời trang', label: { b: '3.1 · 3.3', cause: 'Có hàng nhưng tìm không ra' }, id: 's_8812a' },
    'r-n5-2': { src: 'N5', title: 'Phiên s_77e10', text: 'truy vấn: "sữa x hộp xanh" → 0 kết quả → rời trang', label: { b: '3.5', cause: 'Có hàng nhưng tìm không ra' }, id: 's_77e10' },
    'r-n6-1': { src: 'N6', title: 'Giỏ c_41f9', text: 'giá trị giỏ 121.000 đ · dừng ở bước “Xem phí giao” (phí 22.000 đ) · thiếu 8.000 đ tới mốc', label: { b: '3.9', cause: 'Vướng ở bước thanh toán' }, id: 'c_41f9' },
    'r-n7-1': { src: 'N7', title: 'Đơn #OD-552190', text: 'Sữa đặc Ông Thọ 380g × 2 · Sữa chua có đường × 4', label: { b: '2.6', lift: '2,8' }, id: 'OD-552190' },
    'r-n8-1': { src: 'N8', title: 'Khách KH-3A9F1', text: 'Nhịp mua 7 ngày · lần cuối 34 ngày trước · Khả năng còn mua 0,22 · ghi chú tổng đài: “sữa ngọt quá”', label: { b: '4.1 · 4.6', cause: 'Quá ngọt' }, id: 'KH-3A9F1' },
    'r-n8-2': { src: 'N8', title: 'Khách KH-0C21E', text: 'Mua sữa X đều 9 ngày/lần · không mua bản mới sau 6/2026 · Khả năng còn mua 0,18', label: { b: '4.5' }, id: 'KH-0C21E' },
    'r-n8-3': { src: 'N8', title: 'Khách KH-7B004', text: 'Bỏ ngành sữa tươi từ 21/9 · vẫn mua sữa chua · trước đó: tăng giá 8% (12/9)', label: { b: '1.4 · 4.4' }, id: 'KH-7B004' },
    'r-n8-4': { src: 'N8', title: 'Khách KH-5D7A2', text: 'Chỉ mua tại CH Q.7 – 03 · lần cuối 26 ngày trước · cửa hàng hết sữa chua 14 ngày', label: { b: '4.6', cause: 'Hết hàng' }, id: 'KH-5D7A2' },
    'r-n9-1': { src: 'N9', title: 'Ticket #CS-20931', text: 'Khách phàn nàn giá tăng, nói {sẽ đổi sang hãng khác} nếu không có ưu đãi', label: { b: '1.6', aspect: 'Giá' }, id: 'CS-20931' },
    'r-n9-2': { src: 'N9', title: 'Ticket #CS-21177', text: 'Khách hỏi vì sao CH Q.7 hết sữa chua 2 tuần', label: { b: '4.6', cause: 'Hết hàng' }, id: 'CS-21177' },
    'r-n10-1': { src: 'N10', title: 'CH Q.7 – 03 · Sữa chua có đường', text: 'Tồn kho = 0 từ 02/11 đến 15/11 (14 ngày)', label: { b: '3.6' }, id: 'Q7-03/YG' },
    'r-n11-1': { src: 'N11', title: 'SKU X → X mới', text: 'Đổi bao bì và tên ngày 15/6/2026 · SKU cũ ngừng bán', label: { b: 'Lịch đổi bao bì' }, id: 'SKU-X' },
    'r-n11-2': { src: 'N11', title: 'Chính sách giao hàng', text: 'Miễn phí giao từ 129.000 đ · sữa chua 10 km · kem 5 km · Probi 15 km', label: { b: 'Tra cứu' }, id: 'policy' },
  };

  // thêm bản ghi mẫu cho mỗi nguồn (để trình xem nguồn có danh sách)
  const sampleTexts = {
    N1: ['Uống thử bản ít đường thấy ok hơn', 'Sữa này con mình uống mỗi ngày', 'Giá tăng nhiều quá', 'Hộp 1L chia ra bình cho con mang đi học', 'Ông bà cũng uống sữa của con luôn'],
    N2: ['Giao nhanh, hàng date mới', 'Hộp bị móp nhẹ', 'Ngọt hơn trước?', 'Đóng gói cẩn thận', 'Giá ổn trong đợt sale'],
    N3: ['Có giao Nhà Bè không ạ?', 'Shop có sữa hạt óc chó không', 'Mua ở đâu gần Thủ Đức', 'Bao bì mới đẹp nhưng khó nhận ra', 'Ủng hộ hàng Việt'],
    N9: ['Hỏi cách pha sữa bột cho người già', 'Đổi trả hộp rò rỉ', 'Hỏi chương trình thành viên', 'Phàn nàn giao trễ', 'Hỏi sữa chua có dùng cho bé 1 tuổi'],
  };
  Object.keys(sampleTexts).forEach(sid => sampleTexts[sid].forEach((t, i) => {
    RECORDS['x-' + sid + '-' + i] = { src: sid, author: ['An', 'Bình', 'Chi', 'Dũng', 'Hạnh'][i], when: (10 + i) + '/11/2026', title: 'Bản ghi ' + (i + 1), text: t, label: { b: '—' }, id: sid + '-' + (1000 + i), stars: sid === 'N2' ? 3 + (i % 3) : undefined, likes: sid !== 'N2' ? Math.round(rnd() * 60) : undefined };
  }));

  const RUNS = [
    { id: 'R-0419', when: '19/12/2026 08:00', dur: '3 phút 42 giây', cost: 0.71, found: '7/7', sug: 6, fa: '1/7', by: 'Tự động', cur: true },
    { id: 'R-0418', when: '18/12/2026 08:00', dur: '3 phút 51 giây', cost: 0.74, found: '7/7', sug: 6, fa: '1/7', by: 'Tự động' },
    { id: 'R-0417', when: '17/12/2026 14:12', dur: '4 phút 05 giây', cost: 0.79, found: '6/7', sug: 5, fa: '2/7', by: 'admin' },
    { id: 'R-0416', when: '17/12/2026 08:00', dur: '3 phút 38 giây', cost: 0.70, found: '6/7', sug: 5, fa: '1/6', by: 'Tự động' },
    { id: 'R-0415', when: '16/12/2026 08:00', dur: '3 phút 47 giây', cost: 0.72, found: '5/7', sug: 5, fa: '2/7', by: 'Tự động' },
  ];

  const byScore = (a, b) => (b.score || -1) - (a.score || -1);
  THEMES.sort(byScore); SUGGESTIONS.sort(byScore);

  window.DATA = {
    SOURCES, MODULES, SCENARIOS, THEMES, SUGGESTIONS, WATCHLIST, RECORDS, RUNS,
    MONTHS, WEEKS, DAYS, switchBalance, switchOut, switchIn, zeroRate, signalDaily, signalFiltered,
    brands, reasons, eventsTimeline, workarounds, liftProducts, liftMatrix, yogurtTrend,
    zeroQueries, causes, funnel, cartBins, districts, palive, stores, incidents, callList, scatterPts,
  };
})();
