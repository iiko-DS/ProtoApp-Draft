// Рецепт проверок прототипа PB-8407 «Печать этикеток» (KDS/Labels/kds-labels.html)
// Запуск: node tools/proto-verify.mjs --file ProtoApp-Draft/KDS/Labels/kds-labels.html \
//   --states ... --widths 1440 --recipe <этот файл> --json ... --shots ...
const LBL_STATES = [
  'lbl-catalog', 'lbl-filter', 'lbl-search', 'lbl-search-empty',
  'lbl-variants', 'lbl-qty-base', 'lbl-pack-tirage', 'lbl-invalid',
  'lbl-sending', 'lbl-ok', 'lbl-fail', 'lbl-barcode', 'lbl-neworder'
];
const ALL_STATES = ['base', 'base-head', 'base-off', ...LBL_STATES, 'story'];

const PRE = `
const q = (s) => document.querySelector(s);
const qa = (s) => Array.from(document.querySelectorAll(s));
const T = (s) => { const e = q(s); if (!e) return null; const c = e.cloneNode(true); c.querySelectorAll('.material-icons').forEach(x => x.remove()); return c.textContent.replace(/\\s+/g, ' ').trim(); };
const has = (s) => !!q(s);
const rows = () => qa('.lbl-row__name').map(e => e.textContent.replace(/\\s+/g, ' ').trim());
const ptext = () => { const p = q('.lbl-pop'); if (!p) return ''; const c = p.cloneNode(true); c.querySelectorAll('.material-icons').forEach(x => x.remove()); return c.textContent.replace(/\\s+/g, ' ').trim(); };
const out = [];
`;

const checks = [];

/* ── L2: окно, размеры, зоны, палитра ── */
checks.push({
  id: 'lbl-pop-box', severity: 'error', onlyStates: LBL_STATES,
  title: 'Окно печати 1248×768, inset 16, фон #121212, подложка не затемняет',
  expr: `(() => { ${PRE}
  const view = q('.kds-view'), pop = q('.lbl-pop');
  if (!pop) return ['нет .lbl-pop'];
  const vr = view.getBoundingClientRect(), pr = pop.getBoundingClientRect();
  const w = Math.round(pr.width), h = Math.round(pr.height);
  const l = Math.round(pr.left - vr.left), t = Math.round(pr.top - vr.top);
  if (w !== 1248) out.push('ширина окна ' + w + ' ≠ 1248');
  if (h !== 768) out.push('высота окна ' + h + ' ≠ 768');
  if (l !== 16) out.push('left ' + l + ' ≠ 16');
  if (t !== 16) out.push('top ' + t + ' ≠ 16');
  const bd = q('.lbl-backdrop');
  if (!bd) out.push('нет .lbl-backdrop');
  else { const bg = getComputedStyle(bd).backgroundColor; if (bg !== 'rgba(0, 0, 0, 0)') out.push('подложка затемняет: ' + bg); }
  const pbg = getComputedStyle(pop).backgroundColor;
  if (pbg !== 'rgb(18, 18, 18)') out.push('фон окна ' + pbg + ' ≠ rgb(18, 18, 18)');
  if (getComputedStyle(bd || pop).zIndex !== '20' && bd) out.push('z-index подложки ' + getComputedStyle(bd).zIndex + ' ≠ 20');
  return out;
})()`
});

checks.push({
  id: 'lbl-sizes', severity: 'error', onlyStates: LBL_STATES,
  title: 'Размеры: сегменты 48, поиск 48, чипы 32, группы 48, строки/варианты 52, поля 52, быстрые 48, клавиши панели 60, «Закрыть» панели 56, кнопки 48, счётчик 32, крестик 32',
  expr: `(() => { ${PRE}
  const exp = [['.lbl-seg', 48], ['.lbl-search', 48], ['.lbl-chip', 32], ['.lbl-grp__head', 48], ['.lbl-row', 52],
    ['.lbl-var', 52], ['.lbl-pop .ds-input__frame', 48], ['.lbl-qk', 48], ['.lbl-pad__k', 60], ['.lbl-pad__cancel', 56],
    ['.lbl-print', 48], ['.lbl-btn:not(.lbl-pad__cancel)', 48]];
  exp.forEach(([sel, want]) => qa('.lbl-pop ' + sel).forEach(el => {
    if (!el.getClientRects().length) return;
    const h = Math.round(el.getBoundingClientRect().height);
    if (h !== want) out.push(sel + ' высота ' + h + ' ≠ ' + want);
  }));
  qa('.lbl-pop .lbl-banner').forEach(el => { const h = Math.round(el.getBoundingClientRect().height); if (h < 40) out.push('.lbl-banner высота ' + h + ' < 40');
    const bc = getComputedStyle(el); if (bc.borderTopWidth !== '0px' || bc.borderRightWidth !== '0px' || bc.borderBottomWidth !== '0px' || bc.borderLeftWidth !== '0px') out.push('.lbl-banner с обводкой: ' + bc.borderTopWidth + ' ' + bc.borderTopColor);
    if (bc.backgroundColor === 'rgba(0, 0, 0, 0)') out.push('.lbl-banner без фона'); });
  qa('.lbl-pop .lbl-iconbtn, .lbl-pop .lbl-search__x').forEach(el => {
    if (!el.getClientRects().length) return;
    const r = el.getBoundingClientRect();
    if (Math.round(r.width) !== 32 || Math.round(r.height) !== 32) out.push(el.className + ' ' + Math.round(r.width) + '×' + Math.round(r.height) + ' ≠ 32×32');
  });
  const back = q('.lbl-pop .lbl-back');
  if (back) {
    const br = back.getBoundingClientRect();
    if (Math.round(br.width) !== 48 || Math.round(br.height) !== 48) out.push('.lbl-back ' + Math.round(br.width) + '×' + Math.round(br.height) + ' ≠ 48×48');
    if (!back.querySelector('.material-icons')) out.push('у .lbl-back нет иконки');
  }
  const cat = q('.lbl-pop .lbl-catalog');
  if (cat) { const cw = Math.round(cat.getBoundingClientRect().width); if (cw < 1200) out.push('каталог не на всю ширину: ' + cw + ' < 1200'); }
  const det = q('.lbl-pop .lbl-detail');
  if (det) { const dw = Math.round(det.getBoundingClientRect().width); if (dw < 1200) out.push('карточка не на всю ширину: ' + dw + ' < 1200'); }
  return out;
})()`
});

checks.push({
  id: 'lbl-hit-area', severity: 'error', onlyStates: LBL_STATES,
  title: 'Тач-зона интерактивных элементов окна ≥44×44 (включая ::after)',
  expr: `(() => { ${PRE}
  const tags = ['pick', 'grp', 'var', 'mode', 'type', 'print', 'close', 'clear', 'back', 'barcode-ok', 'barcode-cancel',
    'pad', 'padk', 'padqk', 'padclose'];
  qa('.lbl-pop [data-lbl]').forEach(el => {
    if (!el.getClientRects().length) return;
    const tag = el.getAttribute('data-lbl');
    if (tags.indexOf(tag) < 0) return;
    const r = el.getBoundingClientRect();
    let w = r.width, h = r.height;
    const af = getComputedStyle(el, '::after');
    if (af && af.content && af.content !== 'none') {
      const t = parseFloat(af.top) || 0, b = parseFloat(af.bottom) || 0, le = parseFloat(af.left) || 0, ri = parseFloat(af.right) || 0;
      h = Math.max(h, h - t - b); w = Math.max(w, w - le - ri);
    }
    if (w < 44 || h < 44) out.push(tag + ' «' + el.textContent.replace(/\\s+/g, ' ').trim().slice(0, 24) + '» зона ' + Math.round(w) + '×' + Math.round(h) + ' < 44');
  });
  return out;
})()`
});

checks.push({
  id: 'lbl-detail-fit', severity: 'error',
  onlyStates: ['lbl-variants', 'lbl-qty-base', 'lbl-pack-tirage', 'lbl-invalid', 'lbl-sending', 'lbl-barcode', 'lbl-fail'],
  title: 'Карточка позиции без прокрутки в рабочих состояниях; «Печать» видна целиком',
  expr: `(() => { ${PRE}
  const p = q('.lbl-detail');
  if (!p) return ['нет .lbl-detail'];
  if (p.scrollHeight > p.clientHeight + 1) out.push('карточка переполнена: ' + p.scrollHeight + ' > ' + p.clientHeight);
  const b = q('.lbl-print');
  if (b) {
    const pr = p.getBoundingClientRect(), br = b.getBoundingClientRect();
    if (br.bottom > pr.bottom + 1) out.push('кнопка «Печать» ниже карточки на ' + Math.round(br.bottom - pr.bottom) + ' px');
    if (br.top < pr.top - 1) out.push('кнопка «Печать» выше карточки');
  }
  return out;
})()`
});

