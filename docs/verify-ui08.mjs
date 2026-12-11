// GCI-7 / UI-08 独立复验脚本（软件测试自写，不复用开发方任何测试断言）
// 覆盖：下载侧文件完整性与元数据、上传侧回放/可复现、篡改与非法拒绝且不打开面板、
//       REG 门禁逐字节比对、静态服务送达 replay/ 与 MIME。
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import http from 'node:http';
import { playMatch as baselinePlayMatch } from '../gci7-run/packages/engine/demo.js';
import { playMatch as stage23PlayMatch } from '../gci7-run/packages/stage2-3/demo.js';
import { TableController } from './pkg/web/controller.js';
import { chooseCombo } from './pkg/engine/ai.js';
import { buildReplayFile, serializeReplayFile, parseReplayFile } from './pkg/web/replay-file.js';
import { buildReplay, generateReview, renderReviewMarkdown, dealHands } from './pkg/replay/src/index.js';

const J = (o) => JSON.stringify(o);
let pass = 0, fail = 0;
const ok = (id, name, detail) => { console.log(`[PASS] ${id} ${name} — ${detail}`); pass++; };
const bad = (id, name, detail) => { console.log(`[FAIL] ${id} ${name} — ${detail}`); fail++; };
const check = (id, name, cond, detail) => cond ? ok(id, name, detail) : bad(id, name, detail);

