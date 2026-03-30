/**
 * views/radar.js — AI动态 + VC雷达视图
 * 重写：修复 JSON 字段名映射，提升王琛视角的决策密度
 */

// ─────────────────────────────────────────────
// AI RADAR VIEW  (data.developments, data.weekly_pulse)
// ─────────────────────────────────────────────
function renderAIRadar() {
  const el = document.getElementById('view-ai-radar');
  const data = window.CEOData.ai_radar;
  const { wlTag, confBadge, escapeHtml, formatDate } = window.CEOHelpers;

  if (!data) {
    el.innerHTML = `<div class="empty-state"><p class="empty-state-msg">数据加载失败</p></div>`;
    return;
  }

  const pulse    = data.weekly_pulse   || {};
  const items    = data.developments   || [];
  const meta     = data.meta           || {};
  const cats     = (meta.category_framework || {}).categories || [];

  // urgency_level 颜色 & 标签
  const urgencyStyle = [
    { label: '立即关注', cls: 'urg-0', color: 'var(--red)',    bg: 'var(--red-bg)',    border: 'var(--red-border)' },
    { label: '本月评估', cls: 'urg-1', color: 'var(--orange)', bg: 'var(--orange-bg)', border: 'rgba(245,158,11,0.3)' },
    { label: '持续关注', cls: 'urg-2', color: 'var(--yellow)', bg: 'var(--yellow-bg)', border: 'rgba(234,179,8,0.3)' },
    { label: '纳入观察', cls: 'urg-3', color: 'var(--fg4)',    bg: 'var(--bg3)',       border: 'var(--border2)' },
  ];

  function urgTag(level) {
    const s = urgencyStyle[level] || urgencyStyle[3];
    return `<span style="font-size:10px;font-weight:800;font-family:var(--font-mono);padding:2px 7px;border-radius:3px;background:${s.bg};color:${s.color};border:1px solid ${s.border};letter-spacing:0.3px">${escapeHtml(s.label)}</span>`;
  }

  function catLabel(key) {
    const found = cats.find(c => c.key === key);
    return found ? escapeHtml(found.label) : escapeHtml(key || '');
  }

  // ── weekly pulse ──
  const threatColor = pulse.threat_level === '高' ? 'var(--red)' : pulse.threat_level === '中' ? 'var(--orange)' : 'var(--accent)';
  let html = `
    <div class="page-header">
      <span class="page-title">AI动态</span>
      <span class="page-sub">${escapeHtml(pulse.week || '')} · 决策层分类</span>
      <span class="page-meta" style="margin-left:auto">更新 ${escapeHtml(meta.last_updated || '')}</span>
    </div>

    <!-- Weekly Pulse -->
    <div style="background:linear-gradient(135deg,rgba(239,68,68,0.08),rgba(239,68,68,0.03));border:1px solid rgba(239,68,68,0.25);border-radius:10px;padding:16px 20px;margin-bottom:20px;position:relative;overflow:hidden">
      <div style="position:absolute;top:0;left:0;width:3px;height:100%;background:${threatColor}"></div>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
        <span style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:${threatColor}">本周脉冲</span>
        <span style="font-size:9px;font-family:var(--font-mono);padding:1px 6px;border-radius:3px;background:${threatColor}20;color:${threatColor};border:1px solid ${threatColor}40">威胁级别：${escapeHtml(pulse.threat_level || '')}</span>
        <div style="flex:1;height:1px;background:rgba(239,68,68,0.2)"></div>
      </div>
      <div style="font-size:14px;font-weight:700;color:var(--fg);line-height:1.5;margin-bottom:8px">${escapeHtml(pulse.headline || '')}</div>
      <div style="font-size:12px;color:var(--fg3);line-height:1.6">${escapeHtml(pulse.iquest_impact || '')}</div>
    </div>
  `;

  // ── 分组 by urgency_level ──
  const byLevel = { 0: [], 1: [], 2: [], 3: [] };
  items.forEach(item => {
    const l = item.urgency_level ?? 3;
    if (!byLevel[l]) byLevel[l] = [];
    byLevel[l].push(item);
  });

  const levelMeta = [
    { key: 0, title: '立即关注', sub: '需2周内决策' },
    { key: 1, title: '本月内评估', sub: '4周决策窗口' },
    { key: 2, title: '持续关注', sub: '季度级追踪' },
    { key: 3, title: '纳入观察', sub: '背景信号' },
  ];

  levelMeta.forEach(lm => {
    const group = byLevel[lm.key];
    if (!group || !group.length) return;
    const s = urgencyStyle[lm.key];

    html += `
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;${lm.key > 0 ? 'margin-top:28px;' : ''}">
        <span style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:${s.color}">${lm.title}</span>
        <span style="font-size:10px;color:var(--fg4)">${lm.sub}</span>
        <span style="font-size:10px;color:var(--fg4)">&nbsp;·&nbsp;${group.length}项</span>
        <div style="flex:1;height:1px;background:${s.bg};margin-left:4px"></div>
      </div>
      <div style="display:grid;gap:12px">
    `;

    group.forEach(item => {
      const rel    = item.iquest_relevance || {};
      const fork   = item.decision_fork;
      const detId  = `ai-det-${item.id}`;
      const catKey = item.category || '';
      const srcCls = item.source_tier === '官方' ? 'src-official' : item.source_tier === '权威媒体' ? 'src-media' : item.source_tier === '内部确认' ? 'src-internal' : 'src-infer';

      // 已读状态检查
      const readKey = `ai_read_${item.id}`;
      const isRead = localStorage.getItem(readKey) === '1';
      const isNew = item.is_new && !isRead;
      const pe = item.pattern_essence || null;
      const tp = item.trend_projection || null;

      html += `
        <div class="exp-card" style="background:var(--card);border:1px solid ${isNew ? 'rgba(99,102,241,0.4)' : 'var(--border)'};border-radius:8px;padding:16px 16px 0;position:relative" onclick="toggleAIDet('${item.id}')" id="ai-card-${item.id}">

          ${isNew ? `<div style="position:absolute;top:-1px;right:12px;background:var(--purple);color:#fff;font-size:9px;font-weight:800;letter-spacing:0.8px;padding:2px 7px;border-radius:0 0 4px 4px;text-transform:uppercase">NEW · ${escapeHtml(item.added_date || '')}</div>` : ''}

          <!-- Header row -->
          <div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:10px">
            <div style="flex:1">
              <div style="font-size:13px;font-weight:600;color:var(--fg);line-height:1.4;margin-bottom:4px">${escapeHtml(item.title || '')}</div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                ${urgTag(lm.key)}
                <span style="font-size:10px;padding:1px 5px;border-radius:3px;background:var(--bg3);color:var(--fg4);border:1px solid var(--border2)">${catLabel(catKey)}</span>
                <span class="src-${srcCls.replace('src-','')} text-xs" style="font-size:9px;padding:1px 5px;border-radius:3px">${escapeHtml(item.source_tier || '')}</span>
                <span style="font-size:10px;color:var(--fg4);font-family:var(--font-mono)">${formatDate(item.date)}</span>
                ${item.verified ? '<span style="font-size:9px;color:var(--accent);font-family:var(--font-mono)">✓已核实</span>' : '<span style="font-size:9px;color:var(--orange);font-family:var(--font-mono)">待核实</span>'}
                ${isRead ? '<span style="font-size:9px;color:var(--fg4);font-family:var(--font-mono)">· 已读</span>' : ''}
              </div>
            </div>
            <div class="exp-chevron">
              <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" width="10" height="10"><path d="M3 2l4 3-4 3"/></svg>
            </div>
          </div>

          <!-- Summary -->
          <div style="font-size:12px;color:var(--fg2);line-height:1.65;margin-bottom:10px">${escapeHtml(item.summary || '')}</div>

          <!-- iQuestLab 影响 - 快速三行 -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px">
            ${rel.threat ? `<div style="background:rgba(239,68,68,0.06);border-radius:5px;padding:8px 10px;border:1px solid rgba(239,68,68,0.15)">
              <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--red);margin-bottom:3px">威胁</div>
              <div style="font-size:11px;color:var(--fg2);line-height:1.5">${escapeHtml(rel.threat)}</div>
            </div>` : ''}
            ${rel.opportunity ? `<div style="background:rgba(34,197,94,0.05);border-radius:5px;padding:8px 10px;border:1px solid rgba(34,197,94,0.15)">
              <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--accent);margin-bottom:3px">机会</div>
              <div style="font-size:11px;color:var(--fg2);line-height:1.5">${escapeHtml(rel.opportunity)}</div>
            </div>` : ''}
          </div>

          ${rel.decision_needed ? `<div style="background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.25);border-radius:5px;padding:8px 12px;margin-bottom:10px">
            <span style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.5px;color:var(--orange)">需要决策 → </span>
            <span style="font-size:12px;color:var(--fg)">${escapeHtml(rel.decision_needed)}</span>
          </div>` : ''}

          <!-- Expandable detail (exp-body for animation) -->
          <div class="exp-body" id="${detId}" style="padding-top:2px">
            <div style="padding-top:10px;border-top:1px solid var(--border)">
              ${fork ? renderAIFork(fork) : ''}
              ${item.competitor_angle ? `
              <div style="margin-top:10px;padding:10px 12px;background:var(--bg3);border-radius:5px;border-left:2px solid var(--purple)">
                <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--purple);font-weight:700;margin-bottom:4px">竞对视角</div>
                <div style="font-size:11px;color:var(--fg2);line-height:1.6">${escapeHtml(item.competitor_angle)}</div>
              </div>` : ''}

              ${pe ? `
              <div style="margin-top:10px;padding:12px 14px;background:linear-gradient(135deg,rgba(99,102,241,0.06),rgba(99,102,241,0.02));border-radius:6px;border:1px solid rgba(99,102,241,0.2)">
                <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.8px;color:var(--purple);font-weight:800;margin-bottom:8px">规律本质</div>
                <div style="font-size:12px;font-weight:700;color:var(--fg);margin-bottom:6px;line-height:1.4">${escapeHtml(pe.pattern || '')}</div>
                <div style="font-size:11px;color:var(--fg2);line-height:1.65;margin-bottom:8px">${escapeHtml(pe.mechanism || '')}</div>
                ${pe.analogy ? `<div style="font-size:11px;color:var(--fg3);line-height:1.6;padding:7px 10px;background:rgba(99,102,241,0.04);border-radius:4px;border-left:2px solid rgba(99,102,241,0.3);font-style:italic">💡 ${escapeHtml(pe.analogy)}</div>` : ''}
                ${pe.for_jiukun ? `<div style="margin-top:8px;font-size:11px;color:var(--accent);line-height:1.6;padding:7px 10px;background:rgba(34,197,94,0.05);border-radius:4px;border-left:2px solid rgba(34,197,94,0.3)">对九坤 → ${escapeHtml(pe.for_jiukun)}</div>` : ''}
              </div>` : ''}

              ${tp ? `
              <div style="margin-top:10px;padding:12px 14px;background:rgba(245,158,11,0.04);border-radius:6px;border:1px solid rgba(245,158,11,0.2)">
                <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.8px;color:var(--orange);font-weight:800;margin-bottom:8px">趋势推演</div>
                <div style="display:grid;gap:5px">
                  ${tp['3_months'] ? `<div style="display:flex;gap:8px;align-items:flex-start"><span style="font-size:9px;font-family:var(--font-mono);color:var(--orange);font-weight:700;white-space:nowrap;margin-top:2px">3M →</span><span style="font-size:11px;color:var(--fg2);line-height:1.55">${escapeHtml(tp['3_months'])}</span></div>` : ''}
                  ${tp['6_months'] ? `<div style="display:flex;gap:8px;align-items:flex-start"><span style="font-size:9px;font-family:var(--font-mono);color:var(--yellow);font-weight:700;white-space:nowrap;margin-top:2px">6M →</span><span style="font-size:11px;color:var(--fg2);line-height:1.55">${escapeHtml(tp['6_months'])}</span></div>` : ''}
                  ${tp['12_months'] ? `<div style="display:flex;gap:8px;align-items:flex-start"><span style="font-size:9px;font-family:var(--font-mono);color:var(--fg4);font-weight:700;white-space:nowrap;margin-top:2px">12M →</span><span style="font-size:11px;color:var(--fg3);line-height:1.55">${escapeHtml(tp['12_months'])}</span></div>` : ''}
                </div>
              </div>` : ''}

              ${item.falsifiable ? `<div style="font-size:10px;color:var(--fg4);font-family:var(--font-mono);margin-top:8px;padding-top:8px;border-top:1px solid var(--border)">可证伪：${escapeHtml(item.falsifiable)}</div>` : ''}

              <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border);display:flex;gap:8px;justify-content:flex-end">
                <button onclick="event.stopPropagation();markAIRead('${item.id}')" style="font-size:10px;padding:4px 10px;border-radius:4px;border:1px solid var(--border);background:var(--bg3);color:var(--fg3);cursor:pointer" id="read-btn-${item.id}">${isRead ? '✓ 已标为已读' : '标为已读'}</button>
              </div>
            </div>
          </div>

          <!-- Footer strip (always visible) -->
          <div class="exp-hint">
            <span class="exp-hint-label-open">展开决策详情</span>
            <span class="exp-hint-label-close">收起</span>
            <span class="exp-hint-icon"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" width="8" height="8"><path d="M2 3l3 4 3-4"/></svg></span>
          </div>
        </div>
      `;
    });

    html += `</div>`;
  });

  el.innerHTML = html;
}