checks.push({
  id: 'lbl-pad-box', severity: 'error', onlyStates: ['lbl-qty-base', 'lbl-invalid'],
  title: 'Цифровая панель ввода — 1:1 со стоп-листом v3: 560 по центру окна, #3a3a3a r12, поле 48, клавиши 60, «Закрыть» 56',
  expr: `(() => { ${PRE}
  const pad = q('.lbl-pad'); if (!pad) return ['нет .lbl-pad'];
  const pop = q('.lbl-pop').getBoundingClientRect(), r = pad.getBoundingClientRect();
  const cs = getComputedStyle(pad);
  if (Math.round(r.width) !== 560) out.push('ширина панели ' + Math.round(r.width) + ' ≠ 560');
  if (cs.backgroundColor !== 'rgb(58, 58, 58)') out.push('фон панели ' + cs.backgroundColor + ' ≠ rgb(58, 58, 58)');
  if (cs.borderTopWidth !== '1px' || cs.borderTopColor !== 'rgb(97, 97, 97)') out.push('рамка панели: ' + cs.borderTopWidth + ' ' + cs.borderTopColor);
  if (cs.borderTopLeftRadius !== '12px') out.push('радиус панели ' + cs.borderTopLeftRadius);
  if (cs.boxShadow !== 'rgba(0, 0, 0, 0.75) 0px 12px 40px 0px') out.push('тень панели: ' + cs.boxShadow);
  if (cs.padding !== '16px 24px') out.push('padding панели ' + cs.padding + ' ≠ 16px 24px');
  if (cs.rowGap !== '8px') out.push('gap панели ' + cs.rowGap + ' ≠ 8px');
  const cx = Math.round(r.left + r.width / 2 - (pop.left + pop.width / 2)), cy = Math.round(r.top + r.height / 2 - (pop.top + pop.height / 2));
  if (Math.abs(cx) > 1 || Math.abs(cy) > 1) out.push('панель не по центру окна: ' + cx + ',' + cy);
  if (r.top < pop.top || r.bottom > pop.bottom) out.push('панель выходит за окно: ' + Math.round(r.top) + '…' + Math.round(r.bottom));
  const wrap = q('.lbl-padwrap');
  if (!wrap || getComputedStyle(wrap).zIndex !== '25') out.push('подложка панели: ' + (wrap ? getComputedStyle(wrap).zIndex : 'нет'));
  if (pad.getAttribute('role') !== 'dialog') out.push('роль панели: ' + pad.getAttribute('role'));
  const nm = q('.lbl-pad__name'), un = q('.lbl-pad__unit'), lb = q('.lbl-pad__label');
  if (!nm || !un || !lb) out.push('нет заголовка/подписи панели');
  else {
    const cn = getComputedStyle(nm), cu = getComputedStyle(un), cl = getComputedStyle(lb);
    if (nm.textContent.trim() !== 'Соус песто') out.push('имя позиции в панели: ' + nm.textContent.trim());
    if (un.textContent.trim() !== 'шт.') out.push('единица в панели: ' + un.textContent.trim());
    if (cn.fontSize !== '20px' || cn.lineHeight !== '28px' || cn.fontWeight !== '500' || cn.color !== 'rgb(255, 255, 255)') out.push('имя позиции (20/28 500, белый): ' + cn.fontSize + '/' + cn.lineHeight + ' ' + cn.fontWeight + ' ' + cn.color);
    if (cu.fontSize !== '20px' || cu.lineHeight !== '28px' || cu.fontWeight !== '500' || cu.color !== 'rgb(255, 255, 255)') out.push('единица (20/28 500, белый): ' + cu.fontSize + '/' + cu.lineHeight + ' ' + cu.fontWeight + ' ' + cu.color);
    if (getComputedStyle(nm, '::after').content !== '","') out.push('после имени нет запятой: ' + getComputedStyle(nm, '::after').content);
    if (Math.round(un.getBoundingClientRect().left - nm.getBoundingClientRect().right) !== 4) out.push('зазор имя→единица: ' + Math.round(un.getBoundingClientRect().left - nm.getBoundingClientRect().right) + ' ≠ 4');
    if (cl.fontSize !== '14px' || cl.lineHeight !== '20px' || cl.color !== 'rgb(255, 255, 255)') out.push('подпись поля (14/20, белая): ' + cl.fontSize + '/' + cl.lineHeight + ' ' + cl.color);
    if (Math.round(lb.getBoundingClientRect().top - nm.getBoundingClientRect().bottom) !== 16) out.push('заголовок→подпись: ' + Math.round(lb.getBoundingClientRect().top - nm.getBoundingClientRect().bottom) + ' ≠ 16');
  }
  const fd = q('.lbl-pad__field'), fr = q('.lbl-pad__field .ds-input__frame'), fi = q('.lbl-pad__field .ds-input__field');
  if (!fd || !fr || !fi) out.push('нет поля панели');
  else {
    if (!fd.classList.contains('ds-input') || !fd.classList.contains('ds-input--m')) out.push('поле панели не ds-input M: ' + fd.className);
    if (Math.round(fr.getBoundingClientRect().height) !== 48) out.push('кадр поля панели: ' + Math.round(fr.getBoundingClientRect().height) + ' ≠ 48');
    const cf = getComputedStyle(fr);
    if (cf.borderTopLeftRadius !== '12px' || cf.backgroundColor !== 'rgb(18, 18, 18)') out.push('кадр поля панели: ' + cf.borderTopLeftRadius + ' ' + cf.backgroundColor);
    if (fi.getAttribute('inputmode') !== 'decimal') out.push('inputmode поля панели: ' + fi.getAttribute('inputmode'));
    const ci = getComputedStyle(fi);
    if (ci.fontSize !== '22px' || ci.lineHeight !== '28px' || ci.fontWeight !== '700' || ci.color !== 'rgb(255, 255, 255)') out.push('значение поля панели (22/28 700, белое): ' + ci.fontSize + '/' + ci.lineHeight + ' ' + ci.fontWeight + ' ' + ci.color);
    if (fi.getAttribute('placeholder') !== 'Введите количество') out.push('placeholder поля панели: ' + fi.getAttribute('placeholder'));
    { const cp = getComputedStyle(fi, '::placeholder'); if (cp.fontSize !== '16px' || cp.fontWeight !== '500' || cp.color !== 'rgb(158, 158, 158)') out.push('placeholder поля панели (16/24 500, #9e9e9e): ' + cp.fontSize + ' ' + cp.fontWeight + ' ' + cp.color); }
    if (Math.round(fr.getBoundingClientRect().top - lb.getBoundingClientRect().bottom) !== 8) out.push('подпись→поле: ' + Math.round(fr.getBoundingClientRect().top - lb.getBoundingClientRect().bottom) + ' ≠ 8');
    const clr = q('.lbl-pad__clear');
    if (!clr) out.push('нет крестика очистки в поле панели');
    else {
      const cr = clr.getBoundingClientRect();
      if (Math.round(cr.width) !== 40 || Math.round(cr.height) !== 40) out.push('крестик очистки ' + Math.round(cr.width) + '×' + Math.round(cr.height) + ' ≠ 40×40');
      if (getComputedStyle(clr).display !== 'flex') out.push('крестик очистки не виден при непустом поле: ' + getComputedStyle(clr).display);
      if (Math.round(cr.right) > Math.round(fr.getBoundingClientRect().right)) out.push('крестик выходит за поле панели');
    }
  }
  const grid = q('.lbl-pad__grid'), ks = qa('.lbl-pad__k');
  if (!grid || ks.length !== 12) out.push('клавиш панели ' + ks.length + ' ≠ 12');
  else {
    const xs = Array.from(new Set(ks.map(k => Math.round(k.getBoundingClientRect().left))));
    if (xs.length !== 3) out.push('сетка клавиш не в 3 колонки: ' + xs.join(','));
    ks.forEach(k => {
      const kr = k.getBoundingClientRect(), ck = getComputedStyle(k);
      const txt = k.textContent.trim();
      if (Math.round(kr.height) !== 60) out.push('клавиша «' + txt + '» высота ' + Math.round(kr.height) + ' ≠ 60');
      if (ck.backgroundColor !== 'rgb(33, 33, 33)' || ck.borderTopLeftRadius !== '12px') out.push('клавиша «' + txt + '»: ' + ck.backgroundColor + ' ' + ck.borderTopLeftRadius);
      if (ck.fontSize !== '24px' || ck.lineHeight !== '32px' || ck.fontWeight !== '500' || ck.color !== 'rgb(255, 255, 255)') out.push('клавиша «' + txt + '» шрифт: ' + ck.fontSize + '/' + ck.lineHeight + ' ' + ck.fontWeight + ' ' + ck.color);
    });
    const labels = ks.map(k => { const c = k.cloneNode(true); c.querySelectorAll('.material-icons').forEach(x => x.remove()); return c.textContent.trim(); });
    if (labels.join('|') !== '1|2|3|4|5|6|7|8|9|,|0|') out.push('подписи клавиш: ' + labels.join('|'));
    const back = ks[11];
    if (!back.querySelector('.material-icons')) out.push('у клавиши «стереть» нет иконки');
    else if (getComputedStyle(back.querySelector('.material-icons')).fontSize !== '26px') out.push('иконка «стереть» ' + getComputedStyle(back.querySelector('.material-icons')).fontSize + ' ≠ 26px');
    if (back.getAttribute('aria-label') !== 'Стереть последний символ') out.push('aria-label клавиши «стереть»: ' + back.getAttribute('aria-label'));
    if (Math.round(ks[1].getBoundingClientRect().left - ks[0].getBoundingClientRect().right) !== 8) out.push('зазор между клавишами: ' + Math.round(ks[1].getBoundingClientRect().left - ks[0].getBoundingClientRect().right) + ' ≠ 8');
  }
  const cancel = q('.lbl-pad__cancel');
  if (!cancel) out.push('нет кнопки «Закрыть» панели');
  else {
    const br = cancel.getBoundingClientRect(), cb = getComputedStyle(cancel);
    if (Math.round(br.height) !== 56) out.push('«Закрыть» панели высота ' + Math.round(br.height) + ' ≠ 56');
    if (Math.round(br.width) !== Math.round(r.width - 50)) out.push('«Закрыть» не во всю ширину панели: ' + Math.round(br.width) + ' ≠ ' + Math.round(r.width - 50));
    if (cb.borderTopColor !== 'rgb(158, 158, 158)' || cb.backgroundColor !== 'rgba(0, 0, 0, 0)') out.push('«Закрыть» (кнопка КДС kds-btn-out): ' + cb.borderTopColor + ' ' + cb.backgroundColor);
    if (cb.textTransform !== 'uppercase') out.push('«Закрыть» не капсом: ' + cb.textTransform);
    if (T('.lbl-pad__cancel') !== 'Закрыть') out.push('текст кнопки панели: ' + T('.lbl-pad__cancel'));
    if (grid && Math.round(br.top - grid.getBoundingClientRect().bottom) !== 24) out.push('сетка→действия: ' + Math.round(br.top - grid.getBoundingClientRect().bottom) + ' ≠ 24');
  }
  return out;
})()`
});

checks.push({
  id: 'lbl-pad-quick', severity: 'error', onlyStates: ['lbl-qty-base'],
  title: 'Быстрые значения — в панели ввода (6 кнопок .lbl-qk, активна «0,5»); в карточке быстрых значений нет',
  expr: `(() => { ${PRE}
  if (has('.lbl-detail .lbl-qk') || has('.lbl-detail .lbl-quick')) out.push('быстрые значения остались в карточке');
  const qk = qa('.lbl-pad__quick .lbl-qk');
  if (qk.map(e => e.textContent.trim()).join('|') !== '0,25|0,5|0,75|1|1,5|2') out.push('быстрые значения панели: ' + qk.map(e => e.textContent.trim()).join('|'));
  const on = qa('.lbl-pad__quick .lbl-qk.is-on');
  if (on.length !== 1 || on[0].textContent.trim() !== '0,5') out.push('активное быстрое значение: ' + on.map(e => e.textContent.trim()).join(','));
  if (qk.length) {
    const q0 = qk.find(e => !e.classList.contains('is-on'));
    if (q0) { const c = getComputedStyle(q0); if (Math.round(q0.getBoundingClientRect().height) !== 48 || c.borderTopColor !== 'rgb(158, 158, 158)' || c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.fontSize !== '14px' || c.textTransform !== 'uppercase') out.push('кнопка быстрого значения (kds-btn-out): ' + c.borderTopColor + ' ' + c.backgroundColor + ' ' + c.fontSize + ' ' + c.textTransform); }
    if (on[0]) { const c = getComputedStyle(on[0]); if (c.borderTopColor !== 'rgb(255, 171, 64)' || c.color !== 'rgb(255, 171, 64)' || c.backgroundColor !== 'rgba(0, 0, 0, 0)') out.push('выбранное быстрое значение (kds-btn-warn-out): ' + c.borderTopColor + ' ' + c.color + ' ' + c.backgroundColor); }
  }
  const qu = q('.lbl-pad__quick'), fr = q('.lbl-pad__field .ds-input__frame'), grid = q('.lbl-pad__grid');
  if (qu && fr) { const d = Math.round(qu.getBoundingClientRect().top - fr.getBoundingClientRect().bottom); if (d !== 16) out.push('поле панели→быстрые значения: ' + d + ' ≠ 16'); }
  if (qu && grid) { const d = Math.round(grid.getBoundingClientRect().top - qu.getBoundingClientRect().bottom); if (d !== 16) out.push('быстрые значения→сетка: ' + d + ' ≠ 16'); }
  const fi = q('.lbl-pad__field .ds-input__field');
  if (fi && fi.value !== '0,5') out.push('значение в поле панели: ' + fi.value);
  if (T('.lbl-pad__label') !== 'Количество на этикетке') out.push('подпись поля панели: ' + T('.lbl-pad__label'));
  if (has('.lbl-pad__err.is-on')) out.push('ошибка при валидном значении в панели');
  return out;
})()`
});

checks.push({
  id: 'lbl-btn-order', severity: 'error', onlyStates: LBL_STATES,
  title: 'Кнопки действий: отмена слева, акцентная справа (диалог штрихкода; «Печать» — правый край строки итога)',
  expr: `(() => { ${PRE}
  const dlg = q('.lbl-dlg__btns');
  if (dlg) {
    const b = Array.from(dlg.querySelectorAll('.lbl-btn'));
    if (!b.length) out.push('в диалоге нет кнопок');
    else {
      const last = b[b.length - 1], first = b[0];
      if (last.getAttribute('data-lbl') !== 'barcode-ok' || !last.classList.contains('lbl-btn--accent')) out.push('в диалоге акцентная кнопка не крайняя справа');
      if (first.classList.contains('lbl-btn--accent')) out.push('в диалоге акцентная кнопка слева');
      if (first.getAttribute('data-lbl') !== 'barcode-cancel') out.push('в диалоге «Отменить» не первая слева');
      const r0 = first.getBoundingClientRect(), r1 = last.getBoundingClientRect(), rd = dlg.getBoundingClientRect();
      if (r0.left >= r1.left) out.push('в диалоге кнопки не слева направо: ' + Math.round(r0.left) + ' → ' + Math.round(r1.left));
      if (Math.round(r1.right) > Math.round(rd.right) + 1) out.push('акцентная кнопка выходит за диалог');
    }
  }
  const row = q('.lbl-printrow');
  if (row) {
    const pr = q('.lbl-print'), sm = q('.lbl-printrow .lbl-sum');
    const rr = row.getBoundingClientRect(), br = pr.getBoundingClientRect();
    if (Math.abs(br.right - rr.right) > 1) out.push('«Печать» не прижата вправо: ' + Math.round(rr.right - br.right) + ' px');
    if (sm && sm.getBoundingClientRect().left >= br.left) out.push('итог не слева от «Печать»');
  }
  return out;
})()`
});

