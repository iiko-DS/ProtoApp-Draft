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
        { id: 'v1', name: 'фасовка 1 шт.', kind: 'one', qty: 1, unit: 'шт.', barcode: '2110003000018' },
        { id: 'sm', name: 'пакет малый', kind: 'pack', qty: 5, unit: 'шт.', barcode: '2110003000025' },
        { id: 'big', name: 'пакет большой', kind: 'pack', qty: 10, unit: 'шт.', barcode: '2110003000032' }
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
        if (!t.types[p.type]) return false;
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
      var types = { dish: true, mod: true, prep: true, prod: true };
      if (c.types) {
        types = { dish: false, mod: false, prep: false, prod: false };
        LBL_TYPES_ORDER.forEach(function (k) { if (c.types[k]) types[k] = true; });
      }
      var st = {
        off: !!c.off,
        mode: c.mode || 'sale',
        types: types,
        q: c.q || '',
        sel: c.sel || null,
        variant: c.variant || null,
        qty: c.qty == null ? '1' : String(c.qty),
        tirage: c.tirage == null ? '1' : String(c.tirage),
        busy: !!c.busy,
        barcodeWarn: !!c.barcodeWarn,
        warnVar: null,
        tip: c.tip || null,
        dialog: c.dialog || null,
        banner: c.banner || null,
        headBanner: !!c.headBanner,
        newOrder: !!c.newOrder,
        longDemo: !!c.longDemo,
        collapsed: {}
      };
      if (st.sel && !st.variant) {
        var p = null;
        for (var i = 0; i < LBL_POS.length; i++) if (LBL_POS[i].id === st.sel) p = LBL_POS[i];
        if (p && p.variants.length === 1) st.variant = p.variants[0].id;
      }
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

    function lblRowHtml(t, p) {
      return '<button class="lbl-row' + (t.sel === p.id ? ' is-sel' : '') + '" type="button" data-lbl="pick" data-id="' + p.id + '">' +
        '<span class="lbl-row__main"><span class="lbl-row__name">' + esc(p.name) + '</span>' +
        '<span class="lbl-row__sub">' + esc(p.art + ' · ' + LBL_TYPE_ONE[p.type]) + '</span></span></button>';
    }

    function lblAllTypesOn(t) {
      for (var i = 0; i < LBL_TYPES_ORDER.length; i++) if (!t.types[LBL_TYPES_ORDER[i]]) return false;
      return true;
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

    /* Ряд фильтров под шапкой: режим · типы · подпись режима.
       «Выбраны все» = отбора нет: чипы нейтральные; жёлтые — только выбранные при суженном отборе. */
    function lblFiltersHtml() {
      var t = RT.lbl;
      var seg = function (m, label) {
        return '<button class="lbl-seg' + (t.mode === m ? ' is-on' : '') + '" type="button" data-lbl="mode" data-mode="' + m + '">' + label + '</button>';
      };
      var allOn = lblAllTypesOn(t);
      var chips = LBL_TYPES_ORDER.map(function (k) {
        var cls = 'lbl-chip';
        if (!allOn) cls += t.types[k] ? ' is-on' : ' is-off';
        return '<button class="' + cls + '" type="button" data-lbl="type" data-type="' + k + '" aria-pressed="' + (t.types[k] ? 'true' : 'false') + '">' +
          '<span class="lbl-chip__t">' + LBL_TYPE_CHIP[k] + '</span><span class="lbl-chip__n">' + lblTypeCount(t, k) + '</span></button>';
      }).join('');
      var hintMode = t.mode === 'all' ? 'Вся номенклатура отделения' : 'Только позиции меню отделения';
      return '<div class="lbl-filters">' +
          '<div class="lbl-mode">' + seg('sale', 'В продаже') + seg('all', 'Вся номенклатура') + '</div>' +
          '<div class="lbl-chips">' + chips + '</div>' +
          '<span class="lbl-toolhint">' + hintMode + '</span>' +
        '</div>';
    }

    function lblCatalogHtml() {
      var t = RT.lbl;
      var rows = lblFiltered(t);
      var list;
      if (!rows.length) {
        list = '<div class="lbl-empty"><div class="lbl-empty__t">Ничего не найдено</div><div class="lbl-empty__s">Измените запрос или отбор</div></div>';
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

    /* карточка позиции: вариант печати · количество/фасовки и тираж в две колонки · итог и «Печать» внизу */
    function lblDetailHtml() {
      var t = RT.lbl;
      var p = lblSelPos(t);
      if (!p) return '';
      var v = lblSelVar(t);
      var qc = lblQtyCheck(t), tc = lblTirageCheck(t);
      var qerr = qc.ok ? '' : qc.err, terr = tc.ok ? '' : tc.err;
      var dis = t.busy ? ' disabled' : '';
      var h = lblBannerHtml();
      h += '<div class="lbl-sec">Вариант печати</div><div class="lbl-vars">' +
        p.variants.map(function (x) { return lblVarHtml(t, x); }).join('') + '</div>';
      if (!v) {
        h += '<div class="lbl-hint">Выберите вариант печати</div>';
      } else {
        var colQ;
        if (v.kind === 'pack') {
          colQ = '<div class="lbl-sec">Число фасовок</div>' +
            '<div class="lbl-fieldwrap"><input class="lbl-field' + (qerr ? ' is-err' : '') + '" type="text" inputmode="numeric" data-lbl="qty" aria-label="Число фасовок" value="' + esc(t.qty) + '"' + dis + '></div>' +
            (qerr ? '<div class="lbl-err">' + esc(qerr) + '</div>' : '<div class="lbl-hint">1 фасовка = ' + v.qty + ' ' + v.unit + '</div>');
        } else {
          colQ = '<div class="lbl-sec">Количество на этикетке</div>' +
            '<div class="lbl-fieldwrap"><input class="lbl-field' + (qerr ? ' is-err' : '') + '" type="text" inputmode="decimal" data-lbl="qty" aria-label="Количество на этикетке" value="' + esc(t.qty) + '"' + dis + '>' +
              '<span class="lbl-field__unit">' + esc(v.unit) + '</span></div>' +
            (qerr ? '<div class="lbl-err">' + esc(qerr) + '</div>' : '<div class="lbl-hint">От 0,001 до 999,999, не более трёх знаков</div>') +
            '<div class="lbl-quick">' + LBL_QUICK.map(function (qq) {
              var on = String(t.qty).replace('.', ',') === qq;
              return '<button class="lbl-qk' + (on ? ' is-on' : '') + '" type="button" data-lbl="qk" data-val="' + qq + '"' + dis + '>' + qq + '</button>';
            }).join('') + '</div>';
        }
        var colT = '<div class="lbl-sec">Тираж</div>' +
          '<div class="lbl-fieldwrap"><input class="lbl-field' + (terr ? ' is-err' : '') + '" type="text" inputmode="numeric" data-lbl="tirage" aria-label="Тираж" value="' + esc(t.tirage) + '"' + dis + '></div>' +
          (terr ? '<div class="lbl-err">' + esc(terr) + '</div>' : '<div class="lbl-hint">От 1 до 99 экземпляров</div>');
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
      var live = '<span class="lbl-live' + (t.newOrder ? ' is-new' : '') + '"><span class="lbl-live__dot"></span>Заказов: 34</span>';
      var closeBtn = '<button class="lbl-iconbtn" type="button" data-lbl="close" aria-label="Закрыть окно и вернуться к заказам"><span class="material-icons">close</span></button>';
      var headBanner = t.headBanner
        ? '<div class="lbl-banner lbl-banner--new"><span class="material-icons">notifications_active</span><span>Новый заказ <b>№1029</b> · 3 блюда — экран продолжает обновляться</span></div>'
        : '';
      var p = t.sel ? lblSelPos(t) : null;
      /* карточка позиции: шапка «назад + имя позиции», как в карточке тех. карты; новый заказ показывается и здесь */
      if (p) {
        return '<section class="lbl-pop" role="dialog" aria-label="Этикетка: ' + esc(p.name) + '">' +
          '<header class="lbl-pop__head">' +
            '<div class="lbl-pop__titlerow">' +
              '<button class="lbl-back" type="button" data-lbl="back" aria-label="Назад к каталогу"' + (t.busy ? ' disabled' : '') + '><span class="material-icons">arrow_back</span></button>' +
              '<div class="lbl-ptitle">' +
                '<h1 class="lbl-pop__title"' + (p.long ? ' data-full="' + esc(p.name) + '"' : '') + '>' + esc(p.name) + '</h1>' +
                '<div class="lbl-pos__sub">' + esc(p.art + ' · ' + LBL_TYPE_ONE[p.type] + ' · ' + p.group) + '</div>' +
              '</div>' + live + closeBtn +
            '</div>' + headBanner +
          '</header>' +
          '<div class="lbl-pop__body">' + lblDetailHtml() + '</div>' +
          lblDialogHtml() +
        '</section>';
      }
      return '<section class="lbl-pop" role="dialog" aria-label="Этикетки">' +
        '<header class="lbl-pop__head">' +
          '<div class="lbl-pop__titlerow">' +
            '<h1 class="lbl-pop__title">Этикетки</h1>' + lblSearchHtml() + live + closeBtn +
          '</div>' + headBanner +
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
      var isField = (actA === 'q' || actA === 'qty' || actA === 'tirage');
      var caret = isField ? act.selectionStart : 0;
      var listEl = hostEl.querySelector('.lbl-list');
      var scrollTop = listEl ? listEl.scrollTop : 0;
      hostEl.innerHTML = lblHtml();
      if (isField) {
        var inp = hostEl.querySelector('[data-lbl="' + actA + '"]');
        if (inp) { inp.focus(); try { inp.setSelectionRange(caret, caret); } catch (err) {} }
      }
      var list2 = hostEl.querySelector('.lbl-list');
      if (list2 && scrollTop) list2.scrollTop = scrollTop;
      lblSyncTypeTip();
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
    function lblSyncTypeTip() {
      var t = RT.lbl;
      if (!t || !RT.view) return;
      if (t.tip !== 'lasttype') {
        if (lblTipKind === 'type') lblTipHide();
        return;
      }
      if (lblTipKind === 'type') return;
      var chip = RT.view.querySelector('.lbl-chip.is-on');
      if (!chip) return;
      lblTipShow('Хотя бы один тип должен остаться выбранным', chip, 3000, 'type', function () {
        if (RT.lbl && RT.lbl.tip === 'lasttype') RT.lbl.tip = null;
      });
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
        t.barcodeWarn = false; t.warnVar = null; t.dialog = null;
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
        t.tip = null;
        lblValidateSel(t); lblPaint(); return;
      }
      if (a === 'type') {
        var k = el.getAttribute('data-type');
        if (t.types[k]) {
          var on = LBL_TYPES_ORDER.filter(function (x) { return t.types[x]; }).length;
          if (on === 1) { t.tip = 'lasttype'; lblPaint(); return; }
          t.types[k] = false;
        } else {
          t.types[k] = true;
        }
        t.tip = null;
        lblValidateSel(t); lblPaint(); return;
      }
      if (a === 'grp') {
        var g = el.getAttribute('data-grp');
        t.collapsed = t.collapsed || {};
        t.collapsed[g] = !t.collapsed[g];
        lblPaint(); return;
      }
      if (a === 'clear') { t.q = ''; t.tip = null; lblPaint(); return; }
      if (a === 'back') {
        if (t.busy) return;
        t.sel = null; t.variant = null; t.qty = '1'; t.tirage = '1';
        t.tip = null; t.dialog = null; t.barcodeWarn = false; t.warnVar = null;
        lblPaint(); return;
      }
      if (a === 'pick') {
        t.sel = el.getAttribute('data-id');
        t.variant = null; t.qty = '1'; t.tirage = '1';
        t.tip = null; t.dialog = null;
        var p = lblSelPos(t);
        if (p && p.variants.length === 1) t.variant = p.variants[0].id;
        lblPaint(); return;
      }
      if (a === 'var') {
        if (t.busy) return;
        var vid = el.getAttribute('data-id');
        /* повторный тап по уже выбранному варианту ничего не сбрасывает */
        if (t.variant === vid) return;
        t.variant = vid;
        t.qty = '1'; t.tirage = '1'; t.dialog = null;
        lblPaint(); return;
      }
      if (a === 'qk') { if (t.busy) return; t.qty = el.getAttribute('data-val'); lblPaint(); return; }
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
        var el = (e.target && e.target.closest) ? e.target.closest('[data-lbl]') : null;
        var full = (t && e.target && e.target.closest) ? e.target.closest('[data-full]') : null;
        if (t && full && (!el || el.getAttribute('data-lbl') === 'pick')) {
          e.preventDefault(); e.stopPropagation(); lblShowTip(full); return;
        }
        if (!el || !view.contains(el)) return;
        var actName = el.getAttribute('data-lbl');
        /* поля ввода — нативное поведение (фокус, каретка, выделение) */
        if (actName === 'q' || actName === 'qty' || actName === 'tirage') return;
        e.preventDefault(); e.stopPropagation();
        lblAct(actName, el);
      }, true);
      view.addEventListener('click', function (e) {
        var inp = e.target;
        if (!inp || !inp.getAttribute) return;
        var a = inp.getAttribute('data-lbl');
        if (a === 'qty' || a === 'tirage') setTimeout(function () { try { if (document.activeElement === inp) inp.select(); } catch (err) {} }, 0);
      });
      view.addEventListener('focusin', function (e) {
        var inp = e.target;
        if (!inp || !inp.getAttribute) return;
        var a = inp.getAttribute('data-lbl');
        if (a === 'qty' || a === 'tirage') { try { inp.select(); } catch (err) {} }
      }, true);
      view.addEventListener('input', function (e) {
        var inp = e.target, t = RT.lbl;
        if (!inp || !t) return;
        var a = inp.getAttribute ? inp.getAttribute('data-lbl') : null;
        if (a === 'q') { t.q = inp.value; t.tip = null; t.banner = null; lblPaint(); return; }
        if (a === 'qty') { t.qty = inp.value; t.banner = null; lblPaint(); return; }
        if (a === 'tirage') { t.tirage = inp.value; t.banner = null; lblPaint(); return; }
      }, true);
      view.addEventListener('keydown', function (e) {
        var inp = e.target;
        if (!inp || !RT.lbl) return;
        var a = inp.getAttribute ? inp.getAttribute('data-lbl') : null;
        if ((a === 'q' || a === 'qty' || a === 'tirage') && e.key === 'Enter') e.preventDefault();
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
    SCREENS['base'].anno = 'Экран заказов 1:1 из базы (KDS/Grid order) + кнопка «Этикетки» в подвале слева от «Отменить»: вход самостоятельный, не привязан к заказу, блюду или статусу.';

    SCREENS['base-head'] = JSON.parse(JSON.stringify(SCREENS['base']));
    SCREENS['base-head'].lblEntry = 'head';
    SCREENS['base-head'].pill = 'Экран заказов · вход в шапке (вариант Б)';
    SCREENS['base-head'].anno = 'Вариант Б: иконка label 24 в шапке (первая в группе, не рядом с «питание/настройки»).';

    SCREENS['base-off'] = JSON.parse(JSON.stringify(SCREENS['base']));
    delete SCREENS['base-off'].lblEntry;
    SCREENS['base-off'].pill = 'Экран заказов · настройка выключена';
    SCREENS['base-off'].anno = 'Настройка «Печать этикеток» выключена: входа «Этикетки» нет, работа с заказами не меняется.';

    SCREENS['base-personal'] = JSON.parse(JSON.stringify(SCREENS['base']));
    delete SCREENS['base-personal'].lblEntry;
    SCREENS['base-personal'].pill = 'Экран заказов · персональная работа без доступа';
    SCREENS['base-personal'].anno = 'Персональная работа: сотрудник не идентифицирован или нет права на печать этикеток — вход «Этикетки» не отображается.';

    SCREENS['lbl-closed'] = JSON.parse(JSON.stringify(SCREENS['base']));
    SCREENS['lbl-closed'].pill = 'Окно закрыто во время начатой постановки';
    SCREENS['lbl-closed'].anno = 'Окно закрыто во время начатой постановки: постановка не отменена; при повторном открытии — чистое состояние (lbl-catalog).';

    var LBL_SCREENS = {
      'lbl-catalog': lblScreen('Окно печати · «В продаже», все типы', { mode: 'sale' },
        'Окно «Этикетки» 1248×768 (inset 16) поверх экрана заказов без затемнения. Каталог на всю ширину: режим «В продаже» / «Вся номенклатура», поиск 48 в шапке, чипы типов 32 со счётчиками, группы по категориям. Тап по позиции открывает её карточку.'),
      'lbl-all': lblScreen('Окно печати · «Вся номенклатура»', { mode: 'all' },
        'Режим «Вся номенклатура»: в списке и позиции не из меню (Соус бешамель, заготовка).'),
      'lbl-types': lblScreen('Отбор по типам · последний тип', { mode: 'all', types: { prep: true }, tip: 'lasttype' },
        'Сняты все типы кроме «Заготовки»; попытка снять последний тип не снимает его — подсказка «Хотя бы один тип должен остаться выбранным».'),
      'lbl-search': lblScreen('Поиск «соус» · группировка сохранена', { mode: 'all', q: 'соус' },
        'Поиск по названию и артикулу: в списке три позиции, группировка сохранена, в группе — счётчик.'),
      'lbl-search-article': lblScreen('Поиск по артикулу «000123»', { mode: 'sale', q: '000123' },
        'Поиск по артикулу: найдена одна позиция «Соус песто».'),
      'lbl-search-empty': lblScreen('Поиск без результатов', { mode: 'all', q: 'пицца' },
        'Пустой результат поиска: «Ничего не найдено / Измените запрос или отбор».'),
      'lbl-long': lblScreen('Длинное название · многоточие, карточка и подсказка', { mode: 'sale', longDemo: true },
        'Длинное название в строке 52 обрезается многоточием; тап по строке открывает карточку позиции, в её заголовке имя тоже с многоточием, полное — подсказкой по тапу по заголовку (data-full).'),
      'lbl-single': lblScreen('Позиция с единственным вариантом', { mode: 'sale', sel: 'chili' },
        'Соус чили: единственный вариант «Базовая единица» выбран автоматически; поля «Количество на этикетке», «Тираж», итог и «Печать».'),
      'lbl-variants': lblScreen('Позиция · базовая единица, 1:1 и фасовки', { mode: 'sale', sel: 'pesto' },
        'Карточка позиции «Соус песто»: слева «Назад» к каталогу, заголовок — имя позиции. Четыре варианта печати; вариант не выбран — поля скрыты, кнопка «Печать» недоступна.'),
      'lbl-qty-base': lblScreen('Базовая единица · количество и быстрые значения', { mode: 'sale', sel: 'pesto', variant: 'base' },
        'Базовая единица без штрихкода (подпись «без штрихкода»): поле количества 52 с единицей «шт.», быстрые значения 0,25…2, тираж, итог.'),
      'lbl-qty-11': lblScreen('Фасовка 1:1 · количество и быстрые значения', { mode: 'sale', sel: 'pesto', variant: 'v1' },
        'Фасовка 1 шт. со штрихкодом: то же поле «Количество на этикетке» с быстрыми значениями.'),
      'lbl-pack': lblScreen('Фасовка · число фасовок', { mode: 'sale', sel: 'pesto', variant: 'big' },
        'Пакет большой (10 шт.): «Число фасовок» — целое 1–99, подсказка «1 фасовка = 10 шт.».'),
      'lbl-pack-tirage': lblScreen('Фасовка · число фасовок и тираж', { mode: 'sale', sel: 'pesto', variant: 'big', qty: '3', tirage: '2' },
        'Число фасовок 3, тираж 2: итог «К печати: 2 экземпляра · на каждой 3 фасовки (30 шт.)», кнопка «Печать» активна.'),
      'lbl-invalid': lblScreen('Недопустимое значение · количество 0,0005', { mode: 'sale', sel: 'pesto', variant: 'base', qty: '0,0005' },
        'Ошибка количества: «Не более трёх знаков после запятой»; поле с красной рамкой, итог скрыт, «Печать» недоступна.'),
      'lbl-invalid-tirage': lblScreen('Недопустимое значение · тираж 100', { mode: 'sale', sel: 'pesto', variant: 'big', qty: '3', tirage: '100' },
        'Ошибка тиража: «Введите целое число от 1 до 99»; итог скрыт, «Печать» недоступна.'),
      'lbl-sending': lblScreen('Постановка выполняется', { mode: 'sale', sel: 'pesto', variant: 'big', qty: '3', tirage: '2', busy: true },
        'Кнопка в состоянии отправки: спиннер и «Отправка…», поля и варианты недоступны; окно не закрывается.'),
      'lbl-ok': lblScreen('Задание принято в очередь', { mode: 'sale', q: 'соус', banner: 'ok' },
        'Успех: возврат в каталог, баннер «Задание принято в очередь печати» над списком, отбор и поиск сохранены.'),
      'lbl-fail': lblScreen('Отказ или ошибка постановки', { mode: 'sale', sel: 'pesto', variant: 'big', qty: '3', tirage: '2', banner: 'fail' },
        'Ошибка очереди: баннер «Не удалось поставить задание в очередь печати. Введённые данные сохранены — повторите печать.», «Печать» активна для повтора.'),
      'lbl-barcode': lblScreen('Предупреждение о штрихкоде', { mode: 'sale', sel: 'pesto', variant: 'big', qty: '3', tirage: '2', dialog: 'barcode', barcodeWarn: true },
        'Диалог «Штрихкод недоступен» поверх карточки позиции: «Отменить» слева, акцентная «Продолжить без штрихкода» справа.'),
      'lbl-noprinter': lblScreen('Принтер не настроен или недоступен', { mode: 'sale', sel: 'pesto', variant: 'big', qty: '3', tirage: '2', banner: 'noprinter' },
        'Принтер недоступен: баннер «Принтер этикеток не настроен или недоступен. Задание в очередь не поставлено. Обратитесь к администратору.».'),
      'lbl-neworder': lblScreen('Окно открыто · новый заказ', { mode: 'sale', headBanner: true, newOrder: true },
        'Окно открыто, приходит новый заказ: баннер «Новый заказ №1029 · 3 блюда — экран продолжает обновляться», живой счётчик пульсирует; окно не закрывается.'),
      'lbl-neworder-card': lblScreen('Окно открыто · новый заказ в карточке позиции', { mode: 'sale', sel: 'pesto', variant: 'big', qty: '3', tirage: '2', headBanner: true, newOrder: true },
        'Новый заказ приходит, когда открыта карточка позиции: баннер «Новый заказ №1029 · 3 блюда — экран продолжает обновляться» и пульсирующий счётчик видны и в карточке; введённые значения не сбрасываются.'),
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
            { ico: 'notifications_active', title: 'Новый заказ', sub: 'баннер в шапке окна и счётчик is-new · кандидат, не утверждена' }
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
      { t: 'Отбор «Заготовки»', ms: 2600, run: function () { lblStoryState({ mode: 'all', types: { prep: true } }); } },
      { t: 'Последний тип', ms: 2800, run: function () { lblStoryState({ mode: 'all', types: { prep: true }, tip: 'lasttype' }); } },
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
          lblStoryState({ mode: 'all', q: 'соус', sel: 'pesto', variant: 'base', qty: '0,0005' });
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
          if (instant) { lblStoryState({ mode: 'sale', headBanner: true, newOrder: true }); return; }
          lblStoryState({ mode: 'sale', headBanner: true, newOrder: true });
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
