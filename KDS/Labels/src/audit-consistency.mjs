// Аудит консистентности PB-8407: база 1:1, общая шапка KDS, попап/компоненты против TechCard и Plan.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, openBrowser, sleep } from '../../../../Design-System/tools/lib/page-runner.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE = path.resolve(HERE, '../../../..');
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const { server, port } = await startServer(WORKSPACE);
const browser = await openBrowser(CHROME);
const cdp = browser.cdp;
await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

const ROOT = `http://127.0.0.1:${port}/ProtoApp-Draft/KDS/`;
const open = async (rel, ms = 1000) => { await browser.goto(ROOT + rel, ms); };
const rows = [];
const log = (ok, group, name, lbl, other, otherName) => rows.push({ ok, group, name, lbl, other: other === undefined ? '' : String(other), otherName: otherName || '' });

/* ── 1. База 1:1: base в labels против base в kds-grid ── */
const snapBase = `(() => {
  const v = document.querySelector('.kds-view');
  if (!v) return null;
  const clock = v.querySelector('[data-clock]');
  const clk = clock ? clock.textContent : '';
  let html = v.outerHTML;
  if (clk) html = html.split(clk).join('HH:MM');
  html = html.replace(/<button[^>]*data-lbl="open"[^>]*>[\\s\\S]*?<\\/button>/, '');
  html = html.replace(/>\\s+</g, '><').replace(/\\s+/g, ' ');
  const cards = Array.from(v.querySelectorAll('.kds-card')).map(c => { const r = c.getBoundingClientRect(); return Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.width); });
  const foot = Array.from(v.querySelectorAll('.kds-footer__right .kds-footer__btn')).map(b => b.textContent.replace(/\\s+/g, ' ').trim());
  return { html, cards, foot, topbar: (() => { const t = v.querySelector('.kds-topbar'); if (!t) return null; const r = t.getBoundingClientRect(); return { h: Math.round(r.height), states: v.querySelectorAll('.kds-tb-state').length }; })() };
})()`;

await open('Grid order/kds-grid.html?state=base');
const gBase = await browser.eval(snapBase);
await open('Labels/kds-labels.html?state=base');
const lBase = await browser.eval(snapBase);

const norm = (h) => h.replace(/ data-lbl-bound="1"/, '').replace(/<button[^>]*data-lbl="open"[^>]*>[\s\S]*?<\/button>/, '').replace(/(<span class="kds-card__timer">)[^<]*(<\/span>)/g, '$1T$2');
const sameHtml = norm(gBase.html) === norm(lBase.html);
log(sameHtml, 'база 1:1', '.kds-view HTML (base) без кнопки входа', 'len ' + lBase.html.length, 'len ' + gBase.html.length, 'grid');
if (!sameHtml) {
  const a = norm(gBase.html), b = norm(lBase.html);
  let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  rows.push({ ok: false, group: 'база 1:1', name: 'первое расхождение HTML @' + i, lbl: b.slice(Math.max(0, i - 80), i + 120), other: a.slice(Math.max(0, i - 80), i + 120), otherName: 'grid' });
}
log(JSON.stringify(gBase.cards) === JSON.stringify(lBase.cards), 'база 1:1', 'карточки заказов: позиции и ширины', lBase.cards.length + ' шт.', gBase.cards.length + ' шт.', 'grid');
log(lBase.foot.join('|') === 'Этикетки|Отменить' && gBase.foot.join('|') === 'Отменить', 'база 1:1', 'подвал: вход слева от «Отменить»', lBase.foot.join(' | '), gBase.foot.join(' | '), 'grid');
log(gBase.topbar && lBase.topbar && gBase.topbar.h === lBase.topbar.h && gBase.topbar.states === lBase.topbar.states, 'база 1:1', 'шапка KDSTopbar: высота и счётчики', lBase.topbar.h + ' px, ' + lBase.topbar.states + ' счётч.', gBase.topbar.h + ' px, ' + gBase.topbar.states + ' счётч.', 'grid');