checks.push({
  id: 'lbl-palette', severity: 'error', onlyStates: LBL_STATES,
  title: 'Палитра базы: акцент #448aff, выделение #ffab40, строки #212121, группы #ffab40',
  expr: `(() => { ${PRE}
  const pr = q('.lbl-print');
  if (pr && getComputedStyle(pr).backgroundColor !== 'rgb(68, 138, 255)' && !pr.disabled) out.push('«Печать» фон ' + getComputedStyle(pr).backgroundColor);
  const row = q('.lbl-row');
  if (row && getComputedStyle(row).backgroundColor !== 'rgb(33, 33, 33)') out.push('.lbl-row фон ' + getComputedStyle(row).backgroundColor);
  const selRow = q('.lbl-row.is-sel, .lbl-var.is-sel');
  if (selRow && (getComputedStyle(selRow).backgroundColor !== 'rgba(234, 120, 6, 0.12)' || getComputedStyle(selRow).boxShadow !== 'none')) out.push('выбранная строка не с оранжевым фоном КДС (rgba(234,120,6,.12), без рамки): ' + getComputedStyle(selRow).backgroundColor + ' / ' + getComputedStyle(selRow).boxShadow);
  const g = q('.lbl-grp__head');
  if (g && getComputedStyle(g).color !== 'rgb(255, 171, 64)') out.push('.lbl-grp__head цвет ' + getComputedStyle(g).color);
  return out;
})()`
});

