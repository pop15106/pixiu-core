'use strict';

// pixiu-skill-library 的完整性與安全回歸測試。執行：node skills/pixiu-skill-library/scripts/skill-library.test.js

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const SKILL_DIR = path.join(__dirname, '..');
const ROOT = path.resolve(SKILL_DIR, '..', '..');
const index = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'references', 'skill-index.json'), 'utf8'));
const { search } = require('./find-skill');
const { resolveCapabilities } = require(path.join(ROOT, 'scripts', 'router', 'resolve-capabilities.js'));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'vault', 'capabilities', 'capability-manifest.json'), 'utf8'));

test('索引是最新的', () => {
  const r = spawnSync(process.execPath, [path.join(__dirname, 'build-index.js'), '--check'], { encoding: 'utf8' });
  assert.strictEqual(r.status, 0, r.stderr);
});

test('索引內每個路徑都存在，且沒有重複名稱', () => {
  const seen = new Set();
  for (const it of index.items) {
    assert.ok(fs.existsSync(path.join(ROOT, it.path)), `不存在：${it.path}`);
    const key = `${it.type}:${it.name}`;
    assert.ok(!seen.has(key), `重複：${key}`);
    seen.add(key);
  }
});

test('skills/ 底下每個技能都有收進索引', () => {
  const names = new Set(index.items.filter(it => it.type === 'skill').map(it => it.name));
  for (const d of fs.readdirSync(path.join(ROOT, 'skills'), { withFileTypes: true })) {
    if (d.isDirectory() && fs.existsSync(path.join(ROOT, 'skills', d.name, 'SKILL.md'))) {
      assert.ok(names.has(d.name), `漏收：${d.name}`);
    }
  }
});

test('目錄技能的 .md 不會觸發 Codex 發布的技能依賴追蹤', () => {
  const re = /(?:^|[^a-zA-Z0-9_.-])skills\/([a-zA-Z0-9_-]+)\/(?:SKILL\.md|references\/)/g;
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
  for (const file of walk(SKILL_DIR).filter(f => f.endsWith('.md'))) {
    const hits = [...fs.readFileSync(file, 'utf8').matchAll(re)].map(m => m[1]).filter(n => n !== 'pixiu-skill-library');
    assert.deepStrictEqual(hits, [], `${path.relative(ROOT, file)} 引用了 ${hits.join(', ')}`);
  }
});

test('高風險項目一定標成 R2', () => {
  const mustR2 = ['agent-payment-x402', 'ito-compute', 'social-publisher', 'email-ops', 'messages-ops',
    'customer-billing-ops', 'crosspost', 'x-api', 'fal-ai-media', 'autonomous-agent-harness'];
  for (const name of mustR2) {
    const it = index.items.find(x => x.type === 'skill' && x.name === name);
    assert.ok(it, `索引缺少 ${name}`);
    assert.strictEqual(it.risk, 'R2', `${name} 應為 R2`);
  }
  for (const name of ['pr', 'auto-update', 'security-scan']) {
    const it = index.items.find(x => x.type === 'command' && x.name === name);
    assert.strictEqual(it && it.risk, 'R2', `/${name} 應為 R2`);
  }
});

test('目錄技能本身維持自動呼叫，且不含安裝步驟', () => {
  const self = index.items.find(x => x.name === 'pixiu-skill-library');
  assert.ok(self && self.autoInvoke === true && self.risk === 'R0' && self.installs === false);
});

test('查詢能找到代表性技能', () => {
  const cases = [
    ['JPA N+1 查詢優化', 'jpa-patterns'],
    ['報關 稅則分類', 'customs-trade-compliance'],
    ['設計家用網路 VLAN', 'homelab-vlan-segmentation'],
    ['寫行銷活動文案', 'marketing-campaign'],
    ['研究論文文獻回顧', 'scientific-thinking-literature-review']
  ];
  for (const [q, expected] of cases) {
    const names = search(q, { top: 3 }).map(r => r.name);
    assert.ok(names.includes(expected), `${q} → ${names.join(', ')}`);
  }
});

test('Router 會把技能目錄類需求導到 skill-library', () => {
  for (const q of ['有沒有技能可以做 SEO', '幫我剪一支影片', '找技能']) {
    assert.ok(resolveCapabilities(q, manifest).capabilities.includes('skill-library'), q);
  }
});

test('一般對話需求不會因為 skill-library 而多載入能力（沿用 lazy-loading 約定）', () => {
  for (const q of ['把這句翻譯成英文', '你好', '1+1 等於多少', '幫我改一下這段文字的語氣', '這段 SQL 能不能做到分頁', '解釋一下這個概念']) {
    assert.ok(!resolveCapabilities(q, manifest).capabilities.includes('skill-library'), q);
  }
});

test('skill-library 不會擠掉任何既有能力（以全部既有關鍵字回歸）', () => {
  const withoutLibrary = { ...manifest, capabilities: manifest.capabilities.filter(c => c.id !== 'skill-library') };
  const corpus = new Set();
  for (const c of withoutLibrary.capabilities) {
    for (const k of [...(c.keywords || []), ...(c.aliases || [])]) {
      corpus.add(k);
      corpus.add(`幫我處理${k}，順便剪影片`);
    }
  }
  let checked = 0;
  for (const q of corpus) {
    const before = resolveCapabilities(q, withoutLibrary).capabilities;
    const after = resolveCapabilities(q, manifest).capabilities;
    for (const id of before) assert.ok(after.includes(id), `「${q}」原本有 ${id}，加入 skill-library 後不見了`);
    checked++;
  }
  assert.ok(checked > 100);
});

test('agents/ 與 agents-library/ 的 registered 標記正確，常駐 agent 不超過 20 個', () => {
  const agents = index.items.filter(x => x.type === 'agent');
  for (const a of agents) assert.strictEqual(a.registered, a.path.startsWith('agents/'), a.path);
  const registered = agents.filter(a => a.registered).length;
  assert.ok(registered > 0 && registered <= 20, `常駐 agent ${registered} 個`);
});

test('母體自有指令引用到的 agent 都還在 agents/', () => {
  const registered = new Set(index.items.filter(x => x.type === 'agent' && x.registered).map(x => x.name));
  const libraryAgents = index.items.filter(x => x.type === 'agent' && !x.registered).map(x => x.name);
  for (const c of index.items.filter(x => x.type === 'command' && x.source === 'pixiu')) {
    const text = fs.readFileSync(path.join(ROOT, c.path), 'utf8');
    for (const a of libraryAgents) {
      assert.ok(!new RegExp(`\\b${a}\\b`).test(text) || registered.has(a), `/${c.name} 引用書庫 agent ${a}`);
    }
  }
});