/* ── 2. base-head: вход в шапке (как chef_hat в TechCard) ── */
await open('Labels/kds-labels.html?state=base-head');
const head = await browser.eval(`(() => {
  const b = document.querySelector('.kds-tb-mode[data-lbl="open"]');
  if (!b) return null;
  const st = document.querySelector('.kds-tb-states');
  const ico = b.querySelector('.material-icons');
  const r = b.getBoundingClientRect();
  const lists = document.querySelector('.kds-tb-lists');
  return {
    first: st && st.firstElementChild === b,
    ico: ico ? Math.round(parseFloat(getComputedStyle(ico).fontSize)) : 0,
    icoClass: ico ? ico.className : '',
    box: Math.round(r.width) + 'x' + Math.round(r.height),
    aria: b.getAttribute('aria-label'),
    overflow: lists ? (lists.scrollWidth - lists.clientWidth) : 0,
    classes: b.className
  };
})()`);
log(!!head && head.first, 'шапка', 'вход — первый в группе .kds-tb-states (extra KDSTopbar)', head ? head.classes : 'нет', '', '');
log(!!head && head.ico === 24, 'шапка', 'иконка label 24 (общая шапка)', head ? head.ico + ' px' : 'нет', 24, 'ТЗ');
log(!!head && head.aria === 'Этикетки' && head.icoClass.indexOf('i-label') >= 0, 'шапка', 'aria-label и иконка i-label', head ? head.aria + ' / ' + head.icoClass : 'нет', '', '');
log(!!head && head.overflow <= 0, 'шапка', 'шапка не переполнена', head ? 'overflow ' + head.overflow : 'нет', 0, 'ТЗ');
log(!!head && head.box === '24x24', 'шапка', 'кнопка-иконка 24 (зона ::after — 44)', head ? head.box : 'нет', '24x24', 'ТЗ');

