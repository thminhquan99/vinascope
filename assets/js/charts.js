/* =========================================================
   Charts — SVG viết tay, đen trắng, có tooltip khi hover.
   Mỗi chart được vẽ lại theo bề rộng khung khi resize.
   ========================================================= */
(function () {
  const { fmt, esc, showTip, hideTip } = UI;
  const C = { ink: '#1d1d1f', ink2: '#48484a', mid: '#8e8e93', soft: '#c7c7cc', faint: '#e5e5ea', grid: '#efeff2', axis: '#86868b', bg: '#fff', bad: '#c9341f' };
  const registry = new Map();
  let rid = 0;

  function mount(id, draw) {
    const el = document.getElementById(id); if (!el) return;
    registry.set(id, draw);
    render(id);
  }
  function render(id) {
    const el = document.getElementById(id); const draw = registry.get(id);
    if (!el || !draw) { registry.delete(id); return; }
    const w = Math.max(160, el.clientWidth);
    el.innerHTML = '';
    const res = draw(w);
    el.innerHTML = res.svg;
    if (res.hover) bindHover(el, res.hover);
    if (res.after) res.after(el);
  }
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => registry.forEach((_, id) => render(id)), 120); });
  function clear() { registry.clear(); }

  function bindHover(el, h) {
    const svg = el.querySelector('svg');
    svg.addEventListener('mousemove', e => {
      const r = svg.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const out = h(x, y, svg);
      if (out) { svg.__chartHover = true; showTip(out, e.clientX, e.clientY); } else { hideTip(); }
    });
    svg.addEventListener('mouseleave', () => { hideTip(); const g = svg.querySelector('.hov'); if (g) g.innerHTML = ''; });
  }

  // nice ticks
  function ticks(min, max, n = 4) {
    if (min === max) { max = min + 1; }
    const span = max - min, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const err = step0 / mag; const step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag;
    const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step; const out = [];
    for (let v = lo; v <= hi + step / 2; v += step) out.push(+v.toFixed(10));
    return out;
  }
  const T = (x, y, s, a = 'start', cls = '', fill = C.axis, size = 10.5, weight = 400) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${size}" fill="${fill}" font-weight="${weight}" class="${cls}">${esc(s)}</text>`;

  /* ---------------- Line / area ---------------- */
  function line(o) {
    return w => {
      const H = o.height || 200, padL = o.padL || 38, padR = o.padR || (o.endLabels ? 70 : 12), padT = 14, padB = 22;
      const iw = w - padL - padR, ih = H - padT - padB;
      const all = o.series.flatMap(s => s.values).concat(o.ref ? [o.ref.v] : []);
      let mn = o.min != null ? o.min : Math.min(...all), mx = o.max != null ? o.max : Math.max(...all);
      const tk = ticks(mn, mx, 4); mn = Math.min(mn, tk[0]); mx = Math.max(mx, tk[tk.length - 1]);
      const n = o.labels.length;
      const X = i => padL + (n === 1 ? iw / 2 : i * iw / (n - 1));
      const Y = v => padT + ih - (v - mn) / (mx - mn) * ih;
      let s = `<svg width="${w}" height="${H}">`;
      tk.forEach(t => { s += `<line x1="${padL}" x2="${w - padR}" y1="${Y(t)}" y2="${Y(t)}" stroke="${t === 0 ? C.soft : C.grid}"/>` + T(padL - 6, Y(t) + 3.5, (o.yFmt || (v => fmt.n(v, Math.abs(v) < 10 && v % 1 ? 2 : 0)))(t), 'end'); });
      // x labels
      const every = Math.ceil(n / Math.max(2, Math.floor(iw / 60)));
      o.labels.forEach((l, i) => { if ((i % every === 0 && (n - 1 - i) >= every * 0.6) || i === n - 1) s += T(X(i), H - 6, l, i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'); });
      // markers (events)
      (o.markers || []).forEach(m => {
        s += `<line x1="${X(m.i)}" x2="${X(m.i)}" y1="${padT - 4}" y2="${padT + ih}" stroke="${C.mid}" stroke-dasharray="2 3"/>`;
        s += `<rect x="${X(m.i) + 3}" y="${padT - 10}" width="${m.label.length * 5.6 + 10}" height="15" rx="4" fill="#f5f5f7"/>` + T(X(m.i) + 8, padT + 1, m.label, 'start', '', C.ink2, 10);
      });
      if (o.ref) {
        s += `<line x1="${padL}" x2="${w - padR}" y1="${Y(o.ref.v)}" y2="${Y(o.ref.v)}" stroke="${C.ink}" stroke-dasharray="4 3" stroke-width="1"/>`;
        s += T(w - padR - 2, Y(o.ref.v) - 5, o.ref.label, 'end', '', C.ink2, 10);
      }
      o.series.forEach((se, k) => {
        const pts = se.values.map((v, i) => [X(i), Y(v)]);
        const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('');
        if (se.area) s += `<path d="${d}L${X(n - 1)},${padT + ih}L${X(0)},${padT + ih}Z" fill="url(#g${k}${rid})"/><defs><linearGradient id="g${k}${rid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ink}" stop-opacity=".10"/><stop offset="1" stop-color="${C.ink}" stop-opacity="0"/></linearGradient></defs>`;
        s += `<path d="${d}" fill="none" stroke="${se.color || (k ? C.mid : C.ink)}" stroke-width="${se.width || 1.75}" ${se.dash ? 'stroke-dasharray="4 3"' : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
        if (o.endLabels) { const p = pts[pts.length - 1]; s += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${se.color || (k ? C.mid : C.ink)}"/>` + T(p[0] + 7, p[1] + 3.5, se.name, 'start', '', C.ink2, 10.5, 500); }
      });
      rid++;
      s += `<g class="hov"></g><rect x="${padL}" y="0" width="${iw}" height="${H}" fill="transparent"/></svg>`;
      return {
        svg: s, hover: (x, y, svg) => {
          const i = Math.max(0, Math.min(n - 1, Math.round((x - padL) / iw * (n - 1))));
          const g = svg.querySelector('.hov');
          g.innerHTML = `<line x1="${X(i)}" x2="${X(i)}" y1="${padT}" y2="${padT + ih}" stroke="${C.soft}"/>` + o.series.map((se, k) => `<circle cx="${X(i)}" cy="${Y(se.values[i])}" r="4" fill="${se.color || (k ? C.mid : C.ink)}" stroke="#fff" stroke-width="2"/>`).join('');
          return `<b>${esc(o.labels[i])}</b>` + o.series.map(se => `<div class="t-row"><span class="t-mute">${esc(se.name)}</span><span>${(o.tipFmt || o.yFmt || (v => fmt.n(v, 2)))(se.values[i])}</span></div>`).join('') + (o.markers || []).filter(m => m.i === i).map(m => `<div class="t-mute">Sự kiện: ${esc(m.label)}</div>`).join('');
        }
      };
    };
  }

  /* ---------------- Vertical bars / histogram ---------------- */
  function bars(o) {
    return w => {
      const H = o.height || 180, padL = o.padL || 36, padR = 10, padT = 16, padB = o.padB || 22;
      const iw = w - padL - padR, ih = H - padT - padB, n = o.values.length;
      const mx = Math.max(...o.values, o.ref ? o.ref.v : 0) * 1.08; const tk = ticks(0, mx, 4); const top = tk[tk.length - 1];
      const bw = iw / n, gap = o.gap != null ? o.gap : Math.min(10, bw * 0.28);
      const Y = v => padT + ih - v / top * ih;
      let s = `<svg width="${w}" height="${H}">`;
      tk.forEach(t => { s += `<line x1="${padL}" x2="${w - padR}" y1="${Y(t)}" y2="${Y(t)}" stroke="${t === 0 ? C.soft : C.grid}"/>` + T(padL - 6, Y(t) + 3.5, (o.yFmt || fmt.k)(t), 'end'); });
      (o.bands || []).forEach(b => { s += `<rect x="${padL + b.from * bw}" y="${padT}" width="${(b.to - b.from) * bw}" height="${ih}" fill="#f5f5f7"/>` + T(padL + b.from * bw + 4, padT + 10, b.label, 'start', '', C.ink2, 10); });
      o.values.forEach((v, i) => {
        const x = padL + i * bw + gap / 2, h = Math.max(1, Y(0) - Y(v)), bwid = Math.max(1, bw - gap);
        const hi = o.highlight ? o.highlight(i) : true;
        const r = Math.min(4, bwid / 2);
        s += `<path d="M${x},${Y(0)}V${Y(0) - h + r}q0,-${r} ${r},-${r}h${bwid - 2 * r}q${r},0 ${r},${r}V${Y(0)}Z" fill="${hi ? C.ink : C.soft}"/>`;
        if (o.valueLabels && hi) s += T(x + bwid / 2, Y(v) - 5, (o.vFmt || fmt.n)(v), 'middle', '', C.ink2, 10, 500);
      });
      const every = Math.ceil(n / Math.max(2, Math.floor(iw / (o.labelW || 46))));
      o.labels.forEach((l, i) => { if (i % every === 0) s += T(padL + i * bw + bw / 2, H - 6, l, 'middle'); });
      if (o.ref) { s += `<line x1="${padL}" x2="${w - padR}" y1="${Y(o.ref.v)}" y2="${Y(o.ref.v)}" stroke="${C.ink}" stroke-dasharray="4 3"/>` + T(w - padR, Y(o.ref.v) - 5, o.ref.label, 'end', '', C.ink2, 10); }
      if (o.vline != null) { const x = padL + o.vline * bw; s += `<line x1="${x}" x2="${x}" y1="${padT - 6}" y2="${padT + ih}" stroke="${C.ink}" stroke-width="1.25"/>` + T(x + 4, padT - 2, o.vlineLabel || '', 'start', '', C.ink, 10.5, 600); }
      s += `<g class="hov"></g></svg>`;
      return {
        svg: s, hover: (x, y, svg) => {
          const i = Math.floor((x - padL) / bw); if (i < 0 || i >= n) return null;
          const g = svg.querySelector('.hov'); g.innerHTML = `<rect x="${padL + i * bw}" y="${padT}" width="${bw}" height="${ih}" fill="${C.ink}" fill-opacity=".04"/>`;
          return o.tip ? o.tip(i) : `<b>${esc(o.labels[i])}</b><div>${fmt.n(o.values[i])}</div>`;
        }
      };
    };
  }

  /* ---------------- Horizontal bars (+ CI whiskers) ---------------- */
  function hbars(o) {
    return w => {
      const rows = o.rows, rh = o.rowH || 30, valW = o.valW || 64; const need = Math.max(...rows.map(r => r.label.length)) * 6.6 + 14; const labW = Math.min(w * 0.5, Math.max(o.labelW || 0, need));
      const H = rows.length * rh + (o.axis ? 18 : 4); const iw = w - labW - valW - 8;
      const mx = o.max || Math.max(...rows.map(r => r.hi != null ? r.hi : r.v), o.ref ? o.ref.v : 0) * 1.05;
      const X = v => labW + v / mx * iw;
      let s = `<svg width="${w}" height="${H}">`;
      if (o.ref) { s += `<line x1="${X(o.ref.v)}" x2="${X(o.ref.v)}" y1="0" y2="${rows.length * rh}" stroke="${C.ink}" stroke-dasharray="3 3"/>`; }
      rows.forEach((r, i) => {
        const y = i * rh, bh = Math.min(12, rh * 0.42), cy = y + rh / 2;
        const hi = r.hl == null ? true : r.hl;
        s += `<rect x="0" y="${y}" width="${w}" height="${rh}" fill="transparent" data-tip="${esc(r.tip || '<b>' + esc(r.label) + '</b><div>' + (o.fmt || fmt.n)(r.v) + '</div>')}"/>`;
        s += T(0, cy + 4, r.label, 'start', '', C.ink, 12, hi ? 500 : 400);
        s += `<rect x="${labW}" y="${cy - bh / 2}" width="${iw}" height="${bh}" rx="${bh / 2}" fill="#f5f5f7" pointer-events="none"/>`;
        s += `<rect x="${labW}" y="${cy - bh / 2}" width="${Math.max(bh, X(r.v) - labW)}" height="${bh}" rx="${Math.min(4, bh / 2)}" fill="${hi ? C.ink : C.soft}" pointer-events="none"/>`;
        if (r.lo != null) { s += `<line x1="${X(r.lo)}" x2="${X(r.hi)}" y1="${cy}" y2="${cy}" stroke="${hi ? '#fff' : C.ink}" stroke-width="1.25" pointer-events="none"/><line x1="${X(r.lo)}" x2="${X(r.lo)}" y1="${cy - 4}" y2="${cy + 4}" stroke="${C.mid}" stroke-width="1.25" pointer-events="none"/><line x1="${X(r.hi)}" x2="${X(r.hi)}" y1="${cy - 4}" y2="${cy + 4}" stroke="${C.mid}" stroke-width="1.25" pointer-events="none"/>`; }
        s += T(w, cy + 4, (o.fmt || fmt.n)(r.v), 'end', '', C.ink, 12, 600);
      });
      if (o.ref) s += T(X(o.ref.v) + 4, rows.length * rh + 13, o.ref.label, 'start', '', C.ink2, 10);
      s += `</svg>`;
      return { svg: s };
    };
  }

  /* ---------------- Diverging (in vs out) ---------------- */
  function diverging(o) {
    return w => {
      const rh = 30, labW = 70, H = o.rows.length * rh + 22, mid = labW + (w - labW) / 2, half = (w - labW) / 2 - 34;
      const mx = Math.max(...o.rows.flatMap(r => [r.a, r.b]));
      let s = `<svg width="${w}" height="${H}">`;
      s += T(mid - 6, 10, '← ' + o.aLabel, 'end', '', C.mid, 10.5) + T(mid + 6, 10, o.bLabel + ' →', 'start', '', C.mid, 10.5);
      o.rows.forEach((r, i) => {
        const y = 18 + i * rh, cy = y + rh / 2, bh = 12;
        const wa = r.a / mx * half, wb = r.b / mx * half;
        s += `<rect x="0" y="${y}" width="${w}" height="${rh}" fill="transparent" data-tip="<b>${esc(r.label)}</b><div class='t-row'><span class='t-mute'>${esc(o.aLabel)}</span><span>${r.a} người</span></div><div class='t-row'><span class='t-mute'>${esc(o.bLabel)}</span><span>${r.b} người</span></div><div class='t-row'><span class='t-mute'>Ròng</span><span>${r.b - r.a > 0 ? '+' : ''}${r.b - r.a}</span></div>"/>`;
        s += T(0, cy + 4, r.label, 'start', '', C.ink, 12, 500);
        s += `<rect x="${mid - wa - 1}" y="${cy - bh / 2}" width="${wa}" height="${bh}" rx="3" fill="${C.ink}" pointer-events="none"/>`;
        s += `<rect x="${mid + 1}" y="${cy - bh / 2}" width="${wb}" height="${bh}" rx="3" fill="${C.soft}" pointer-events="none"/>`;
        s += T(mid - wa - 6, cy + 4, r.a, 'end', '', C.ink, 11, 600) + T(mid + wb + 6, cy + 4, r.b, 'start', '', C.ink2, 11);
      });
      s += `<line x1="${mid}" x2="${mid}" y1="16" y2="${H}" stroke="${C.soft}"/></svg>`;
      return { svg: s };
    };
  }

  /* ---------------- Donut ---------------- */
  function donut(o) {
    return w => {
      const size = Math.min(o.size || 150, w * 0.5), r = size / 2, ri = r * 0.66, cx = r, cy = r;
      const tot = o.parts.reduce((a, p) => a + p.v, 0); let a0 = -Math.PI / 2;
      const shades = [C.ink, C.mid, C.soft, C.faint];
      let s = `<svg width="${w}" height="${size}">`;
      o.parts.forEach((p, i) => {
        const a1 = a0 + p.v / tot * Math.PI * 2 - 0.02;
        const lg = a1 - a0 > Math.PI ? 1 : 0;
        const P = (rad, a) => [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
        const [x0, y0] = P(r, a0), [x1, y1] = P(r, a1), [x2, y2] = P(ri, a1), [x3, y3] = P(ri, a0);
        s += `<path d="M${x0},${y0}A${r},${r} 0 ${lg} 1 ${x1},${y1}L${x2},${y2}A${ri},${ri} 0 ${lg} 0 ${x3},${y3}Z" fill="${shades[i]}" data-tip="<b>${esc(p.label)}</b><div>${p.v} người · ${fmt.pct(p.v / tot)}</div>"/>`;
        a0 = a1 + 0.02;
      });
      s += T(cx, cy - 1, fmt.n(tot), 'middle', '', C.ink, 18, 600) + T(cx, cy + 14, o.center || 'tổng', 'middle', '', C.mid, 10.5);
      const lx = size + 20;
      o.parts.forEach((p, i) => {
        const y = cy - (o.parts.length * 22) / 2 + i * 22 + 12;
        s += `<rect x="${lx}" y="${y - 8}" width="9" height="9" rx="2" fill="${shades[i]}" ${i === 3 ? 'stroke="#c7c7cc"' : ''}/>` + T(lx + 15, y, p.label, 'start', '', C.ink, 12) + T(w, y, fmt.pct(p.v / tot, 0), 'end', '', C.ink, 12, 600);
      });
      return { svg: s + '</svg>' };
    };
  }

  /* ---------------- Funnel ---------------- */
  function funnel(o) {
    return w => {
      const rh = 34, H = o.steps.length * rh, labW = 110, valW = 120, iw = w - labW - valW; const mx = o.steps[0].n;
      let worst = 1, wi = -1; o.steps.forEach((st, i) => { if (i) { const k = st.n / o.steps[i - 1].n; if (k < worst) { worst = k; wi = i; } } });
      let s = `<svg width="${w}" height="${H}">`;
      o.steps.forEach((st, i) => {
        const y = i * rh, bw = st.n / mx * iw, x = labW + (iw - bw) / 2, drop = i ? 1 - st.n / o.steps[i - 1].n : 0;
        s += `<rect x="0" y="${y}" width="${w}" height="${rh}" fill="transparent" data-tip="<b>${esc(st.s)}</b><div>${fmt.n(st.n)} giỏ · ${fmt.pct(st.n / mx)} so với đầu phễu</div>${i ? '<div>Rơi ' + fmt.pct(drop) + ' so với bước trước</div>' : ''}"/>`;
        s += T(0, y + rh / 2 + 4, st.s, 'start', '', C.ink, 12, 500);
        s += `<rect x="${x}" y="${y + 5}" width="${bw}" height="${rh - 10}" rx="5" fill="${i === wi ? C.ink : i < wi ? C.ink2 : C.soft}" pointer-events="none"/>`;
        s += T(w - valW + 10, y + rh / 2 + 4, fmt.n(st.n), 'start', '', C.ink, 12, 600);
        if (i) s += T(w, y + rh / 2 + 4, '−' + fmt.pct(drop, 0), 'end', '', i === wi ? C.bad : C.mid, 11.5, i === wi ? 600 : 400);
      });
      return { svg: s + '</svg>' };
    };
  }

  /* ---------------- Heatmap ---------------- */
  function heatmap(o) {
    return w => {
      const labW = o.labelW || 90, n = o.cols.length, cw = (w - labW) / n, ch = o.cellH || 30, H = o.rows.length * ch + 22;
      const vals = o.values.flat().filter(v => v != null); const mn = o.min != null ? o.min : Math.min(...vals), mx = o.max != null ? o.max : Math.max(...vals);
      const shade = v => { const t = Math.max(0, Math.min(1, (v - mn) / (mx - mn))); const L = Math.round(247 - t * 218); return `rgb(${L},${L},${Math.min(255, L + 2)})`; };
      let s = `<svg width="${w}" height="${H}">`;
      o.cols.forEach((c, j) => { s += T(labW + j * cw + cw / 2, 12, c, 'middle', '', C.mid, 10.5); });
      o.rows.forEach((r, i) => {
        s += T(0, 22 + i * ch + ch / 2 + 4, r, 'start', '', C.ink, 11.5, 500);
        o.cols.forEach((c, j) => {
          const v = o.values[i][j]; const x = labW + j * cw + 1.5, y = 20 + i * ch + 1.5;
          if (v == null) { s += `<rect x="${x}" y="${y}" width="${cw - 3}" height="${ch - 3}" rx="5" fill="#fafafc"/>`; return; }
          const t = (v - mn) / (mx - mn);
          s += `<rect x="${x}" y="${y}" width="${cw - 3}" height="${ch - 3}" rx="5" fill="${shade(v)}" data-tip="<b>${esc(r)} × ${esc(c)}</b><div>${(o.tipFmt || o.fmt || (v => v))(v)}</div>"/>`;
          if (o.showVals !== false) s += `<text x="${x + (cw - 3) / 2}" y="${y + (ch - 3) / 2 + 4}" text-anchor="middle" font-size="11" font-weight="500" fill="${t > 0.55 ? '#fff' : C.ink2}" pointer-events="none">${esc((o.fmt || (v => v))(v))}</text>`;
        });
      });
      return { svg: s + '</svg>' };
    };
  }

  /* ---------------- Scatter ---------------- */
  function scatter(o) {
    return w => {
      const H = o.height || 220, padL = 44, padR = 12, padT = 10, padB = 28, iw = w - padL - padR, ih = H - padT - padB;
      const xs = o.points.map(p => p.x), ys = o.points.map(p => p.y);
      const xmn = o.xmin != null ? o.xmin : Math.min(...xs), xmx = o.xmax != null ? o.xmax : Math.max(...xs);
      const ytk = ticks(0, Math.max(...ys), 4), ymx = ytk[ytk.length - 1];
      const X = v => padL + (v - xmn) / (xmx - xmn) * iw, Y = v => padT + ih - v / ymx * ih;
      let s = `<svg width="${w}" height="${H}">`;
      ytk.forEach(t => { s += `<line x1="${padL}" x2="${w - padR}" y1="${Y(t)}" y2="${Y(t)}" stroke="${t === 0 ? C.soft : C.grid}"/>` + T(padL - 6, Y(t) + 3.5, (o.yFmt || fmt.k)(t), 'end'); });
      ticks(xmn, xmx, 5).forEach(t => { if (t >= xmn && t <= xmx) s += T(X(t), H - 12, (o.xFmt || fmt.n)(t), 'middle'); });
      s += T(padL + iw / 2, H, o.xLabel || '', 'middle', '', C.mid, 10);
      if (o.vline != null) { s += `<rect x="${padL}" y="${padT}" width="${X(o.vline) - padL}" height="${ih}" fill="#f5f5f7"/><line x1="${X(o.vline)}" x2="${X(o.vline)}" y1="${padT}" y2="${padT + ih}" stroke="${C.ink}" stroke-dasharray="3 3"/>` + T(X(o.vline) - 6, padT + 12, o.vlineLabel, 'end', '', C.ink2, 10.5, 500); }
      o.points.forEach(p => { const hi = o.hl ? o.hl(p) : true; s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${hi ? 4 : 3.2}" fill="${hi ? C.ink : C.soft}" fill-opacity="${hi ? .85 : .9}" stroke="#fff" stroke-width="1.2" data-tip="${esc(o.tip(p))}"/>`; });
      return { svg: s + '</svg>' };
    };
  }

  /* ---------------- Sparkline (inline string) ---------------- */
  function spark(values, w = 80, h = 22, opts = {}) {
    const mn = Math.min(...values), mx = Math.max(...values), n = values.length;
    const X = i => i * (w - 4) / (n - 1) + 2, Y = v => h - 3 - (v - mn) / ((mx - mn) || 1) * (h - 6);
    const d = values.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join('');
    return `<svg width="${w}" height="${h}" style="display:block">${opts.area ? `<path d="${d}L${X(n - 1)},${h}L${X(0)},${h}Z" fill="#1d1d1f" fill-opacity=".07"/>` : ''}<path d="${d}" fill="none" stroke="${opts.color || '#1d1d1f'}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(n - 1)}" cy="${Y(values[n - 1])}" r="2.2" fill="${opts.color || '#1d1d1f'}"/></svg>`;
  }

  /* ---------------- Ring ---------------- */
  function ring(v, size = 64, stroke = 6, label) {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" style="transform:rotate(-90deg)"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="#e8e8ed" stroke-width="${stroke}" fill="none"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="#1d1d1f" stroke-width="${stroke}" fill="none" stroke-linecap="round" stroke-dasharray="${c * v} ${c}"/></svg><span class="rv" style="font-size:${size / 4.2}px">${label != null ? label : Math.round(v * 100) + '%'}</span></div>`;
  }

  /* ---------------- Sankey-lite: Vinamilk → hãng ---------------- */
  function flow(o) {
    return w => {
      const H = o.height || 200, top = 22, lx = 0, lw = 8, rx = w - 118, tot = o.rows.reduce((a, r) => a + r.v, 0), gap = 6, minH = 22;
      const ih = H - top - 4;
      // chiều cao nút phải: tỷ lệ nhưng tối thiểu minH
      const raw = o.rows.map(r => r.v / tot * (ih - gap * (o.rows.length - 1)));
      const short = raw.reduce((a, h) => a + Math.max(0, minH - h), 0), big = raw.filter(h => h > minH).reduce((a, h) => a + h, 0);
      const hs = raw.map(h => h < minH ? minH : h - short * h / big);
      let s = `<svg width="${w}" height="${H}">`;
      s += T(0, 11, o.from, 'start', '', C.ink, 12, 600) + T(o.from.length * 7 + 8, 11, tot + ' người chuyển đi', 'start', '', C.mid, 10.5);
      s += `<rect x="${lx}" y="${top}" width="${lw}" height="${ih}" rx="3" fill="${C.ink}"/>`;
      let ly = top, ry = top;
      o.rows.forEach((r, i) => {
        const hL = r.v / tot * ih, hR = hs[i];
        const x0 = lx + lw, x1 = rx, cx = (x0 + x1) / 2;
        const fill = i === 0 ? C.ink : C.soft;
        s += `<path d="M${x0},${ly}C${cx},${ly} ${cx},${ry} ${x1},${ry}L${x1},${ry + hR}C${cx},${ry + hR} ${cx},${ly + hL} ${x0},${ly + hL}Z" fill="${fill}" fill-opacity="${i === 0 ? .85 : .6}" data-tip="<b>${esc(o.from)} → ${esc(r.label)}</b><div>${r.v} người · ${fmt.pct(r.v / tot)}</div>${r.sub ? '<div class=t-mute>' + esc(r.sub) + '</div>' : ''}"/>`;
        s += `<rect x="${x1}" y="${ry}" width="4" height="${hR}" rx="2" fill="${C.ink}"/>`;
        s += T(x1 + 12, ry + hR / 2 + 4, r.label, 'start', '', C.ink, 12, 600) + T(w, ry + hR / 2 + 4, r.v + ' · ' + fmt.pct(r.v / tot, 0), 'end', '', C.mid, 11);
        ly += hL; ry += hR + gap;
      });
      return { svg: s + '</svg>' };
    };
  }

  window.CH = { mount, render, clear, line, bars, hbars, diverging, donut, funnel, heatmap, scatter, spark, ring, flow, C };
})();