/* ── L2: тексты и состояния по каждому экрану ── */
const stateChecks = {
  'base': `
    if (has('.lbl-pop')) out.push('окно печати открыто на base');
    const btn = q('.kds-footer__right [data-lbl="open"]');
    if (!btn) out.push('нет кнопки «Этикетки» в подвале');
    else {
      if (T('.kds-footer__right [data-lbl="open"]').indexOf('Этикетки') < 0) out.push('текст кнопки входа: ' + T('.kds-footer__right [data-lbl="open"]'));
      if (Math.round(btn.getBoundingClientRect().height) !== 48) out.push('высота входа ' + Math.round(btn.getBoundingClientRect().height) + ' ≠ 48');
      if (!btn.querySelector('.material-icons')) out.push('у входа нет иконки label');
    }
    const right = q('.kds-footer__right');
    if (right) { const b = right.querySelectorAll('.kds-footer__btn'); if (b[0] && b[0].getAttribute('data-lbl') !== 'open') out.push('«Этикетки» не первая кнопка подвала'); }
    if (qa('.kds-board > *').length < 1) out.push('нет карточек заказов');`,
  'base-head': `
    if (has('.lbl-pop')) out.push('окно печати открыто на base-head');
    if (has('.kds-footer__right [data-lbl="open"]')) out.push('на base-head вход всё ещё в подвале');
    const b = q('.kds-tb-mode[data-lbl="open"]');
    if (!b) out.push('нет входа в шапке');
    else {
      const r = b.getBoundingClientRect();
      let w = r.width, h = r.height;
      const af = getComputedStyle(b, '::after');
      if (af && af.content && af.content !== 'none') {
        const t = parseFloat(af.top) || 0, bt = parseFloat(af.bottom) || 0, le = parseFloat(af.left) || 0, ri = parseFloat(af.right) || 0;
        h = Math.max(h, h - t - bt); w = Math.max(w, w - le - ri);
      }
      if (w < 44 || h < 44) out.push('вход в шапке зона ' + Math.round(w) + '×' + Math.round(h) + ' < 44');
      if (!b.querySelector('.i-label')) out.push('иконка входа в шапке не label: ' + b.innerHTML.slice(0, 160));
      if (b.getAttribute('aria-label') !== 'Этикетки') out.push('aria-label входа: ' + b.getAttribute('aria-label'));
    }`,
  'base-off': `
    if (has('.lbl-pop')) out.push('окно печати открыто, когда входа нет');
    if (has('[data-lbl="open"]')) out.push('вход «Этикетки» есть, когда входа быть не должно');
    if (qa('.kds-board > *').length < 1) out.push('нет карточек заказов');`,
  'lbl-catalog': `
    if (T('.lbl-pop__title') !== 'Этикетки') out.push('заголовок окна: ' + T('.lbl-pop__title'));
    if (!q('.lbl-iconbtn[aria-label="Закрыть окно и вернуться к заказам"]')) out.push('нет крестика с aria-label закрытия');
    if (has('.lbl-live')) out.push('лишний счётчик заказов в шапке окна');
    if (T('.lbl-mode').indexOf('В продаже') < 0 || T('.lbl-mode').indexOf('Вся номенклатура') < 0) out.push('сегменты режима: ' + T('.lbl-mode'));
    const segOn = q('.lbl-seg.is-on');
    if (!segOn || segOn.getAttribute('data-mode') !== 'sale') out.push('активен не режим «В продаже»');
    if (has('.lbl-toolhint')) out.push('лишняя подпись режима осталась в ряду фильтров');
    if (has('.lbl-chips__cap')) out.push('лишняя подпись «Показывать:» перед чипами');
    if (qa('.lbl-chip__t').map(e => e.textContent.trim()).join('|') !== 'Все типы|Блюда|Модификаторы|Заготовки|Продукты/товары') out.push('чипы: ' + qa('.lbl-chip__t').map(e => e.textContent.trim()).join('|'));
    if (qa('.lbl-chip__n').map(e => e.textContent.trim()).join('|') !== '2|1|0|0|1') out.push('счётчики в чипах: ' + qa('.lbl-chip__n').map(e => e.textContent.trim()).join('|'));
    const chipOn = qa('.lbl-chip.is-on');
    if (chipOn.length !== 1 || chipOn[0].getAttribute('data-type') !== 'all') out.push('активен не чип «Все типы»: ' + chipOn.map(e => e.getAttribute('data-type')).join(','));
    else if (getComputedStyle(chipOn[0]).borderTopColor !== 'rgb(255, 171, 64)' || getComputedStyle(chipOn[0]).color !== 'rgb(255, 171, 64)') out.push('активный чип не выделен жёлтой рамкой');
    if (has('.lbl-chip.is-off')) out.push('у чипов типов остался класс is-off от мультивыбора');
    if (!has('.lbl-filters .lbl-mode') || !has('.lbl-filters .lbl-chips') || !has('.lbl-pop__titlerow .lbl-search')) out.push('раскладка: поиск в шапке, режим и чипы в ряду фильтров');
    if (q('.lbl-filters') && q('.lbl-filters').scrollWidth > q('.lbl-filters').clientWidth + 1) out.push('ряд фильтров переполнен по ширине');
    const rowEl = q('.lbl-pop__titlerow');
    const hk = ['.lbl-pop__title', '.lbl-search', '.lbl-iconbtn'].map(s => q(s) ? q(s).getBoundingClientRect() : null);
    if (hk.some(k => !k)) out.push('в шапке нет одного из элементов: заголовок/поиск/крестик');
    else {
      for (let i = 0; i < hk.length - 1; i++) if (hk[i].right > hk[i + 1].left + 1) out.push('элементы шапки перекрываются: ' + i + '→' + (i + 1));
      if (hk[2].right > rowEl.getBoundingClientRect().right + 1) out.push('крестик выходит за шапку');
      if (hk[1].width < 200) out.push('поле поиска в шапке уже 200 px: ' + Math.round(hk[1].width));
      if (Math.round(hk[1].left - hk[0].right) !== 48) out.push('зазор заголовок→поиск: ' + Math.round(hk[1].left - hk[0].right) + ' ≠ 48');
      if (Math.round(hk[2].left - hk[1].right) !== 48) out.push('зазор поиск→крестик: ' + Math.round(hk[2].left - hk[1].right) + ' ≠ 48');
    }
    const tdiv = q('.lbl-tdiv'), flEl = q('.lbl-filters');
    if (!tdiv) out.push('нет разделителя .lbl-tdiv под шапкой');
    else {
      const tr = tdiv.getBoundingClientRect();
      if (Math.round(tr.height) !== 1 || getComputedStyle(tdiv).backgroundColor !== 'rgb(66, 66, 66)') out.push('разделитель под шапкой: ' + tr.height + ' ' + getComputedStyle(tdiv).backgroundColor);
      if (flEl && flEl.querySelector('.lbl-seg') && Math.round(flEl.querySelector('.lbl-seg').getBoundingClientRect().top - tr.bottom) !== 16) out.push('от разделителя до фильтров: ' + Math.round(flEl.querySelector('.lbl-seg').getBoundingClientRect().top - tr.bottom) + ' ≠ 16');
    }
    const listEl = q('.lbl-list');
    if (flEl && listEl) { const d = Math.round(listEl.getBoundingClientRect().top - flEl.getBoundingClientRect().bottom); if (d !== 16) out.push('от ряда фильтров до списка: ' + d + ' ≠ 16'); }
    if (q('.lbl-chip') && getComputedStyle(q('.lbl-chip')).columnGap !== '6px') out.push('зазор в чипе: ' + getComputedStyle(q('.lbl-chip')).columnGap + ' ≠ 6px');
    if (q('.lbl-row') && getComputedStyle(q('.lbl-row')).padding !== '4px 8px') out.push('padding строки: ' + getComputedStyle(q('.lbl-row')).padding + ' ≠ 4px 8px');
    if (q('.lbl-row__sub') && (getComputedStyle(q('.lbl-row__sub')).fontSize !== '12px' || getComputedStyle(q('.lbl-row__sub')).lineHeight !== '16px')) out.push('подпись строки: ' + getComputedStyle(q('.lbl-row__sub')).fontSize + '/' + getComputedStyle(q('.lbl-row__sub')).lineHeight + ' ≠ 12/16');
    if (has('.lbl-detail')) out.push('в каталоге видна карточка позиции');
    if (!has('.lbl-list')) out.push('нет списка каталога');
    const inp = q('.lbl-search__input');
    if (!inp) out.push('нет поля поиска');
    else { if (inp.getAttribute('placeholder') !== 'Название или артикул') out.push('placeholder: ' + inp.getAttribute('placeholder')); if (inp.value !== '') out.push('поиск не пуст: ' + inp.value); }
    if (has('.lbl-search__x')) out.push('крестик очистки виден при пустом поиске');
    if (has('.kds-tip') && getComputedStyle(q('.kds-tip')).display === 'block') out.push('подсказка о типах видна без действия');
    if (rows().join('|') !== 'Соус песто|Соус чили') out.push('строки «В продаже»: ' + rows().join('|'));
    const gs = qa('.lbl-grp__name').map(e => e.textContent.trim());
    if (gs.join('|') !== 'Соусы и заправки|Горячие блюда') out.push('группы: ' + gs.join('|'));
    if (qa('.lbl-grp__n').map(e => e.textContent.trim()).join('|') !== '1|1') out.push('счётчики групп: ' + qa('.lbl-grp__n').map(e => e.textContent.trim()).join('|'));
    if (qa('.lbl-row__sub').map(e => e.textContent.trim()).join('|') !== 'продукт|блюдо') out.push('подписи строк без поиска (только тип, без артикула): ' + qa('.lbl-row__sub').map(e => e.textContent.trim()).join('|'));
    if (has('.lbl-print')) out.push('кнопка «Печать» видна без выбранной позиции');
    if (rows().join(' ').indexOf('бешамель') >= 0) out.push('заготовка видна в «В продаже»');`,
  'lbl-filter': `
    if (T('.lbl-seg.is-on') !== 'Вся номенклатура') out.push('активный режим: ' + T('.lbl-seg.is-on'));
    if (qa('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(',') !== 'prep') out.push('активный тип: ' + qa('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(','));
    if (qa('.lbl-chip:not(.is-on)').length !== 4) out.push('неактивных чипов ' + qa('.lbl-chip:not(.is-on)').length + ' ≠ 4');
    if (qa('.lbl-chip__n').map(e => e.textContent.trim()).join('|') !== '3|1|0|1|1') out.push('счётчики в чипах: ' + qa('.lbl-chip__n').map(e => e.textContent.trim()).join('|'));
    if (q('.lbl-filters').scrollWidth > q('.lbl-filters').clientWidth + 1) out.push('ряд фильтров переполнен по ширине');
    if (rows().join('|') !== 'Соус бешамель') out.push('строки: ' + rows().join('|'));
    if (qa('.lbl-grp__name').map(e => e.textContent.trim()).join('|') !== 'Заготовки цеха') out.push('группы: ' + qa('.lbl-grp__name').map(e => e.textContent.trim()).join('|'));
    if (T('.lbl-row__sub') !== 'заготовка') out.push('подпись заготовки: ' + T('.lbl-row__sub'));
    const gh = q('.lbl-grp__head');
    if (gh) {
      const kids = Array.from(gh.children).map(c => c.classList.contains('lbl-grp__chev') ? 'chev' : c.classList.contains('lbl-grp__name') ? 'name' : c.classList.contains('lbl-grp__n') ? 'n' : 'other');
      if (kids.join('|') !== 'chev|name|n') out.push('порядок в шапке группы: ' + kids.join('|'));
    }`,
  'lbl-search': `
    const inp = q('.lbl-search__input');
    if (!inp || inp.value !== 'соус') out.push('значение поиска: ' + (inp ? inp.value : 'нет поля'));
    if (!has('.lbl-search__x')) out.push('нет крестика очистки при непустом поиске');
    if (rows().join('|') !== 'Соус песто|Соус бешамель|Соус чили') out.push('строки: ' + rows().join('|'));
    if (qa('.lbl-grp__name').map(e => e.textContent.trim()).join('|') !== 'Соусы и заправки|Заготовки цеха|Горячие блюда') out.push('группы: ' + qa('.lbl-grp__name').map(e => e.textContent.trim()).join('|'));
    if (qa('.lbl-grp__n').map(e => e.textContent.trim()).join('|') !== '1|1|1') out.push('счётчики групп: ' + qa('.lbl-grp__n').map(e => e.textContent.trim()).join('|'));
    if (qa('.lbl-row__sub').map(e => e.textContent.trim()).join('|') !== 'продукт · Артикул: 000123|заготовка · Артикул: 000201|блюдо · Артикул: 000301') out.push('подписи строк при поиске: ' + qa('.lbl-row__sub').map(e => e.textContent.trim()).join('|'));`,
  'lbl-search-empty': `
    if (rows().length !== 0) out.push('строки не пусты: ' + rows().join('|'));
    if (T('.lbl-empty__t') !== 'Ничего не найдено') out.push('заголовок пустого: ' + T('.lbl-empty__t'));
    if (T('.lbl-empty__s') !== 'Измените запрос или отбор') out.push('подпись пустого: ' + T('.lbl-empty__s'));
    { const ico = q('.lbl-empty > .material-icons'), et = q('.lbl-empty__t'), es = q('.lbl-empty__s');
    const icoName = ico ? (ico.textContent.trim() || (Array.from(ico.classList).filter(c => c.indexOf('i-') === 0)[0] || '').slice(2)) : '';
    if (!ico || icoName !== 'search_off') out.push('иконка пустого: ' + (ico ? JSON.stringify(ico.outerHTML.slice(0, 120)) : 'нет'));
    if (ico) { const ci = getComputedStyle(ico); if (ci.fontSize !== '48px' || ci.color !== 'rgb(97, 97, 97)') out.push('иконка пустого: ' + ci.fontSize + ' / ' + ci.color + ' ≠ 48px / rgb(97, 97, 97)'); }
    if (et) { const ct = getComputedStyle(et); if (ct.fontSize !== '28px' || ct.lineHeight !== '36px' || ct.fontWeight !== '500' || ct.marginTop !== '24px') out.push('заголовок пустого: ' + ct.fontSize + '/' + ct.lineHeight + ' ' + ct.fontWeight + ' mt ' + ct.marginTop + ' ≠ 28/36 500, mt 24'); }
    if (es) { const cs = getComputedStyle(es); if (cs.fontSize !== '20px' || cs.lineHeight !== '28px' || cs.color !== 'rgb(158, 158, 158)' || cs.marginTop !== '8px') out.push('подпись пустого: ' + cs.fontSize + '/' + cs.lineHeight + ' ' + cs.color + ' mt ' + cs.marginTop + ' ≠ 20/28 #9e9e9e, mt 8'); }
    if (ico && et) { const d = Math.round(et.getBoundingClientRect().top - ico.getBoundingClientRect().bottom); if (d !== 24) out.push('зазор иконка→заголовок: ' + d + ' ≠ 24'); } }
    if (q('.lbl-search__input').value !== 'пицца') out.push('поиск сброшен: ' + q('.lbl-search__input').value);
    const cOn = qa('.lbl-chip.is-on');
    if (cOn.length !== 1 || cOn[0].getAttribute('data-type') !== 'all') out.push('отбор типов сброшен: активен ' + cOn.map(e => e.getAttribute('data-type')).join(','));
    if (T('.lbl-seg.is-on') !== 'Вся номенклатура') out.push('режим сброшен: ' + T('.lbl-seg.is-on'));`,
  'lbl-variants': `
    if (T('.lbl-pop__title') !== 'Соус песто') out.push('заголовок карточки: ' + T('.lbl-pop__title'));
    if (!has('.lbl-back[data-lbl="back"]')) out.push('нет кнопки «Назад»');
    if (q('.lbl-var') && getComputedStyle(q('.lbl-var')).padding !== '4px 8px') out.push('padding плитки варианта: ' + getComputedStyle(q('.lbl-var')).padding + ' ≠ 4px 8px');
    if (q('.lbl-var__sub') && (getComputedStyle(q('.lbl-var__sub')).fontSize !== '12px' || getComputedStyle(q('.lbl-var__sub')).lineHeight !== '16px')) out.push('подпись варианта: ' + getComputedStyle(q('.lbl-var__sub')).fontSize + '/' + getComputedStyle(q('.lbl-var__sub')).lineHeight + ' ≠ 12/16');
    { const ch = q('.lbl-pop__head'), cback = q('.lbl-back'), cttl = q('.lbl-pop__title'), cclose = q('.lbl-iconbtn'), cbody = q('.lbl-pop__body');
      if (ch && getComputedStyle(ch).padding !== '12px 16px') out.push('padding шапки карточки: ' + getComputedStyle(ch).padding + ' ≠ 12px 16px');
      if (cback && cttl) { const d = Math.round(cttl.getBoundingClientRect().left - cback.getBoundingClientRect().right); if (d !== 12) out.push('зазор «Назад»→имя: ' + d + ' ≠ 12'); }
      if (cttl && cclose) { const d = Math.round(cclose.getBoundingClientRect().left - cttl.parentElement.getBoundingClientRect().right); if (d !== 12) out.push('зазор заголовок→крестик: ' + d + ' ≠ 12'); }
      if (cbody && getComputedStyle(cbody).padding !== '8px 16px 16px') out.push('padding тела карточки: ' + getComputedStyle(cbody).padding + ' ≠ 8px 16px 16px');
    }
    if (qa('.lbl-var').length !== 4) out.push('вариантов ' + qa('.lbl-var').length + ' ≠ 4');
    if (T('.lbl-var.is-sel .lbl-var__name') !== 'Базовая единица') out.push('вариант по умолчанию: ' + T('.lbl-var.is-sel .lbl-var__name'));
    if (has('.lbl-hint')) out.push('подсказка «Выберите вариант печати» при выбранном по умолчанию варианте');
    if (qa('.lbl-pop .ds-input__frame').length !== 2) out.push('полей ' + qa('.lbl-pop .ds-input__frame').length + ' ≠ 2');
    if (has('.lbl-pad')) out.push('панель ввода открыта без тапа по полю');
    if (qa('.lbl-pop .lbl-qk').length) out.push('быстрые значения в карточке: ' + qa('.lbl-pop .lbl-qk').length);
    if (qa('.lbl-pop .lbl-input').map(e => e.getAttribute('data-key')).join('|') !== 'qty|tirage') out.push('поля-значения карточки: ' + qa('.lbl-pop .lbl-input').map(e => e.getAttribute('data-key')).join('|'));
    if (qa('.lbl-pop .lbl-input[data-lbl="pad"][role="button"][aria-haspopup="dialog"]').length !== 2) out.push('поля-значения не объявлены кнопкой с попапом (data-lbl=pad, role=button, aria-haspopup=dialog)');
    if (qa('.lbl-pop .lbl-input .ds-input__field').map(e => e.textContent.trim()).join('|') !== '1|1') out.push('значения полей по умолчанию: ' + qa('.lbl-pop .lbl-input .ds-input__field').map(e => e.textContent.trim()).join('|'));
    if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 1 шт.') out.push('итог: ' + T('.lbl-sum'));
    if (!q('.lbl-print') || q('.lbl-print').disabled) out.push('«Печать» недоступна при варианте по умолчанию');`,
  'lbl-qty-base': `
    { const s1 = q('.lbl-detail > .lbl-sec'), v = q('.lbl-vars'), par = q('.lbl-params');
      const gap = (a, b) => (a && b) ? Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom) : -1;
      if (gap(s1, v) !== 8) out.push('заголовок→варианты: ' + gap(s1, v) + ' ≠ 8');
      if (gap(v, par) !== 16) out.push('плитки→параметры: ' + gap(v, par) + ' ≠ 16');
    }
    if (T('.lbl-var.is-sel .lbl-var__name') !== 'Базовая единица') out.push('выбран вариант: ' + T('.lbl-var.is-sel .lbl-var__name'));
    if (T('.lbl-var.is-sel .lbl-var__sub') !== '1 шт. · без штрихкода') out.push('подпись выбранного: ' + T('.lbl-var.is-sel .lbl-var__sub'));
    { const w = '.lbl-input[data-key="qty"]', df = q(w + ' .ds-input__frame'), dl = q(w + ' .ds-input__label'), di = q(w + ' .ds-input__field'), dsup = q(w + ' .ds-input__support > .ds-input__support'), dh = q(w + ' .ds-input__hint');
      if (!df || Math.round(df.getBoundingClientRect().height) !== 48) out.push('ds-input кадр высота: ' + (df ? Math.round(df.getBoundingClientRect().height) : 'нет'));
      if (df) { const cs = getComputedStyle(df); if (cs.borderTopLeftRadius !== '12px' || cs.borderTopColor !== 'rgb(97, 97, 97)' || cs.backgroundColor !== 'rgb(18, 18, 18)') out.push('ds-input кадр (M, тёмная тема): ' + cs.borderTopLeftRadius + ' ' + cs.borderTopColor + ' ' + cs.backgroundColor); }
      if (!dl || dl.textContent.trim() !== 'Количество на этикетке') out.push('label поля: ' + (dl ? dl.textContent.trim() : 'нет'));
      if (dl && (getComputedStyle(dl).fontSize !== '12px' || getComputedStyle(dl).lineHeight !== '16px' || getComputedStyle(dl).color !== 'rgb(158, 158, 158)')) out.push('ds-input label (12/16 серая): ' + getComputedStyle(dl).fontSize + '/' + getComputedStyle(dl).lineHeight + ' ' + getComputedStyle(dl).color);
      if (!di || di.textContent.trim() !== '0,5') out.push('значение поля количества: ' + (di ? di.textContent.trim() : 'нет'));
      if (di && (getComputedStyle(di).fontSize !== '16px' || getComputedStyle(di).lineHeight !== '24px' || getComputedStyle(di).color !== 'rgb(255, 255, 255)')) out.push('ds-input field (16/24, белый): ' + getComputedStyle(di).fontSize + '/' + getComputedStyle(di).lineHeight + ' ' + getComputedStyle(di).color);
      if (!dsup || dsup.textContent.trim() !== 'От 0,001 до 999,999, не более трёх знаков') out.push('support поля: ' + (dsup ? dsup.textContent.trim() : 'нет'));
      if (!dh || dh.textContent.trim() !== 'шт.') out.push('hint поля (единица): ' + (dh ? dh.textContent.trim() : 'нет'));
    }
    if (!has('.lbl-pad')) out.push('панель ввода не открыта по полю количества');
    if (q('.lbl-pad__field .ds-input__field') && q('.lbl-pad__field .ds-input__field').value !== '0,5') out.push('значение в поле панели: ' + q('.lbl-pad__field .ds-input__field').value);
    if (T('.lbl-pad__name') !== 'Соус песто' || T('.lbl-pad__unit') !== 'шт.') out.push('заголовок панели: ' + T('.lbl-pad__name') + ' / ' + T('.lbl-pad__unit'));
    if (T('.lbl-pad__label') !== 'Количество на этикетке') out.push('подпись поля панели: ' + T('.lbl-pad__label'));
    if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 0,5 шт.') out.push('итог: ' + T('.lbl-sum'));
    if (q('.lbl-print').disabled) out.push('«Печать» недоступна при валидных данных');`,
  'lbl-pack-tirage': `
    const f = qa('.lbl-pop .lbl-input .ds-input__field');
    if (f.length !== 2) out.push('полей ' + f.length + ' ≠ 2');
    if (f[0].textContent.trim() !== '3') out.push('число фасовок: ' + f[0].textContent.trim());
    if (f[1].textContent.trim() !== '2') out.push('тираж: ' + f[1].textContent.trim());
    if (has('.lbl-pad')) out.push('панель ввода открыта без тапа по полю');
    if (T('.lbl-input[data-key="qty"] .ds-input__label') !== 'Число фасовок') out.push('label поля фасовок: ' + T('.lbl-input[data-key="qty"] .ds-input__label'));
    if (T('.lbl-input[data-key="qty"] .ds-input__support > .ds-input__support') !== '1 фасовка = 10 шт.') out.push('подсказка фасовок: ' + T('.lbl-input[data-key="qty"] .ds-input__support > .ds-input__support'));
    if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог: ' + T('.lbl-sum'));
    if (q('.lbl-print').disabled) out.push('«Печать» недоступна');
    if (has('.lbl-pop .ds-input--error')) out.push('ошибка при валидных данных: ' + T('.lbl-pop .ds-input__support > .ds-input__support'));`,
  'lbl-invalid': `
    if (!has('.lbl-pad')) out.push('панель ввода не открыта при ошибке значения');
    if (T('.lbl-pad__err') !== 'Не более трёх знаков после запятой') out.push('ошибка в панели: ' + T('.lbl-pad__err'));
    if (!q('.lbl-pad__err.is-on')) out.push('текст ошибки в панели скрыт');
    if (getComputedStyle(q('.lbl-pad__err')).color !== 'rgb(255, 82, 82)') out.push('цвет ошибки панели: ' + getComputedStyle(q('.lbl-pad__err')).color);
    if (q('.lbl-pad__field .ds-input__field').value !== '0,0005') out.push('значение поля панели: ' + q('.lbl-pad__field .ds-input__field').value);
    if (qa('.lbl-pad .ds-input--error').length !== 1) out.push('поле панели без состояния ошибки ds-input--error');
    if (getComputedStyle(q('.lbl-pad .ds-input--error .ds-input__frame')).borderTopColor !== 'rgb(255, 82, 82)') out.push('рамка ошибки: ' + getComputedStyle(q('.lbl-pad .ds-input--error .ds-input__frame')).borderTopColor);
    if (q('.lbl-input[data-key="qty"] .ds-input__field').textContent.trim() !== '0,0005') out.push('значение в карточке: ' + q('.lbl-input[data-key="qty"] .ds-input__field').textContent.trim());
    if (qa('.lbl-input.ds-input--error').length) out.push('ошибка показана в карточке, а не в панели');
    if (has('.lbl-sum')) out.push('итог показан при ошибке');
    if (!q('.lbl-print').disabled) out.push('«Печать» активна при ошибке');`,
  'lbl-sending': `
    if (!q('.lbl-spin')) out.push('нет спиннера');
    if (T('.lbl-print') !== 'Отправка…') out.push('текст кнопки: ' + T('.lbl-print'));
    if (!q('.lbl-print').disabled) out.push('«Печать» активна во время отправки');
    if (qa('.lbl-pop .ds-input--disabled').length !== 2) out.push('поля не заблокированы: ' + qa('.lbl-pop .ds-input--disabled').length);
    if (qa('.lbl-pop .lbl-input[aria-disabled="true"]').length !== 2) out.push('поля-значения без aria-disabled во время отправки: ' + qa('.lbl-pop .lbl-input[aria-disabled="true"]').length);
    if (qa('.lbl-pop .lbl-input[tabindex="-1"]').length !== 2) out.push('поля-значения фокусируются во время отправки');
    if (has('.lbl-pad')) out.push('панель ввода открыта во время отправки');
    if (!has('.lbl-pop')) out.push('окно закрылось при отправке');
    if (!q('.lbl-var.is-sel')) out.push('выбранный вариант пропал');`,
  'lbl-ok': `
    if (T('.lbl-banner--ok') !== 'Задание принято в очередь печати') out.push('баннер: ' + T('.lbl-banner--ok'));
    if (getComputedStyle(q('.lbl-banner--ok .material-icons')).color !== 'rgb(20, 180, 86)') out.push('иконка баннера: ' + getComputedStyle(q('.lbl-banner--ok .material-icons')).color);
    if (!q('.lbl-catalog > .lbl-banner--ok')) out.push('баннер успеха не над списком каталога');
    { const bok = q('.lbl-banner--ok'), r0 = q('.lbl-row'), flOk = q('.lbl-filters');
      if (bok && flOk) { const d = Math.round(bok.getBoundingClientRect().top - flOk.getBoundingClientRect().bottom); if (d !== 16) out.push('от ряда фильтров до баннера: ' + d + ' ≠ 16'); }
      if (bok && flOk) { const d = Math.round(bok.getBoundingClientRect().left - flOk.querySelector('.lbl-seg').getBoundingClientRect().left); if (d !== 0) out.push('левый край баннера не по ряду фильтров: ' + d + ' ≠ 0'); }
      if (bok && r0 && Math.round(bok.getBoundingClientRect().right) !== Math.round(r0.getBoundingClientRect().right)) out.push('правый край баннера не по сетке строк: ' + Math.round(bok.getBoundingClientRect().right) + ' ≠ ' + Math.round(r0.getBoundingClientRect().right));
      if (bok && getComputedStyle(bok).backgroundColor === 'rgba(0, 0, 0, 0)') out.push('баннер успеха без фона');
    }
    if (has('.lbl-detail')) out.push('после успеха карточка позиции не закрыта');
    if (has('.lbl-detail') || !has('.lbl-list')) out.push('после успеха не каталог');
    const inp = q('.lbl-search__input');
    if (!inp || inp.value !== 'соус') out.push('поиск не сохранён: ' + (inp ? inp.value : 'нет'));
    if (T('.lbl-seg.is-on') !== 'В продаже') out.push('режим сброшен: ' + T('.lbl-seg.is-on'));
    if (rows().join('|') !== 'Соус песто|Соус чили') out.push('строки после успеха: ' + rows().join('|'));
    if (has('.lbl-print')) out.push('кнопка печати осталась');`,
  'lbl-fail': `
    if (T('.lbl-banner--fail') !== 'Не удалось поставить задание в очередь печати. Введённые данные сохранены — повторите печать.') out.push('баннер: ' + T('.lbl-banner--fail'));
    if (getComputedStyle(q('.lbl-banner--fail .material-icons')).color !== 'rgb(255, 82, 82)') out.push('иконка баннера: ' + getComputedStyle(q('.lbl-banner--fail .material-icons')).color);
    if (T('.lbl-var.is-sel .lbl-var__name') !== 'Пакет большой') out.push('вариант не сохранён');
    const f = qa('.lbl-pop .lbl-input .ds-input__field');
    if (f[0].textContent.trim() !== '3' || f[1].textContent.trim() !== '2') out.push('значения не сохранены: ' + f[0].textContent.trim() + '/' + f[1].textContent.trim());
    if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог: ' + T('.lbl-sum'));
    if (q('.lbl-print').disabled) out.push('«Печать» недоступна для повтора');`,
  'lbl-barcode': `
    if (!has('.lbl-dlg')) return out.concat(['нет диалога .lbl-dlg']);
    if (T('.lbl-dlg__title') !== 'Штрихкод недоступен') out.push('заголовок: ' + T('.lbl-dlg__title'));
    if (T('.lbl-dlg__text') !== 'Штрихкод этикетки нельзя корректно использовать или сформировать. Продолжить печать без штрихкода?') out.push('текст: ' + T('.lbl-dlg__text'));
    if (qa('.lbl-dlg__btns .lbl-btn').map(e => e.textContent.trim()).join('|') !== 'Отменить|Продолжить без штрихкода') out.push('кнопки: ' + qa('.lbl-dlg__btns .lbl-btn').map(e => e.textContent.trim()).join('|'));
    if (q('.lbl-dlg__btns .lbl-btn') && getComputedStyle(q('.lbl-dlg__btns .lbl-btn')).borderTopColor !== 'rgb(158, 158, 158)') out.push('«Отменить» (kds-btn-out) рамка: ' + getComputedStyle(q('.lbl-dlg__btns .lbl-btn')).borderTopColor);
    const d = q('.lbl-dlg').getBoundingClientRect(), p = q('.lbl-pop').getBoundingClientRect();
    if (Math.round(d.width) !== 440) out.push('ширина диалога ' + Math.round(d.width) + ' ≠ 440');
    const cx = Math.round(d.left + d.width / 2 - (p.left + p.width / 2)), cy = Math.round(d.top + d.height / 2 - (p.top + p.height / 2));
    if (Math.abs(cx) > 1 || Math.abs(cy) > 1) out.push('диалог не по центру окна: ' + cx + ',' + cy);
    const wrap = q('.lbl-dlgwrap');
    if (getComputedStyle(wrap).backgroundColor !== 'rgba(0, 0, 0, 0.55)') out.push('фон диалога: ' + getComputedStyle(wrap).backgroundColor);`,
  'lbl-neworder': `
    if (T('.lbl-banner--new') !== 'Новый заказ №1029 · 3 блюда — экран продолжает обновляться') out.push('баннер: ' + T('.lbl-banner--new'));
    if (!has('.lbl-pop')) out.push('окно закрылось при новом заказе');
    if (!has('.lbl-pop .lbl-catalog')) out.push('каталог пропал');`,
  'story': `
    if (!document.body.classList.contains('show-mode')) out.push('нет show-mode');
    const rail = q('.kds-rail');
    if (!rail) out.push('нет рельса .kds-rail');
    else {
      const items = rail.querySelectorAll('.kds-rail__item');
      if (items.length !== 16) out.push('пунктов рельса ' + items.length + ' ≠ 16');
      if (rail.querySelector('.kds-rail__item.is-on') !== items[0]) out.push('активен не первый пункт');
    }
    if (!q('.kds-boards .kds-view')) out.push('нет кадра в .kds-boards');
    if (!q('.dsr-bar .kds-show-bar')) out.push('нет кнопок управления прогоном в .dsr-bar');
    if (!document.querySelectorAll('.dsr-bar .kds-show-bar button').length) out.push('кнопки управления не отрисованы');`
};

