/* Документы · Счета и проводки — переходы-мосты документ ↔ проводки (PB-4641).
   Состояния: ?state=doc|docmenu|postings|empty|norights|story; панель ревью — событие dsreview:state. */
(function () {
  'use strict';

  /* Иконка кнопки/пункта «Счета и проводки» — кандидат из ТЗ (account_balance_wallet);
     согласовать на приёмке (другие кандидаты — receipt_long, moving). */
  var POSTINGS_ICON = 'account_balance_wallet';

  /* Типы-исключения: у проведённого документа этих типов кнопки в шапке нет — пункт «Счета и проводки»
     в меню ⋮ (паттерн «История событий документа», вики 129650523; ТЗ). */
  var EXCEPTION_TYPES = { 'expense-invoice': 1, 'inventory': 1, 'service-provision': 1 };

  /* Документы демо. ПН № 510108 — из ТЗ (3 проводки); РН № 510057 — тип-исключение (состояние docmenu,
     2 вымышленные строки проводок по образцу базы); ПН № 510090 — документ без проводок (состояние empty). */
  var DOCS = {
    pn: {
      headerType: 'purchase-invoice',
      typeLabel: 'Приходная накладная',
      number: '510108',
      details: [
        { kind: 'input', label: 'Дата', value: '14.12.2026' },
        { kind: 'input', label: 'Номер документа', value: '510108' },
        { kind: 'select', label: 'Поставщик', value: 'ООО «Кофе Трейд»', required: true },
        { kind: 'select', label: 'Склад', value: 'Основной склад', required: true }
      ]
    },
    rn: {
      headerType: 'expense-invoice',
      typeLabel: 'Расходная накладная',
      number: '510057',
      details: [
        { kind: 'input', label: 'Дата', value: '01.06.2026' },
        { kind: 'input', label: 'Номер документа', value: '510057' },
        { kind: 'select', label: 'Склад', value: 'Склад Авроры_211', required: true },
        { kind: 'select', label: 'Получатель', value: 'vp26' }
      ]
    },
    pnEmpty: {
      headerType: 'purchase-invoice',
      typeLabel: 'Приходная накладная',
      number: '510090',
      details: [
        { kind: 'input', label: 'Дата', value: '09.02.2026' },
        { kind: 'input', label: 'Номер документа', value: '510090' },
        { kind: 'select', label: 'Поставщик', value: 'ООО «Молочный дом»', required: true },
        { kind: 'select', label: 'Склад', value: 'Основной склад', required: true }
      ]
    }
  };

  /* Колонки таблицы проводок — из Figma «Финансы» (стр. «Счета и проводки», «Table header_План счетов»),
     состав и порядок 1:1 (14 колонок). */
  var COLS = [
    { key: 'accDate',    title: 'Учётная дата',     cls: 'c-accdate' },
    { key: 'postDate',   title: 'Дата проводки',    cls: 'c-postdate' },
    { key: 'type',       title: 'Тип',              cls: 'c-ptype' },
    { key: 'number',     title: 'Номер',            cls: 'c-pnum', link: true },
    { key: 'orderNo',    title: 'Номер ордера',     cls: 'c-order' },
    { key: 'corrAcc',    title: 'Корр. счёт',       cls: 'c-corracc' },
    { key: 'chief',      title: 'Шеф-контрагент',   cls: 'c-chief' },
    { key: 'corrCpty',   title: 'Корр.-контрагент', cls: 'c-corr' },
    { key: 'comment',    title: 'Комментарий',      cls: 'c-comment' },
    { key: 'debit',      title: 'Дебет',            cls: 'c-debit',    num: true, money: true },
    { key: 'credit',     title: 'Кредит',           cls: 'c-credit',   num: true, money: true },
    { key: 'balance',    title: 'Остаток',          cls: 'c-balance',  num: true, money: true },
    { key: 'concept',    title: 'Концепция',        cls: 'c-concept' },
    { key: 'restaurant', title: 'Ресторан',         cls: 'c-rest' }
  ];

  /* Проводки (демо, вымышленные). Дебет = Кредит в каждой строке. Остаток — нарастающий внутри документа:
     прибавляется сумма прихода (dir: 1) и вычитается сумма оплаты (dir: -1):
     ПН 510108: Приход 19 567,91 → 19 567,91; Оплата накладной 19 567,91 → 0,00;
     Зачет оплаты накладной (частичная оплата авансом) 5 000,00 → -5 000,00 (переплата).
     У строки «Оплата накладной» есть «Статья ДДС «Оплата накладных»» — в 14 колонках Figma колонки
     «Статья ДДС» нет (она только в фильтрах), поэтому значение хранится в ddvs и выводится в подсказке «Типа». */
  var POSTINGS = [
    { doc: 'pn', accDate: '14.12.2026', postDate: '14.12.2026', type: 'Приход', number: '510108',
      orderNo: '—', corrAcc: 'Задолженность перед поставщиками', chief: '—', corrCpty: '—', comment: '—',
      debit: 19567.91, credit: 19567.91, dir: 1, concept: 'Пицца', restaurant: '—' },
    { doc: 'pn', accDate: '14.12.2026', postDate: '14.12.2026', type: 'Оплата накладной', number: '510108',
      orderNo: '—', corrAcc: 'Денежные средства, банк', chief: '—', corrCpty: '—', comment: '—',
      ddvs: 'Оплата накладных',
      debit: 19567.91, credit: 19567.91, dir: -1, concept: '—', restaurant: '—' },
    { doc: 'pn', accDate: '14.12.2026', postDate: '14.12.2026', type: 'Зачет оплаты накладной', number: '510108',
      orderNo: '—', corrAcc: 'Денежные средства, аванс', chief: '—', corrCpty: '—', comment: '—',
      debit: 5000.00, credit: 5000.00, dir: -1, concept: '—', restaurant: '—' },
    { doc: 'rn', accDate: '01.06.2026', postDate: '01.06.2026', type: 'Расход', number: '510057',
      orderNo: '—', corrAcc: 'Товары', chief: '—', corrCpty: '—', comment: '—',
      debit: 5.00, credit: 5.00, dir: 1, concept: '—', restaurant: '—' },
    { doc: 'rn', accDate: '01.06.2026', postDate: '01.06.2026', type: 'Оплата накладной', number: '510057',
      orderNo: '—', corrAcc: 'Денежные средства, банк', chief: '—', corrCpty: '—', comment: '—',
      debit: 5.00, credit: 5.00, dir: -1, concept: '—', restaurant: '—' }
  ];

  /* Панель «Фильтры» проводок — 6 полей из Figma «Финансы» (варианты — значения из демо-данных). */
  var FILTER_FIELDS = [
    { id: 'type', type: 'multiselect', label: 'Тип', placeholder: 'Тип',
      options: ['Приход', 'Оплата накладной', 'Зачет оплаты накладной', 'Расход'] },
    { id: 'corrAcc', type: 'multiselect', label: 'Корр. счёт', placeholder: 'Корр. счёт',
      options: ['Задолженность перед поставщиками', 'Денежные средства, банк', 'Денежные средства, аванс', 'Товары'] },
    { id: 'chief', type: 'multiselect', label: 'Шеф-контрагент', placeholder: 'Шеф-контрагент',
      options: ['ООО «Кофе Трейд»', 'ООО «Молочный дом»'] },
    { id: 'corrCpty', type: 'multiselect', label: 'Корр.-контрагент', placeholder: 'Корр.-контрагент',
      options: ['ООО «Кофе Трейд»', 'ООО «Молочный дом»'] },
    { id: 'concept', type: 'multiselect', label: 'Концепции', placeholder: 'Концепции',
      options: ['Пицца'] },
    { id: 'ddvs', type: 'multiselect', label: 'Статья ДДС', placeholder: 'Статья ДДС',
      options: ['Оплата накладных'] }
  ];

  var TABS = [
    { id: 'details',  elId: 'tabDetails',  label: 'Детали',     pane: 'paneDetails' },
    { id: 'products', elId: 'tabProducts', label: 'Продукты',   pane: 'paneProducts' },
    { id: 'edo',      elId: 'tabEdo',      label: 'ЭДО',        pane: 'paneEdo' },
    { id: 'marking',  elId: 'tabMarking',  label: 'Маркировка', pane: 'paneMarking' }
  ];

  var view = { screen: 'card', docKey: 'pn', rights: true, tab: 'details', filter: null };
  var screenState = 'doc';

  function $(sel) { return document.querySelector(sel); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function copy(o) {
    var r = {};
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) r[k] = o[k];
    return r;
  }
  function round2(v) { return Math.round((v + Number.EPSILON) * 100) / 100; }
  function fmtNum(v, min, max) {
    return Number(v).toLocaleString('ru-RU', { minimumFractionDigits: min, maximumFractionDigits: max });
  }
  function fmtMoney(v) { return fmtNum(v, 2, 2) + ' ₽'; }

  /* ── проводки: отбор, расчёт остатка, отрисовка ─────────────────────────── */
  function filterActive() { return !!(view.filter && (view.filter.type || view.filter.number)); }

  function matchesFilter(p) {
    var f = view.filter;
    if (!f || (!f.type && !f.number)) return true;
    var base = DOCS[f.docKey];
    var d = DOCS[p.doc];
    if (!base || !d) return false;
    if (f.type && d.typeLabel !== base.typeLabel) return false;
    if (f.number && d.number !== base.number) return false;
    return true;
  }
  function computeRows() {
    var list = POSTINGS.filter(matchesFilter).map(copy);
    var bal = {};
    list.forEach(function (p) {
      var cur = bal[p.doc] || 0;
      cur = round2(cur + (p.dir < 0 ? -p.credit : p.debit));
      bal[p.doc] = cur;
      p.balance = cur;
    });
    return list;
  }
  function cellText(p, col) {
    if (col.money) return fmtMoney(p[col.key] || 0);
    var v = p[col.key];
    return (v === undefined || v === null || v === '') ? '—' : String(v);
  }

  function buildPostingsHead() {
    var head = document.getElementById('pthead');
    if (!head) return;
    head.innerHTML = '';
    COLS.forEach(function (col) {
      var th = el('div', 'ds-table-header-cell ' + col.cls + (col.num ? ' is-num' : ''));
      th.appendChild(el('span', 'ds-table-header-cell__label', col.title));
      head.appendChild(th);
    });
  }
  function postingsCell(p, col) {
    var text = cellText(p, col);
    var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : '') +
      (col.link ? ' ds-table-content-cell--link' : ''));
    var box = el('div', 'ds-table-content-cell__element');
    if (col.link) {
      /* ячейка-ссылка «Номер»: обратный мост — открывает карточку этого документа */
      var ui = el('div', 'ds-text-ui');
      var content = el('div', 'ds-text-ui__content');
      var link = el('span', 'ds-text-ui__list-item', text);
      link.setAttribute('role', 'link');
      link.setAttribute('tabindex', '0');
      link.setAttribute('data-postings-number', p.number);
      link.setAttribute('data-postings-doc', p.doc);
      link.setAttribute('aria-label', 'Открыть документ № ' + p.number);
      link.setAttribute('title', 'Открыть документ № ' + p.number);
      link.addEventListener('click', function () { openCardFromPostings(p.doc); });
      link.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCardFromPostings(p.doc); }
      });
      content.appendChild(link);
      ui.appendChild(content);
      box.appendChild(ui);
    } else {
      var lbl = el('span', 'ds-table-content-cell__label', text);
      if (text.length > 8) lbl.setAttribute('title', text);
      if (p.ddvs && col.key === 'type') lbl.setAttribute('title', text + ' · Статья ДДС: ' + p.ddvs);
      box.appendChild(lbl);
    }
    td.appendChild(box);
    return td;
  }
  function buildPostingsBody(rows) {
    var tb = document.getElementById('ptbody');
    if (!tb) return;
    tb.innerHTML = '';
    if (!rows.length) {
      var empty = el('div', 'ds-table-content-row is-last');
      var c = el('div', 'ds-table-content-cell mp-empty-cell');
      var box = el('div', 'ds-table-content-cell__element mp-empty-box');
      box.appendChild(el('span', 'ds-table-content-cell__label mp-empty-title', 'Проводок нет'));
      box.appendChild(el('span', 'ds-table-content-cell__label mp-empty-text',
        'По документу № ' + (view.filter ? DOCS[view.filter.docKey].number : '') +
        ' проводки не найдены. Сбросьте отбор или измените условия фильтра.'));
      c.appendChild(box);
      empty.appendChild(c);
      tb.appendChild(empty);
      return;
    }
    rows.forEach(function (p, i) {
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : ''));
      COLS.forEach(function (col) { row.appendChild(postingsCell(p, col)); });
      tb.appendChild(row);
    });
  }
  function buildPostingsFoot(rows) {
    var tf = document.getElementById('ptfoot');
    if (!tf) return;
    tf.innerHTML = '';
    if (!rows.length) return;
    var debit = 0, credit = 0;
    rows.forEach(function (p) { debit += p.debit; credit += p.credit; });
    var foot = el('div', 'ds-table-content-row ds-table-content-row--footer is-last');
    COLS.forEach(function (col) {
      var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : ''));
      var box = el('div', 'ds-table-content-cell__element');
      var text = '';
      if (col.key === 'comment') text = 'Итого:';
      else if (col.key === 'debit') text = fmtMoney(round2(debit));
      else if (col.key === 'credit') text = fmtMoney(round2(credit));
      if (text) box.appendChild(el('span', 'ds-table-content-cell__label', text));
      td.appendChild(box);
      foot.appendChild(td);
    });
    tf.appendChild(foot);
  }

  /* чип применённого фильтра — Chips ДС (S, Filled), крестик снимает параметр отбора */
  function filterChip(label, aria, onClear) {
    var chip = el('span', 'ds-chips ds-chips--filled ds-chips--s');
    var box = el('span', 'ds-chips__chip-container');
    box.appendChild(el('span', 'ds-chips__chip-text', label));
    chip.appendChild(box);
    var close = el('span', 'ds-chips__close');
    close.setAttribute('role', 'button');
    close.setAttribute('tabindex', '0');
    close.setAttribute('aria-label', aria);
    var icon = el('span', 'ds-chips__icon');
    var glyph = el('span', 'material-icons', 'close');
    glyph.setAttribute('aria-hidden', 'true');
    icon.appendChild(glyph);
    close.appendChild(icon);
    chip.appendChild(close);
    function act(e) {
      if (e) { e.stopPropagation(); if (e.type === 'keydown') e.preventDefault(); }
      onClear();
    }
    close.addEventListener('click', act);
    close.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') act(e); });
    return chip;
  }
  function buildFilterChips() {
    var host = document.getElementById('postingsFilter');
    if (!host) return;
    host.innerHTML = '';
    var f = view.filter;
    if (!f || (!f.type && !f.number)) { host.hidden = true; return; }
    host.hidden = false;
    var doc = DOCS[f.docKey];
    host.appendChild(el('span', 'ds-text-body-s-14-normal-regular mp-filter-label', 'Отбор:'));
    if (f.type) {
      host.appendChild(filterChip('Тип: ' + doc.typeLabel, 'Снять отбор «Тип: ' + doc.typeLabel + '»', function () {
        f.type = false;
        afterFilterChange();
      }));
    }
    if (f.number) {
      host.appendChild(filterChip('Номер: ' + doc.number, 'Снять отбор «Номер: ' + doc.number + '»', function () {
        f.number = false;
        afterFilterChange();
      }));
    }
    var reset = document.createElement('button');
    reset.type = 'button';
    reset.id = 'btnResetPostingsFilter';
    reset.className = 'ds-btn ds-btn--s ds-btn--neutral ds-btn--text';
    reset.innerHTML = '<span class="ds-btn__label">Сбросить</span>';
    reset.addEventListener('click', function () { resetPostingsFilter(); });
    host.appendChild(reset);
  }
  function afterFilterChange() {
    if (view.filter && !view.filter.type && !view.filter.number) view.filter = null;
    renderPostings();
  }
  function resetPostingsFilter() {
    view.filter = null;
    closeFilters();
    if (view.screen === 'postings') renderPostings();
  }

  function renderPostings() {
    var title = document.getElementById('postingsTitle');
    var f = view.filter;
    if (title) {
      title.textContent = (f && f.type && f.number)
        ? 'Проводки документа: № ' + DOCS[f.docKey].number
        : 'Проводки';
    }
    buildFilterChips();
    buildPostingsHead();
    var rows = computeRows();
    buildPostingsBody(rows);
    buildPostingsFoot(rows);
  }

  /* ── карточка документа: шапка, вкладки, «Детали» ───────────────────────── */
  function applyHeader() {
    var host = document.getElementById('docHeader');
    if (!host || !window.DocumentsHeaderContent) return;
    var doc = DOCS[view.docKey];
    window.DocumentsHeaderContent.apply(host, {
      mode: 'view', type: doc.headerType, status: 'posted', number: doc.number
    });
    injectPostingsEntry(host, doc);
  }

  /* Вход в проводки в шапке карточки. Косяк ДС: в molecules.documents.header-content (config.js)
     нет действия «Счета и проводки» — правило view-posted знает только «Изменить» и меню ⋮;
     поэтому кнопка/пункт добавляются в уже отрендеренную шапку с data-hc-action="postings"
     (клик/клавиатуру обрабатывает базовая молекула header-content и шлёт documents-header-action).
     Тип-исключение — пункт в меню ⋮ вместо кнопки; нет права на проводки — не добавляется вовсе. */
  function injectPostingsEntry(host, doc) {
    if (!view.rights) return;
    if (EXCEPTION_TYPES[doc.headerType]) {
      var pop = host.querySelector('.hc__menu-popover');
      if (!pop) return;
      var item = document.createElement('div');
      item.id = 'miPostings';
      item.className = 'ds-menu-item hc__menu-item';
      item.setAttribute('role', 'menuitem');
      item.setAttribute('tabindex', '0');
      item.setAttribute('data-hc-action', 'postings');
      item.innerHTML = '<span class="ds-menu-item__icon"><span class="ds-icon-size ds-icon-size--5x">' +
        '<span class="material-icons" aria-hidden="true">' + POSTINGS_ICON + '</span></span></span>' +
        '<span class="ds-menu-item__label">Счета и проводки</span>';
      var divider = pop.querySelector('.ds-divider');
      if (divider) pop.insertBefore(item, divider); else pop.appendChild(item);
      return;
    }
    var actions = host.querySelector('.hc__actions');
    if (!actions) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnPostings';
    btn.className = 'ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined';
    btn.setAttribute('data-hc-action', 'postings');
    btn.innerHTML = '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x">' +
      '<span class="material-icons" aria-hidden="true">' + POSTINGS_ICON + '</span></span></span>' +
      '<span class="ds-btn__label">Счета и проводки</span>';
    var primary = actions.querySelector('button[data-doc-primary], button.ds-btn--accent');
    if (primary) actions.insertBefore(btn, primary); else actions.appendChild(btn);
  }
  function openHeaderMenu() {
    /* после текущего клика (клик по пункту сценария всплывает в document и закрывает меню) */
    setTimeout(function () {
      var toggle = document.querySelector('#docHeader .hc__menu-toggle');
      if (toggle) toggle.click();
    }, 0);
  }

  function applyTabs() {
    var host = document.getElementById('docTabs');
    if (host && window.DocumentsTabsBar) window.DocumentsTabsBar.apply(host, {
      profile: 'card', items: TABS, active: view.tab, counters: false, ariaLabel: 'Документ'
    });
  }
  function renderPanes() {
    TABS.forEach(function (t) {
      var pane = document.getElementById(t.pane);
      if (pane) pane.hidden = view.tab !== t.id;
    });
  }
  function switchTab(key) {
    if (!key || view.tab === key) return;
    view.tab = key;
    var host = document.getElementById('docTabs');
    if (host && window.DocumentsTabsBar && window.DocumentsTabsBar.setActive) window.DocumentsTabsBar.setActive(host, view.tab);
    renderPanes();
  }

  function renderDetails(doc) {
    var host = document.getElementById('paneDetails');
    if (!host) return;
    host.innerHTML = '';
    var grid = el('div', 'mp-details');
    doc.details.forEach(function (f, i) {
      if (f.kind === 'select') {
        var wrap = el('div', 'ds-select-form ds-select-form--m ds-select-form--populated ds-select-form--disabled');
        wrap.setAttribute('role', 'combobox');
        wrap.setAttribute('aria-disabled', 'true');
        wrap.setAttribute('aria-label', f.label);
        var inp = el('div', 'ds-input ds-input--m ds-input--populated ds-input--disabled');
        var frame = el('div', 'ds-input__frame');
        var content = el('div', 'ds-input__content');
        content.appendChild(el('span', 'ds-input__label', f.label + (f.required ? ' *' : '')));
        content.appendChild(el('span', 'ds-input__field', f.value));
        frame.appendChild(content);
        var ic = el('span', 'ds-input__icon');
        var sz = el('span', 'ds-icon-size ds-icon-size--5x');
        var glyph = el('span', 'material-icons', 'arrow_drop_down');
        glyph.setAttribute('aria-hidden', 'true');
        sz.appendChild(glyph);
        ic.appendChild(sz);
        frame.appendChild(ic);
        inp.appendChild(frame);
        wrap.appendChild(inp);
        grid.appendChild(wrap);
      } else {
        var box = el('div', 'ds-input ds-input--m ds-input--populated');
        var fr = el('div', 'ds-input__frame');
        var ct = el('div', 'ds-input__content');
        var id = 'detField' + i;
        var lab = el('label', 'ds-input__label', f.label);
        lab.setAttribute('for', id);
        var input = document.createElement('input');
        input.className = 'ds-input__field';
        input.id = id;
        input.type = 'text';
        input.value = f.value;
        input.readOnly = true;
        input.setAttribute('aria-readonly', 'true');
        ct.appendChild(lab);
        ct.appendChild(input);
        fr.appendChild(ct);
        box.appendChild(fr);
        grid.appendChild(box);
      }
    });
    host.appendChild(grid);
  }

  function renderCard() {
    applyHeader();
    applyTabs();
    renderPanes();
    renderDetails(DOCS[view.docKey]);
  }

  /* ── навигация между экранами ───────────────────────────────────────────── */
  function render() {
    var card = document.getElementById('pageCard');
    var post = document.getElementById('pagePostings');
    var isPost = view.screen === 'postings';
    if (card) card.hidden = isPost;
    if (post) post.hidden = !isPost;
    if (isPost) renderPostings(); else renderCard();
    syncPanelTop();
  }
  function showCard(docKey, rights) {
    view.screen = 'card';
    view.docKey = docKey;
    view.rights = rights !== false;
    view.tab = 'details';
    view.filter = null;
    closeFilters();
    render();
  }
  function showPostings(docKey) {
    if (!DOCS[docKey]) return;
    view.screen = 'postings';
    view.docKey = docKey;
    view.filter = { docKey: docKey, type: true, number: true };
    closeFilters();
    render();
  }
  /* обратный мост: клик по «Номеру» в строке проводки → карточка документа */
  function openCardFromPostings(docKey) {
    if (!DOCS[docKey]) return;
    showCard(docKey, true);
    var heading = document.querySelector('#docHeader .hc__heading');
    if (heading) { heading.setAttribute('tabindex', '-1'); try { heading.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* ── панель «Фильтры» — organisms.base.filter-panel ─────────────────────── */
  function filtersHost() { return document.getElementById('filtersPanel'); }
  function panelHost() { return document.getElementById('panel') || document.querySelector('.panel'); }
  function mountFiltersHost() {
    var host = filtersHost();
    var container = panelHost();
    if (host && container && host.parentElement !== container) container.appendChild(host);
  }
  function initFilters() {
    var host = filtersHost();
    if (!host || !window.FilterPanel) return;
    window.FilterPanel.render(host, {
      title: 'Фильтры', width: '500px', resetAlwaysVisible: true, fields: FILTER_FIELDS, values: {}
    });
    host.addEventListener('filter-panel-reset', function () { resetPostingsFilter(); });
    host.addEventListener('filter-panel-apply', function () { syncPanelTop(); });
    host.addEventListener('filter-panel-cancel', function () { syncPanelTop(); });
    host.addEventListener('right-panel-close', function () { syncPanelTop(); });
  }
  function openFilters() {
    var host = filtersHost();
    if (!host || !window.FilterPanel) return;
    mountFiltersHost();
    window.FilterPanel.open(host);
    syncPanelTop();
  }
  function closeFilters() {
    var host = filtersHost();
    if (host && window.FilterPanel && window.FilterPanel.isOpen && window.FilterPanel.isOpen(host)) {
      window.FilterPanel.close(host, 'state');
    }
  }

  /* ── состояния экрана ───────────────────────────────────────────────────── */
  function applyState(id, fromStory) {
    if (!fromStory) stopStory();
    screenState = id;
    if (id === 'story') { startStory(); return; }
    if (id === 'docmenu') {
      showCard('rn', true);
      openHeaderMenu();
    } else if (id === 'postings') {
      showPostings('pn');
    } else if (id === 'empty') {
      showPostings('pnEmpty');
    } else if (id === 'norights') {
      showCard('pn', false);
    } else {
      showCard('pn', true);   /* doc — экран по умолчанию */
    }
    syncPanelTop();
  }

  /* ── экран story «Прогон сценариев» ─────────────────────────────────────── */
  var story = { on: false, i: 0, timer: null, paused: true };
  var STORY_STEPS = [
    { ms: 2600, cue: 'Карточка ПН № 510108 — кнопка «Счета и проводки»',
      run: function () { applyState('doc', true); } },
    { ms: 3000, cue: 'Клик «Счета и проводки» → проводки документа',
      run: function () { storyClick('#btnPostings'); } },
    { ms: 3000, cue: 'Клик по «Номеру» 510108 → карточка документа',
      run: function () { storyClick('#ptbody [data-postings-number="510108"]'); } },
    { ms: 3000, cue: 'Панель «Фильтры» — 6 фильтров, как в макете',
      run: function () { applyState('postings', true); openFilters(); } },
    { ms: 3000, cue: '«Сбросить фильтры» → отбор снят, все проводки',
      run: function () { storyClick('#filtersPanel [data-fp-reset]'); } },
    { ms: 2800, cue: 'Документ без проводок → «Проводок нет»',
      run: function () { applyState('empty', true); } },
    { ms: 2800, cue: 'Нет права на проводки → кнопки нет',
      run: function () { applyState('norights', true); } },
    { ms: 3000, cue: 'Расходная накладная → пункт «Счета и проводки» в меню ⋮',
      run: function () { applyState('docmenu', true); } }
  ];
  function storyClick(sel) { var e = document.querySelector(sel); if (e) e.click(); }
  function storyRailBar() { return document.querySelector('.mp-railbar'); }
  function storyRail() { return document.querySelector('.mp-rail'); }

  function railStep(dir) {
    var rail = storyRail();
    if (!rail) return;
    var d = Math.max(160, Math.round(rail.clientWidth * 0.6));
    if (rail.scrollBy) rail.scrollBy({ left: dir * d, behavior: 'smooth' });
    else rail.scrollLeft += dir * d;
  }
  function syncRailNav() {
    var rail = storyRail();
    var wrap = storyRailBar();
    if (!rail || !wrap) return;
    var prev = wrap.querySelector('.mp-railnav--prev');
    var next = wrap.querySelector('.mp-railnav--next');
    var more = rail.scrollWidth > rail.clientWidth + 1;
    if (prev) prev.disabled = !more || rail.scrollLeft <= 1;
    if (next) next.disabled = !more || rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
  }
  function ensureStoryUi() {
    var wrap = storyRailBar();
    var rail = storyRail();
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'mp-railbar';
      function navBtn(dir, icon, title) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text mp-railnav mp-railnav--' + (dir < 0 ? 'prev' : 'next');
        b.title = title;
        b.setAttribute('aria-label', title);
        b.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">' + icon + '</span></span></span>';
        b.addEventListener('click', function () { railStep(dir); });
        return b;
      }
      wrap.appendChild(navBtn(-1, 'keyboard_arrow_left', 'Предыдущие этапы'));
      rail = document.createElement('div');
      rail.className = 'mp-rail';
      rail.setAttribute('role', 'group');
      rail.setAttribute('aria-label', 'Сценарии экрана');
      rail.addEventListener('click', function (e) {
        var it = e.target.closest('[data-story-step]');
        if (it) seekStory(+it.getAttribute('data-story-step'));
      });
      rail.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && rail.scrollWidth > rail.clientWidth) {
          e.preventDefault();
          rail.scrollLeft += e.deltaY;
        }
      }, { passive: false });
      rail.addEventListener('scroll', syncRailNav);
      wrap.appendChild(rail);
      wrap.appendChild(navBtn(1, 'keyboard_arrow_right', 'Следующие этапы'));
    } else if (!rail) {
      rail = wrap.querySelector('.mp-rail');
    }
    var bar = document.querySelector('.dsr-bar');
    var chrome = document.querySelector('.dsr-chrome');
    var panel = document.getElementById('panel') || document.querySelector('.panel');
    var host = chrome || panel;
    if (host && host.parentNode) {
      if (!(wrap.parentNode === host.parentNode && wrap.nextElementSibling === host)) {
        host.parentNode.insertBefore(wrap, host);
      }
    } else if (bar && bar.parentNode) {
      if (!(wrap.parentNode === bar.parentNode && wrap.previousElementSibling === bar)) {
        bar.parentNode.insertBefore(wrap, bar.nextSibling);
      }
    } else if (wrap.parentNode !== document.body) {
      document.body.insertBefore(wrap, document.body.firstChild);
    }
    rail.innerHTML = STORY_STEPS.map(function (s, i) {
      var on = i === story.i;
      var cls = 'mp-rail__item' + (i < story.i ? ' is-done' : '') + (on ? ' is-on' : '');
      return '<button type="button" class="' + cls + '" data-story-step="' + i + '"' + (on ? ' aria-current="step"' : '') + '>' +
        '<span class="mp-rail__dot" aria-hidden="true"></span>' +
        '<span class="mp-rail__num">' + (i + 1) + '</span>' +
        '<span>' + s.cue + '</span></button>';
    }).join('');
    syncRailNav();
    syncPanelTop();
  }
  function railToActive() {
    var rail = storyRail();
    if (!rail) return;
    var on = rail.querySelector('.is-on');
    if (!on) { syncRailNav(); return; }
    var maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
    if (maxScroll <= 0) { syncRailNav(); return; }
    var left = on.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft;
    var target = Math.max(0, Math.min(maxScroll, Math.round(left + on.offsetWidth / 2 - rail.clientWidth / 2)));
    if (rail.scrollTo) rail.scrollTo({ left: target, behavior: 'smooth' });
    else rail.scrollLeft = target;
    syncRailNav();
  }
  function ensureStoryControls() {
    var bar = document.querySelector('.dsr-bar');
    if (!bar) return;
    var box = bar.querySelector('.mp-showbar');
    if (!box) {
      box = document.createElement('span');
      box.className = 'ds-btn-icon-group mp-showbar';
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-show]');
        if (b) storyControl(b.getAttribute('data-show'));
      });
      bar.appendChild(box);
    }
    box.className = 'ds-btn-icon-group mp-showbar';
    box.innerHTML = '';
    function mk(action, icon, title) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text';
      b.setAttribute('data-show', action);
      b.setAttribute('title', title);
      b.setAttribute('aria-label', title);
      b.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">' + icon + '</span></span></span>';
      return b;
    }
    box.appendChild(mk('toggle', story.paused ? 'play_arrow' : 'pause', story.paused ? 'Продолжить' : 'Пауза'));
    box.appendChild(mk('stop', 'stop', 'Остановить'));
    box.appendChild(mk('restart', 'replay', 'Заново'));
  }
  function renderStoryUi() {
    ensureStoryUi();
    ensureStoryControls();
    railToActive();
  }
  function runStoryStep(i, instant) {
    story.i = i;
    var s = STORY_STEPS[i];
    if (!s) return;
    try { if (s.run) s.run(!!instant); } catch (err) {}
    renderStoryUi();
  }
  function seekStory(i) {
    if (!story.on) return;
    if (story.timer) clearTimeout(story.timer);
    story.timer = null;
    story.paused = true;
    for (var k = 0; k <= i; k++) {
      try { if (STORY_STEPS[k] && STORY_STEPS[k].run) STORY_STEPS[k].run(true); } catch (err) {}
    }
    story.i = i;
    renderStoryUi();
  }
  function nextStory() {
    story.timer = null;
    if (!story.on || story.paused) return;
    var next = (story.i + 1) % STORY_STEPS.length;
    runStoryStep(next, false);
    story.timer = setTimeout(nextStory, STORY_STEPS[next].ms || 3000);
  }
  function storyControl(action) {
    if (!story.on) return;
    if (action === 'toggle') {
      story.paused = !story.paused;
      if (story.timer) clearTimeout(story.timer);
      story.timer = null;
      if (!story.paused) story.timer = setTimeout(nextStory, 700);
    } else if (action === 'stop') {
      story.paused = true;
      if (story.timer) clearTimeout(story.timer);
      story.timer = null;
    } else if (action === 'restart') {
      if (story.timer) clearTimeout(story.timer);
      story.timer = null;
      story.paused = true;
      runStoryStep(0, true);
    }
    ensureStoryControls();
  }
  function startStory() {
    stopStory();
    story.on = true;
    story.paused = true;
    story.i = 0;
    document.body.classList.add('mp-story');
    ensureStoryUi();
    runStoryStep(0, true);
    [0, 120, 300, 700, 1200, 2000].forEach(function (t) {
      setTimeout(function () { if (story.on) renderStoryUi(); }, t);
    });
  }
  function stopStory() {
    if (story.timer) clearTimeout(story.timer);
    story.timer = null;
    story.on = false;
    story.paused = true;
    document.body.classList.remove('mp-story');
    var w = storyRailBar();
    var p = storyRail();
    var r = w || p;
    if (r && r.parentNode) { r.parentNode.removeChild(r); syncPanelTop(); }
    var b = document.querySelector('.dsr-bar .mp-showbar');
    if (b && b.parentNode) b.parentNode.removeChild(b);
  }
  function storyPauseOnUser(e) {
    if (e && e.isTrusted === false) return;
    if (!story.on || story.paused) return;
    story.paused = true;
    if (story.timer) { clearTimeout(story.timer); story.timer = null; }
    ensureStoryControls();
  }

  /* ── каркас страницы: границы кадра и панели (для правой панели и высоты кадра) ── */
  function panelEl() { return document.getElementById('panel') || document.querySelector('.panel'); }
  var layoutObserver = null;
  var layoutObserved = [];
  function observeLayoutEl(node) {
    if (!node || typeof ResizeObserver === 'undefined') return;
    if (!layoutObserver) layoutObserver = new ResizeObserver(function () { syncPanelTop(); });
    if (layoutObserved.indexOf(node) >= 0) return;
    layoutObserved.push(node);
    layoutObserver.observe(node);
  }
  function syncPanelTop() {
    var hostPanel = panelEl();
    if (!hostPanel) return;
    var rect = hostPanel.getBoundingClientRect();
    var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var top = Math.max(0, Math.round(rect.top + scrollY));
    var panelLeft = Math.max(0, Math.round(rect.left));
    var panelRight = Math.max(0, Math.round(window.innerWidth - rect.right));
    var panelBottom = 24;
    var visW = Math.max(0, Math.round(Math.min(window.innerWidth, rect.right) - Math.max(0, rect.left)));
    var visH = Math.max(0, Math.round(window.innerHeight - top - panelBottom));
    document.documentElement.style.setProperty('--app-rp-top', top + 'px');
    document.documentElement.style.setProperty('--app-panel-top', top + 'px');
    document.documentElement.style.setProperty('--app-panel-left', panelLeft + 'px');
    document.documentElement.style.setProperty('--app-panel-right', panelRight + 'px');
    document.documentElement.style.setProperty('--app-panel-bottom', panelBottom + 'px');
    document.documentElement.style.setProperty('--app-panel-w', visW + 'px');
    document.documentElement.style.setProperty('--app-panel-h', visH + 'px');
    hostPanel.style.setProperty('height', Math.max(0, Math.round(window.innerHeight - top - 24)) + 'px', 'important');
    observeLayoutEl(hostPanel);
    observeLayoutEl(hostPanel.querySelector('.frame'));
    observeLayoutEl(document.querySelector('.dsr-bar'));
    observeLayoutEl(document.querySelector('.dsr-chrome'));
    observeLayoutEl(document.querySelector('.mp-railbar'));
  }

  /* ── события ────────────────────────────────────────────────────────────── */
  var headerHost = document.getElementById('docHeader');
  if (headerHost) {
    headerHost.addEventListener('documents-header-action', function (e) {
      var a = e.detail && e.detail.action;
      if (a === 'postings') showPostings(view.docKey);
    });
  }
  var tabsHost = document.getElementById('docTabs');
  if (tabsHost) {
    tabsHost.addEventListener('documents-tabs-change', function (e) {
      switchTab(e.detail && e.detail.id);
    });
  }
  var btnFilters = document.getElementById('btnOpenFilters');
  if (btnFilters) btnFilters.addEventListener('click', function () { openFilters(); });

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.frame')) storyPauseOnUser(e);
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target && e.target.classList && e.target.classList.contains('mp-rail__item')) {
      var railItems = [].slice.call(document.querySelectorAll('.mp-rail__item'));
      var ri = railItems.indexOf(e.target);
      var rnext = railItems[ri + (e.key === 'ArrowRight' ? 1 : -1)];
      if (rnext) { e.preventDefault(); rnext.focus(); }
    }
  });

  /* ── запуск ─────────────────────────────────────────────────────────────── */
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    mountFiltersHost();
    initFilters();
    /* без ?state=… — экран 1 «Карточка ПН № 510108» (state=doc) */
    var initial = (location.search.match(/[?&]state=([a-z]+)/) || [])[1] || window.__mpDefaultState || 'doc';
    applyState(initial);
    syncPanelTop();
    [0, 120, 400, 1000].forEach(function (t) { setTimeout(syncPanelTop, t); });
    window.addEventListener('resize', syncPanelTop);
    window.addEventListener('load', syncPanelTop);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncPanelTop);
  }
  /* панель ревью: смена экрана не перезагружает страницу — состояние применяем по событию */
  document.addEventListener('dsreview:state', function (e) {
    if (!booted) return;
    applyState((e.detail && e.detail.id) || 'doc');
    syncPanelTop();
  });

  document.addEventListener('dsblocks:ready', boot);
  var bootPoll = setInterval(function () {
    var done = !!(window.DocumentsHeaderContent && window.DocumentsTabsBar && window.FilterPanel);
    if (done) { clearInterval(bootPoll); boot(); }
  }, 40);
  setTimeout(function () { clearInterval(bootPoll); boot(); }, 4000);
})();
