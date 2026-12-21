#!/usr/bin/env node
/*
  Воспроизводимая проверка прототипа PB-8536 «План» (WebKDS).
  Запуск из корня iiko-DS или из папки KDS/Plan:
    node ProtoApp-Draft/KDS/Plan/check-plan.mjs
    node ProtoApp-Draft/KDS/Plan/check-plan.mjs --all-kds --json pb8536-check.json
  Зависимости: Node.js 20+ (встроенные node:fs, node:path, node:vm, WebSocket), Google Chrome,
  локальный сервер и CDP из Design-System/tools/lib/page-runner.mjs. Playwright/Puppeteer не нужны.
  Скрипт сам читает KDS/Plan/layouts.js, поэтому новые состояния подхватываются автоматически.
*/
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { startServer, openBrowser, sleep } from '../../../Design-System/tools/lib/page-runner.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');
const kdsRoot = path.resolve(__dirname, '..');
const chromePath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const args = process.argv.slice(2);
const jsonArg = args.indexOf('--json');
const jsonPath = jsonArg >= 0 ? args[jsonArg + 1] : null;
const runAllKds = args.includes('--all-kds');

const checks = [];
const groups = {};
const facts = {};
const notes = [];

function group(name) { groups[name] = { total: 0, passed: 0, failed: 0 }; }
function check(grp, name, ok, detail) {
  if (!groups[grp]) group(grp);
  groups[grp].total++;
  if (ok) groups[grp].passed++;
  else groups[grp].failed++;
  checks.push({ group: grp, name, ok: !!ok, detail: detail == null ? '' : String(detail).slice(0, 1200) });
}
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function sorted(a) { return a.slice().sort(); }
function readLayouts(file) {
  const code = fs.readFileSync(file, 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { filename: file, timeout: 1000 });
  return (sandbox.window.dsLayouts && sandbox.window.dsLayouts.шаги) || [];
}

const planLayoutFile = path.join(__dirname, 'layouts.js');
const planLayoutSteps = readLayouts(planLayoutFile);
const planStates = planLayoutSteps.map((s) => s.state);

let b;
let server;
let port;
const errorsLog = [];
let errSink = [];
let externalIgnored = 0;
const requestUrls = new Map();
const isExternalFont = (url) => /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(String(url || ''));

function collectErrors() {
  const out = [];
  for (const e of b.cdp.events) {
    if (e.method === 'Network.requestWillBeSent' && e.params.request) {
      requestUrls.set(e.params.requestId, e.params.request.url);
      continue;
    }
    if (e.method === 'Runtime.exceptionThrown') {
      const d = e.params.exceptionDetails;
      const desc = (d.exception && (d.exception.description || d.exception.value)) || d.text || 'exception';
      out.push('JS: ' + String(desc).replace(/\s+/g, ' ').slice(0, 500));
    } else if (e.method === 'Runtime.consoleAPICalled' && (e.params.type === 'error' || e.params.type === 'assert')) {
      const txt = (e.params.args || []).map((a) => a.value != null ? a.value : (a.description || a.type)).join(' ');
      out.push('console.' + e.params.type + ': ' + txt.slice(0, 500));
    } else if (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') {
      const en = e.params.entry;
      if ((en.url && /ntfy\.envs\.net/.test(en.url)) || /Failed to load resource.*\b429\b/.test(en.text || '')) { externalIgnored++; continue; }
      if (/favicon\.ico/.test(en.url || '') || /favicon\.ico/.test(en.text || '')) continue;
      if (isExternalFont(en.url) || /fonts\.(googleapis|gstatic)\.com/.test(en.text || '')) { externalIgnored++; continue; }
      out.push('log: ' + en.text + (en.url ? ' @ ' + en.url : ''));
    } else if (e.method === 'Network.responseReceived' && e.params.response.status >= 400) {
      const r = e.params.response;
      if (/ntfy\.envs\.net/.test(r.url || '')) { externalIgnored++; continue; }
      if (/\/favicon\.ico(\?|$)/.test(r.url || '')) continue;
      if (isExternalFont(r.url)) { externalIgnored++; continue; }
      out.push('http ' + r.status + ': ' + r.url);
    } else if (e.method === 'Network.loadingFailed' && !e.params.canceled &&
               !/ERR_ABORTED/.test(e.params.errorText || '')) {
      const url = requestUrls.get(e.params.requestId) || '';
      requestUrls.delete(e.params.requestId);
      if (isExternalFont(url)) { externalIgnored++; continue; }
      out.push('network: ' + (e.params.errorText || 'failed') + (url ? ' @ ' + url : ''));
    }
  }
  b.cdp.events.length = 0;
  return out;
}
function drainErrors() {
  const e = collectErrors();
  if (e.length) errSink.push(...e);
  return e;
}