for (const [st, body] of Object.entries(stateChecks)) {
  checks.push({
    id: 'lbl-state-' + st, severity: 'error', onlyStates: [st],
    title: 'Состояние ' + st + ': тексты, данные и раскладка',
    expr: `(() => { ${PRE} ${body} return out; })()`
  });
}

/* ── общие запреты ── */
checks.push({
  id: 'lbl-no-printed', severity: 'error', onlyStates: ALL_STATES,
  title: 'В окне нет утверждений «напечатано» (только «принято в очередь печати»)',
  expr: `(() => { ${PRE}
  const t = ptext().toLowerCase();
  if (/напечатан|распечатан|отправлено на печать/.test(t)) out.push('найдено: ' + t.match(/[^.]*(напечатан|распечатан|отправлено на печать)[^.]*/)[0].slice(0, 120));
  return out;
})()`
});

checks.push({
  id: 'lbl-no-figma', severity: 'error', onlyStates: ALL_STATES,
  title: 'Видимых упоминаний Figma в кадре — 0',
  expr: `(() => { ${PRE}
  const v = q('.kds-view');
  if (v && /figma/i.test(v.textContent || '')) out.push('в кадре есть «Figma»');
  return out;
})()`
});

checks.push({
  id: 'lbl-layouts', severity: 'error', onlyStates: ['base'],
  title: 'layouts.js: 17 шагов, номера 1..17, ключи = 17 состояний SCREENS',
  expr: `(async () => { ${PRE}
  const expected = ${JSON.stringify(ALL_STATES)};
  let txt = '';
  try { txt = await (await fetch(new URL('layouts.js', location.href).href)).text(); } catch (e) { return ['layouts.js не загрузился: ' + e.message]; }
  const w = {};
  try { new Function('window', txt)(w); } catch (e) { return ['layouts.js: синтаксическая ошибка ' + e.message]; }
  const L = w.dsLayouts;
  if (!L) return ['нет window.dsLayouts'];
  if (!L.задача || L.задача.ключ !== 'PB-8407') out.push('задача: ' + JSON.stringify(L.задача));
  if (L.адаптив !== false) out.push('адаптив: ' + L.адаптив);
  const steps = L.шаги || [];
  if (steps.length !== 17) out.push('шагов ' + steps.length + ' ≠ 17');
  const keys = steps.map(s => s.state);
  expected.forEach(k => { if (keys.indexOf(k) < 0) out.push('в layouts.js нет состояния ' + k); });
  steps.forEach((s, i) => {
    if (s.file !== 'kds-labels.html') out.push('шаг ' + (i + 1) + ' file=' + s.file);
    if (!new RegExp('^' + (i + 1) + '\\\\. ').test(s.title)) out.push('шаг ' + (i + 1) + ' нумерация: ' + s.title);
  });
  return out;
})()`
});

