#!/usr/bin/env node
'use strict';

// 產生 pixiu-skill-library 的技能索引（只讀 repo 內檔案，不連網、不執行任何技能）。
// 用法：node skills/pixiu-skill-library/scripts/build-index.js [--check]
//   --check：只比對現有索引是否為最新，不寫檔；不一致時 exit 1。

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const REF = path.join(__dirname, '..', 'references');
const OUT = path.join(REF, 'skill-index.json');
const SELF = 'pixiu-skill-library';

const MODULE_ZH = {
  'framework-language': '框架與語言',
  database: '資料庫',
  'skill-unified-memory': '統一記憶',
  'workflow-quality': '工作流程與品質',
  'optimization-workflows': '效能最佳化',
  security: '資安',
  'research-apis': '研究與 API',
  'business-content': '商業與寫作',
  'operator-workflows': '營運者工作流程',
  'prediction-market-skills': '預測市場',
  'operator-desk-patterns': '營運台模式',
  'ito-compute': 'GPU 算力（Itô）',
  'nasiko-control-plane': 'Nasiko 控制面',
  'social-distribution': '社群發佈',
  'media-generation': '媒體與影片',
  orchestration: '多工作樹協作',
  'swift-apple': 'Swift／Apple',
  'agentic-patterns': 'Agent 工程模式',
  'devops-infra': '部署與基礎設施',
  'machine-learning': '機器學習',
  'supply-chain-domain': '供應鏈與貿易',
  'document-processing': '文件處理'
};

// 外部帳號／服務偵測：依技能全文關鍵字推測，屬「可能需要」，使用前仍要讀原文確認。
const REQUIRES = [
  ['fal.ai 帳號', /fal\.ai|FAL_KEY/i],
  ['Exa API', /EXA_API_KEY|mcp__exa|exa mcp|exa\.ai/i],
  ['Firecrawl', /firecrawl/i],
  ['Context7 MCP', /context7/i],
  ['Jira 帳號', /JIRA_API_TOKEN|mcp-atlassian|JIRA_URL/],
  ['Itô 帳號', /ITO_API_KEY|\bitô\b/i],
  ['Stripe 帳號', /stripe/i],
  ['X（Twitter）API', /X_API_KEY|api\.x\.com|twitter api/i],
  ['Notion', /NOTION_TOKEN/],
  ['ElevenLabs', /ELEVENLABS_API_KEY/],
  ['Mailtrap', /MAILTRAP_API_TOKEN|mailtrap/i],
  ['SocialClaw', /SC_API_KEY|socialclaw/i],
  ['VideoDB', /videodb/i],
  ['CodeScene', /codescene/i],
  ['Linear', /linear (?:mcp|api)|mcp__linear/i],
  ['Google Workspace', /google (?:drive|docs|sheets|workspace)/i],
  ['GitHub CLI（gh）', /\bgh (?:pr|issue|api|release|run|repo)\b/],
  ['Gemini API', /GEMINI_API_KEY/],
  ['DashScope API', /DASHSCOPE_API_KEY/],
  ['SearXNG', /SEARXNG_URL|searxng/i],
  ['Apollo／名單服務', /APOLLO_API_KEY/],
  ['USPTO／PatentsView API', /USPTO_API_KEY|PATENTSVIEW_API_KEY/],
  ['NCBI API', /NCBI_API_KEY/],
  ['AgentShield（npx）', /agentshield/i],
  ['Nasiko CLI', /nasiko/i],
  ['Blender', /\bblender\b/i],
  ['Playwright／瀏覽器自動化', /playwright|puppeteer|claude-in-chrome/i],
  ['tmux', /\btmux\b/],
  ['Docker', /\bdocker (?:run|compose|build)\b/i]
];

const INSTALLS = /\bnpx\s+\S|pip3? install|npm (?:install|i) |brew install|cargo install|go install|install\.sh|curl [^\n]*\|\s*(?:ba)?sh/i;