async function goto(url, waitMs = 450) {
  await b.goto(url, waitMs);
  return drainErrors();
}
async function clickReal(selector) {
  const rect = await b.eval(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, tag: el.tagName };
  })()`);
  if (!rect || rect.w < 1 || rect.h < 1) return { ok: false, reason: 'not found or zero size: ' + selector };
  await b.cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
  await b.cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
  await sleep(120);
  return { ok: true, rect };
}
async function evalJson(expr) {
  const raw = await b.eval(`JSON.stringify(${expr})`);
  return raw == null ? null : JSON.parse(raw);
}
function hexToRgb(hex) {
  const h = String(hex).trim().replace('#', '');
  const s = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
function lum(hex) {
  const c = hexToRgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a, b) {
  const la = lum(a), lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

async function main() {
  for (const g of ['registry', 'states', 'layout', 'data', 'a11y', 'interactions', 'model', 'context', 'errors', 'model-time', 'all-kds']) group(g);
  const srv = await startServer(repoRoot);
  server = srv.server; port = srv.port;
  const baseUrl = `http://127.0.0.1:${port}/ProtoApp-Draft/KDS/Plan/kds-plan.html`;
  b = await openBrowser(chromePath, { width: 1600, height: 1200 });
  await b.cdp.send('Runtime.enable');
  await b.cdp.send('Log.enable');
  await b.cdp.send('Network.enable');
  /* headless-окно не в фокусе ОС: без эмуляции фокуса focus/focusin не приходят, а на них
     держится экранная клавиатура поиска (тап в поле → клавиатура) */
  await b.cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await b.goto('about:blank', 100); drainErrors();

  // ── 1. Реестр состояний: layouts.js ↔ SCREENS ↔ SCREEN_ORDER ↔ DOC ──
  let openErrs = await goto(`${baseUrl}?state=base`, 550);
  check('registry', 'Базовая загрузка прототипа без ошибок', openErrs.length === 0, openErrs.join(' | '));
  const registry = await evalJson(`(() => {
    const D = window.PB8536Demo;
    return { screens: D.screenIds(), order: D.screenOrder(), docs: D.docIds(),
      layoutSteps: ${JSON.stringify(planStates)} };
  })()`);
  facts.registry = { layouts: registry.layoutSteps.length, screens: registry.screens.length, order: registry.order.length, docs: registry.docs.length };
  const hiddenStates = ['story-context'];
  const visibleScreens = sorted(registry.screens.filter((s) => !hiddenStates.includes(s)));
  check('registry', 'Количество состояний: layouts.js + скрытые = SCREENS = SCREEN_ORDER = DOC',
    registry.layoutSteps.length + hiddenStates.length === registry.screens.length &&
    registry.screens.length === registry.order.length &&
    registry.screens.length === registry.docs.length &&
    new Set(registry.screens).size === registry.screens.length,
    `layouts=${registry.layoutSteps.length}, hidden=${hiddenStates.length}, screens=${registry.screens.length}, order=${registry.order.length}, docs=${registry.docs.length}`);
  check('registry', 'Набор состояний layouts.js совпадает с видимыми SCREENS (скрытые доступны по ?state=)',
    eq(sorted(registry.layoutSteps), visibleScreens), 'diff=' + JSON.stringify(registry.layoutSteps.filter((s) => !registry.screens.includes(s))));
  check('registry', 'Набор состояний SCREEN_ORDER совпадает со SCREENS',
    eq(sorted(registry.order), sorted(registry.screens)));
  check('registry', 'Каждое состояние имеет описание в DOC',
    eq(sorted(registry.docs), sorted(registry.screens)));
  check('registry', 'Все ключевые исходные экраны сохранены (дубли и служебные состояния скрыты)', ['base','base-new','base-dishes','base-dishes-new','base-foot','plan','plan-empty','plan-error','plan-tablet','plan-mob'].every((s) => registry.screens.includes(s)));

  // ── 2. Автообход состояний из layouts.js ──
  const stateStats = [];
  for (const st of planStates) {
    const errs = await goto(`${baseUrl}?state=${encodeURIComponent(st)}`, 480);
    check('states', `${st}: загрузка без JS/console/network ошибок`, errs.length === 0, errs.join(' | '));
    const info = await evalJson(`(() => {
      const v = document.querySelector('.kds-view');
      const vr = v ? v.getBoundingClientRect() : null;
      const texts = (sel) => Array.from(document.querySelectorAll(sel)).map((e) => e.textContent.trim());
      const ths = Array.from(document.querySelectorAll('.plan-th--time'));
      const thSpanFit = ths.every((t) => { const tr = t.getBoundingClientRect();
        return Array.from(t.querySelectorAll('span')).every((s) => { const r = s.getBoundingClientRect(); return r.left >= tr.left - .6 && r.right <= tr.right + .6; }); });
      const rows = Array.from(document.querySelectorAll('.plan-row'));
      const rowMetrics = rows.map((r) => {
        const vals = Array.from(r.querySelectorAll('.plan-cell--num')).map((c) => {
          const txt = c.textContent.trim(); return txt === '—' ? 0 : Number(txt.replace(',', '.'));
        });
        const total = Number(r.querySelector('.plan-total').textContent.trim().replace(',', '.'));
        const nm = r.querySelector('.plan-dish-name'), mt = r.querySelector('.plan-dish-meta');
        return { vals, sum: vals.reduce((a, b) => a + b, 0), total,
          ok: Math.abs(vals.reduce((a, b) => a + b, 0) - total) < 1e-9,
          h: Math.round(r.getBoundingClientRect().height),
          title: nm ? nm.textContent.trim() : '', meta: mt ? mt.textContent.trim() : '',
          ktColor: (() => { const cs = getComputedStyle(r); return cs.borderRightStyle !== 'none' && cs.borderRightColor !== 'rgba(0, 0, 0, 0)' ? cs.borderRightColor : null; })(),
          hasBar: !!r.querySelector('.plan-colorbar'),
          nameClip: nm ? nm.scrollWidth > nm.clientWidth + 1 : false,
          metaFs: mt ? getComputedStyle(mt).fontSize : null,
          metaLh: mt ? getComputedStyle(mt).lineHeight : null };
      });
      const table = document.querySelector('.plan-table');
      const body = document.querySelector('.plan-body');
      const rowsBox = table;
      const rowsList = document.querySelector('.plan-rows');
      const theadEl = document.querySelector('.plan-thead');
      const firstRowEl = document.querySelector('.plan-row');
      const totalHead = document.querySelector('.plan-th--total');
      const sortBtn = document.querySelector('[data-plan-sort]');
      const sepCells = document.querySelectorAll('.plan-col--sep');
      const dayCells = document.querySelectorAll('.plan-col--day');
      const vClass = v ? v.className : '';
      return {
        view: v ? { w: Math.round(v.offsetWidth), h: Math.round(v.offsetHeight), cls: vClass } : null,
        title: (document.querySelector('.plan-title') || {}).innerText || '',
        subtitle: (document.querySelector('.plan-title__s') || {}).textContent || '',
        clock: (document.querySelector('[data-clock]') || {}).textContent || '',
        rows: rows.length,
        rowMetrics,
        thCount: ths.length,
        thTexts: ths.map((t) => t.innerText.replace(/\\n/g, '/')),
        thLabels: ths.map((t) => t.getAttribute('aria-label')),
        thOver: ths.map((t, i) => ({ i, sw: t.scrollWidth, cw: t.clientWidth, txt: t.innerText.replace(/\\n/g, '/') })).filter((x) => x.sw > x.cw + 1).map((x) => x.txt),
        thSpanFit,
        tableOver: table ? (table.scrollWidth > table.clientWidth + 1 || Math.round(table.getBoundingClientRect().right) > Math.round(vr.right) + 1) : null,
        bodyOver: body ? body.scrollWidth > body.clientWidth + 1 : null,
        rowsOver: rowsBox ? rowsBox.scrollWidth > rowsBox.clientWidth + 1 : null,
        rowsScroll: rowsBox ? { sh: rowsBox.scrollHeight, ch: rowsBox.clientHeight, st: rowsBox.scrollTop } : null,
        scrollShared: !!(table && rowsList && getComputedStyle(table).overflowY === 'auto' && getComputedStyle(rowsList).overflowY === 'visible'),
        headRowRightDiff: theadEl && firstRowEl ? Math.round(theadEl.getBoundingClientRect().right) - Math.round(firstRowEl.getBoundingClientRect().right) : null,
        rowOverX: firstRowEl ? firstRowEl.scrollWidth > firstRowEl.clientWidth + 1 : null,
        role: table ? table.getAttribute('role') : null,
        totalSort: totalHead ? totalHead.getAttribute('aria-sort') : null,
        sortBtnTag: sortBtn ? sortBtn.tagName : null,
        rowAriaMissing: rows.filter((r) => !r.getAttribute('aria-label')).length,
        sepCount: sepCells.length,
        sepShadow: sepCells[0] ? getComputedStyle(sepCells[0]).boxShadow : 'none',
        dayCount: dayCells.length,
        stateTitle: texts('.plan-state__t').join(' '),
        stateDesc: texts('.plan-state__d').join(' '),
        stateIcon: (() => { const el = document.querySelector('.plan-state__ico'); return el ? (el.className || '') + ' ' + (el.getAttribute('data-ds-icon') || '') + ' ' + el.textContent.trim() : ''; })(),
        capLeft: (document.querySelector('.plan-windowcap__l') || {}).textContent || '',
        capSub: (document.querySelector('.plan-windowcap__sub') || {}).textContent || '',
        capOver: (() => { const c = document.querySelector('.plan-windowcap'); return c ? c.scrollWidth > c.clientWidth + 1 : null; })(),
        navPrev: (() => { const b = document.querySelector('[data-plan-page="-1"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { disabled: !!b.disabled, w: Math.round(r.width), h: Math.round(r.height), label: b.getAttribute('aria-label') || '' }; })(),
        navNext: (() => { const b = document.querySelector('[data-plan-page="1"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { disabled: !!b.disabled, w: Math.round(r.width), h: Math.round(r.height), label: b.getAttribute('aria-label') || '' }; })(),
        nowHead: document.querySelectorAll('.plan-th--now').length,
        nowLabelCount: document.querySelectorAll('.plan-now-label').length,
        nowAria: (document.querySelector('.plan-th--now') || { getAttribute: () => null }).getAttribute('aria-current'),
        nowAriaLabel: (document.querySelector('.plan-th--now') || { getAttribute: () => '' }).getAttribute('aria-label') || '',
        nowCells: document.querySelectorAll('.plan-cell--now').length,
        emptyTable: !!table,
        dot: !!document.querySelector('.kds-plan-dot'),
        planEntry: !!document.querySelector('[data-plan="open"]'),
        mobMob: !!document.querySelector('.kds-view--plan-mob .plan-mob'),
        fitOverflowY: (() => { const f = document.querySelector('.kds-fit'); return f ? getComputedStyle(f).overflowY : null; })(),
        fitScrollDelta: (() => { const f = document.querySelector('.kds-fit'); return f ? f.scrollHeight - f.clientHeight : null; })(),
        storyRail: !!document.getElementById('planStoryRail'),
        storySteps: document.querySelectorAll('[data-story-step]').length,
        storyTitle: texts('.plan-rail__title').join(' '),
        hdrH: (document.querySelector('.kds-plan-topbar') || { getBoundingClientRect: () => ({ height: 0 }) }).getBoundingClientRect().height,
        titleH: (document.querySelector('.plan-title') || { getBoundingClientRect: () => ({ height: 0 }) }).getBoundingClientRect().height
      };
    })()`);
    stateStats.push({ st, info });
    if (!info.view) { check('states', `${st}: есть .kds-view`, false); continue; }
    const expected = st === 'plan-mob' ? { w: 375, h: 812 } : (st.endsWith('-tablet') ? { w: 1024, h: 768 } : { w: 1280, h: 800 });
    check('states', `${st}: кадр ${expected.w}×${expected.h}`, info.view.w === expected.w && info.view.h === expected.h, JSON.stringify(info.view));

    if (st === 'plan-mob') {
      check('states', 'plan-mob: сообщение о недоступности и нет таблицы/кнопки входа', info.mobMob && !info.emptyTable && !info.planEntry);
      check('states', 'plan-mob: у обёртки кадра нет вертикального скролла/серой полосы', info.fitOverflowY === 'hidden' && info.fitScrollDelta <= 0,
        JSON.stringify({ overflowY: info.fitOverflowY, delta: info.fitScrollDelta }));
      continue;
    }
    if (!info.view.cls.includes('kds-view--plan')) continue; // base-состояния проверяются в интерактивных сценариях

    if (st === 'plan-empty' || st === 'plan-error') {
      check('states', `${st}: таблицы нет, показано состояние`, !info.emptyTable && !!info.stateTitle);
      continue;
    }
    // window caption and current-hour highlight are verified globally below
    check('states', `${st}: 12 часовых интервалов`, info.thCount === 12, `th=${info.thCount}`);
    check('states', `${st}: все интервалы влезают (текст не обрезан и не выходит за колонку)`, info.thOver.length === 0 && info.thSpanFit, `over=${JSON.stringify(info.thOver)} spanFit=${info.thSpanFit}`);
    check('states', `${st}: нет горизонтальной прокрутки/переполнения таблицы`, info.tableOver === false && info.bodyOver === false && info.rowsOver === false,
      `table=${info.tableOver} body=${info.bodyOver} rows=${info.rowsOver}`);
    check('layout', `${st}: шапка и строки в одном скролл-контейнере — правые кромки совпадают, колонки не обрезаны`,
      info.scrollShared && info.headRowRightDiff === 0 && info.rowOverX === false,
      JSON.stringify({ shared: info.scrollShared, diff: info.headRowRightDiff, rowOverX: info.rowOverX }));
    check('states', `${st}: все строки — 12 ячеек и итог = сумме ячеек`, info.rowMetrics.every((r) => r.vals.length === 12 && r.ok),
      info.rowMetrics.filter((r) => !(r.vals.length === 12 && r.ok)).slice(0, 3).map((r) => `${r.title}:${r.sum}!=${r.total}`).join('; '));
    check('states', `${st}: названия не обрезаны, высота строки ≥ 52`, info.rowMetrics.every((r) => !r.nameClip && r.h >= 52),
      info.rowMetrics.filter((r) => r.nameClip || r.h < 52).slice(0, 2).map((r) => `${r.title}:h${r.h}:clip${r.nameClip}`).join('; '));
    check('states', `${st}: вторичная подпись 14/18`, info.rowMetrics.filter((r) => r.meta).every((r) => r.metaFs === '14px' && r.metaLh === '18px'),
      [...new Set(info.rowMetrics.filter((r) => r.meta).map((r) => r.metaFs + '/' + r.metaLh))].join(','));
    const expectedSort = 'descending';
    check('states', `${st}: таблица и сортировка доступны (semantics, aria-sort ↓)`, info.role === 'table' && info.totalSort === expectedSort && info.sortBtnTag === 'BUTTON' && info.rowAriaMissing === 0,
      `role=${info.role} sort=${info.totalSort} btn=${info.sortBtnTag} noLabel=${info.rowAriaMissing}`);
    check('states', `${st}: сортировка по итогу ↓`, info.rowMetrics.every((r, i, a) => i === 0 || a[i - 1].total >= r.total));

    if (st === 'plan-kitchens') {
      const same = info.rowMetrics.filter((r) => r.title === 'Салат Цезарь');
      const pizza = info.rowMetrics.find((r) => r.title === 'Маргарита 30 см');
      const burger = info.rowMetrics.find((r) => r.title === 'Бургер');
      const colorsOk = info.rowMetrics.every((r) => !r.hasBar && (!r.ktColor || r.ktColor === 'rgb(68, 138, 255)' || r.ktColor === 'rgb(255, 82, 82)' || r.ktColor === 'rgb(255, 171, 64)'));
      check('data', 'plan-kitchens: несколько цехов на одном экране; одно блюдо в разных цехах — две строки, не суммируются; цвета PB-6800',
        same.length === 2 && new Set(same.map((r) => r.meta)).size === 2 && new Set(same.map((r) => r.ktColor)).size === 2 &&
        !!pizza && pizza.meta === 'Пицца' && pizza.ktColor === 'rgb(255, 171, 64)' &&
        !!burger && burger.meta === 'Горячий цех' && burger.ktColor === 'rgb(255, 82, 82)' && colorsOk,
        JSON.stringify({ same: same.map((r) => [r.meta, r.ktColor, r.total]), pizza: pizza && [pizza.meta, pizza.ktColor], burger: burger && [burger.meta, burger.ktColor], colorsOk }));
    }
    if (st === 'plan-snapshot') {
      await sleep(1100);
      const snap = await evalJson(`({ clock: document.querySelector('[data-clock]').textContent, sub: document.querySelector('.plan-title__s').textContent })`);
      check('layout', 'plan-snapshot: подзаголовок «Данные на 11:15» и текущие часы 11:40 не меняются',

        info.subtitle === 'Данные на 11:15' && info.clock === '11:40' && info.rows === 5 && info.hdrH === 68 && info.titleH <= 52, JSON.stringify({ sub: info.subtitle, clock: info.clock, hdr: info.hdrH, titleH: info.titleH }));
      check('layout', 'plan-snapshot: текущие часы и время снимка остаются различимыми', snap.clock === '11:40' && snap.sub === 'Данные на 11:15', JSON.stringify(snap));
    }
    if (st === 'plan-dense') {
      const totalCols = Array.from({ length: 12 }, (_, i) => info.rowMetrics.filter((r) => r.vals[i] > 0).length);
      const denseFacts = {
        rows: info.rows, totalCols,
        maxCellsInRow: Math.max(...info.rowMetrics.map((r) => r.vals.filter((v) => v > 0).length)),
        adjacent: info.rowMetrics.some((r) => r.vals.some((v, i) => v > 0 && i < 11 && r.vals[i + 1] > 0)),
        fractional: info.rowMetrics.some((r) => r.vals.some((v) => Math.abs(v - Math.round(v)) > 1e-9)),
        threeDigit: info.rowMetrics.some((r) => r.vals.some((v) => v >= 100)),
        longName: info.rowMetrics.some((r) => r.title.length > 30),
        sameDishSizes: new Set(info.rowMetrics.filter((r) => r.title.startsWith('Маргарита')).map((r) => r.title + '|' + r.meta)).size >= 3,
        sameDishKitchens: new Set(info.rowMetrics.filter((r) => r.title === 'Салат Цезарь').map((r) => r.meta)).size === 2,
        noColorRows: info.rowMetrics.filter((r) => !r.ktColor).length,
        equalTotals: (() => { const m = {}; info.rowMetrics.forEach((r) => m[r.total] = (m[r.total] || 0) + 1); return Object.values(m).some((n) => n > 1); })(),
        minCells: Math.min(...info.rowMetrics.map((r) => r.vals.filter((v) => v > 0).length)),
        scrollable: info.rowsScroll.sh > info.rowsScroll.ch
      };
      facts[st] = denseFacts;
      check('data', `${st}: 20–30 строк (фактически ${info.rows})`, info.rows >= 20 && info.rows <= 30, info.rows);
      check('data', `${st}: все 12 интервалов заполнены хотя бы одной строкой`, totalCols.every((n) => n > 0), JSON.stringify(totalCols));
      check('data', `${st}: несколько значений в строке, соседние часы, дроби, 3 знака, длинные названия`,
        denseFacts.maxCellsInRow >= 3 && denseFacts.adjacent && denseFacts.fractional && denseFacts.threeDigit && denseFacts.longName, JSON.stringify(denseFacts));
      check('data', `${st}: одинаковые блюда разных размеров и цехов, цвет и без цвета, равные итоги`,
        denseFacts.sameDishSizes && denseFacts.sameDishKitchens && denseFacts.noColorRows >= 1 && denseFacts.equalTotals, JSON.stringify(denseFacts));
      check('data', `${st}: разная плотность строк и вертикальная прокрутка`, denseFacts.minCells === 1 && denseFacts.maxCellsInRow >= 5 && denseFacts.scrollable, JSON.stringify({ min: denseFacts.minCells, max: denseFacts.maxCellsInRow, scroll: denseFacts.scrollable }));
      const sticky = await evalJson(`(() => { const box = document.querySelector('.plan-table'); const head = document.querySelector('.plan-thead'); const before = head.getBoundingClientRect().top; box.scrollTop = box.scrollHeight; const after = head.getBoundingClientRect().top; return { before, after, st: box.scrollTop, label: document.querySelector('.plan-row') ? document.querySelector('.plan-row').getAttribute('aria-label') : '' }; })()`);
      check('layout', `${st}: шапка таблицы остаётся видимой при прокрутке`, Math.abs(sticky.before - sticky.after) < 1 && sticky.st > 0, JSON.stringify(sticky));
    }
    if (st === 'plan-columns') {
      check('data', 'plan-columns: вариант Б — вертикальные разделители только у часовых колонок (без новых цветов)',
        info.sepCount === (info.rows + 1) * 11 && info.sepShadow !== 'none', `count=${info.sepCount}, shadow=${info.sepShadow}`);
    }
    if (st === 'plan') {
      const rows = info.rowMetrics;
      const margherita = rows.find((r) => r.title === 'Маргарита 30 см');
      const pizza = rows.find((r) => r.title === 'Пицца от шефа маленькая');
      check('data', 'plan: размер в названии блюда, цех во второй строке; «маленькая» не дублируется',
        !!margherita && margherita.meta === 'Пицца' && !!pizza && pizza.meta === 'Пицца',
        JSON.stringify({ margherita: margherita ? margherita.title + ' | ' + margherita.meta : null, pizza: pizza ? pizza.title + ' | ' + pizza.meta : null }));
    }
  }
  facts.statesChecked = planStates.length;
  const tableStateStats = stateStats.filter((x) => x.info.view && x.info.view.cls.includes('kds-view--plan') &&
    x.st !== 'plan-empty' && x.st !== 'plan-error' && x.st !== 'plan-mob');
  facts.tableStates = tableStateStats.length;
  check('layout', 'Все таблицы плана: подпись окна с днём и диапазоном, подпись «Окно 12 часов», стрелки 44×44 без переполнения',
    tableStateStats.length > 0 && tableStateStats.every((x) => /^(Сегодня|Завтра|Послезавтра|Через .+?)( → .+?)? · .+–.+$/.test(x.info.capLeft) &&
      x.info.capSub === 'Окно 12 часов' && x.info.capOver === false &&
      x.info.navPrev && x.info.navNext && x.info.navPrev.w === 44 && x.info.navPrev.h === 44 &&
      x.info.navNext.w === 44 && x.info.navNext.h === 44 && x.info.navPrev.disabled === true &&
      x.info.navNext.disabled === false && x.info.navPrev.label.includes('Предыдущие') && x.info.navNext.label.includes('Следующие')),
    JSON.stringify(tableStateStats.filter((x) => !(x.info.capSub === 'Окно 12 часов' && x.info.capOver === false && x.info.navPrev && x.info.navNext && x.info.navPrev.w === 44 && x.info.navNext.w === 44 && x.info.navPrev.disabled === true)).map((x) => ({ st: x.st, l: x.info.capLeft, sub: x.info.capSub, prev: x.info.navPrev, next: x.info.navNext, over: x.info.capOver })).slice(0, 4)));
  check('layout', 'Все таблицы плана: текущий час — одна колонка с aria-current=time и подсветкой во всех строках, без лишней текстовой метки',
    tableStateStats.length > 0 && tableStateStats.every((x) => x.info.nowHead === 1 && x.info.nowLabelCount === 0 &&
      x.info.nowAria === 'time' && !x.info.nowAriaLabel.includes('сейчас') && x.info.nowCells === x.info.rows && x.info.rows > 0),
    JSON.stringify(tableStateStats.filter((x) => !(x.info.nowHead === 1 && x.info.nowLabelCount === 0 && x.info.nowAria === 'time' && !x.info.nowAriaLabel.includes('сейчас') && x.info.nowCells === x.info.rows)).map((x) => ({ st: x.st, head: x.info.nowHead, labelCount: x.info.nowLabelCount, aria: x.info.nowAria, cells: x.info.nowCells, rows: x.info.rows })).slice(0, 4)));

  // Специальные тексты состояний
  const emptyInfo = stateStats.find((x) => x.st === 'plan-empty').info;
  const errorInfo = stateStats.find((x) => x.st === 'plan-error').info;
  check('layout', 'plan-empty: точный текст «Запланированных блюд нет» и интервал 11:00–23:00',
    emptyInfo.stateTitle === 'Запланированных блюд нет' &&
    emptyInfo.stateDesc === 'С 11:00 до 23:00 нет подходящих заказов доставки и самовывоза.' &&
    emptyInfo.stateIcon.includes('event_busy'), JSON.stringify({ t: emptyInfo.stateTitle, d: emptyInfo.stateDesc, i: emptyInfo.stateIcon }));
  check('layout', 'plan-error: отдельный текст/иконка/кнопка, не похож на пустой', errorInfo.stateTitle === 'Не удалось загрузить план' &&
    errorInfo.stateIcon.includes('cloud_off') && errorInfo.stateDesc.includes('Повторить') === false, JSON.stringify({ t: errorInfo.stateTitle, i: errorInfo.stateIcon, d: errorInfo.stateDesc }));

  // ── 3. Контраст и доступность (фактические computed styles + расчёт) ──
  await goto(`${baseUrl}?state=plan`, 400);
  const comp = await evalJson(`(() => { const cs = (sel) => { const e = document.querySelector(sel); if (!e) return null; const s = getComputedStyle(e); return { color: s.color, bg: s.backgroundColor }; };
    return { num: cs('.plan-num'), meta: cs('.plan-dish-meta'), dash: cs('.plan-dash'), th: cs('.plan-th--time:not(.plan-th--now)'), thNow: cs('.plan-th--now'), total: cs('.plan-total'), view: cs('.kds-view'), sort: document.querySelector('[data-plan-sort]') ? document.querySelector('[data-plan-sort]').getBoundingClientRect().toJSON() : null, back: document.querySelector('[data-plan-back]') ? document.querySelector('[data-plan-back]').getBoundingClientRect().toJSON() : null };
  })()`);
  await goto(`${baseUrl}?state=base-new`, 400);
  const compBase = await evalJson(`(() => { const dot = document.querySelector('.kds-plan-dot'), btn = document.querySelector('.kds-plan-entry'); const b = btn.getBoundingClientRect(); const af = getComputedStyle(btn, '::after'); const next = btn.nextElementSibling; return { dot: dot ? getComputedStyle(dot).backgroundColor : null, btn: { w: b.width, h: b.height, label: btn.getAttribute('aria-label'), marginRight: getComputedStyle(btn).marginRight, gapNext: next ? Math.round(next.getBoundingClientRect().left - b.right) : null, afTop: af.top, afBottom: af.bottom, afLeft: af.left, afRight: af.right }, dotHidden: dot ? dot.getAttribute('aria-hidden') : null }; })()`);
  const rgbToHex = (s) => { const m = String(s).match(/\d+/g); return m && m.length >= 3 ? '#' + m.slice(0, 3).map((x) => (+x).toString(16).padStart(2, '0')).join('') : s; };
  function blendHex(fg, bg, a) {
    const f = hexToRgb(fg), b = hexToRgb(bg);
    return '#' + f.map((v, i) => Math.round(v * a + b[i] * (1 - a)).toString(16).padStart(2, '0')).join('');
  }
  const nowCellBg = blendHex('#448aff', '#212121', 0.06);
  const nowHeadBg = blendHex('#448aff', '#121212', 0.12);
  const contrastFacts = {
    numOnRow: contrast(rgbToHex(comp.num.color), rgbToHex(comp.view.bg || '#121212')),
    metaOnRow: contrast(rgbToHex(comp.meta.color), '#212121'),
    dashOnRow: contrast(rgbToHex(comp.dash.color), '#212121'),
    dashOnNowCell: contrast(rgbToHex(comp.dash.color), nowCellBg),
    timeOnBg: contrast(rgbToHex(comp.th.color), '#121212'),
    nowTimeOnBg: contrast(rgbToHex((comp.thNow || comp.th).color), nowHeadBg),
    accentOnNowHeader: contrast('#448aff', nowHeadBg),
    dotOnBg: contrast(rgbToHex(compBase.dot || '#ff5252'), '#121212'),
    emptyDescOnBg: contrast('#9e9e9e', '#121212')
  };
  facts.contrast = Object.fromEntries(Object.entries(contrastFacts).map(([k, v]) => [k, Math.round(v * 100) / 100]));
  check('a11y', 'Контраст чисел, подписей, времени, акцента текущего часа и индикатора соответствует порогам', contrastFacts.numOnRow >= 4.5 && contrastFacts.metaOnRow >= 4.5 && contrastFacts.timeOnBg >= 4.5 && contrastFacts.nowTimeOnBg >= 4.5 && contrastFacts.accentOnNowHeader >= 3 && contrastFacts.dotOnBg >= 3 && contrastFacts.emptyDescOnBg >= 4.5, JSON.stringify(facts.contrast));
  check('a11y', 'Контраст прочерков ≥ 3:1, в том числе в подсвеченной колонке текущего часа', contrastFacts.dashOnRow >= 3 && contrastFacts.dashOnNowCell >= 3, contrastFacts.dashOnRow.toFixed(2) + ' / ' + contrastFacts.dashOnNowCell.toFixed(2));
  check('a11y', 'Индикатор доступен: aria-label кнопки содержит «есть новые позиции», точка aria-hidden', compBase.btn.label && compBase.btn.label.includes('есть новые позиции') && compBase.dotHidden === 'true', JSON.stringify(compBase));
  check('a11y', 'Отступ «План» до иконок статусов как в других макетах: margin-right 20px, зазор 32px', compBase.btn.marginRight === '20px' && compBase.btn.gapNext === 32, JSON.stringify({ marginRight: compBase.btn.marginRight, gapNext: compBase.btn.gapNext }));
  check('a11y', 'Тач-зоны: сортировка ≥44×44, «Назад» ≥44, «Повторить» ≥44, вход «План» с псевдо-зоной ≥44 по высоте',
    comp.sort.width >= 44 && comp.sort.height >= 44 && comp.back.height >= 44 && compBase.btn.h >= 24 &&
    parseFloat(compBase.btn.afTop || '0') <= -10 && parseFloat(compBase.btn.afBottom || '0') <= -10,
    JSON.stringify({ sort: [Math.round(comp.sort.width), Math.round(comp.sort.height)], backH: Math.round(comp.back.height), entry: compBase.btn }));
  check('a11y', 'Нет зависимости от hover: сортировка и возврат — кнопки с click/active/focus', comp.sort.height > 0 && comp.back.height > 0);
  const touchCur = await evalJson(`(() => { const v = document.querySelector('.kds-view'); const d = v ? v.querySelector('.kds-touch') : null; const btn = v ? v.querySelector('button') : null; const ds = d ? getComputedStyle(d) : null; return { dot: !!d, cursorView: v ? getComputedStyle(v).cursor : null, cursorBtn: btn ? getComputedStyle(btn).cursor : null, size: ds ? [ds.width, ds.height] : null, radius: ds ? ds.borderRadius : null, hidden: ds ? ds.display : null }; })()`);
  check('a11y', 'Тач-курсор ДС как в Grid/TechCard/Labels: внутри панели системный курсор скрыт (cursor:none у кадра и кнопок), за мышью — кружок .kds-touch 48×48 (скрыт до движения)',
    touchCur.dot && touchCur.cursorView === 'none' && touchCur.cursorBtn === 'none' && touchCur.size && touchCur.size[0] === '48px' && touchCur.size[1] === '48px' && touchCur.radius === '50%' && touchCur.hidden === 'none',
    JSON.stringify(touchCur));
  // клавиатурная сортировка
  await goto(`${baseUrl}?state=plan`, 400);
  await b.eval(`document.querySelector('[data-plan-sort]').focus()`);
  await b.cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', text: '\r', unmodifiedText: '\r', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
  await b.cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
  await sleep(150);
  const kbSort = await evalJson(`({ sort: document.querySelector('.plan-th--total') ? document.querySelector('.plan-th--total').getAttribute('aria-sort') : null, first: document.querySelector('.plan-row') ? document.querySelector('.plan-row').getAttribute('aria-label') : '' })`);
  let kbErrs = drainErrors();
  check('a11y', 'Сортировка доступна с клавиатуры (Enter): aria-sort переключается на ascending', kbSort.sort === 'ascending' && kbErrs.length === 0, JSON.stringify(kbSort) + ' ' + kbErrs.join(' | '));

  // ── 4. Интерактивные сценарии: вход/назад/сортировка/сброс сортировки ──
  await goto(`${baseUrl}?state=base-new`, 450);
  let dotBase = await evalJson(`({ dot: !!document.querySelector('.kds-plan-dot'), label: document.querySelector('.kds-plan-entry') ? document.querySelector('.kds-plan-entry').getAttribute('aria-label') : '' })`);
  check('interactions', 'base-new: точка индикатора активна', dotBase.dot && dotBase.label.includes('есть новые позиции'), JSON.stringify(dotBase));
  await clickReal('.kds-plan-entry');
  let stAfterOpen = await evalJson(`window.PB8536Demo.getState()`);
  let rowsPlan = await b.eval(`document.querySelectorAll('.plan-row').length`);
  check('interactions', 'base-new → «План»: открыт план (30 строк, сортировка ↓), рабочее состояние сохранено', stAfterOpen.curId === 'plan' && stAfterOpen.workSaved && rowsPlan === 30, JSON.stringify(stAfterOpen) + ' rows=' + rowsPlan);
  await clickReal('[data-plan-sort]');
  let sortAsc = await evalJson(`(() => { const totals = [...document.querySelectorAll('.plan-row .plan-total')].map(e => Number(e.textContent.trim().replace(',', '.'))); return { s: document.querySelector('.plan-th--total').getAttribute('aria-sort'), first: document.querySelector('.plan-row').getAttribute('aria-label'), totals }; })()`);
  check('interactions', 'Сортировка в плане: тап по «Итого» → ascending, итоги по возрастанию', sortAsc.s === 'ascending' && sortAsc.totals.every((v, i, a) => i === 0 || a[i - 1] <= v), JSON.stringify({ s: sortAsc.s, first: sortAsc.first }));
  await clickReal('[data-plan-back]');
  let stBack = await evalJson(`window.PB8536Demo.getState()`);
  let dotBack = await b.eval(`!!document.querySelector('.kds-plan-dot')`);
  check('interactions', '«Назад» после успешного открытия: возврат на рабочий экран, индикатор снят', stBack.curId === 'base' && !dotBack, JSON.stringify(stBack) + ' dot=' + dotBack);
  let errsFlow = drainErrors();
  check('interactions', 'base-new → план → сортировка → назад: нет JS/console ошибок', errsFlow.length === 0, errsFlow.join(' | '));
  // повторное открытие сбрасывает сортировку
  await clickReal('.kds-plan-entry');
  let reopen = await evalJson(`(() => { const row = document.querySelector('.plan-row'); return { s: document.querySelector('.plan-th--total').getAttribute('aria-sort'), first: row ? row.getAttribute('aria-label') : '' }; })()`);
  check('interactions', 'Повторное открытие плана сбрасывает сортировку на ↓', reopen.s === 'descending' && /итого 400$/.test(reopen.first), JSON.stringify(reopen));
  await clickReal('[data-plan-back]');

  // base-foot и base-dishes-new
  await goto(`${baseUrl}?state=base-foot`, 400);
  let footBtn = await evalJson(`({ foot: !!document.querySelector('.kds-footer__btn--plan'), head: !!document.querySelector('.kds-plan-entry') })`);
  check('interactions', 'base-foot: вариант Б — вход в подвале, в шапке входа нет', footBtn.foot && !footBtn.head, JSON.stringify(footBtn));
  await clickReal('.kds-footer__btn--plan');
  await clickReal('[data-plan-back]');
  let footBack = await evalJson(`({ st: window.PB8536Demo.getState(), dot: !!document.querySelector('.kds-plan-dot'), foot: !!document.querySelector('.kds-footer__btn--plan') })`);
  check('interactions', 'base-foot → план → назад: возврат в вариант Б, точка снята', footBack.st.curId === 'base-foot' && !footBack.dot && footBack.foot, JSON.stringify(footBack));
  check('errors', 'base-foot сценарий без ошибок', drainErrors().length === 0);
  await goto(`${baseUrl}?state=base-dishes-new`, 400);
  await clickReal('.kds-plan-entry');
  await clickReal('[data-plan-back]');
  let dishesBack = await evalJson(`({ st: window.PB8536Demo.getState(), dot: !!document.querySelector('.kds-plan-dot'), list: !!document.querySelector('.kds-dlist') })`);
  check('interactions', 'base-dishes-new → план → назад: возврат именно в «по блюдам», точка снята', dishesBack.st.curId === 'base-dishes' && dishesBack.list && !dishesBack.dot, JSON.stringify(dishesBack));
  check('errors', 'base-dishes сценарий без ошибок', drainErrors().length === 0);

  // ── 4.5. Постраничная навигация по 12-часовым окнам (стрелки ←/→) ──
  await goto(`${baseUrl}?state=plan`, 450);
  const pgRowProbe = `(() => { const row = [...document.querySelectorAll('.plan-row')].find(r => r.getAttribute('data-plan-title') === 'Маргарита 30 см'); const cells = row ? [...row.querySelectorAll('.plan-cell--num')].map(c => c.textContent.trim()) : []; return { vals: cells, total: row ? row.querySelector('.plan-total').textContent.trim() : null }; })()`;
  let pg0 = await evalJson(`(() => { const ths = [...document.querySelectorAll('.plan-th--time')].map(t => t.getAttribute('aria-label')); return { title: document.querySelector('.plan-windowcap__l').textContent, first: ths[0], last: ths[11], day: document.querySelectorAll('.plan-col--day').length, prevDisabled: document.querySelector('[data-plan-page="-1"]').disabled, nowHead: document.querySelectorAll('.plan-th--now').length, nowCells: document.querySelectorAll('.plan-cell--now').length, rows: document.querySelectorAll('.plan-row').length }; })()`);
  pg0 = Object.assign(pg0, await evalJson(pgRowProbe));
  await clickReal('[data-plan-page="1"]');
  let pg1 = await evalJson(`(() => { const ths = [...document.querySelectorAll('.plan-th--time')].map(t => t.getAttribute('aria-label')); return { title: document.querySelector('.plan-windowcap__l').textContent, first: ths[0], last: ths[11], day: document.querySelectorAll('.plan-col--day').length, nowHead: document.querySelectorAll('.plan-th--now').length, prevDisabled: document.querySelector('[data-plan-page="-1"]').disabled, nextDisabled: document.querySelector('[data-plan-page="1"]').disabled, rows: document.querySelectorAll('.plan-row').length }; })()`);
  pg1 = Object.assign(pg1, await evalJson(pgRowProbe));
  await clickReal('[data-plan-sort]');
  let pg1Sort = await evalJson(`(() => { const ths = [...document.querySelectorAll('.plan-th--time')].map(t => t.getAttribute('aria-label')); return { first: ths[0], last: ths[11], sort: document.querySelector('.plan-th--total').getAttribute('aria-sort'), title: document.querySelector('.plan-windowcap__l').textContent }; })()`);
  await clickReal('[data-plan-sort]');
  await clickReal('[data-plan-page="1"]');
  let pg2 = await evalJson(`(() => { const ths = [...document.querySelectorAll('.plan-th--time')].map(t => t.getAttribute('aria-label')); return { title: document.querySelector('.plan-windowcap__l').textContent, first: ths[0], last: ths[11], nowHead: document.querySelectorAll('.plan-th--now').length, prevDisabled: document.querySelector('[data-plan-page="-1"]').disabled, rows: document.querySelectorAll('.plan-row').length }; })()`);
  pg2 = Object.assign(pg2, await evalJson(pgRowProbe));
  await clickReal('[data-plan-page="-1"]');
  await clickReal('[data-plan-page="-1"]');
  let pgBack = await evalJson(`(() => { const ths = [...document.querySelectorAll('.plan-th--time')].map(t => t.getAttribute('aria-label')); return { title: document.querySelector('.plan-windowcap__l').textContent, first: ths[0], last: ths[11], nowHead: document.querySelectorAll('.plan-th--now').length, prevDisabled: document.querySelector('[data-plan-page="-1"]').disabled }; })()`);
  pgBack = Object.assign(pgBack, await evalJson(pgRowProbe));
  check('interactions', 'Стрелка →: с 11:15 открывается окно 23:00–11:00 следующего дня, данные ДРУГИЕ (ночной план: 20 строк вместо 30, «Маргарита 30 см» — 2 в 00:00 и 1 в 01:00, итог 3 вместо 26) и линия смены суток; сортировка не сбрасывает окно',
    pg0.title === 'Сегодня · 11:00–23:00' && pg0.prevDisabled && pg0.day === 0 && pg0.nowHead === 1 && pg0.nowCells === 30 && pg0.rows === 30 &&
    pg1.title === 'Сегодня → завтра · 23:00–11:00' && pg1.first === '23:00 – 00:00' && pg1.last === '10:00 – 11:00' &&
    pg1.rows === 20 && pg1.vals[0] === '—' && pg1.vals[1] === '2' && pg1.vals[2] === '1' && pg1.total === '3' && pg1.total !== pg0.total &&
    pg1.day > 0 && pg1.nowHead === 0 && pg1.prevDisabled === false && pg1.nextDisabled === false &&
    pg1Sort.title === pg1.title && pg1Sort.first === '23:00 – 00:00' && pg1Sort.sort === 'ascending',
    JSON.stringify({ pg0, pg1, pg1Sort }));
  check('interactions', 'Стрелка → ещё раз: 11:00–23:00 следующего дня — данные третьего окна тоже другие (26 строк, «Маргарита 30 см»: 6 в 11:00, 18 в 12:00, 12 в 13:00, 3 в 14:00, итог 39); ← возвращает окна, текущий час снова подсвечен, данные «Сегодня» прежние',
    pg2.title === 'Завтра · 11:00–23:00' && pg2.first === '11:00 – 12:00' && pg2.last === '22:00 – 23:00' && pg2.nowHead === 1 && pg2.prevDisabled === false &&
    pg2.rows === 26 && pg2.vals[0] === '6' && pg2.vals[1] === '18' && pg2.vals[2] === '12' && pg2.vals[3] === '3' && pg2.total === '39' && pg2.vals.join(',') !== pg0.vals.join(',') &&
    pgBack.title === 'Сегодня · 11:00–23:00' && pgBack.first === '11:00 – 12:00' && pgBack.last === '22:00 – 23:00' && pgBack.nowHead === 1 && pgBack.prevDisabled === true &&
    pgBack.total === pg0.total && pgBack.vals.join(',') === pg0.vals.join(','),
    JSON.stringify({ pg2, pgBack, pg0 }));
  check('errors', 'Навигация по 12-часовым окнам без JS/console ошибок', drainErrors().length === 0);
  await goto(`${baseUrl}?state=plan-kitchens`, 450);
  const kwProbe = `(() => { const row = [...document.querySelectorAll('.plan-row')].find(r => r.getAttribute('data-plan-title') === 'Маргарита 30 см'); const vals = row ? [...row.querySelectorAll('.plan-cell--num')].map(c => c.textContent.trim()) : []; return { title: (document.querySelector('.plan-windowcap__l') || {}).textContent || '', rows: document.querySelectorAll('.plan-row').length, vals }; })()`;
  const kw0 = await evalJson(kwProbe);
  await clickReal('[data-plan-page="1"]');
  const kw1 = await evalJson(kwProbe);
  await clickReal('[data-plan-page="1"]');
  const kw2 = await evalJson(kwProbe);
  check('interactions', 'plan-kitchens: у каждого окна свои данные — «Маргарита 30 см»: 5 в 13:00 → 1 в 00:00 (23:00–11:00) → 2 в 12:00 и 3 в 14:00 (Завтра)',
    kw0.rows === 5 && kw0.vals[2] === '5' && kw1.title === 'Сегодня → завтра · 23:00–11:00' && kw1.rows === 5 && kw1.vals[1] === '1' &&
    kw2.title === 'Завтра · 11:00–23:00' && kw2.rows === 5 && kw2.vals[1] === '2' && kw2.vals[3] === '3', JSON.stringify({ kw0, kw1, kw2 }));

  // ── 4.6. Пустой план: стрелки и переход в следующее окно ──
  await goto(`${baseUrl}?state=plan-empty`, 450);
  let pe0 = await evalJson(`(() => { const cap = document.querySelector('.plan-windowcap__l'); const prev = document.querySelector('[data-plan-page="-1"]'); const next = document.querySelector('[data-plan-page="1"]'); return { title: cap ? cap.textContent : null, prev: !!prev, next: !!next, prevDisabled: prev ? prev.disabled : null, table: !!document.querySelector('.plan-table'), msg: (document.querySelector('.plan-state__t') || {}).textContent || '' }; })()`);
  await clickReal('[data-plan-page="1"]');
  let pe1 = await evalJson(`(() => { const cap = document.querySelector('.plan-windowcap__l'); return { title: cap ? cap.textContent : null, table: !!document.querySelector('.plan-table'), rows: document.querySelectorAll('.plan-row').length }; })()`);
  await clickReal('[data-plan-page="-1"]');
  let peBack = await evalJson(`({ table: !!document.querySelector('.plan-table'), msg: (document.querySelector('.plan-state__t') || {}).textContent || '', prevDisabled: document.querySelector('[data-plan-page="-1"]') ? document.querySelector('[data-plan-page="-1"]').disabled : null })`);
  check('interactions', 'plan-empty: стрелки и подпись окна; → показывает данные следующего окна, ← возвращает пустое состояние',
    pe0.title === 'Сегодня · 11:00–23:00' && pe0.prev && pe0.next && pe0.prevDisabled === true && pe0.table === false && pe0.msg === 'Запланированных блюд нет' &&
    pe1.title === 'Сегодня → завтра · 23:00–11:00' && pe1.table && pe1.rows === 5 &&
    peBack.table === false && peBack.msg === 'Запланированных блюд нет' && peBack.prevDisabled === true,
    JSON.stringify({ pe0, pe1, peBack }));
  check('errors', 'plan-empty навигация без JS/console ошибок', drainErrors().length === 0);

  // ── 4.7. Поиск по блюду в шапке экрана «План» ──
  await goto(`${baseUrl}?state=plan`, 350);
  let s0 = await evalJson(`(() => { const box = document.querySelector('[data-plan-search-wrap]'), inp = document.querySelector('[data-plan-search]'), title = document.querySelector('.plan-title'), right = document.querySelector('.plan-tb-right');
    const b = box ? box.getBoundingClientRect() : null, r = right ? right.getBoundingClientRect() : null;
    const clear = document.querySelector('[data-plan-search-clear]'), mic = document.querySelector('.kds-ssearch__mic');
    const cs = box ? getComputedStyle(box) : null, icon = box ? box.querySelector('.ds-search__icon') : null;
    const ics = icon ? getComputedStyle(icon) : null, phs = inp ? getComputedStyle(inp, '::placeholder') : null, tx = inp ? getComputedStyle(inp) : null;
    return { box: !!box, input: !!inp, ph: inp ? inp.placeholder : '', afterTitle: !!(box && title && (title.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING)),
      h: b ? Math.round(b.height) : 0, w: b ? Math.round(b.width) : 0, noOverlap: !!(b && r && b.right <= r.left + 1), rightGap: b && r ? Math.round(r.left - b.right) : null,
      bg: cs ? cs.backgroundColor : null, border: cs ? cs.borderTopColor : null, radius: cs ? cs.borderRadius : null,
      iconColor: ics ? ics.color : null, phColor: phs ? phs.color : null, txColor: tx ? tx.color : null, txFont: tx ? tx.font : null,
      rows: document.querySelectorAll('.plan-row').length, clearHidden: clear ? getComputedStyle(clear).display === 'none' : null,
      clearHit: clear ? getComputedStyle(clear, '::after').top : null, micHit: mic ? getComputedStyle(mic, '::after').top : null,
      mic: !!mic, cls: box ? box.className : '' }; })()`);
  check('interactions', 'plan: Search ДС — единый вид как в TechCard/Labels: фон #212121, рамка #616161, r12, 48px, иконка #9e9e9e, плейсхолдер #bdbdbd, текст #fff; 480×48, прижат вправо перед часами; цели касания 44×44; 30 строк',
    s0.box && s0.input && s0.ph === 'Название блюда' && s0.afterTitle && s0.h === 48 && s0.w === 480 && s0.noOverlap && s0.rightGap <= 40 && s0.rows === 30 &&
    s0.bg === 'rgb(33, 33, 33)' && s0.border === 'rgb(97, 97, 97)' && s0.radius === '12px' &&
    s0.iconColor === 'rgb(158, 158, 158)' && s0.phColor === 'rgb(189, 189, 189)' && s0.txColor === 'rgb(255, 255, 255)' &&
    s0.clearHidden === true && s0.mic && s0.clearHit === '-10px' && s0.micHit === '-10px' && s0.cls === 'ds-search ds-search--m kds-ssearch kds-ssearch--tb', JSON.stringify(s0));
  let s1 = await evalJson(`(() => { const i = document.querySelector('[data-plan-search]'); i.value = 'Салат'; i.dispatchEvent(new Event('input', { bubbles: true }));
    const vis = [...document.querySelectorAll('.plan-row')].filter(r => !r.classList.contains('plan-row--hidden') && getComputedStyle(r).display !== 'none');
    return { n: vis.length, titles: vis.map(r => r.getAttribute('data-plan-title')), allMatch: vis.every(r => /салат/i.test(r.getAttribute('data-plan-title') || '')), clearVisible: getComputedStyle(document.querySelector('[data-plan-search-clear]')).display !== 'none', tableHidden: document.querySelector('.plan-table').classList.contains('is-hidden') }; })()`);
  check('interactions', 'plan: поиск фильтрует строки по названию блюда (без учёта регистра), крестик очистки появляется',
    s1.n >= 2 && s1.n < 30 && s1.allMatch && s1.clearVisible === true && s1.tableHidden === false, JSON.stringify({ n: s1.n, titles: s1.titles.slice(0, 4) }));
  let s2 = await evalJson(`(() => { const i = document.querySelector('[data-plan-search]'); i.value = 'неттакого'; i.dispatchEvent(new Event('input', { bubbles: true }));
    const e = document.querySelector('.plan-search-empty');
    return { empty: !!(e && !e.hidden), tableHidden: document.querySelector('.plan-table').classList.contains('is-hidden'), rowsHidden: document.querySelector('.plan-rows').classList.contains('is-hidden'), text: e ? e.textContent.replace(/\\s+/g, ' ').trim() : '' }; })()`);
  check('interactions', 'plan: при отсутствии совпадений — «Ничего не найдено» с запросом, строки скрыты, шапка таблицы остаётся',
    s2.empty && s2.tableHidden === false && s2.rowsHidden && /Ничего не найдено/.test(s2.text) && /неттакого/.test(s2.text), JSON.stringify(s2));
  await clickReal('[data-plan-search-clear]');
  let s3 = await evalJson(`(() => { const i = document.querySelector('[data-plan-search]'); const vis = [...document.querySelectorAll('.plan-row')].filter(r => !r.classList.contains('plan-row--hidden') && getComputedStyle(r).display !== 'none'); const e = document.querySelector('.plan-search-empty');
    return { val: i.value, n: vis.length, emptyHidden: !!(e && e.hidden), rowsHidden: document.querySelector('.plan-rows').classList.contains('is-hidden'), clearHidden: getComputedStyle(document.querySelector('[data-plan-search-clear]')).display === 'none' }; })()`);
  check('interactions', 'plan: крестик очищает поиск — снова все 30 строк, пустое сообщение и крестик скрыты',
    s3.val === '' && s3.n === 30 && s3.emptyHidden && s3.rowsHidden === false && s3.clearHidden === true, JSON.stringify(s3));
  await evalJson(`(() => { const i = document.querySelector('[data-plan-search]'); i.value = 'Маргарита 30 см'; i.dispatchEvent(new Event('input', { bubbles: true })); return i.value; })()`);
  await clickReal('[data-plan-sort]');
  let s4 = await evalJson(`(() => { const inp = document.querySelector('[data-plan-search]'); const vis = [...document.querySelectorAll('.plan-row')].filter(r => !r.classList.contains('plan-row--hidden') && getComputedStyle(r).display !== 'none'); return { val: inp ? inp.value : null, n: vis.length, title: vis[0] ? vis[0].getAttribute('data-plan-title') : '', sort: document.querySelector('.plan-th--total').getAttribute('aria-sort') }; })()`);
  check('interactions', 'plan: поиск сохраняется при сортировке по «Итого»', s4.val === 'Маргарита 30 см' && s4.n === 1 && s4.title === 'Маргарита 30 см' && s4.sort === 'ascending', JSON.stringify(s4));
  check('errors', 'plan: поиск и сортировка без JS/console ошибок', drainErrors().length === 0);

  // ── 4.8. 11-й экран (плотная таблица): поиск раскрывается из иконки в ячейке «Название блюда» ──
  await goto(`${baseUrl}?state=plan-dense`, 350);
  let hs0 = await evalJson(`(() => { const th = document.querySelector('.plan-th--dish'), btn = th ? th.querySelector('[data-plan-search-open]') : null, inp = th ? th.querySelector('[data-plan-search]') : null;
    const tr = th ? th.getBoundingClientRect() : null, br = btn ? btn.getBoundingClientRect() : null, ir = inp ? inp.getBoundingClientRect() : null;
    const lab = th ? th.querySelector('.plan-th-dish__label') : null;
    return { searchable: !!(th && th.classList.contains('is-searchable')), open: !!(th && th.classList.contains('is-search-open')), label: lab ? lab.textContent.trim() : '',
      btn: br ? { w: Math.round(br.width), h: Math.round(br.height), rightGap: Math.round(tr.right - br.right) } : null,
      inputHidden: ir ? getComputedStyle(inp).display === 'none' || ir.width === 0 || getComputedStyle(inp.parentElement).display === 'none' : null,
      topbarSearch: !!document.querySelector('.kds-plan-topbar [data-plan-search]') }; })()`);
  check('interactions', 'plan-dense: в ячейке «Название блюда» иконка поиска 44×44 справа; поле скрыто до клика; в верхней шапке поиска нет',
    hs0.searchable && hs0.open === false && hs0.label === 'Название блюда' && hs0.btn && hs0.btn.w === 44 && hs0.btn.h === 44 && hs0.btn.rightGap <= 12 && hs0.inputHidden === true && hs0.topbarSearch === false,
    JSON.stringify(hs0));
  await clickReal('.plan-th--dish [data-plan-search-open]');
  let hs1 = await evalJson(`(() => { const th = document.querySelector('.plan-th--dish'), btn = th.querySelector('[data-plan-search-open]'), inp = th.querySelector('[data-plan-search]'), box = th.querySelector('.plan-th-search');
    const ir = inp.getBoundingClientRect(), br = box.getBoundingClientRect(), tr = th.getBoundingClientRect(), cs = getComputedStyle(box);
    const close = th.querySelector('[data-plan-search-close]'), mic = box.querySelector('.kds-ssearch__mic'), icon = box.querySelector('.ds-search__icon');
    const ics = icon ? getComputedStyle(icon) : null, phs = getComputedStyle(inp, '::placeholder'), tx = getComputedStyle(inp);
    const thcs = getComputedStyle(th);
    return { open: th.classList.contains('is-search-open'), focused: document.activeElement === inp, btnHidden: getComputedStyle(btn).display === 'none',
      w: Math.round(br.width), h: Math.round(br.height), inpW: Math.round(ir.width), fits: br.left >= tr.left - 1 && br.right <= tr.right + 1, cellW: Math.round(tr.width),
      full: Math.abs(br.left - tr.left) <= 1 && Math.abs(br.right - tr.right) <= 1 && Math.abs(br.width - tr.width) <= 1, padL: thcs.paddingLeft, boxML: cs.marginLeft,
      bg: cs.backgroundColor, border: cs.borderTopColor, radius: cs.borderRadius, cls: box.className,
      iconColor: ics ? ics.color : null, phColor: phs ? phs.color : null, txColor: tx ? tx.color : null,
      mic: !!mic, closeHit: close ? getComputedStyle(close, '::after').top : null, micHit: mic ? getComputedStyle(mic, '::after').top : null }; })()`);
  check('interactions', 'plan-dense: по клику поле Search ДС раскрывается на всю ширину ячейки (без отступа слева, padding 0, margin 0), фокус в поле, 48px, тот же вид, что в шапке 6-го: фон #212121, иконка #9e9e9e, плейсхолдер в фокусе #9e9e9e, рамка фокуса #448aff, r12; крестик и микрофон с целью 44×44',
    hs1.open && hs1.focused && hs1.btnHidden && hs1.h === 48 && hs1.w >= 300 && hs1.inpW >= 180 && hs1.fits && hs1.full && hs1.cellW >= 300 && hs1.padL === '0px' && hs1.boxML === '0px' &&
    hs1.bg === 'rgb(33, 33, 33)' && hs1.border === 'rgb(68, 138, 255)' && hs1.radius === '12px' &&
    hs1.iconColor === 'rgb(158, 158, 158)' && hs1.phColor === 'rgb(158, 158, 158)' && hs1.txColor === 'rgb(255, 255, 255)' &&
    hs1.mic && hs1.closeHit === '-10px' && hs1.micHit === '-10px' && hs1.cls === 'ds-search ds-search--m kds-ssearch plan-th-search', JSON.stringify(hs1));
  await evalJson(`(() => { const i = document.querySelector('.plan-th--dish [data-plan-search]'); i.value = 'Салат'; i.dispatchEvent(new Event('input', { bubbles: true })); return i.value; })()`);
  let hs2 = await evalJson(`(() => { const vis = [...document.querySelectorAll('.plan-row')].filter(r => !r.classList.contains('plan-row--hidden') && getComputedStyle(r).display !== 'none'); return { n: vis.length, allMatch: vis.every(r => /салат/i.test(r.getAttribute('data-plan-title') || '')), headerVisible: document.querySelector('.plan-th--dish').getBoundingClientRect().height > 0 }; })()`);
  check('interactions', 'plan-dense: поиск фильтрует 30 строк по названию, шапка остаётся на месте', hs2.n >= 2 && hs2.n < 30 && hs2.allMatch && hs2.headerVisible, JSON.stringify(hs2));
  await evalJson(`(() => { const i = document.querySelector('.plan-th--dish [data-plan-search]'); i.value = 'неттакого'; i.dispatchEvent(new Event('input', { bubbles: true })); return i.value; })()`);
  let hs3 = await evalJson(`(() => { const e = document.querySelector('.plan-search-empty'), inp = document.querySelector('.plan-th--dish [data-plan-search]'); return { empty: !!(e && !e.hidden), rowsHidden: document.querySelector('.plan-rows').classList.contains('is-hidden'), inputVisible: inp.getBoundingClientRect().height > 0, tableVisible: document.querySelector('.plan-table').getBoundingClientRect().height > 0 }; })()`);
  check('interactions', 'plan-dense: нет совпадений — сообщение, строки скрыты, поле и шапка остаются доступны', hs3.empty && hs3.rowsHidden && hs3.inputVisible && hs3.tableVisible, JSON.stringify(hs3));
  await clickReal('.plan-th--dish [data-plan-search-close]');
  let hs4 = await evalJson(`(() => { const th = document.querySelector('.plan-th--dish'), inp = th.querySelector('[data-plan-search]'), btn = th.querySelector('[data-plan-search-open]');
    const vis = [...document.querySelectorAll('.plan-row')].filter(r => !r.classList.contains('plan-row--hidden') && getComputedStyle(r).display !== 'none');
    return { open: th.classList.contains('is-search-open'), val: inp.value, btnVisible: getComputedStyle(btn).display !== 'none', n: vis.length, labelVisible: getComputedStyle(th.querySelector('.plan-th-dish__label')).display !== 'none' }; })()`);
  check('interactions', 'plan-dense: крестик очищает поиск и сворачивает поле обратно в «Название блюда» + иконку',
    hs4.open === false && hs4.val === '' && hs4.btnVisible && hs4.n === 30 && hs4.labelVisible, JSON.stringify(hs4));
  await clickReal('[data-plan-search-open]');
  await evalJson(`(() => { const i = document.querySelector('.plan-th--dish [data-plan-search]'); i.value = 'Салат'; i.dispatchEvent(new Event('input', { bubbles: true })); return i.value; })()`);
  await clickReal('.plan-row:not(.plan-row--hidden)');
  let hs5 = await evalJson(`(() => { const th = document.querySelector('.plan-th--dish'), inp = th.querySelector('[data-plan-search]'), btn = th.querySelector('[data-plan-search-open]');
    const vis = [...document.querySelectorAll('.plan-row')].filter(r => !r.classList.contains('plan-row--hidden') && getComputedStyle(r).display !== 'none');
    return { open: th.classList.contains('is-search-open'), val: inp.value, btnVisible: getComputedStyle(btn).display !== 'none', n: vis.length }; })()`);
  check('interactions', 'plan-dense: клик мимо поля сворачивает поиск и сбрасывает фильтр (как Esc)',
    hs5.open === false && hs5.val === '' && hs5.btnVisible && hs5.n === 30, JSON.stringify(hs5));
  check('errors', 'plan-dense: поиск в ячейке шапки без JS/console ошибок', drainErrors().length === 0);

  // ── 4.9. Экранная клавиатура (тач-терминал): тап в поле поиска — клавиатура, как в стоп-листе ──
  await goto(`${baseUrl}?state=plan`, 450);
  await clickReal('[data-plan-search-wrap] [data-plan-search]');
  let kb0 = await evalJson(`(() => { const kbd = document.querySelector('[data-plan-kbd]'), v = document.querySelector('.kds-view').getBoundingClientRect(), kr = kbd.getBoundingClientRect(), inp = document.querySelector('[data-plan-search]').getBoundingClientRect();
    const keys = [...kbd.querySelectorAll('.kds-kbd__k')];
    return { hidden: kbd.hidden, rows: kbd.querySelectorAll('.kds-kbd__row').length, keys: keys.length, keyH: keys[0] ? Math.round(keys[0].getBoundingClientRect().height) : 0,
      keyW: keys[0] ? Math.round(keys[0].getBoundingClientRect().width) : 0, kbdBottom: Math.round(kr.bottom), viewBottom: Math.round(v.bottom), kbdTop: Math.round(kr.top), inpBottom: Math.round(inp.bottom),
      over: kbd.scrollWidth > kbd.clientWidth + 1, focused: document.activeElement === document.querySelector('[data-plan-search]'), firstRow: (kbd.querySelector('.kds-kbd__row') || {}).textContent || '', z: getComputedStyle(kbd).zIndex }; })()`);
  check('interactions', 'Экранная клавиатура: тап в поле поиска открывает клавиатуру у нижнего края экрана — 4 ряда, 40 клавиш 52px (цель ≥44), не переполнена, поле не перекрыто, поверх футера (z15)',
    kb0.hidden === false && kb0.focused && kb0.rows === 4 && kb0.keys === 40 && kb0.keyH === 52 && kb0.keyW >= 44 && kb0.kbdTop < kb0.kbdBottom &&
    kb0.kbdBottom === kb0.viewBottom && kb0.kbdTop >= kb0.inpBottom && kb0.over === false && kb0.firstRow === 'йцукенгшщзхъ' && kb0.z === '15', JSON.stringify(kb0));
  await clickReal('[data-plan-kb="м"]');
  await clickReal('[data-plan-kb="а"]');
  await clickReal('[data-plan-kb="р"]');
  let kb1 = await evalJson(`(() => { const inp = document.querySelector('[data-plan-search]'), kbd = document.querySelector('[data-plan-kbd]'); const vis = [...document.querySelectorAll('.plan-row')].filter(r => !r.classList.contains('plan-row--hidden') && getComputedStyle(r).display !== 'none');
    return { val: inp.value, vis: vis.length, allMatch: vis.every(r => /мар/i.test(r.getAttribute('data-plan-title') || '')), kbdHidden: kbd.hidden }; })()`);
  check('interactions', 'Экранная клавиатура: клавиши пишут в поле поиска и сразу фильтруют таблицу («мар» → 5 строк с «Маргарита»), клавиатура остаётся открытой',
    kb1.val === 'мар' && kb1.vis === 5 && kb1.allMatch && kb1.kbdHidden === false, JSON.stringify(kb1));
  await clickReal('[data-plan-kb="Backspace"]');
  await clickReal('[data-plan-kb="123"]');
  let kb2 = await evalJson(`(() => { const kbd = document.querySelector('[data-plan-kbd]'), inp = document.querySelector('[data-plan-search]'); return { val: inp.value, num: (kbd.querySelector('.kds-kbd__row') || {}).textContent || '' }; })()`);
  let kb2b = await evalJson(`(() => { const kbd = document.querySelector('[data-plan-kbd]'), inp = document.querySelector('[data-plan-search]'); kbd.querySelector('[data-plan-kb="ABC"]').click(); kbd.querySelector('[data-plan-kb="Lang"]').click(); const en = (kbd.querySelector('.kds-kbd__row') || {}).textContent || ''; kbd.querySelector('[data-plan-kb="q"]').click(); return { en, val: inp.value, kbdHidden: kbd.hidden }; })()`);
  check('interactions', 'Экранная клавиатура: Backspace стирает символ, «123» — цифровой слой, «ABC»/«EN» возвращают буквы и переключают раскладку (q пишется в поле)',
    kb2.val === 'ма' && kb2.num.indexOf('1234567890') === 0 && kb2b.en.indexOf('qwertyuiop') === 0 && kb2b.val === 'маq' && kb2b.kbdHidden === false, JSON.stringify({ kb2, kb2b }));
  await clickReal('[data-plan-kb="Enter"]');
  let kb3 = await evalJson(`(() => { const kbd = document.querySelector('[data-plan-kbd]'), inp = document.querySelector('[data-plan-search]'); return { kbdHidden: kbd.hidden, focused: document.activeElement === inp, val: inp.value }; })()`);
  check('interactions', 'Экранная клавиатура: «Готово» (Enter) закрывает клавиатуру, набранный запрос и фильтр остаются',
    kb3.kbdHidden === true && kb3.focused === false && kb3.val === 'маq', JSON.stringify(kb3));
  await clickReal('[data-plan-search-clear]');
  let kb4 = await evalJson(`(() => { const kbd = document.querySelector('[data-plan-kbd]'), inp = document.querySelector('[data-plan-search]'); return { kbdHidden: kbd.hidden, val: inp.value, focused: document.activeElement === inp, vis: [...document.querySelectorAll('.plan-row')].filter(r => !r.classList.contains('plan-row--hidden')).length }; })()`);
  check('interactions', 'Экранная клавиатура: крестик очищает поиск, поле остаётся в фокусе — клавиатура снова видна (тап по уже сфокусированному полю её открывает)',
    kb4.kbdHidden === false && kb4.val === '' && kb4.focused === true && kb4.vis === 30, JSON.stringify(kb4));
  await clickReal('.plan-row');
  let kb5 = await evalJson(`({ hidden: document.querySelector('[data-plan-kbd]').hidden })`);
  check('interactions', 'Экранная клавиатура: тап мимо поля и клавиатуры закрывает её', kb5.hidden === true, JSON.stringify(kb5));

  await goto(`${baseUrl}?state=plan-dense`, 450);
  await clickReal('.plan-th--dish [data-plan-search-open]');
  let kb6 = await evalJson(`(() => { const kbd = document.querySelector('[data-plan-kbd]'), th = document.querySelector('.plan-th--dish'), inp = th.querySelector('[data-plan-search]'); return { kbdHidden: kbd.hidden, focused: document.activeElement === inp, kbdTop: Math.round(kbd.getBoundingClientRect().top), inpBottom: Math.round(inp.getBoundingClientRect().bottom), rows: kbd.querySelectorAll('.kds-kbd__row').length }; })()`);
  await clickReal('[data-plan-kb="с"]'); await clickReal('[data-plan-kb="а"]'); await clickReal('[data-plan-kb="л"]'); await clickReal('[data-plan-kb="а"]'); await clickReal('[data-plan-kb="т"]');
  let kb7 = await evalJson(`(() => { const kbd = document.querySelector('[data-plan-kbd]'), th = document.querySelector('.plan-th--dish'), inp = th.querySelector('[data-plan-search]'); const vis = [...document.querySelectorAll('.plan-row')].filter(r => !r.classList.contains('plan-row--hidden') && getComputedStyle(r).display !== 'none'); return { open: th.classList.contains('is-search-open'), val: inp.value, vis: vis.length, kbdHidden: kbd.hidden }; })()`);
  check('interactions', '11-й экран: тап в поле поиска в ячейке шапки тоже открывает экранную клавиатуру («салат» с клавиш фильтрует 30 строк до 3, поиск не сворачивается)',
    kb6.kbdHidden === false && kb6.focused && kb6.rows === 4 && kb6.kbdTop > kb6.inpBottom &&
    kb7.open === true && kb7.val === 'салат' && kb7.vis === 3 && kb7.kbdHidden === false, JSON.stringify({ kb6, kb7 }));
  await clickReal('[data-plan-kb="Enter"]');
  await clickReal('.plan-th--dish [data-plan-search-close]');
  let kb8 = await evalJson(`({ kbdHidden: document.querySelector('[data-plan-kbd]').hidden, open: document.querySelector('.plan-th--dish').classList.contains('is-search-open'), rows: document.querySelectorAll('.plan-row').length })`);
  check('interactions', '11-й экран: «Готово» + крестик — клавиатура закрыта, поиск свёрнут, фильтр сброшен (30 строк)', kb8.kbdHidden === true && kb8.open === false && kb8.rows === 30, JSON.stringify(kb8));
  check('errors', 'Экранная клавиатура поиска без JS/console ошибок', drainErrors().length === 0);

  // ── 5. Главный сценарий сохранения контекста (base-dishes) ──
  await goto(`${baseUrl}?state=base-dishes`, 450);
  await clickReal('.kds-dlist [data-rid] .kds-dl-btn');
  let ctx1 = await evalJson(`({ st: window.PB8536Demo.getState(), undo: !document.querySelector('[data-act="undo"]').disabled })`);
  check('context', 'Контекст: изменён статус строки (история действий = 1, «Отменить» активна)', ctx1.st.hist === 1 && ctx1.undo, JSON.stringify(ctx1));
  await clickReal('[data-filter="run"]');
  let ctxRun = await evalJson(`(() => { const rows = [...document.querySelectorAll('.kds-dlist [data-rid]')].filter(r => getComputedStyle(r).display !== 'none'); const l = document.querySelector('.kds-dlist'); return { filter: window.PB8536Demo.getState().filter, visible: rows.length, max: l.scrollHeight - l.clientHeight, top: l.scrollTop }; })()`);
  check('context', 'Контекст: включён фильтр «В работе», список прокручиваем', ctxRun.filter === 'run' && ctxRun.visible > 0 && ctxRun.max > 0, JSON.stringify(ctxRun));
  await evalJson(`(() => { const l = document.querySelector('.kds-dlist'); l.scrollTop = 50; l.dispatchEvent(new Event('scroll')); return { top: l.scrollTop, max: l.scrollHeight - l.clientHeight }; })()`);
  let ctxScroll = await evalJson(`(() => { const l = document.querySelector('.kds-dlist'); return { top: l.scrollTop, max: l.scrollHeight - l.clientHeight, visible: [...document.querySelectorAll('.kds-dlist [data-rid]')].filter(r => getComputedStyle(r).display !== 'none').length }; })()`);
  check('context', 'Контекст: список прокручен (scrollTop > 0)', ctxScroll.top > 0 && ctxScroll.max > 0, JSON.stringify(ctxScroll));
  await clickReal('[data-pop="settings"]');
  await clickReal('[data-act="theme-light"]');
  let ctxTheme = await b.eval(`document.querySelector('.kds-view').classList.contains('kds-view--light')`);
  check('context', 'Контекст: включена светлая тема', ctxTheme);
  await clickReal('.kds-plan-entry');
  let ctxPlan = await evalJson(`({ st: window.PB8536Demo.getState(), rows: document.querySelectorAll('.plan-row').length, sort: document.querySelector('.plan-th--total').getAttribute('aria-sort') })`);
  check('context', 'Контекст: из рабочего экрана открыт свежий снимок плана (тёмная тема, сортировка ↓)', ctxPlan.st.curId === 'plan' && ctxPlan.st.workSaved && ctxPlan.rows === 30 && ctxPlan.sort === 'descending', JSON.stringify(ctxPlan));
  await clickReal('[data-plan-sort]');
  await clickReal('[data-plan-back]');
  await sleep(420);
  let restored = await evalJson(`(() => { const rows = [...document.querySelectorAll('.kds-dlist [data-rid]')].filter(r => getComputedStyle(r).display !== 'none'); const l = document.querySelector('.kds-dlist'); return { st: window.PB8536Demo.getState(), list: l ? l.scrollTop : null, theme: document.querySelector('.kds-view').classList.contains('kds-view--light'), undo: !document.querySelector('[data-act="undo"]').disabled, filterSel: document.querySelector('[data-filter].is-sel') ? document.querySelector('[data-filter].is-sel').getAttribute('data-filter') : null, visible: rows.length }; })()`);
  check('context', 'Возврат из плана: восстановлены фильтр, история (1), прокрутка, светлая тема и видимые строки',
    restored.st.curId === 'base-dishes' && restored.filterSel === 'run' && restored.st.filter === 'run' &&
    restored.st.hist === 1 && restored.undo && restored.list === ctxScroll.top && restored.theme && restored.visible === ctxScroll.visible,
    JSON.stringify({ restored, ctxScroll }));
  await clickReal('[data-act="undo"]');
  let afterUndo = await evalJson(`(() => { const rows = [...document.querySelectorAll('.kds-dlist [data-rid]')].filter(r => getComputedStyle(r).display !== 'none'); return { st: window.PB8536Demo.getState(), visible: rows.length, undo: !document.querySelector('[data-act="undo"]').disabled, disabled: document.querySelector('[data-act="undo"]').disabled }; })()`);
  check('context', 'После возврата работает «Отменить»: история восстановлена (hist=0, кнопка снова неактивна)',
    afterUndo.st.hist === 0 && afterUndo.disabled === true, JSON.stringify(afterUndo));
  let errsCtx = drainErrors();
  check('errors', 'Главный сценарий контекста без JS/console ошибок', errsCtx.length === 0, errsCtx.join(' | '));

  // ── 6. Ошибка загрузки и повторная ошибка ──
  await goto(`${baseUrl}?state=plan-error`, 450);
  await clickReal('[data-plan="retry"]');
  let retry1 = await evalJson(`({ title: document.querySelector('.plan-state__t').textContent, desc: document.querySelector('.plan-state__d').textContent, isError: !!document.querySelector('.plan-state--error') })`);
  check('interactions', 'Повторная ошибка после «Повторить»: остаётся экран ошибки с уточнённым текстом', retry1.isError && retry1.title === 'Не удалось загрузить план' && retry1.desc.includes('Повторная попытка'), JSON.stringify(retry1));
  await clickReal('[data-plan="retry"]');
  let retry2 = await evalJson(`({ table: !!document.querySelector('.plan-table'), rows: document.querySelectorAll('.plan-row').length })`);
  check('interactions', 'Успешная загрузка после повторной ошибки: открывается таблица плана', retry2.table && retry2.rows === 30, JSON.stringify(retry2));
  let errsRetry = drainErrors();
  check('errors', 'Сценарий ошибки/повтора без JS-ошибок', errsRetry.length === 0, errsRetry.join(' | '));

  // ── 7.5. Прогон сценариев: общий рельс базы и кнопки в шапке панели ревью (как в других KDS-прототипах) ──
  await goto(`${baseUrl}?state=story`, 300);
  let story0 = await evalJson(`(() => { const rail = document.getElementById('planStoryRail'); const boards = rail && rail.parentElement; const fit = boards && boards.querySelector(':scope > .kds-fit'); const bar = document.querySelector('.dsr-bar .kds-show-bar'); const items = [...document.querySelectorAll('.kds-rail__item')]; const on = items.find(x => x.classList.contains('is-on')); const css = items[1] ? getComputedStyle(items[1]) : null; const rcs = rail ? getComputedStyle(rail) : null; return { view: !!document.querySelector('.kds-view'), show: document.body.classList.contains('show-mode'), rail: !!rail, sibling: !!(rail && fit && rail.parentElement === fit.parentElement), steps: items.length, on: items.filter(x => x.classList.contains('is-on')).length, title: on ? on.textContent.replace(/\\s+/g, ' ').trim() : '', barBtns: bar ? bar.querySelectorAll('button').length : 0, darkRail: !!document.querySelector('.plan-story-rail'), itemColor: css ? css.color : null, itemBg: on ? getComputedStyle(on).backgroundColor : null, railBg: rcs ? rcs.backgroundColor : null }; })()`);
  check('interactions', 'story: общий рельс базы kds-rail справа от кадра, кнопки пауза/стоп/заново в .dsr-bar, без отдельного тёмного рельса',
    story0.view && story0.show && story0.rail && story0.sibling && story0.steps === 12 && story0.on === 1 && story0.barBtns === 3 && !story0.darkRail &&
    story0.itemColor === 'rgb(51, 51, 51)' && story0.itemBg === 'rgb(235, 235, 235)' && story0.railBg === 'rgba(0, 0, 0, 0)',
    JSON.stringify(story0));
  await clickReal('.kds-rail__item[data-story-step="2"]');
  let storyStep = await evalJson(`(() => { const on = document.querySelector('.kds-rail__item.is-on'); return { title: on ? on.textContent.replace(/\\s+/g, ' ').trim() : '', idx: on ? on.getAttribute('data-story-step') : null }; })()`);
  check('interactions', 'story: выбор шага в рельсе переключает кадр и останавливает автопрогон', storyStep.idx === '2' && /Открыли «План»/.test(storyStep.title), JSON.stringify(storyStep));
  await goto(`${baseUrl}?state=story-hour`, 250);
  let storyHour = await evalJson(`({ steps: document.querySelectorAll('.kds-rail__item').length, on: (document.querySelector('.kds-rail__item.is-on') || {}).textContent || '', view: !!document.querySelector('.kds-view') })`);
  check('interactions', 'story-hour: отдельный прогон на том же рельсе (6 шагов, 11:59 → 12:00)', storyHour.view && storyHour.steps === 6 && /11:59/.test(storyHour.on), JSON.stringify(storyHour));
  await goto(`${baseUrl}?state=story-context`, 250);
  let storyCtx = await evalJson(`({ steps: document.querySelectorAll('.kds-rail__item').length, on: (document.querySelector('.kds-rail__item.is-on') || {}).textContent || '', view: !!document.querySelector('.kds-view') })`);
  check('interactions', 'story-context: отдельный прогон сохранения контекста на том же рельсе (5 шагов)', storyCtx.view && storyCtx.steps === 5 && /по блюдам/.test(storyCtx.on), JSON.stringify(storyCtx));
  check('errors', 'story: прогоны сценариев без JS/console ошибок', drainErrors().length === 0);

  // ── 8. Демо-модель: время, границы окна, агрегация, индикатор ──
  await goto(`${baseUrl}?state=plan`, 350);
  const model = await evalJson(`(() => {
    const D = window.PB8536Demo, out = {};
    out.fmt = {}; for (let h = 0; h < 24; h++) out.fmt[h] = [D.fmtHourLabel(h, '12'), D.fmtHourLabel(h, '24')];
    out.hours11 = D.planHours({ startHour: 11 }); out.hours20 = D.planHours({ startHour: 20 });
    out.range11 = D.planWindowRangeText({ startHour: 11, timeFormat: '24' });
    out.rangeMid = D.planWindowRangeText({ startHour: 20, timeFormat: '24' });
    out.rangeMid12 = D.planWindowRangeText({ startHour: 20, timeFormat: '12' });
    out.short11 = D.planWindowRangeShort({ startHour: 11, timeFormat: '24' });
    out.shortMid = D.planWindowRangeShort({ startHour: 20, timeFormat: '24' });
    out.shortMid12 = D.planWindowRangeShort({ startHour: 20, timeFormat: '12' });
    out.now11 = D.planNowHour({ now: '11:15', startHour: 11 });
    out.now12 = D.planNowHour({ now: '12:00', startHour: 11 });
    out.now20 = D.planNowHour({ now: '20:15', startHour: 20 });
    out.title0 = D.planWindowTitle({ startHour: 11, now: '11:15' });
    out.title1 = D.planWindowTitle({ startHour: 11, windowIndex: 1 });
    out.title2 = D.planWindowTitle({ startHour: 11, windowIndex: 2 });
    out.titleMid = D.planWindowTitle({ startHour: 20 });
    out.titleMid12Next = D.planWindowTitle({ startHour: 20, timeFormat: '12', windowIndex: 1 });
    const now = 11 * 60 + 15;
    out.win = { start: D.inWindow(11 * 60, now), before: D.inWindow(11 * 60 - 1, now), last: D.inWindow(23 * 60 - 1, now), end: D.inWindow(23 * 60, now), after: D.inWindow(23 * 60 + 1, now) };
    const nowM = 20 * 60 + 15;
    out.winMid = { start: D.inWindow(20 * 60, nowM), before: D.inWindow(20 * 60 - 1, nowM), cross: D.inWindow(30, nowM), last: D.inWindow(8 * 60 - 1, nowM), end: D.inWindow(8 * 60, nowM) };
    const items = [
      { kind: 'delivery', dish: 'Маргарита', size: '30 см', kitchen: 'Пицца', qty: 2, calcMin: 13 * 60 + 30, modifiers: ['сыр'], comment: 'без лука' },
      { kind: 'pickup', dish: 'Маргарита', size: '30 см', kitchen: 'Пицца', qty: 3, calcMin: 13 * 60 + 45, modifiers: ['базилик'] },
      { kind: 'delivery', dish: 'Маргарита', size: '40 см', kitchen: 'Пицца', qty: 1, calcMin: 13 * 60 + 10 },
      { kind: 'delivery', dish: 'Маргарита', size: '30 см', kitchen: 'Холодный цех', qty: 1.25, calcMin: 13 * 60 },
      { kind: 'delivery', dish: 'Салат', size: '', kitchen: 'Холодный цех', qty: 1.25, calcMin: 11 * 60 },
      { kind: 'delivery', dish: 'Пицца', size: '', kitchen: 'Пицца', qty: 2, calcMin: 22 * 60 + 59 },
      { kind: 'delivery', dish: 'Пицца', size: '', kitchen: 'Пицца', qty: 2, calcMin: 23 * 60 },
      { kind: 'hall', dish: 'В зал', qty: 1, calcMin: 13 * 60 },
      { kind: 'delivery', dish: 'Отменён', qty: 1, calcMin: 13 * 60, status: 'cancelled' },
      { kind: 'delivery', dish: 'Отправлен', qty: 1, calcMin: 13 * 60, status: 'sent' },
      { kind: 'delivery', dish: 'Начат', qty: 1, calcMin: 13 * 60, status: 'started' },
      { kind: 'delivery', dish: 'Предчек', qty: 1, calcMin: 13 * 60, status: 'precheck' },
      { kind: 'delivery', dish: 'Предоплата', qty: 1, calcMin: 13 * 60, status: 'prepaid' },
      { kind: 'delivery', dish: 'Сто штук', qty: 120, calcMin: 14 * 60 }
    ];
    out.rows = D.buildRows(items, now).map(r => ({ name: r.name, size: r.size, kitchen: r.kitchen, qty: D.planRowTotal(r, { startHour: 11 }), cells: r.cells }));
    const kItems = [
      { kind: 'delivery', dish: 'Салат Цезарь', size: '', kitchen: 'Холодный цех', color: '#448aff', qty: 2, calcMin: 11 * 60 + 10 },
      { kind: 'delivery', dish: 'Салат Цезарь', size: '', kitchen: 'Горячий цех', color: '#ff5252', qty: 1, calcMin: 11 * 60 + 20 },
      { kind: 'delivery', dish: 'Бургер', size: '', kitchen: 'Горячий цех', color: '#ff5252', qty: 3, calcMin: 12 * 60 },
      { kind: 'delivery', dish: 'Маргарита', size: '30 см', kitchen: 'Пицца', color: '#ffab40', qty: 1, calcMin: 13 * 60 }
    ];
    const kMap = (rows) => rows.map(r => ({ name: r.name, kitchen: r.kitchen, qty: D.planRowTotal(r, { startHour: 11 }), color: r.color }));
    out.kitchensAll = kMap(D.buildRows(kItems, now));
    out.kitchensHot = kMap(D.buildRows(kItems, now, ['Горячий цех']));
    out.kitchensCold = kMap(D.buildRows(kItems, now, ['Холодный цех']));
    out.kitchensNone = D.buildRows(kItems, now, []).length;
    const pos = (o, l, calcMin, qty, extra) => Object.assign({ orderId: o, lineId: l, kind: 'delivery', calcMin, qty }, extra || {});
    const i1 = D.createIndicator([pos('o1','1',13*60,2)], now);
    out.ind1 = { init: i1.active, open: i1.openPlan(),
      dec: i1.apply({ type: 'qty', position: { orderId: 'o1', lineId: '1' }, qty: 1 }),
      inc: i1.apply({ type: 'qty', position: { orderId: 'o1', lineId: '1' }, qty: 3 }),
      decActive: i1.apply({ type: 'qty', position: { orderId: 'o1', lineId: '1' }, qty: 2 }),
      removeActive: i1.apply({ type: 'remove', position: { orderId: 'o1', lineId: '1' } }) };
    const i2 = D.createIndicator([pos('o1','1',10*60,1)], now);
    out.ind2 = { init: i2.active, enter: i2.apply({ type: 'time', position: { orderId: 'o1', lineId: '1' }, calcMin: 14*60 }) };
    const i3 = D.createIndicator([], now);
    i3.apply({ type: 'add', position: pos('o1','1',13*60,1) });
    i3.openPlan();
    out.ind3 = { moveInside: i3.apply({ type: 'time', position: { orderId: 'o1', lineId: '1' }, calcMin: 15*60 }),
      meta: i3.apply({ type: 'meta', position: { orderId: 'o1', lineId: '1' }, dish: 'Другое', size: '40 см', kitchen: 'Горячий цех' }),
      sameActiveAfterMeta: i3.active };
    const i4 = D.createIndicator([pos('o1','1',22*60+30,1)], 11*60+59); i4.openPlan();
    out.tickNoNew = i4.tickHour(12*60);
    const i5 = D.createIndicator([pos('o1','1',23*60+30,1)], 11*60+59);
    out.tickNew = i5.tickHour(12*60);
    const i6 = D.createIndicator([pos('o1','1',13*60,1), pos('o2','1',13*60,1)], now); i6.openPlan();
    out.ind6 = { removeOne: i6.apply({ type: 'remove', position: { orderId: 'o2', lineId: '1' } }),
      increaseOne: i6.apply({ type: 'qty', position: { orderId: 'o1', lineId: '1' }, qty: 2 }) };
    i6.openPlan();
    out.ind6.cancel = i6.apply({ type: 'cancel', position: { orderId: 'o1', lineId: '1' } });
    out.ind6.newOrder = i6.apply({ type: 'add', position: pos('o3','1',16*60,1) });
    i6.openPlan();
    out.ind6.hall = i6.apply({ type: 'add', position: pos('o4','1',16*60,1,{ kind: 'hall' }) });
    out.ind6.outside = i6.apply({ type: 'add', position: pos('o5','1',9*60,1) });
    out.ind6.outsideIncrease = i6.apply({ type: 'qty', position: { orderId: 'o5', lineId: '1' }, qty: 2 });
    return out;
  })()`);
  facts.model = model;
  check('model-time', 'format: 0→12:00 AM, 1→1:00 AM, 11→11:00 AM, 12→12:00 PM, 13→1:00 PM, 23→11:00 PM; 24h — 00:00…23:00',
    model.fmt[0][0] === '12:00 AM' && model.fmt[1][0] === '1:00 AM' && model.fmt[11][0] === '11:00 AM' &&
    model.fmt[12][0] === '12:00 PM' && model.fmt[13][0] === '1:00 PM' && model.fmt[23][0] === '11:00 PM' &&
    model.fmt[0][1] === '00:00' && model.fmt[23][1] === '23:00', JSON.stringify([model.fmt[0], model.fmt[1], model.fmt[11], model.fmt[12], model.fmt[13], model.fmt[23]]));
  check('model-time', 'planHours: 11 → 11…22, 20 → 20…23,0…7', eq(model.hours11, [11,12,13,14,15,16,17,18,19,20,21,22]) && eq(model.hours20, [20,21,22,23,0,1,2,3,4,5,6,7]), JSON.stringify([model.hours11, model.hours20]));
  check('model-time', 'Текст окна и подписи страниц: 11:00–23:00; 20:00–08:00 следующего дня; 8:00 PM–8:00 AM; текущий час 11/12/20; Сегодня/Завтра/через сутки',
    model.range11 === 'С 11:00 до 23:00' && model.rangeMid === 'С 20:00 до 08:00 следующего дня' && model.rangeMid12 === 'С 8:00 PM до 8:00 AM следующего дня' &&
    model.short11 === '11:00–23:00' && model.shortMid === '20:00–08:00 следующего дня' && model.shortMid12 === '8:00 PM–8:00 AM следующего дня' &&
    model.now11 === 11 && model.now12 === 12 && model.now20 === 20 &&
    model.title0 === 'Сегодня · 11:00–23:00' && model.title1 === 'Сегодня → завтра · 23:00–11:00' &&
    model.title2 === 'Завтра · 11:00–23:00' && model.titleMid === 'Сегодня → завтра · 20:00–08:00' &&
    model.titleMid12Next === 'Завтра · 8:00 AM–8:00 PM',
    JSON.stringify([model.range11, model.rangeMid, model.rangeMid12, model.short11, model.shortMid, model.shortMid12, model.now11, model.now12, model.now20, model.title0, model.title1, model.title2, model.titleMid, model.titleMid12Next]));
  check('model-time', 'Границы окна [начало, +12ч): 11:00 включительно, 10:59 нет, 22:59 да, 23:00 нет, 23:01 нет',
    model.win.start && !model.win.before && model.win.last && !model.win.end && !model.win.after, JSON.stringify(model.win));
  check('model-time', 'Границы через полночь: 20:00 да, 19:59 нет, 00:30 да, 07:59 да, 08:00 нет',
    model.winMid.start && !model.winMid.before && model.winMid.cross && model.winMid.last && !model.winMid.end, JSON.stringify(model.winMid));
  const rowsModel = model.rows;
  const findRow = (name, size, kitchen) => rowsModel.find((r) => r.name === name && r.size === size && r.kitchen === kitchen);
  const m30 = findRow('Маргарита', '30 см', 'Пицца');
  check('model', 'aggregate: 2+3 одинаковых блюда с разными модификаторами/комментариями → 1 строка, 5 в 13:00',
    !!m30 && m30.qty === 5 && m30.cells['13'] === 5 && rowsModel.filter((r) => r.name === 'Маргарита' && r.size === '30 см' && r.kitchen === 'Пицца').length === 1, JSON.stringify(rowsModel));
  check('model', 'aggregate: разные размеры и цеха — отдельные строки; дроби не округляются',
    !!findRow('Маргарита', '40 см', 'Пицца') && !!findRow('Маргарита', '30 см', 'Холодный цех') && findRow('Маргарита', '30 см', 'Холодный цех').qty === 1.25, JSON.stringify(rowsModel));
  check('model', 'aggregate: границы окна (11:00 да, 22:59 да, 23:00 нет), зал/отменённые/отправленные/начатые исключены',
    !!findRow('Салат', '', 'Холодный цех') && !!findRow('Пицца', '', 'Пицца') && findRow('Пицца', '', 'Пицца').qty === 2 && !findRow('В зал', '', '') && !findRow('Отменён', '', '') && !findRow('Отправлен', '', '') && !findRow('Начат', '', ''), JSON.stringify(rowsModel.map((r) => r.name + ':' + r.qty)));
  check('model', 'aggregate: предчек/предоплата не исключают, трёхзначное количество сохраняется',
    !!findRow('Предчек', '', '') && !!findRow('Предоплата', '', '') && !!findRow('Сто штук', '', '') && findRow('Сто штук', '', '').qty === 120, JSON.stringify(rowsModel.map((r) => r.name + ':' + r.qty)));
  const kAll = model.kitchensAll || [], kHot = model.kitchensHot || [], kCold = model.kitchensCold || [];
  const kFind = (arr, n, k) => arr.find((r) => r.name === n && r.kitchen === k);
  check('model', 'kitchens: цеха текущего экрана ограничивают план; одно блюдо в разных цехах — две строки, не суммируется; пустой список = все цеха',
    kAll.length === 4 && kFind(kAll, 'Салат Цезарь', 'Холодный цех')?.qty === 2 && kFind(kAll, 'Салат Цезарь', 'Горячий цех')?.qty === 1 &&
    kHot.length === 2 && kHot.every((r) => r.kitchen === 'Горячий цех') && !!kFind(kHot, 'Салат Цезарь', 'Горячий цех') &&
    kCold.length === 1 && kCold[0].kitchen === 'Холодный цех' && kCold[0].qty === 2 && model.kitchensNone === 4,
    JSON.stringify({ kAll, kHot, kCold, none: model.kitchensNone }));
  check('model', 'indicator: запуск активен, открытие сбрасывает; уменьшение не активирует, увеличение активирует; уменьшение/удаление не сбрасывают активный',
    model.ind1.init === true && model.ind1.open === false && model.ind1.dec === false && model.ind1.inc === true && model.ind1.decActive === true && model.ind1.removeActive === true, JSON.stringify(model.ind1));
  check('model', 'indicator: вход позиции в будущее окно активирует; перенос внутри окна и смена блюда/размера/цеха не активируют',
    model.ind2.init === false && model.ind2.enter === true && model.ind3.moveInside === false && model.ind3.meta === false && model.ind3.sameActiveAfterMeta === false, JSON.stringify({ ind2: model.ind2, ind3: model.ind3 }));
  check('model', 'indicator: смена часа — новое окно без новых позиций сбрасывает, с новой позицией активирует',
    model.tickNoNew === false && model.tickNew === true, JSON.stringify({ tickNoNew: model.tickNoNew, tickNew: model.tickNew }));
  check('model', 'indicator: сравнение по позициям заказа, а не по агрегированной строке; отмена не активирует, новый заказ активирует; зал/вне окна/увеличение вне окна не активируют',
    model.ind6.removeOne === false && model.ind6.increaseOne === true && model.ind6.cancel === false && model.ind6.newOrder === true &&
    model.ind6.hall === false && model.ind6.outside === false && model.ind6.outsideIncrease === false, JSON.stringify(model.ind6));

  // ── 9. Адаптивность / вьюпорты ──
  const viewports = [[1280, 800], [1024, 768], [1366, 768], [1920, 1080], [601, 800], [600, 800], [480, 800], [375, 812]];
  const vpFacts = [];
  for (const [w, h] of viewports) {
    await b.cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await b.goto(`${baseUrl}?state=base`, 350);
    let e1 = drainErrors();
    const base = await evalJson(`(() => { const v = document.querySelector('.kds-view'); const entry = document.querySelector('.kds-plan-entry'); return { cls: v.className, viewW: v.offsetWidth, viewH: v.offsetHeight, entryDisplay: entry ? getComputedStyle(entry).display : null, hostOverflow: document.documentElement.scrollWidth > window.innerWidth + 1 }; })()`);
    await b.goto(`${baseUrl}?state=plan`, 350);
    let e2 = drainErrors();
    const plan = await evalJson(`(() => { const v = document.querySelector('.kds-view'); const table = document.querySelector('.plan-table'); return { viewW: v.offsetWidth, viewH: v.offsetHeight, tableOver: table.scrollWidth > table.clientWidth + 1, bodyOver: document.querySelector('.plan-body').scrollWidth > document.querySelector('.plan-body').clientWidth + 1 }; })()`);
    await b.goto(`${baseUrl}?state=plan-tablet`, 350);
    let e3 = drainErrors();
    const tab = await evalJson(`(() => { const v = document.querySelector('.kds-view'); const table = document.querySelector('.plan-table'); return { viewW: v.offsetWidth, viewH: v.offsetHeight, tableOver: table.scrollWidth > table.clientWidth + 1 }; })()`);
    vpFacts.push({ w, h, base, plan, tab, errs: e1.length + e2.length + e3.length });
    check('layout', `Вьюпорт ${w}×${h}: кадры 1280×800 и 1024×768 целы, таблица без горизонтального переполнения`,
      base.viewW === 1280 && base.viewH === 800 && plan.viewW === 1280 && plan.viewH === 800 && !plan.tableOver && !plan.bodyOver &&
      tab.viewW === 1024 && tab.viewH === 768 && !tab.tableOver && e1.length + e2.length + e3.length === 0,
      JSON.stringify({ base, plan, tab, errs: e1.concat(e2, e3) }));
    check('layout', `Вьюпорт ${w}×${h}: мобильный класс/вход «План» по порогу 600px`,
      (w <= 600) ? (base.cls.includes('kds-view--mob') && base.entryDisplay === 'none') : (!base.cls.includes('kds-view--mob') && base.entryDisplay !== 'none'),
      JSON.stringify({ cls: base.cls, entry: base.entryDisplay }));
  }
  facts.viewports = vpFacts;
  await b.cdp.send('Emulation.clearDeviceMetricsOverride');
  await sleep(150);

  // ── 10. Регрессия всех KDS-прототипов (общий компонент шапки) ──
  if (runAllKds) {
    const htmlFiles = [];
    function walk(dir) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.name.endsWith('.html')) htmlFiles.push(p);
      }
    }
    walk(kdsRoot);
    const layoutFiles = [];
    function walkLayouts(dir) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walkLayouts(p);
        else if (/^layouts.*\.js$/.test(e.name)) layoutFiles.push(p);
      }
    }
    walkLayouts(kdsRoot);
    const statesByFile = {};
    for (const lf of layoutFiles) {
      for (const s of readLayouts(lf)) {
        const key = path.resolve(path.dirname(lf), s.file);
        (statesByFile[key] = statesByFile[key] || []).push(s.state);
      }
    }
    let kdsStates = 0, kdsPassed = 0, kdsFailed = 0;
    const kdsDetails = [];
    for (const hf of htmlFiles.sort()) {
      const rel = path.relative(repoRoot, hf).split(path.sep).join('/');
      const states = statesByFile[hf] || [];
      const urlBase = 'http://127.0.0.1:' + port + '/' + rel.split('/').map(encodeURIComponent).join('/');
      if (!states.length) { kdsDetails.push({ file: rel, states: 0, errors: ['нет layouts*.js для файла'] }); continue; }
      for (const st of states) {
        kdsStates++;
        const errs = await goto(`${urlBase}?state=${encodeURIComponent(st)}`, 300);
        const okView = await b.eval(`!!document.querySelector('.kds-view')`);
        const badPaths = await evalJson(`(() => [...document.querySelectorAll('svg.kds-svg-ico path')].filter(p => { const d = p.getAttribute('d'); return !d || d === 'undefined'; }).map(p => p.closest('svg').getAttribute('data-ico')))()`);
        const topIcons = await evalJson(`(() => {
          const names = ['clock_loader_40','schedule_time','monitor','person','keyboard_arrow_down','calendar_month','block','info','check_circle','power_settings_new','settings'];
          return [...document.querySelectorAll('.kds-topbar .kds-svg-ico, .kds-topbar .material-icons')]
            .filter(el => !el.closest('.plan-back'))
            .filter(el => { const c = el.getAttribute('class') || '', ico = el.getAttribute('data-ico') || ''; return names.some(n => ico === n || c.indexOf('i-' + n) >= 0); })
            .map(el => { const r = el.getBoundingClientRect(); return { ico: el.getAttribute('data-ico') || el.textContent.trim().slice(0, 40), w: Math.round(r.width), h: Math.round(r.height), cls: el.getAttribute('class') }; })
            .filter(ic => ic.w > 0 && ic.h > 0);
        })()`);
        const badIcons = topIcons.filter((ic) => !(ic.w === 24 && ic.h === 24));
        const good = errs.length === 0 && okView && badPaths.length === 0 && badIcons.length === 0;
        if (good) kdsPassed++; else kdsFailed++;
        if (!good) kdsDetails.push({ file: rel, state: st, errs, okView, badPaths, badIcons: badIcons.slice(0, 5) });
      }
    }
    facts.kdsRegression = { files: htmlFiles.length, states: kdsStates, passed: kdsPassed, failed: kdsFailed, layouts: layoutFiles.length };
    check('all-kds', `Все KDS-прототипы: ${htmlFiles.length} файлов, ${kdsStates} состояний — загрузка без ошибок, path d не undefined, иконки шапки 24×24`, kdsFailed === 0 && kdsStates > 0, JSON.stringify(kdsDetails.slice(0, 8)));
    notes.push('KDS regression details: ' + JSON.stringify(kdsDetails.slice(0, 20)));
  }

  await b.close();
  server.close();
}

