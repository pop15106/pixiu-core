#!/usr/bin/env node
'use strict';

// Claude Code 會在每次 session 啟動時載入 ~/.claude/rules（junction 到本 repo rules/）中
// 所有沒有 `paths:` frontmatter 的 .md。這裡守住常駐規則的大小，避免再次膨脹。

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const test = require('node:test');

const core = path.resolve(__dirname, '..', '..');
const rulesRoot = path.join(core, 'rules');
const ALWAYS_ON_BUDGET_BYTES = 6144;

function listMarkdown(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listMarkdown(full);
    return entry.name.endsWith('.md') ? [full] : [];
  });
}

function hasPathsFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return Boolean(match && /^paths:/m.test(match[1]));
}

function alwaysOnRules() {
  return listMarkdown(rulesRoot)
    .map(file => ({ file, content: fs.readFileSync(file, 'utf8') }))
    .filter(item => !hasPathsFrontmatter(item.content));
}

test('常駐規則（無 paths:）總大小在預算內', () => {
  const rules = alwaysOnRules();
  const bytes = rules.reduce((sum, item) => sum + Buffer.byteLength(item.content, 'utf8'), 0);
  assert.ok(
    bytes <= ALWAYS_ON_BUDGET_BYTES,
    `常駐規則 ${bytes} bytes 超過 ${ALWAYS_ON_BUDGET_BYTES}：${rules.map(r => path.relative(core, r.file)).join(', ')}`
  );
});

test('大型或按需規則必須設定 paths:', () => {
  const onDemand = [
    'rules/README.md',
    'rules/common/prompt-engineering.md',
    'rules/common/hooks.md',
    'rules/common/performance.md',
    'rules/common/patterns.md'
  ];
  for (const relativePath of onDemand) {
    const content = fs.readFileSync(path.join(core, relativePath), 'utf8');
    assert.ok(hasPathsFrontmatter(content), `${relativePath} 缺少 paths:，會變成常駐`);
  }
});

test('語言規則都是 path-scoped', () => {
  for (const file of listMarkdown(rulesRoot)) {
    const relativePath = path.relative(rulesRoot, file).split(path.sep).join('/');
    if (relativePath.startsWith('common/') || relativePath === 'README.md') continue;
    assert.ok(hasPathsFrontmatter(fs.readFileSync(file, 'utf8')), `${relativePath} 缺少 paths:`);
  }
});