function renderAIFork(fork) {
  const { escapeHtml } = window.CEOHelpers;
  return `
    <div style="margin-top:10px">
      <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700;margin-bottom:6px">决策分叉</div>
      <div style="display:grid;gap:6px">
        <div style="background:${fork.recommended === 'option_a' ? 'rgba(34,197,94,0.06)' : 'var(--bg3)'};border:1px solid ${fork.recommended === 'option_a' ? 'rgba(34,197,94,0.25)' : 'var(--border2)'};border-radius:5px;padding:8px 10px">
          <div style="font-size:9px;font-weight:700;font-family:var(--font-mono);color:${fork.recommended === 'option_a' ? 'var(--accent)' : 'var(--fg4)'};margin-bottom:3px">${fork.recommended === 'option_a' ? '★ 推荐' : ''} 方案A</div>
          <div style="font-size:11px;color:var(--fg2);line-height:1.5">${escapeHtml(fork.option_a || '')}</div>
        </div>
        ${fork.option_b ? `<div style="background:${fork.recommended === 'option_b' ? 'rgba(34,197,94,0.06)' : 'var(--bg3)'};border:1px solid ${fork.recommended === 'option_b' ? 'rgba(34,197,94,0.25)' : 'var(--border2)'};border-radius:5px;padding:8px 10px">
          <div style="font-size:9px;font-weight:700;font-family:var(--font-mono);color:${fork.recommended === 'option_b' ? 'var(--accent)' : 'var(--fg4)'};margin-bottom:3px">${fork.recommended === 'option_b' ? '★ 推荐' : ''} 方案B</div>
          <div style="font-size:11px;color:var(--fg2);line-height:1.5">${escapeHtml(fork.option_b)}</div>
        </div>` : ''}
        ${fork.reason ? `<div style="font-size:10px;color:var(--fg3);padding:6px 8px;background:var(--bg2);border-radius:3px">推荐理由：${escapeHtml(fork.reason)}</div>` : ''}
      </div>
    </div>
  `;
}