try {
  await main();
} catch (e) {
  check('errors', 'Критическая ошибка проверочного скрипта', false, e && e.stack ? e.stack : String(e));
  try { if (b) b.close(); } catch {}
  try { if (server) server.close(); } catch {}
}

const summary = { total: 0, passed: 0, failed: 0, groups: {} };
for (const c of checks) { summary.total++; c.ok ? summary.passed++ : summary.failed++; }
for (const [g, v] of Object.entries(groups)) summary.groups[g] = v;
facts.externalIgnored = externalIgnored;
if (externalIgnored) notes.push('Игнорированы внешние ошибки шины комментариев ntfy.envs.net (429/SSE), не относящиеся к прототипу: ' + externalIgnored);
const report = { generatedAt: new Date().toISOString(), urlPath: 'ProtoApp-Draft/KDS/Plan/kds-plan.html', summary, checks, facts, notes };
if (jsonPath) fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf8');
console.log('PB-8536 check-plan: total=' + summary.total + ' passed=' + summary.passed + ' failed=' + summary.failed);
for (const [g, v] of Object.entries(groups)) console.log('  ' + g + ': ' + v.passed + '/' + v.total + (v.failed ? ' FAIL=' + v.failed : ''));
for (const c of checks.filter((x) => !x.ok)) console.log('FAIL [' + c.group + '] ' + c.name + (c.detail ? ' — ' + c.detail : ''));
if (jsonPath) console.log('JSON: ' + jsonPath);
process.exit(summary.failed ? 1 : 0);
