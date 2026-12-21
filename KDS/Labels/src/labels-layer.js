    /* ══════════════════════════════════════════════════════════════════════
       СЛОЙ ЗАДАЧИ PB-8407 · «Печать этикеток» (KDS/Labels)

       База — экран заказов 1:1 из KDS/Grid order (kds-grid.html).
       Данные — сквозной пример сценариев PB-8296: Соус песто (000123,
       продукт), Соус бешамель (000201, заготовка), Соус чили (000301, блюдо).
       ══════════════════════════════════════════════════════════════════════ */

    var LBL_TYPES_ORDER = ['dish', 'mod', 'prep', 'prod'];
    var LBL_TYPE_CHIP = { dish: 'Блюда', mod: 'Модификаторы', prep: 'Заготовки', prod: 'Продукты/товары' };
    var LBL_TYPE_ONE = { dish: 'блюдо', mod: 'модификатор', prep: 'заготовка', prod: 'продукт' };
    var LBL_QUICK = ['0,25', '0,5', '0,75', '1', '1,5', '2'];
    var LBL_LONG_NAME = 'Соус песто с кедровыми орехами, базиликом, сыром пармезан, чесноком, оливковым маслом и лимонным соком по классическому рецепту';
    var LBL_MODE_MEM = null;

    var LBL_POS = [
      { id: 'pesto', name: 'Соус песто', art: '000123', type: 'prod', group: 'Соусы и заправки', sale: true, variants: [
        { id: 'base', name: 'Базовая единица', kind: 'base', qty: 1, unit: 'шт.', barcode: '' },
        { id: 'v1', name: 'Фасовка 1 шт.', kind: 'one', qty: 1, unit: 'шт.', barcode: '2110003000018' },
        { id: 'sm', name: 'Пакет малый', kind: 'pack', qty: 5, unit: 'шт.', barcode: '2110003000025' },
        { id: 'big', name: 'Пакет большой', kind: 'pack', qty: 10, unit: 'шт.', barcode: '2110003000032' }
      ] },
      { id: 'besh', name: 'Соус бешамель', art: '000201', type: 'prep', group: 'Заготовки цеха', sale: false, variants: [
        { id: 'base', name: 'Базовая единица', kind: 'base', qty: 1, unit: 'кг', barcode: '' }
      ] },
      { id: 'chili', name: 'Соус чили', art: '000301', type: 'dish', group: 'Горячие блюда', sale: true, variants: [
        { id: 'base', name: 'Базовая единица', kind: 'base', qty: 1, unit: 'порция', barcode: '' }
      ] }
    ];

    function lblAll(t) {
      return LBL_POS.map(function (p) {
        if (t && t.longDemo && p.id === 'pesto') {
          var c = JSON.parse(JSON.stringify(p));
          c.name = LBL_LONG_NAME; c.long = true;
          return c;
        }
        return p;
      });
    }
    function lblFiltered(t) {
      var q = String(t.q || '').toLowerCase().replace(/\u0451/g, '\u0435');
      return lblAll(t).filter(function (p) {
        if (t.mode !== 'all' && !p.sale) return false;
        if (t.type !== 'all' && p.type !== t.type) return false;
        if (!q) return true;
        return (p.name + ' ' + p.art).toLowerCase().replace(/\u0451/g, '\u0435').indexOf(q) >= 0;
      });
    }
    function lblGrouped(rows) {
      var out = [], idx = {};
      rows.forEach(function (p) {
        if (!idx[p.group]) { idx[p.group] = { name: p.group, items: [] }; out.push(idx[p.group]); }
        idx[p.group].items.push(p);
      });
      return out;
    }
    function lblSelPos(t) {
      var a = lblAll(t);
      for (var i = 0; i < a.length; i++) if (a[i].id === t.sel) return a[i];
      return null;
    }
    function lblSelVar(t) {
      var p = lblSelPos(t);
      if (!p) return null;
      for (var i = 0; i < p.variants.length; i++) if (p.variants[i].id === t.variant) return p.variants[i];
      return null;
    }
    /* вариант печати по умолчанию при открытии карточки — базовый (или первый, если базового нет) */
    function lblDefaultVar(p) {
      if (!p || !p.variants || !p.variants.length) return null;
      for (var i = 0; i < p.variants.length; i++) if (p.variants[i].kind === 'base') return p.variants[i].id;
      return p.variants[0].id;
    }
    function lblPlural(n, forms) {
      n = Math.abs(n) % 100;
      var n1 = n % 10;
      if (n > 10 && n < 20) return forms[2];
      if (n1 > 1 && n1 < 5) return forms[1];
      if (n1 === 1) return forms[0];
      return forms[2];
    }
    function lblFmt(n) { return String(Math.round(n * 1000) / 1000).replace('.', ','); }

    function lblQtyCheck(t) {
      var v = lblSelVar(t);
      if (!v) return { ok: false, err: '' };
      var raw = String(t.qty == null ? '' : t.qty).trim();
      if (v.kind === 'pack') {
        if (!/^\d+$/.test(raw)) return { ok: false, err: 'Введите целое число от 1 до 99' };
        var n = parseInt(raw, 10);
        if (n < 1 || n > 99) return { ok: false, err: 'Введите целое число от 1 до 99' };
        return { ok: true, n: n };
      }
      if (raw === '') return { ok: false, err: 'Введите число от 0,001 до 999,999' };
      var s = raw.replace(',', '.');
      if (!/^\d+(\.\d+)?$/.test(s)) return { ok: false, err: 'Введите число от 0,001 до 999,999' };
      var parts = s.split('.');
      if (parts[1] && parts[1].length > 3) return { ok: false, err: 'Не более трёх знаков после запятой' };
      var x = parseFloat(s);
      if (!(x >= 0.001 && x <= 999.999)) return { ok: false, err: 'Введите число от 0,001 до 999,999' };
      return { ok: true, x: x };
    }
    function lblTirageCheck(t) {
      var raw = String(t.tirage == null ? '' : t.tirage).trim();
      if (!/^\d+$/.test(raw)) return { ok: false, err: 'Введите целое число от 1 до 99' };
      var n = parseInt(raw, 10);
      if (n < 1 || n > 99) return { ok: false, err: 'Введите целое число от 1 до 99' };
      return { ok: true, n: n };
    }
    function lblSummary(t) {
      var v = lblSelVar(t);
      if (!v) return '';
      var qc = lblQtyCheck(t), tc = lblTirageCheck(t);
      if (!qc.ok || !tc.ok) return '';
      var tir = tc.n + ' ' + lblPlural(tc.n, ['экземпляр', 'экземпляра', 'экземпляров']);
      if (v.kind === 'pack') {
        return 'К печати: ' + tir + ' · на каждой ' + qc.n + ' ' +
          lblPlural(qc.n, ['фасовка', 'фасовки', 'фасовок']) + ' (' + lblFmt(qc.n * v.qty) + ' ' + v.unit + ')';
      }
      return 'К печати: ' + tir + ' · на каждой ' + lblFmt(qc.x) + ' ' + v.unit;
    }

    function lblSeed(c) {
      c = c || {};
      var st = {
        off: !!c.off,
        mode: c.mode || 'sale',
        type: c.type || 'all',
        q: c.q || '',
        sel: c.sel || null,
        variant: c.variant || null,
        qty: c.qty == null ? '1' : String(c.qty),
        tirage: c.tirage == null ? '1' : String(c.tirage),
        busy: !!c.busy,
        barcodeWarn: !!c.barcodeWarn,
        warnVar: null,
        dialog: c.dialog || null,
        banner: c.banner || null,
        headBanner: !!c.headBanner,
        pad: null,
        longDemo: !!c.longDemo,
        collapsed: {}
      };
      if (st.sel && !st.variant) {
        var p = null;
        for (var i = 0; i < LBL_POS.length; i++) if (LBL_POS[i].id === st.sel) p = LBL_POS[i];
        st.variant = lblDefaultVar(p);
      }
      /* цифровая панель ввода открыта (состояния-кадры): запоминаем значение до правки */
      if (c.pad && st.sel && !st.busy) st.pad = { key: c.pad === 'tirage' ? 'tirage' : 'qty', orig: c.pad === 'tirage' ? st.tirage : st.qty, fresh: true };
      /* предупреждение о непригодном штрихкоде относится к конкретному варианту печати */
      st.warnVar = st.barcodeWarn ? st.variant : null;
      return st;
    }

    function lblValidateSel(t) {
      if (!t.sel) return;
      var rows = lblFiltered(t), ok = false;
      rows.forEach(function (p) { if (p.id === t.sel) ok = true; });
      if (!ok) { t.sel = null; t.variant = null; t.qty = '1'; t.tirage = '1'; }
    }

    /* подпись строки: без поиска — только тип; при вводе — ещё и артикул (как стоп-лист v3 / «Тех. карты») */
    function lblRowHtml(t, p) {
      var q = (t.q || '').trim();
      var sub = q ? (LBL_TYPE_ONE[p.type] + ' · Артикул: ' + p.art) : LBL_TYPE_ONE[p.type];
      return '<button class="lbl-row' + (t.sel === p.id ? ' is-sel' : '') + '" type="button" data-lbl="pick" data-id="' + p.id + '">' +
        '<span class="lbl-row__main"><span class="lbl-row__name">' + esc(p.name) + '</span>' +
        '<span class="lbl-row__sub">' + esc(sub) + '</span></span></button>';
    }

    /* счётчик в чипе типа — как в «Тех. картах»: сколько позиций даст этот тип при текущем режиме и поиске */
    function lblTypeCount(t, k) {
      var q = String(t.q || '').toLowerCase().replace(/\u0451/g, '\u0435');
      var n = 0;
      lblAll(t).forEach(function (p) {
        if (t.mode !== 'all' && !p.sale) return;
        if (p.type !== k) return;
        if (q && (p.name + ' ' + p.art).toLowerCase().replace(/\u0451/g, '\u0435').indexOf(q) < 0) return;
        n++;
      });
      return n;
    }

    /* Поиск — в шапке окна, как в «Тех. картах» (заказчик 11.12.2026: между заголовком и крестиком) */
    function lblSearchHtml() {
      var q = RT.lbl.q || '';
      return '<label class="lbl-search">' +
          '<span class="lbl-search__ico"><span class="material-icons">search</span></span>' +
          '<input class="lbl-search__input" type="text" data-lbl="q" value="' + esc(q) + '" placeholder="Название или артикул" autocomplete="off" spellcheck="false" enterkeyhint="search">' +
          (q ? '<button class="lbl-search__x" type="button" data-lbl="clear" aria-label="Очистить поиск"><span class="material-icons">close</span></button>' : '') +
        '</label>';
    }

    /* Ряд фильтров под шапкой: режим каталога · отбор по типам номенклатуры.
       Чип типа — переключатель «показывать»: выбран — галочка, снят — контурный и приглушённый.
       Суженный отбор сбрасывается кнопкой «Сбросить отбор». */
    /* Ряд фильтров под шапкой: режим каталога · тип номенклатуры.
       Чипы — одиночный выбор, как в «Тех. картах»: «Все типы» показывает все типы, тип — только его. */
    function lblFiltersHtml() {
      var t = RT.lbl;
      var seg = function (m, label) {
        return '<button class="lbl-seg' + (t.mode === m ? ' is-on' : '') + '" type="button" data-lbl="mode" data-mode="' + m + '">' + label + '</button>';
      };
      var total = 0;
      LBL_TYPES_ORDER.forEach(function (k) { total += lblTypeCount(t, k); });
      var chip = function (k, label, n) {
        var on = t.type === k;
        return '<button class="lbl-chip' + (on ? ' is-on' : '') + '" type="button" data-lbl="type" data-type="' + k + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="lbl-chip__t">' + label + '</span><span class="lbl-chip__n">' + n + '</span></button>';
      };
      var chips = chip('all', 'Все типы', total) + LBL_TYPES_ORDER.map(function (k) { return chip(k, LBL_TYPE_CHIP[k], lblTypeCount(t, k)); }).join('');
      return '<div class="lbl-filters">' +
          '<div class="lbl-mode">' + seg('sale', 'В продаже') + seg('all', 'Вся номенклатура') + '</div>' +
          '<div class="lbl-chips">' + chips + '</div>' +
        '</div>';
    }

    function lblCatalogHtml() {
      var t = RT.lbl;
      var rows = lblFiltered(t);
      var list;
      if (!rows.length) {
        list = '<div class="lbl-empty"><span class="material-icons" aria-hidden="true">search_off</span><div class="lbl-empty__t">Ничего не найдено</div><div class="lbl-empty__s">Измените запрос или отбор</div></div>';
      } else {
        list = lblGrouped(rows).map(function (g) {
          /* во время поиска группы раскрыты: найденное не должно прятаться в свёрнутой группе */
          var col = !t.q && !!(t.collapsed && t.collapsed[g.name]);
          return '<div class="lbl-grp' + (col ? ' is-collapsed' : '') + '">' +
            '<button class="lbl-grp__head" type="button" data-lbl="grp" data-grp="' + esc(g.name) + '" aria-expanded="' + (col ? 'false' : 'true') + '">' +
              '<span class="material-icons lbl-grp__chev">' + (col ? 'keyboard_arrow_right' : 'keyboard_arrow_down') + '</span>' +
              '<span class="lbl-grp__name">' + esc(g.name) + '</span><span class="lbl-grp__n">' + g.items.length + '</span>' +
            '</button>' +
            (col ? '' : '<div class="lbl-grp__body">' + g.items.map(function (p) { return lblRowHtml(t, p); }).join('') + '</div>') +
          '</div>';
        }).join('');
      }
      return '<div class="lbl-catalog">' + (t.banner === 'ok' ? lblBannerHtml() : '') + '<div class="lbl-list">' + list + '</div></div>';
    }

    function lblVarHtml(t, x) {
      var sub = x.qty + ' ' + x.unit + ' · ' + (x.barcode || 'без штрихкода');
      return '<button class="lbl-var' + (t.variant === x.id ? ' is-sel' : '') + '" type="button" data-lbl="var" data-id="' + x.id + '"' + (t.busy ? ' disabled' : '') + '>' +
        '<span class="lbl-var__main"><span class="lbl-var__name">' + esc(x.name) + '</span>' +
        '<span class="lbl-var__sub">' + esc(sub) + '</span></span></button>';
    }

    function lblBannerHtml() {
      var t = RT.lbl;
      if (t.banner === 'ok') return '<div class="lbl-banner lbl-banner--ok"><span class="material-icons">check_circle</span><span>Задание принято в очередь печати</span></div>';
      if (t.banner === 'fail') return '<div class="lbl-banner lbl-banner--fail"><span class="material-icons">error</span><span>Не удалось поставить задание в очередь печати. Введённые данные сохранены — повторите печать.</span></div>';
      if (t.banner === 'noprinter') return '<div class="lbl-banner lbl-banner--warn"><span class="material-icons">warning</span><span>Принтер этикеток не настроен или недоступен. Задание в очередь не поставлено. Обратитесь к администратору.</span></div>';
      return '';
    }

    /* поле-значение — компонент ДС ds-input (M): подпись 12/16 внутри рамки, значение 16/24, поддержка/подсказка под рамкой.
       Само не редактируется: тап по полю открывает цифровую панель ввода (как поле «Остаток» в стоп-листе v3) */
    function lblInputHtml(o) {
      var cls = 'ds-input ds-input--m lbl-input' + (o.busy ? ' ds-input--disabled' : '');
      return '<div class="' + cls + '" role="button" tabindex="' + (o.busy ? '-1' : '0') + '" data-lbl="pad" data-key="' + o.key + '"' +
          ' aria-haspopup="dialog" aria-label="' + esc(o.label) + ': ' + esc(o.value) + '"' + (o.busy ? ' aria-disabled="true"' : '') + '>' +
        '<div class="ds-input__frame">' +
          '<div class="ds-input__content">' +
            '<span class="ds-input__label">' + esc(o.label) + '</span>' +
            '<span class="ds-input__field">' + esc(o.value) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="ds-input__support"><span class="ds-input__support">' + esc(o.hint) + '</span>' +
          (o.unit ? '<span class="ds-input__hint">' + esc(o.unit) + '</span>' : '') + '</div>' +
      '</div>';
    }

    /* цифровая панель ввода — 1:1 с панелью стоп-листа v3: «позиция, единица», подпись, поле ДС с крестиком,
       быстрые значения (количество в базовой единице), сетка 3×4 и «Закрыть». Значение пишется в модель сразу,
       ошибка — под полем панели; невалидное значение панель не закрывает */
    function lblPadHtml() {
      var t = RT.lbl;
      if (!t || !t.pad || t.busy) return '';
      var p = lblSelPos(t), v = lblSelVar(t);
      if (!p || !v) return '';
      var isQty = t.pad.key === 'qty';
      var val = String(isQty ? t.qty : t.tirage);
      var chk = isQty ? lblQtyCheck(t) : lblTirageCheck(t);
      var dec = isQty && v.kind !== 'pack';
      var label = isQty ? (dec ? 'Количество на этикетке' : 'Число фасовок') : 'Тираж';
      var ph = isQty ? (dec ? 'Введите количество' : 'Введите число фасовок') : 'Введите тираж';
      var quick = dec
        ? '<div class="lbl-pad__quick">' + LBL_QUICK.map(function (qq) {
            var on = val.replace('.', ',') === qq;
            return '<button class="lbl-qk' + (on ? ' is-on' : '') + '" type="button" data-lbl="padqk" data-val="' + qq + '">' + qq + '</button>';
          }).join('') + '</div>'
        : '';
      var grid = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'back'].map(function (k) {
        return '<button class="lbl-pad__k" type="button" data-lbl="padk" data-k="' + k + '"' +
          (k === 'back' ? ' aria-label="Стереть последний символ" title="Стереть"' : '') + '>' +
          (k === 'back' ? '<span class="material-icons">backspace</span>' : k) + '</button>';
      }).join('');
      return '<div class="lbl-padwrap">' +
        '<div class="lbl-pad" role="dialog" aria-modal="true" aria-label="' + esc(label) + '">' +
          '<div class="lbl-pad__head">' +
            '<div class="lbl-pad__title"><span class="lbl-pad__name">' + esc(p.name) + '</span><span class="lbl-pad__unit">' + esc(v.unit) + '</span></div>' +
            '<div class="lbl-pad__disp">' +
              '<div class="lbl-pad__label">' + esc(label) + '</div>' +
              '<div class="ds-input ds-input--m lbl-pad__field' + (chk.ok ? '' : ' ds-input--error') + '">' +
                '<div class="ds-input__frame">' +
                  '<div class="ds-input__content">' +
                    '<input class="ds-input__field" type="text" inputmode="' + (dec ? 'decimal' : 'numeric') + '" placeholder="' + esc(ph) + '"' +
                      ' autocomplete="off" spellcheck="false" data-lbl="padval" aria-label="' + esc(label) + '" value="' + esc(val) + '">' +
                  '</div>' +
                  '<button class="ds-input__icon lbl-pad__clear" type="button" data-lbl="padk" data-k="clear" aria-label="Очистить значение" title="Очистить"><span class="material-icons">close</span></button>' +
                '</div>' +
              '</div>' +
              '<div class="lbl-pad__err' + (chk.ok ? '' : ' is-on') + '" role="alert">' + esc(chk.ok ? '' : chk.err) + '</div>' +
            '</div>' +
          '</div>' +
          quick +
          '<div class="lbl-pad__grid">' + grid + '</div>' +
          '<div class="lbl-pad__acts"><button class="lbl-btn lbl-pad__cancel" type="button" data-lbl="padclose">Закрыть</button></div>' +
        '</div>' +
      '</div>';
    }

    /* карточка позиции: вариант печати · количество/фасовки и тираж в две колонки · итог и «Печать» внизу */
    function lblDetailHtml() {
      var t = RT.lbl;
      var p = lblSelPos(t);
      if (!p) return '';
      var v = lblSelVar(t);
      var qc = lblQtyCheck(t), tc = lblTirageCheck(t);
      var h = lblBannerHtml();
      h += '<div class="lbl-sec">Вариант печати</div><div class="lbl-vars">' +
        p.variants.map(function (x) { return lblVarHtml(t, x); }).join('') + '</div>';
      if (!v) {
        h += '<div class="lbl-hint">Выберите вариант печати</div>';
      } else {
        var colQ;
        if (v.kind === 'pack') {
          colQ = lblInputHtml({ key: 'qty', label: 'Число фасовок', value: t.qty, hint: '1 фасовка = ' + v.qty + ' ' + v.unit, busy: t.busy });
        } else {
          colQ = lblInputHtml({ key: 'qty', label: 'Количество на этикетке', value: t.qty, hint: 'От 0,001 до 999,999, не более трёх знаков', unit: v.unit, busy: t.busy });
        }
        var colT = lblInputHtml({ key: 'tirage', label: 'Тираж', value: t.tirage, hint: 'От 1 до 99 экземпляров', busy: t.busy });
        h += '<div class="lbl-params"><div class="lbl-col">' + colQ + '</div><div class="lbl-col">' + colT + '</div></div>';
      }
      var sum = v ? lblSummary(t) : '';
      var can = !!v && qc.ok && tc.ok && !t.busy;
      h += '<div class="lbl-printrow">' + (sum ? '<span class="lbl-sum">' + esc(sum) + '</span>' : '') +
        '<button class="lbl-print" type="button" data-lbl="print"' + (can ? '' : ' disabled') + '>' +
        (t.busy ? '<span class="lbl-spin"></span>Отправка…' : 'Печать') + '</button></div>';
      return '<div class="lbl-detail">' + h + '</div>';
    }

    function lblDialogHtml() {
      var t = RT.lbl;
      if (t.dialog !== 'barcode') return '';
      return '<div class="lbl-dlgwrap">' +
        '<div class="lbl-dlg" role="alertdialog" aria-modal="true" aria-label="Штрихкод недоступен">' +
          '<div class="lbl-dlg__title">Штрихкод недоступен</div>' +
          '<div class="lbl-dlg__text">Штрихкод этикетки нельзя корректно использовать или сформировать. Продолжить печать без штрихкода?</div>' +
          '<div class="lbl-dlg__btns">' +
            '<button class="lbl-btn" type="button" data-lbl="barcode-cancel">Отменить</button>' +
            '<button class="lbl-btn lbl-btn--accent" type="button" data-lbl="barcode-ok">Продолжить без штрихкода</button>' +
          '</div>' +
        '</div></div>';
    }

    function lblPopHtml() {
      var t = RT.lbl;
      var closeBtn = '<button class="lbl-iconbtn" type="button" data-lbl="close" aria-label="Закрыть окно и вернуться к заказам"><span class="material-icons">close</span></button>';
      var headBanner = t.headBanner
        ? '<div class="lbl-banner lbl-banner--new"><span class="material-icons">notifications_active</span><span>Новый заказ <b>№1029</b> · 3 блюда — экран продолжает обновляться</span></div>'
        : '';
      var p = t.sel ? lblSelPos(t) : null;
      /* карточка позиции: шапка «назад + имя позиции», как в карточке тех. карты; новый заказ показывается и здесь */
      if (p) {
        return '<section class="lbl-pop" role="dialog" aria-label="Этикетка: ' + esc(p.name) + '">' +
          '<header class="lbl-pop__head lbl-pop__head--card">' +
            '<div class="lbl-pop__titlerow">' +
              '<button class="lbl-back" type="button" data-lbl="back" aria-label="Назад к каталогу"' + (t.busy ? ' disabled' : '') + '><span class="material-icons">arrow_back</span></button>' +
              '<div class="lbl-ptitle">' +
                '<h1 class="lbl-pop__title"' + (p.long ? ' data-full="' + esc(p.name) + '"' : '') + '>' + esc(p.name) + '</h1>' +
              '</div>' + closeBtn +
            '</div>' + headBanner +
          '</header>' +
          '<div class="lbl-pop__body">' + lblDetailHtml() + '</div>' +
          lblPadHtml() +
          lblDialogHtml() +
        '</section>';
      }
      return '<section class="lbl-pop" role="dialog" aria-label="Этикетки">' +
        '<header class="lbl-pop__head">' +
          '<div class="lbl-pop__titlerow lbl-pop__titlerow--search">' +
            '<h1 class="lbl-pop__title">Этикетки</h1>' + lblSearchHtml() + closeBtn +
          '</div>' +
          '<div class="lbl-tdiv"></div>' + headBanner +
        '</header>' +
        lblFiltersHtml() +
        '<div class="lbl-pop__body">' + lblCatalogHtml() + '</div>' +
        lblDialogHtml() +
      '</section>';
    }

    function lblHtml() {
      var t = RT.lbl;
      if (!t || t.off) return '';
      return '<div class="lbl-backdrop" aria-hidden="true"></div>' + lblPopHtml();
    }

    function lblPaint() {
      var hostEl = RT.view && RT.view.querySelector('.kds-lbl-host');
      if (!hostEl) return;
      var act = document.activeElement;
      var actA = (act && act.getAttribute) ? act.getAttribute('data-lbl') : null;
      var isSearch = actA === 'q';
      var isPadVal = actA === 'padval';
      var caret = (isSearch || isPadVal) ? act.selectionStart : 0;
      var listEl = hostEl.querySelector('.lbl-list');
      var scrollTop = listEl ? listEl.scrollTop : 0;
      hostEl.innerHTML = lblHtml();
      if (isSearch) {
        var inp = hostEl.querySelector('[data-lbl="q"]');
        if (inp) { inp.focus(); try { inp.setSelectionRange(caret, caret); } catch (err) {} }
      } else if (RT.lbl && RT.lbl.pad) {
        /* панель ввода открыта: фокус в её поле — после ввода каретки, при открытии всё значение выделено */
        var pinp = hostEl.querySelector('[data-lbl="padval"]');
        if (pinp) {
          pinp.focus();
          try {
            if (isPadVal) pinp.setSelectionRange(caret, caret);
            else if (actA === 'pad' || RT.lbl.pad.fresh) { pinp.select(); RT.lbl.pad.fresh = false; }
            else pinp.setSelectionRange(pinp.value.length, pinp.value.length);
          } catch (err) {}
        }
      }
      var list2 = hostEl.querySelector('.lbl-list');
      if (list2 && scrollTop) list2.scrollTop = scrollTop;
    }

    /* Подсказка — базовый .kds-tip кадра (не свой): полное имя по тапу и запрет снять последний тип */
    var lblTipKind = null;
    var lblTipTimer = 0;
    function lblTipHide() {
      clearTimeout(lblTipTimer); lblTipTimer = 0; lblTipKind = null;
      var tip = RT.view && RT.view.querySelector('.kds-tip');
      if (tip) { tip.style.display = 'none'; tip.textContent = ''; }
    }
    function lblTipShow(text, el, ms, kind, onHide) {
      var tip = RT.view && RT.view.querySelector('.kds-tip');
      if (!tip || !el) return;
      tip.textContent = text;
      tip.style.display = 'block';
      var p = relPos(el, RT.view);
      var maxLeft = Math.max(8, RT.view.clientWidth - tip.offsetWidth - 8);
      var top = p.y + el.offsetHeight + 6;
      if (top + tip.offsetHeight > RT.view.clientHeight - 8) top = Math.max(8, p.y - tip.offsetHeight - 6);
      tip.style.left = Math.min(Math.max(p.x, 8), maxLeft) + 'px';
      tip.style.top = top + 'px';
      lblTipKind = kind;
      clearTimeout(lblTipTimer);
      lblTipTimer = setTimeout(function () { lblTipHide(); if (onHide) onHide(); }, ms);
    }
    function lblShowTip(el) {
      var txt = el.getAttribute('data-full') || '';
      if (lblTipKind === 'full') { lblTipHide(); return; }
      lblTipShow(txt, el, 3000, 'full');
    }

    function lblSend() {
      var t = RT.lbl;
      if (!t) return;
      t.busy = true; t.dialog = null; t.banner = null;
      lblPaint();
      RT._lblTok = (RT._lblTok || 0) + 1;
      var tok = RT._lblTok;
      setTimeout(function () {
        if (RT.lbl !== t || RT._lblTok !== tok) return;
        t.busy = false; t.banner = 'ok';
        t.sel = null; t.variant = null; t.qty = '1'; t.tirage = '1';
        t.barcodeWarn = false; t.warnVar = null; t.dialog = null; t.pad = null;
        lblPaint();
        /* баннер успеха гаснет через 4 с или при следующем действии (§6.7) */
        clearTimeout(RT._lblOkTimer);
        RT._lblOkTimer = setTimeout(function () {
          if (RT.lbl === t && t.banner === 'ok') { t.banner = null; lblPaint(); }
        }, 4000);
      }, 900);
    }

    function lblAct(a, el) {
      if (a === 'open') {
        render('lbl-catalog');
        if (LBL_MODE_MEM && RT.lbl) { RT.lbl.mode = LBL_MODE_MEM; lblPaint(); }
        return;
      }
      if (a === 'close') { render('base'); return; }
      var t = RT.lbl;
      if (!t) return;
      if (t.banner) { t.banner = null; clearTimeout(RT._lblOkTimer); }
      if (a === 'mode') {
        t.mode = el.getAttribute('data-mode'); LBL_MODE_MEM = t.mode;
        lblValidateSel(t); lblPaint(); return;
      }
      if (a === 'type') {
        t.type = el.getAttribute('data-type');
        lblPaint(); return;
      }
      if (a === 'grp') {
        var g = el.getAttribute('data-grp');
        t.collapsed = t.collapsed || {};
        t.collapsed[g] = !t.collapsed[g];
        lblPaint(); return;
      }
      if (a === 'clear') { t.q = ''; lblPaint(); return; }
      if (a === 'back') {
        if (t.busy) return;
        t.sel = null; t.variant = null; t.qty = '1'; t.tirage = '1';
        t.dialog = null; t.barcodeWarn = false; t.warnVar = null; t.pad = null;
        lblPaint(); return;
      }
      if (a === 'pick') {
        t.sel = el.getAttribute('data-id');
        t.variant = null; t.qty = '1'; t.tirage = '1';
        t.dialog = null; t.pad = null;
        var p = lblSelPos(t);
        t.variant = lblDefaultVar(p);
        lblPaint(); return;
      }
      if (a === 'var') {
        if (t.busy) return;
        var vid = el.getAttribute('data-id');
        /* повторный тап по уже выбранному варианту ничего не сбрасывает */
        if (t.variant === vid) return;
        t.variant = vid;
        t.qty = '1'; t.tirage = '1'; t.dialog = null; t.pad = null;
        lblPaint(); return;
      }
      if (a === 'pad') {
        if (t.busy || !lblSelVar(t)) return;
        var pk = el.getAttribute('data-key') === 'tirage' ? 'tirage' : 'qty';
        t.pad = { key: pk, orig: String(pk === 'qty' ? t.qty : t.tirage), fresh: true };
        lblPaint(); return;
      }
      if (a === 'padclose') {
        if (!t.pad) return;
        /* невалидное значение не принимаем: панель остаётся открытой, ошибка — под полем панели */
        var pchk = t.pad.key === 'qty' ? lblQtyCheck(t) : lblTirageCheck(t);
        if (!pchk.ok) {
          lblPaint();
          var bad = RT.view && RT.view.querySelector('[data-lbl="padval"]');
          if (bad) { bad.focus(); try { bad.select(); } catch (e) {} }
          return;
        }
        t.pad = null; lblPaint(); return;
      }
      if (a === 'padesc') {
        if (!t.pad) return;
        /* Esc и тап вне панели: валидное значение принимаем, невалидное — откат к значению до открытия */
        var ek = t.pad.key;
        var echk = ek === 'qty' ? lblQtyCheck(t) : lblTirageCheck(t);
        if (!echk.ok) { if (ek === 'qty') t.qty = t.pad.orig; else t.tirage = t.pad.orig; }
        t.pad = null; lblPaint(); return;
      }
      if (a === 'padqk') { if (!t.pad) return; t.qty = el.getAttribute('data-val'); lblPaint(); return; }
      if (a === 'padk') {
        if (!t.pad) return;
        var kk = el.getAttribute('data-k');
        var cur = String(t.pad.key === 'qty' ? t.qty : t.tirage);
        var next;
        if (kk === 'clear') next = '';
        else if (kk === 'back') next = cur.slice(0, -1);
        else if (kk === ',') next = (cur.indexOf(',') === -1 && cur.indexOf('.') === -1) ? (cur ? cur + ',' : '0,') : cur;
        else if (/^\d$/.test(kk)) next = cur + kk;
        else return;
        next = next.replace(/^0+(?=\d)/, '');
        if (next.length > 9) next = next.slice(0, 9);
        if (t.pad.key === 'qty') t.qty = next; else t.tirage = next;
        lblPaint(); return;
      }
      if (a === 'print') {
        if (t.busy) return;
        var v = lblSelVar(t);
        if (!v) { lblPaint(); return; }
        var qc = lblQtyCheck(t), tc = lblTirageCheck(t);
        if (!qc.ok || !tc.ok) { lblPaint(); return; }
        /* предупреждение относится к тому варианту, у которого непригодный штрихкод */
        if (t.barcodeWarn && (t.warnVar == null || t.warnVar === t.variant)) { t.dialog = 'barcode'; lblPaint(); return; }
        lblSend(); return;
      }
      if (a === 'barcode-ok') { t.barcodeWarn = false; t.warnVar = null; t.dialog = null; lblSend(); return; }
      if (a === 'barcode-cancel') { t.dialog = null; lblPaint(); return; }
    }

    function lblBind() {
      var view = RT.view;
      if (!view || view.getAttribute('data-lbl-bound')) return;
      view.setAttribute('data-lbl-bound', '1');
      view.addEventListener('click', function (e) {
        var t = RT.lbl;
        var target = e.target;
        /* тап по подложке панели ввода (вне самой панели) — как Esc: валидное принять, невалидное откатить */
        if (t && t.pad && target && target.classList && target.classList.contains('lbl-padwrap')) {
          e.preventDefault(); e.stopPropagation(); lblAct('padesc', target); return;
        }
        var el = (target && target.closest) ? target.closest('[data-lbl]') : null;
        var full = (t && target && target.closest) ? target.closest('[data-full]') : null;
        if (t && full && (!el || el.getAttribute('data-lbl') === 'pick')) {
          e.preventDefault(); e.stopPropagation(); lblShowTip(full); return;
        }
        if (!el || !view.contains(el)) return;
        var actName = el.getAttribute('data-lbl');
        /* поля ввода — нативное поведение (фокус, каретка, выделение) */
        if (actName === 'q' || actName === 'padval') return;
        e.preventDefault(); e.stopPropagation();
        lblAct(actName, el);
      }, true);
      view.addEventListener('input', function (e) {
        var inp = e.target, t = RT.lbl;
        if (!inp || !t) return;
        var a = inp.getAttribute ? inp.getAttribute('data-lbl') : null;
        if (a === 'q') { t.q = inp.value; t.banner = null; lblPaint(); return; }
        if (a === 'padval' && t.pad) {
          /* в поле панели — только цифры и одна запятая; знаки после запятой не обрезаем: ошибку покажет валидация */
          var v = String(inp.value || '').replace(/[^\d.,]/g, '').replace(/\./g, ',');
          var parts = v.split(',');
          if (parts.length > 2) v = parts[0] + ',' + parts.slice(1).join('');
          v = v.replace(/^0+(?=\d)/, '');
          if (v.length > 9) v = v.slice(0, 9);
          if (inp.value !== v) inp.value = v;
          if (t.pad.key === 'qty') t.qty = v; else t.tirage = v;
          t.banner = null;
          lblPaint();
        }
      }, true);
      view.addEventListener('keydown', function (e) {
        var inp = e.target;
        if (!inp || !RT.lbl) return;
        var a = inp.getAttribute ? inp.getAttribute('data-lbl') : null;
        if (a === 'q') { if (e.key === 'Enter') e.preventDefault(); return; }
        if (a === 'pad') {
          if ((e.key === 'Enter' || e.key === ' ') && !RT.lbl.pad) { e.preventDefault(); lblAct('pad', inp); }
          return;
        }
        if (a === 'padval') {
          if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); lblAct('padclose', inp); }
          else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); lblAct('padesc', inp); }
        }
      }, true);
    }

    /* ── экраны ── */
    function lblScreen(pill, cfg, anno) {
      return {
        nw: 1280, nh: 800, pill: pill, stat: 'Заказов: 3', total: '34',
        orders: JSON.parse(JSON.stringify(SCREENS['base'].orders || [])),
        lbl: true, lblCfg: cfg || {}, anno: anno || ''
      };
    }

    SCREENS['base'].lblEntry = 'foot';
    SCREENS['base'].lblAnno = true;
    SCREENS['base'].pill = 'Экран заказов · вход «Этикетки» в подвале';
    SCREENS['base'].anno = 'Экран заказов 1:1 из базы (KDS/Grid order) + кнопка «Этикетки» в подвале слева от «Отменить»: вход самостоятельный, не привязан к заказу, блюду или статусу. Закрытие окна во время начатой постановки постановку не отменяет: при повторном открытии — чистое состояние (lbl-catalog).';

    SCREENS['base-head'] = JSON.parse(JSON.stringify(SCREENS['base']));
    SCREENS['base-head'].lblEntry = 'head';
    SCREENS['base-head'].pill = 'Экран заказов · вход в шапке (вариант Б)';
    SCREENS['base-head'].anno = 'Вариант Б: иконка label 24 в шапке (первая в группе, не рядом с «питание/настройки»).';

    SCREENS['base-off'] = JSON.parse(JSON.stringify(SCREENS['base']));
    delete SCREENS['base-off'].lblEntry;
    SCREENS['base-off'].pill = 'Экран заказов · входа нет';
    SCREENS['base-off'].anno = 'Входа «Этикетки» нет: настройка «Печать этикеток» выключена или персональная работа без права на печать этикеток (сотрудник не идентифицирован / нет доступа); работа с заказами не меняется.';

    var LBL_SCREENS = {
      'lbl-catalog': lblScreen('Окно печати · «В продаже», все типы', { mode: 'sale' },
        'Окно «Этикетки» 1248×768 (inset 16) поверх экрана заказов без затемнения. Каталог на всю ширину: режим «В продаже» / «Вся номенклатура», поиск 48 в шапке; чипы отбора — «Все типы N» и «Блюда» / «Модификаторы» / «Заготовки» / «Продукты/товары» со счётчиками, активен один (жёлтая рамка); группы по категориям. Тап по позиции открывает её карточку. Длинное название в строке 52 обрезается многоточием, в заголовке карточки — тоже; полное имя — подсказкой по тапу по заголовку.'),
      'lbl-filter': lblScreen('Отбор · «Вся номенклатура» + чип «Заготовки»', { mode: 'all', type: 'prep' },
        'Режим «Вся номенклатура» и отбор по типу в одном экране: активен сегмент «Вся номенклатура» и чип «Заготовки» — в списке только заготовка «Соус бешамель». Чип «Все типы» снимает отбор (в «Всей номенклатуре» видны все три позиции, включая заготовку); повторный тап по активному чипу ничего не меняет.'),
      'lbl-search': lblScreen('Поиск «соус» · группировка сохранена', { mode: 'all', q: 'соус' },
        'Поиск по названию и артикулу: в списке три позиции, группировка сохранена, в группе — счётчик. При непустом запросе в подписи строки показывается артикул («продукт · Артикул: 000123»); поиск по артикулу «000123» находит «Соус песто».'),
      'lbl-search-empty': lblScreen('Поиск без результатов', { mode: 'all', q: 'пицца' },
        'Пустой результат поиска: «Ничего не найдено / Измените запрос или отбор» (поиск и отбор не сброшены).'),
      'lbl-variants': lblScreen('Позиция · базовая единица, 1:1 и фасовки', { mode: 'sale', sel: 'pesto' },
        'Карточка позиции «Соус песто»: слева «Назад» к каталогу, заголовок — имя позиции. Четыре варианта печати; при открытии карточки по умолчанию выбран базовый вариант («Базовая единица») — поля-значения «Количество на этикетке» и «Тираж», итог и активная «Печать» видны сразу. Поля только показывают значение: тап по полю открывает цифровую панель ввода. Тап по фасовке переключает вариант: «Число фасовок», подсказка «1 фасовка = 10 шт.».'),
      'lbl-qty-base': lblScreen('Базовая единица · количество и быстрые значения', { mode: 'sale', sel: 'pesto', variant: 'base', qty: '0,5', pad: 'qty' },
        'Базовая единица без штрихкода (подпись «без штрихкода»): тап по полю «Количество на этикетке» открывает цифровую панель ввода 1:1 со стоп-листом v3 — заголовок «Соус песто, шт.», подпись «Количество на этикетке», поле ДС с крестиком очистки, быстрые значения 0,25…2, сетка 3×4 (1…9, «,», 0, стереть), «Закрыть» 56 во всю ширину. Выбрано быстрое значение «0,5» (кнопка подсвечена), значение сразу пишется в карточку: итог «К печати: 1 экземпляр · на каждой 0,5 шт.». Значение в поле панели — 22/28 700, как в стоп-листе. Для фасовки 1:1 то же поле; у позиции с единственным вариантом (Соус чили, «порция») вариант выбирается автоматически.'),
      'lbl-pack-tirage': lblScreen('Фасовка · число фасовок и тираж', { mode: 'sale', sel: 'pesto', variant: 'big', qty: '3', tirage: '2' },
        'Пакет большой (10 шт.): «Число фасовок» — целое 1–99, подсказка «1 фасовка = 10 шт.»; фасовок 3, тираж 2 → итог «К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)», кнопка «Печать» активна. Поля-значения открывают ту же цифровую панель (для фасовки и тиража — только целые, без быстрых значений).'),
      'lbl-invalid': lblScreen('Недопустимое значение · количество 0,0005', { mode: 'sale', sel: 'pesto', variant: 'base', qty: '0,0005', pad: 'qty' },
        'Ошибка значения в цифровой панели: введено «0,0005» — поле панели с красной рамкой, под ним текст «Не более трёх знаков после запятой»; «Закрыть» панель не закрывает, пока значение не исправлено, Esc и тап вне панели откатывают к значению до открытия. В карточке итог скрыт, «Печать» недоступна. Та же механика у тиража и числа фасовок: «100» → «Введите целое число от 1 до 99».'),
      'lbl-sending': lblScreen('Постановка выполняется', { mode: 'sale', sel: 'pesto', variant: 'big', qty: '3', tirage: '2', busy: true },
        'Кнопка в состоянии отправки: спиннер и «Отправка…», поля и варианты недоступны; окно не закрывается; повторное нажатие невозможно.'),
      'lbl-ok': lblScreen('Задание принято в очередь', { mode: 'sale', q: 'соус', banner: 'ok' },
        'Успех: возврат в каталог, баннер «Задание принято в очередь печати» над списком, отбор и поиск сохранены; баннер гаснет через 4 с.'),
      'lbl-fail': lblScreen('Отказ или ошибка постановки', { mode: 'sale', sel: 'pesto', variant: 'big', qty: '3', tirage: '2', banner: 'fail' },
        'Ошибка очереди: баннер «Не удалось поставить задание в очередь печати. Введённые данные сохранены — повторите печать.», «Печать» активна для повтора. Если принтер не настроен или недоступен — жёлтый баннер «Принтер этикеток не настроен или недоступен. Задание в очередь не поставлено. Обратитесь к администратору.»; введённые данные тоже сохранены.'),
      'lbl-barcode': lblScreen('Предупреждение о штрихкоде', { mode: 'sale', sel: 'pesto', variant: 'big', qty: '3', tirage: '2', dialog: 'barcode', barcodeWarn: true },
        'Диалог «Штрихкод недоступен» поверх карточки позиции: «Отменить» слева, акцентная «Продолжить без штрихкода» справа.'),
      'lbl-neworder': lblScreen('Окно открыто · новый заказ', { mode: 'sale', headBanner: true },
        'Окно открыто, приходит новый заказ: баннер «Новый заказ №1029 · 3 блюда — экран продолжает обновляться»; окно не закрывается, работа не прерывается. Тот же баннер виден и в карточке позиции, введённые значения не сбрасываются.'),
      'story': lblScreen('Прогон сценариев · 16 пунктов', { off: true },
        'Анимированный прогон сквозных сценариев (16 шагов): вход, каталог, отбор, поиск, выбор позиции, параметры, штрихкод, очередь, ошибка, отказ, повтор, повторное открытие, новый заказ. Клик по номеру шага — переход.')
    };
    Object.keys(LBL_SCREENS).forEach(function (k) { SCREENS[k] = LBL_SCREENS[k]; });
    SCREENS['story'].story = true;

    /* постер «Пиктограммы» (§2 п.8, §6.12 ТЗ): кандидаты иконок, ни одна не утверждена */
    SCREENS['icons'] = {
      nw: 1280, nh: 800, pill: 'Пиктограммы', stat: 'Заказов: 3', total: '34',
      orders: JSON.parse(JSON.stringify(SCREENS['base'].orders || [])),
      lblAnno: true,
      anno: 'Постер «Пиктограммы»: кандидаты иконок слоя этикеток и альтернативы для входа; все помечены «кандидат, не утверждена».',
      posters: {
        cards: [
          { row: [
            { ico: 'label', title: 'Этикетки', sub: 'вход (варианты А и Б), заголовок окна, пустая панель · кандидат, не утверждена' },
            { ico: 'sell', title: 'sell', sub: 'альтернатива для входа · кандидат, не утверждена' },
            { ico: 'label_important', title: 'label_important', sub: 'альтернатива для входа · кандидат, не утверждена' }
          ] },
          { row: [
            { ico: 'search', title: 'Поиск', sub: 'поле поиска · кандидат, не утверждена' },
            { ico: 'close', title: 'Закрыть', sub: 'крестик окна, очистка поиска · кандидат, не утверждена' },
            { ico: 'notifications_active', title: 'Новый заказ', sub: 'баннер в шапке окна · кандидат, не утверждена' }
          ] },
          { row: [
            { ico: 'check_circle', title: 'Успех', sub: 'баннер «Задание принято в очередь печати» · кандидат, не утверждена' },
            { ico: 'error', title: 'Ошибка', sub: 'баннер отказа (в наборе ДС нет error_outline — взят error) · кандидат, не утверждена' },
            { ico: 'warning', title: 'Предупреждение', sub: 'принтер не настроен или недоступен · кандидат, не утверждена' }
          ] },
          { row: [
            { ico: 'keyboard_arrow_down', title: 'Группа раскрыта', sub: 'аккордеон, как в «Тех. картах» и стоп-листе v3 · кандидат, не утверждена' },
            { ico: 'keyboard_arrow_right', title: 'Группа свёрнута', sub: 'аккордеон · кандидат, не утверждена' },
            { ico: 'info', title: 'info', sub: 'служебные сообщения и подсказки · кандидат, не утверждена' }
          ] }
        ],
        note: 'Все иконки — кандидаты, не утверждены; взяты из набора ДС (icons.css). В прогоне сценариев (story) дополнительно pause, play_arrow, replay, stop — как в прогоне «Координатной сетки». В наборе ДС нет error_outline, expand_more, chevron_right, local_offer — заменены на error, keyboard_arrow_down/right, sell.'
      }
    };

    /* ── прогон сценариев ── */
    var LBL_STORY = { on: false, i: 0, timer: null, paused: false, sub: [], steps: [], pollTimer: 0, pollN: 0 };

    function lblStoryClearSub() {
      LBL_STORY.sub.forEach(function (id) { clearTimeout(id); });
      LBL_STORY.sub = [];
    }
    function lblStoryLater(fn, ms) { LBL_STORY.sub.push(setTimeout(fn, ms)); }
    function lblStoryState(c) { RT.lbl = lblSeed(c || {}); lblPaint(); }

    LBL_STORY.steps = [
      { t: 'Экран заказов', ms: 2400, run: function () { lblStoryState({ off: true }); } },
      { t: 'Окно печати', ms: 2600, run: function () { lblStoryState({ mode: 'sale' }); } },
      { t: '«Вся номенклатура»', ms: 2600, run: function () { lblStoryState({ mode: 'all' }); } },
      { t: 'Отбор «Заготовки»', ms: 2600, run: function () { lblStoryState({ mode: 'all', type: 'prep' }); } },
      { t: 'Все типы', ms: 2600, run: function () { lblStoryState({ mode: 'all' }); } },
      { t: 'Поиск «соус»', ms: 3000, run: function () { lblStoryState({ mode: 'all', q: 'соус' }); } },
      { t: 'Соус песто', ms: 2800, run: function () { lblStoryState({ mode: 'all', q: 'соус', sel: 'pesto' }); } },
      { t: 'Фасовка, количество, тираж', ms: 3000, run: function () { lblStoryState({ mode: 'all', q: 'соус', sel: 'pesto', variant: 'big', qty: '3', tirage: '2' }); } },
      { t: 'Предупреждение о штрихкоде', ms: 3000, run: function () { lblStoryState({ mode: 'all', q: 'соус', sel: 'pesto', variant: 'big', qty: '3', tirage: '2', dialog: 'barcode' }); } },
      { t: 'Задание в очереди', ms: 3600, run: function (instant) {
          if (instant) { lblStoryState({ mode: 'all', q: 'соус', banner: 'ok' }); return; }
          lblStoryState({ mode: 'all', q: 'соус', sel: 'pesto', variant: 'big', qty: '3', tirage: '2', busy: true });
          lblStoryLater(function () { lblStoryState({ mode: 'all', q: 'соус', banner: 'ok' }); }, 900);
        } },
      { t: 'Соус чили', ms: 2800, run: function () { lblStoryState({ mode: 'all', q: 'соус', sel: 'chili' }); } },
      { t: 'Ошибка и исправление', ms: 3600, run: function (instant) {
          if (instant) { lblStoryState({ mode: 'all', q: 'соус', sel: 'pesto', variant: 'base', qty: '0,5' }); return; }
          lblStoryState({ mode: 'all', q: 'соус', sel: 'pesto', variant: 'base', qty: '0,0005', pad: 'qty' });
          lblStoryLater(function () { lblStoryState({ mode: 'all', q: 'соус', sel: 'pesto', variant: 'base', qty: '0,5' }); }, 1500);
        } },
      { t: 'Отказ постановки', ms: 3000, run: function () { lblStoryState({ mode: 'all', q: 'соус', sel: 'pesto', variant: 'big', qty: '3', tirage: '2', banner: 'fail' }); } },
      { t: 'Повтор печати', ms: 3400, run: function (instant) {
          if (instant) { lblStoryState({ mode: 'all', q: 'соус', banner: 'ok' }); return; }
          lblStoryState({ mode: 'all', q: 'соус', sel: 'pesto', variant: 'big', qty: '3', tirage: '2', busy: true });
          lblStoryLater(function () { lblStoryState({ mode: 'all', q: 'соус', banner: 'ok' }); }, 900);
        } },
      { t: 'Закрытие и повторное открытие', ms: 3400, run: function (instant) {
          if (instant) { lblStoryState({ mode: 'sale' }); return; }
          lblStoryState({ off: true });
          lblStoryLater(function () { lblStoryState({ mode: 'sale' }); }, 1100);
        } },
      { t: 'Новый заказ', ms: 3400, run: function (instant) {
          if (instant) { lblStoryState({ mode: 'sale', headBanner: true }); return; }
          lblStoryState({ mode: 'sale', headBanner: true });
          lblStoryLater(function () { lblStoryState({ off: true }); }, 2000);
        } }
    ];

    function lblStoryRail() {
      var rail = document.querySelector('.kds-rail');
      if (!rail) return;
      rail.innerHTML = LBL_STORY.steps.map(function (s, i) {
        return '<div class="kds-rail__item' + (i < LBL_STORY.i ? ' is-done' : '') +
          (i === LBL_STORY.i ? ' is-on' : '') + '" data-lblstep="' + i + '">' +
          '<span class="kds-rail__dot"></span>' +
          '<span class="kds-rail__num">' + (i + 1) + '</span>' +
          '<span>' + s.t + '</span></div>';
      }).join('');
      var on = rail.querySelector('.is-on');
      if (on && rail.scrollHeight > rail.clientHeight) {
        var top = on.offsetTop - rail.offsetTop;
        if (top < rail.scrollTop) rail.scrollTop = top - 4;
        else if (top + on.offsetHeight > rail.scrollTop + rail.clientHeight) rail.scrollTop = top + on.offsetHeight - rail.clientHeight + 4;
      }
    }
    function lblStoryControls() {
      var bar = document.querySelector('.dsr-bar');
      if (!bar) return;
      var el = bar.querySelector('.kds-show-bar');
      if (!el) {
        el = document.createElement('span');
        el.className = 'kds-show-bar';
        el.addEventListener('click', function (e) {
          var b = (e.target && e.target.closest) ? e.target.closest('[data-lblshow]') : null;
          if (b) lblStoryControl(b.getAttribute('data-lblshow'));
        });
        bar.appendChild(el);
      }
      el.innerHTML =
        '<button type="button" data-lblshow="toggle" title="' + (LBL_STORY.paused ? 'Продолжить' : 'Пауза') + '"><span class="material-icons">' + (LBL_STORY.paused ? 'play_arrow' : 'pause') + '</span></button>' +
        '<button type="button" data-lblshow="restart" title="Заново"><span class="material-icons">replay</span></button>' +
        '<button type="button" data-lblshow="stop" title="Остановить"><span class="material-icons">stop</span></button>';
    }
    function lblStorySet(i, instant) {
      lblStoryClearSub();
      LBL_STORY.i = i;
      var s = LBL_STORY.steps[i];
      if (!s) return;
      try { if (s.run) s.run(!!instant); } catch (err) {}
      lblStoryRail();
    }
    function lblStoryNext() {
      if (!LBL_STORY.on || LBL_STORY.paused) return;
      var next = LBL_STORY.i + 1;
      if (next >= LBL_STORY.steps.length) { LBL_STORY.paused = true; lblStoryControls(); return; }
      lblStorySet(next, false);
      LBL_STORY.timer = setTimeout(lblStoryNext, LBL_STORY.steps[next].ms);
    }
    function lblStorySeek(i) {
      clearTimeout(LBL_STORY.timer);
      for (var k = 0; k <= i; k++) { try { if (LBL_STORY.steps[k].run) LBL_STORY.steps[k].run(true); } catch (err) {} }
      lblStoryClearSub();
      LBL_STORY.i = i; LBL_STORY.paused = true;
      lblStoryRail(); lblStoryControls();
    }
    function lblStoryControl(action) {
      if (action === 'toggle') {
        LBL_STORY.paused = !LBL_STORY.paused;
        clearTimeout(LBL_STORY.timer);
        if (!LBL_STORY.paused) LBL_STORY.timer = setTimeout(lblStoryNext, 500);
      }
      if (action === 'restart') {
        clearTimeout(LBL_STORY.timer); lblStoryClearSub();
        LBL_STORY.paused = false;
        lblStorySet(0, true);
        LBL_STORY.timer = setTimeout(lblStoryNext, LBL_STORY.steps[0].ms);
      }
      if (action === 'stop') {
        LBL_STORY.paused = true;
        clearTimeout(LBL_STORY.timer); lblStoryClearSub();
      }
      lblStoryControls();
    }
    function lblStoryStop() {
      if (!LBL_STORY.on) return;
      LBL_STORY.on = false; LBL_STORY.paused = true;
      clearTimeout(LBL_STORY.timer); lblStoryClearSub();
      clearTimeout(LBL_STORY.pollTimer); LBL_STORY.pollTimer = 0; LBL_STORY.pollN = 0;
      var rail = document.querySelector('.kds-rail');
      if (rail && rail.parentNode) rail.parentNode.removeChild(rail);
      var bar = document.querySelector('.dsr-bar .kds-show-bar');
      if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
      document.body.classList.remove('show-mode');
      LBL_STORY.i = 0;
    }
    /* панель ревью (.dsr-bar) собирается асинхронно после загрузки layouts.js — добираем кнопки */
    function lblStoryPoll() {
      if (!LBL_STORY.on) return;
      if (document.querySelector('.dsr-bar .kds-show-bar')) return;
      lblStoryControls();
      LBL_STORY.pollN += 1;
      if (LBL_STORY.pollN < 80) LBL_STORY.pollTimer = setTimeout(lblStoryPoll, 200);
    }
    function lblStoryMount() {
      lblStoryStop();
      LBL_STORY.on = true; LBL_STORY.i = 0; LBL_STORY.paused = false;
      document.body.classList.add('show-mode');
      var boards = document.querySelector('.kds-boards');
      if (boards && !boards.querySelector('.kds-rail')) {
        var rail = document.createElement('div');
        rail.className = 'kds-rail';
        rail.addEventListener('click', function (e) {
          var it = (e.target && e.target.closest) ? e.target.closest('[data-lblstep]') : null;
          if (it) lblStorySeek(+it.getAttribute('data-lblstep'));
        });
        boards.appendChild(rail);
      }
      lblStorySet(0, true);
      lblStoryPoll();
      LBL_STORY.timer = setTimeout(lblStoryNext, LBL_STORY.steps[0].ms);
    }
