// sync.mjs — собирает снимок комментариев comments/data.json из событий шины ntfy.
// Запускается GitHub Action по расписанию (comments-sync.yml) и вручную:
//   node comments/sync.mjs
// События шины: { v:1, op:"put", c:{…комментарий…} } и { v:1, op:"del", id, ts }.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'comments/config.json'), 'utf8'));
const bus = String(cfg.bus || '').replace(/\/+$/, '');
if (!bus) { console.error('no bus in comments/config.json'); process.exit(1); }

const dataPath = path.join(root, 'comments/data.json');
let data = { v: 1, updatedAt: null, lastEventTime: 0, comments: [], deleted: {} };
try { data = JSON.parse(fs.readFileSync(dataPath, 'utf8')); } catch (e) {}
const comments = {};
(data.comments || []).forEach((c) => { if (c && c.id) comments[c.id] = c; });
const deleted = data.deleted && typeof data.deleted === 'object' ? data.deleted : {};
let lastEventTime = Number(data.lastEventTime) || 0;

const since = lastEventTime ? String(lastEventTime) : '12h';
const res = await fetch(`${bus}/json?poll=1&since=${encodeURIComponent(since)}`, { headers: { accept: 'application/x-ndjson' } });
if (!res.ok) { console.error('bus http', res.status); process.exit(1); }
const text = await res.text();

let changed = false;
let maxTime = lastEventTime;
for (const line of text.split('\n')) {
  const s = line.trim();
  if (!s) continue;
  let msg;
  try { msg = JSON.parse(s); } catch (e) { continue; }
  if (!msg || msg.event !== 'message' || !msg.message) continue;
  if (Number(msg.time) > maxTime) maxTime = Number(msg.time);
  let ev;
  try { ev = JSON.parse(msg.message); } catch (e) { continue; }
  if (!ev || ev.v !== 1) continue;
  if (ev.op === 'put' && ev.c && ev.c.id) {
    const c = ev.c;
    const ts = String(c.updatedAt || c.createdAt || '');
    if (deleted[c.id] && String(deleted[c.id]) >= ts) continue;
    const cur = comments[c.id];
    if (cur && String(cur.updatedAt || cur.createdAt || '') > ts) continue;
    comments[c.id] = c;
    changed = true;
  } else if (ev.op === 'del' && ev.id) {
    const ts = ev.ts || new Date(Number(msg.time) * 1000).toISOString();
    if (!deleted[ev.id] || String(ts) > String(deleted[ev.id])) deleted[ev.id] = ts;
    if (comments[ev.id]) { delete comments[ev.id]; changed = true; }
    changed = true;
  }
}
if (maxTime > lastEventTime) { lastEventTime = maxTime; changed = true; }
// подчищаем томбстоуны старше 60 дней, чтобы файл не пух
const cut = new Date(Date.now() - 60 * 864e5).toISOString();
for (const id of Object.keys(deleted)) if (String(deleted[id]) < cut) { delete deleted[id]; changed = true; }

if (!changed) { console.log('no changes'); process.exit(0); }
const out = {
  v: 1,
  updatedAt: new Date().toISOString(),
  lastEventTime,
  comments: Object.values(comments).sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || ''))),
  deleted
};
fs.writeFileSync(dataPath, JSON.stringify(out, null, 1) + '\n');
console.log('updated:', out.comments.length, 'comments, deleted:', Object.keys(deleted).length, 'lastEventTime:', lastEventTime);