/* ── L2: интерактивные сценарии ── */
checks.push({
  id: 'lbl-flow-catalog', severity: 'error', onlyStates: ['lbl-catalog'],
  title: 'Сценарий: режим → тип номенклатуры → поиск → группа → позиция → вариант → значения → печать → закрытие/открытие',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const click = (s) => { const e = q(s); if (!e) { out.push('нет ' + s); return false; } e.click(); return true; };
  const qa2 = (s) => qa('.lbl-pop ' + s);
  if (!click('[data-lbl="mode"][data-mode="all"]')) return out;
  if (qa2('.lbl-row').length !== 3) out.push('«Вся номенклатура»: строк ' + qa2('.lbl-row').length + ' ≠ 3');
  click('[data-lbl="type"][data-type="dish"]');
  if (qa2('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(',') !== 'dish') out.push('активен не тип «Блюда»: ' + qa2('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(','));
  if (qa2('.lbl-row').length !== 1) out.push('отбор «Блюда»: строк ' + qa2('.lbl-row').length + ' ≠ 1');
  click('[data-lbl="type"][data-type="prep"]');
  if (rows().join('|') !== 'Соус бешамель') out.push('отбор «Заготовки»: строки ' + rows().join('|'));
  if (qa2('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(',') !== 'prep') out.push('активен не тип «Заготовки»');
  click('[data-lbl="type"][data-type="all"]');
  if (qa2('.lbl-row').length !== 3) out.push('«Все типы»: строк ' + qa2('.lbl-row').length + ' ≠ 3');
  if (qa2('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(',') !== 'all') out.push('активен не чип «Все типы»');
  if (q('.kds-tip') && getComputedStyle(q('.kds-tip')).display === 'block') out.push('осталась подсказка о последнем типе');
  let inp = q('.lbl-search__input'); inp.value = 'соус'; inp.dispatchEvent(new Event('input', { bubbles: true }));
  if (qa2('.lbl-row').length !== 3) out.push('поиск «соус»: строк ' + qa2('.lbl-row').length + ' ≠ 3');
  if (!q('.lbl-search__x')) out.push('нет крестика очистки');
  /* свёртка группы — без поиска: во время поиска группы раскрыты */
  click('.lbl-search__x');
  if (qa2('.lbl-row').length !== 3) out.push('после очистки поиска строк ' + qa2('.lbl-row').length + ' ≠ 3');
  click('[data-lbl="grp"]');
  if (!q('.lbl-grp.is-collapsed')) out.push('группа не свернулась');
  click('.lbl-grp.is-collapsed [data-lbl="grp"]');
  if (q('.lbl-grp.is-collapsed')) out.push('группа не развернулась');
  inp = q('.lbl-search__input'); inp.value = 'соус'; inp.dispatchEvent(new Event('input', { bubbles: true }));
  if (qa2('.lbl-row').length !== 3) out.push('поиск «соус» после сворачивания: строк ' + qa2('.lbl-row').length + ' ≠ 3');
  click('[data-lbl="pick"][data-id="pesto"]');
  if (!q('.lbl-back')) out.push('тап по позиции не открыл карточку (нет «Назад»)');
  if (T('.lbl-pop__title') !== 'Соус песто') out.push('заголовок карточки: ' + T('.lbl-pop__title'));
  if (has('.lbl-list')) out.push('список каталога остался в карточке');
  if (qa2('.lbl-var').length !== 4) out.push('вариантов ' + qa2('.lbl-var').length + ' ≠ 4');
  if (T('.lbl-var.is-sel .lbl-var__name') !== 'Базовая единица') out.push('вариант по умолчанию в карточке: ' + T('.lbl-var.is-sel .lbl-var__name'));
  if (q('.lbl-print').disabled) out.push('«Печать» недоступна при варианте по умолчанию');
  click('[data-lbl="var"][data-id="big"]');
  if (T('.lbl-input[data-key="qty"] .ds-input__label') !== 'Число фасовок') out.push('нет поля «Число фасовок»');
  const openPad = (key) => { const f = q('.lbl-input[data-key="' + key + '"]'); if (!f) { out.push('нет поля-значения ' + key); return false; } f.click(); if (!q('.lbl-pad')) { out.push('панель ввода не открылась по полю ' + key); return false; } return true; };
  const padKeys = (s) => { for (const ch of String(s)) { const k = q('.lbl-pad__k[data-k="' + ch + '"]'); if (!k) { out.push('нет клавиши «' + ch + '»'); return; } k.click(); } };
  const padClear = () => { const c = q('.lbl-pad__clear'); if (c) c.click(); };
  const padClose = () => { const b = q('.lbl-pad__cancel'); if (b) b.click(); };
  if (openPad('qty')) {
    if (q('.lbl-pad__quick .lbl-qk')) out.push('быстрые значения у фасовки');
    if (q('.lbl-pad__field .ds-input__field').getAttribute('inputmode') !== 'numeric') out.push('inputmode поля фасовок: ' + q('.lbl-pad__field .ds-input__field').getAttribute('inputmode'));
    padClear(); padKeys('3');
    if (q('.lbl-pad__field .ds-input__field').value !== '3') out.push('фасовки в поле панели: ' + q('.lbl-pad__field .ds-input__field').value);
    padClose();
  }
  if (has('.lbl-pad')) out.push('панель не закрылась по «Закрыть» при валидных данных');
  if (openPad('tirage')) { padClear(); padKeys('2'); padClose(); }
  if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог: ' + T('.lbl-sum'));
  if (q('.lbl-print').disabled) out.push('«Печать» недоступна при валидных данных');
  if (openPad('tirage')) {
    padClear(); padKeys('100');
    if (!q('.lbl-pad__err.is-on') || T('.lbl-pad__err') !== 'Введите целое число от 1 до 99') out.push('ошибка тиража в панели: ' + T('.lbl-pad__err'));
    if (!q('.lbl-print').disabled) out.push('«Печать» активна при ошибке тиража');
    padClose();
    if (!has('.lbl-pad')) out.push('панель закрылась с невалидным тиражом');
    padClear(); padKeys('2');
    if (q('.lbl-pad__err.is-on')) out.push('ошибка тиража не снялась: ' + T('.lbl-pad__err'));
    padClose();
  }
  if (has('.lbl-pad')) out.push('панель не закрылась после исправления тиража');
  if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог после исправления: ' + T('.lbl-sum'));
  click('[data-lbl="print"]');
  if (!q('.lbl-spin')) out.push('после «Печать» нет «Отправка…»');
  await sleep(1100);
  if (T('.lbl-banner--ok') !== 'Задание принято в очередь печати') out.push('после отправки нет баннера успеха: ' + T('.lbl-banner--ok'));
  if (has('.lbl-detail') || !has('.lbl-catalog')) out.push('после успеха не вернулись в каталог');
  if (qa2('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(',') !== 'all') out.push('после успеха отбор типов не сохранён');
  inp = q('.lbl-search__input');
  if (!inp || inp.value !== 'соус') out.push('после успеха поиск не сохранён');
  if (T('.lbl-seg.is-on') !== 'Вся номенклатура') out.push('после успеха режим не сохранён: ' + T('.lbl-seg.is-on'));
  click('[data-lbl="close"]');
  if (has('.lbl-pop')) out.push('окно не закрылось');
  if (!has('.kds-footer__right [data-lbl="open"]')) out.push('после закрытия нет входа «Этикетки»');
  click('[data-lbl="open"]');
  if (!has('.lbl-pop')) out.push('окно не открылось повторно');
  if (T('.lbl-seg.is-on') !== 'Вся номенклатура') out.push('после повторного открытия режим не восстановлен: ' + T('.lbl-seg.is-on'));
  if (q('.lbl-search__input') && q('.lbl-search__input').value !== '') out.push('после повторного открытия поиск не сброшен: ' + q('.lbl-search__input').value);
  if (qa2('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(',') !== 'all') out.push('после повторного открытия отбор типов не сброшен');
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-barcode', severity: 'error', onlyStates: ['lbl-barcode'],
  title: 'Сценарий: «Отменить» в диалоге штрихкода → диалог закрыт; «Продолжить без штрихкода» → отправка и успех',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  let b = q('[data-lbl="barcode-cancel"]'); if (!b) return ['нет кнопки «Отменить»'];
  b.click();
  if (has('.lbl-dlg')) return out.concat(['диалог не закрылся по «Отменить»']);
  if (has('.lbl-spin')) out.push('после «Отменить» началась отправка');
  if (!q('.lbl-print') || q('.lbl-print').disabled) out.push('после «Отменить» «Печать» недоступна');
  q('.lbl-print').click();
  if (!q('.lbl-dlg')) out.push('повторное нажатие «Печать» не открыло диалог штрихкода');
  b = q('[data-lbl="barcode-ok"]'); if (!b) return out.concat(['нет кнопки «Продолжить без штрихкода»']);
  b.click();
  if (has('.lbl-dlg')) out.push('диалог не закрылся по «Продолжить без штрихкода»');
  if (!q('.lbl-spin')) out.push('после подтверждения нет «Отправка…»');
  await sleep(1100);
  if (T('.lbl-banner--ok') !== 'Задание принято в очередь печати') out.push('после отправки нет баннера успеха: ' + T('.lbl-banner--ok'));
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-story', severity: 'error', onlyStates: ['story'],
  title: 'Сценарий: автопереход прогона на шаг 2 и переход по клику на пункт 8 (пауза)',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  if (!q('.kds-rail')) return ['нет .kds-rail'];
  const rb = q('.dsr-bar .kds-show-bar [data-lblshow="restart"]');
  if (rb) rb.click();
  let on1 = null;
  for (let k = 0; k < 60; k++) {
    const a = q('.kds-rail__item.is-on');
    if (a && a.textContent.indexOf('Окно печати') >= 0) { on1 = a; break; }
    if (k === 59) on1 = a;
    await sleep(100);
  }
  if (!on1) out.push('нет активного пункта после автоперехода');
  else if (on1.textContent.indexOf('Окно печати') < 0) out.push('автопереход: активен «' + on1.textContent.replace(/\\s+/g, ' ').trim() + '»');
  if (!has('.lbl-pop')) out.push('на шаге «Окно печати» нет окна печати');
  const items = qa('.kds-rail__item');
  if (items.length !== 16) return out.concat(['пунктов ' + items.length + ' ≠ 16']);
  items[7].click();
  await sleep(80);
  if (!has('.lbl-pop')) out.push('после перехода к пункту 8 нет окна печати');
  if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('пункт 8: итог ' + T('.lbl-sum'));
  const on2 = q('.kds-rail__item.is-on');
  if (on2 !== qa('.kds-rail__item')[7]) out.push('после клика активен не пункт 8');
  await sleep(700);
  if (q('.kds-rail__item.is-on') !== qa('.kds-rail__item')[7]) out.push('прогон не встал на паузу после клика по пункту');
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-types', severity: 'error', onlyStates: ['lbl-filter'],
  title: 'Сценарий: отбор по типу — одиночный выбор как в «Тех. картах»: «Заготовки» → «Все типы» → «Блюда»',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  window.DSReviewState('lbl-filter');
  await sleep(60);
  const onType = () => qa('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(',');
  if (onType() !== 'prep') out.push('на старте активен не «Заготовки»: ' + onType());
  if (rows().join('|') !== 'Соус бешамель') out.push('строки при «Заготовки»: ' + rows().join('|'));
  const all = qa('.lbl-chip').find(e => e.getAttribute('data-type') === 'all');
  if (!all) return out.concat(['нет чипа «Все типы»']);
  all.click();
  if (onType() !== 'all') out.push('после «Все типы» активен: ' + onType());
  if (rows().length !== 3) out.push('после «Все типы» строк ' + rows().length + ' ≠ 3');
  const dish = qa('.lbl-chip').find(e => e.getAttribute('data-type') === 'dish');
  if (!dish) return out.concat(['нет чипа «Блюда»']);
  dish.click();
  if (onType() !== 'dish') out.push('после «Блюда» активен: ' + onType());
  if (rows().join('|') !== 'Соус чили') out.push('строки при «Блюда»: ' + rows().join('|'));
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-qty', severity: 'error', onlyStates: ['lbl-qty-base'],
  title: 'Сценарий: панель ввода — выделение значения при открытии, быстрые значения, точка/запятая, недопустимые значения, «Закрыть», печать → успех',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  window.DSReviewState('lbl-qty-base');
  await sleep(60);
  const setVal = (v) => { const el = q('[data-lbl="padval"]'); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
  const RANGE = 'Введите число от 0,001 до 999,999';
  const PREC = 'Не более трёх знаков после запятой';
  if (!has('.lbl-pad')) return out.concat(['панель ввода не открыта в состоянии lbl-qty-base']);
  /* повторное открытие тапом по полю-значению: фокус в поле панели, значение выделено */
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  q('.lbl-input[data-key="qty"]').click();
  const fi0 = q('[data-lbl="padval"]');
  if (document.activeElement !== fi0) out.push('фокус не в поле панели: ' + document.activeElement.tagName);
  if (!fi0 || fi0.selectionStart !== 0 || fi0.selectionEnd !== fi0.value.length) out.push('при открытии панели значение не выделено: ' + (fi0 ? fi0.selectionStart + '…' + fi0.selectionEnd + ' из ' + fi0.value.length : 'нет поля'));
  const qk = q('.lbl-pad__quick .lbl-qk[data-val="0,5"]'); if (!qk) return out.concat(['нет быстрого значения 0,5 в панели']);
  qk.click();
  if (q('.lbl-pad__field .ds-input__field').value !== '0,5') out.push('после быстрого значения поле панели: ' + q('.lbl-pad__field .ds-input__field').value);
  if (T('.lbl-pad__quick .lbl-qk.is-on') !== '0,5') out.push('активное быстрое значение: ' + T('.lbl-pad__quick .lbl-qk.is-on'));
  if (q('.lbl-input[data-key="tirage"] .ds-input__field').textContent.trim() !== '1') out.push('быстрое значение изменило тираж: ' + q('.lbl-input[data-key="tirage"] .ds-input__field').textContent.trim());
  if (q('.lbl-spin')) out.push('быстрое значение запустило печать');
  if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 0,5 шт.') out.push('итог после 0,5: ' + T('.lbl-sum'));
  setVal('0.75');
  if (q('[data-lbl="padval"]').value !== '0,75') out.push('точка не заменена запятой: ' + q('[data-lbl="padval"]').value);
  if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 0,75 шт.') out.push('итог при точке: ' + T('.lbl-sum'));
  const bad = [['0', RANGE], ['1000', RANGE], ['0,0005', PREC], ['', RANGE], [',5', RANGE]];
  for (const [v, msg] of bad) {
    setVal(v);
    if (T('.lbl-pad__err') !== msg) out.push('значение «' + v + '»: ошибка «' + T('.lbl-pad__err') + '» ≠ «' + msg + '»');
    if (!q('.lbl-pad__err.is-on')) out.push('значение «' + v + '»: текст ошибки панели скрыт');
    if (!q('.lbl-pad .ds-input--error')) out.push('значение «' + v + '»: поле панели без красной рамки');
    if (!q('.lbl-print').disabled) out.push('значение «' + v + '»: «Печать» активна');
    if (has('.lbl-sum')) out.push('значение «' + v + '»: итог показан');
  }
  setVal('-1a');
  if (q('[data-lbl="padval"]').value !== '1') out.push('нецифровые знаки не отфильтрованы: ' + q('[data-lbl="padval"]').value);
  setVal('1.5');
  if (q('[data-lbl="padval"]').value !== '1,5') out.push('значение в поле панели: ' + q('[data-lbl="padval"]').value);
  if (q('.lbl-pad .ds-input--error') || q('.lbl-pad__err.is-on')) out.push('ошибка не снялась после исправления значения');
  if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 1,5 шт.') out.push('итог после исправления: ' + T('.lbl-sum'));
  if (q('.lbl-print').disabled) out.push('«Печать» недоступна при валидном 1,5');
  q('.lbl-pad__cancel').click();
  if (has('.lbl-pad')) out.push('панель не закрылась по «Закрыть» при валидном значении');
  if (q('.lbl-input[data-key="qty"] .ds-input__field').textContent.trim() !== '1,5') out.push('значение в карточке после закрытия панели: ' + q('.lbl-input[data-key="qty"] .ds-input__field').textContent.trim());
  q('.lbl-print').click();
  if (!q('.lbl-spin')) out.push('после «Печать» нет «Отправка…»');
  q('.lbl-print').click();
  if (!q('.lbl-spin')) out.push('повторное нажатие во время постановки сломало состояние');
  await sleep(1000);
  if (T('.lbl-banner--ok') !== 'Задание принято в очередь печати') out.push('после печати нет баннера успеха: ' + T('.lbl-banner--ok'));
  if (has('.lbl-detail') || !has('.lbl-catalog')) out.push('после печати не вернулись в каталог');
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-pack', severity: 'error', onlyStates: ['lbl-pack-tirage'],
  title: 'Сценарий: целое число фасовок и тираж в панели ввода — все недопустимые значения, затем валидные 3 и 2',
  expr: `(() => { ${PRE}
  const INT = 'Введите целое число от 1 до 99';
  const setVal = (v) => { const el = q('[data-lbl="padval"]'); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
  const openPad = (key) => { const f = q('.lbl-input[data-key="' + key + '"]'); if (!f) { out.push('нет поля-значения ' + key); return false; } f.click(); if (!q('.lbl-pad')) { out.push('панель ввода не открылась по полю ' + key); return false; } return true; };
  const padClose = () => { const b = q('.lbl-pad__cancel'); if (b) b.click(); };
  const padVal = () => (q('.lbl-pad__field .ds-input__field') ? q('.lbl-pad__field .ds-input__field').value : null);
  if (!openPad('qty')) return out;
  if (qa('.lbl-pad__quick .lbl-qk').length) out.push('быстрые значения у фасовки: ' + qa('.lbl-pad__quick .lbl-qk').length);
  if (T('.lbl-pad__label') !== 'Число фасовок') out.push('подпись поля фасовок в панели: ' + T('.lbl-pad__label'));
  if (q('.lbl-pad__field .ds-input__field').getAttribute('inputmode') !== 'numeric') out.push('inputmode поля фасовок: ' + q('.lbl-pad__field .ds-input__field').getAttribute('inputmode'));
  for (const v of ['0', '100', '2,5', 'abc', '']) {
    setVal(v);
    if (!q('.lbl-pad__err.is-on') || T('.lbl-pad__err') !== INT) out.push('фасовки «' + v + '»: ошибка «' + T('.lbl-pad__err') + '»');
    if (!q('.lbl-print').disabled) out.push('фасовки «' + v + '»: «Печать» активна');
  }
  setVal('3');
  if (has('.lbl-pad .ds-input--error') || has('.lbl-pad__err.is-on')) out.push('фасовки 3: ошибка «' + T('.lbl-pad__err') + '»');
  if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог 3 фасовки: ' + T('.lbl-sum'));
  padClose();
  if (has('.lbl-pad')) out.push('панель не закрылась по «Закрыть» при валидных фасовках');
  if (!openPad('tirage')) return out;
  if (T('.lbl-pad__label') !== 'Тираж') out.push('подпись поля тиража в панели: ' + T('.lbl-pad__label'));
  for (const v of ['0', '100', '2,5', '']) {
    setVal(v);
    if (!q('.lbl-pad__err.is-on') || T('.lbl-pad__err') !== INT) out.push('тираж «' + v + '»: ошибка «' + T('.lbl-pad__err') + '»');
    if (!q('.lbl-print').disabled) out.push('тираж «' + v + '»: «Печать» активна');
  }
  setVal('2');
  if (has('.lbl-pad .ds-input--error') || has('.lbl-pad__err.is-on')) out.push('тираж 2: ошибка «' + T('.lbl-pad__err') + '»');
  if (padVal() !== '2') out.push('значение тиража в поле панели: ' + padVal());
  padClose();
  if (has('.lbl-pad')) out.push('панель не закрылась после исправления тиража');
  if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог 3×2: ' + T('.lbl-sum'));
  if (q('.lbl-print').disabled) out.push('«Печать» недоступна при 3 и 2');
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-search', severity: 'error', onlyStates: ['lbl-search'],
  title: 'Сценарий: крестик очищает только запрос; пустой результат не сбрасывает поиск, отбор и окно',
  expr: `(() => { ${PRE}
  if (!q('.lbl-search__x')) return ['нет крестика очистки'];
  q('.lbl-search__x').click();
  if (q('.lbl-search__input').value !== '') out.push('поиск не очищен: ' + q('.lbl-search__input').value);
  if (rows().length !== 3) out.push('после очистки строк ' + rows().length + ' ≠ 3');
  if (qa('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(',') !== 'all') out.push('крестик сбросил отбор типов');
  let inp = q('.lbl-search__input'); inp.value = 'нечто'; inp.dispatchEvent(new Event('input', { bubbles: true }));
  if (rows().length !== 0) out.push('нет пустого результата');
  if (!has('.lbl-empty')) out.push('нет сообщения «Ничего не найдено»');
  if (q('.lbl-search__input').value !== 'нечто') out.push('запрос сброшен: ' + q('.lbl-search__input').value);
  if (qa('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(',') !== 'all') out.push('отбор сброшен при пустом результате');
  if (!has('.lbl-pop')) out.push('окно закрылось при пустом результате');
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-all', severity: 'error', onlyStates: ['lbl-filter'],
  title: 'Сценарий: «Соус бешамель» → карточка позиции → «Назад» (режим и отбор сохранены) → «Все типы» → смена режима на «В продаже»',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  window.DSReviewState('lbl-filter');
  await sleep(60);
  const pick = q('[data-lbl="pick"][data-id="besh"]');
  if (!pick) return ['нет строки «Соус бешамель» во «Вся номенклатура»'];
  pick.click();
  if (!has('.lbl-detail')) out.push('тап по позиции не открыл карточку');
  if (T('.lbl-pop__title') !== 'Соус бешамель') out.push('заголовок карточки: ' + T('.lbl-pop__title'));
  if (has('.lbl-pos__sub')) out.push('в шапке карточки лишняя подпись .lbl-pos__sub');
  if (T('.lbl-var.is-sel .lbl-var__name') !== 'Базовая единица') out.push('единственный вариант не выбран автоматически');
  if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 1 кг') out.push('итог для бешамеля: ' + T('.lbl-sum'));
  const back = q('[data-lbl="back"]');
  if (!back) return out.concat(['нет кнопки «Назад»']);
  back.click();
  if (!has('.lbl-catalog') || has('.lbl-detail')) out.push('«Назад» не вернул в каталог');
  if (T('.lbl-pop__title') !== 'Этикетки') out.push('заголовок каталога после возврата: ' + T('.lbl-pop__title'));
  if (T('.lbl-seg.is-on') !== 'Вся номенклатура') out.push('режим сброшен: ' + T('.lbl-seg.is-on'));
  if (qa('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(',') !== 'prep') out.push('отбор по типу сброшен: ' + qa('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(','));
  if (rows().join('|') !== 'Соус бешамель') out.push('строки после возврата: ' + rows().join('|'));
  if (has('.lbl-print')) out.push('кнопка печати осталась в каталоге');
  q('.lbl-chip[data-type="all"]').click();
  if (T('.lbl-seg.is-on') !== 'Вся номенклатура') out.push('«Все типы» сменил режим: ' + T('.lbl-seg.is-on'));
  if (rows().join('|') !== 'Соус песто|Соус бешамель|Соус чили') out.push('после «Все типы» во «Всей номенклатуре» строки: ' + rows().join('|'));
  q('[data-lbl="mode"][data-mode="sale"]').click();
  if (rows().join('|') !== 'Соус песто|Соус чили') out.push('в «В продаже» строки: ' + rows().join('|'));
  if (T('.lbl-seg.is-on') !== 'В продаже') out.push('режим не переключился: ' + T('.lbl-seg.is-on'));
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-single', severity: 'error', onlyStates: ['lbl-qty-base'],
  title: 'Сценарий: «Печать» → успех; баннер гаснет через 4 с',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  window.DSReviewState('lbl-qty-base');
  await sleep(60);
  if (!q('.lbl-pad')) out.push('панель ввода не открыта в состоянии lbl-qty-base');
  else q('.lbl-pad__cancel').click();
  if (has('.lbl-pad')) out.push('панель ввода не закрылась по «Закрыть»');
  q('.lbl-print').click();
  if (!q('.lbl-spin')) out.push('нет «Отправка…»');
  await sleep(1000);
  if (T('.lbl-banner--ok') !== 'Задание принято в очередь печати') out.push('нет баннера успеха: ' + T('.lbl-banner--ok'));
  if (has('.lbl-detail') || !has('.lbl-catalog')) out.push('после печати не вернулись в каталог');
  if (T('.lbl-seg.is-on') !== 'В продаже') out.push('режим не сохранён');
  await sleep(4300);
  if (has('.lbl-banner--ok')) out.push('баннер успеха не погас через 4 с');
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-fail', severity: 'error', onlyStates: ['lbl-fail'],
  title: 'Сценарий: отказ → повтор «Печать» → успех, баннер отказа скрыт при действии',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  q('.lbl-print').click();
  if (has('.lbl-banner--fail')) out.push('баннер отказа не скрыт при следующем действии');
  if (!q('.lbl-spin')) out.push('после повтора нет «Отправка…»');
  await sleep(1000);
  if (T('.lbl-banner--ok') !== 'Задание принято в очередь печати') out.push('после повтора нет баннера успеха: ' + T('.lbl-banner--ok'));
  if (has('.lbl-print')) out.push('после успеха панель не сброшена');
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-sending', severity: 'error', onlyStates: ['lbl-sending'],
  title: 'Сценарий: повторное нажатие во время постановки невозможно; закрытие окна сразу, без подтверждения; повторное открытие — чистое',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  if (!q('.lbl-print').disabled) out.push('«Печать» активна во время постановки');
  q('.lbl-print').click();
  if (!q('.lbl-spin')) out.push('состояние постановки изменилось от повторного нажатия');
  if (!q('.lbl-iconbtn[data-lbl="close"]')) return out.concat(['нет крестика закрытия']);
  q('.lbl-iconbtn[data-lbl="close"]').click();
  if (has('.lbl-pop')) out.push('окно не закрылось во время постановки');
  if (has('.lbl-dlg')) out.push('появился подтверждающий диалог при закрытии');
  if (has('.lbl-banner') || has('.lbl-spin')) out.push('на экране заказов остались следы постановки');
  if (!has('.kds-footer__right [data-lbl="open"]')) return out.concat(['после закрытия нет входа «Этикетки»']);
  q('.kds-footer__right [data-lbl="open"]').click();
  if (!has('.lbl-pop')) return out.concat(['окно не открылось заново']);
  if (has('.lbl-spin') || has('.lbl-banner')) out.push('после повторного открытия остались следы прежней постановки');
  if (!has('.lbl-catalog') || has('.lbl-detail')) out.push('после повторного открытия не каталог');
  if (T('.lbl-seg.is-on') !== 'В продаже') out.push('после повторного открытия режим: ' + T('.lbl-seg.is-on'));
  await sleep(1100);
  if (has('.lbl-banner')) out.push('после повторного открытия пришёл баннер прежней операции');
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-variant-repeat', severity: 'error', onlyStates: ['lbl-pack-tirage'],
  title: 'Повторный тап по выбранному варианту не сбрасывает количество и тираж; смена варианта — сбрасывает',
  expr: `(() => { ${PRE}
  const click = (s) => { const e = q(s); if (!e) { out.push('нет ' + s); return false; } e.click(); return true; };
  const vals = () => Array.from(document.querySelectorAll('.lbl-input .ds-input__field')).map(e => e.textContent.trim()).join('/');
  if (!click('[data-lbl="var"][data-id="big"]')) return out;
  if (vals() !== '3/2') out.push('повторный тап по выбранному варианту сбросил значения: ' + vals());
  if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог после повторного тапа: ' + T('.lbl-sum'));
  if (T('.lbl-var.is-sel .lbl-var__name') !== 'Пакет большой') out.push('выбранный вариант потерялся: ' + T('.lbl-var.is-sel .lbl-var__name'));
  if (!click('[data-lbl="var"][data-id="sm"]')) return out;
  if (vals() !== '1/1') out.push('смена варианта не сбросила значения: ' + vals());
  if (T('.lbl-var.is-sel .lbl-var__name') !== 'Пакет малый') out.push('выбран не тот вариант: ' + T('.lbl-var.is-sel .lbl-var__name'));
  if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 1 фасовка (5 шт.)') out.push('итог после смены варианта: ' + T('.lbl-sum'));
  click('[data-lbl="var"][data-id="sm"]');
  if (vals() !== '1/1') out.push('повторный тап по вновь выбранному сбросил значения: ' + vals());
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-busy-lock', severity: 'error', onlyStates: ['lbl-sending'],
  title: 'Во время отправки вариант печати и «Назад» недоступны — параметры задания не меняются',
  expr: `(() => { ${PRE}
  window.DSReviewState('lbl-sending');
  if (!q('.lbl-detail')) return ['после сброса состояния нет карточки позиции'];
  const vars = qa('.lbl-var');
  if (vars.length !== 4) out.push('вариантов ' + vars.length + ' ≠ 4');
  const active = vars.filter(b => !b.disabled);
  if (active.length) out.push('во время отправки активны варианты: ' + active.map(b => b.getAttribute('data-id')).join(','));
  const base = q('[data-lbl="var"][data-id="base"]');
  if (base) base.click();
  if (T('.lbl-var.is-sel .lbl-var__name') !== 'Пакет большой') out.push('тап по другому варианту во время отправки сменил вариант: ' + T('.lbl-var.is-sel .lbl-var__name'));
  if (qa('.lbl-input .ds-input__field').map(e => e.textContent.trim()).join('/') !== '3/2') out.push('значения изменились во время отправки: ' + qa('.lbl-input .ds-input__field').map(e => e.textContent.trim()).join('/'));
  q('.lbl-input[data-key="qty"]').click();
  if (has('.lbl-pad')) out.push('во время отправки панель ввода открылась');
  const back = q('[data-lbl="back"]');
  if (!back) out.push('нет кнопки «Назад»');
  else {
    if (!back.disabled) out.push('кнопка «Назад» активна во время отправки');
    back.click();
    if (!has('.lbl-detail')) out.push('«Назад» во время отправки ушёл из карточки');
  }
  if (!q('.lbl-spin')) out.push('отправка прервалась');
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-search-expand', severity: 'error', onlyStates: ['lbl-search'],
  title: 'Поиск раскрывает свёрнутые группы с найденными позициями; очистка поиска возвращает свёрнутость',
  expr: `(() => { ${PRE}
  const setQ = (v) => { const i = q('.lbl-search__input'); if (!i) { out.push('нет поля поиска'); return false; } i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); return true; };
  if (!setQ('')) return out;
  if (rows().length !== 3) out.push('старт без поиска: строк ' + rows().length + ' ≠ 3');
  const grp = qa('.lbl-grp').find(g => g.querySelector('.lbl-grp__name') && g.querySelector('.lbl-grp__name').textContent.trim() === 'Заготовки цеха');
  if (!grp) return out.concat(['нет группы «Заготовки цеха»']);
  grp.querySelector('.lbl-grp__head').click();
  if (qa('.lbl-grp.is-collapsed').length !== 1) out.push('группа не свернулась: свёрнутых ' + qa('.lbl-grp.is-collapsed').length);
  if (rows().length !== 2) out.push('после сворачивания строк ' + rows().length + ' ≠ 2');
  setQ('соу');
  if (qa('.lbl-grp.is-collapsed').length !== 0) out.push('поиск не раскрыл свёрнутую группу: свёрнутых ' + qa('.lbl-grp.is-collapsed').length);
  if (rows().length !== 3) out.push('поиск при свёрнутой группе: строк ' + rows().length + ' ≠ 3');
  const x = q('.lbl-search__x');
  if (!x) return out.concat(['нет крестика очистки']);
  x.click();
  if (qa('.lbl-grp.is-collapsed').length !== 1) out.push('после очистки поиска свёрнутость группы не вернулась: свёрнутых ' + qa('.lbl-grp.is-collapsed').length);
  if (rows().length !== 2) out.push('после очистки поиска строк ' + rows().length + ' ≠ 2');
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-barcode-variant', severity: 'error', onlyStates: ['lbl-barcode'],
  title: 'Предупреждение о штрихкоде не переносится на другой вариант; повторный тап по выбранному варианту не сбрасывает значения',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const click = (s) => { const e = q(s); if (!e) { out.push('нет ' + s); return false; } e.click(); return true; };
  window.DSReviewState('lbl-barcode');
  await sleep(60);
  if (!click('[data-lbl="barcode-cancel"]')) return out;
  if (has('.lbl-dlg')) return out.concat(['диалог не закрылся по «Отменить»']);
  click('[data-lbl="var"][data-id="big"]');
  const cv = () => qa('.lbl-input .ds-input__field').map(e => e.textContent.trim()).join('/');
  if (cv() !== '3/2') out.push('повторный тап по выбранному варианту сбросил значения: ' + cv());
  click('.lbl-print');
  if (!q('.lbl-dlg')) out.push('на варианте с непригодным штрихкодом предупреждение не показано повторно');
  else { const c = q('[data-lbl="barcode-cancel"]'); if (c) c.click(); }
  click('[data-lbl="var"][data-id="v1"]');
  if (cv() !== '1/1') out.push('смена варианта не сбросила значения: ' + cv());
  click('.lbl-print');
  if (q('.lbl-dlg')) out.push('предупреждение о штрихкоде перенеслось на другой вариант печати');
  if (!q('.lbl-spin')) out.push('печать другого варианта не началась (нет «Отправка…»)');
  window.DSReviewState('lbl-barcode');
  await sleep(60);
  click('[data-lbl="barcode-cancel"]');
  click('[data-lbl="var"][data-id="v1"]');
  click('[data-lbl="var"][data-id="big"]');
  click('.lbl-print');
  if (!q('.lbl-dlg')) out.push('при возврате к варианту с непригодным штрихкодом предупреждение не показано');
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-neworder', severity: 'error', onlyStates: ['lbl-neworder'],
  title: 'Новый заказ виден и в карточке позиции: баннер сохраняется при переходе в карточку и обратно',
  expr: `(() => { ${PRE}
  const pick = q('[data-lbl="pick"][data-id="pesto"]');
  if (!pick) return ['нет строки «Соус песто»'];
  pick.click();
  if (!has('.lbl-detail')) return out.concat(['карточка не открылась']);
  if (!has('.lbl-banner--new')) out.push('в карточке позиции нет баннера нового заказа');
  q('[data-lbl="back"]').click();
  if (!has('.lbl-catalog')) return out.concat(['не вернулись в каталог']);
  if (!has('.lbl-banner--new')) out.push('после возврата в каталог баннер пропал');
  return out;
})()`
});

export default {
  states: ALL_STATES,
  widths: [1440],
  settle: 700,
  checks,
  screens: [
    { name: 'base', state: 'base', width: 1440, height: 900 },
    { name: 'base-head', state: 'base-head', width: 1440, height: 900 },
    { name: 'base-off', state: 'base-off', width: 1440, height: 900 },
    { name: 'lbl-catalog', state: 'lbl-catalog', width: 1440, height: 900 },
    { name: 'lbl-filter', state: 'lbl-filter', width: 1440, height: 900 },
    { name: 'lbl-search', state: 'lbl-search', width: 1440, height: 900 },
    { name: 'lbl-search-empty', state: 'lbl-search-empty', width: 1440, height: 900 },
    { name: 'lbl-variants', state: 'lbl-variants', width: 1440, height: 900 },
    { name: 'lbl-qty-base', state: 'lbl-qty-base', width: 1440, height: 900 },
    { name: 'lbl-pack-tirage', state: 'lbl-pack-tirage', width: 1440, height: 900 },
    { name: 'lbl-invalid', state: 'lbl-invalid', width: 1440, height: 900 },
    { name: 'lbl-sending', state: 'lbl-sending', width: 1440, height: 900 },
    { name: 'lbl-ok', state: 'lbl-ok', width: 1440, height: 900 },
    { name: 'lbl-fail', state: 'lbl-fail', width: 1440, height: 900 },
    { name: 'lbl-barcode', state: 'lbl-barcode', width: 1440, height: 900 },
    { name: 'lbl-neworder', state: 'lbl-neworder', width: 1440, height: 900 },
    { name: 'story', state: 'story', width: 1440, height: 900 }
  ]
};
