/* =========================================================
   UI kit: icons, format, tooltip, toast, dropdown, modal,
   drawer, segmented, checkbox, toggle, slider, cmd palette.
   Không dùng control gốc của trình duyệt.
   ========================================================= */
(function () {
  const I = {
    logo: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="6.5"/><path d="M10 3.5v13M3.5 10h13" stroke-opacity=".55"/><circle cx="10" cy="10" r="2.2" fill="currentColor" stroke="none"/></svg>',
    check: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.2l2.3 2.3L9.5 3.6"/></svg>',
    chev: '<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 3.8L5 6.3l2.5-2.5"/></svg>',
    right: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8 6 12.5"/></svg>',
    left: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5L5.5 8l4.5 4.5"/></svg>',
    search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/></svg>',
    user: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="5.5" r="2.8"/><path d="M2.8 14c.6-2.8 2.7-4.3 5.2-4.3s4.6 1.5 5.2 4.3" stroke-linecap="round"/></svg>',
    lock: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="7" width="10" height="7" rx="2"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2"/></svg>',
    eye: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/></svg>',
    grid: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="2" width="5" height="5" rx="1.3"/><rect x="9" y="2" width="5" height="5" rx="1.3"/><rect x="2" y="9" width="5" height="5" rx="1.3"/><rect x="9" y="9" width="5" height="5" rx="1.3"/></svg>',
    swap: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h9.5M10 2.5L12.5 5 10 7.5M13 11H3.5M6 8.5L3.5 11 6 13.5"/></svg>',
    wand: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 13l7-7M9 3.5V2M12.5 7H14M11.5 4.5l1-1M5 3l.5 1.5M2 6l1.5.5"/></svg>',
    ghost: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="5.5" stroke-dasharray="2 2"/><circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none"/></svg>',
    exit: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2.5H3.5a1 1 0 00-1 1v9a1 1 0 001 1H6M10 5l3 3-3 3M13 8H6"/></svg>',
    spark: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.5l1.3 3.9 3.9 1.3-3.9 1.3L8 11.9 6.7 8 2.8 6.7l3.9-1.3L8 1.5zM12.5 10.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6z"/></svg>',
    db: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><ellipse cx="8" cy="3.8" rx="5" ry="1.8"/><path d="M3 3.8v8.4c0 1 2.2 1.8 5 1.8s5-.8 5-1.8V3.8M3 8c0 1 2.2 1.8 5 1.8S13 9 13 8"/></svg>',
    target: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="3.2"/><circle cx="8" cy="8" r=".8" fill="currentColor"/></svg>',
    clock: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.3 1.5"/></svg>',
    play: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M5 3.2v9.6c0 .5.5.8 1 .5l7.3-4.8c.4-.3.4-.8 0-1L6 2.7c-.5-.3-1 0-1 .5z"/></svg>',
    ext: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h4v4M13.5 2.5L7.5 8.5M11.5 9.5v3a1 1 0 01-1 1h-7a1 1 0 01-1-1v-7a1 1 0 011-1h3"/></svg>',
    x: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    info: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M8 7.3V11M8 5v.2"/></svg>',
    warn: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.2L14.3 13H1.7L8 2.2zM8 6.5v3M8 11.3v.2"/></svg>',
    ok: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M5.5 8.2l1.8 1.8 3.3-3.6"/></svg>',
    no: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M6 6l4 4M10 6l-4 4"/></svg>',
    thumb: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M5 7l2.5-4.5c.9 0 1.5.7 1.4 1.6L8.6 6.5h3.6c.8 0 1.4.7 1.2 1.5l-1 4.5c-.1.6-.7 1-1.2 1H5V7zM2.5 7H5v6.5H2.5z"/></svg>',
    thumbd: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" style="transform:rotate(180deg)"><path d="M5 7l2.5-4.5c.9 0 1.5.7 1.4 1.6L8.6 6.5h3.6c.8 0 1.4.7 1.2 1.5l-1 4.5c-.1.6-.7 1-1.2 1H5V7zM2.5 7H5v6.5H2.5z"/></svg>',
    copy: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="5" width="8.5" height="8.5" rx="1.8"/><path d="M11 5V3.8c0-.7-.6-1.3-1.3-1.3H3.8c-.7 0-1.3.6-1.3 1.3v5.9c0 .7.6 1.3 1.3 1.3H5"/></svg>',
    down: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v8M4.5 7.5L8 11l3.5-3.5M3 13.5h10"/></svg>',
    refresh: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 8a5.5 5.5 0 11-1.6-3.9M13.5 2.5v3h-3"/></svg>',
    plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M8 3v10M3 8h10"/></svg>',
    flask: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M6 2h4M6.5 2v4.2L2.8 12.5c-.5.8.1 1.5.9 1.5h8.6c.8 0 1.4-.7.9-1.5L9.5 6.2V2M4.5 10h7"/></svg>',
    hist: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8a5.5 5.5 0 101.6-3.9M2.5 2.5v3h3M8 5v3l2 1.3"/></svg>',
    bell: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M4 11.5V7a4 4 0 018 0v4.5l1 1H3l1-1zM6.5 14h3"/></svg>',
    gear: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v1.6M8 12.6v1.6M14.2 8h-1.6M3.4 8H1.8M12.4 3.6l-1.1 1.1M4.7 11.3l-1.1 1.1M12.4 12.4l-1.1-1.1M4.7 4.7L3.6 3.6" stroke-linecap="round"/></svg>',
    print: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M4.5 6V2.5h7V6M4.5 11.5h-2v-5h11v5h-2M4.5 9.5h7v4h-7z"/></svg>',
    list: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.1M2.5 8h.1M2.5 12h.1"/></svg>',
    phone: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M3 2.5h2.5l1.2 3-1.5 1a7 7 0 004.3 4.3l1-1.5 3 1.2V13a1 1 0 01-1 1A11 11 0 012 3.5a1 1 0 011-1z"/></svg>',
  };

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = {
    n: (v, d = 0) => v == null ? '—' : Number(v).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d }),
    pct: (v, d = 1) => v == null ? '—' : (v * 100).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%',
    vnd: v => Number(v).toLocaleString('vi-VN') + ' đ',
    tr: (v, d = 2) => Number(v).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d }) + ' tr',
    k: v => v >= 1e6 ? (v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tr' : v >= 1e3 ? (v / 1e3).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + 'k' : String(v),
    sign: (v, d = 2) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d }),
  };
  function wilson(k, n, z = 1.96) {
    if (!n) return [0, 0];
    const p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), m = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
    return [(c - m) / d, (c + m) / d];
  }

  // ---------- tooltip (thay cho title gốc) ----------
  const tip = document.createElement('div'); tip.id = 'tip'; document.body.appendChild(tip);
  let tipOwner = null;
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.classList.add('on');
    const r = tip.getBoundingClientRect();
    let left = x + 12, top = y + 14;
    if (left + r.width > innerWidth - 8) left = x - r.width - 12;
    if (top + r.height > innerHeight - 8) top = y - r.height - 10;
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
  }
  function hideTip() { tip.classList.remove('on'); tipOwner = null; }
  document.addEventListener('mousemove', e => {
    const t = e.target.closest && e.target.closest('[data-tip]');
    if (t) { tipOwner = t; showTip(t.getAttribute('data-tip'), e.clientX, e.clientY); }
    else if (tipOwner && !tipOwner.__chartHover) hideTip();
  });
  document.addEventListener('scroll', hideTip, true);

  // ---------- toast ----------
  const toasts = document.createElement('div'); toasts.id = 'toasts'; document.body.appendChild(toasts);
  function toast(msg, opts = {}) {
    const t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = (opts.icon !== false ? I.ok : '') + '<span>' + msg + '</span>' + (opts.action ? '<button>' + opts.action + '</button>' : '');
    if (opts.action) t.querySelector('button').onclick = () => { opts.onAction && opts.onAction(); t.remove(); };
    toasts.appendChild(t);
    setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = 0; setTimeout(() => t.remove(), 300); }, opts.ms || 2600);
  }

  // ---------- popover (dropdown list) ----------
  let openPop = null;
  function closePop() { if (openPop) { openPop.el.remove(); openPop.anchor.classList.remove('open'); openPop = null; } }
  document.addEventListener('mousedown', e => { if (openPop && !openPop.el.contains(e.target) && !openPop.anchor.contains(e.target)) closePop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closePop(); } });
  function popover(anchor, html, onMount, align = 'left') {
    if (openPop && openPop.anchor === anchor) { closePop(); return; }
    closePop();
    const el = document.createElement('div'); el.className = 'pop'; el.innerHTML = html; document.body.appendChild(el);
    const r = anchor.getBoundingClientRect();
    el.style.minWidth = Math.max(180, r.width) + 'px';
    const pr = el.getBoundingClientRect();
    let left = align === 'right' ? r.right - pr.width : r.left;
    left = Math.max(8, Math.min(left, innerWidth - pr.width - 8));
    let top = r.bottom + 5; if (top + pr.height > innerHeight - 8) top = r.top - pr.height - 5;
    el.style.left = left + 'px'; el.style.top = top + 'px';
    anchor.classList.add('open'); openPop = { el, anchor };
    onMount && onMount(el);
    return el;
  }

  /** Custom select. opts: {label, options:[{v,t,sub}], value, multi, onChange} */
  function dropdown(opts) {
    const id = 'dd' + Math.random().toString(36).slice(2, 8);
    const label = () => {
      if (opts.multi) {
        const sel = opts.options.filter(o => opts.value.includes(o.v));
        return sel.length === opts.options.length ? 'Tất cả' : sel.length === 1 ? sel[0].t : sel.length + ' mục';
      }
      const o = opts.options.find(o => o.v === opts.value); return o ? o.t : '—';
    };
    const html = `<div class="dd" id="${id}"><button class="dd-btn">${opts.label ? '<span class="lbl">' + opts.label + '</span>' : ''}<span class="cur">${esc(label())}</span>${I.chev.replace('<svg', '<svg class="chev"')}</button></div>`;
    setTimeout(() => {
      const root = document.getElementById(id); if (!root) return;
      const btn = root.querySelector('.dd-btn');
      btn.onclick = () => {
        const list = opts.options.map((o, i) => o.sep ? '<div class="sep"></div>' : o.hdr ? `<div class="hdr">${o.hdr}</div>` :
          `<div class="opt ${(opts.multi ? opts.value.includes(o.v) : opts.value === o.v) ? 'sel' : ''}" data-i="${i}">${I.check.replace('<svg', '<svg class="tick"')}<span>${esc(o.t)}</span>${o.sub ? '<span class="sub">' + esc(o.sub) + '</span>' : ''}</div>`).join('');
        popover(btn, list, el => {
          el.querySelectorAll('.opt').forEach(oe => oe.onclick = () => {
            const o = opts.options[+oe.dataset.i];
            if (opts.multi) {
              const has = opts.value.includes(o.v);
              opts.value = has ? opts.value.filter(x => x !== o.v) : opts.value.concat(o.v);
              if (!opts.value.length) opts.value = [o.v];
              oe.classList.toggle('sel', opts.value.includes(o.v));
            } else { opts.value = o.v; closePop(); }
            root.querySelector('.cur').textContent = label();
            opts.onChange && opts.onChange(opts.value);
          });
        });
      };
    });
    return html;
  }

  /** Segmented control */
  function seg(options, value, onChange) {
    const id = 'sg' + Math.random().toString(36).slice(2, 8);
    const html = `<div class="seg" id="${id}"><span class="thumb"></span>${options.map(o => `<button data-v="${esc(o.v)}" class="${o.v === value ? 'on' : ''}">${esc(o.t)}</button>`).join('')}</div>`;
    setTimeout(() => {
      const root = document.getElementById(id); if (!root) return;
      const thumb = root.querySelector('.thumb');
      const place = () => { const b = root.querySelector('button.on'); if (b) { thumb.style.left = b.offsetLeft + 'px'; thumb.style.width = b.offsetWidth + 'px'; } };
      place();
      root.querySelectorAll('button').forEach(b => b.onclick = () => {
        root.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); place();
        onChange && onChange(b.dataset.v);
      });
    });
    return html;
  }

  /** Checkbox */
  function check(on, text, attrs = '') {
    return `<span class="check ${on === 'part' ? 'part' : on ? 'on' : ''}" ${attrs}><span class="box">${I.check}</span>${text != null ? '<span class="txt">' + text + '</span>' : ''}</span>`;
  }
  function toggle(on, attrs = '') { return `<span class="toggle ${on ? 'on' : ''}" ${attrs}></span>`; }

  /** Stepper */
  function stepper(value, min, max, step, onChange, suffix = '') {
    const id = 'st' + Math.random().toString(36).slice(2, 8);
    setTimeout(() => {
      const r = document.getElementById(id); if (!r) return;
      const v = r.querySelector('.v');
      r.querySelectorAll('button').forEach(b => b.onclick = () => {
        value = Math.max(min, Math.min(max, +(value + (+b.dataset.d) * step).toFixed(2)));
        v.textContent = String(value).replace('.', ',') + suffix; onChange && onChange(value);
      });
    });
    return `<span class="stepper" id="${id}"><button data-d="-1">−</button><span class="v">${String(value).replace('.', ',')}${suffix}</span><button data-d="1">+</button></span>`;
  }

  /** Slider */
  function slider(value, min, max, step, onChange, width = 160) {
    const id = 'sl' + Math.random().toString(36).slice(2, 8);
    setTimeout(() => {
      const r = document.getElementById(id); if (!r) return;
      const set = v => { const p = (v - min) / (max - min) * 100; r.querySelector('.fillbar').style.width = p + '%'; r.querySelector('.knob').style.left = p + '%'; };
      set(value);
      const move = e => {
        const rect = r.getBoundingClientRect();
        let p = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        let v = Math.round((min + p * (max - min)) / step) * step; v = +v.toFixed(4);
        if (v !== value) { value = v; set(v); onChange && onChange(v); }
      };
      r.addEventListener('pointerdown', e => { r.setPointerCapture(e.pointerId); move(e); r.onpointermove = move; });
      r.addEventListener('pointerup', () => { r.onpointermove = null; });
    });
    return `<div class="slider" id="${id}" style="width:${width}px"><div class="track"></div><div class="fillbar"></div><div class="knob"></div></div>`;
  }

  // ---------- modal / drawer ----------
  function modal({ title, body, foot, width, onMount }) {
    closeLayer();
    const s = document.createElement('div'); s.className = 'scrim'; s.onclick = closeLayer;
    const m = document.createElement('div'); m.className = 'modal'; if (width) m.style.width = width;
    m.innerHTML = `<div class="modal-h"><h2>${title}</h2><span class="spacer"></span><button class="btn ghost sm icon" data-close>${I.x}</button></div><div class="modal-b">${body}</div>${foot ? '<div class="modal-f">' + foot + '</div>' : ''}`;
    document.body.append(s, m);
    m.querySelectorAll('[data-close]').forEach(b => b.onclick = closeLayer);
    layer = [s, m]; onMount && onMount(m); return m;
  }
  function drawer({ title, body, onMount, actions = '' }) {
    closeLayer();
    const s = document.createElement('div'); s.className = 'scrim'; s.onclick = closeLayer;
    const d = document.createElement('div'); d.className = 'drawer';
    d.innerHTML = `<div class="drawer-h"><h2>${title}</h2><span class="spacer"></span>${actions}<button class="btn ghost sm icon" data-close>${I.x}</button></div><div class="drawer-b">${body}</div>`;
    document.body.append(s, d);
    d.querySelectorAll('[data-close]').forEach(b => b.onclick = closeLayer);
    layer = [s, d]; onMount && onMount(d); return d;
  }
  let layer = null;
  function closeLayer() { if (layer) { layer.forEach(e => e.remove()); layer = null; } }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLayer(); });

  window.UI = { I, $, $$, esc, fmt, wilson, toast, popover, closePop, dropdown, seg, check, toggle, stepper, slider, modal, drawer, closeLayer, showTip, hideTip, tip };
})();
