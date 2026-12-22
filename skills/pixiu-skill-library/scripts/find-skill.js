#!/usr/bin/env node
'use strict';

// 依需求文字查詢技能索引。只讀 references/skill-index.json，不連網、不執行任何技能。
// 用法：node skills/pixiu-skill-library/scripts/find-skill.js "<需求>" [--top 5] [--type skill|agent|command] [--json]

const fs = require('fs');
const path = require('path');

const INDEX = path.join(__dirname, '..', 'references', 'skill-index.json');
// Node 會解析 junction／symlink 的實際位置，所以這裡得到的是母體根目錄。
const ROOT = path.resolve(__dirname, '..', '..', '..');
const STOP = new Set(['的', '我', '要', '想', '幫', '請', '一下', '一個', '這個', '怎麼', '可以', '如何', 'the', 'a', 'an', 'to', 'for', 'and', 'of', 'in', 'with', 'my', 'me', 'how']);

function tokenize(text) {
  const norm = String(text || '').normalize('NFKC').toLowerCase();
  const tokens = new Set();
  for (const w of norm.match(/[a-z0-9][a-z0-9+#.-]*/g) || []) if (w.length > 1 && !STOP.has(w)) tokens.add(w.replace(/[.-]+$/, ''));
  for (const run of norm.match(/[\u3400-\u9fff]+/g) || []) {
    if (run.length <= 2 && !STOP.has(run)) tokens.add(run);
    for (let i = 0; i + 2 <= run.length; i++) {
      const bi = run.slice(i, i + 2);
      if (!STOP.has(bi)) tokens.add(bi);
    }
  }
  return [...tokens];
}

function score(item, tokens) {
  const name = item.name.toLowerCase();
  const fields = [
    [name.replace(/-/g, ' '), 5],
    [String(item.zh || '').toLowerCase(), 3],
    [String(item.category || '').toLowerCase(), 2],
    [String(item.desc || '').toLowerCase(), 1]
  ];
  let total = 0;
  const hits = [];
  for (const t of tokens) {
    let best = 0;
    for (const [text, weight] of fields) if (text.includes(t)) best = Math.max(best, weight);
    if (best) { total += best; hits.push(t); }
  }
  // 常駐與母體自有略加權，專門領域不扣分（目標是什麼都能做）。
  if (total && (item.tier === 'daily' || item.tier === 'pixiu')) total += 0.5;
  return { total, hits };
}

function search(query, { top = 5, type } = {}) {
  const index = JSON.parse(fs.readFileSync(INDEX, 'utf8'));
  const tokens = tokenize(query);
  return index.items
    .filter(it => !type || it.type === type)
    .map(it => ({ it, ...score(it, tokens) }))
    .filter(r => r.total > 0)
    .sort((a, b) => b.total - a.total || a.it.name.localeCompare(b.it.name))
    .slice(0, top)
    .map(r => ({
      type: r.it.type, name: r.it.name, path: r.it.path, absPath: path.join(ROOT, r.it.path), category: r.it.category, tier: r.it.tier,
      risk: r.it.risk, requires: r.it.requires, installs: r.it.installs,
      summary: r.it.zh || r.it.desc, score: r.total, matched: r.hits
    }));
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const opt = { top: 5 };
  const words = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--top') opt.top = Math.max(1, Math.min(20, parseInt(args[++i], 10) || 5));
    else if (args[i] === '--type') opt.type = args[++i];
    else if (args[i] === '--json') opt.json = true;
    else words.push(args[i]);
  }
  const results = search(words.join(' '), opt);
  if (opt.json) { process.stdout.write(JSON.stringify(results, null, 2) + '\n'); return; }
  if (!results.length) { console.log('沒有符合的技能。可以換個說法，或直接用一般能力處理。'); return; }
  for (const r of results) {
    const req = r.requires.length ? ` 需要：${r.requires.join('、')}` : '';
    console.log(`[${r.risk}] ${r.type}:${r.name}（${r.category}／${r.tier}）${req}${r.installs ? ' 會安裝外部套件' : ''}\n    ${r.summary}\n    ${r.absPath}`);
  }
}

module.exports = { tokenize, search };