function toggleAIDet(id) {
  const card = document.getElementById(`ai-card-${id}`);
  if (!card) return;
  card.classList.toggle('open');
  // 展开时自动标记已读（轻量化）
  if (card.classList.contains('open')) {
    const readKey = `ai_read_${id}`;
    if (!localStorage.getItem(readKey)) {
      localStorage.setItem(readKey, '1');
      // 移除 NEW 徽章动画
      const newBadge = card.querySelector('[data-new-badge]');
      if (newBadge) newBadge.style.opacity = '0.4';
      // 更新已读按钮文字
      const btn = document.getElementById(`read-btn-${id}`);
      if (btn) btn.textContent = '✓ 已标为已读';
      // 移除高亮边框
      card.style.borderColor = 'var(--border)';
    }
  }
}

function markAIRead(id) {
  const readKey = `ai_read_${id}`;
  localStorage.setItem(readKey, '1');
  const btn = document.getElementById(`read-btn-${id}`);
  if (btn) btn.textContent = '✓ 已标为已读';
  const card = document.getElementById(`ai-card-${id}`);
  if (card) card.style.borderColor = 'var(--border)';
}

function clearAllAIRead() {
  Object.keys(localStorage)
    .filter(k => k.startsWith('ai_read_'))
    .forEach(k => localStorage.removeItem(k));
  renderAIRadar();
}

