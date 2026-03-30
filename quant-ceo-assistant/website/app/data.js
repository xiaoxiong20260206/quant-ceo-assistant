/**
 * data.js — 统一数据加载层
 * 从 data/*.json 加载所有数据，挂在 window.CEOData
 */

window.CEOData = {
  brief: null,
  competitors: null,
  ai_radar: null,
  vc_radar: null,
  research: null,
  products: null,
  intent: null,
};

async function loadJSON(name) {
  try {
    const res = await fetch(`data/${name}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    console.error(`Failed to load ${name}.json:`, e);
    return null;
  }
}

async function initData() {
  const [brief, competitors, ai_radar, vc_radar, research, products, intent] = await Promise.all([
    loadJSON('brief'),
    loadJSON('competitors'),
    loadJSON('ai_radar'),
    loadJSON('vc_radar'),
    loadJSON('research'),
    loadJSON('products'),
    loadJSON('intent'),
  ]);
  window.CEOData = { brief, competitors, ai_radar, vc_radar, research, products, intent };
  return window.CEOData;
}

// Helpers
function wlTag(wl) {
  const labels = { L1:'量化', L2:'创投', L3:'AI研究', L4:'人才', L5:'品牌', L6:'合规' };
  if (!wl) return '';
  const parts = String(wl).split(/[×,\s]+/).filter(Boolean);
  return parts.map(w => `<span class="wl-tag" data-wl="${w.trim()}">${w.trim()}</span>`).join('');
}

function prioTag(level) {
  if (!level) return '';
  const l = level.toUpperCase().replace(/\s+/g, '');
  const cls = l === 'P0' ? 'prio-p0' : l === 'P1' ? 'prio-p1' : l === 'P2' ? 'prio-p2' : 'prio-p3';
  return `<span class="prio ${cls}">${l}</span>`;
}

function statusChip(type, label) {
  const map = { self:'status-self', open:'status-open', closed:'status-closed', watch:'status-watch', high:'status-red' };
  const cls = map[type] || 'status-open';
  return `<span class="status-chip ${cls}">${label}</span>`;
}

function confBadge(level) {
  const m = {高:'conf-high',中:'conf-medium',low:'conf-low','high':'conf-high','medium':'conf-medium'};
  const cls = m[level] || 'conf-medium';
  return `<span class="conf-badge ${cls}">${level}</span>`;
}

function formatDate(d) {
  if (!d) return '';
  return String(d).replace(/^(\d{4})-(\d{2})-(\d{2}).*/, '$1/$2/$3');
}

function escapeHtml(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function deadlineColor(color) {
  if (!color) return 'var(--fg3)';
  const map = { red: 'var(--red)', orange: 'var(--orange)', yellow: 'var(--yellow)', green: 'var(--accent)' };
  return map[color] || 'var(--fg3)';
}

function falsifiedTag(item) {
  if (item.falsified) return `<span class="falsified-tag falsified-yes" title="${escapeHtml(item.falsified_reason)}">已证伪</span>`;
  if (item.falsifiable_deadline) {
    const dead = new Date(item.falsifiable_deadline);
    if (!isNaN(dead) && dead < new Date()) {
      return `<span class="falsified-tag falsified-exp">超期待验</span>`;
    }
  }
  return `<span class="falsified-tag falsified-no">可证伪条件有效</span>`;
}

// Workline filter state
window.activeWL = 'all';

function applyWLFilter(wl) {
  window.activeWL = wl;
  // Update chip styles
  document.querySelectorAll('.wl-chip').forEach(c => {
    c.classList.remove('sel', 'dim');
    if (wl === 'all') return;
    if (c.dataset.wl === wl) c.classList.add('sel');
    else c.classList.add('dim');
  });
  document.querySelectorAll('.wl-chip-all').forEach(c => {
    c.classList.toggle('sel', wl === 'all');
  });
  // Filter items in current view
  document.querySelectorAll('[data-wl]').forEach(el => {
    if (el.classList.contains('wl-tag') || el.classList.contains('wl-chip') || el.classList.contains('wl-chip-all')) return;
    if (wl === 'all') { el.classList.remove('wl-hidden'); return; }
    const elWL = el.dataset.wl || '';
    el.classList.toggle('wl-hidden', !elWL.includes(wl));
  });
}

window.CEOHelpers = { wlTag, prioTag, statusChip, confBadge, formatDate, escapeHtml, deadlineColor, falsifiedTag };
window.applyWLFilter = applyWLFilter;
