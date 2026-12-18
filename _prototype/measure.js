/* ============================================================
   measure.js — «Инспектор размеров» в духе Figma (Ctrl-hover)
   ------------------------------------------------------------
   Подключение (одна строка в конец <body>):
     <script src="<путь>/_prototype/measure.js"></script>

   Управление:
     Ctrl           — навести: размеры блока, padding, margin, gap
     Ctrl + клик    — закрепить блок и открыть панель значений
     Shift          — подняться на родителя (пока Ctrl зажат)
     Esc            — снять закрепление / выключить
   ============================================================ */
(function () {
  'use strict';
  if (window.dsMeasure) return;

  /* ---------- стили оверлея ---------- */
  var CSS = [
    '#dsm-root{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;pointer-events:none}',
    '#dsm-root .dsm-sel{position:absolute;border:1px solid #0D99FF;box-shadow:inset 0 0 0 1px rgba(255,255,255,.55)}',
    '#dsm-root .dsm-pad{position:absolute;background:rgba(76,175,80,.20)}',
    '#dsm-root .dsm-mar{position:absolute;background:rgba(255,152,0,.22);outline:1px dashed rgba(230,81,0,.55)}',
    '#dsm-root .dsm-chip{position:absolute;transform:translate(-50%,-50%);background:#2E7D32;color:#fff;' +
      'font:500 9px/13px ui-monospace,Menlo,Consolas,monospace;padding:1px 3px;border-radius:3px;' +
      'white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,.3)}',
    '#dsm-root .dsm-chip--mar{background:#E65100}',
    '#dsm-root .dsm-chip--gap{background:#7C4DFF}',
    '#dsm-root .dsm-chip--size{background:#0D99FF;transform:translate(0,-50%);padding:2px 6px;border-radius:4px;font-size:11px}',
    '#dsm-root .dsm-line{position:absolute;border-left:1px dashed #7C4DFF}',
    '#dsm-root .dsm-line-h{position:absolute;border-top:1px dashed #7C4DFF}',
    '#dsm-root .dsm-toggle{position:fixed;right:12px;bottom:12px;width:28px;height:28px;border:0;' +
      'border-radius:8px;background:rgba(38,49,54,.72);color:#fff;display:flex;align-items:center;' +
      'justify-content:center;cursor:pointer;pointer-events:auto;opacity:.6;padding:0;' +
      'box-shadow:0 2px 6px rgba(0,0,0,.25);transition:opacity .15s,background .15s}',
    '#dsm-root .dsm-toggle:hover{opacity:1}',
    '#dsm-root .dsm-toggle.is-on{background:#0D99FF;opacity:1}',
    '#dsm-root .dsm-panel{position:fixed;right:16px;top:16px;width:288px;max-height:calc(100vh - 32px);' +
      'overflow:auto;background:#fff;border-radius:12px;pointer-events:auto;color:#212121;' +
      'box-shadow:0 12px 32px rgba(0,0,0,.22),0 0 0 1px rgba(0,0,0,.06);font:400 12px/16px Roboto,Arial,sans-serif}',
    '#dsm-root .dsm-panel__head{display:flex;align-items:center;gap:8px;padding:10px 12px;' +
      'border-bottom:1px solid #eee;background:#fafafa}',
    '#dsm-root .dsm-panel__title{flex:1 1 auto;font:500 12px/16px ui-monospace,Menlo,Consolas,monospace;' +
      'color:#0D99FF;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#dsm-root .dsm-panel__x{flex:0 0 auto;width:24px;height:24px;border:0;border-radius:6px;background:#fff;' +
      'color:#616161;font:400 16px/24px Roboto,Arial,sans-serif;cursor:pointer;padding:0}',
    '#dsm-root .dsm-panel__x:hover{background:#eee}',
    '#dsm-root .dsm-panel__body{padding:10px 12px 12px}',
    '#dsm-root .dsm-row{display:flex;justify-content:space-between;gap:12px;padding:3px 0}',
    '#dsm-root .dsm-row__k{color:#757575}',
    '#dsm-root .dsm-row__v{font:500 12px/16px ui-monospace,Menlo,Consolas,monospace;text-align:right}',
    '#dsm-root .dsm-sub{color:#9e9e9e;font:400 10px/14px Roboto,Arial,sans-serif;padding:0 0 4px}',
    '#dsm-root .dsm-sec{margin:8px 0 4px;padding-top:8px;border-top:1px solid #f0f0f0;color:#9e9e9e;' +
      'font:500 10px/14px Roboto,Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase}',
    '#dsm-root .dsm-token{font:400 11px/15px ui-monospace,Menlo,Consolas,monospace;color:#616161;' +
      'overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#dsm-root .dsm-token b{color:#2E7D32;font-weight:500}',
    '#dsm-root .dsm-btn{margin-top:10px;width:100%;height:32px;border:1px solid #e0e0e0;border-radius:8px;' +
      'background:#fff;color:#212121;font:500 12px/30px Roboto,Arial,sans-serif;cursor:pointer}',
    '#dsm-root .dsm-btn:hover{background:#f5f5f5}',
    '#dsm-root .dsm-btn--ghost{color:#757575;border-color:#eee;margin-top:6px}'
  ].join('\n');

  /* ---------- состояние ---------- */
  var LS_KEY = 'dsm-visible';
  var root = null, layer = null, panel = null, toggle = null;
  var active = false, sticky = false, pinned = null, cur = null, tokenMap = null;
  var visible = true; /* показывать ли инспектор (запоминается в браузере) */

  /* ---------- утилиты ---------- */
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function fmt(v) { return String(r1(v)); }

  function ensure() {
    if (root) return;
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    root = document.createElement('div');
    root.id = 'dsm-root';

    layer = document.createElement('div');
    layer.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;';
    root.appendChild(layer);

    panel = document.createElement('div');
    panel.className = 'dsm-panel';
    panel.hidden = true;
    root.appendChild(panel);

    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'dsm-toggle';
    toggle.title = 'Инспектор размеров: Ctrl — навести, Ctrl+клик — закрепить; клик — режим без клавиши; Ctrl+Alt+M — показать/скрыть';
    toggle.setAttribute('aria-label', 'Инспектор размеров');
    toggle.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round"><path d="M4 4h16v16H4z"/><path d="M4 12h16M12 4v16"/></svg>';
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleMode();
    });
    toggle.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    root.appendChild(toggle);

    document.body.appendChild(root);
  }

  function updateToggle() {
    if (toggle) toggle.classList.toggle('is-on', active && !pinned);
  }

  function pick(x, y) {
    var el = document.elementFromPoint(x, y);
    if (!el || el.nodeType !== 1) return null;
    if (root && root.contains(el)) return null;
    return el;
  }

  /* ---------- рисование ---------- */
  function addBox(cls, x, y, w, h) {
    if (!(w > 0) || !(h > 0)) return;
    var d = document.createElement('div');
    d.className = cls;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    d.style.width = w + 'px';
    d.style.height = h + 'px';
    layer.appendChild(d);
  }

  function addChip(cls, text, x, y) {
    var d = document.createElement('div');
    d.className = cls;
    d.textContent = text;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    layer.appendChild(d);
  }

  function addSizeChip(text, x, y) {
    var d = document.createElement('div');
    d.className = 'dsm-chip dsm-chip--size';
    d.textContent = text;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    layer.appendChild(d);
  }

  function addVLine(x, y1, y2) {
    var d = document.createElement('div');
    d.className = 'dsm-line';
    d.style.left = x + 'px';
    d.style.top = y1 + 'px';
    d.style.height = (y2 - y1) + 'px';
    layer.appendChild(d);
  }

  function addHLine(y, x1, x2) {
    var d = document.createElement('div');
    d.className = 'dsm-line-h';
    d.style.top = y + 'px';
    d.style.left = x1 + 'px';
    d.style.width = (x2 - x1) + 'px';
    layer.appendChild(d);
  }

  function draw(el) {
    if (!el || el === document.documentElement || !document.documentElement.contains(el)) return;
    ensure();
    layer.innerHTML = '';

    var cs = getComputedStyle(el);
    var r = el.getBoundingClientRect();
    if (!(r.width > 0) || !(r.height > 0)) return;

    var bt = num(cs.borderTopWidth), br = num(cs.borderRightWidth),
        bb = num(cs.borderBottomWidth), bl = num(cs.borderLeftWidth);
    var pt = num(cs.paddingTop), pr = num(cs.paddingRight),
        pb = num(cs.paddingBottom), pl = num(cs.paddingLeft);
    var mt = num(cs.marginTop), mr = num(cs.marginRight),
        mb = num(cs.marginBottom), ml = num(cs.marginLeft);

    var padX = r.left + bl, padY = r.top + bt;
    var padW = Math.max(0, r.width - bl - br);
    var padH = Math.max(0, r.height - bt - bb);

    /* сам блок */
    addBox('dsm-sel', r.left, r.top, r.width, r.height);

    /* внешние отступы (margin) */
    if (mt > 0) addBox('dsm-mar', r.left - ml, r.top - mt, r.width + ml + mr, mt);
    if (mb > 0) addBox('dsm-mar', r.left - ml, r.bottom, r.width + ml + mr, mb);
    if (ml > 0) addBox('dsm-mar', r.left - ml, r.top, ml, r.height);
    if (mr > 0) addBox('dsm-mar', r.right, r.top, mr, r.height);
    if (mt > 0) addChip('dsm-chip dsm-chip--mar', fmt(mt), r.left + r.width / 2, r.top - mt / 2);
    if (mb > 0) addChip('dsm-chip dsm-chip--mar', fmt(mb), r.left + r.width / 2, r.bottom + mb / 2);
    if (ml > 0) addChip('dsm-chip dsm-chip--mar', fmt(ml), r.left - ml / 2, r.top + r.height / 2);
    if (mr > 0) addChip('dsm-chip dsm-chip--mar', fmt(mr), r.right + mr / 2, r.top + r.height / 2);

    /* внутренние отступы (padding) */
    if (pt > 0) addBox('dsm-pad', padX, padY, padW, pt);
    if (pb > 0) addBox('dsm-pad', padX, padY + padH - pb, padW, pb);
    if (pl > 0) addBox('dsm-pad', padX, padY + pt, pl, Math.max(0, padH - pt - pb));
    if (pr > 0) addBox('dsm-pad', padX + padW - pr, padY + pt, pr, Math.max(0, padH - pt - pb));
    if (pt > 0) addChip('dsm-chip', fmt(pt), padX + padW / 2, padY + pt / 2);
    if (pb > 0) addChip('dsm-chip', fmt(pb), padX + padW / 2, padY + padH - pb / 2);
    if (pl > 0 && r.width >= 48) addChip('dsm-chip', fmt(pl), padX + pl / 2, padY + padH / 2);
    if (pr > 0 && r.width >= 48) addChip('dsm-chip', fmt(pr), padX + padW - pr / 2, padY + padH / 2);

    /* размер блока */
    var sx = Math.max(4, Math.min(r.left, window.innerWidth - 140));
    var sy = r.top - 12;
    if (sy < 18) sy = r.top > 0 ? Math.min(r.top + 14, window.innerHeight - 8) : 18;
    addSizeChip(Math.round(r.width) + ' × ' + Math.round(r.height), sx, sy);

    /* внутренние расстояния между соседними детьми — не только CSS gap,
       но и любые поля/space-between: у каждого промежутка своё число */
    innerGaps(el, true);
  }

  /* собирает (и по желанию рисует) расстояния между соседними элементами внутри блока */
  function innerGaps(el, paint) {
    var items = [];
    for (var i = 0; i < el.children.length; i++) {
      var k = el.children[i];
      if (!k.getClientRects().length) continue;
      items.push({ el: k, r: k.getBoundingClientRect() });
    }
    var out = [];
    if (items.length < 2) return out;

    var pairs = 0;
    for (var j = 1; j < items.length && pairs < 40; j++) {
      var a = items[j - 1].r, b = items[j].r;
      var gx = b.left - a.right;
      var gy = b.top - a.bottom;
      var y1 = Math.max(a.top, b.top), y2 = Math.min(a.bottom, b.bottom);
      var x1 = Math.max(a.left, b.left), x2 = Math.min(a.right, b.right);

      if (gx > 0.5 && y2 - y1 > 6) {
        out.push({ axis: '↔', from: elLabel(items[j - 1].el), to: elLabel(items[j].el), value: r1(gx) });
        if (paint) {
          var cx = a.right + gx / 2;
          addVLine(cx, y1, y2);
          addChip('dsm-chip dsm-chip--gap', fmt(gx), cx, (y1 + y2) / 2);
        }
        pairs++;
        continue;
      }
      if (gy > 0.5 && x2 - x1 > 6) {
        out.push({ axis: '↕', from: elLabel(items[j - 1].el), to: elLabel(items[j].el), value: r1(gy) });
        if (paint) {
          var cy = a.bottom + gy / 2;
          addHLine(cy, x1, x2);
          addChip('dsm-chip dsm-chip--gap', fmt(gy), (x1 + x2) / 2, cy);
        }
        pairs++;
      }
    }
    return out;
  }

  function elLabel(el) {
    var s = el.tagName.toLowerCase();
    var cls = (el.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean)[0];
    if (cls) s += '.' + cls;
    return s;
  }

  function summarize(vals) {
    if (!vals.length) return '—';
    var map = {}, order = [];
    vals.forEach(function (v) {
      if (!(v in map)) { map[v] = 0; order.push(v); }
      map[v]++;
    });
    return order.map(function (v) { return map[v] > 1 ? fmt(v) + ' ×' + map[v] : fmt(v); }).join(' · ');
  }

  /* ---------- токены ---------- */
  function buildTokens() {
    var cs = getComputedStyle(document.documentElement);
    var map = {};
    for (var i = 0; i < cs.length; i++) {
      var p = cs[i];
      if (p.charAt(0) !== '-') continue;
      var m = /^(-?\d+(?:\.\d+)?)px$/.exec(cs.getPropertyValue(p).trim());
      if (!m) continue;
      var key = r1(parseFloat(m[1]));
      (map[key] || (map[key] = [])).push(p);
    }
    tokenMap = map;
  }

  function tokensFor(v) {
    if (!tokenMap) buildTokens();
    var list = (tokenMap[r1(v)] || []).slice();
    var rank = function (n) {
      if (n.indexOf('--ds-space-') === 0) return 0;
      if (n.indexOf('--ds-size-') === 0) return 1;
      if (n.indexOf('--ds-') === 0) return 2;
      return 3;
    };
    list.sort(function (a, b) {
      var ad = rank(a), bd = rank(b);
      if (ad !== bd) return ad - bd;
      return a.length - b.length;
    });
    return list.slice(0, 2);
  }

  /* ---------- панель ---------- */
  function selectorText(el) {
    var s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    var cls = (el.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
    if (cls.length) s += '.' + cls.join('.');
    return s;
  }

  function cssSnippet(el, cs) {
    var four = function (a) { return a.map(function (v) { return fmt(v) + 'px'; }).join(' '); };
    var p = [num(cs.paddingTop), num(cs.paddingRight), num(cs.paddingBottom), num(cs.paddingLeft)];
    var m = [num(cs.marginTop), num(cs.marginRight), num(cs.marginBottom), num(cs.marginLeft)];
    var out = [];
    if (p.some(Boolean)) out.push('padding: ' + four(p) + ';');
    if (m.some(Boolean)) out.push('margin: ' + four(m) + ';');
    if (/flex|grid/.test(cs.display)) {
      var gr = num(cs.rowGap), gc = num(cs.columnGap);
      if (gr || gc) out.push('gap: ' + (r1(gr) === r1(gc) ? fmt(gr) + 'px' : fmt(gr) + 'px ' + fmt(gc) + 'px') + ';');
    }
    if (cs.borderRadius && cs.borderRadius !== '0px') out.push('border-radius: ' + cs.borderRadius + ';');
    if (num(cs.borderTopWidth)) out.push('border: ' + cs.borderTopWidth + ' ' + cs.borderTopStyle + ' ' + cs.borderTopColor + ';');
    out.push('font: ' + cs.fontWeight + ' ' + cs.fontSize + '/' + cs.lineHeight + ' ' + cs.fontFamily + ';');
    return out.join('\n');
  }

  function copyText(text, btn) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
    if (btn) {
      var t = btn.textContent;
      btn.textContent = 'Скопировано';
      setTimeout(function () { btn.textContent = t; }, 1200);
    }
  }

  function buildPanel(el) {
    var cs = getComputedStyle(el);
    var r = el.getBoundingClientRect();
    var bt = num(cs.borderTopWidth), br = num(cs.borderRightWidth),
        bb = num(cs.borderBottomWidth), bl = num(cs.borderLeftWidth);
    var pt = num(cs.paddingTop), pr = num(cs.paddingRight),
        pb = num(cs.paddingBottom), pl = num(cs.paddingLeft);
    var mt = num(cs.marginTop), mr = num(cs.marginRight),
        mb = num(cs.marginBottom), ml = num(cs.marginLeft);
    var gRow = num(cs.rowGap), gCol = num(cs.columnGap);
    var flexGrid = /flex|grid/.test(cs.display);
    var fs = num(cs.fontSize), lh = num(cs.lineHeight);

    panel.innerHTML = '';

    var head = document.createElement('div');
    head.className = 'dsm-panel__head';
    var title = document.createElement('div');
    title.className = 'dsm-panel__title';
    title.textContent = selectorText(el);
    title.title = selectorText(el);
    head.appendChild(title);
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'dsm-panel__x';
    x.textContent = '×';
    x.title = 'Закрыть (Esc)';
    x.addEventListener('click', unpin);
    head.appendChild(x);
    panel.appendChild(head);

    var body = document.createElement('div');
    body.className = 'dsm-panel__body';
    panel.appendChild(body);

    function row(k, v) {
      var d = document.createElement('div');
      d.className = 'dsm-row';
      var a = document.createElement('span'); a.className = 'dsm-row__k'; a.textContent = k;
      var b = document.createElement('span'); b.className = 'dsm-row__v'; b.textContent = v;
      d.appendChild(a); d.appendChild(b);
      body.appendChild(d);
    }
    function sub(t) {
      var d = document.createElement('div');
      d.className = 'dsm-sub';
      d.textContent = t;
      body.appendChild(d);
    }
    function sec(t) {
      var d = document.createElement('div');
      d.className = 'dsm-sec';
      d.textContent = t;
      body.appendChild(d);
    }

    row('Size', Math.round(r.width) + ' × ' + Math.round(r.height));
    sub('content: ' + Math.round(Math.max(0, r.width - bl - br - pl - pr)) + ' × ' +
        Math.round(Math.max(0, r.height - bt - bb - pt - pb)));

    row('Padding', [pt, pr, pb, pl].map(fmt).join(' · '));
    sub('top ' + fmt(pt) + ' · right ' + fmt(pr) + ' · bottom ' + fmt(pb) + ' · left ' + fmt(pl));

    row('Margin', [mt, mr, mb, ml].map(fmt).join(' · '));
    sub('top ' + fmt(mt) + ' · right ' + fmt(mr) + ' · bottom ' + fmt(mb) + ' · left ' + fmt(ml));

    row('Gap', (flexGrid && (gRow || gCol))
      ? (r1(gRow) === r1(gCol) ? fmt(gRow) : fmt(gRow) + ' / ' + fmt(gCol))
      : '—');
    row('Border', (bt || br || bb || bl) ? [bt, br, bb, bl].map(fmt).join(' · ') : '—');
    row('Radius', cs.borderRadius && cs.borderRadius !== '0px' ? cs.borderRadius : '—');
    row('Font', fmt(fs) + ' / ' + (lh ? fmt(lh) : '—') + ' · ' + cs.fontWeight);

    var gaps = innerGaps(el, false);
    if (gaps.length) {
      sec('Gap между блоками');
      var sum = document.createElement('div');
      sum.className = 'dsm-token';
      sum.textContent = summarize(gaps.map(function (g) { return g.value; }));
      sum.title = sum.textContent;
      body.appendChild(sum);
      gaps.slice(0, 10).forEach(function (g) {
        var d = document.createElement('div');
        d.className = 'dsm-token';
        d.textContent = g.axis + ' ' + g.from + ' → ' + g.to + ': ' + fmt(g.value);
        d.title = d.textContent;
        body.appendChild(d);
      });
      if (gaps.length > 10) {
        var more = document.createElement('div');
        more.className = 'dsm-token';
        more.textContent = '… и ещё ' + (gaps.length - 10);
        body.appendChild(more);
      }
    }

    var vals = [pt, pr, pb, pl, mt, mr, mb, ml];
    if (flexGrid) { vals.push(gRow, gCol); }
    vals.push(fs, lh);
    (cs.borderRadius.match(/-?\d+(?:\.\d+)?px/g) || []).forEach(function (v) { vals.push(num(v)); });

    var lines = [], seen = {};
    vals.forEach(function (v) {
      var k = r1(v);
      if (!k || seen[k]) return;
      seen[k] = 1;
      var names = tokensFor(v);
      if (names.length) lines.push({ v: k, names: names });
    });
    if (lines.length) {
      sec('Tokens');
      lines.slice(0, 8).forEach(function (it) {
        var d = document.createElement('div');
        d.className = 'dsm-token';
        d.title = fmt(it.v) + ' px → ' + it.names.join(', ');
        var v = document.createElement('span');
        v.textContent = fmt(it.v) + ' px → ';
        var b = document.createElement('b');
        b.textContent = it.names.join(', ');
        d.appendChild(v);
        d.appendChild(b);
        body.appendChild(d);
      });
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dsm-btn';
    btn.textContent = 'Копировать CSS';
    btn.addEventListener('click', function () { copyText(cssSnippet(el, cs), btn); });
    body.appendChild(btn);

    var hideBtn = document.createElement('button');
    hideBtn.type = 'button';
    hideBtn.className = 'dsm-btn dsm-btn--ghost';
    hideBtn.textContent = 'Скрыть инспектор (Ctrl+Alt+M)';
    hideBtn.title = 'Выключить инспектор на всех страницах в этом браузере';
    hideBtn.addEventListener('click', function () { setVisible(false); });
    body.appendChild(hideBtn);
  }

  /* ---------- режимы ---------- */
  function saveVisible() {
    try { localStorage.setItem(LS_KEY, visible ? '1' : '0'); } catch (e) { /* file:// и т. п. */ }
  }

  function setVisible(v) {
    visible = !!v;
    saveVisible();
    if (visible) {
      if (document.body) ensure();
      if (root) root.style.display = '';
      updateToggle();
    } else {
      unpin();
      stop();
      if (root) root.style.display = 'none';
    }
  }

  function start(keepAfterRelease) {
    if (pinned || !visible) return;
    ensure();
    active = true;
    sticky = !!keepAfterRelease;
    updateToggle();
    document.documentElement.style.cursor = 'crosshair';
  }

  function stop() {
    active = false;
    sticky = false;
    if (!pinned) {
      cur = null;
      if (layer) layer.innerHTML = '';
    }
    document.documentElement.style.cursor = '';
    updateToggle();
  }

  function toggleMode() {
    if (pinned) { unpin(); return; }
    if (active) stop();
    else start(true);
  }

  function pin(el) {
    ensure();
    pinned = el;
    cur = el;
    draw(el);
    buildPanel(el);
    panel.hidden = false;
    active = false;
    sticky = false;
    updateToggle();
    document.documentElement.style.cursor = '';
  }

  function unpin() {
    pinned = null;
    cur = null;
    if (panel) { panel.hidden = true; panel.innerHTML = ''; }
    if (layer) layer.innerHTML = '';
    document.documentElement.style.cursor = '';
    active = false;
    sticky = false;
    updateToggle();
  }

  /* ---------- события ---------- */
  document.addEventListener('keydown', function (e) {
    /* Ctrl+Alt+M — показать/скрыть инспектор навсегда для этого браузера */
    if (e.ctrlKey && e.altKey && (e.code === 'KeyM' || e.key === 'm' || e.key === 'M')) {
      e.preventDefault();
      e.stopPropagation();
      setVisible(!visible);
      return;
    }
    if (e.key === 'Escape') {
      if (pinned || active) {
        e.preventDefault();
        unpin();
      }
      return;
    }
    if (e.key === 'Control') {
      if (visible && !active && !e.altKey && !e.metaKey && !pinned) start(false);
      return;
    }
    /* любая другая клавиша при зажатом Ctrl — это шорткат (Ctrl+C и т. п.), не инспектор */
    if (active && !pinned && !sticky && e.key !== 'Shift') stop();
  }, true);

  document.addEventListener('keyup', function (e) {
    if (e.key === 'Control' && !pinned && !sticky) stop();
  }, true);

  document.addEventListener('mousemove', function (e) {
    if (!active || pinned) return;
    var el = pick(e.clientX, e.clientY);
    if (el && e.shiftKey) el = el.parentElement;
    if (!el || el === document.documentElement) return;
    if (el !== cur) {
      cur = el;
      draw(el);
    }
  }, true);

  document.addEventListener('mousedown', function (e) {
    /* панель с размерами: клик вне её и вне кнопки-переключателя — закрыть */
    if (pinned) {
      var inPanel = panel && panel.contains(e.target);
      var inToggle = toggle && (e.target === toggle || toggle.contains(e.target));
      if (!inPanel && !inToggle) unpin();
      return;
    }
    if (active) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  document.addEventListener('click', function (e) {
    if (!active || pinned) return;
    var el = pick(e.clientX, e.clientY);
    if (!el) return;
    if (e.shiftKey) el = el.parentElement || el;
    e.preventDefault();
    e.stopPropagation();
    pin(el);
  }, true);

  window.addEventListener('scroll', function () {
    if (cur && (pinned || active)) draw(cur);
  }, true);

  window.addEventListener('resize', function () {
    if (cur && (pinned || active)) draw(cur);
  });

  /* small API для проверки из консоли/Playwright */
  window.dsMeasure = { start: start, stop: stop, toggle: toggleMode, pin: pin, unpin: unpin, draw: draw, pick: pick, setVisible: setVisible };

  /* показывать ли инспектор: личная настройка в localStorage; ?measure=1|0 — разово переопределить */
  try { visible = localStorage.getItem(LS_KEY) !== '0'; } catch (e) {}
  try {
    var mUrl = /[?&#]measure=([01])/.exec(location.search + location.hash);
    if (mUrl) { visible = mUrl[1] === '1'; saveVisible(); }
  } catch (e) {}
  if (visible) {
    if (document.body) ensure();
    else document.addEventListener('DOMContentLoaded', ensure);
  }
})();