// R2：對外發送、花錢或交易、部署、刪除、讀取私人訊息、長時間自主運作。
const R2 = new Set([
  'agent-payment-x402', 'ito-compute', 'ito-inference', 'ito-training', 'customer-billing-ops',
  'social-publisher', 'crosspost', 'x-api', 'email-ops', 'messages-ops', 'connections-optimizer',
  'lead-intelligence', 'investor-outreach', 'mailtrap-email-integration', 'github-ops', 'project-flow-ops',
  'jira-integration', 'google-workspace-ops', 'esign-field-placement', 'opensource-pipeline',
  'autonomous-agent-harness', 'claude-devfleet', 'team-agent-orchestration', 'continuous-agent-loop',
  'autonomous-loops', 'enterprise-agent-ops', 'data-scraper-agent', 'netmiko-ssh-automation', 'uncloud',
  'unified-notifications-ops', 'dmux-workflows', 'fal-ai-media', 'videodb',
  // 指令
  'pr', 'prp-pr', 'prp-commit', 'epic-publish', 'epic-claim', 'epic-review', 'jira', 'auto-update',
  'devfleet', 'orchestrate', 'multi-execute', 'multi-workflow', 'loop-start', 'santa-loop', 'gan-build', 'gan-design',
  'orch-add-feature', 'orch-build-mvp', 'orch-change-feature', 'orch-fix-defect', 'orch-refine-code', 'security-scan'
]);
// R1：會執行腳本、安裝、改設定或檔案（不含已列為 R2）。
const R1 = new Set([
  'configure-ecc', 'plankton-code-quality', 'terminal-opener', 'nasiko-control-plane', 'unified-memory',
  'gan-style-harness', 'skill-cron', 'hookify-rules', 'continuous-learning-v2', 'continuous-learning',
  'ck', 'config-gc', 'generating-python-installer', 'ito-baskets', 'finance-billing-ops', 'terminal-ops',
  'homelab-network-setup', 'homelab-pihole-dns', 'homelab-vlan-segmentation', 'homelab-wireguard-vpn',
  'kubernetes-patterns', 'flox-environments', 'repo-scan', 'blender-motion-state-inspection',
  'hookify', 'hookify-configure', 'setup-pm', 'pm2', 'prune', 'promote', 'instinct-import', 'skill-create',
  'learn', 'learn-eval', 'evolve', 'refactor-clean', 'build-fix', 'update-docs', 'update-codemaps', 'checkpoint'
]);

function readFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const out = {};
  let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (kv) { key = kv[1]; out[key] = kv[2].replace(/^["']|["']$/g, ''); continue; }
    if (key === 'description' && /^\s+\S/.test(line)) out.description += ' ' + line.trim();
  }
  return out;
}

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}

function loadModules() {
  const manifest = readJson(path.join(ROOT, 'manifests', 'install-modules.json'), { modules: [] });
  const map = {};
  for (const mod of manifest.modules || []) for (const p of mod.paths || []) map[p.replace(/\/$/, '')] = mod.id;
  return map;
}

function loadTiers() {
  // 分類來源：docs/validation/20261217-ecc-v2.2.3-inventory.csv（agent-sort 結果）
  const csv = path.join(ROOT, 'docs', 'validation', '20261217-ecc-v2.2.3-inventory.csv');
  const tiers = {};
  if (!fs.existsSync(csv)) return tiers;
  for (const line of fs.readFileSync(csv, 'utf8').split('\n').slice(1)) {
    const cols = line.split(',');
    if (cols.length < 4) continue;
    const bucket = cols[3];
    tiers[cols[1]] = bucket === 'DAILY' ? 'daily' : bucket === 'KEEP-母體自有' ? 'pixiu'
      : bucket === 'LIBRARY' ? 'library' : bucket.startsWith('OFF') ? 'specialty' : 'library';
  }
  return tiers;
}

function upstreamSet() {
  // 上游 v2.2.3 的技能／agent／指令名單（由合併時的 git tag 產生並固定在 references）。
  return readJson(path.join(REF, 'upstream-names.json'), null);
}

