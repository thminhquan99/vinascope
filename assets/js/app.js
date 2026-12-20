/* =========================================================
   App: trạng thái, điều hướng, Đăng nhập → Chọn chỉ số →
   Giả lập thu thập → Dashboard
   ========================================================= */
(function () {
  const { I, $, $$, esc, fmt, toast, dropdown, seg, check, toggle, stepper, modal } = UI;
  const D = DATA;

  // ---------------- State ----------------
  const saved = JSON.parse(sessionStorage.getItem('lk_state') || 'null');
  const S = window.S = Object.assign({
    user: null,
    mods: [1, 2, 3, 4],
    metrics: D.MODULES.flatMap(m => m.metrics.map(x => x[0])),
    sources: D.SOURCES.map(s => s.id),
    range: '90',
    region: ['HCM', 'HN', 'DN'],
    category: ['Sữa tươi', 'Sữa chua', 'Sữa đặc', 'Sữa bột', 'Kem'],
    minN: 30, conf: '95', model: 'sonnet', noise: true, autoRun: true, extraScen: [],
    ran: false, feedback: {}, status: {}, owners: {}, synonymsApplied: false,
  }, saved || {});
  function save() { sessionStorage.setItem('lk_state', JSON.stringify(S)); }
  window.saveState = save;

  // ---------------- Router ----------------
  const app = document.getElementById('app');
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  window.go = go;
  function route() {
    UI.closeLayer(); UI.closePop(); UI.hideTip(); CH.clear();
    const h = location.hash.replace(/^#\/?/, '') || 'login';
    const parts = h.split('/');
    if (!S.user && parts[0] !== 'login') return go('#/login');
    if (parts[0] === 'login') return viewLogin();
    if (parts[0] === 'setup') return viewSetup(+parts[1] || 1);
    if (parts[0] === 'crawl') return viewCrawl();
    if (parts[0] === 'app') { if (!S.ran) return go('#/setup/1'); return DASH.render(parts.slice(1)); }
    go('#/login');
  }
  window.addEventListener('hashchange', route);

  // demo shortcut: ?demo=1 bỏ qua đăng nhập
  if (/demo=1/.test(location.search) && !S.user) { S.user = { name: 'Quản trị viên', email: 'admin@demo.local' }; S.ran = true; save(); }

  // ---------------- Shared header (setup/crawl) ----------------
  function flowHeader(active) {
    const steps = [['Chọn phạm vi', 'setup'], ['Thu thập & phân tích', 'crawl'], ['Kết quả', 'app']];
    return `<div class="topbar">
      <div class="row" style="gap:9px"><div class="logo" style="width:24px;height:24px;border-radius:7px;background:#1d1d1f;color:#fff;display:grid;place-items:center">${I.logo.replace('<svg', '<svg style="width:14px;height:14px"')}</div><b style="font-size:13px">Phân tích hành vi khách hàng</b><span class="tag mp">Bản mẫu · dữ liệu mô phỏng</span></div>
      <div class="spacer"></div>
      <div class="row" style="gap:4px">${steps.map((s, i) => `<span class="row xs ${s[1] === active ? 'strong' : 'muted'}" style="gap:6px">${i ? '<span style="width:18px;height:1px;background:#d2d2d7"></span>' : ''}<span style="width:16px;height:16px;border-radius:50%;display:grid;place-items:center;font-size:10px;${s[1] === active ? 'background:#1d1d1f;color:#fff' : 'box-shadow:inset 0 0 0 1px #d2d2d7'}">${i + 1}</span>${s[0]}</span>`).join('')}</div>
      <div class="spacer"></div>
      ${S.ran ? '<button class="btn ghost sm" onclick="go(\'#/app/overview\')">Về dashboard</button>' : ''}
      <div class="avatar">QT</div>
    </div>`;
  }

  // =========================================================
  // LOGIN
  // =========================================================
  function viewLogin() {
    let stage = 'cred', otp = '';
    const draw = () => {
      app.innerHTML = `<div class="login">
        <div class="login-l"><div class="login-box fadein">
          <div class="logo">${I.logo}</div>
          ${stage === 'cred' ? `
          <h1>Đăng nhập quản trị</h1>
          <p class="lead">Xem khách đang bỏ sang đâu, tự biến tấu sản phẩm ra sao, muốn mua gì mà không mua được, và ai sắp ngừng mua.</p>
          <div class="col" style="gap:12px">
            <div class="field"><label>Email</label><div class="input" id="f-email">${I.user}<input id="email" placeholder="ten@congty.vn" autocomplete="off" value="admin@demo.local"></div></div>
            <div class="field"><label>Mật khẩu</label><div class="input" id="f-pass">${I.lock}<input id="pass" type="password" placeholder="••••••••" value="demo1234"><button class="btn ghost sm icon" id="peek" style="margin-right:-6px">${I.eye}</button></div></div>
            <div class="row" style="justify-content:space-between;margin-top:2px">${check(true, '<span class="small">Ghi nhớ thiết bị này</span>', 'id="remember"')}<button class="btn ghost sm" id="forgot" style="color:#6e6e73">Quên mật khẩu?</button></div>
            <button class="btn primary lg" id="login" style="margin-top:6px">Tiếp tục</button>
            <div class="hint">${I.info.replace('<svg', '<svg style="width:14px;height:14px;flex:none"')}<span>Đã điền sẵn tài khoản demo. Bản chạy thật đăng nhập qua Amazon Cognito.</span></div>
          </div>` : `
          <h1>Xác thực 2 lớp</h1>
          <p class="lead">Nhập mã 6 số trong ứng dụng xác thực của bạn.</p>
          <div class="otp" id="otp">${Array.from({ length: 6 }, (_, i) => `<div class="cell ${i === otp.length ? 'cur' : ''}">${otp[i] || ''}</div>`).join('')}</div>
          <div class="row" style="margin-top:18px;gap:8px"><button class="btn primary lg" id="verify" ${otp.length < 6 ? 'disabled' : ''} style="flex:1">Xác nhận</button><button class="btn lg" id="demo-otp">Dùng mã demo</button></div>
          <button class="btn ghost sm" id="back" style="margin-top:12px;color:#6e6e73">${I.left} Quay lại</button>`}
        </div></div>
        <div class="login-r">${loginArt()}</div>
      </div>`;
      if (stage === 'cred') {
        $('#peek').onclick = () => { const p = $('#pass'); p.type = p.type === 'password' ? 'text' : 'password'; };
        $('#remember').onclick = e => e.currentTarget.classList.toggle('on');
        $('#forgot').onclick = () => toast('Liên kết đặt lại đã gửi tới email quản trị (mô phỏng)');
        const submit = () => {
          const em = $('#email').value.trim(), pw = $('#pass').value;
          $('#f-email').classList.toggle('err', !/^\S+@\S+$/.test(em)); $('#f-pass').classList.toggle('err', pw.length < 4);
          if (!/^\S+@\S+$/.test(em) || pw.length < 4) return;
          const b = $('#login'); b.innerHTML = 'Đang kiểm tra…'; b.disabled = true;
          setTimeout(() => { stage = 'otp'; draw(); }, 600);
        };
        $('#login').onclick = submit;
        $$('.login input').forEach(i => i.onkeydown = e => { if (e.key === 'Enter') submit(); });
        setTimeout(() => $('#email') && $('#email').focus(), 50);
      } else {
        const fin = () => { S.user = { name: 'Quản trị viên', email: $('#email') ? $('#email').value : 'admin@demo.local' }; save(); toast('Đăng nhập thành công'); go(S.ran ? '#/app/overview' : '#/setup/1'); };
        $('#back').onclick = () => { stage = 'cred'; otp = ''; draw(); };
        $('#demo-otp').onclick = () => { let i = 0; const code = '204611'; const t = setInterval(() => { otp = code.slice(0, ++i); draw(); if (i === 6) { clearInterval(t); setTimeout(fin, 350); } }, 70); };
        $('#verify').onclick = fin;
        document.onkeydown = e => {
          if (stage !== 'otp' || !$('#otp')) { document.onkeydown = null; return; }
          if (/^\d$/.test(e.key) && otp.length < 6) { otp += e.key; draw(); if (otp.length === 6) setTimeout(fin, 300); }
          if (e.key === 'Backspace') { otp = otp.slice(0, -1); draw(); }
        };
      }
    };
    draw();
  }
  function loginArt() {
    return `<div class="login-art">
      <div class="card" style="padding:14px 16px"><div class="row"><span class="xs muted">Việc nên làm đầu tiên</span><span class="spacer"></span><span class="tag dark">3 nguồn cùng thấy</span></div><div style="font-size:15px;font-weight:600;margin-top:6px">Quá ngọt, muốn ít đường</div><div class="row" style="margin-top:8px;gap:18px"><div><div class="xs muted">Mỗi tháng</div><div style="font-size:20px;font-weight:600">9,44 tr<small class="muted" style="font-size:12px;font-weight:400"> / tháng</small></div></div><div><div class="xs muted">Độ tin</div><div style="font-size:20px;font-weight:600">0,90</div></div></div></div>
      <div class="grid g2" style="gap:10px"><div class="card kpi"><div class="k-l">Khách đến – đi</div><div class="k-v">−0,46</div><div class="k-spark">${CH.spark(D.switchBalance.slice(28), 150, 24)}</div></div><div class="card kpi"><div class="k-l">Bắt đúng tình huống</div><div class="k-v">7/7</div><div class="k-d">không bị dữ liệu rác đánh lừa</div></div></div>
      <div class="card" style="padding:12px 14px;margin-top:10px"><div class="row" style="gap:10px"><div class="sug-h"><div class="ai">${I.spark}</div></div><div class="small" style="color:#424245">Mình đã có dòng ít đường, vậy mà mỗi tháng vẫn có <b>420</b> lượt tìm không ra. Thêm 6 từ đồng nghĩa trước đã, chưa cần làm sản phẩm mới.</div></div></div>
    </div>`;
  }

  // =========================================================
  // SETUP WIZARD
  // =========================================================
  function viewSetup(step) {
    const STEPS = [['Mục & chỉ số', 'Cần trả lời câu hỏi nào'], ['Nguồn dữ liệu', 'Lấy dữ liệu từ đâu'], ['Phạm vi & tham số', 'Thời gian, khu vực, ngưỡng'], ['Xác nhận', 'Ước tính thời gian & chi phí']];
    app.innerHTML = flowHeader('setup') + `<div class="wiz">
      <div class="wiz-steps">${STEPS.map((s, i) => `<div class="st ${i + 1 === step ? 'on' : i + 1 < step ? 'done' : ''}" data-s="${i + 1}"><span class="n">${i + 1 < step ? I.check.replace('<svg', '<svg style="width:10px;height:10px"') : i + 1}</span><div><div class="t">${s[0]}</div><div class="d">${s[1]}</div></div></div>`).join('')}
        <div style="margin-top:24px;padding:12px;border-radius:10px;background:#f5f5f7" class="xs muted">Nguồn công khai cho biết <b style="color:#1d1d1f">khách nói gì</b>. Nguồn nội bộ cho biết <b style="color:#1d1d1f">khách làm gì</b>. Nguồn công khai để hiểu vì sao, nguồn nội bộ để biết bao nhiêu.</div>
      </div>
      <div class="wiz-body" id="wb"></div>
      <div class="wiz-side" id="ws"></div>
    </div>`;
    $$('.wiz-steps .st').forEach(e => e.onclick = () => go('#/setup/' + e.dataset.s));
    const body = $('#wb');
    const foot = (back, next, nextLabel = 'Tiếp tục', primaryId = 'next') => `<div class="wiz-foot">${back ? `<button class="btn" onclick="go('#/setup/${back}')">${I.left} Quay lại</button>` : ''}<span class="spacer"></span><button class="btn primary" id="${primaryId}">${nextLabel} ${I.right}</button></div>`;

    if (step === 1) {
      const drawS1 = () => {
        body.innerHTML = `<h2>Chọn mục và chỉ số cần phân tích</h2><p class="lead">Hệ thống chỉ tính và hiển thị những chỉ số bạn chọn. Bỏ cả một mục thì cũng không cần lấy dữ liệu cho mục đó.</p>
        <div class="row" style="margin-bottom:12px">${seg([{ v: 'all', t: 'Tất cả' }, { v: 'core', t: 'Gói cốt lõi' }, { v: 'none', t: 'Bỏ chọn' }], '', v => {
          if (v === 'all') { S.mods = [1, 2, 3, 4]; S.metrics = D.MODULES.flatMap(m => m.metrics.map(x => x[0])); }
          if (v === 'core') { S.mods = [1, 3, 4]; S.metrics = ['m11', 'm12', 'm13', 'm31', 'm33', 'm35', 'm41', 'm42', 'm43']; }
          if (v === 'none') { S.mods = []; S.metrics = []; }
          save(); drawS1();
        })}<span class="spacer"></span><span class="xs muted">${S.metrics.length} / 22 chỉ số · ${D.MODULES.filter(m => S.mods.includes(m.id)).reduce((a, m) => a + m.behaviors.length, 0)} / 35 hành vi</span></div>
        <div class="col" style="gap:10px">${D.MODULES.map(m => {
          const on = S.mods.includes(m.id); const sel = m.metrics.filter(x => S.metrics.includes(x[0])).length;
          return `<div class="lens ${on ? 'on' : ''}"><div class="lh">${check(on ? (sel === m.metrics.length ? true : sel ? 'part' : true) : false, null, `data-mod="${m.id}" style="margin-top:2px"`)}<div style="flex:1"><div class="row"><span class="ttl">${m.id}. ${m.name}</span><span class="spacer"></span><span class="xs muted">${m.behaviors.length} hành vi</span></div><div class="q">${m.q}</div></div></div>
          ${on ? `<div class="metrics">${m.metrics.map(x => check(S.metrics.includes(x[0]), `${x[1]}<small>${x[2]}</small>`, `data-met="${x[0]}"`)).join('')}</div>` : ''}</div>`;
        }).join('')}</div>` + foot(0, 2);
        $$('[data-mod]').forEach(e => e.onclick = () => {
          const id = +e.dataset.mod; const m = D.MODULES.find(x => x.id === id);
          if (S.mods.includes(id)) { S.mods = S.mods.filter(x => x !== id); S.metrics = S.metrics.filter(x => !m.metrics.some(y => y[0] === x)); }
          else { S.mods.push(id); S.mods.sort(); m.metrics.forEach(y => S.metrics.includes(y[0]) || S.metrics.push(y[0])); }
          save(); drawS1();
        });
        $$('[data-met]').forEach(e => e.onclick = () => { const k = e.dataset.met; S.metrics = S.metrics.includes(k) ? S.metrics.filter(x => x !== k) : S.metrics.concat(k); save(); drawS1(); });
        $('#next').onclick = () => { if (!S.mods.length) return toast('Chọn ít nhất 1 mục', { icon: false }); go('#/setup/2'); };
        side();
      };
      drawS1();
    }

    if (step === 2) {
      const drawS2 = () => {
        const needed = new Set(D.MODULES.filter(m => S.mods.includes(m.id)).flatMap(m => m.behaviors.flatMap(b => b[2])));
        body.innerHTML = `<h2>Chọn nguồn dữ liệu</h2><p class="lead">Mỗi nguồn được lấy theo một cách hợp lệ riêng, không cào sàn thương mại điện tử hay mạng xã hội. Hành vi nào thiếu nguồn sẽ hiện “Chưa có dữ liệu” chứ hệ thống không đoán.</p>
        <div class="row" style="margin-bottom:12px">${seg([{ v: 'all', t: 'Tất cả' }, { v: 'CK', t: 'Chỉ công khai' }, { v: 'NB', t: 'Chỉ nội bộ' }], '', v => { S.sources = D.SOURCES.filter(s => v === 'all' || s.type === v).map(s => s.id); save(); drawS2(); })}
          <span class="spacer"></span><span class="tag ck">CK · công khai</span><span class="tag nb">NB · nội bộ (mô phỏng)</span></div>
        <div class="srcgrid">${D.SOURCES.map(s => {
          const on = S.sources.includes(s.id), need = needed.has(s.id);
          return `<div class="srcc ${on ? 'on' : ''}" data-src="${s.id}"><div class="ic">${s.id}</div><div style="flex:1;min-width:0"><div class="row"><span class="nm">${s.name}</span></div><div class="mt">${s.method}</div><div class="row" style="margin-top:6px;gap:4px"><span class="tag ${s.type === 'CK' ? 'ck' : 'nb'}">${s.type}</span>${s.modules.map(m => `<span class="tag ${S.mods.includes(m) ? '' : 'mp'}">Mục ${m}</span>`).join('')}${!need ? '<span class="xs muted" style="margin-left:4px">không cần cho các mục đã chọn</span>' : ''}</div></div>${toggle(on)}</div>`;
        }).join('')}</div>` + foot(1, 3);
        $$('[data-src]').forEach(e => e.onclick = () => { const k = e.dataset.src; S.sources = S.sources.includes(k) ? S.sources.filter(x => x !== k) : S.sources.concat(k); save(); drawS2(); });
        $('#next').onclick = () => { if (!S.sources.length) return toast('Chọn ít nhất 1 nguồn', { icon: false }); go('#/setup/3'); };
        side();
      };
      drawS2();
    }

    if (step === 3) {
      body.innerHTML = `<h2>Phạm vi và tham số</h2><p class="lead">Mấy ngưỡng này giúp hệ thống không đưa ra gợi ý chỉ vì vài người hay một đợt sale.</p>
        <div class="paramrow"><div class="pl"><div class="t">Khoảng thời gian</div><div class="d">So tuần thường với tuần thường, tách riêng Tết, 11/11, 12/12</div></div>${seg([{ v: '30', t: '30 ngày' }, { v: '90', t: '90 ngày' }, { v: '365', t: '12 tháng' }], S.range, v => { S.range = v; save(); side(); })}</div>
        <div class="paramrow"><div class="pl"><div class="t">Khu vực</div><div class="d">Áp cho cửa hàng, đơn online và vùng giao lạnh</div></div>${dropdown({ options: [{ v: 'HCM', t: 'TP. Hồ Chí Minh', sub: '17 CH' }, { v: 'HN', t: 'Hà Nội', sub: '2 CH' }, { v: 'DN', t: 'Đà Nẵng', sub: '1 CH' }], value: S.region, multi: true, onChange: v => { S.region = v; save(); } })}</div>
        <div class="paramrow"><div class="pl"><div class="t">Ngành hàng</div><div class="d">Tự khớp với mã SKU trong danh mục</div></div>${dropdown({ options: ['Sữa tươi', 'Sữa chua', 'Sữa đặc', 'Sữa bột', 'Kem'].map(x => ({ v: x, t: x })), value: S.category, multi: true, onChange: v => { S.category = v; save(); } })}</div>
        <div class="paramrow"><div class="pl"><div class="t">Cần ít nhất bao nhiêu người mới đưa ra gợi ý</div><div class="d">Chưa đủ thì vấn đề nằm trong danh sách theo dõi</div></div>${stepper(S.minN, 10, 100, 5, v => { S.minN = v; save(); })}</div>
        <div class="paramrow"><div class="pl"><div class="t">Độ chặt khi tính tỷ lệ</div><div class="d">Càng cao càng thận trọng (cận dưới Wilson)</div></div>${seg([{ v: '90', t: '90%' }, { v: '95', t: '95%' }, { v: '99', t: '99%' }], S.conf, v => { S.conf = v; save(); })}</div>
        <div class="paramrow"><div class="pl"><div class="t">Mô hình AI (Amazon Bedrock)</div><div class="d">Chỉ đọc bình luận và viết lời, không được tự đặt ra số</div></div>${dropdown({ options: [{ v: 'sonnet', t: 'Claude Sonnet', sub: 'cân bằng' }, { v: 'haiku', t: 'Claude Haiku', sub: 'rẻ, nhanh' }, { v: 'opus', t: 'Claude Opus', sub: 'chính xác nhất' }], value: S.model, onChange: v => { S.model = v; save(); side(); } })}</div>
        <div class="paramrow"><div class="pl"><div class="t">Trộn thêm dữ liệu rác để thử (T8)</div><div class="d">300 bình luận rác, 1 tài khoản đăng 40 lần, đợt sale 11/11</div></div>${toggle(S.noise, 'id="tg-noise"')}</div>
        <div class="paramrow"><div class="pl"><div class="t">Tự chạy mỗi sáng 8:00</div><div class="d">EventBridge Scheduler gọi Step Functions</div></div>${toggle(S.autoRun, 'id="tg-auto"')}</div>
        ` + foot(2, 4);
      $('#tg-noise').onclick = e => { S.noise = !S.noise; e.target.classList.toggle('on', S.noise); save(); };
      $('#tg-auto').onclick = e => { S.autoRun = !S.autoRun; e.target.classList.toggle('on', S.autoRun); save(); };
      $('#next').onclick = () => go('#/setup/4');
      side();
    }

    if (step === 4) {
      const mods = D.MODULES.filter(m => S.mods.includes(m.id));
      const srcs = D.SOURCES.filter(s => S.sources.includes(s.id));
      const est = estimate();
      body.innerHTML = `<h2>Xác nhận và bắt đầu</h2><p class="lead">Hệ thống chạy qua 7 bước. AI chỉ tham gia hai bước: đọc bình luận và viết gợi ý. Mọi con số do code tính, nên chạy lại bao nhiêu lần cũng ra đúng một kết quả.</p>
        <div class="grid g3" style="margin-bottom:14px">
          <div class="card kpi"><div class="k-l">${I.clock.replace('<svg', '<svg style="width:12px;height:12px"')} Thời gian dự kiến</div><div class="k-v">${est.time}</div><div class="k-d">mục tiêu dưới 5 phút</div></div>
          <div class="card kpi"><div class="k-l">Chi phí AWS dự kiến</div><div class="k-v">${est.cost}<small>USD</small></div><div class="k-d">mục tiêu dưới 1 USD / lần</div></div>
          <div class="card kpi"><div class="k-l">Bản ghi sẽ xử lý</div><div class="k-v">${fmt.k(est.records)}</div><div class="k-d">${srcs.length} nguồn</div></div>
        </div>
        <div class="card"><dl class="kv">
          <dt>Mục phân tích</dt><dd>${mods.map(m => m.name).join(', ')}</dd>
          <dt>Chỉ số</dt><dd>${S.metrics.length} chỉ số, ${mods.reduce((a, m) => a + m.behaviors.length, 0)} hành vi</dd>
          <dt>Nguồn</dt><dd>${srcs.map(s => `<span class="tag ${s.type === 'CK' ? 'ck' : 'nb'}" style="margin:0 3px 3px 0">${s.id} ${s.short}</span>`).join('')}</dd>
          <dt>Khoảng thời gian</dt><dd>${{ 30: '30 ngày', 90: '90 ngày', 365: '12 tháng' }[S.range]}</dd>
          <dt>Ngưỡng</dt><dd>Ít nhất ${S.minN} người · độ chặt ${S.conf}%</dd>
          <dt>Dữ liệu rác T8</dt><dd>${S.noise ? 'Có trộn' : 'Không'}</dd>
        </dl></div>
        ${missingBehaviors().length ? `<div class="banner" style="margin-top:12px">${I.warn}<span><b>${missingBehaviors().length} hành vi</b> sẽ hiện “Chưa có dữ liệu” vì chưa bật nguồn: ${missingBehaviors().slice(0, 6).map(b => b[0]).join(', ')}${missingBehaviors().length > 6 ? '…' : ''}</span></div>` : ''}
        ` + foot(3, 0, 'Bắt đầu thu thập', 'start');
      $('#start').onclick = () => go('#/crawl');
      side();
    }

    function side() {
      const est = estimate(); const miss = missingBehaviors();
      const total = D.MODULES.filter(m => S.mods.includes(m.id)).reduce((a, m) => a + m.behaviors.length, 0);
      $('#ws').innerHTML = `<div class="strong" style="font-size:13px">Tóm tắt lần chạy</div>
        <dl class="summ">
          <dt>Mục phân tích</dt><dd>${S.mods.length} / 4</dd>
          <dt>Chỉ số</dt><dd>${S.metrics.length} / 22</dd>
          <dt>Nguồn</dt><dd>${S.sources.length} / 11 <span class="xs muted">(${S.sources.filter(x => D.SOURCES.find(s => s.id === x).type === 'CK').length} CK · ${S.sources.filter(x => D.SOURCES.find(s => s.id === x).type === 'NB').length} NB)</span></dd>
          <dt>Hành vi đủ dữ liệu</dt><dd>${total - miss.length} / ${total}</dd>
        </dl><div class="covbar"><div style="width:${total ? (total - miss.length) / total * 100 : 0}%"></div></div>
        <dl class="summ"><dt>Thời gian dự kiến</dt><dd>${est.time}</dd><dt>Chi phí dự kiến</dt><dd>${est.cost} USD</dd></dl>
        ${miss.length ? `<div style="margin-top:16px" class="xs muted">Chưa có dữ liệu</div><div class="col" style="gap:4px;margin-top:6px">${miss.slice(0, 8).map(b => `<div class="xs row" style="gap:6px;align-items:flex-start"><span class="dot mute" style="margin-top:5px"></span><span><b>${b[0]}</b> ${b[1]}</span></div>`).join('')}${miss.length > 8 ? `<div class="xs muted">và ${miss.length - 8} hành vi khác</div>` : ''}</div>` : `<div class="xs muted" style="margin-top:16px">${I.ok.replace('<svg', '<svg style="width:12px;height:12px;vertical-align:-2px"')} Đủ nguồn cho mọi hành vi đã chọn</div>`}`;
    }
  }
  function missingBehaviors() {
    return D.MODULES.filter(m => S.mods.includes(m.id)).flatMap(m => m.behaviors).filter(b => !b[2].some(s => S.sources.includes(s)));
  }
  window.missingBehaviors = missingBehaviors;
  function estimate() {
    const recs = D.SOURCES.filter(s => S.sources.includes(s.id)).reduce((a, s) => a + s.records, 0);
    const mul = { haiku: 0.45, sonnet: 1, opus: 2.4 }[S.model] * ({ 30: 0.45, 90: 1, 365: 2.1 }[S.range]);
    const text = D.SOURCES.filter(s => S.sources.includes(s.id) && ['N1', 'N2', 'N3', 'N9'].includes(s.id)).reduce((a, s) => a + s.records, 0);
    const cost = (0.08 + text / 6420 * 0.55 * mul + S.mods.length * 0.02).toFixed(2);
    const sec = Math.round(60 + recs / 6000 + text / 90 * ({ haiku: 0.6, sonnet: 1, opus: 1.7 }[S.model]));
    return { records: recs, cost: cost.replace('.', ','), time: Math.floor(sec / 60) + ' phút ' + String(sec % 60).padStart(2, '0') + ' giây' };
  }

  // =========================================================
  // CRAWL SIMULATION
  // =========================================================
  function viewCrawl() {
    const srcs = D.SOURCES.filter(s => S.sources.includes(s.id));
    const PIPE = [
      ['Thu thập', 'Lambda · S3 raw', 'collect'],
      ['Làm sạch', 'Bỏ trùng, lọc bot, chuẩn hóa không dấu', 'clean'],
      ['Đọc hành vi', 'Bedrock · theo khung nhãn cố định', 'label'],
      ['Tính chỉ số', 'Athena · Wilson, lift, bunching', 'metric'],
      ['Tính ra tiền', 'Lambda Python · BG/NBD', 'evs'],
      ['Viết gợi ý', 'Bedrock · kiểm lại từng con số', 'suggest'],
      ['Kiểm tra độ chính xác', 'So với T1–T8', 'check'],
    ];
    let speed = 1, t0 = performance.now(), stopped = false, cost = 0, recs = 0;
    app.innerHTML = flowHeader('crawl') + `<div class="crawl">
      <div class="pipe"><div class="row" style="margin-bottom:14px"><b style="font-size:13px">Step Functions</b><span class="spacer"></span><span class="tag mp mono">run R-0420</span></div>
        ${PIPE.map((p, i) => `<div class="ps wait" id="ps${i}"><span class="pi"></span><div><div class="pt">${p[0]}</div><div class="pd">${p[1]}</div><div class="pm" id="pm${i}"></div></div></div>`).join('')}
      </div>
      <div class="crawl-mid">
        <div class="bigprog"><div class="pct" id="pct">0%</div><div style="flex:1"><div class="strong" id="phase">Đang chuẩn bị…</div><div class="pbar" style="height:6px;margin-top:8px"><div id="pall"></div></div></div>
          <div class="row">${seg([{ v: '1', t: '1×' }, { v: '3', t: '3×' }, { v: '8', t: '8×' }], '1', v => speed = +v)}<button class="btn sm" id="skip">Bỏ qua</button></div></div>
        <div class="section-t" style="margin-top:0">Nguồn dữ liệu <span class="sub">${srcs.length} nguồn chạy song song</span></div>
        <div class="grid g2" id="srcs">${srcs.map(s => `<div class="srcrun" id="sr-${s.id}"><div class="top"><span class="ic">${s.id}</span><span class="nm">${s.name}</span><span class="st" id="st-${s.id}">Chờ</span></div><div class="pbar"><div id="pb-${s.id}"></div></div><div class="meta"><span id="rc-${s.id}">0 ${s.unit}</span><span class="u">${s.host}${s.path}…</span></div></div>`).join('')}</div>
        <div class="section-t">AI đang đọc <span class="sub">một vài bản ghi mẫu</span></div>
        <div class="labelstream" id="lstream"><div class="xs muted">Sẽ bắt đầu khi lọc dữ liệu xong…</div></div>
      </div>
      <div class="logp"><div class="lh"><b style="font-size:12.5px">Nhật ký</b><span class="tag mp">CloudWatch</span><span class="spacer"></span><span class="dot" style="animation:pulse 1s infinite"></span></div><div class="lb" id="log"></div>
        <div class="lf"><div><div class="v" id="m-rec">0</div><div class="l">bản ghi</div></div><div><div class="v" id="m-time">0:00</div><div class="l">thời gian</div></div><div><div class="v" id="m-cost">$0,00</div><div class="l">chi phí</div></div></div></div>
    </div>`;
    const log = (msg, cls = '') => { const el = $('#log'); if (!el) return; const t = ((performance.now() - t0) / 1000).toFixed(1).padStart(5, ' '); el.insertAdjacentHTML('beforeend', `<div class="ln ${cls}"><span class="ts">${t}s</span><span>${msg}</span></div>`); el.scrollTop = el.scrollHeight; };
    const setStep = (i, st, meta) => { const e = $('#ps' + i); if (!e) return; e.className = 'ps ' + st; if (st === 'done') e.querySelector('.pi').innerHTML = I.check; if (meta != null) $('#pm' + i).textContent = meta; };
    const sleep = ms => new Promise(r => { const end = performance.now() + ms / speed; const tick = () => stopped || performance.now() >= end ? r() : requestAnimationFrame(tick); tick(); });
    const setPct = (p, ph) => { if (!$('#pct')) return; $('#pct').textContent = Math.round(p) + '%'; $('#pall').style.width = p + '%'; if (ph) $('#phase').textContent = ph; };
    const meters = setInterval(() => { if (!$('#m-time')) return clearInterval(meters); const s = (performance.now() - t0) / 1000 * speed; $('#m-time').textContent = Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); $('#m-rec').textContent = fmt.k(recs); $('#m-cost').textContent = '$' + cost.toFixed(2).replace('.', ','); }, 100);
    $('#skip').onclick = () => { stopped = true; finish(true); };

    const finish = (skipped) => {
      clearInterval(meters);
      S.ran = true; (S.extraScen || []).forEach(x => x.pending = false); save();
      if (!$('#pct')) return;
      PIPE.forEach((_, i) => setStep(i, 'done'));
      setPct(100, 'Xong · bắt đúng 7/7 tình huống');
      log('Xong: 6 gợi ý, 4 vấn đề đang chờ đủ dữ liệu.', 'k');
      $('#skip').outerHTML = '<button class="btn primary sm" id="open">Xem dashboard ' + I.right + '</button>';
      $('#open').onclick = () => go('#/app/overview');
      toast(skipped ? 'Đã bỏ qua phần mô phỏng, mở kết quả gần nhất' : 'Phân tích xong, mở dashboard…');
      if (!skipped) setTimeout(() => { if (location.hash === '#/crawl') go('#/app/overview'); }, 1600);
    };

    (async () => {
      log('Khởi động state machine lk-daily-pipeline', 'k');
      log(`Tham số: ${S.mods.length} mục · ${S.metrics.length} chỉ số · ${srcs.length} nguồn · ${S.range} ngày`, 'm');
      await sleep(500);
      // 1. collect
      setStep(0, 'run'); setPct(2, 'Đang thu thập từ ' + srcs.length + ' nguồn');
      const prog = Object.fromEntries(srcs.map(s => [s.id, 0]));
      const rates = Object.fromEntries(srcs.map(s => [s.id, 0.012 + Math.random() * 0.02]));
      srcs.forEach(s => { $('#st-' + s.id).textContent = 'Đang lấy'; log(`[${s.id}] ${s.method}`); });
      while (!stopped && Object.values(prog).some(v => v < 1)) {
        await sleep(60);
        srcs.forEach(s => {
          if (prog[s.id] >= 1) return;
          prog[s.id] = Math.min(1, prog[s.id] + rates[s.id] * (1 + Math.random()));
          const got = Math.round(s.records * prog[s.id]);
          const pb = $('#pb-' + s.id); if (!pb) return;
          pb.style.width = prog[s.id] * 100 + '%'; $('#rc-' + s.id).textContent = fmt.n(got) + ' ' + s.unit;
          if (prog[s.id] >= 1) { $('#st-' + s.id).textContent = 'Xong'; $('#sr-' + s.id).classList.add('done'); log(`[${s.id}] ${fmt.n(s.records)} ${s.unit} → s3://lk-raw/${s.id.toLowerCase()}/`, 'm'); }
          if (Math.random() < 0.02 && s.type === 'CK') log(`[${s.id}] trang ${Math.round(prog[s.id] * 40)} · ${s.host}${s.path}${Math.random().toString(36).slice(2, 8)}`);
        });
        recs = srcs.reduce((a, s) => a + s.records * prog[s.id], 0); cost = recs / 1e6 * 0.04;
        const avg = Object.values(prog).reduce((a, b) => a + b, 0) / srcs.length; setPct(2 + avg * 33);
        setStep(0, 'run', fmt.n(Math.round(recs)) + ' bản ghi');
      }
      if (stopped) return;
      setStep(0, 'done', fmt.n(Math.round(recs)) + ' bản ghi');
      // 2. clean
      setStep(1, 'run'); setPct(38, 'Đang lọc dữ liệu rác');
      const cl = [['Bỏ trùng theo mã băm nội dung', '1.204 bản ghi trùng'], ['Lọc bot & seeding', S.noise ? '300 bình luận rác · 1 tài khoản đăng 40 lần → giữ 1' : '12 tài khoản nghi bot'], ['Chuẩn hóa tiếng Việt không dấu, tên lóng', '“it duong” → “ít đường”, “ot” → “Ông Thọ”'], ['Ánh xạ về mã SKU & thương hiệu', '118/120 SKU khớp'], ['Xóa tên & số điện thoại', 'SĐT băm SHA-256']];
      for (const c of cl) { await sleep(420); log(`clean · ${c[0]}: ${c[1]}`); }
      if (S.noise) log('clean · Đánh dấu mùa vụ: 11/11 (tách khỏi mốc so sánh)', 'm');
      setStep(1, 'done', S.noise ? '−1.543 nhiễu' : '−1.216 nhiễu'); cost += 0.02;
      // 3. label
      setStep(2, 'run'); setPct(48, 'AI đang đọc và phân loại 18 kiểu hành vi');
      $('#lstream').innerHTML = '';
      const samples = ['r-n1-1', 'r-n1-2', 'r-n3-1', 'r-n2-2', 'r-n1-3', 'r-n9-1', 'r-n2-1'];
      for (let i = 0; i < samples.length && !stopped; i++) {
        const r = D.RECORDS[samples[i]];
        const html = `<div class="lrec"><span class="tag ${D.SOURCES.find(s => s.id === r.src).type === 'CK' ? 'ck' : 'nb'}">${r.src}</span><span class="q">${esc(r.text).replace(/\{(.+?)\}/g, '<mark>$1</mark>')}</span><span class="row" style="gap:4px;flex:none"><span class="tag dark">${r.label.b}</span>${r.label.aspect ? `<span class="tag">${r.label.aspect}</span>` : ''}</span></div>`;
        $('#lstream') && $('#lstream').insertAdjacentHTML('afterbegin', html);
        log(`bedrock · gắn nhãn lô ${i + 1}/7 · JSON hợp lệ`); cost += 0.06;
        setPct(48 + i * 3); await sleep(520);
      }
      log('label · Độ chính xác trên 200 câu gắn nhãn tay: 86%', 'k');
      setStep(2, 'done', '3.420 bình luận · đọc đúng 86%');
      // 4. metrics
      setStep(3, 'run'); setPct(70, 'Đang tính chỉ số');
      const ms = ['Khách đến – đi = −0,46', 'ESI hãng B = 1,41 (> 1,3)', 'Tỷ lệ tìm mà không thấy = 8,9% (mốc 6,3%)', 'Độ dồn dưới mốc phí giao = 2,14', 'Lift sữa đặc × sữa chua = 2,8'];
      for (const m of ms) { await sleep(330); log('athena · ' + m); }
      setStep(3, 'done', S.metrics.length + ' chỉ số');
      // 5. EVS
      setStep(4, 'run'); setPct(80, 'Đang tính ra tiền');
      await sleep(500); log('bgnbd · ước lượng r, α, a, b trên 5.000 khách'); await sleep(500); log('evs · 412 khách có Khả năng còn mua < 30%'); log('evs · 6 chủ đề đủ mẫu, 4 chủ đề vào danh sách theo dõi', 'm');
      setStep(4, 'done', 'Tổng 44,0 tr / tháng, chưa nhân độ tin');
      // 6. suggest
      setStep(5, 'run'); setPct(88, 'Đang viết gợi ý');
      for (let i = 1; i <= 6; i++) { await sleep(260); log(`bedrock · gợi ý ${i}/6 · số khớp bảng tính 100%`); cost += 0.03; }
      setStep(5, 'done', '6 gợi ý · không gợi ý nào sai số');
      // 7. answers
      setStep(6, 'run'); setPct(95, 'Đang kiểm tra với đáp án T1–T8');
      for (const sc of D.SCENARIOS) { await sleep(180); log(`check · ${sc.id} ${sc.noise ? 'không báo nhầm' : 'tìm ra'} ✓`); }
      setStep(6, 'done', '7/7 · báo nhầm 14%');
      finish(false);
    })();
  }

  // ---------------- Command palette ----------------
  function openCmdk() {
    if (!S.user || !S.ran) return;
    UI.closeLayer();
    const items = [
      ...[['overview', 'Tổng quan'], ['switch', '1. Khách chuyển hãng'], ['workaround', '2. Khách tự biến tấu'], ['demand', '3. Nhu cầu ẩn'], ['lost', '4. Khách đã rời bỏ'], ['suggestions', 'Gợi ý hành động'], ['sources', 'Nguồn dữ liệu'], ['answers', 'Kiểm tra độ chính xác'], ['history', 'Lịch sử chạy'], ['watch', 'Danh sách theo dõi']].map(x => ({ t: x[1], sub: 'Trang', run: () => go('#/app/' + x[0]) })),
      ...D.SUGGESTIONS.map(s => ({ t: s.title, sub: 'Gợi ý', run: () => go('#/app/suggestions/' + s.id) })),
      ...D.SOURCES.map(s => ({ t: s.id + ' · ' + s.name, sub: 'Nguồn', run: () => go('#/app/sources/' + s.id) })),
      ...D.MODULES.flatMap(m => m.behaviors.map(b => ({ t: b[0] + ' ' + b[1], sub: 'Hành vi', run: () => go('#/app/' + m.key) }))),
      { t: 'Chạy phân tích lại', sub: 'Lệnh', run: () => go('#/setup/1') },
      { t: 'Đăng xuất', sub: 'Lệnh', run: () => { S.user = null; save(); go('#/login'); } },
    ];
    const s = document.createElement('div'); s.className = 'scrim'; s.style.zIndex = 1900;
    const m = document.createElement('div'); m.className = 'cmdk';
    m.innerHTML = `<div class="input">${I.search}<input placeholder="Tìm trang, gợi ý, nguồn, hành vi…"></div><div class="cmdk-list pop" style="position:static;box-shadow:none;background:none;animation:none;max-height:340px"></div><div class="cmdk-foot"><span><span class="kbd">↑↓</span> chọn</span><span><span class="kbd">↵</span> mở</span><span><span class="kbd">esc</span> đóng</span></div>`;
    document.body.append(s, m);
    const close = () => { s.remove(); m.remove(); document.removeEventListener('keydown', key); };
    s.onclick = close;
    const inp = m.querySelector('input'), list = m.querySelector('.cmdk-list'); let hl = 0, cur = [];
    const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();
    const draw = () => {
      const q = norm(inp.value.trim()); cur = items.filter(i => !q || norm(i.t + ' ' + i.sub).includes(q)).slice(0, 40); hl = Math.min(hl, Math.max(0, cur.length - 1));
      list.innerHTML = cur.length ? cur.map((i, k) => `<div class="opt ${k === hl ? 'hl' : ''}" data-k="${k}"><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(i.t)}</span><span class="sub">${i.sub}</span></div>`).join('') : '<div class="xs muted" style="padding:14px">Không tìm thấy</div>';
      list.querySelectorAll('.opt').forEach(o => { o.onclick = () => { close(); cur[+o.dataset.k].run(); }; o.onmousemove = () => { if (hl !== +o.dataset.k) { hl = +o.dataset.k; draw(); } }; });
      const h = list.querySelector('.hl'); h && h.scrollIntoView({ block: 'nearest' });
    };
    const key = e => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowDown') { hl = Math.min(cur.length - 1, hl + 1); draw(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { hl = Math.max(0, hl - 1); draw(); e.preventDefault(); }
      if (e.key === 'Enter' && cur[hl]) { close(); cur[hl].run(); }
    };
    document.addEventListener('keydown', key);
    inp.oninput = () => { hl = 0; draw(); }; draw(); inp.focus();
  }
  window.openCmdk = openCmdk;
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmdk(); } });

  route();
})();
