// Рецепт проверок прототипа PB-8407 «Печать этикеток» (KDS/Labels/kds-labels.html)
// Запуск: node tools/proto-verify.mjs --file ProtoApp-Draft/KDS/Labels/kds-labels.html \
//   --states ... --widths 1440 --recipe <этот файл> --json ... --shots ...
const LBL_STATES = [
  'lbl-catalog', 'lbl-all', 'lbl-types', 'lbl-search', 'lbl-search-article', 'lbl-search-empty',
  'lbl-long', 'lbl-single', 'lbl-variants', 'lbl-qty-base', 'lbl-qty-11', 'lbl-pack', 'lbl-pack-tirage',
  'lbl-invalid', 'lbl-invalid-tirage', 'lbl-sending', 'lbl-ok', 'lbl-fail', 'lbl-barcode',
  'lbl-noprinter', 'lbl-neworder', 'lbl-neworder-card'
];
const ALL_STATES = ['base', 'base-head', 'base-off', 'base-personal', ...LBL_STATES, 'lbl-closed', 'icons', 'story'];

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
  title: 'Размеры: сегменты 48, поиск 48, чипы 32, группы 48, строки/варианты 52, поля 52, быстрые 48, кнопки 48, счётчик 32, крестик 32',
  expr: `(() => { ${PRE}
  const exp = [['.lbl-seg', 48], ['.lbl-search', 48], ['.lbl-chip', 32], ['.lbl-grp__head', 48], ['.lbl-row', 52],
    ['.lbl-var', 52], ['.lbl-fieldwrap', 52], ['.lbl-qk', 48], ['.lbl-print', 48], ['.lbl-live', 32], ['.lbl-btn', 48]];
  exp.forEach(([sel, want]) => qa('.lbl-pop ' + sel).forEach(el => {
    if (!el.getClientRects().length) return;
    const h = Math.round(el.getBoundingClientRect().height);
    if (h !== want) out.push(sel + ' высота ' + h + ' ≠ ' + want);
  }));
  qa('.lbl-pop .lbl-banner').forEach(el => { const h = Math.round(el.getBoundingClientRect().height); if (h < 40) out.push('.lbl-banner высота ' + h + ' < 40'); });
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
  const tags = ['pick', 'grp', 'var', 'qk', 'mode', 'type', 'print', 'close', 'clear', 'back', 'barcode-ok', 'barcode-cancel'];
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
  onlyStates: ['lbl-single', 'lbl-variants', 'lbl-qty-base', 'lbl-qty-11', 'lbl-pack', 'lbl-pack-tirage', 'lbl-invalid', 'lbl-invalid-tirage', 'lbl-sending', 'lbl-barcode', 'lbl-fail', 'lbl-noprinter', 'lbl-neworder-card'],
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
  if (selRow && getComputedStyle(selRow).boxShadow.indexOf('rgb(255, 171, 64)') < 0) out.push('выбранная строка без рамки #ffab40: ' + getComputedStyle(selRow).boxShadow);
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
    if (has('.lbl-pop')) out.push('окно печати открыто при выключенной настройке');
    if (has('[data-lbl="open"]')) out.push('вход «Этикетки» есть при выключенной настройке');
    if (qa('.kds-board > *').length < 1) out.push('нет карточек заказов');`,
  'base-personal': `
    if (has('.lbl-pop')) out.push('окно печати открыто в персональной работе без доступа');
    if (has('[data-lbl="open"]')) out.push('вход «Этикетки» есть в персональной работе без доступа');
    if (qa('.kds-board > *').length < 1) out.push('нет карточек заказов');`,
  'lbl-closed': `
    if (has('.lbl-pop')) out.push('окно печати открыто в состоянии lbl-closed');
    if (!has('.kds-footer__right [data-lbl="open"]')) out.push('нет входа «Этикетки» в подвале');`,
  'lbl-catalog': `
    if (T('.lbl-pop__title') !== 'Этикетки') out.push('заголовок окна: ' + T('.lbl-pop__title'));
    if (T('.lbl-live') !== 'Заказов: 34') out.push('счётчик: ' + T('.lbl-live'));
    if (!q('.lbl-iconbtn[aria-label="Закрыть окно и вернуться к заказам"]')) out.push('нет крестика с aria-label закрытия');
    if (T('.lbl-mode').indexOf('В продаже') < 0 || T('.lbl-mode').indexOf('Вся номенклатура') < 0) out.push('сегменты режима: ' + T('.lbl-mode'));
    const segOn = q('.lbl-seg.is-on');
    if (!segOn || segOn.getAttribute('data-mode') !== 'sale') out.push('активен не режим «В продаже»');
    if (T('.lbl-toolhint') !== 'Только позиции меню отделения') out.push('подпись режима: ' + T('.lbl-toolhint'));
    if (qa('.lbl-chip__t').map(e => e.textContent.trim()).join('|') !== 'Блюда|Модификаторы|Заготовки|Продукты/товары') out.push('чипы: ' + qa('.lbl-chip__t').map(e => e.textContent.trim()).join('|'));
    if (qa('.lbl-chip__n').map(e => e.textContent.trim()).join('|') !== '1|0|0|1') out.push('счётчики в чипах: ' + qa('.lbl-chip__n').map(e => e.textContent.trim()).join('|'));
    if (has('.lbl-chip.is-on') || has('.lbl-chip.is-off')) out.push('при «выбраны все» чипы должны быть нейтральными (без жёлтого)');
    if (!has('.lbl-filters .lbl-mode') || !has('.lbl-filters .lbl-chips') || !has('.lbl-pop__titlerow .lbl-search')) out.push('раскладка: поиск в шапке, режим и чипы в ряду фильтров');
    if (q('.lbl-filters') && q('.lbl-filters').scrollWidth > q('.lbl-filters').clientWidth + 1) out.push('ряд фильтров переполнен по ширине');
    const rowEl = q('.lbl-pop__titlerow');
    const hk = ['.lbl-pop__title', '.lbl-search', '.lbl-live', '.lbl-iconbtn'].map(s => q(s) ? q(s).getBoundingClientRect() : null);
    if (hk.some(k => !k)) out.push('в шапке нет одного из элементов: заголовок/поиск/счётчик/крестик');
    else {
      for (let i = 0; i < hk.length - 1; i++) if (hk[i].right > hk[i + 1].left + 1) out.push('элементы шапки перекрываются: ' + i + '→' + (i + 1));
      if (hk[3].right > rowEl.getBoundingClientRect().right + 1) out.push('крестик выходит за шапку');
      if (hk[1].width < 200) out.push('поле поиска в шапке уже 200 px: ' + Math.round(hk[1].width));
    }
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
    if (has('.lbl-print')) out.push('кнопка «Печать» видна без выбранной позиции');
    if (rows().join(' ').indexOf('бешамель') >= 0) out.push('заготовка видна в «В продаже»');`,
  'lbl-all': `
    if (T('.lbl-seg.is-on') !== 'Вся номенклатура') out.push('активный режим: ' + T('.lbl-seg.is-on'));
    if (T('.lbl-toolhint') !== 'Вся номенклатура отделения') out.push('подпись режима: ' + T('.lbl-toolhint'));
    if (rows().join('|') !== 'Соус песто|Соус бешамель|Соус чили') out.push('строки: ' + rows().join('|'));
    if (qa('.lbl-grp__name').map(e => e.textContent.trim()).join('|') !== 'Соусы и заправки|Заготовки цеха|Горячие блюда') out.push('группы: ' + qa('.lbl-grp__name').map(e => e.textContent.trim()).join('|'));
    if (qa('.lbl-row__sub').map(e => e.textContent.trim())[1] !== '000201 · заготовка') out.push('подпись заготовки: ' + qa('.lbl-row__sub').map(e => e.textContent.trim())[1]);
    if (qa('.lbl-chip__n').map(e => e.textContent.trim()).join('|') !== '1|0|1|1') out.push('счётчики в чипах: ' + qa('.lbl-chip__n').map(e => e.textContent.trim()).join('|'));`,
  'lbl-types': `
    if (qa('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(',') !== 'prep') out.push('активные типы: ' + qa('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(','));
    if (qa('.lbl-chip.is-off').length !== 3) out.push('снятых типов ' + qa('.lbl-chip.is-off').length + ' ≠ 3');
    const tip = q('.kds-tip');
    if (!tip || getComputedStyle(tip).display !== 'block') out.push('подсказка .kds-tip не показана');
    else if (tip.textContent.trim() !== 'Хотя бы один тип должен остаться выбранным') out.push('текст подсказки: ' + tip.textContent.trim());
    if (rows().join('|') !== 'Соус бешамель') out.push('строки: ' + rows().join('|'));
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
    if (qa('.lbl-grp__n').map(e => e.textContent.trim()).join('|') !== '1|1|1') out.push('счётчики групп: ' + qa('.lbl-grp__n').map(e => e.textContent.trim()).join('|'));`,
  'lbl-search-article': `
    const inp = q('.lbl-search__input');
    if (!inp || inp.value !== '000123') out.push('значение поиска: ' + (inp ? inp.value : 'нет поля'));
    if (rows().join('|') !== 'Соус песто') out.push('строки: ' + rows().join('|'));`,
  'lbl-search-empty': `
    if (rows().length !== 0) out.push('строки не пусты: ' + rows().join('|'));
    if (T('.lbl-empty__t') !== 'Ничего не найдено') out.push('заголовок пустого: ' + T('.lbl-empty__t'));
    if (T('.lbl-empty__s') !== 'Измените запрос или отбор') out.push('подпись пустого: ' + T('.lbl-empty__s'));
    if (q('.lbl-search__input').value !== 'пицца') out.push('поиск сброшен: ' + q('.lbl-search__input').value);
    if (qa('.lbl-chip.is-on').length || qa('.lbl-chip.is-off').length) out.push('отбор типов сброшен (чипы не нейтральные)');
    if (T('.lbl-seg.is-on') !== 'Вся номенклатура') out.push('режим сброшен: ' + T('.lbl-seg.is-on'));`,
  'lbl-long': `
    const LN = 'Соус песто с кедровыми орехами, базиликом, сыром пармезан, чесноком, оливковым маслом и лимонным соком по классическому рецепту';
    const n = q('.lbl-row__name');
    if (!n) out.push('нет строки');
    else {
      if (n.textContent.trim() !== LN) out.push('имя: ' + n.textContent.trim());
      if (n.getAttribute('data-full')) out.push('у имени строки остался data-full — тап показывает подсказку вместо карточки');
      if (n.scrollWidth <= n.clientWidth) out.push('нет обрезки многоточием (scrollWidth ' + n.scrollWidth + ' ≤ clientWidth ' + n.clientWidth + ')');
      if (getComputedStyle(n).textOverflow !== 'ellipsis') out.push('text-overflow: ' + getComputedStyle(n).textOverflow);
      n.click();
      if (has('.lbl-catalog') || !has('.lbl-detail')) out.push('тап по длинному названию не открыл карточку позиции');
      const ttl = q('.lbl-pop__title');
      if (!ttl) out.push('нет заголовка карточки');
      else {
        if (ttl.textContent.trim() !== LN) out.push('заголовок карточки: ' + ttl.textContent.trim().slice(0, 40));
        if (ttl.getAttribute('data-full') !== LN) out.push('у заголовка карточки нет data-full с полным именем');
        if (ttl.scrollWidth <= ttl.clientWidth) out.push('заголовок карточки без обрезки многоточием (scrollWidth ' + ttl.scrollWidth + ' ≤ clientWidth ' + ttl.clientWidth + ')');
        ttl.click();
        const tip = q('.kds-tip');
        if (!tip) out.push('нет .kds-tip');
        else {
          if (getComputedStyle(tip).display !== 'block') out.push('.kds-tip не показан по тапу по заголовку');
          if (tip.textContent.trim() !== LN) out.push('текст .kds-tip: ' + tip.textContent.trim().slice(0, 40));
        }
      }
    }`,
  'lbl-single': `
    if (T('.lbl-pop__title') !== 'Соус чили') out.push('заголовок карточки: ' + T('.lbl-pop__title'));
    if (!has('.lbl-back[data-lbl="back"]')) out.push('нет кнопки «Назад»');
    if (has('.lbl-catalog')) out.push('каталог виден в карточке позиции');
    if (has('.lbl-search__input')) out.push('поиск виден в карточке позиции');
    if (qa('.lbl-var').length !== 1) out.push('вариантов ' + qa('.lbl-var').length + ' ≠ 1');
    const v = q('.lbl-var.is-sel');
    if (!v || T('.lbl-var.is-sel .lbl-var__name') !== 'Базовая единица') out.push('автовыбор варианта не сработал');
    if (T('.lbl-var__sub') !== '1 порция · без штрихкода') out.push('подпись варианта: ' + T('.lbl-var__sub'));
    if (T('.lbl-pos__sub') !== '000301 · блюдо · Горячие блюда') out.push('подпись позиции: ' + T('.lbl-pos__sub'));
    if (qa('.lbl-sec').map(e => e.textContent.trim()).join('|').indexOf('Количество на этикетке') < 0) out.push('нет секции «Количество на этикетке»');
    if (qa('.lbl-qk').map(e => e.textContent.trim()).join('|') !== '0,25|0,5|0,75|1|1,5|2') out.push('быстрые значения: ' + qa('.lbl-qk').map(e => e.textContent.trim()).join('|'));
    if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 1 порция') out.push('итог: ' + T('.lbl-sum'));
    if (!has('.lbl-print') || q('.lbl-print').disabled) out.push('«Печать» недоступна');`,
  'lbl-variants': `
    if (T('.lbl-pop__title') !== 'Соус песто') out.push('заголовок карточки: ' + T('.lbl-pop__title'));
    if (!has('.lbl-back[data-lbl="back"]')) out.push('нет кнопки «Назад»');
    if (qa('.lbl-var').length !== 4) out.push('вариантов ' + qa('.lbl-var').length + ' ≠ 4');
    if (has('.lbl-var.is-sel')) out.push('вариант выбран до нажатия');
    if (qa('.lbl-var__name').map(e => e.textContent.trim()).join('|') !== 'Базовая единица|фасовка 1 шт.|пакет малый|пакет большой') out.push('варианты: ' + qa('.lbl-var__name').map(e => e.textContent.trim()).join('|'));
    if (qa('.lbl-var__sub').map(e => e.textContent.trim()).join('|') !== '1 шт. · без штрихкода|1 шт. · 2110003000018|5 шт. · 2110003000025|10 шт. · 2110003000032') out.push('подписи вариантов: ' + qa('.lbl-var__sub').map(e => e.textContent.trim()).join('|'));
    if (T('.lbl-hint') !== 'Выберите вариант печати') out.push('подсказка: ' + T('.lbl-hint'));
    if (has('.lbl-field')) out.push('поля видны без выбранного варианта');
    if (has('.lbl-qk')) out.push('быстрые значения видны без выбранного варианта');
    if (!q('.lbl-print') || !q('.lbl-print').disabled) out.push('«Печать» активна без варианта');
    if (T('.lbl-pos__sub') !== '000123 · продукт · Соусы и заправки') out.push('подпись позиции: ' + T('.lbl-pos__sub'));`,
  'lbl-qty-base': `
    if (T('.lbl-var.is-sel .lbl-var__name') !== 'Базовая единица') out.push('выбран вариант: ' + T('.lbl-var.is-sel .lbl-var__name'));
    if (T('.lbl-var.is-sel .lbl-var__sub') !== '1 шт. · без штрихкода') out.push('подпись выбранного: ' + T('.lbl-var.is-sel .lbl-var__sub'));
    if (qa('.lbl-sec').map(e => e.textContent.trim()).join('|').indexOf('Количество на этикетке') < 0) out.push('нет секции «Количество на этикетке»');
    if (T('.lbl-hint') !== 'От 0,001 до 999,999, не более трёх знаков') out.push('подсказка поля: ' + T('.lbl-hint'));
    if (T('.lbl-field__unit') !== 'шт.') out.push('единица у поля: ' + T('.lbl-field__unit'));
    if (q('.lbl-field').getAttribute('inputmode') !== 'decimal') out.push('inputmode: ' + q('.lbl-field').getAttribute('inputmode'));
    if (qa('.lbl-qk').map(e => e.textContent.trim()).join('|') !== '0,25|0,5|0,75|1|1,5|2') out.push('быстрые значения: ' + qa('.lbl-qk').map(e => e.textContent.trim()).join('|'));
    if (T('.lbl-qk.is-on') !== '1') out.push('активное быстрое значение: ' + T('.lbl-qk.is-on'));
    if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 1 шт.') out.push('итог: ' + T('.lbl-sum'));
    if (q('.lbl-print').disabled) out.push('«Печать» недоступна при валидных данных');`,
  'lbl-qty-11': `
    if (T('.lbl-var.is-sel .lbl-var__name') !== 'фасовка 1 шт.') out.push('выбран вариант: ' + T('.lbl-var.is-sel .lbl-var__name'));
    if (T('.lbl-var.is-sel .lbl-var__sub') !== '1 шт. · 2110003000018') out.push('подпись выбранного: ' + T('.lbl-var.is-sel .lbl-var__sub'));
    if (qa('.lbl-sec').map(e => e.textContent.trim()).join('|').indexOf('Количество на этикетке') < 0) out.push('нет секции «Количество на этикетке»');
    if (qa('.lbl-qk').length !== 6) out.push('быстрых значений ' + qa('.lbl-qk').length + ' ≠ 6');
    if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 1 шт.') out.push('итог: ' + T('.lbl-sum'));`,
  'lbl-pack': `
    if (T('.lbl-var.is-sel .lbl-var__name') !== 'пакет большой') out.push('выбран вариант: ' + T('.lbl-var.is-sel .lbl-var__name'));
    if (T('.lbl-var.is-sel .lbl-var__sub') !== '10 шт. · 2110003000032') out.push('подпись выбранного: ' + T('.lbl-var.is-sel .lbl-var__sub'));
    if (qa('.lbl-sec').map(e => e.textContent.trim()).join('|').indexOf('Число фасовок') < 0) out.push('нет секции «Число фасовок»');
    if (T('.lbl-hint') !== '1 фасовка = 10 шт.') out.push('подсказка поля: ' + T('.lbl-hint'));
    if (q('.lbl-field').getAttribute('inputmode') !== 'numeric') out.push('inputmode: ' + q('.lbl-field').getAttribute('inputmode'));
    if (has('.lbl-qk')) out.push('быстрые значения у фасовки');
    if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 1 фасовка (10 шт.)') out.push('итог: ' + T('.lbl-sum'));`,
  'lbl-pack-tirage': `
    const f = qa('.lbl-field');
    if (f.length !== 2) out.push('полей ' + f.length + ' ≠ 2');
    if (f[0].value !== '3') out.push('число фасовок: ' + f[0].value);
    if (f[1].value !== '2') out.push('тираж: ' + f[1].value);
    if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог: ' + T('.lbl-sum'));
    if (q('.lbl-print').disabled) out.push('«Печать» недоступна');
    if (has('.lbl-err')) out.push('ошибка при валидных данных: ' + T('.lbl-err'));`,
  'lbl-invalid': `
    if (T('.lbl-err') !== 'Не более трёх знаков после запятой') out.push('ошибка: ' + T('.lbl-err'));
    if (q('.lbl-field').value !== '0,0005') out.push('значение поля: ' + q('.lbl-field').value);
    if (qa('.lbl-field.is-err').length !== 1) out.push('поле без красной рамки');
    if (has('.lbl-sum')) out.push('итог показан при ошибке');
    if (!q('.lbl-print').disabled) out.push('«Печать» активна при ошибке');
    if (getComputedStyle(q('.lbl-err')).color !== 'rgb(255, 82, 82)') out.push('цвет ошибки: ' + getComputedStyle(q('.lbl-err')).color);`,
  'lbl-invalid-tirage': `
    if (T('.lbl-err') !== 'Введите целое число от 1 до 99') out.push('ошибка: ' + T('.lbl-err'));
    if (qa('.lbl-field.is-err').length !== 1) out.push('поле без красной рамки');
    if (q('.lbl-field.is-err').value !== '100') out.push('поле ошибки не тираж');
    if (has('.lbl-sum')) out.push('итог показан при ошибке');
    if (!q('.lbl-print').disabled) out.push('«Печать» активна при ошибке');`,
  'lbl-sending': `
    if (!q('.lbl-spin')) out.push('нет спиннера');
    if (T('.lbl-print') !== 'Отправка…') out.push('текст кнопки: ' + T('.lbl-print'));
    if (!q('.lbl-print').disabled) out.push('«Печать» активна во время отправки');
    if (qa('.lbl-field[disabled]').length !== 2) out.push('поля не заблокированы: ' + qa('.lbl-field[disabled]').length);
    if (qa('.lbl-qk[disabled]').length) out.push('быстрые значения активны');
    if (!has('.lbl-pop')) out.push('окно закрылось при отправке');
    if (!q('.lbl-var.is-sel')) out.push('выбранный вариант пропал');`,
  'lbl-ok': `
    if (T('.lbl-banner--ok') !== 'Задание принято в очередь печати') out.push('баннер: ' + T('.lbl-banner--ok'));
    if (getComputedStyle(q('.lbl-banner--ok .material-icons')).color !== 'rgb(20, 180, 86)') out.push('иконка баннера: ' + getComputedStyle(q('.lbl-banner--ok .material-icons')).color);
    if (!q('.lbl-catalog > .lbl-banner--ok')) out.push('баннер успеха не над списком каталога');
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
    if (T('.lbl-var.is-sel .lbl-var__name') !== 'пакет большой') out.push('вариант не сохранён');
    const f = qa('.lbl-field');
    if (f[0].value !== '3' || f[1].value !== '2') out.push('значения не сохранены: ' + f[0].value + '/' + f[1].value);
    if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог: ' + T('.lbl-sum'));
    if (q('.lbl-print').disabled) out.push('«Печать» недоступна для повтора');`,
  'lbl-barcode': `
    if (!has('.lbl-dlg')) return out.concat(['нет диалога .lbl-dlg']);
    if (T('.lbl-dlg__title') !== 'Штрихкод недоступен') out.push('заголовок: ' + T('.lbl-dlg__title'));
    if (T('.lbl-dlg__text') !== 'Штрихкод этикетки нельзя корректно использовать или сформировать. Продолжить печать без штрихкода?') out.push('текст: ' + T('.lbl-dlg__text'));
    if (qa('.lbl-dlg__btns .lbl-btn').map(e => e.textContent.trim()).join('|') !== 'Отменить|Продолжить без штрихкода') out.push('кнопки: ' + qa('.lbl-dlg__btns .lbl-btn').map(e => e.textContent.trim()).join('|'));
    const d = q('.lbl-dlg').getBoundingClientRect(), p = q('.lbl-pop').getBoundingClientRect();
    if (Math.round(d.width) !== 440) out.push('ширина диалога ' + Math.round(d.width) + ' ≠ 440');
    const cx = Math.round(d.left + d.width / 2 - (p.left + p.width / 2)), cy = Math.round(d.top + d.height / 2 - (p.top + p.height / 2));
    if (Math.abs(cx) > 1 || Math.abs(cy) > 1) out.push('диалог не по центру окна: ' + cx + ',' + cy);
    const wrap = q('.lbl-dlgwrap');
    if (getComputedStyle(wrap).backgroundColor !== 'rgba(0, 0, 0, 0.55)') out.push('фон диалога: ' + getComputedStyle(wrap).backgroundColor);`,
  'lbl-noprinter': `
    if (T('.lbl-banner--warn') !== 'Принтер этикеток не настроен или недоступен. Задание в очередь не поставлено. Обратитесь к администратору.') out.push('баннер: ' + T('.lbl-banner--warn'));
    if (!has('.lbl-banner--warn .material-icons')) out.push('нет иконки warning');
    if (q('.lbl-print').disabled) out.push('«Печать» недоступна после сообщения о принтере');`,
  'lbl-neworder': `
    if (T('.lbl-banner--new') !== 'Новый заказ №1029 · 3 блюда — экран продолжает обновляться') out.push('баннер: ' + T('.lbl-banner--new'));
    if (!has('.lbl-live.is-new')) out.push('счётчик не в состоянии is-new');
    if (!has('.lbl-pop')) out.push('окно закрылось при новом заказе');
    if (!has('.lbl-pop .lbl-catalog')) out.push('каталог пропал');`,
  'lbl-neworder-card': `
    if (T('.lbl-banner--new') !== 'Новый заказ №1029 · 3 блюда — экран продолжает обновляться') out.push('баннер в карточке: ' + T('.lbl-banner--new'));
    if (!q('.lbl-pop__head .lbl-banner--new')) out.push('баннер нового заказа не в шапке карточки');
    if (!has('.lbl-live.is-new')) out.push('счётчик не в состоянии is-new');
    if (!has('.lbl-detail')) out.push('карточка позиции не открыта');
    if (T('.lbl-pop__title') !== 'Соус песто') out.push('заголовок карточки: ' + T('.lbl-pop__title'));
    if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог: ' + T('.lbl-sum'));
    const f = qa('.lbl-field');
    if (f.length !== 2 || f[0].value !== '3' || f[1].value !== '2') out.push('значения не сохранены при новом заказе');
    if (q('.lbl-print').disabled) out.push('«Печать» недоступна при новом заказе');`,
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
    if (!document.querySelectorAll('.dsr-bar .kds-show-bar button').length) out.push('кнопки управления не отрисованы');`,
  'icons': `
    if (!has('.kds-posters')) return out.concat(['нет постера .kds-posters']);
    const cells = qa('.kds-poster__cell');
    if (cells.length !== 12) out.push('ячеек постера ' + cells.length + ' ≠ 12');
    const subs = cells.map(c => { const s = c.querySelector('.kds-poster__sub'); return s ? s.textContent.replace(/\\s+/g, ' ').trim() : ''; });
    const noMark = subs.filter(s => s.indexOf('кандидат, не утверждена') < 0);
    if (noMark.length) out.push('без пометки «кандидат, не утверждена»: ' + noMark.length);
    const ico = qa('.kds-poster__ico');
    if (ico.length !== 12) out.push('иконок ' + ico.length + ' ≠ 12');
    const raw = ico.filter(el => (el.textContent || '').trim().length > 0);
    if (raw.length) out.push('иконки не из набора ДС (лигатуры): ' + raw.map(e => e.textContent.trim()).join(', '));
    const note = T('.kds-posters__note');
    if (!note || note.indexOf('кандидаты, не утверждены') < 0) out.push('нет примечания постера: ' + note);
    if (has('.lbl-pop')) out.push('окно печати на постере');
    if (document.querySelectorAll('.kds-posters .kds-poster').length !== 4) out.push('рядов постера ' + document.querySelectorAll('.kds-posters .kds-poster').length + ' ≠ 4');`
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
  title: 'layouts.js: 29 шагов, номера 1..29, ключи = 29 состояний SCREENS',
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
  if (steps.length !== 29) out.push('шагов ' + steps.length + ' ≠ 29');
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
  title: 'Сценарий: режим → отбор (последний тип) → поиск → группа → позиция → вариант → значения → печать → закрытие/открытие',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const click = (s) => { const e = q(s); if (!e) { out.push('нет ' + s); return false; } e.click(); return true; };
  const qa2 = (s) => qa('.lbl-pop ' + s);
  if (!click('[data-lbl="mode"][data-mode="all"]')) return out;
  if (qa2('.lbl-row').length !== 3) out.push('«Вся номенклатура»: строк ' + qa2('.lbl-row').length + ' ≠ 3');
  click('[data-lbl="type"][data-type="dish"]');
  if (qa2('.lbl-chip.is-on').length !== 3) out.push('отбор: активных чипов ' + qa2('.lbl-chip.is-on').length + ' ≠ 3');
  if (qa2('.lbl-chip.is-off').map(e => e.getAttribute('data-type')).join(',') !== 'dish') out.push('снятый тип не один/не тот: ' + qa2('.lbl-chip.is-off').map(e => e.getAttribute('data-type')).join(','));
  if (qa2('.lbl-row').length !== 2) out.push('после снятия «Блюда» строк ' + qa2('.lbl-row').length + ' ≠ 2');
  click('[data-lbl="type"][data-type="mod"]'); click('[data-lbl="type"][data-type="prod"]');
  if (qa2('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(',') !== 'prep') out.push('остался не один тип: ' + qa2('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(','));
  if (qa2('.lbl-chip.is-off').length !== 3) out.push('снятых типов ' + qa2('.lbl-chip.is-off').length + ' ≠ 3');
  if (qa2('.lbl-row').length !== 1) out.push('отбор «Заготовки»: строк ' + qa2('.lbl-row').length + ' ≠ 1');
  click('[data-lbl="type"][data-type="prep"]');
  if (!q('.kds-tip') || getComputedStyle(q('.kds-tip')).display !== 'block' || T('.kds-tip') !== 'Хотя бы один тип должен остаться выбранным') out.push('подсказка последнего типа: ' + (q('.kds-tip') ? getComputedStyle(q('.kds-tip')).display + ' / ' + T('.kds-tip') : 'нет .kds-tip'));
  if (qa2('.lbl-chip.is-on').length !== 1) out.push('последний тип снялся');
  click('[data-lbl="type"][data-type="dish"]'); click('[data-lbl="type"][data-type="mod"]'); click('[data-lbl="type"][data-type="prod"]');
  if (qa2('.lbl-row').length !== 3) out.push('возврат типов: строк ' + qa2('.lbl-row').length + ' ≠ 3');
  if (qa2('.lbl-chip.is-on').length || qa2('.lbl-chip.is-off').length) out.push('после возврата всех типов чипы не нейтральные');
  if (q('.kds-tip') && getComputedStyle(q('.kds-tip')).display === 'block') out.push('подсказка не скрылась после возврата типов');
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
  if (!q('.lbl-print').disabled) out.push('«Печать» активна без варианта');
  click('[data-lbl="var"][data-id="big"]');
  if (!q('.lbl-field[data-lbl="qty"]')) out.push('нет поля «Число фасовок»');
  if (q('.lbl-qk')) out.push('быстрые значения у фасовки');
  let fq = q('[data-lbl="qty"]'); fq.value = '3'; fq.dispatchEvent(new Event('input', { bubbles: true }));
  let ft = q('[data-lbl="tirage"]'); ft.value = '2'; ft.dispatchEvent(new Event('input', { bubbles: true }));
  if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог: ' + T('.lbl-sum'));
  if (q('.lbl-print').disabled) out.push('«Печать» недоступна при валидных данных');
  ft = q('[data-lbl="tirage"]'); ft.value = '100'; ft.dispatchEvent(new Event('input', { bubbles: true }));
  if (T('.lbl-err') !== 'Введите целое число от 1 до 99') out.push('ошибка тиража: ' + T('.lbl-err'));
  if (!q('.lbl-print').disabled) out.push('«Печать» активна при ошибке тиража');
  ft = q('[data-lbl="tirage"]'); ft.value = '2'; ft.dispatchEvent(new Event('input', { bubbles: true }));
  if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог после исправления: ' + T('.lbl-sum'));
  click('[data-lbl="print"]');
  if (!q('.lbl-spin')) out.push('после «Печать» нет «Отправка…»');
  await sleep(1100);
  if (T('.lbl-banner--ok') !== 'Задание принято в очередь печати') out.push('после отправки нет баннера успеха: ' + T('.lbl-banner--ok'));
  if (has('.lbl-detail') || !has('.lbl-catalog')) out.push('после успеха не вернулись в каталог');
  if (qa2('.lbl-chip.is-on').length || qa2('.lbl-chip.is-off').length) out.push('после успеха отбор типов не сохранён: не все типы');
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
  if (qa2('.lbl-chip.is-on').length || qa2('.lbl-chip.is-off').length) out.push('после повторного открытия отбор типов не сброшен');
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
  id: 'lbl-flow-types', severity: 'error', onlyStates: ['lbl-types'],
  title: 'Сценарий: запрет снять последний тип — .kds-tip, авто-скрытие 3 с, повторный запрет',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const tipVisible = () => { const el = q('.kds-tip'); return !!el && getComputedStyle(el).display === 'block'; };
  if (!tipVisible()) out.push('на старте подсказка .kds-tip не показана');
  q('.lbl-chip.is-on').click();
  if (qa('.lbl-chip.is-on').length !== 1) out.push('последний тип снялся: ' + qa('.lbl-chip.is-on').map(e => e.getAttribute('data-type')).join(','));
  if (!tipVisible()) out.push('после повторного тапа подсказка пропала');
  await sleep(3300);
  if (tipVisible()) out.push('подсказка не скрылась через 3 с');
  q('.lbl-chip.is-on').click();
  if (!tipVisible()) out.push('повторный запрет не показал подсказку снова');
  if (T('.kds-tip') !== 'Хотя бы один тип должен остаться выбранным') out.push('текст подсказки: ' + T('.kds-tip'));
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-qty', severity: 'error', onlyStates: ['lbl-qty-base'],
  title: 'Сценарий: выделение при фокусе, быстрые значения, точка/запятая, недопустимые значения, печать → успех',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const setVal = (sel, v) => { const el = q(sel); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
  const RANGE = 'Введите число от 0,001 до 999,999';
  const PREC = 'Не более трёх знаков после запятой';
  let inp = q('[data-lbl="qty"]'); inp.focus();
  inp.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  if (inp.selectionStart !== 0 || inp.selectionEnd !== inp.value.length) out.push('при фокусе значение не выделено: ' + inp.selectionStart + '…' + inp.selectionEnd + ' из ' + inp.value.length);
  const qk = q('.lbl-qk[data-val="0,5"]'); if (!qk) return out.concat(['нет быстрого значения 0,5']);
  qk.click();
  inp = q('[data-lbl="qty"]');
  if (!inp || inp.value !== '0,5') out.push('после быстрого значения поле: ' + (inp ? inp.value : 'нет'));
  if (T('.lbl-qk.is-on') !== '0,5') out.push('активное быстрое значение: ' + T('.lbl-qk.is-on'));
  if (q('[data-lbl="tirage"]').value !== '1') out.push('быстрое значение изменило тираж: ' + q('[data-lbl="tirage"]').value);
  if (q('.lbl-spin')) out.push('быстрое значение запустило печать');
  if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 0,5 шт.') out.push('итог после 0,5: ' + T('.lbl-sum'));
  setVal('[data-lbl="qty"]', '0.75');
  if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 0,75 шт.') out.push('итог при точке: ' + T('.lbl-sum'));
  const bad = [['0', RANGE], ['-1', RANGE], ['1000', RANGE], ['0,0005', PREC], ['', RANGE]];
  for (const [v, msg] of bad) {
    setVal('[data-lbl="qty"]', v);
    if (T('.lbl-err') !== msg) out.push('значение «' + v + '»: ошибка «' + T('.lbl-err') + '» ≠ «' + msg + '»');
    if (!q('.lbl-print').disabled) out.push('значение «' + v + '»: «Печать» активна');
    if (has('.lbl-sum')) out.push('значение «' + v + '»: итог показан');
  }
  setVal('[data-lbl="qty"]', '1,5');
  if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 1,5 шт.') out.push('итог после исправления: ' + T('.lbl-sum'));
  if (q('.lbl-print').disabled) out.push('«Печать» недоступна при валидном 1,5');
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
  id: 'lbl-flow-pack', severity: 'error', onlyStates: ['lbl-pack'],
  title: 'Сценарий: целое число фасовок и тираж — все недопустимые значения, затем валидные 3 и 2',
  expr: `(() => { ${PRE}
  const INT = 'Введите целое число от 1 до 99';
  const setVal = (sel, v) => { const el = q(sel); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
  for (const v of ['0', '100', '2,5', 'abc', '']) {
    setVal('[data-lbl="qty"]', v);
    if (T('.lbl-err') !== INT) out.push('фасовки «' + v + '»: ошибка «' + T('.lbl-err') + '»');
    if (!q('.lbl-print').disabled) out.push('фасовки «' + v + '»: «Печать» активна');
  }
  setVal('[data-lbl="qty"]', '3');
  if (has('.lbl-err')) out.push('фасовки 3: ошибка «' + T('.lbl-err') + '»');
  if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 3 фасовки (30 шт.)') out.push('итог 3 фасовки: ' + T('.lbl-sum'));
  for (const v of ['0', '100', '2,5', '']) {
    setVal('[data-lbl="tirage"]', v);
    if (T('.lbl-err') !== INT) out.push('тираж «' + v + '»: ошибка «' + T('.lbl-err') + '»');
    if (!q('.lbl-print').disabled) out.push('тираж «' + v + '»: «Печать» активна');
  }
  setVal('[data-lbl="tirage"]', '2');
  if (has('.lbl-err')) out.push('тираж 2: ошибка «' + T('.lbl-err') + '»');
  if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог 3×2: ' + T('.lbl-sum'));
  if (q('.lbl-print').disabled) out.push('«Печать» недоступна при 3 и 2');
  if (qa('.lbl-qk').length) out.push('быстрые значения у фасовки: ' + qa('.lbl-qk').length);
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
  if (qa('.lbl-chip.is-on').length || qa('.lbl-chip.is-off').length) out.push('крестик сбросил отбор типов');
  let inp = q('.lbl-search__input'); inp.value = 'нечто'; inp.dispatchEvent(new Event('input', { bubbles: true }));
  if (rows().length !== 0) out.push('нет пустого результата');
  if (!has('.lbl-empty')) out.push('нет сообщения «Ничего не найдено»');
  if (q('.lbl-search__input').value !== 'нечто') out.push('запрос сброшен: ' + q('.lbl-search__input').value);
  if (qa('.lbl-chip.is-on').length || qa('.lbl-chip.is-off').length) out.push('отбор сброшен при пустом результате');
  if (!has('.lbl-pop')) out.push('окно закрылось при пустом результате');
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-all', severity: 'error', onlyStates: ['lbl-all'],
  title: 'Сценарий: «Соус бешамель» → карточка позиции → «Назад» (режим и фильтры сохранены) → смена режима на «В продаже»',
  expr: `(() => { ${PRE}
  const pick = q('[data-lbl="pick"][data-id="besh"]');
  if (!pick) return ['нет строки «Соус бешамель» во «Вся номенклатура»'];
  pick.click();
  if (!has('.lbl-detail')) out.push('тап по позиции не открыл карточку');
  if (T('.lbl-pop__title') !== 'Соус бешамель') out.push('заголовок карточки: ' + T('.lbl-pop__title'));
  if (T('.lbl-pos__sub') !== '000201 · заготовка · Заготовки цеха') out.push('подпись позиции: ' + T('.lbl-pos__sub'));
  if (T('.lbl-var.is-sel .lbl-var__name') !== 'Базовая единица') out.push('единственный вариант не выбран автоматически');
  if (T('.lbl-sum') !== 'К печати: 1 экземпляр · на каждой 1 кг') out.push('итог для бешамеля: ' + T('.lbl-sum'));
  const back = q('[data-lbl="back"]');
  if (!back) return out.concat(['нет кнопки «Назад»']);
  back.click();
  if (!has('.lbl-catalog') || has('.lbl-detail')) out.push('«Назад» не вернул в каталог');
  if (T('.lbl-pop__title') !== 'Этикетки') out.push('заголовок каталога после возврата: ' + T('.lbl-pop__title'));
  if (T('.lbl-seg.is-on') !== 'Вся номенклатура') out.push('режим сброшен: ' + T('.lbl-seg.is-on'));
  if (rows().join('|') !== 'Соус песто|Соус бешамель|Соус чили') out.push('строки после возврата: ' + rows().join('|'));
  if (has('.lbl-print')) out.push('кнопка печати осталась в каталоге');
  q('[data-lbl="mode"][data-mode="sale"]').click();
  if (rows().join('|') !== 'Соус песто|Соус чили') out.push('в «В продаже» строки: ' + rows().join('|'));
  if (T('.lbl-seg.is-on') !== 'В продаже') out.push('режим не переключился: ' + T('.lbl-seg.is-on'));
  return out;
})()`
});

checks.push({
  id: 'lbl-flow-single', severity: 'error', onlyStates: ['lbl-single'],
  title: 'Сценарий: «Соус чили» → «Печать» → успех; баннер гаснет через 4 с',
  expr: `(async () => { ${PRE}
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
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
  const vals = () => (q('[data-lbl="qty"]') ? q('[data-lbl="qty"]').value : 'нет') + '/' + (q('[data-lbl="tirage"]') ? q('[data-lbl="tirage"]').value : 'нет');
  if (!click('[data-lbl="var"][data-id="big"]')) return out;
  if (vals() !== '3/2') out.push('повторный тап по выбранному варианту сбросил значения: ' + vals());
  if (T('.lbl-sum') !== 'К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)') out.push('итог после повторного тапа: ' + T('.lbl-sum'));
  if (T('.lbl-var.is-sel .lbl-var__name') !== 'пакет большой') out.push('выбранный вариант потерялся: ' + T('.lbl-var.is-sel .lbl-var__name'));
  if (!click('[data-lbl="var"][data-id="sm"]')) return out;
  if (vals() !== '1/1') out.push('смена варианта не сбросила значения: ' + vals());
  if (T('.lbl-var.is-sel .lbl-var__name') !== 'пакет малый') out.push('выбран не тот вариант: ' + T('.lbl-var.is-sel .lbl-var__name'));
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
  if (T('.lbl-var.is-sel .lbl-var__name') !== 'пакет большой') out.push('тап по другому варианту во время отправки сменил вариант: ' + T('.lbl-var.is-sel .lbl-var__name'));
  if (q('[data-lbl="qty"]').value !== '3' || q('[data-lbl="tirage"]').value !== '2') out.push('значения изменились во время отправки: ' + q('[data-lbl="qty"]').value + '/' + q('[data-lbl="tirage"]').value);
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
  if (q('[data-lbl="qty"]').value !== '3' || q('[data-lbl="tirage"]').value !== '2') out.push('повторный тап по выбранному варианту сбросил значения: ' + q('[data-lbl="qty"]').value + '/' + q('[data-lbl="tirage"]').value);
  click('.lbl-print');
  if (!q('.lbl-dlg')) out.push('на варианте с непригодным штрихкодом предупреждение не показано повторно');
  else { const c = q('[data-lbl="barcode-cancel"]'); if (c) c.click(); }
  click('[data-lbl="var"][data-id="v1"]');
  if (q('[data-lbl="qty"]').value !== '1' || q('[data-lbl="tirage"]').value !== '1') out.push('смена варианта не сбросила значения: ' + q('[data-lbl="qty"]').value + '/' + q('[data-lbl="tirage"]').value);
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
  title: 'Новый заказ виден и в карточке позиции: баннер и пульсирующий счётчик сохраняются при переходе в карточку и обратно',
  expr: `(() => { ${PRE}
  const pick = q('[data-lbl="pick"][data-id="pesto"]');
  if (!pick) return ['нет строки «Соус песто»'];
  pick.click();
  if (!has('.lbl-detail')) return out.concat(['карточка не открылась']);
  if (!has('.lbl-banner--new')) out.push('в карточке позиции нет баннера нового заказа');
  if (!has('.lbl-live.is-new')) out.push('в карточке счётчик не пульсирует (нет is-new)');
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
    { name: 'lbl-catalog', state: 'lbl-catalog', width: 1440, height: 900 },
    { name: 'lbl-all', state: 'lbl-all', width: 1440, height: 900 },
    { name: 'lbl-types', state: 'lbl-types', width: 1440, height: 900 },
    { name: 'lbl-search', state: 'lbl-search', width: 1440, height: 900 },
    { name: 'lbl-long', state: 'lbl-long', width: 1440, height: 900 },
    { name: 'lbl-variants', state: 'lbl-variants', width: 1440, height: 900 },
    { name: 'lbl-qty-base', state: 'lbl-qty-base', width: 1440, height: 900 },
    { name: 'lbl-pack-tirage', state: 'lbl-pack-tirage', width: 1440, height: 900 },
    { name: 'lbl-invalid', state: 'lbl-invalid', width: 1440, height: 900 },
    { name: 'lbl-sending', state: 'lbl-sending', width: 1440, height: 900 },
    { name: 'lbl-ok', state: 'lbl-ok', width: 1440, height: 900 },
    { name: 'lbl-fail', state: 'lbl-fail', width: 1440, height: 900 },
    { name: 'lbl-barcode', state: 'lbl-barcode', width: 1440, height: 900 },
    { name: 'lbl-noprinter', state: 'lbl-noprinter', width: 1440, height: 900 },
    { name: 'lbl-neworder', state: 'lbl-neworder', width: 1440, height: 900 },
    { name: 'lbl-neworder-card', state: 'lbl-neworder-card', width: 1440, height: 900 },
    { name: 'icons', state: 'icons', width: 1440, height: 900 },
    { name: 'story', state: 'story', width: 1440, height: 900 }
  ]
};