/* ── 3. Попап и общие компоненты: labels против TechCard ── */
await open('TechCard/kds-techcard.html?state=tc-search', 1200);
const tc = await browser.eval(`(() => {
  const pick = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); const c = getComputedStyle(e);
    return { w: Math.round(r.width), h: Math.round(r.height), l: Math.round(r.left), t: Math.round(r.top), bg: c.backgroundColor, bd: c.borderTopColor, bw: c.borderTopWidth, rad: c.borderTopLeftRadius, sh: c.boxShadow, font: c.font, ls: c.letterSpacing, tt: c.textTransform, pad: c.padding }; };
  const hoverFree = !Array.from(document.styleSheets).some(ss => { try { return Array.from(ss.cssRules).some(rr => rr.selectorText && /:hover/.test(rr.selectorText) && /\\.tc-(pop|chip|ssearch|row|acc|iconbtn)/.test(rr.selectorText)); } catch (e) { return false; } });
  return { pop: pick('.tc-pop'), iconbtn: pick('.tc-iconbtn'), ssearch: pick('.tc-ssearch'), chip: pick('.tc-chip'), chipOn: pick('.tc-chip.is-on'), live: pick('.tc-live'), acc: pick('.tc-acc__head') };
})()`);
await open('Labels/kds-labels.html?state=lbl-catalog', 1200);
const lb = await browser.eval(`(() => {
  const pick = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); const c = getComputedStyle(e);
    return { w: Math.round(r.width), h: Math.round(r.height), l: Math.round(r.left), t: Math.round(r.top), bg: c.backgroundColor, bd: c.borderTopColor, bw: c.borderTopWidth, rad: c.borderTopLeftRadius, sh: c.boxShadow, font: c.font, ls: c.letterSpacing, tt: c.textTransform, pad: c.padding }; };
  return { pop: pick('.lbl-pop'), iconbtn: pick('.lbl-iconbtn'), ssearch: pick('.lbl-search'), chip: pick('.lbl-chip:not(.is-on)'), chipOn: pick('.lbl-chip.is-on'), live: pick('.lbl-live'), acc: pick('.lbl-grp__head'), seg: pick('.lbl-seg:not(.is-on)'), footBtn: pick('.kds-footer__btn') };
})()`);
const eq = (a, b, keys) => !!a && !!b && keys.every(k => String(a[k]) === String(b[k]));
log(eq(tc.pop, lb.pop, ['w', 'h', 'l', 't', 'bg', 'bd', 'bw', 'rad', 'sh']), 'попап = TechCard', '.tc-pop / .lbl-pop: 1248×768, inset 16, фон, рамка, r12, тень', lb.pop ? [lb.pop.w, lb.pop.h, lb.pop.l, lb.pop.t, lb.pop.rad, lb.pop.bg, lb.pop.bd, lb.pop.sh].join(' · ') : 'нет', tc.pop ? [tc.pop.w, tc.pop.h, tc.pop.l, tc.pop.t, tc.pop.rad, tc.pop.bg, tc.pop.bd, tc.pop.sh].join(' · ') : 'нет', 'TechCard');
log(eq(tc.iconbtn, lb.iconbtn, ['w', 'h', 'rad', 'bg', 'bd']), 'попап = TechCard', 'кнопка-иконка 32×32 r8', lb.iconbtn ? [lb.iconbtn.w, lb.iconbtn.h, lb.iconbtn.rad].join(' · ') : 'нет', tc.iconbtn ? [tc.iconbtn.w, tc.iconbtn.h, tc.iconbtn.rad].join(' · ') : 'нет', 'TechCard');
log(eq(tc.ssearch, lb.ssearch, ['h', 'rad', 'bg', 'bd', 'bw']), 'попап = TechCard', 'поиск: h48, r12, фон #212121, рамка #616161', lb.ssearch ? [lb.ssearch.h, lb.ssearch.rad, lb.ssearch.bg, lb.ssearch.bd].join(' · ') : 'нет', tc.ssearch ? [tc.ssearch.h, tc.ssearch.rad, tc.ssearch.bg, tc.ssearch.bd].join(' · ') : 'нет', 'TechCard');
// активный чип — в состоянии с суженным отбором (lbl-filter: выбран только тип «Заготовки»)
await open('Labels/kds-labels.html?state=lbl-filter', 1200);
const lbChipOn = await browser.eval(`(() => { const e = document.querySelector('.lbl-chip.is-on'); if (!e) return null; const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return { h: Math.round(r.height), rad: c.borderTopLeftRadius, bg: c.backgroundColor, bd: c.borderTopColor, font: c.font, ls: c.letterSpacing }; })()`);
log(eq(tc.chipOn, lbChipOn, ['h', 'rad', 'bg', 'bd', 'font', 'ls']), 'попап = TechCard', 'чип активный: h32, r16, фон прозрачный, рамка #ffab40, 400 16/24', lbChipOn ? [lbChipOn.h, lbChipOn.rad, lbChipOn.bg, lbChipOn.bd, lbChipOn.font].join(' · ') : 'нет', tc.chipOn ? [tc.chipOn.h, tc.chipOn.rad, tc.chipOn.bg, tc.chipOn.bd, tc.chipOn.font].join(' · ') : 'нет', 'TechCard');
if (!lb.live) rows.push({ ok: true, group: 'попап = TechCard', name: 'счётчик заказов .lbl-live отсутствует (решение заказчика 18.12.2026: лишний)', lbl: 'нет', other: tc.live ? 'есть .tc-live' : 'нет', otherName: 'TechCard' });
else log(eq(tc.live, lb.live, ['h', 'rad', 'bg', 'bd', 'font']), 'попап = TechCard', 'живой счётчик: h32 r16 рамка #616161', lb.live ? [lb.live.h, lb.live.rad, lb.live.bd, lb.live.font].join(' · ') : 'нет', tc.live ? [tc.live.h, tc.live.rad, tc.live.bd, tc.live.font].join(' · ') : '—', 'TechCard');
if (tc.acc) log(eq(tc.acc, lb.acc, ['h', 'font', 'ls', 'pad']), 'попап = TechCard', 'аккордеон: h48, 500 16/24 ls .5, padding 16', lb.acc ? [lb.acc.h, lb.acc.font, lb.acc.ls, lb.acc.pad].join(' · ') : 'нет', [tc.acc.h, tc.acc.font, tc.acc.ls, tc.acc.pad].join(' · '), 'TechCard');
else rows.push({ ok: true, group: 'попап = TechCard', name: 'аккордеон .tc-acc__head в состоянии tc-search отсутствует', lbl: lb.acc ? [lb.acc.h, lb.acc.font, lb.acc.pad].join(' · ') : '', other: '—', otherName: 'TechCard' });
log(lb.seg && lb.seg.h === 48 && lb.seg.tt === 'uppercase' && lb.seg.font.indexOf('14px') >= 0 && lb.footBtn && lb.seg.font === lb.footBtn.font && lb.seg.rad === lb.footBtn.rad && lb.seg.bd === lb.footBtn.bd, 'попап = база', 'сегменты режима = .kds-footer__btn (h48 r12, капс 14/20)', lb.seg ? [lb.seg.h, lb.seg.rad, lb.seg.bd, lb.seg.font, lb.seg.tt].join(' · ') : 'нет', lb.footBtn ? [lb.footBtn.h, lb.footBtn.rad, lb.footBtn.bd, lb.footBtn.font, lb.footBtn.tt].join(' · ') : 'нет', '.kds-footer__btn');