function entry(type, rel, modules, tiers, zh, upstream) {
  const abs = path.join(ROOT, rel);
  const text = fs.readFileSync(abs, 'utf8');
  const fm = readFrontmatter(text);
  const name = type === 'skill' ? path.basename(path.dirname(rel)) : path.basename(rel, '.md');
  const key = type === 'skill' ? `skills/${name}` : rel;
  const isUpstream = upstream ? upstream[type].includes(name) : true;
  const source = isUpstream ? 'ecc' : 'pixiu';
  const mod = modules[key] || '';
  const tier = tiers[rel] || tiers[rel.replace(/^agents-library\//, 'agents/')] || (source === 'pixiu' ? 'pixiu' : 'library');
  const requires = REQUIRES.filter(([, re]) => re.test(text)).map(([label]) => label);
  const installs = INSTALLS.test(text);
  let risk = R2.has(name) ? 'R2' : (R1.has(name) || installs) ? 'R1' : 'R0';
  if (name === SELF) risk = 'R0';
  const en = (fm.description || '').replace(/\s+/g, ' ').trim();
  return {
    type, name, path: rel, source,
    category: type === 'skill' ? (MODULE_ZH[mod] || (source === 'pixiu' ? '母體自有' : '未歸類')) : (type === 'agent' ? 'Agent' : '斜線指令'),
    tier,
    autoInvoke: !/^true$/i.test(fm['disable-model-invocation'] || ''),
    zh: zh[type][name] || '',
    desc: en.length > 240 ? en.slice(0, 237) + '...' : en,
    requires, installs, risk
  };
}

function build() {
  const modules = loadModules();
  const tiers = loadTiers();
  const zh = readJson(path.join(REF, 'zh-descriptions.json'), { skill: {}, agent: {}, command: {} });
  const upstream = upstreamSet();
  const items = [];
  for (const d of fs.readdirSync(path.join(ROOT, 'skills'), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const rel = `skills/${d.name}/SKILL.md`;
    if (d.isDirectory() && fs.existsSync(path.join(ROOT, rel))) items.push(entry('skill', rel, modules, tiers, zh, upstream));
  }
  // 1.8 時期移出 skills/ 的上游技能，現在放在 .agent/skills/（Antigravity 工作區），一併收錄。
  const listed = new Set(items.map(it => it.name));
  const archivedDir = path.join(ROOT, '.agent', 'skills');
  if (upstream && fs.existsSync(archivedDir)) {
    for (const name of fs.readdirSync(archivedDir).sort()) {
      const rel = `.agent/skills/${name}/SKILL.md`;
      if (!listed.has(name) && upstream.skill.includes(name) && fs.existsSync(path.join(ROOT, rel))) {
        const it = entry('skill', rel, modules, tiers, zh, upstream);
        it.name = name;
        it.tier = 'library';
        it.archived = true;
        items.push(it);
      }
    }
  }
  // agents/ 是 Claude Code 會註冊的常駐 agent；agents-library/ 是不載入的書庫 agent。
  for (const [type, dir] of [['agent', 'agents'], ['agent', 'agents-library'], ['command', 'commands']]) {
    if (!fs.existsSync(path.join(ROOT, dir))) continue;
    for (const f of fs.readdirSync(path.join(ROOT, dir)).sort()) {
      if (!f.endsWith('.md')) continue;
      const it = entry(type, `${dir}/${f}`, modules, tiers, zh, upstream);
      if (dir === 'agents-library') { it.registered = false; if (it.tier === 'daily') it.tier = 'library'; }
      else if (type === 'agent') it.registered = true;
      items.push(it);
    }
  }
  // rules-library/：從 rules/ 移出、改為按需讀取的規則（rules/ 底下沒有 paths 的規則每次啟動都會載入）。
  const rulesLib = path.join(ROOT, 'rules-library');
  if (fs.existsSync(rulesLib)) {
    const walk = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
      .flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
    for (const abs of walk(rulesLib).filter(f => f.endsWith('.md'))) {
      const rel = path.relative(ROOT, abs).split(path.sep).join('/');
      const text = fs.readFileSync(abs, 'utf8');
      const title = (text.match(/^#\s+(.+)$/m) || [, path.basename(rel, '.md')])[1].trim();
      items.push({ type: 'rule', name: rel.replace(/^rules-library\//, '').replace(/\.md$/, ''), path: rel, source: 'ecc',
        category: '規則', tier: 'library', autoInvoke: false, zh: '', desc: title, requires: [], installs: false, risk: 'R0' });
    }
  }
  const counts = {};
  for (const it of items) counts[`${it.type}:${it.risk}`] = (counts[`${it.type}:${it.risk}`] || 0) + 1;
  return { schemaVersion: 1, note: '由 scripts/build-index.js 產生，請勿手改；requires 為關鍵字推測。', counts, items };
}

const result = JSON.stringify(build(), null, 1) + '\n';
if (process.argv.includes('--check')) {
  const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (current !== result) { console.error('skill-index.json 不是最新，請重新執行 build-index.js'); process.exit(1); }
  console.log('skill-index.json 為最新');
} else {
  fs.writeFileSync(OUT, result);
  console.log('已寫入', path.relative(ROOT, OUT));
}