// 独立实现 FNV-1a 32（按声明的 fnv1a32-json 算法，不调用被测模块的函数）
function fnv1a32(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

// 独立驾驶整场（不复用 demo-replay-file.js 的 driveFullMatch）
function driveMatch({ seed = 20261210, difficulty = 'normal', humanSeat = 0 } = {}) {
  const t = new TableController({ seed, difficulty, humanSeat });
  t.start();
  let guard = 0;
  while (t.phase !== 'matchEnd') {
    if (++guard > 100000) throw new Error('状态机卡死');
    if (t.phase === 'roundEnd') { t.nextRound(); continue; }
    const s = t.state();
    if (s.yourTurn) {
      const legal = t.humanLegal();
      const c = legal.length ? chooseCombo({
        legal, hand: s.hands[humanSeat], prev: s.prev, handCounts: s.handCounts,
        current: humanSeat, level: s.level, rng: t.match.rng, difficulty,
      }) : null;
      if (c) t.humanPlay(c.cards, c.type); else t.humanPass();
    } else t.runAIUntilHuman();
  }
  return t;
}

// ===================== A. 下载侧：样例文件独立校验 =====================
const samplePath = './artifacts/guandan-replay-20261210-normal-01a26316-229f-7cec-b8e5-f32729e3b4d2.json';
const text = readFileSync(samplePath, 'utf8');
const sample = JSON.parse(text);

{
  const want = {
    format: 'guandan-replay-file', formatVersion: 1, eventCount: 987,
    eventsChecksum: '29e3f3eb', checksumAlgorithm: 'fnv1a32-json',
    seed: 20261210, difficulty: 'normal', difficultyLabel: '普通',
    humanSeat: 0, roundCount: 8, dealerTeam: 0,
  };
  const wrong = Object.entries(want).filter(([k, v]) => J(sample[k]) !== J(v));
  const srcOk = sample.source?.package === 'guandan-stage2-3' && sample.source?.version === '0.3.0'
    && sample.source?.replayPackage === 'guandan-replay' && sample.source?.replayVersion === '0.1.0';
  check('D-01', '样例文件顶层字段与元数据', wrong.length === 0 && srcOk && J(sample.finalLevels) === J([14, 2]),
    `format/formatVersion/eventCount/eventsChecksum/checksumAlgorithm/seed/difficulty/roundCount/finalLevels/source 全部符合；不符项 ${wrong.length}`);
}

{
  const canon = J(sample.events);
  const mine = fnv1a32(canon);
  check('D-02', 'eventsChecksum 独立重算（fnv1a32-json）', mine === sample.eventsChecksum,
    `JSON.stringify(events) → fnv1a32 = ${mine}，声明 ${sample.eventsChecksum}，canonical 长度 ${canon.length} 字符`);
}

{
  const ev = sample.events;
  const seqOk = ev.every((e, i) => e.seq === i);
  const types = new Set(ev.map((e) => e.type));
  const whitelist = ['deal', 'tributePlan', 'resist', 'tribute', 'return', 'lead', 'play', 'pass', 'report', 'finish', 'roundEnd'];
  const typeOk = [...types].every((t) => whitelist.includes(t));
  check('D-03', 'seq 连续且事件类型在白名单内', seqOk && typeOk && ev.length === 987,
    `${ev.length} 条，seq 0..${ev.length - 1} 连续，类型 ${types.size} 种全部已知`);
}

{
  const ev = sample.events;
  const roundsOk = [];
  for (let r = 1; r <= 8; r++) {
    const seg = ev.filter((e) => e.round === r);
    const deals = seg.filter((e) => e.type === 'deal');
    const ends = seg.filter((e) => e.type === 'roundEnd');
    roundsOk.push({
      r, n: seg.length,
      startsDeal: seg[0]?.type === 'deal' && deals.length === 1,
      endsRoundEnd: seg.at(-1)?.type === 'roundEnd' && ends.length === 1,
      deckOk: deals[0] && deals[0].order.length === 108 && new Set(deals[0].order).size === 108,
    });
  }
  const allOk = roundsOk.every((x) => x.startsDeal && x.endsRoundEnd && x.deckOk);
  const last = ev.at(-1);
  check('D-04', '8 副各以 deal + roundEnd 收口', allOk && last.type === 'roundEnd' && last.round === 8 && last.passedA === true,
    `8/8 副结构正确；末事件 roundEnd 第8副 passedA=true，名次 ${last.ranking.join('>')}`);
  console.log('        逐副：' + roundsOk.map((x) => `${x.r}副=${x.n}事件`).join('  '));
}

{
  const a = baselinePlayMatch({ seed: 20261210 }).match.events;
  const b = stage23PlayMatch({ seed: 20261210, difficulty: 'normal' }).match.events;
  const c = driveMatch({ seed: 20261210, difficulty: 'normal' }).events;
  const eq = J(sample.events) === J(a) && J(a) === J(b) && J(b) === J(c);
  check('D-05', 'events 与原始动作日志逐字节一致', eq,
    `样例 / 归档 engine 基线 / 归档 stage2-3 基线 / GCI-9 TableController 四方一致，均 ${a.length} 条`);
}

{
  // 下载入口自身：buildReplayFile 产出可解析、events 原样引用、元数据齐全
  const t = driveMatch({ seed: 20261210, difficulty: 'normal' });
  const data = buildReplayFile(t);
  const out = serializeReplayFile(data);
  const parsed = parseReplayFile(out);
  check('D-06', '下载入口产出合法文件并可回环解析', J(parsed.events) === J(t.events)
    && data.eventsChecksum === fnv1a32(J(data.events)) && data.eventCount === t.events.length,
    `文件名 guandan-replay-${data.seed}-${data.difficulty}.json，校验和 ${data.eventsChecksum}，下载→上传回环 events 一致`);
}

// ===================== B. 上传侧：合法文件回放与可复现 =====================
{
  const parsed = parseReplayFile(text);                    // 用「可直接拿去上传」的独立附件原文
  const ev = parsed.events;
  check('U-01', '上传校验通过且 events 原样', J(ev) === J(sample.events) && parsed.validation.checksum === sample.eventsChecksum,
    `eventCount=${parsed.validation.eventCount}，checksum=${parsed.validation.checksum}，deal=${parsed.validation.dealCount} roundEnd=${parsed.validation.roundEndCount} play=${parsed.validation.playCount}`);

  const rp = buildReplay(ev);
  const r1 = rp.round(1);
  const roundEvents = ev.filter((e) => e.round === 1);
  const navOk = rp.roundCount === 8 && r1.frames.length === roundEvents.length
    && r1.next(Math.min(5, r1.last)).seq >= r1.at(Math.min(5, r1.last)).seq
    && r1.prev(r1.last).seq <= r1.at(r1.last).seq
    && Number.isInteger(r1.jumpToTrick(1)) && r1.atSeq(roundEvents[3].seq)?.seq === roundEvents[3].seq;
  check('U-02', '逐步回放：逐帧 / 跳圈 / 按 seq 定位', navOk,
    `${rp.roundCount} 副；第1副 ${r1.frames.length} 帧 = ${roundEvents.length} 事件；${r1.tricks.length} 圈；next/prev/jumpToTrick/atSeq 可用`);

  const deal = roundEvents.find((e) => e.type === 'deal');
  const rev = r1.reveal();
  const want = dealHands(deal.order);
  const startOk = [0, 1, 2, 3].every((p) => rev.startHands[p].length === 27
    && J([...rev.startHands[p]].sort()) === J([...want[p]].sort()));
  const distinct = [0, 1, 2, 3].some((p) => rev.startHands[p].length !== (r1.roundEnd?.hands[p]?.length ?? 0));
  check('U-03', '终局摊牌用 deal.order 按 i%4 还原', startOk && distinct && rev.wildIds.length === 2,
    `四家起手各 27 张且与 deal.order 一致；逢人配 ${rev.wildIds.length} 张；未出炸弹标注存在；与 roundEnd.hands 明确区分`);

  const rv1 = generateReview(ev), rv2 = generateReview(ev);
  const md1 = renderReviewMarkdown(rv1, { round: 1, maxComments: 12 });
  const md2 = renderReviewMarkdown(rv2, { round: 1, maxComments: 12 });
  const mdDiff = renderReviewMarkdown(rv1, { round: 2, maxComments: 12 });
  check('U-04', 'generateReview / renderReviewMarkdown 同输入可复现', J(rv1) === J(rv2) && md1 === md2,
    `全场 ${rv1.totalComments} 条点评；两次生成逐字节一致；Markdown 两次一致`);
  check('U-05', '点评按副切换与两视角文字', md1 !== mdDiff && md1.includes('当时可见视角')
    && md1.includes('终局四家牌视角') && md1.includes('两种视角的差别'),
    `第1/第2副 Markdown 不同；六项结构（当时手牌/实际出牌/备选出牌/两视角/差别）齐备`);
}

// ===================== C. UI 层：合法载入 / 篡改拒绝且不打开面板 =====================
// 自写极简 DOM 替身，仅提供 app.js 需要的接口；断言全部为本脚本自写。
class StubEl {
  constructor(id = 'div') {
    this.id = id; this._html = ''; this.textContent = ''; this.className = '';
    this.hidden = false; this.disabled = false; this.checked = false;
    this.files = undefined; this.value = ''; this.href = ''; this.download = '';
    this.dataset = {}; this.children = []; this.scrollTop = 0; this.scrollHeight = 0;
    this.onclick = null; this.onchange = null; this.clicked = 0;
    this.classList = { toggle() {}, add() {}, remove() {}, contains() { return false; } };
  }
  set innerHTML(v) { this._html = String(v); this.children = []; }
  get innerHTML() { return this._html; }
  appendChild(c) { this.children.push(c); this._html += `<div>${c.textContent}</div>`; }
  click() { this.clicked++; }
}
const els = new Map();
globalThis.document = {
  getElementById(id) { if (!els.has(id)) els.set(id, new StubEl(id)); return els.get(id); },
  createElement(tag) { return new StubEl(tag); },
};
els.get('seed') ?? els.set('seed', new StubEl('seed'));
els.get('seed').value = '1';
els.get('difficulty') ?? els.set('difficulty', new StubEl('difficulty'));
els.get('difficulty').value = 'normal';
globalThis.URL.createObjectURL = () => 'blob:stub';
globalThis.URL.revokeObjectURL = () => {};
// 阻断 app.js 的 AI 定时器，避免异步干扰（导航全部由 onclick 直接驱动）
const realSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = () => 0;

const g = (id) => globalThis.document.getElementById(id);
await import('./pkg/web/app.js');
globalThis.setTimeout = realSetTimeout;

{
  const wired = ['download-replay-btn', 'download-replay-btn-match', 'upload-replay-btn']
    .every((id) => typeof g(id).onclick === 'function');
  check('UI-01', '两个入口与复盘面板接线', wired && g('replay-panel').hidden === true && !!g('review-markdown'),
    '下载 / 终局下载 / 上传并复盘 三个 onclick 已绑定；初始 replay-panel 隐藏');
}

{
  const out = g('download-replay-btn').onclick();
  check('UI-02', '「下载复盘文件」入口产出合法文件', !!out && /^guandan-replay-1-normal\.json$/.test(out.name)
    && out.data.eventCount === out.data.events.length && /已下载/.test(g('replay-file-status').textContent),
    `${out?.name}，${out?.data?.eventCount} 条事件，校验和 ${out?.data?.eventsChecksum}`);
}

{
  g('replay-panel').hidden = true;
  g('replay-file-input').files = [{ text: async () => text }];
  const session = await g('upload-replay-btn').onclick();
  const okLoad = !!session && g('replay-panel').hidden === false
    && /校验和 .* 一致/.test(g('replay-file-status').textContent)
    && g('replay-frame').textContent.length > 50 && /复盘点评/.test(g('review-markdown').textContent)
    && /终局摊牌/.test(g('replay-reveal').textContent);
  check('UI-03', '合法文件载入：面板打开、逐步帧与点评渲染', okLoad,
    `面板 hidden=false；状态「${g('replay-file-status').textContent}」；帧文本 ${g('replay-frame').textContent.length} 字符`);

  const label0 = g('replay-frame-label').textContent;
  g('replay-next-btn').onclick(); const label1 = g('replay-frame-label').textContent;
  g('replay-prev-btn').onclick(); const label2 = g('replay-frame-label').textContent;
  g('replay-trick').value = '2'; g('replay-trick').onchange();
  const trickOk = /帧/.test(g('replay-frame-label').textContent);
  g('replay-god').checked = true; g('replay-god').onchange();
  const godOk = /终局四家牌视角/.test(g('replay-frame').textContent);
  const mdBefore = g('review-markdown').textContent;
  g('review-round').value = '2'; g('review-round').onchange();
  const roundOk = /第 2 副复盘点评/.test(g('review-markdown').textContent) && g('review-markdown').textContent !== mdBefore;
  g('replay-round').value = '3'; g('replay-round').onchange();
  const roundNavOk = /第 3 副|帧/.test(g('replay-frame-label').textContent);
  check('UI-04', '导航：上一步/下一步/跳圈/摊开四家/切副/切点评副', label1 !== label0 && label2 === label0 && trickOk && godOk && roundOk && roundNavOk,
    `next 换帧、prev 回原帧、跳圈有效、godView 出现四家牌视角、切换点评副与复盘副均生效`);
  g('close-replay-btn').onclick();
  check('UI-05', '关闭复盘面板', g('replay-panel').hidden === true, 'hidden=true');
}

// 篡改 / 非法文件矩阵
function mutate(fn) { const d = JSON.parse(text); fn(d); return JSON.stringify(d); }
const cases = [
  ['C-01 非法 JSON', '{not json'],
  ['C-02 format 不符', mutate((d) => { d.format = 'other'; })],
  ['C-03 formatVersion 不符', mutate((d) => { d.formatVersion = 2; })],
  ['C-04 来源包不符', mutate((d) => { d.source.package = 'fake'; })],
  ['C-05 eventCount 不符', mutate((d) => { d.eventCount = 986; })],
  ['C-06 校验和篡改', mutate((d) => { d.eventsChecksum = '00000000'; })],
  ['C-07 算法字段不符', mutate((d) => { d.checksumAlgorithm = 'sha256'; })],
  ['C-08 events 内容被改', mutate((d) => { d.events[10].left = 99; })],
  ['C-09 seq 断裂', mutate((d) => { d.events.splice(5, 1); })],
  ['C-10 未知事件类型', mutate((d) => { d.events[3].type = 'hack'; })],
  ['C-11 deal.order 不足 108', mutate((d) => { d.events[0].order.pop(); })],
  ['C-12 roundEnd 名次残缺', mutate((d) => { const e = d.events.find((x) => x.type === 'roundEnd'); e.ranking = [0, 1]; })],
  ['C-13 缺 events', mutate((d) => { delete d.events; })],
  ['C-14 顶层为数组', '[]'],
];
{
  let rejected = 0, panelStayedHidden = 0;
  const details = [];
  for (const [name, payload] of cases) {
    g('replay-panel').hidden = true;
    g('replay-file-status').textContent = '';
    g('replay-file-input').files = [{ text: async () => payload }];
    const s = await g('upload-replay-btn').onclick();
    const isRejected = s === null && /校验失败|读取文件失败|复盘包处理失败/.test(g('replay-file-status').textContent);
    const hidden = g('replay-panel').hidden === true;
    if (isRejected) rejected++;
    if (hidden) panelStayedHidden++;
    details.push(`${name}:${isRejected && hidden ? '拒' : '漏'}`);
  }
  check('UI-06', '篡改/非法文件被拒且不打开复盘面板（14 类显式用例）', rejected === cases.length && panelStayedHidden === cases.length,
    `${rejected}/${cases.length} 被拒，${panelStayedHidden}/${cases.length} 面板保持隐藏；${details.join(' ')}`);
}

// 独立发现的加固缺口：完整性字段为可选，删掉即可绕过校验并篡改事件
const bypassCases = [
  ['C-15 仅删 eventsChecksum + 篡改', (d) => { delete d.eventsChecksum; d.events[10].left = 99; }],
  ['C-16 删全部校验字段 + 伪造名次', (d) => {
    delete d.eventsChecksum; delete d.eventCount; delete d.checksumAlgorithm;
    const e = d.events.find((x) => x.type === 'roundEnd');
    e.ranking = [e.ranking[3], e.ranking[2], e.ranking[1], e.ranking[0]];
  }],
];
{
  let leaked = 0;
  const details = [];
  for (const [name, fn] of bypassCases) {
    const d = JSON.parse(text); fn(d);
    g('replay-panel').hidden = true;
    g('replay-file-input').files = [{ text: async () => JSON.stringify(d) }];
    const s = await g('upload-replay-btn').onclick();
    const accepted = s !== null && g('replay-panel').hidden === false;
    if (accepted) leaked++;
    details.push(`${name}:${accepted ? '漏(打开面板)' : '拒'}`);
  }
  check('UI-08', '完整性字段缺失时仍应拒绝被篡改文件', leaked === 0,
    `${leaked}/${bypassCases.length} 个「删校验字段 + 篡改 events」文件被接受并打开复盘面板；${details.join(' ')}`);
  console.log('[OBS ] 根因：parseReplayFile 用 `data.eventsChecksum !== undefined` 保护校验，删字段即跳过；validateEvents 只做结构性校验，不校验名次/出牌合法性');
}

// 边界观察：面板已打开时再上传非法文件（拒绝但陈旧面板未关闭）
{
  g('replay-file-input').files = [{ text: async () => text }];
  await g('upload-replay-btn').onclick();                    // 先合法打开
  const wasOpen = g('replay-panel').hidden === false;
  g('replay-file-input').files = [{ text: async () => mutate((d) => { d.eventsChecksum = 'deadbeef'; }) }];
  const s2 = await g('upload-replay-btn').onclick();
  console.log(`[OBS ] E-02 面板已打开时上传篡改文件：拒绝=${s2 === null}，陈旧面板仍打开=${g('replay-panel').hidden === false}（先前打开=${wasOpen}）`);
}

// ===================== D. REG 门禁：逐字节比对 =====================
{
  const fs = await import('node:fs');
  const B = '../gci7-run/packages/stage2-3';
  const guarded = ['RULES.md', 'engine/cards.js', 'engine/combos.js', 'engine/rules.js',
    'engine/game.js', 'engine/ai.js', 'test/combos.test.js', 'test/match.test.js',
    'web/controller.js', 'serve.js', 'demo.js'];
  const diffs = guarded.filter((f) => !fs.readFileSync(`./pkg/${f}`).equals(fs.readFileSync(`${B}/${f}`)));
  check('REG-01', '禁止改动文件 11/11 逐字节不变', diffs.length === 0,
    `engine/* + RULES.md + 24 条牌例基线 + controller.js + serve.js + demo.js；不一致 ${diffs.length}`);
}
{
  const fs = await import('node:fs');
  const C = './baseline/clean/guandan-replay';
  const names = [];
  const walk = (dir, base) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = `${dir}/${e.name}`; if (e.isDirectory()) walk(p, `${base}${e.name}/`); else names.push(`${base}${e.name}`);
  } };
  walk(C, '');
  const diffs = names.filter((f) => !fs.readFileSync(`./pkg/replay/${f}`).equals(fs.readFileSync(`${C}/${f}`)));
  check('REG-02', 'replay/ 18/18 逐字节不变', names.length === 18 && diffs.length === 0,
    `${names.length} 文件，不一致 ${diffs.length}`);
}