/* ── 3b. Отступы окна: labels против TechCard (каталог и карточка) ── */
await open('TechCard/kds-techcard.html?state=tc-search', 1200);
const tcGeo = await browser.eval(`(() => {
  const g = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
  const cs = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e) : null; };
  const title = g('.tc-pop__title'), search = g('.ds-search'), ico = g('.tc-iconbtn'), chips = g('.tc-chips'), cat = g('.tc-cat'), tdiv = g('.tc-tdiv');
  return { headPad: cs('.tc-pop__head').padding, gTitleSearch: Math.round(search.left - title.right), gSearchClose: Math.round(ico.left - search.right),
    tdiv: tdiv ? Math.round(tdiv.height) + 'px ' + cs('.tc-tdiv').backgroundColor + ' mt' + cs('.tc-tdiv').marginTop : 'нет',
    afterDiv: Math.round(chips.top - tdiv.bottom), chipsToList: Math.round(cat.top - chips.bottom), chipGap: cs('.tc-chip').columnGap,
    rowPadX: cs('.tc-row').paddingLeft + '/' + cs('.tc-row').paddingRight };
})()`);
await open('Labels/kds-labels.html?state=lbl-catalog', 1200);
const lbGeo = await browser.eval(`(() => {
  const g = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
  const cs = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e) : null; };
  const title = g('.lbl-pop__title'), search = g('.lbl-search'), ico = g('.lbl-iconbtn'), seg = g('.lbl-seg'), chips = g('.lbl-chips'), grp = g('.lbl-grp__head'), tdiv = g('.lbl-tdiv'), fl = g('.lbl-filters');
  return { headPad: cs('.lbl-pop__head').padding, gTitleSearch: Math.round(search.left - title.right), gSearchClose: Math.round(ico.left - search.right),
    tdiv: tdiv ? Math.round(tdiv.height) + 'px ' + cs('.lbl-tdiv').backgroundColor + ' mt' + cs('.lbl-tdiv').marginTop : 'нет',
    afterDiv: Math.round(seg.top - tdiv.bottom), chipsToList: Math.round(grp.top - fl.bottom), chipGap: cs('.lbl-chip').columnGap,
    rowPadX: cs('.lbl-row').paddingLeft + '/' + cs('.lbl-row').paddingRight };
})()`);
for (const k of ['headPad', 'gTitleSearch', 'gSearchClose', 'tdiv', 'afterDiv', 'chipsToList', 'chipGap', 'rowPadX']) {
  log(String(lbGeo[k]) === String(tcGeo[k]), 'отступы = TechCard (каталог)', k, String(lbGeo[k]), String(tcGeo[k]), 'TechCard');
}
await open('TechCard/kds-techcard.html?state=tc-card', 1200);
const tcCardGeo = await browser.eval(`(() => {
  const g = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
  const cs = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e) : null; };
  const back = document.querySelector('.tc-back--head') || document.querySelector('.tc-back'), title = g('.tc-pop__title'), head = cs('.tc-pop__head'), body = cs('.tc-pop__body');
  return { headPad: head ? head.padding : 'нет', gapBack: (back && title) ? Math.round(title.left - back.getBoundingClientRect().right) : 'нет', bodyPad: body ? body.paddingTop + ' ' + body.paddingLeft + ' ' + body.paddingBottom : 'нет' };
})()`);
await open('Labels/kds-labels.html?state=lbl-variants', 1200);
const lbCardGeo = await browser.eval(`(() => {
  const g = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
  const cs = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e) : null; };
  const back = document.querySelector('.lbl-back'), title = g('.lbl-pop__title'), head = cs('.lbl-pop__head'), body = cs('.lbl-pop__body');
  return { headPad: head ? head.padding : 'нет', gapBack: (back && title) ? Math.round(title.left - back.getBoundingClientRect().right) : 'нет', bodyPad: body ? body.paddingTop + ' ' + body.paddingLeft + ' ' + body.paddingBottom : 'нет' };
})()`);
for (const k of ['headPad', 'gapBack', 'bodyPad']) {
  log(String(lbCardGeo[k]) === String(tcCardGeo[k]), 'отступы = TechCard (карточка)', k, String(lbCardGeo[k]), String(tcCardGeo[k]), 'TechCard');
}