window.toggleAIDet = toggleAIDet;
window.markAIRead = markAIRead;
window.clearAllAIRead = clearAllAIRead;


// ─────────────────────────────────────────────
// VC RADAR VIEW  (portfolio / prospects / market_signals)
// ─────────────────────────────────────────────
function renderVCRadar() {
  const el = document.getElementById('view-vc-radar');
  const data = window.CEOData.vc_radar;
  const { wlTag, escapeHtml, formatDate } = window.CEOHelpers;

  if (!data) {
    el.innerHTML = `<div class="empty-state"><p class="empty-state-msg">数据加载失败</p></div>`;
    return;
  }

  const portfolio = data.portfolio      || [];
  const prospects = data.prospects      || [];
  const signals   = data.market_signals || [];
  const meta      = data.meta           || {};
  const thesis    = (meta.investment_thesis) || {};

  // stats
  const urgentCount   = prospects.filter(p => p.urgency === '高').length;
  const portfolioSyn  = portfolio.length ? (portfolio.reduce((s,p) => s+(p.synergy_score||0),0)/portfolio.length).toFixed(1) : 0;

  let html = `
    <div class="page-header">
      <span class="page-title">VC雷达</span>
      <span class="page-sub">持仓 · 潜在标的 · 市场信号</span>
      <span class="page-meta" style="margin-left:auto">更新 ${escapeHtml(meta.last_updated || '')}</span>
    </div>

    <!-- Investment Thesis Bar（补 sectors + leverage_advantage） -->
    <div style="background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:14px 16px;margin-bottom:20px">
      <div style="display:flex;gap:20px;flex-wrap:wrap;margin-bottom:10px">
        <div>
          <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.6px;color:var(--fg4);margin-bottom:4px">投资阶段</div>
          <div style="font-size:12px;color:var(--fg2)">${escapeHtml(thesis.stage || '')}</div>
        </div>
        <div style="width:1px;background:var(--border)"></div>
        <div>
          <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.6px;color:var(--fg4);margin-bottom:4px">票据规模</div>
          <div style="font-size:12px;color:var(--fg2)">${escapeHtml(thesis.check_size || '')}</div>
        </div>
        <div style="width:1px;background:var(--border)"></div>
        <div style="flex:1">
          <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.6px;color:var(--fg4);margin-bottom:4px">核心筛选标准</div>
          <div style="font-size:11px;color:var(--accent)">${escapeHtml(thesis.filter_criteria || '')}</div>
        </div>
      </div>
      ${(thesis.sectors||[]).length ? `
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
        <span style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);padding-top:3px">关注赛道</span>
        ${thesis.sectors.map(s=>`<span style="font-size:10px;background:var(--bg3);color:var(--fg3);padding:2px 8px;border-radius:3px;border:1px solid var(--border2)">${escapeHtml(s)}</span>`).join('')}
      </div>` : ''}
      ${thesis.leverage_advantage ? `
      <div style="background:rgba(34,197,94,0.05);border:1px solid rgba(34,197,94,0.15);border-radius:5px;padding:8px 12px">
        <span style="font-size:9px;font-weight:700;text-transform:uppercase;color:var(--accent)">战略赋能优势 → </span>
        <span style="font-size:11px;color:var(--fg2)">${escapeHtml(thesis.leverage_advantage)}</span>
      </div>` : ''}
    </div>

    <!-- KPIs -->
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:24px">
      ${statCard('持仓项目', portfolio.length, '坤倪/九坤创投', false)}
      ${statCard('高urgency标的', urgentCount, '需本月决策', true)}
      ${statCard('市场信号', signals.length, '本周关键', false)}
      ${statCard('平均协同分', portfolioSyn, '/10分', true)}
    </div>
  `;

  // ── 市场信号 (最顶显示，因为是宏观上下文) ──
  if (signals.length) {
    html += `
      <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:var(--red);margin-bottom:10px;display:flex;align-items:center;gap:8px">
        市场信号
        <div style="flex:1;height:1px;background:rgba(239,68,68,0.2)"></div>
      </div>
      <div style="display:grid;gap:8px;margin-bottom:28px">
    `;

    signals.forEach(sig => {
      html += `
        <div style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:14px;display:grid;grid-template-columns:auto 1fr;gap:12px">
          <div style="width:3px;background:var(--orange);border-radius:2px;flex-shrink:0"></div>
          <div>
            <div style="font-size:13px;font-weight:600;color:var(--fg);margin-bottom:4px">${escapeHtml(sig.signal || '')}</div>
            <div style="font-size:11px;color:var(--fg2);line-height:1.65">${escapeHtml(sig.detail || '')}</div>
            <div style="margin-top:6px;font-size:10px;color:var(--fg4);font-family:var(--font-mono)">${formatDate(sig.date)} · ${escapeHtml(sig.source || '')}</div>
          </div>
        </div>
      `;
    });
    html += `</div>`;
  }

  // ── 潜在标的 by urgency ──
  const urgOrder = ['高', '中', '低'];
  const urgMeta = {
    '高': { color: 'var(--red)',    bg: 'rgba(239,68,68,0.08)',  label: '高urgency · 本月决策' },
    '中': { color: 'var(--orange)', bg: 'rgba(245,158,11,0.08)', label: '中urgency · Q2内决策' },
    '低': { color: 'var(--fg4)',    bg: 'var(--bg3)',            label: '低urgency · 持续观察' },
  };

  html += `
    <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:var(--blue);margin-bottom:10px;display:flex;align-items:center;gap:8px">
      潜在标的（${prospects.length}项）
      <div style="flex:1;height:1px;background:rgba(59,130,246,0.2)"></div>
    </div>
  `;

  urgOrder.forEach(urg => {
    const group = prospects.filter(p => p.urgency === urg);
    if (!group.length) return;
    const um = urgMeta[urg];

    html += `
      <div style="font-size:9px;font-weight:700;text-transform:uppercase;color:${um.color};margin-bottom:8px;margin-top:${urg !== '高' ? '16px' : '0'}">
        ${um.label} · ${group.length}个
      </div>
      <div style="display:grid;gap:10px;margin-bottom:4px">
    `;

    group.forEach(proj => {
      const detId = `vc-det-${proj.id}`;
      const synergyColor = proj.synergy_score >= 8 ? 'var(--accent)' : proj.synergy_score >= 6 ? 'var(--orange)' : 'var(--fg4)';
      const ddq = proj.due_diligence_questions || [];
      const redFlags = proj.red_flags || '';

      html += `
        <div class="exp-card" style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:16px 16px 0"
             onclick="toggleVCDet('${proj.id}')" id="vc-card-${proj.id}">

          <!-- Head -->
          <div style="display:flex;align-items:flex-start;gap:12px;margin-bottom:10px">
            <div style="flex:1">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                <span style="font-size:14px;font-weight:700;color:var(--fg)">${escapeHtml(proj.name || '')}</span>
                <span style="font-size:10px;background:${um.bg};color:${um.color};padding:1px 6px;border-radius:3px;font-family:var(--font-mono);font-weight:700">${escapeHtml(proj.urgency || '')}</span>
              </div>
              <div style="font-size:11px;color:var(--fg3);display:flex;gap:8px;flex-wrap:wrap">
                <span>${escapeHtml(proj.sector || '')}</span>
                <span>·</span>
                <span>${escapeHtml(proj.stage || '')}</span>
                ${proj.amount ? `<span>·</span><span>${escapeHtml(proj.amount)}</span>` : ''}
              </div>
            </div>
            <!-- Synergy score + chevron -->
            <div style="display:flex;align-items:center;gap:10px;flex-shrink:0">
              <div style="text-align:center">
                <div style="font-size:18px;font-weight:800;font-family:var(--font-mono);color:${synergyColor};line-height:1">${proj.synergy_score || 0}</div>
                <div style="font-size:8px;color:var(--fg4);margin-top:2px">协同分</div>
              </div>
              <div class="exp-chevron">
                <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 2l4 3-4 3"/></svg>
              </div>
            </div>
          </div>

          <!-- Synergy note -->
          <div style="font-size:11px;color:var(--fg2);line-height:1.6;margin-bottom:8px">${escapeHtml(proj.synergy_note || '')}</div>

          <!-- Value tags -->
          <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap">
            ${proj.financial_value ? `<span style="font-size:10px;background:var(--bg3);color:var(--fg3);padding:2px 8px;border-radius:3px;border:1px solid var(--border2)">财务价值：${escapeHtml(proj.financial_value)}</span>` : ''}
            ${proj.strategic_value ? `<span style="font-size:10px;background:var(--bg3);color:var(--fg3);padding:2px 8px;border-radius:3px;border:1px solid var(--border2)">战略价值：${escapeHtml(proj.strategic_value)}</span>` : ''}
          </div>

          <!-- Urgency note -->
          <div style="background:${um.bg};border-radius:5px;padding:8px 12px;font-size:11px;color:var(--fg2);line-height:1.6;border:1px solid ${um.color}20">
            ⏱ ${escapeHtml(proj.urgency_note || '')}
          </div>

          <!-- Expandable (exp-body) -->
          <div class="exp-body" id="${detId}" style="padding-top:2px">
            <div style="padding-top:12px;border-top:1px solid var(--border);margin-top:10px">
              ${proj.decision_fork ? renderVCFork(proj.decision_fork) : ''}

              ${ddq.length ? `
              <div style="margin-top:12px">
                <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700;margin-bottom:6px">尽调核心问题</div>
                ${ddq.map((q,i) => `<div style="font-size:11px;color:var(--fg2);padding:4px 0;border-bottom:1px solid var(--border);display:flex;gap:8px"><span style="color:var(--fg4);font-family:var(--font-mono);flex-shrink:0">${i+1}.</span><span>${escapeHtml(q)}</span></div>`).join('')}
              </div>` : ''}

              ${redFlags ? `
              <div style="margin-top:10px;background:var(--red-bg);border:1px solid var(--red-border);border-radius:5px;padding:8px 12px">
                <span style="font-size:9px;font-weight:700;text-transform:uppercase;color:var(--red)">⚠ 风险标记 </span>
                <span style="font-size:11px;color:var(--fg2)">${escapeHtml(redFlags)}</span>
              </div>` : ''}
            </div>
          </div>

          <!-- Footer (exp-hint) -->
          <div class="exp-hint">
            <span style="font-size:10px;color:var(--fg4);margin-right:auto">${escapeHtml(proj.source || '')} · <span class="src-${proj.source_tier === '权威媒体' ? 'media' : proj.source_tier === '行业媒体' ? 'media' : 'infer'}">${escapeHtml(proj.source_tier || '')}</span></span>
            <span class="exp-hint-label-open">展开分析</span>
            <span class="exp-hint-label-close">收起</span>
            <span class="exp-hint-icon"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" width="8" height="8"><path d="M2 3l3 4 3-4"/></svg></span>
          </div>
        </div>
      `;
    });

    html += `</div>`;
  });

  // ── 持仓组合 ──
  if (portfolio.length) {
    html += `
      <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:var(--accent);margin-top:28px;margin-bottom:10px;display:flex;align-items:center;gap:8px">
        持仓组合（${portfolio.length}项）
        <div style="flex:1;height:1px;background:rgba(34,197,94,0.2)"></div>
      </div>
      <div style="display:grid;gap:10px">
    `;

    portfolio.forEach(pos => {
      const synergyColor = pos.synergy_score >= 8 ? 'var(--accent)' : pos.synergy_score >= 6 ? 'var(--orange)' : 'var(--fg4)';

      html += `
        <div style="background:rgba(34,197,94,0.04);border:1px solid rgba(34,197,94,0.2);border-radius:8px;padding:16px">
          <div style="display:flex;align-items:flex-start;gap:12px;margin-bottom:10px">
            <div style="flex:1">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                <span style="font-size:14px;font-weight:700;color:var(--fg)">${escapeHtml(pos.name || '')}</span>
                <span style="font-size:10px;background:rgba(34,197,94,0.12);color:var(--accent);padding:1px 6px;border-radius:3px;font-family:var(--font-mono);font-weight:700">持仓中</span>
                <span style="font-size:10px;color:var(--fg4)">${escapeHtml(pos.entity || '')}</span>
              </div>
              <div style="font-size:11px;color:var(--fg3)">${escapeHtml(pos.sector || '')} · ${escapeHtml(pos.stage || '')}</div>
            </div>
            <div style="text-align:center;flex-shrink:0">
              <div style="font-size:18px;font-weight:800;font-family:var(--font-mono);color:${synergyColor};line-height:1">${pos.synergy_score || 0}</div>
              <div style="font-size:8px;color:var(--fg4);margin-top:2px">协同分</div>
            </div>
          </div>

          <div style="font-size:11px;color:var(--fg2);line-height:1.6;margin-bottom:8px">${escapeHtml(pos.synergy_note || '')}</div>

          <div style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap">
            ${pos.financial_value ? `<span style="font-size:10px;background:var(--bg3);color:var(--fg3);padding:2px 8px;border-radius:3px;border:1px solid var(--border2)">财务价值：${escapeHtml(pos.financial_value)}</span>` : ''}
            ${pos.strategic_value ? `<span style="font-size:10px;background:var(--bg3);color:var(--fg3);padding:2px 8px;border-radius:3px;border:1px solid var(--border2)">战略价值：${escapeHtml(pos.strategic_value)}</span>` : ''}
          </div>

          ${pos.latest_round ? `
          <div style="background:var(--bg3);border-radius:5px;padding:8px 12px;border-left:2px solid var(--orange);margin-bottom:8px">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
              <span style="font-size:9px;font-weight:700;text-transform:uppercase;color:var(--orange)">最新轮次：${escapeHtml(pos.latest_round.round || '')}</span>
              ${pos.latest_round.investor ? `<span style="font-size:10px;color:var(--fg3)">投资方：<strong style="color:var(--fg2)">${escapeHtml(pos.latest_round.investor)}</strong></span>` : ''}
              ${pos.latest_round.date ? `<span style="font-size:10px;color:var(--fg4);font-family:var(--font-mono)">${escapeHtml(pos.latest_round.date)}</span>` : ''}
            </div>
            <div style="font-size:11px;color:var(--fg2);line-height:1.6">${escapeHtml(pos.latest_round.implication || '')}</div>
          </div>` : ''}

          ${pos.pending_action ? `
          <div style="background:rgba(239,68,68,0.06);border:1px solid rgba(239,68,68,0.2);border-radius:5px;padding:8px 12px">
            <span style="font-size:9px;font-weight:700;text-transform:uppercase;color:var(--red)">紧急行动 → </span>
            <span style="font-size:11px;color:var(--fg2)">${escapeHtml(pos.pending_action)}</span>
          </div>` : ''}
        </div>
      `;
    });

    html += `</div>`;
  }

  el.innerHTML = html;
}

