/**
 * views/competitors.js — 竞对图谱 + AI能力矩阵视图
 */
function renderCompetitors() {
  const el = document.getElementById('view-competitors');
  const data = window.CEOData.competitors;
  const { wlTag, statusChip, escapeHtml, falsifiedTag } = window.CEOHelpers;

  if (!data) {
    el.innerHTML = `<div class="empty-state"><p class="empty-state-msg">数据加载失败</p></div>`;
    return;
  }

  const comps = data.competitors || [];
  const matrix = data.ai_global_matrix || {};

  let html = `
    <div class="page-header">
      <span class="page-title">竞对图谱</span>
      <span class="page-sub">AUM · 备案 · AI能力 · 战略方向</span>
      <span class="page-meta" style="margin-left:auto">${escapeHtml(data.meta?.snapshot_label || '')} · ${escapeHtml(data.meta?.last_updated || '')}</span>
    </div>

    <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:var(--r2);padding:var(--sp2) var(--sp4);margin-bottom:var(--sp4);font-size:var(--font-size-xs);color:var(--fg4)">
      ${escapeHtml(data.meta?.note || '')} · ${escapeHtml(data.meta?.source || '')}
    </div>

    <div class="section-label">量化四强对比</div>
    
    <!-- Table header -->
    <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r3) var(--r3) 0 0;display:grid;grid-template-columns:160px 80px 60px auto 120px 100px;gap:var(--sp4);padding:var(--sp2) var(--sp4);margin-bottom:1px">
      <span style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700">机构</span>
      <span style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700">AUM</span>
      <span style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700">备案</span>
      <span style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700">核心战略</span>
      <span style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700">募资状态</span>
      <span style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700">信号</span>
    </div>
  `;

  comps.forEach(comp => {
    const isSelf = comp.status_type === 'self';
    const isHigh = comp.signal === 'high';
    const statusCls = isSelf ? 'status-self' : (comp.status_type === 'closed' ? 'status-closed' : comp.status_type === 'watch' ? 'status-watch' : 'status-open');

    const signalDotCls = isSelf ? 'signal-self' : isHigh ? 'signal-high' : 'signal-medium';

    const detailId = `comp-body-${comp.id}`;

    html += `
      <div class="competitor-row exp-card ${isSelf ? 'self' : ''}" id="comp-${comp.id}" onclick="toggleComp('${comp.id}')">
        <div class="comp-head">
          <div>
            <span class="comp-name">${escapeHtml(comp.name)}${isSelf ? ' <span style="font-size:10px;color:var(--accent);font-weight:400">(本方)</span>' : ''}</span>
          </div>
          <div class="comp-aum">${escapeHtml(comp.aum || '')}</div>
          <div class="comp-filings mono">${comp.filings_2025 || 0}<span style="font-size:9px;color:var(--fg4)">只</span></div>
          <div class="comp-strategy">${escapeHtml(comp.strategy || '')}</div>
          <div><span class="status-chip ${statusCls}">${escapeHtml(comp.status || '')}</span></div>
          <div style="display:flex;align-items:center;gap:var(--sp2)">
            <span class="signal-dot ${signalDotCls}"></span>
            <span style="font-size:10px;color:var(--fg3)">${escapeHtml(comp.signal_label || '')}</span>
            <div class="exp-chevron" style="margin-left:auto">
              <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 2l4 3-4 3"/></svg>
            </div>
          </div>
        </div>
        <div id="${detailId}" class="comp-body">
          <p class="comp-detail-text">${escapeHtml(comp.full || '')}</p>
          ${comp.action ? `<div class="comp-action-box">⚡ 建议行动：${escapeHtml(comp.action)}</div>` : ''}

          <!-- AI 能力四字段（补渲） -->
          ${(comp.ai_capability || comp.ai_evidence || comp.ai_infra || comp.ai_strategy) ? `
          <div style="margin-top:12px;padding:10px 12px;background:rgba(59,130,246,0.04);border:1px solid rgba(59,130,246,0.15);border-radius:6px">
            <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--blue);font-weight:700;margin-bottom:8px">AI 能力评估</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
              ${comp.ai_capability ? `<div style="background:var(--bg3);border-radius:4px;padding:6px 8px"><span style="font-size:9px;color:var(--fg4);font-weight:700;display:block;margin-bottom:2px">AI能力级别</span><span style="font-size:11px;color:var(--fg2)">${escapeHtml(comp.ai_capability)}</span></div>` : ''}
              ${comp.ai_strategy ? `<div style="background:var(--bg3);border-radius:4px;padding:6px 8px"><span style="font-size:9px;color:var(--fg4);font-weight:700;display:block;margin-bottom:2px">AI战略方向</span><span style="font-size:11px;color:var(--fg2)">${escapeHtml(comp.ai_strategy)}</span></div>` : ''}
              ${comp.ai_infra ? `<div style="background:var(--bg3);border-radius:4px;padding:6px 8px"><span style="font-size:9px;color:var(--fg4);font-weight:700;display:block;margin-bottom:2px">AI基础设施</span><span style="font-size:11px;color:var(--fg2)">${escapeHtml(comp.ai_infra)}</span></div>` : ''}
              ${comp.ai_evidence ? `<div style="background:var(--bg3);border-radius:4px;padding:6px 8px;grid-column:${comp.ai_infra ? '1' : '1/-1'}"><span style="font-size:9px;color:var(--fg4);font-weight:700;display:block;margin-bottom:2px">AI证据</span><span style="font-size:11px;color:var(--fg2)">${escapeHtml(comp.ai_evidence)}</span></div>` : ''}
            </div>
          </div>` : ''}

          ${comp.strategic_trajectory ? `
          <div style="margin-top:var(--sp4)">
            <div class="section-label" style="margin-bottom:var(--sp3)">战略轨迹 · 历史决策模式</div>
            ${(comp.strategic_trajectory.decision_pattern || []).map(p => `
              <div style="display:flex;gap:var(--sp3);margin-bottom:var(--sp3)">
                <div style="font-family:var(--font-mono);font-size:10px;color:var(--fg4);white-space:nowrap;padding-top:2px;min-width:70px">${escapeHtml(p.period)}</div>
                <div>
                  <div style="font-size:var(--font-size-sm);color:var(--fg);font-weight:500;margin-bottom:2px">${escapeHtml(p.decision)}</div>
                  <div style="font-size:11px;color:var(--fg3);margin-bottom:2px">信号：${escapeHtml(p.signal)}</div>
                  <div style="font-size:11px;color:var(--accent)">→ ${escapeHtml(p.implication)}</div>
                </div>
              </div>
            `).join('')}
          </div>
          ` : ''}

          ${comp.strategic_trajectory?.prediction_6_12m ? `
          <div style="background:var(--bg3);border-radius:var(--r2);padding:var(--sp3);margin-top:var(--sp3)">
            <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700;margin-bottom:var(--sp2)">6-12个月预测</div>
            <p style="font-size:var(--font-size-sm);color:var(--fg2);line-height:1.65">${escapeHtml(comp.strategic_trajectory.prediction_6_12m)}</p>
          </div>
          ` : ''}

          <!-- 关键未知（key_unknown 补渲） -->
          ${comp.strategic_trajectory?.key_unknown ? `
          <div style="background:rgba(234,179,8,0.05);border:1px solid rgba(234,179,8,0.2);border-radius:5px;padding:8px 12px;margin-top:10px">
            <span style="font-size:9px;font-weight:700;text-transform:uppercase;color:var(--yellow);letter-spacing:0.5px">❓ 关键未知 </span>
            <span style="font-size:11px;color:var(--fg2)">${escapeHtml(comp.strategic_trajectory.key_unknown)}</span>
          </div>` : ''}

          ${comp.judgment_tracking ? `
          <div style="margin-top:var(--sp4);padding:var(--sp3);background:var(--bg3);border-radius:var(--r2);border:1px solid var(--border2)">
            <div style="display:flex;align-items:center;gap:var(--sp2);margin-bottom:var(--sp2)">
              <span style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700">可证伪条件追踪</span>
              ${falsifiedTag(comp.judgment_tracking)}
            </div>
            <p style="font-size:var(--font-size-sm);color:var(--fg2);margin-bottom:var(--sp2)">${escapeHtml(comp.judgment_tracking.judgment)}</p>
            <p style="font-size:11px;color:var(--fg4);font-family:var(--font-mono)">截止 ${escapeHtml(comp.judgment_tracking.falsifiable_deadline || '')} · ${escapeHtml(comp.judgment_tracking.falsifiable_condition || '')}</p>
          </div>
          ` : ''}
        </div>
        <div class="exp-hint">
          <span class="exp-hint-label-open">展开详情</span>
          <span class="exp-hint-label-close">收起</span>
          <span class="exp-hint-icon"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" width="8" height="8"><path d="M2 3l3 4 3-4"/></svg></span>
        </div>
      </div>
    `;
  });

  el.innerHTML = html;
}