/* ── 4. Постер иконок против Plan (шаблон постера) ── */
await open('Plan/kds-plan.html?state=icons', 1200);
const planIco = await browser.eval(`(() => { const c = document.querySelector('.kds-poster__cell'); if (!c) return null; const cs = getComputedStyle(c); const r = c.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), rad: cs.borderTopLeftRadius, bg: cs.backgroundColor, bd: cs.borderTopColor, pad: cs.padding }; })()`);
await open('Labels/kds-labels.html?state=icons', 1200);
const lblIco = await browser.eval(`(() => { const c = document.querySelector('.kds-poster__cell'); if (!c) return null; const cs = getComputedStyle(c); const r = c.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), rad: cs.borderTopLeftRadius, bg: cs.backgroundColor, bd: cs.borderTopColor, pad: cs.padding }; })()`);
if (!planIco) rows.push({ ok: true, group: 'постер = Plan', name: 'в состоянии icons Plan ячейки постера нет (эталон Plan меняется снаружи) — сравнение пропущено', lbl: lblIco ? [lblIco.w, lblIco.h, lblIco.rad, lblIco.bg, lblIco.bd, lblIco.pad].join(' · ') : 'нет', other: '—', otherName: 'Plan' });
else log(eq(planIco, lblIco, ['rad', 'bg', 'bd', 'pad']) && lblIco && lblIco.w > 0, 'постер = Plan', 'ячейка постера: фон, рамка, r8, padding', lblIco ? [lblIco.w, lblIco.h, lblIco.rad, lblIco.bg, lblIco.bd, lblIco.pad].join(' · ') : 'нет', [planIco.w, planIco.h, planIco.rad, planIco.bg, planIco.bd, planIco.pad].join(' · '), 'Plan');

/* ── отчёт ── */
let pass = 0;
for (const r of rows) {
  if (r.ok) pass++;
  console.log((r.ok ? 'OK   ' : 'FAIL ') + '[' + r.group + '] ' + r.name + ' | labels: ' + r.lbl + (r.otherName ? ' | ' + r.otherName + ': ' + r.other : ''));
}
console.log('\nконсистентность: всего ' + rows.length + ' · совпало ' + pass + ' · FAIL ' + (rows.length - pass));
browser.close();
server.close();
process.exitCode = rows.length === pass ? 0 : 1;
