/* =========================================================
   Dashboard: shell + các trang kết quả
   ========================================================= */
(function () {
  const { I, $, $$, esc, fmt, toast, dropdown, seg, check, toggle, slider, modal, drawer, popover, closePop, wilson } = UI;
  const D = DATA;
  const app = document.getElementById('app');
  const S = () => window.S;

  // ---------------- helpers ----------------
  const has = srcs => srcs.some(s => S().sources.includes(s));
  const mOn = id => S().metrics.includes(id);
  const srcTag = id => `<span class="tag src ${D.SOURCES.find(s => s.id === id).type === 'CK' ? 'ck' : 'nb'}" data-go="#/app/sources/${id}" data-tip="${esc(D.SOURCES.find(s => s.id === id).name)}">${id}</span>`;
  const missing = (srcs, h = 180) => `<div class="missing" style="height:${h}px">${I.ghost.replace('<svg', '<svg style="width:18px;height:18px"')}<b>Chưa có dữ liệu</b><span>Cần bật ít nhất một nguồn: ${srcs.join(', ')}. Không có dữ liệu thì hệ thống không đoán bừa.</span><button class="btn sm outline" data-go="#/setup/2">Bật thêm nguồn</button></div>`;
  let cid = 0;
  const chart = (h = 200) => { const id = 'c' + (++cid); return [id, `<div class="chart" id="${id}" style="min-height:${h}px"></div>`]; };
  const card = (title, body, o = {}) => `<div class="card ${o.cls || ''}" ${o.id ? 'id="' + o.id + '"' : ''}><div class="card-h"><h3>${title}</h3>${o.sub ? `<span class="sub">${o.sub}</span>` : ''}<div class="acts">${o.acts || ''}${o.info ? `<span class="btn ghost sm icon" data-tip="${esc(o.info)}">${I.info}</span>` : ''}</div></div>${body}${o.foot ? `<div class="card-f">${o.foot}</div>` : ''}</div>`;
  const kpi = (label, value, sub, o = {}) => `<div class="card kpi ${o.click ? 'click' : ''}" ${o.click ? `data-go="${o.click}" style="cursor:pointer"` : ''}><div class="k-l">${label}${o.tag ? ` <span class="tag mp" style="height:16px;font-size:10px">${o.tag}</span>` : ''}${o.info ? `<span data-tip="${esc(o.info)}" style="display:inline-flex;color:#aeaeb2">${I.info.replace('<svg', '<svg style="width:12px;height:12px"')}</span>` : ''}</div><div class="k-v">${value}</div>${sub ? `<div class="k-d">${sub}</div>` : ''}${o.spark ? `<div class="k-spark">${o.spark}</div>` : ''}</div>`;
  const lensDots = arr => `<span class="lensdots">${[1, 2, 3, 4].map(i => `<i class="${arr.includes(i) ? 'on' : ''}">${i}</i>`).join('')}</span>`;
  const behaviorTable = mod => `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Hành vi</th><th>Nguồn</th><th class="r">Số lượt / người</th><th>Trạng thái</th></tr></thead><tbody>${mod.behaviors.map(b => { const ok = has(b[2]); return `<tr><td class="muted num">${b[0]}</td><td>${b[1]}</td><td><span class="row" style="gap:3px">${b[2].map(srcTag).join('')}</span></td><td class="r">${ok ? fmt.n(b[3]) : '—'}</td><td>${ok ? (b[3] >= S().minN ? '<span class="status good">' + I.ok + 'Đủ dữ liệu</span>' : '<span class="status warn">' + I.warn + 'Theo dõi</span>') : '<span class="status">' + I.ghost + 'Chưa có dữ liệu</span>'}</td></tr>`; }).join('')}</tbody></table></div>`;
  function bindGo(root) { $$('[data-go]', root).forEach(e => e.onclick = ev => { ev.stopPropagation(); go(e.dataset.go); }); $$('[data-rec]', root).forEach(e => e.onclick = ev => { ev.stopPropagation(); showRecord(e.dataset.rec); }); }

  // ---------------- Shell ----------------
  const NAV = [
    ['', [['overview', 'Tổng quan', I.grid]]],
    ['4 mục phân tích', [['switch', '1. Khách chuyển hãng', I.swap, 1], ['workaround', '2. Khách tự biến tấu', I.wand, 2], ['demand', '3. Nhu cầu ẩn', I.search, 3], ['lost', '4. Khách đã rời bỏ', I.exit, 4]]],
    ['Hành động', [['suggestions', 'Gợi ý hành động', I.spark, 0, () => D.SUGGESTIONS.length], ['watch', 'Danh sách theo dõi', I.eye, 0, () => D.WATCHLIST.length]]],
    ['Hệ thống', [['sources', 'Nguồn dữ liệu', I.db, 0, () => S().sources.length + '/11'], ['answers', 'Kiểm tra độ chính xác', I.target, 0, () => '7/7'], ['history', 'Lịch sử chạy', I.hist]]],
  ];
  function shell(page, crumb, inner) {
    app.innerHTML = `<div class="shell">
      <aside class="side">
        <div class="side-top"><div class="logo">${I.logo}</div><div class="nm">Phân tích hành vi khách hàng<span>Bản mẫu · dữ liệu mô phỏng</span></div></div>
        <div class="side-search" id="sbs">${I.search}<span>Tìm nhanh</span><span class="kbd">⌘K</span></div>
        <nav class="nav">${NAV.map(g => (g[0] ? `<div class="grp">${g[0]}</div>` : '') + g[1].map(n => { const off = n[3] && !S().mods.includes(n[3]); return `<a href="#/app/${n[0]}" class="${page === n[0] ? 'on' : ''} ${off ? 'dis' : ''}">${n[2]}<span>${n[1]}</span>${off ? '<span class="cnt">tắt</span>' : n[4] ? `<span class="cnt">${n[4]()}</span>` : ''}</a>`; }).join('')).join('')}</nav>
        <div class="side-foot"><div class="avatar">QT</div><div style="flex:1;min-width:0"><div class="small strong">${esc(S().user.name)}</div><div class="xs muted" style="overflow:hidden;text-overflow:ellipsis">${esc(S().user.email)}</div></div><button class="btn ghost sm icon" id="umenu">${I.gear}</button></div>
      </aside>
      <main class="main">
        <div class="topbar"><div class="crumb">${crumb}</div><span class="spacer"></span>
          <span class="xs muted row" style="gap:6px"><span class="dot good"></span>Cập nhật 08:00 hôm nay · chạy 3 phút 42 giây · tốn $0,71</span>
          <button class="btn ghost sm icon" id="bell" style="position:relative">${I.bell}<span style="position:absolute;top:5px;right:6px;width:6px;height:6px;border-radius:50%;background:#c9341f"></span></button>
          <button class="btn sm outline" id="rerun">${I.refresh} Chạy lại</button>
        </div>
        <div class="content" id="content">${inner}</div>
      </main></div>`;
    $('#sbs').onclick = () => openCmdk();
    $('#rerun').onclick = () => go('#/setup/1');
    $('#bell').onclick = e => popover(e.currentTarget, `<div class="hdr">Thông báo</div>
      <div class="opt" data-n="#/app/suggestions/S3"><span class="dot bad"></span><span>Tuần này hãng B hút khách mạnh bất thường</span></div>
      <div class="opt" data-n="#/app/answers"><span class="dot good"></span><span>Sáng nay bắt đúng 7/7 tình huống cài sẵn</span></div>
      <div class="opt" data-n="#/app/watch"><span class="dot mute"></span><span>“Pha trà sữa” cần thêm 19 người nữa là đủ dữ liệu</span></div>`, el => el.querySelectorAll('[data-n]').forEach(o => o.onclick = () => { closePop(); go(o.dataset.n); }), 'right');
    $('#umenu').onclick = e => popover(e.currentTarget, `<div class="opt" data-a="setup">${I.gear}<span>Đổi phạm vi phân tích</span></div><div class="opt" data-a="print">${I.print}<span>In / xuất PDF trang này</span></div><div class="sep"></div><div class="opt" data-a="out">${I.exit}<span>Đăng xuất</span></div>`, el => el.querySelectorAll('[data-a]').forEach(o => o.onclick = () => { closePop(); const a = o.dataset.a; if (a === 'setup') go('#/setup/1'); if (a === 'print') window.print(); if (a === 'out') { S().user = null; saveState(); go('#/login'); } }));
    bindGo($('#content'));
  }
  const pageH = (title, desc, acts = '') => `<div class="page-h fadein"><div><h1>${title}</h1>${desc ? `<div class="desc">${desc}</div>` : ''}</div><div class="acts">${acts}</div></div>`;
  const filterbar = () => `<div class="filterbar">${dropdown({ label: 'Thời gian', options: [{ v: '30', t: '30 ngày' }, { v: '90', t: '90 ngày' }, { v: '365', t: '12 tháng' }], value: S().range, onChange: v => { S().range = v; saveState(); toast('Đã đổi khoảng thời gian (mô phỏng)'); } })}${dropdown({ label: 'Khu vực', options: [{ v: 'HCM', t: 'TP. HCM' }, { v: 'HN', t: 'Hà Nội' }, { v: 'DN', t: 'Đà Nẵng' }], value: S().region, multi: true, onChange: v => { S().region = v; saveState(); } })}${dropdown({ label: 'Ngành', options: ['Sữa tươi', 'Sữa chua', 'Sữa đặc', 'Sữa bột', 'Kem'].map(x => ({ v: x, t: x })), value: S().category, multi: true, onChange: v => { S().category = v; saveState(); } })}<span class="spacer"></span><span class="xs muted">Nhãn: <b>MP</b> mô phỏng · <b>ĐXM</b> đã xác minh · <b>GT</b> giả thuyết</span></div>`;

  // =========================================================
  // PAGES
  // =========================================================
  const PAGES = {};

  // ---------- Overview ----------
  PAGES.overview = () => {
    const [c1, h1] = chart(170), [c2, h2] = chart(200), [c3, h3] = chart(150);
    const total = D.THEMES.reduce((a, t) => a + t.score, 0);
    const inner = pageH('Tổng quan', 'Mỗi sáng hệ thống tự gom dữ liệu mới, lọc rác, đọc xem khách đang làm gì rồi tính ra số tiền đang mất. AI chỉ viết lời, còn số thì do công thức tính.', `<button class="btn sm" onclick="window.print()">${I.print} Xuất báo cáo</button><button class="btn sm primary" data-go="#/app/suggestions">${I.spark} Xem 6 gợi ý</button>`) + filterbar() +
      `<div class="banner dark fadein">${I.target}<span>Sáng nay hệ thống bắt đúng <b>7/7</b> tình huống cài sẵn và không bị dữ liệu rác (T8) đánh lừa.</span><span class="spacer"></span><button class="btn sm" style="background:#fff;color:#1d1d1f" data-go="#/app/answers">Xem chi tiết</button></div>
      <div class="grid g6 fadein">
        ${kpi('Tiền có thể lấy lại', fmt.n(total, 1) + '<small>tr / tháng</small>', 'từ 5 vấn đề tính được ra tiền', { tag: 'MP', info: 'Cộng số tiền ước tính của từng vấn đề, đã nhân với độ tin (EVS × hệ số chắc chắn)' })}
        ${S().mods.includes(1) ? kpi('Khách đến – đi', '−0,46', '<span class="delta down">−0,52</span> kể từ khi tăng giá', { spark: CH.spark(D.switchBalance.slice(26), 140, 24), click: '#/app/switch' }) : ''}
        ${S().mods.includes(3) ? kpi('Tỷ lệ tìm mà không thấy', has(['N5']) ? '8,9%' : '—', has(['N5']) ? 'trung bình ngành 6,3% <span class="tag" style="height:16px">ĐXM</span>' : 'thiếu N5', { spark: has(['N5']) ? CH.spark(D.zeroRate.slice(26), 140, 24) : '', click: '#/app/demand' }) : ''}
        ${S().mods.includes(4) ? kpi('Khách sắp bỏ đi', has(['N7', 'N8']) ? '412' : '—', 'khả năng mua tiếp dưới 30%', { click: '#/app/lost' }) : ''}
        ${S().mods.includes(2) ? kpi('Cách dùng mới đang lan', '2', 'tăng nhanh hơn 1,5 lần', { click: '#/app/workaround' }) : ''}
        ${kpi('Gợi ý mới', '6', '4 vấn đề khác đang chờ đủ dữ liệu', { click: '#/app/suggestions' })}
      </div>
      <div class="grid g3" style="margin-top:12px">
        <div class="span2">${card('Nên xử lý gì trước', `<div>${D.THEMES.map((t, i) => `<div class="theme" data-go="#/app/suggestions/${D.SUGGESTIONS.find(s => s.theme === t.id).id}"><span class="rk">${i + 1}</span><div style="min-width:0"><div class="tt">${t.name}</div><div class="ts">${lensDots(t.lens)}<span>${t.s ? t.s + ' nguồn khác cùng thấy' : 'chưa có nguồn đối chiếu'}</span>${t.scen.map(x => `<span class="tag mp" style="height:16px">${x}</span>`).join('')}</div></div><div><div class="xs muted" style="margin-bottom:4px">Độ tin ${fmt.n(t.c, 2)}</div><div class="mbar"><div style="width:${t.c * 100}%"></div></div></div><div class="tv">${t.kind === 'idea' ? '<span class="tag line">Ý tưởng cần thử</span>' : fmt.n(t.evs, 2) + ' tr<small>tiền / tháng</small>'}</div><div class="tv">${t.kind === 'idea' ? '—' : fmt.n(t.score, 2) + ' tr'}<small>đã tính độ tin</small></div></div>`).join('')}</div>`, { sub: 'xếp theo số tiền × độ tin', info: 'Bình luận công khai không cộng thêm tiền, chỉ làm tăng độ tin. Công thức: C = min(1; C₀ × (1 + 0,15 × s))' })}</div>
        <div>${card('Một vấn đề, nhiều nơi cùng thấy', h3 + `<div class="xs muted" style="margin-top:8px">Khi bình luận, lượt tìm kiếm và lịch sử mua hàng cùng chỉ về một chuyện thì gần như chắc chắn chuyện đó có thật. Công cụ social listening thường chỉ nhìn thấy cột đầu tiên.</div>`, { sub: 'ô càng đậm, càng thấy rõ' })}</div>
      </div>
      <div class="grid g3" style="margin-top:12px">
        <div class="span2">${card('Lượng tín hiệu mỗi ngày', `<div class="legend" style="margin-bottom:6px"><span class="li"><span class="sw"></span>Đã lọc rác</span><span class="li"><span class="sw dash"></span>Chưa lọc</span></div>` + h2, { sub: '90 ngày', info: 'Đỉnh ngày 11/11 là do đợt sale (T8). Hệ thống tách riêng mùa sale nên đỉnh này không sinh ra gợi ý.' })}</div>
        <div>${card('Tóm tắt hôm nay', `<div class="sug-body" style="margin:0" id="brief"></div>`, { sub: 'AI viết, số lấy từ bảng tính', acts: `<button class="btn ghost sm icon" id="rebrief" data-tip="Viết lại">${I.refresh}</button>` })}</div>
      </div>
      <div class="grid g3" style="margin-top:12px">
        <div>${card('Tiền đang mất, chia theo mục', h1, { sub: 'triệu đồng / tháng' })}</div>
        <div>${card('Danh sách theo dõi', `<div class="col" style="gap:10px">${D.WATCHLIST.map(w => `<div><div class="row small"><span>${w.name}</span><span class="spacer"></span><span class="muted num">${w.n}/${S().minN}</span></div><div class="mbar" style="margin-top:5px"><div style="width:${Math.min(100, w.n / S().minN * 100)}%;background:#8e8e93"></div></div></div>`).join('')}</div>`, { sub: 'chưa đủ dữ liệu', acts: `<button class="btn ghost sm" data-go="#/app/watch">Xem</button>` })}</div>
        <div>${card('Lần chạy này đáng tin tới đâu', `<div class="row" style="gap:16px">${CH.ring(1, 72, 6, '100%')}<div class="col" style="gap:4px;flex:1"><div class="small"><b>Số liệu khớp 100%</b></div><div class="xs muted">Mọi con số trong gợi ý đều lấy từ bảng tính. AI không tự bịa ra số nào.</div></div></div><div class="grid g2" style="margin-top:12px;gap:8px"><div class="card flat kpi" style="padding:9px 11px"><div class="k-l">AI đọc đúng ý khách</div><div class="k-v" style="font-size:18px">86%</div></div><div class="card flat kpi" style="padding:9px 11px"><div class="k-l">Báo nhầm</div><div class="k-v" style="font-size:18px">14%</div></div></div>`)}</div>
      </div>`;
    shell('overview', '<b>Tổng quan</b>', inner);
    CH.mount(c3, CH.heatmap({ rows: ['Quá ngọt', 'Bao bì mới X', 'Tăng giá 1L', 'Mốc phí giao', 'Hết hàng Q7', 'Sữa chua nhà'], cols: ['1', '2', '3', '4'], values: [[0.6, 0.8, 1, 0.9], [0.2, null, 0.7, 1], [1, null, null, 0.7], [null, null, 1, null], [0.3, null, 0.2, 1], [null, 1, 0.3, null]], min: 0, max: 1, fmt: v => fmt.n(v, 1), tipFmt: v => 'Độ mạnh ' + fmt.n(v, 1), labelW: 88, cellH: 26 }));
    CH.mount(c2, CH.line({ labels: D.DAYS, series: [{ name: 'Đã lọc rác', values: D.signalFiltered, area: true }, { name: 'Chưa lọc', values: D.signalDaily, dash: true, color: '#aeaeb2', width: 1.25 }], height: 200, markers: [{ i: 52, label: '11/11' }], yFmt: v => fmt.n(v), tipFmt: v => fmt.n(v) + ' tín hiệu' }));
    CH.mount(c1, CH.hbars({ rows: [{ label: '4. Rời bỏ', v: 1.59 + 2.63 + 1.65 + 0.76 }, { label: '3. Nhu cầu ẩn', v: 2.52 + 0.58 + 7.74 }, { label: '1. Chuyển hãng', v: 0, tip: 'Không tính thành tiền, chỉ dùng để tăng độ tin' }, { label: '2. Biến tấu', v: 0, tip: 'Không tính thành tiền, đưa vào danh sách ý tưởng cần thử' }].filter(r => S().mods.includes(+r.label[0])), fmt: v => v ? fmt.n(v, 1) + ' tr' : '—', labelW: 110, valW: 54 }));
    const brief = ['Hôm nay có {5} vấn đề đủ dữ liệu để bắt tay vào làm. Đáng làm nhất là mốc miễn phí giao {129.000 đ}: mỗi tháng có {640} giỏ dừng ngay dưới mốc rồi bị bỏ. Kế đến là chuyện {“quá ngọt”}: mình đã có dòng ít đường, vậy mà mỗi tháng vẫn có {420} lượt tìm không ra.', 'Từ khi sữa tươi 1L tăng giá, hãng B hút khách của mình mạnh hơn hẳn quy mô của họ ({ESI 1,41}). Ngoài ra, {30%} khách cũ của sản phẩm X vẫn chưa nhận ra bao bì mới.'];
    const typeBrief = () => typeInto($('#brief'), brief.map(p => '<p>' + p.replace(/\{(.+?)\}/g, '<span class="n" data-tip="Khớp bảng tính ✓">$1</span>') + '</p>').join(''));
    typeBrief(); $('#rebrief').onclick = typeBrief;
  };

  function typeInto(el, html, speed = 8) {
    if (!el) return; const tmp = document.createElement('div'); tmp.innerHTML = html;
    const text = tmp.textContent; let i = 0; el.classList.add('typing');
    const plain = html; el.innerHTML = '';
    const t = setInterval(() => {
      i += 3; if (!document.body.contains(el)) return clearInterval(t);
      if (i >= text.length) { clearInterval(t); el.innerHTML = plain; el.classList.remove('typing'); return; }
      el.textContent = text.slice(0, i);
    }, speed);
  }

  // ---------- 1. Switch ----------
  PAGES.switch = () => {
    if (!S().mods.includes(1)) return off(1);
    const m = D.MODULES[0];
    const [c1, h1] = chart(320), [c2, h2] = chart(200), [c3, h3] = chart(170), [c4, h4] = chart(200), [c5, h5] = chart(150);
    const outT = D.reasons.reduce((a, r) => a + r.k, 0);
    const pub = has(['N1', 'N2', 'N3']), loy = has(['N8']);
    const inner = pageH('1. Khách chuyển hãng', m.q, '') + filterbar() +
      `<div class="grid g6 fadein">
        ${mOn('m11') ? kpi('Khách đến – đi', pub ? '−0,46' : '—', pub ? '41 đến · 112 đi' : 'thiếu N1–N3', { spark: pub ? CH.spark(D.switchBalance.slice(26), 140, 24) : '', info: 'Âm là mất khách nhiều hơn được. Cách tính: (đến − đi) / (đến + đi), đếm theo người' }) : ''}
        ${mOn('m12') ? kpi('Lý do hàng đầu', pub ? 'Giá' : '—', pub ? '42% · ít nhất 33%' : '', { info: 'Chỉ nêu một lý do khi tính theo cách chặt nhất (cận dưới Wilson) nó vẫn đủ lớn' }) : ''}
        ${mOn('m13') ? kpi('Hãng B hút khách', pub ? '1,41' : '—', pub ? 'mức đáng lo từ 1,3 · <span class="status bad">' + I.warn + 'vượt</span>' : '', { info: 'Tỷ lệ khách chuyển sang B chia cho thị phần của B. Trên 1,3 là B hút khách nhiều hơn quy mô của họ (ESI)' }) : ''}
        ${mOn('m14') ? kpi('Khách thôi mua sữa tươi', loy ? '6,1%' : '—', loy ? '112 / 1.840 khách' : 'thiếu N8') : ''}
        ${mOn('m15') ? kpi('Bao lâu sau thì khách đi', pub ? '9 ngày' : '—', 'sau khi tăng giá 8%') : ''}
        ${mOn('m16') ? kpi('Khách đã quay lại', loy ? '17%' : '—', loy ? '36 / 214 khách' : 'thiếu N8') : ''}
      </div>
      <div class="grid g3" style="margin-top:12px">
        <div class="span2">${card('Khách đến – đi theo tuần', pub ? h1 : missing(['N1', 'N2', 'N3']), { sub: '52 tuần', info: 'Dưới 0 là đang mất khách. Vạch đứt đánh dấu những sự kiện có thể khiến khách đổi hãng.' })}</div>
        <div>${card('Khách chuyển đi đâu', pub ? h3 + `<div style="margin-top:10px">${h5}</div>` : missing(['N1', 'N2', 'N3']), { sub: '112 người' })}</div>
      </div>
      <div class="grid g2" style="margin-top:12px">
        ${card('Vì sao khách bỏ đi', pub && mOn('m12') ? h2 : missing(['N1', 'N2', 'N3']), { sub: 'tính theo người, kèm khoảng tin cậy 95%', info: 'Thanh là tỷ lệ đếm được, vạch trắng là khoảng dao động có thể có. Vì vậy 3 trên 5 người không được coi là nặng ký hơn 40 trên 100 người.' })}
        ${card('Hãng nào hút khách bất thường (ESI)', pub && mOn('m13') ? h4 : missing(['N1', 'N2', 'N3']), { sub: 'so với thị phần của từng hãng', info: 'Hãng càng lớn thì càng hút nhiều khách, chuyện đó bình thường (quy luật Duplication of Purchase của Ehrenberg-Bass). Chỉ khi vượt 1,3 mới đáng để ý.' })}
      </div>
      <div class="section-t">Hành vi đang theo dõi <span class="sub">${m.behaviors.length} hành vi</span></div>
      <div class="card">${behaviorTable(m)}</div>`;
    shell('switch', 'Mục phân tích <span>›</span> <b>Khách chuyển hãng</b>', inner);
    CH.mount(c1, CH.line({ labels: D.WEEKS.map((_, i) => 'T' + (i + 1)), series: [{ name: 'Đến – đi', values: D.switchBalance, area: false }], height: 320, markers: D.eventsTimeline.map(e => ({ i: e.w, label: e.label })), ref: { v: 0, label: '' }, yFmt: v => fmt.sign(v, 1), tipFmt: v => fmt.sign(v, 2) }));
    CH.mount(c3, CH.flow({ from: 'Vinamilk', rows: D.brands.map(b => ({ label: b.b, v: b.out, sub: 'Thị phần trong nhóm đối thủ ' + fmt.pct(b.share, 0) })), height: 170 }));
    CH.mount(c5, CH.diverging({ aLabel: 'Đi', bLabel: 'Đến', rows: D.brands.map(b => ({ label: b.b, a: b.out, b: b.in })) }));
    CH.mount(c2, CH.hbars({ rows: D.reasons.map((r, i) => { const [lo, hi] = wilson(r.k, outT); return { label: r.r, v: r.k / outT, lo, hi, hl: i < 2, tip: `<b>${r.r}</b><div>${r.k}/${outT} người = ${fmt.pct(r.k / outT)}</div><div class=t-mute>Khoảng tin cậy 95%: ${fmt.pct(lo)} – ${fmt.pct(hi)}</div>` }; }), fmt: v => fmt.pct(v, 0), max: 0.6, labelW: 150 }));
    const totOut = D.brands.reduce((a, b) => a + b.out, 0);
    CH.mount(c4, CH.hbars({ rows: D.brands.map(b => { const esi = (b.out / totOut) / b.share; return { label: b.b, v: esi, hl: esi > 1.3, tip: `<b>${b.b}</b><div>${b.out}/${totOut} = ${fmt.pct(b.out / totOut)} chuyển sang</div><div>Thị phần ${fmt.pct(b.share, 0)} → ESI ${fmt.n(esi, 2)}</div>` }; }), fmt: v => fmt.n(v, 2), ref: { v: 1.3, label: 'mức đáng lo 1,3' }, axis: true, max: 1.8, labelW: 80 }));
  };

  // ---------- 2. Workaround ----------
  PAGES.workaround = () => {
    if (!S().mods.includes(2)) return off(2);
    const m = D.MODULES[1];
    const [c1, h1] = chart(190), [c2, h2] = chart(210), [c3, h3] = chart(150);
    const pub = has(['N1', 'N2', 'N3']), ord = has(['N7', 'N8']);
    let typeFilter = 'all';
    const inner = pageH('2. Khách tự biến tấu sản phẩm', m.q, '') + filterbar() +
      `<div class="grid g5 fadein">
        ${mOn('m21') ? kpi('Số người tự biến tấu', pub ? '213' : '—', 'mỗi người chỉ đếm một lần') : ''}
        ${mOn('m22') ? kpi('Đang lan nhanh nhất', pub ? '2,3×' : '—', 'Làm sữa chua tại nhà', { info: 'So số người 4 tuần gần đây với 4 tuần trước đó. Gấp hơn 1,5 lần là đang lan nhanh.' }) : ''}
        ${mOn('m23') ? kpi('Được chia sẻ nhiều nhất', pub ? '3,1×' : '—', 'so với bài thường trên kênh') : ''}
        ${mOn('m24') ? kpi('Cặp hay mua chung nhất', ord ? '2,8' : '—', ord ? 'Sữa đặc × Sữa chua' : 'thiếu N7, N8', { info: 'Trên 1 nghĩa là hai món hay được mua chung hơn bình thường (lift)' }) : ''}
        ${mOn('m25') ? kpi('Tự chế vì sản phẩm chưa vừa ý', pub ? '23%' : '—', 'Sữa tươi có đường 1L: 71%') : ''}
      </div>
      <div class="section-t">Khách đang tự biến tấu những gì <span class="sub">mỗi kiểu dẫn tới một việc cần làm khác nhau</span><span class="spacer"></span><span id="tf"></span></div>
      <div class="card">${pub ? `<div class="tbl-wrap"><table class="tbl" id="wtbl"></table></div>` : missing(['N1', 'N2', 'N3'], 140)}</div>
      <div class="grid g3" style="margin-top:12px">
        ${card('Ba kiểu biến tấu', pub ? h3 + `<div class="col xs muted" style="gap:4px;margin-top:10px"><div><b style="color:#1d1d1f">Bù khuyết điểm</b> → sản phẩm còn thiếu một phiên bản, hoặc có rồi mà khách không tìm thấy (xem mục 3)</div><div><b style="color:#1d1d1f">Mở rộng cách dùng</b> → cơ hội làm combo, công thức, nội dung</div><div><b style="color:#1d1d1f">Tiết kiệm</b> → xem lại quy cách và giá theo dung tích</div></div>` : missing(['N1', 'N2', 'N3']), { sub: 'theo số người' })}
        ${card('“Làm sữa chua tại nhà” đang lan', has(['N4']) || pub ? `<div class="legend" style="margin-bottom:6px"><span class="li"><span class="sw"></span>Số người nhắc tới</span><span class="li"><span class="sw dash"></span>Lượt tìm trên Google</span></div>` + h1 : missing(['N1', 'N4']), { sub: '8 tuần · T4' })}
        ${card('Món nào hay được mua chung', ord && mOn('m24') ? h2 : missing(['N7', 'N8']), { sub: 'lift', info: 'Ô càng đậm thì hai món càng hay được mua chung. Cách tính: lift = P(A và B) / (P(A) × P(B)).' })}
      </div>
      <div class="section-t">Hành vi đang theo dõi <span class="sub">${m.behaviors.length} hành vi</span></div>
      <div class="card">${behaviorTable(m)}</div>`;
    shell('workaround', 'Mục phân tích <span>›</span> <b>Khách tự biến tấu</b>', inner);
    const drawTbl = () => {
      const t = $('#wtbl'); if (!t) return;
      const rows = D.workarounds.filter(w => typeFilter === 'all' || w.type === typeFilter);
      t.innerHTML = `<thead><tr><th>Khách làm gì</th><th>Loại</th><th>Sản phẩm</th><th class="r">Số người</th><th class="r">Tốc độ lan</th><th>8 tuần</th><th>Trạng thái</th></tr></thead><tbody>${rows.map(w => `<tr class="click" data-w="${w.id}"><td class="strong">${w.name}</td><td><span class="tag ${w.type === 'Bù khuyết điểm' ? 'dark' : ''}">${w.type}</span></td><td class="muted">${w.prod}</td><td class="r">${w.people}</td><td class="r">${fmt.n(w.speed, 1)}×${w.speed > 1.5 ? ' <span class="status bad" style="vertical-align:-1px">' + I.warn + '</span>' : ''}</td><td>${CH.spark(w.trend, 80, 20, { area: true })}</td><td>${w.people >= S().minN ? '<span class="status good">' + I.ok + 'Đủ dữ liệu</span>' : '<span class="status warn">' + I.warn + 'Theo dõi</span>'}</td></tr>`).join('')}</tbody>`;
      $$('[data-w]', t).forEach(r => r.onclick = () => { const w = D.workarounds.find(x => x.id === r.dataset.w); showWorkaround(w); });
    };
    if (pub) { $('#tf').innerHTML = seg([{ v: 'all', t: 'Tất cả' }, { v: 'Bù khuyết điểm', t: 'Bù khuyết điểm' }, { v: 'Mở rộng cách dùng', t: 'Mở rộng' }, { v: 'Tiết kiệm', t: 'Tiết kiệm' }], 'all', v => { typeFilter = v; drawTbl(); }); drawTbl(); }
    CH.mount(c3, CH.donut({ parts: [{ label: 'Mở rộng cách dùng', v: 138 }, { label: 'Bù khuyết điểm', v: 48 }, { label: 'Tiết kiệm', v: 27 }], center: 'người', size: 120 }));
    CH.mount(c1, CH.line({ labels: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8'], series: [{ name: 'Số người', values: D.workarounds[0].trend }, { name: 'Google Trends', values: D.yogurtTrend, dash: true, color: '#8e8e93' }], height: 190, yFmt: v => fmt.n(v), tipFmt: v => fmt.n(v) }));
    CH.mount(c2, CH.heatmap({ rows: D.liftProducts, cols: D.liftProducts.map(p => p.split(' ')[0] + (p.split(' ')[1] ? ' ' + p.split(' ')[1].slice(0, 3) : '')), values: D.liftMatrix, min: 0.6, max: 2.8, fmt: v => fmt.n(v, 1), tipFmt: v => 'Lift ' + fmt.n(v, 1) + (v > 1 ? ' · hay được mua chung' : ''), labelW: 76, cellH: 28 }));
  };
  function showWorkaround(w) {
    const recs = Object.entries(D.RECORDS).filter(([, r]) => ['N1', 'N2', 'N3'].includes(r.src)).slice(0, 4);
    drawer({
      title: w.name, body: `<div class="row" style="gap:6px;margin-bottom:12px"><span class="tag ${w.type === 'Bù khuyết điểm' ? 'dark' : ''}">${w.type}</span><span class="tag line">${w.prod}</span>${w.scen ? `<span class="tag mp">${w.scen}</span>` : ''}</div>
      <div class="grid g3" style="gap:8px"><div class="card flat kpi"><div class="k-l">Số người</div><div class="k-v">${w.people}</div></div><div class="card flat kpi"><div class="k-l">Tốc độ lan</div><div class="k-v">${fmt.n(w.speed, 1)}×</div></div><div class="card flat kpi"><div class="k-l">Được chia sẻ</div><div class="k-v">${fmt.n(w.spread, 1)}×</div></div></div>
      <div class="section-t">8 tuần gần nhất</div>${CH.spark(w.trend, 460, 60, { area: true })}
      <div class="section-t">Việc nên làm</div><div class="callout">${w.type === 'Bù khuyết điểm' ? 'Xem Vinamilk đã có phiên bản phù hợp chưa. Nếu có rồi thì vấn đề là khách không tìm thấy, chuyển qua mục Nhu cầu ẩn.' : w.type === 'Tiết kiệm' ? 'Xem lại quy cách và giá theo dung tích.' : 'Có thể làm combo, công thức hoặc video hướng dẫn.'}</div>
      <div class="section-t">Khách nói gì</div><div class="col" style="gap:6px">${recs.map(([id, r]) => `<div class="lrec" style="cursor:pointer" data-rec="${id}"><span class="tag ck">${r.src}</span><span class="q">${esc(r.text).replace(/\{(.+?)\}/g, '<mark>$1</mark>')}</span>${I.right.replace('<svg', '<svg style="width:12px;height:12px;color:#aeaeb2"')}</div>`).join('')}</div>`,
      onMount: d => bindGo(d)
    });
  }

  // ---------- 3. Demand ----------
  PAGES.demand = () => {
    if (!S().mods.includes(3)) return off(3);
    const m = D.MODULES[2];
    const [c1, h1] = chart(200), [c2, h2] = chart(170), [c3, h3] = chart(200), [c4, h4] = chart(180);
    const srch = has(['N5']), sess = has(['N6']);
    const fixed = S().synonymsApplied;
    const zr = fixed ? D.zeroRate.map((v, i) => i > 48 ? +(v - (i - 48) * 0.7).toFixed(2) : v) : D.zeroRate;
    const lost = q => Math.round(q * 0.8 * 0.12 * 62500);
    const inner = pageH('3. Nhu cầu ẩn', m.q, '') + filterbar() +
      `<div class="grid g5 fadein">
        ${mOn('m31') ? kpi('Tỷ lệ tìm mà không thấy', srch ? (fixed ? '6,1%' : '8,9%') : '—', srch ? 'trung bình ngành 6,3% (Luigi’s Box) <span class="tag" style="height:16px">ĐXM</span>' : 'thiếu N5', { spark: srch ? CH.spark(zr.slice(30), 140, 24) : '' }) : ''}
        ${mOn('m32') ? kpi('Tìm xong rồi bỏ đi', srch && sess ? '23%' : '—', 'tính theo từng từ khóa') : ''}
        ${mOn('m33') ? kpi('Khách bỏ nhiều nhất ở bước', sess ? 'Phí giao' : '—', sess ? 'mất 28% · trung bình ngành bỏ giỏ 70% <span class="tag" style="height:16px">ĐXM</span>' : 'thiếu N6') : ''}
        ${mOn('m34') ? kpi('Giỏ kẹt ngay dưới mốc 129k', sess ? '2,14' : '—', sess ? '71% số giỏ này bị bỏ' : 'thiếu N6', { info: 'Số giỏ nằm ngay dưới mốc miễn phí giao nhiều gấp mấy lần số giỏ nằm ngay trên mốc' }) : ''}
        ${mOn('m35') ? kpi('Tiền bỏ lỡ ước tính', srch ? '11,2<small>tr / tháng</small>' : '—', 'lượt tìm × 0,8 × tỷ lệ mua × lợi nhuận', { info: '0,8 vì cứ 10 người tìm không ra thì 8 người nói sẽ đi mua chỗ khác (Harris Poll cho Google Cloud, 2022, ĐXM)', tag: 'MP' }) : ''}
      </div>
      <div class="grid g3" style="margin-top:12px">
        <div class="span2">${card('Tỷ lệ tìm mà không thấy theo tuần', srch ? h1 : missing(['N5']), { sub: fixed ? 'sau khi thêm từ đồng nghĩa' : '52 tuần', acts: srch ? `<button class="btn sm ${fixed ? '' : 'primary'}" id="fix">${fixed ? I.refresh + ' Hoàn tác' : I.wand + ' Thử thêm 6 từ đồng nghĩa'}</button>` : '' })}</div>
        ${card('Vì sao khách không mua được', srch || sess ? h4 : missing(['N5', 'N6']), { sub: 'lượt / tháng', info: 'Mỗi lượt chỉ gắn một nguyên nhân, vì mỗi nguyên nhân do một đội khác xử lý' })}
      </div>
      <div class="section-t">Khách gõ gì mà không ra kết quả <span class="sub">tháng gần nhất</span></div>
      <div class="card">${srch ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Khách gõ</th><th class="r">Lượt</th><th>Nguyên nhân</th><th>Việc cần làm</th><th class="r">Tiền bỏ lỡ</th><th></th></tr></thead><tbody>${D.zeroQueries.map(q => `<tr><td class="strong mono" style="font-size:12px">${esc(q.q)}</td><td class="r">${fixed && q.cause.startsWith('Có hàng') ? '<span class="muted" style="text-decoration:line-through">' + q.n + '</span> 0' : q.n}</td><td><span class="tag ${q.cause.startsWith('Có hàng') ? 'dark' : ''}">${q.cause}</span></td><td class="muted">${q.fix}</td><td class="r">${fmt.vnd(lost(q.n))}</td><td>${q.scen ? `<span class="tag mp">${q.scen}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>` : missing(['N5'], 120)}</div>
      <div class="grid g2" style="margin-top:12px">
        ${card('Khách rớt ở bước nào khi thanh toán', sess && mOn('m33') ? h2 : missing(['N6']), { sub: '10.000 giỏ', info: 'Bước tô đậm là nơi mất khách nhiều nhất' })}
        ${card('Giỏ hàng dồn quanh mốc miễn phí giao', sess && mOn('m34') ? h3 : missing(['N6']), { sub: 'T6', info: 'Vùng xám là giỏ từ 110.000 đến 128.999 đ. Giỏ dồn ở đây rồi bị bỏ nghĩa là phí giao đang làm khách ngại đặt.' })}
      </div>
      <div class="grid g3" style="margin-top:12px">
        <div class="span2">${card('Khách muốn mua nhưng ở ngoài vùng giao hàng lạnh', sess ? `<div class="gridmap">${D.districts.map(d => { const t = d[1] / 18; const L = Math.round(245 - t * 215); return `<div class="gc" style="background:rgb(${L},${L},${L + 2});color:${t > .5 ? '#fff' : '#1d1d1f'}" data-tip="<b>${d[0]}</b><div>${d[1]} giỏ bị chặn / tháng</div>"><b style="font-size:13px">${d[1]}</b><span>${d[0]}</span></div>`; }).join('')}</div><div class="xs muted" style="margin-top:8px">Sữa chua 10 km · kem 5 km · Probi 15 km. Ô đậm là nơi có người muốn mua mà mình chưa giao tới.</div>` : missing(['N6']), { sub: 'theo quận, làm tròn' })}</div>
        ${card('Khách hỏi mua ở đâu mà chưa ai trả lời', has(['N1', 'N3', 'N9']) ? `<div class="col" style="gap:8px">${[['r-n3-1', 'Có loại ít đường không ạ'], ['x-N3-0', 'Có giao Nhà Bè không ạ?'], ['x-N3-1', 'Shop có sữa hạt óc chó không'], ['x-N3-2', 'Mua ở đâu gần Thủ Đức']].map(r => `<div class="lrec" style="cursor:pointer" data-rec="${r[0]}"><span class="tag ck">${D.RECORDS[r[0]].src}</span><span class="q">${r[1]}</span><span class="xs muted">&gt; 48 giờ</span></div>`).join('')}</div>` : missing(['N1', 'N3', 'N9']), { sub: '37 câu' })}
      </div>
      <div class="section-t">Hành vi đang theo dõi <span class="sub">${m.behaviors.length} hành vi</span></div>
      <div class="card">${behaviorTable(m)}</div>`;
    shell('demand', 'Mục phân tích <span>›</span> <b>Nhu cầu ẩn</b>', inner);
    if ($('#fix')) $('#fix').onclick = () => { S().synonymsApplied = !S().synonymsApplied; saveState(); PAGES.demand(); toast(S().synonymsApplied ? 'Đã chạy lại với từ đồng nghĩa: tìm mà không thấy giảm từ 8,9% xuống 6,1%' : 'Đã hoàn tác'); };
    CH.mount(c1, CH.line({ labels: D.WEEKS.map((_, i) => 'T' + (i + 1)), series: [{ name: 'Tìm không ra', values: zr, area: true }], height: 200, ref: { v: 6.3, label: 'Mốc ngành 6,3%' }, yFmt: v => fmt.n(v, 0) + '%', tipFmt: v => fmt.n(v, 1) + '%', min: 4, markers: fixed ? [{ i: 49, label: 'Thêm đồng nghĩa' }] : [{ i: 22, label: 'Đổi bao bì SP X' }] }));
    CH.mount(c4, CH.hbars({ rows: D.causes.map((c, i) => ({ label: c.c, v: fixed && i === 0 ? 0 : c.n, hl: i < 2, tip: `<b>${c.c}</b><div>${c.n} lượt / tháng</div><div class=t-mute>Giao cho: ${c.owner}</div>` })), fmt: v => fmt.n(v), labelW: 150, rowH: 34 }));
    CH.mount(c2, CH.funnel({ steps: D.funnel }));
    const vi = D.cartBins.findIndex(b => b.from === 130000);
    CH.mount(c3, CH.bars({ labels: D.cartBins.map(b => b.from / 1000 + 'k'), values: D.cartBins.map(b => b.n), height: 200, highlight: i => D.cartBins[i].from >= 110000 && D.cartBins[i].from < 130000, vline: vi - 0.1, vlineLabel: 'Mốc 129k', labelW: 40, gap: 2, tip: i => { const b = D.cartBins[i]; return `<b>${fmt.n(b.from / 1000)}–${fmt.n(b.to / 1000 - 1)}k</b><div>${b.n} giỏ</div><div>Bị bỏ ${fmt.pct(b.aband, 0)}</div>`; } }));
  };

  // ---------- 4. Lost ----------
  PAGES.lost = () => {
    if (!S().mods.includes(4)) return off(4);
    const m = D.MODULES[3];
    const [c1, h1] = chart(190), [c2, h2] = chart(230), [c3, h3] = chart(200), [c4, h4] = chart(150);
    const tx = has(['N7', 'N8']);
    let grp = 'all';
    const inner = pageH('4. Khách đã rời bỏ', m.q, '') + filterbar() +
      `<div class="grid g6 fadein">
        ${mOn('m41') ? kpi('Khách sắp bỏ đi', tx ? '412' : '—', 'khả năng mua tiếp dưới 30%', { info: 'Dựa trên nhịp mua của chính từng khách (mô hình BG/NBD), không dùng một mốc chung kiểu “60 ngày không mua”.' }) : ''}
        ${mOn('m42') ? kpi('Doanh thu có thể mất', tx ? '96,4<small>tr / 90 ngày</small>' : '—', 'đã nhân biên lợi nhuận gộp 41% <span class="tag" style="height:16px">ĐXM</span>') : ''}
        ${mOn('m43') ? kpi('Cửa hàng mất khách bất thường', tx ? 'CH Q.7 – 03' : '—', tx ? '21,4%, nơi khác khoảng 8,6%' : '') : ''}
        ${mOn('m44') ? kpi('Hết hàng làm mất thêm khách', tx && has(['N10']) ? '+11,8<small>đã tính độ tin</small>' : '—', 'so với khách không gặp hết hàng') : ''}
        ${mOn('m45') ? kpi('Khách mua lại bao bì mới SP X', tx && has(['N11']) ? '70%' : '—', 'còn 214 khách chưa mua lại') : ''}
        ${mOn('m46') ? kpi('Biết được lý do', tx ? '78%' : '—', 'còn lại ghi “chưa rõ”') : ''}
      </div>
      <div class="grid g2" style="margin-top:12px">
        ${card('Khả năng khách còn quay lại mua', tx ? h1 : missing(['N7', 'N8']), { sub: '5.000 khách', info: 'Ví dụ: hai khách cùng mua 4 lần trong 39 tuần. Người mua lần cuối ở tuần 38 có 86% khả năng còn mua, còn người mua lần cuối ở tuần 20 chỉ còn 37%.' })}
        ${card('Mỗi khách đáng bao nhiêu tiền', tx ? h2 : missing(['N7', 'N8']), { sub: 'mỗi chấm là một khách', info: 'Góc trên bên trái là những khách nên gọi trước: sắp bỏ đi mà lại chi nhiều.' })}
      </div>
      <div class="grid g3" style="margin-top:12px">
        <div class="span2">${card('Tỷ lệ rời bỏ theo cửa hàng', tx && mOn('m43') ? h3 : missing(['N8']), { sub: '20 cửa hàng · T5' })}</div>
        ${card('Gặp sự cố thì mất thêm bao nhiêu khách', tx && has(['N9', 'N10']) ? h4 : missing(['N9', 'N10']), { sub: 'điểm phần trăm' })}
      </div>
      <div class="section-t">Danh sách gọi lại <span class="sub">khách đáng tiền nhất ở trên · chia ngẫu nhiên làm 2 nhóm để đo hiệu quả thật</span><span class="spacer"></span><span id="gf"></span><button class="btn sm" id="csv">${I.down} Xuất CSV</button></div>
      <div class="card">${tx ? `<div class="tbl-wrap"><table class="tbl" id="ctbl"></table></div><div class="card-f">${I.info.replace('<svg', '<svg style="width:12px;height:12px"')} Hệ thống chỉ nhận công phần chênh lệch số khách quay lại giữa nhóm được liên hệ và nhóm đối chứng. Mã khách đã được mã hóa.</div>` : missing(['N7', 'N8'], 120)}</div>
      <div class="section-t">Hành vi đang theo dõi <span class="sub">${m.behaviors.length} hành vi</span></div>
      <div class="card">${behaviorTable(m)}</div>`;
    shell('lost', 'Mục phân tích <span>›</span> <b>Khách đã rời bỏ</b>', inner);
    let sortK = 'risk', sortD = -1;
    const drawT = () => {
      const t = $('#ctbl'); if (!t) return;
      const rows = D.callList.filter(c => grp === 'all' || c.group === grp).slice().sort((a, b) => (a[sortK] > b[sortK] ? 1 : -1) * sortD);
      const th = (k, l, r) => `<th class="sort ${r ? 'r' : ''}" data-k="${k}">${l}${sortK === k ? (sortD < 0 ? ' ↓' : ' ↑') : ''}</th>`;
      t.innerHTML = `<thead><tr>${th('id', 'Mã khách')}${th('store', 'Cửa hàng quen')}${th('last', 'Ngày từ lần mua cuối', 1)}${th('p', 'Khả năng còn mua', 1)}${th('spend', 'Chi tiêu 90 ngày', 1)}${th('risk', 'Có thể mất', 1)}<th>Lý do (có bằng chứng)</th><th>Nhóm</th><th></th></tr></thead><tbody>${rows.map(c => `<tr><td class="mono">${c.id}</td><td class="muted">${c.store}</td><td class="r">${c.last}</td><td class="r">${fmt.n(c.p, 2)}</td><td class="r">${fmt.vnd(c.spend)}</td><td class="r strong">${fmt.vnd(c.risk)}</td><td>${c.cause === 'Chưa rõ' ? '<span class="muted">Chưa rõ</span>' : '<span class="tag">' + c.cause + '</span>'}</td><td><span class="tag ${c.group === 'Liên hệ' ? 'dark' : 'line'}">${c.group}</span></td><td>${c.group === 'Liên hệ' ? `<button class="btn ghost sm icon" data-call="${c.id}" data-tip="Đánh dấu đã gọi">${I.phone}</button>` : ''}</td></tr>`).join('')}</tbody>`;
      $$('th.sort', t).forEach(h => h.onclick = () => { if (sortK === h.dataset.k) sortD *= -1; else { sortK = h.dataset.k; sortD = -1; } drawT(); });
      $$('[data-call]', t).forEach(b => b.onclick = () => { b.innerHTML = I.ok; b.style.color = '#1f7a3a'; toast('Đã ghi nhận cuộc gọi cho ' + b.dataset.call); });
    };
    if (tx) { $('#gf').innerHTML = seg([{ v: 'all', t: 'Tất cả' }, { v: 'Liên hệ', t: 'Liên hệ' }, { v: 'Đối chứng', t: 'Đối chứng' }], 'all', v => { grp = v; drawT(); }); drawT(); }
    $('#csv').onclick = () => {
      const csv = 'ma_khach,cua_hang,ngay_tu_lan_cuoi,p_con_mua,chi_tieu_90,co_nguy_co,nguyen_nhan,nhom\n' + D.callList.map(c => [c.id, c.store, c.last, c.p, c.spend, c.risk, c.cause, c.group].join(',')).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = 'danh-sach-goi-lai.csv'; a.click(); toast('Đã xuất danh-sach-goi-lai.csv');
    };
    CH.mount(c1, CH.bars({ labels: D.palive.map(b => b.from + '%'), values: D.palive.map(b => b.n), height: 190, highlight: i => D.palive[i].from < 30, vline: 6, vlineLabel: 'Ngưỡng 30%', gap: 2, labelW: 40, tip: i => `<b>Khả năng còn mua ${D.palive[i].from}–${D.palive[i].to}%</b><div>${D.palive[i].n} khách</div>` }));
    CH.mount(c2, CH.scatter({ points: D.scatterPts.map(p => ({ x: p.p * 100, y: p.risk * 1000, raw: p })), xmin: 0, xmax: 100, height: 230, xFmt: v => v + '%', xLabel: 'Khả năng khách còn mua', yFmt: v => fmt.k(v), vline: 30, vlineLabel: 'Nên gọi lại', hl: p => p.x < 30, tip: p => `<b>Khả năng còn mua ${fmt.n(p.x, 0)}%</b><div>Chi tiêu 90 ngày: ${fmt.vnd(p.raw.spend * 1000)}</div><div>Có nguy cơ mất: ${fmt.vnd(p.y)}</div>` }));
    const st = D.stores.slice().sort((a, b) => b.rate - a.rate);
    const med = st.map(s => s.rate).sort((a, b) => a - b)[10];
    CH.mount(c3, CH.bars({ labels: st.map(s => s.name.replace('CH ', '').split(' – ')[0]), values: st.map(s => s.rate), height: 200, highlight: i => st[i].rate > 15, ref: { v: med, label: 'Trung vị ' + fmt.n(med, 1) + '%' }, yFmt: v => v + '%', labelW: 38, tip: i => `<b>${st[i].name}</b><div>Tỷ lệ rời bỏ ${fmt.n(st[i].rate, 1)}%</div><div class=t-mute>${st[i].customers} khách quen</div>${st[i].rate > 15 ? '<div>Gắn với: hết sữa chua 14 ngày</div>' : ''}` }));
    CH.mount(c4, CH.hbars({ rows: D.incidents.map((x, i) => ({ label: x.i, v: x.d, hl: i === 0, tip: `<b>${x.i}</b><div>+${fmt.n(x.d, 1)} điểm so với khách tương tự</div><div class=t-mute>${x.n} khách từng gặp</div>` })), fmt: v => '+' + fmt.n(v, 1), labelW: 130 }));
  };

  // ---------- Suggestions ----------
  PAGES.suggestions = (sub) => {
    let fStatus = 'all';
    const inner = pageH('Gợi ý hành động', 'AI chỉ viết lời, số liệu lấy từ bảng tính. Đưa chuột vào một con số để xem nó được tính từ đâu.', `<button class="btn sm" id="copyall">${I.copy} Sao chép tất cả</button>`) +
      `<div class="filterbar"><span id="sf"></span><span class="spacer"></span><span class="xs muted">Việc đáng làm nhất ở trên</span></div><div id="slist"></div>`;
    shell('suggestions', 'Hành động <span>›</span> <b>Gợi ý</b>', inner);
    const draw = () => {
      const list = D.SUGGESTIONS.filter(s => s.lens.some(l => S().mods.includes(l))).filter(s => fStatus === 'all' || (S().status[s.id] || s.status) === fStatus);
      $('#slist').innerHTML = list.map(sugCard).join('') || '<div class="missing" style="height:140px">Không có gợi ý nào ở trạng thái này</div>';
      list.forEach(s => bindSug(s));
      bindGo($('#slist'));
      if (sub) { const el = document.getElementById('sug-' + sub); if (el) { el.scrollIntoView({ block: 'start' }); el.style.boxShadow = '0 0 0 2px #1d1d1f'; setTimeout(() => el.style.boxShadow = '', 1800); sub = null; } }
    };
    $('#sf').innerHTML = seg([{ v: 'all', t: 'Tất cả' }, { v: 'Mới', t: 'Mới' }, { v: 'Đã giao', t: 'Đã giao' }, { v: 'Đang thử', t: 'Đang thử' }, { v: 'Xong', t: 'Xong' }], 'all', v => { fStatus = v; draw(); });
    $('#copyall').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(D.SUGGESTIONS.map(s => '• ' + s.title).join('\n')); toast('Đã sao chép 6 gợi ý'); };
    draw();
  };
  function numify(t, sid) { return t.replace(/\{(.+?)\}/g, (_, n) => `<span class="n" data-tip="<b>${esc(n)}</b><div>Đúng với bảng tính ✓</div><div class=t-mute>Lần chạy R-0420 · ${sid}</div>">${n}</span>`); }
  function sugCard(s) {
    const fb = S().feedback[s.id], st = S().status[s.id] || s.status, ow = S().owners[s.id] || s.owner;
    return `<div class="sug fadein" id="sug-${s.id}">
      <div class="sug-h"><div class="ai">${I.spark}</div><div style="flex:1;min-width:0"><h3>${s.title}</h3><div class="meta">${lensDots(s.lens)}<span>Độ tin ${fmt.n(s.c, 2)}</span><span>·</span><span>${D.THEMES.find(t => t.id === s.theme).name}</span>${D.THEMES.find(t => t.id === s.theme).scen.map(x => `<span class="tag mp" style="height:16px">${x}</span>`).join('')}</div></div>
        <div class="score">${s.score != null ? `<div class="v">${fmt.n(s.score, 2)} tr</div><div class="l">mỗi tháng, đã tính độ tin</div>` : `<div class="v" style="font-size:13px">Ý tưởng</div><div class="l">chưa tính ra tiền</div>`}</div></div>
      <div class="sug-body" id="sb-${s.id}">${s.body.map(p => '<p>' + numify(p, s.id) + '</p>').join('')}<ol>${s.actions.map(a => `<li>${a}</li>`).join('')}</ol></div>
      <div class="sug-trace hidden" id="tr-${s.id}"><div class="row" style="margin-bottom:6px"><b class="small">Con số từ đâu ra</b><span class="spacer"></span>${s.id === 'S1' ? `<button class="btn sm outline" id="whatif">${I.flask} Thử đổi giả định</button>` : ''}</div><table class="tbl"><tbody>${s.trace.map(r => `<tr><td>${r[0]}</td><td class="f mono">${r[1]}</td><td class="r strong">${r[2]}</td></tr>`).join('')}</tbody></table></div>
      <div class="sug-ev"><span class="xs muted">Bằng chứng:</span>${s.evidence.map(e => `<span class="tag src ${D.SOURCES.find(x => x.id === e[0]).type === 'CK' ? 'ck' : 'nb'}" data-rec="${e[1]}">${e[0]} · ${esc(D.RECORDS[e[1]].title).slice(0, 26)}${D.RECORDS[e[1]].title.length > 26 ? '…' : ''}</span>`).join('')}</div>
      <div class="sug-f">
        <button class="btn sm ${fb === 'up' ? 'primary' : 'ghost'}" data-fb="up">${I.thumb} Hữu ích</button>
        <button class="btn sm ${fb === 'down' ? 'primary' : 'ghost'}" data-fb="down">${I.thumbd} Chưa hữu ích</button>
        <button class="btn sm ghost" data-tr>${I.list} Cách tính</button>
        <button class="btn sm ghost" data-rw>${I.refresh} Viết lại</button>
        <button class="btn sm ghost" data-cp>${I.copy} Sao chép</button>
        <span class="spacer"></span>
        <span class="xs muted">Giao cho</span><span data-own></span><span data-st></span>
      </div></div>`;
  }
  function bindSug(s) {
    const root = document.getElementById('sug-' + s.id); if (!root) return;
    $$('[data-fb]', root).forEach(b => b.onclick = () => { S().feedback[s.id] = S().feedback[s.id] === b.dataset.fb ? null : b.dataset.fb; saveState(); $$('[data-fb]', root).forEach(x => x.className = 'btn sm ' + (S().feedback[s.id] === x.dataset.fb ? 'primary' : 'ghost')); toast(S().feedback[s.id] ? 'Cảm ơn bạn. Phản hồi này giúp lần sau gợi ý sát hơn.' : 'Đã bỏ phản hồi'); });
    $('[data-tr]', root).onclick = () => $('#tr-' + s.id).classList.toggle('hidden');
    $('[data-cp]', root).onclick = () => { navigator.clipboard && navigator.clipboard.writeText(s.title + '\n' + s.body.join('\n').replace(/[{}]/g, '') + '\n' + s.actions.map(a => '- ' + a).join('\n')); toast('Đã sao chép gợi ý'); };
    $('[data-rw]', root).onclick = () => { const el = $('#sb-' + s.id); typeInto(el, s.body.map(p => '<p>' + numify(p, s.id) + '</p>').join('') + '<ol>' + s.actions.map(a => `<li>${a}</li>`).join('') + '</ol>', 6); };
    $('[data-own]', root).innerHTML = dropdown({ options: ['Đội eShop', 'Marketing', 'Kinh doanh', 'Điều phối hàng', 'R&D', 'Logistics', 'CSKH'].map(x => ({ v: x, t: x })), value: S().owners[s.id] || s.owner, onChange: v => { S().owners[s.id] = v; saveState(); toast('Đã giao cho ' + v); } });
    $('[data-st]', root).innerHTML = dropdown({ options: ['Mới', 'Đã giao', 'Đang thử', 'Xong', 'Bỏ qua'].map(x => ({ v: x, t: x })), value: S().status[s.id] || s.status, onChange: v => { S().status[s.id] = v; saveState(); } });
    const wi = $('#whatif', root); if (wi) wi.onclick = whatIf;
    bindGo(root);
  }
  function whatIf() {
    let p = 0.8, cr = 0.12, v = 62500, n = 108, sp = 180000, w = 0.2;
    const calc = () => { const a = 420 * p * cr * v / 1e6, b = n * sp * 0.41 * w / 1e6; return { a, b, t: a + b, sc: (a + b) * 0.9 }; };
    const out = () => { const r = calc(); $('#wi-out').innerHTML = `<div class="kv"><dt>Tìm không ra</dt><dd class="mono">420 × ${fmt.n(p, 2)} × ${fmt.pct(cr, 0)} × ${fmt.n(v)} đ = <b>${fmt.n(r.a, 2)} tr</b></dd><dt>Khách lỡ nhịp</dt><dd class="mono">${n} × ${fmt.n(sp)} đ × 41% × ${fmt.pct(w, 0)} = <b>${fmt.n(r.b, 2)} tr</b></dd><dt>Sau khi tính độ tin</dt><dd><b style="font-size:18px">${fmt.n(r.sc, 2)} tr / tháng</b> <span class="muted xs">(trước: 3,70 tr)</span></dd></div>`; };
    modal({
      title: 'Thử đổi giả định · Quá ngọt, muốn ít đường', width: '560px', body: `<p class="small muted" style="margin-bottom:12px">Giả định nào cũng ghi rõ lấy từ đâu. Kéo thử để xem số tiền thay đổi ra sao; có số thật thì thay vào.</p>
      <div class="paramrow"><div class="pl"><div class="t">Khả năng khách mua nơi khác</div><div class="d">0,8 theo Harris Poll cho Google Cloud, 2022 (ĐXM)</div></div><span class="num small" id="v1" style="width:36px;text-align:right">0,80</span>${slider(p, 0.2, 1, 0.05, x => { p = x; $('#v1').textContent = fmt.n(x, 2); out(); })}</div>
      <div class="paramrow"><div class="pl"><div class="t">Tỷ lệ mua bình thường</div><div class="d">12% (MP)</div></div><span class="num small" id="v2" style="width:36px;text-align:right">12%</span>${slider(cr, 0.02, 0.3, 0.01, x => { cr = x; $('#v2').textContent = fmt.pct(x, 0); out(); })}</div>
      <div class="paramrow"><div class="pl"><div class="t">Số khách lỡ nhịp do ngọt</div><div class="d">từ mô hình BG/NBD (MP)</div></div><span class="num small" id="v3" style="width:36px;text-align:right">108</span>${slider(n, 20, 300, 1, x => { n = x; $('#v3').textContent = x; out(); })}</div>
      <div class="paramrow"><div class="pl"><div class="t">Tỷ lệ khách kéo lại được</div><div class="d">20%, nhóm tự đặt, chưa có cơ sở (MP)</div></div><span class="num small" id="v4" style="width:36px;text-align:right">20%</span>${slider(w, 0.05, 0.6, 0.05, x => { w = x; $('#v4').textContent = fmt.pct(x, 0); out(); })}</div>
      <div class="card flat" style="margin-top:14px" id="wi-out"></div>`,
      foot: `<button class="btn" data-close>Đóng</button><button class="btn primary" id="wi-save">Lưu giả định</button>`,
      onMount: m => { out(); $('#wi-save', m).onclick = () => { UI.closeLayer(); toast('Đã lưu. Lần chạy tới sẽ dùng giả định này.'); }; }
    });
  }

  // ---------- Sources ----------
  PAGES.sources = (sid) => {
    if (sid) return sourceDetail(sid);
    const inner = pageH('Nguồn dữ liệu', 'Sàn thương mại điện tử và mạng xã hội không cho cào dữ liệu, nên mỗi nguồn được lấy theo một cách hợp lệ riêng.', `<button class="btn sm" data-go="#/setup/2">${I.gear} Đổi nguồn</button>`) +
      `<div class="grid g3">${D.SOURCES.map(s => { const on = S().sources.includes(s.id); return `<div class="card" style="cursor:pointer;${on ? '' : 'opacity:.55'}" data-go="#/app/sources/${s.id}"><div class="row"><span style="width:30px;height:30px;border-radius:8px;display:grid;place-items:center;font-size:10.5px;font-weight:700;flex:none;${on ? 'background:#1d1d1f;color:#fff' : 'background:#f5f5f7'}">${s.id}</span><div style="flex:1;min-width:0"><div class="strong" style="font-size:13px">${s.name}</div><div class="xs muted">${s.method}</div></div></div>
        <div class="row" style="margin-top:12px;gap:16px"><div><div class="xs muted">Bản ghi</div><div class="strong num">${on ? fmt.n(s.records) : '—'}</div></div><div><div class="xs muted">Dùng cho</div>${lensDots(s.modules)}</div><span class="spacer"></span><span class="tag ${s.type === 'CK' ? 'ck' : 'nb'}">${s.type}</span>${on ? '<span class="status good">' + I.ok + 'Đã đồng bộ</span>' : '<span class="status">' + I.ghost + 'Đang tắt</span>'}</div></div>`; }).join('')}</div>
      <div class="banner" style="margin-top:14px">${I.info}<span>Nguồn công khai (CK) cho biết khách nói gì, nhưng người lên tiếng thường là người rất thích hoặc rất bực. Vì vậy CK chỉ dùng để hiểu vì sao, còn bao nhiêu thì lấy từ nguồn nội bộ (NB).</span></div>`;
    shell('sources', 'Hệ thống <span>›</span> <b>Nguồn dữ liệu</b>', inner);
  };
  function sourceDetail(sid) {
    const s = D.SOURCES.find(x => x.id === sid); if (!s) return go('#/app/sources');
    const recs = Object.entries(D.RECORDS).filter(([, r]) => r.src === sid);
    const [c1, h1] = chart(150);
    const on = S().sources.includes(sid);
    const daily = Array.from({ length: 30 }, (_, i) => Math.round(s.records / 365 * (0.7 + Math.sin(i / 3) * 0.15 + (i % 7 === 5 ? 0.4 : 0)) + 1));
    const inner = pageH(`${s.id} · ${s.name}`, s.method, `<button class="btn sm" data-go="#/app/sources">${I.left} Tất cả nguồn</button><button class="btn sm outline" id="openext">${I.ext} Mở ${s.host}</button>`) +
      (on ? '' : `<div class="banner">${I.ghost}<span>Lần chạy này không dùng nguồn này. Bên dưới chỉ là bản ghi mẫu.</span></div>`) +
      `<div class="grid g4">${kpi('Bản ghi lần này', fmt.n(s.records), s.unit)}${kpi('Loại', s.type === 'CK' ? 'Công khai' : 'Nội bộ', s.type === 'NB' ? 'mô phỏng (MP)' : 'nguồn thật ở bản thi')}${kpi('Dùng cho mục', s.modules.join(', '), s.modules.map(m => D.MODULES[m - 1].name).join(' · '))}${kpi('Hành vi lấy từ nguồn này', D.MODULES.flatMap(m => m.behaviors).filter(b => b[2].includes(sid)).length, 'trong 35 hành vi')}</div>
      <div class="grid g3" style="margin-top:12px"><div class="span2">${card('Bản ghi đã thu thập', recs.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Bản ghi</th><th>Nội dung</th><th>Nhãn</th><th></th></tr></thead><tbody>${recs.map(([id, r]) => `<tr class="click" data-rec="${id}"><td><div class="strong small">${esc(r.title)}</div><div class="xs muted">${r.when || ''} ${r.author ? '· ' + esc(r.author) : ''}</div></td><td class="small" style="max-width:340px">${esc(r.text).replace(/\{(.+?)\}/g, '<b>$1</b>')}</td><td><span class="tag dark">${r.label.b}</span></td><td>${I.right.replace('<svg', '<svg style="width:13px;height:13px;color:#aeaeb2"')}</td></tr>`).join('')}</tbody></table></div>` : '<div class="missing" style="height:120px">Nguồn dạng bảng: xem trong các mục phân tích</div>', { sub: recs.length + ' bản ghi mẫu' })}</div>
      <div class="col" style="gap:12px">${card('Lượng bản ghi theo ngày', h1, { sub: '30 ngày' })}${card('Hành vi lấy từ nguồn này', `<div class="col" style="gap:5px">${D.MODULES.flatMap(m => m.behaviors).filter(b => b[2].includes(sid)).map(b => `<div class="small row" style="align-items:flex-start"><span class="muted num" style="width:30px;flex:none">${b[0]}</span><span>${b[1]}</span></div>`).join('')}</div>`, { cls: '', id: '' })}</div></div>`;
    shell('sources', `Hệ thống <span>›</span> <a href="#/app/sources">Nguồn dữ liệu</a> <span>›</span> <b>${s.id}</b>`, inner);
    $('#openext').onclick = () => toast(`Liên kết mô phỏng: https://${s.host}${s.path}…`, { icon: false });
    CH.mount(c1, CH.bars({ labels: daily.map((_, i) => String(i + 1)), values: daily, height: 150, gap: 2, labelW: 30, tip: i => `<b>Ngày ${i + 1}</b><div>${fmt.n(daily[i])} ${s.unit}</div>` }));
  }

  // record viewer (mock nền tảng gốc)
  function showRecord(rid) {
    const r = D.RECORDS[rid]; if (!r) return;
    const s = D.SOURCES.find(x => x.id === r.src);
    const url = `https://${s.host}${s.path}${r.id}`;
    const txt = esc(r.text).replace(/\{(.+?)\}/g, '<mark>$1</mark>');
    let view = '';
    if (s.kind === 'video') view = `<div class="video">${I.play}</div><div class="strong" style="margin:10px 0 2px">${esc(r.title)}</div><div class="xs muted">Bình luận · ${r.likes} lượt thích</div><div class="cmt hl" style="margin-top:8px"><div class="av">${esc(r.author[0])}</div><div><div class="who">${esc(r.author)}<span>${r.when}</span></div><div class="tx">${txt}</div></div></div><div class="cmt"><div class="av">M</div><div><div class="who">Minh<span>${r.when}</span></div><div class="tx">Mình cũng vậy</div></div></div>`;
    else if (s.kind === 'review') view = `<div class="strong">${esc(r.title)}</div><div class="xs muted">Gian hàng chính hãng · file xuất ${r.when}</div><div class="cmt hl" style="margin-top:10px"><div class="av">${esc(r.author[0])}</div><div><div class="who">${esc(r.author)}<span>${r.when}</span></div><div class="stars">${'★'.repeat(r.stars || 3)}<span style="color:#d2d2d7">${'★'.repeat(5 - (r.stars || 3))}</span></div><div class="tx">${txt}</div></div></div>`;
    else if (s.kind === 'post') view = `<div class="row"><div class="av" style="width:30px;height:30px;border-radius:50%;background:#1d1d1f;color:#fff;display:grid;place-items:center;font-size:11px;font-weight:700">V</div><div><div class="strong small">Fanpage</div><div class="xs muted">${esc(r.title)}</div></div></div><div class="cmt hl" style="margin-top:10px"><div class="av">${esc((r.author || '?')[0])}</div><div><div class="who">${esc(r.author || '')}<span>${r.when || ''}</span></div><div class="tx">${txt}</div></div></div><div class="xs muted" style="margin-top:6px">Chưa có phản hồi sau 48 giờ</div>`;
    else view = `<div class="strong small">${esc(r.title)}</div><pre class="mono" style="white-space:pre-wrap;margin-top:8px;background:#f5f5f7;padding:10px;border-radius:8px">${txt}</pre>`;
    drawer({
      title: 'Bản ghi gốc', actions: `<button class="btn sm outline" id="ext">${I.ext} Mở nguồn</button>`,
      body: `<div class="row" style="gap:6px;margin-bottom:10px"><span class="tag ${s.type === 'CK' ? 'ck' : 'nb'}">${s.id}</span><span class="small strong">${s.name}</span></div>
        <div class="sv"><div class="sv-bar"><i></i><i></i><i></i><span class="url">${esc(url)}</span></div><div class="sv-body">${view}</div></div>
        <div class="section-t">AI hiểu bản ghi này là <span class="sub">theo khung nhãn cố định</span></div>
        <pre class="mono" style="background:#f5f5f7;padding:10px 12px;border-radius:10px;white-space:pre-wrap">${esc(JSON.stringify(Object.assign({ record_id: r.id, source: s.id, behavior: r.label.b }, r.label.aspect ? { aspect: r.label.aspect } : {}, r.label.brand ? { brand_to: r.label.brand } : {}, r.label.type ? { workaround_type: r.label.type } : {}, r.label.cause ? { cause: r.label.cause } : {}, { pii_removed: true }), null, 2))}</pre>
        <div class="section-t">Cách lấy</div><div class="kv"><dt>Phương thức</dt><dd>${s.method}</dd><dt>Lưu tại</dt><dd class="mono">s3://lk-clean/${s.id.toLowerCase()}/2026-12-19/</dd><dt>Thông tin cá nhân</dt><dd>Đã xóa hoặc mã hóa</dd></div>`,
      onMount: d => { $('#ext', d).onclick = () => toast('Liên kết mô phỏng: ' + url, { icon: false }); }
    });
  }
  window.showRecord = showRecord;

  // ---------- Answer key ----------
  PAGES.answers = () => {
    const extra = S().extraScen || [];
    const inner = pageH('Kiểm tra độ chính xác', 'Nhóm đã cài sẵn 8 tình huống vào dữ liệu mô phỏng và cất đáp án ở một file riêng mà hệ thống không đọc được. Ban giám khảo có thể tự cài thêm tình huống rồi bấm chạy lại.', `<button class="btn sm primary" id="addsc">${I.plus} Cài thêm tình huống</button>`) +
      `<div class="grid g6">
        <div class="card kpi" style="grid-row:span 1"><div class="k-l">Kết quả chính</div><div class="row" style="gap:12px;margin-top:6px">${CH.ring(1, 58, 6, '7/7')}<div class="xs muted">tình huống T1–T7 đã tìm ra · mục tiêu từ 6/7 trở lên</div></div></div>
        ${kpi('Tỷ lệ báo nhầm', '14%', '1 / 7 gợi ý · mục tiêu &lt; 20%', { info: 'Không có gợi ý nào bị dữ liệu rác T8 đánh lừa' })}
        ${kpi('Số liệu đúng với bảng tính', '100%', 'mục tiêu 100%')}
        ${kpi('AI đọc đúng ý khách', '86%', 'so với 200 câu người chấm · mục tiêu từ 80%')}
        ${kpi('Thời gian một lần chạy', '3:42', 'mục tiêu &lt; 5 phút')}
        ${kpi('Chi phí một lần chạy', '$0,71', 'mục tiêu &lt; 1 USD')}
      </div>
      <div class="card" style="margin-top:12px"><div class="ak xs muted" style="padding-top:0"><span>#</span><span>Tình huống cài sẵn</span><span>Hệ thống tìm ra</span><span>Mục</span><span>Kết quả</span></div>
        ${D.SCENARIOS.concat(extra).map(sc => `<div class="ak"><span class="id">${sc.id}</span><div class="small">${sc.plant}<div class="xs muted" style="margin-top:2px">Cần tìm ra: ${sc.expect}</div></div><div class="small">${sc.pending ? '<span class="muted">Chưa chạy</span>' : sc.found}${sc.lag && !sc.pending ? `<div class="xs muted" style="margin-top:2px">Phát hiện sau: ${sc.lag}</div>` : ''}</div><span>${lensDots(sc.mod)}</span><span>${sc.pending ? `<button class="btn sm" data-go="#/crawl">${I.play} Chạy lại</button>` : sc.ok ? `<span class="status good">${I.ok}${sc.noise ? 'Không báo nhầm' : 'Tìm ra'}</span>` : `<span class="status bad">${I.no}Bỏ sót</span>`}</span></div>`).join('')}
      </div>`;
    shell('answers', 'Hệ thống <span>›</span> <b>Kiểm tra độ chính xác</b>', inner);
    $('#addsc').onclick = addScenario;
  };
  function addScenario() {
    const types = [
      { v: 'out', t: 'Hết hàng tại một cửa hàng', mod: [4], f: 'Nhóm rời bỏ bất thường tại cửa hàng được chọn, gắn với lần hết hàng' },
      { v: 'price', t: 'Đối thủ chạy khuyến mãi', mod: [1], f: 'Khách bỏ sang hãng đó nhiều hơn bình thường' },
      { v: 'kw', t: 'Từ khóa mới ra 0 kết quả', mod: [3], f: 'Từ khóa mới, nguyên nhân “có hàng nhưng tìm không ra”' },
      { v: 'hack', t: 'Một cách biến tấu mới lan nhanh', mod: [2], f: 'Cách biến tấu mới, tăng hơn 1,5 lần' },
    ];
    let typ = 'out', mag = 15, store = 'CH Q.10 – 04';
    modal({
      title: 'Cài thêm tình huống', body: `<p class="small muted" style="margin-bottom:10px">Tình huống sẽ được ghi vào file đáp án. Hệ thống không đọc được file này nên phải tự phát hiện ở lần chạy sau.</p>
        <div class="paramrow"><div class="pl"><div class="t">Loại tình huống</div></div>${dropdown({ options: types, value: typ, onChange: v => typ = v })}</div>
        <div class="paramrow"><div class="pl"><div class="t">Nơi xảy ra</div></div>${dropdown({ options: D.stores.map(s => ({ v: s.name, t: s.name })), value: store, onChange: v => store = v })}</div>
        <div class="paramrow"><div class="pl"><div class="t">Mức độ</div><div class="d">số ngày, % hoặc số lượt</div></div><span class="num small" id="mg" style="width:30px;text-align:right">15</span>${slider(mag, 3, 40, 1, v => { mag = v; $('#mg').textContent = v; })}</div>`,
      foot: `<button class="btn" data-close>Hủy</button><button class="btn primary" id="sc-ok">Cài tình huống</button>`,
      onMount: m => {
        $('#sc-ok', m).onclick = () => {
          const t = types.find(x => x.v === typ); const id = 'T' + (9 + (S().extraScen || []).length);
          S().extraScen = (S().extraScen || []).concat({ id, mod: t.mod, plant: `${t.t} · ${store} · mức độ ${mag}`, expect: t.f, found: t.f.replace('Nhóm', 'Đã thấy nhóm'), lag: '1 ngày', ok: true, pending: true });
          saveState(); UI.closeLayer(); toast(id + ' đã được cài. Bấm Chạy lại để kiểm tra.', { action: 'Chạy lại', onAction: () => go('#/crawl'), ms: 4000 }); PAGES.answers();
        };
      }
    });
  }

  // ---------- History ----------
  PAGES.history = () => {
    const [c1, h1] = chart(160), [c2, h2] = chart(160);
    const runs = D.RUNS;
    const inner = pageH('Lịch sử chạy', 'Lần chạy nào cũng được lưu lại (DynamoDB) để mở xem hoặc so sánh.', `<span class="row small muted" style="gap:6px">${UI.toggle(S().autoRun, 'id="ar"')} Tự chạy mỗi sáng 8:00</span>`) +
      `<div class="grid g2">${card('Tình huống tìm ra theo lần chạy', h1, { sub: 'trong 7' })}${card('Chi phí mỗi lần chạy', h2, { sub: 'USD', info: 'Đo bằng CloudWatch và Cost Explorer' })}</div>
      <div class="card" style="margin-top:12px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Lần chạy</th><th>Thời điểm</th><th>Người chạy</th><th class="r">Thời gian</th><th class="r">Chi phí</th><th class="r">Tìm ra</th><th class="r">Báo nhầm</th><th class="r">Gợi ý</th><th></th></tr></thead><tbody>${runs.map(r => `<tr><td class="mono strong">${r.id}${r.cur ? ' <span class="tag dark">hiện tại</span>' : ''}</td><td>${r.when}</td><td class="muted">${r.by}</td><td class="r">${r.dur}</td><td class="r">$${fmt.n(r.cost, 2)}</td><td class="r">${r.found}</td><td class="r">${r.fa}</td><td class="r">${r.sug}</td><td>${r.cur ? '' : `<button class="btn ghost sm" data-cmp="${r.id}">So sánh</button>`}</td></tr>`).join('')}</tbody></table></div></div>`;
    shell('history', 'Hệ thống <span>›</span> <b>Lịch sử chạy</b>', inner);
    $('#ar').onclick = e => { S().autoRun = !S().autoRun; e.target.classList.toggle('on', S().autoRun); saveState(); toast(S().autoRun ? 'Đã bật lịch chạy 8:00 mỗi sáng' : 'Đã tắt lịch chạy'); };
    $$('[data-cmp]').forEach(b => b.onclick = () => modal({ title: 'So sánh R-0420 với ' + b.dataset.cmp, body: `<table class="tbl"><thead><tr><th>Chỉ số</th><th class="r">${b.dataset.cmp}</th><th class="r">R-0420</th></tr></thead><tbody><tr><td>Tình huống tìm ra</td><td class="r">${runs.find(r => r.id === b.dataset.cmp).found}</td><td class="r strong">7/7</td></tr><tr><td>Khách đến – đi</td><td class="r">−0,41</td><td class="r strong">−0,46</td></tr><tr><td>Tỷ lệ tìm mà không thấy</td><td class="r">8,7%</td><td class="r strong">8,9%</td></tr><tr><td>Khách sắp bỏ đi</td><td class="r">398</td><td class="r strong">412</td></tr><tr><td>Chi phí</td><td class="r">$${fmt.n(runs.find(r => r.id === b.dataset.cmp).cost, 2)}</td><td class="r strong">$0,71</td></tr></tbody></table>` }));
    const rr = runs.slice().reverse().concat([{ id: 'R-0420', found: '7/7', cost: 0.71 }]).slice(1);
    CH.mount(c1, CH.bars({ labels: rr.map(r => r.id), values: rr.map(r => +r.found[0]), height: 160, valueLabels: true, labelW: 50, yFmt: v => v, tip: i => `<b>${rr[i].id}</b><div>${rr[i].found} tình huống</div>` }));
    CH.mount(c2, CH.line({ labels: rr.map(r => r.id), series: [{ name: 'Chi phí', values: rr.map(r => r.cost), area: true }], height: 160, ref: { v: 1, label: 'Giới hạn 1 USD' }, min: 0, max: 1.1, yFmt: v => '$' + fmt.n(v, 1), tipFmt: v => '$' + fmt.n(v, 2) }));
  };

  // ---------- Watchlist ----------
  PAGES.watch = () => {
    const inner = pageH('Danh sách theo dõi', `Vấn đề nào có dưới ${S().minN} người thì chưa đủ để đưa ra gợi ý. Hệ thống vẫn đếm tiếp và sẽ tự đưa lên khi đủ.`) +
      `<div class="card">${D.WATCHLIST.map(w => `<div class="theme" style="grid-template-columns:minmax(0,1fr) 200px 80px 110px;cursor:default"><div><div class="tt">${w.name}</div><div class="ts">${lensDots([w.lens])}<span>Mục ${w.lens}</span></div></div><div><div class="mbar"><div style="width:${Math.min(100, w.n / S().minN * 100)}%"></div></div></div><div class="tv">${w.n}/${S().minN}<small>người</small></div><div style="text-align:right"><button class="btn sm ghost" data-pin>${I.bell} Báo khi đủ</button></div></div>`).join('')}</div>
      <div class="banner" style="margin-top:12px">${I.info}<span>Để không báo động giả, hệ thống đếm theo người chứ không theo bài, cần ít nhất ${S().minN} người, luôn so với một mốc, tách riêng mùa sale, và lọc bot cùng tài khoản seeding. (Về kỹ thuật: cận dưới Wilson và robust z-score.)</span></div>`;
    shell('watch', 'Hành động <span>›</span> <b>Danh sách theo dõi</b>', inner);
    $$('[data-pin]').forEach(b => b.onclick = () => { b.classList.toggle('primary'); b.classList.toggle('ghost'); toast(b.classList.contains('primary') ? 'Sẽ báo bạn khi đủ dữ liệu' : 'Đã tắt thông báo'); });
  };

  function off(id) {
    const m = D.MODULES[id - 1];
    shell(m.key, 'Mục phân tích <span>›</span> <b>' + m.name + '</b>', pageH(m.id + '. ' + m.name, m.q) + `<div class="missing" style="height:240px">${I.ghost.replace('<svg', '<svg style="width:22px;height:22px"')}<b>Lần chạy này chưa bật mục này</b><span>Bật lại ở bước chọn phạm vi rồi chạy lại.</span><button class="btn sm primary" data-go="#/setup/1">Chọn mục</button></div>`);
  }

  window.DASH = {
    render(parts) {
      const [p, sub] = parts; const f = PAGES[p || 'overview'];
      if (!f) return go('#/app/overview');
      cid = 0; f(sub);
      const c = $('#content'); if (c && !sub) c.scrollTop = 0;
    }
  };
})();