function toggleComp(id) {
  const row = document.getElementById(`comp-${id}`);
  if (!row) return;
  row.classList.toggle('open');
  row.classList.toggle('expanded', row.classList.contains('open'));
}

// AI Matrix view
function renderAIMatrix() {
  const el = document.getElementById('view-ai-matrix');
  const data = window.CEOData.competitors;
  const { escapeHtml } = window.CEOHelpers;

  if (!data || !data.ai_global_matrix) {
    el.innerHTML = `<div class="empty-state"><p class="empty-state-msg">数据加载失败</p></div>`;
    return;
  }

  const matrix = data.ai_global_matrix;
  const entities = matrix.entities || [];
  const dims = matrix.meta?.dimensions || [];

  function scoreDots(score, id) {
    const colors = { iquest: 'var(--accent)', deepseek: 'var(--accent)', openai: 'var(--blue)', anthropic: 'var(--blue)', google: 'var(--purple)', zhipu: 'var(--orange)' };
    const color = colors[id] || 'var(--accent)';
    return Array.from({length: 5}, (_, i) => 
      `<span class="score-dot ${i < score ? 'filled' : ''}" style="${i < score ? `background:${color}` : ''}"></span>`
    ).join('');
  }

  let html = `
    <div class="page-header">
      <span class="page-title">AI能力矩阵</span>
      <span class="page-sub">iQuestLab vs 全球顶尖AI机构（6维度对比）</span>
      <span class="page-meta" style="margin-left:auto">${escapeHtml(matrix.meta?.last_updated || '')}</span>
    </div>

    <div style="background:var(--red-bg);border:1px solid var(--red-border);border-radius:var(--r2);padding:var(--sp3) var(--sp4);margin-bottom:var(--sp5);font-size:var(--font-size-xs);color:var(--fg2)">
      ⚠️ ${escapeHtml(matrix.meta?.note || '')}
    </div>

    <div class="matrix-container">
      <table class="matrix-table">
        <thead>
          <tr>
            <th style="min-width:160px">机构</th>
            ${dims.map(d => `<th style="min-width:120px" data-tip="${escapeHtml(d.desc)}">${escapeHtml(d.label)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
  `;

  entities.forEach(ent => {
    const isSelf = ent.id === 'iquest';
    html += `
      <tr style="${isSelf ? 'background:rgba(34,197,94,0.04)' : ''}">
        <td>
          <div style="font-weight:${isSelf ? '700' : '600'};color:${isSelf ? 'var(--accent)' : 'var(--fg)'}">${escapeHtml(ent.name)}</div>
          <div style="font-size:10px;color:var(--fg4)">${escapeHtml(ent.type)}</div>
        </td>
        ${dims.map(d => {
          const s = ent.scores[d.key] || 0;
          const note = ent.notes?.[d.key] || '';
          return `<td>
            <div class="score-bar">${scoreDots(s, ent.id)}<span class="score-bar-num" style="font-family:var(--font-mono)">${s}</span></div>
            ${note ? `<div style="font-size:10px;color:var(--fg4);margin-top:3px;line-height:1.4">${escapeHtml(note)}</div>` : ''}
          </td>`;
        }).join('')}
      </tr>
    `;
  });

  html += `</tbody></table></div>`;

  // Dimension descriptions
  html += `
    <div style="margin-top:var(--sp6)">
      <div class="section-label">维度说明</div>
      <div class="grid-3" style="gap:var(--sp3)">
        ${dims.map(d => `
          <div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r2);padding:var(--sp3)">
            <div style="font-size:var(--font-size-xs);font-weight:700;color:var(--fg2);margin-bottom:3px">${escapeHtml(d.label)}</div>
            <div style="font-size:10px;color:var(--fg4)">${escapeHtml(d.desc)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  el.innerHTML = html;
}

// Regulatory view
function renderRegulatory() {
  const el = document.getElementById('view-regulatory');
  const data = window.CEOData.competitors;
  const { escapeHtml } = window.CEOHelpers;

  if (!data || !data.regulatory) {
    el.innerHTML = `<div class="empty-state"><p class="empty-state-msg">数据加载失败</p></div>`;
    return;
  }

  const regs = data.regulatory || [];
  const levelCls = { RED: 'reg-red', ORANGE: 'reg-orange', YELLOW: 'reg-yellow', GREEN: 'reg-green' };

  let html = `
    <div class="page-header">
      <span class="page-title">监管雷达</span>
      <span class="page-sub">合规风险分级 · 行动清单</span>
    </div>
  `;

  const byLevel = { RED: [], ORANGE: [], YELLOW: [], GREEN: [] };
  regs.forEach(r => {
    const l = r.level?.toUpperCase() || 'YELLOW';
    if (!byLevel[l]) byLevel[l] = [];
    byLevel[l].push(r);
  });

  ['RED', 'ORANGE', 'YELLOW'].forEach(level => {
    if (!byLevel[level]?.length) return;
    const label = { RED: '🔴 红色预警（立即行动）', ORANGE: '🟠 橙色关注（本周关注）', YELLOW: '🟡 黄色跟踪（计划跟踪）' }[level];
    html += `<div class="section-label">${label}</div>`;
    byLevel[level].forEach(reg => {
    html += `
        <div class="reg-item exp-card" onclick="toggleReg('${reg.id}')">
          <div class="reg-head">
            <span class="reg-level ${levelCls[level] || 'reg-yellow'}">${escapeHtml(reg.level)}</span>
            <div style="flex:1">
              <div style="font-size:var(--font-size-md);font-weight:600;color:var(--fg);margin-bottom:2px">${escapeHtml(reg.title)}</div>
              <div style="font-size:10px;color:var(--fg4);font-family:var(--font-mono)">${escapeHtml(reg.code)} · 截止 ${escapeHtml(reg.deadline)}</div>
            </div>
            ${reg.verified ? '<span class="conf-badge conf-high">已核实</span>' : '<span class="conf-badge conf-medium">待核实</span>'}
            <div class="exp-chevron">
              <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 2l4 3-4 3"/></svg>
            </div>
          </div>
          <div id="reg-body-${reg.id}" class="reg-body">
            <p>${escapeHtml(reg.desc)}</p>
            ${reg.detail?.structural ? `<div style="background:var(--bg3);border-radius:var(--r2);padding:var(--sp3);border-left:2px solid var(--orange);margin-top:var(--sp3)"><div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);margin-bottom:var(--sp1)">结构判断</div><p style="font-size:var(--font-size-sm);color:var(--fg2)">${escapeHtml(reg.detail.structural)}</p></div>` : ''}
            ${reg.detail?.action_items?.length ? `
            <div class="reg-action-list">
              <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);margin-bottom:var(--sp2);margin-top:var(--sp3)">行动清单</div>
              ${reg.detail.action_items.map(a => `<div class="reg-action-item">${escapeHtml(a)}</div>`).join('')}
            </div>` : ''}
            ${reg.detail?.falsifiable ? `<div style="font-size:11px;color:var(--fg4);margin-top:var(--sp3);font-family:var(--font-mono)">可证伪：${escapeHtml(reg.detail.falsifiable)}</div>` : ''}
            <div style="font-size:10px;color:var(--fg4);margin-top:var(--sp3);font-family:var(--font-mono)">来源：${escapeHtml(reg.source)}</div>
          </div>
          <div class="exp-hint">
            <span class="exp-hint-label-open">展开详情</span>
            <span class="exp-hint-label-close">收起</span>
            <span class="exp-hint-icon"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" width="8" height="8"><path d="M2 3l3 4 3-4"/></svg></span>
          </div>
        </div>
      `;
    });
  });

  el.innerHTML = html;
}

function toggleReg(id) {
  const item = document.getElementById(`reg-body-${id}`)?.closest('.reg-item');
  if (!item) return;
  item.classList.toggle('open');
  item.classList.toggle('expanded', item.classList.contains('open'));
}

window.renderCompetitors = renderCompetitors;
window.renderAIMatrix = renderAIMatrix;
window.renderRegulatory = renderRegulatory;
window.toggleComp = toggleComp;
window.toggleReg = toggleReg;