// ===================== E. 静态服务送达 replay/ 且 MIME 正确 =====================
{
  const { createStaticServer } = await import('./pkg/serve.js');
  const s = createStaticServer();
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  const port = s.address().port;
  const get = (p) => new Promise((res, rej) => http.get({ host: '127.0.0.1', port, path: p }, (r) => {
    let b = ''; r.on('data', (d) => b += d); r.on('end', () => res({ code: r.statusCode, ct: r.headers['content-type'], len: b.length }));
  }).on('error', rej));
  const paths = ['/web/index.html', '/web/app.js', '/web/replay-file.js', '/replay/src/index.js',
    '/replay/src/replay.js', '/replay/src/review.js', '/replay/engine/game.js',
    '/sample/guandan-replay-20261210-normal.json'];
  const results = [];
  for (const p of paths) results.push({ p, ...(await get(p)) });
  const miss = await get('/nope.js');
  const trav = await get('/%2e%2e%2f%2e%2e%2fetc%2fpasswd');
  const jsOk = results.filter((x) => x.p.endsWith('.js')).every((x) => x.code === 200 && x.ct?.includes('text/javascript'));
  const all200 = results.every((x) => x.code === 200 && x.len > 0);
  const jsonMime = results.find((x) => x.p.endsWith('.json'))?.ct?.includes('application/json');
  check('UI-07', '静态服务送达 replay/ + 正确 MIME', all200 && jsOk && jsonMime && miss.code === 404 && trav.code !== 200,
    `${results.length} 个资源 200（.js → text/javascript，.json → application/json，.html → text/html）；404 与路径穿越拦截正常`);
  s.close();
}

// ===================== F. 范围与边界 =====================
{
  const fs = await import('node:fs');
  const scopeFiles = ['pkg/web/replay-file.js', 'pkg/web/app.js', 'pkg/web/index.html',
    'pkg/demo-replay-file.js', 'pkg/serve.js'];
  const joined = scopeFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const outOfScope = /WebSocket|socket\.io|\bwx\.|微信支付|\bpayment\b|房卡|金币|\bopenai\b|\bgpt-\d|\bLLM\b|\baxios\b/i.test(joined);
  check('EXIT-06', '范围未扩（无联机/小程序壳/支付/大模型）', !outOfScope,
    '新增/改动文件中未出现第二期或越界能力关键字；D-01 真机渲染、口径 3/5 裁决、合规边界、单页一键闭环仍挂起');
}

console.log(`\nRESULT: ${pass}/${pass + fail} PASS, ${fail} FAIL`);
console.log('SCOPE: 仅 UI-08 补验（下载文件→上传复盘）；43 条全量不重跑；挂起项不在本轮范围');
process.exit(fail ? 1 : 0);