function statCard(label, val, sub, accent) {
  return `
    <div style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:14px 16px">
      <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);margin-bottom:4px">${label}</div>
      <div style="font-size:22px;font-weight:800;font-family:var(--font-mono);color:${accent ? 'var(--accent)' : 'var(--fg)'};line-height:1.2">${val}</div>
      <div style="font-size:10px;color:var(--fg4);margin-top:3px">${sub}</div>
    </div>
  `;
}

function renderVCFork(fork) {
  const { escapeHtml } = window.CEOHelpers;
  return `
    <div style="margin-top:12px">
      <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700;margin-bottom:6px">决策分叉</div>
      <div style="display:grid;gap:6px">
        <div style="background:${fork.recommended === 'option_a' ? 'rgba(34,197,94,0.06)' : 'var(--bg3)'};border:1px solid ${fork.recommended === 'option_a' ? 'rgba(34,197,94,0.25)' : 'var(--border2)'};border-radius:5px;padding:8px 10px">
          <div style="font-size:9px;font-weight:700;font-family:var(--font-mono);color:${fork.recommended === 'option_a' ? 'var(--accent)' : 'var(--fg4)'};margin-bottom:3px">${fork.recommended === 'option_a' ? '★ 推荐' : ''} 方案A</div>
          <div style="font-size:11px;color:var(--fg2);line-height:1.5">${escapeHtml(fork.option_a || '')}</div>
        </div>
        ${fork.option_b ? `<div style="background:${fork.recommended === 'option_b' ? 'rgba(34,197,94,0.06)' : 'var(--bg3)'};border:1px solid ${fork.recommended === 'option_b' ? 'rgba(34,197,94,0.25)' : 'var(--border2)'};border-radius:5px;padding:8px 10px">
          <div style="font-size:9px;font-weight:700;font-family:var(--font-mono);color:${fork.recommended === 'option_b' ? 'var(--accent)' : 'var(--fg4)'};margin-bottom:3px">${fork.recommended === 'option_b' ? '★ 推荐' : ''} 方案B</div>
          <div style="font-size:11px;color:var(--fg2);line-height:1.5">${escapeHtml(fork.option_b)}</div>
        </div>` : ''}
        ${fork.reason ? `<div style="font-size:10px;color:var(--fg3);padding:6px 8px;background:var(--bg2);border-radius:3px">推荐理由：${escapeHtml(fork.reason)}</div>` : ''}
      </div>
    </div>
  `;
}

function toggleVCDet(id) {
  const card = document.getElementById(`vc-card-${id}`);
  if (!card) return;
  card.classList.toggle('open');
}

window.renderAIRadar = renderAIRadar;
window.renderVCRadar = renderVCRadar;
window.toggleVC     = toggleVCDet;   // backward compat
window.toggleVCDet  = toggleVCDet;
