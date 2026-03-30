/**
 * views/brief.js — 行动简报视图（v2 — 补渲 signals[] + insight.evidence + confidence_note）
 * 本质：CEO 每周打开就知道"今天要决策什么，风险在哪，机会在哪"
 * 信息层级：① 战略信号扫描（5类 · 极简首屏）→ ② P0/P1 行动项（展开详情）→ ③ 核心洞察（折叠）
 */

function renderBrief() {
  const el = document.getElementById('view-brief');
  const data = window.CEOData.brief;
  const { wlTag, prioTag, formatDate, escapeHtml, deadlineColor } = window.CEOHelpers;

  if (!data) {
    el.innerHTML = `<div class="empty-state"><p class="empty-state-msg">数据加载失败</p></div>`;
    return;
  }

  const meta    = data.meta    || {};
  const insight = data.insight || {};
  const actions = data.actions || [];
  const signals = data.signals || [];

  // ── P0/P1 计数 → 更新 topbar
  const p0 = actions.filter(a => (a.level||'').toUpperCase() === 'P0').length;
  const p1 = actions.filter(a => (a.level||'').toUpperCase() === 'P1').length;
  const c0 = document.getElementById('chip-p0');
  const c1 = document.getElementById('chip-p1');
  if (c0) { c0.textContent = `P0 ×${p0}`; c0.style.display = p0 > 0 ? '' : 'none'; }
  if (c1) { c1.textContent = `P1 ×${p1}`; c1.style.display = p1 > 0 ? '' : 'none'; }
  const badgeP0 = document.getElementById('badge-p0');
  if (badgeP0) badgeP0.textContent = `P0×${p0}`;

  // ── 信号类型 → 图标/颜色
  const sigMeta = {
    competitive_ai: { icon: '⚔', label: 'AI竞争', color: 'var(--red)'    },
    product:        { icon: '🚀', label: '产品',   color: 'var(--accent)' },
    market:         { icon: '📈', label: '市场',   color: 'var(--blue)'   },
    vc:             { icon: '💰', label: 'VC',     color: 'var(--purple)' },
    regulatory:     { icon: '⚖', label: '监管',   color: 'var(--orange)' },
  };

  function sigDirColor(dir) {
    return dir === 'negative' ? 'var(--red)' : dir === 'warning' ? 'var(--orange)' : 'var(--accent)';
  }
  function sigDirLabel(dir) {
    return dir === 'negative' ? '负向' : dir === 'warning' ? '预警' : '正向';
  }

  // ─────────────────────────────────────────────
  // SECTION 1 — 战略信号（5条 · 本质：CEO感知层）
  // ─────────────────────────────────────────────
  let sigHtml = `
    <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:var(--fg4);margin-bottom:10px;display:flex;align-items:center;gap:8px">
      本周战略信号
      <span style="font-size:10px;color:var(--fg4);font-weight:400">· ${signals.length}类</span>
      <div style="flex:1;height:1px;background:var(--border)"></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:24px">
  `;

  signals.forEach((sig, i) => {
    const sm = sigMeta[sig.type] || { icon: '•', label: sig.type, color: 'var(--fg4)' };
    const dc = sigDirColor(sig.direction);
    const dl = sigDirLabel(sig.direction);
    const detId = `sig-det-${i}`;

    sigHtml += `
      <div class="exp-card" style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:12px 12px 10px"
           onclick="toggleSigDet(${i})" id="sig-card-${i}">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">
          <span style="font-size:11px">${sm.icon}</span>
          <span style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.4px;color:${sm.color}">${sm.label}</span>
          <span style="margin-left:auto;font-size:9px;font-weight:700;color:${dc};background:${dc}18;padding:1px 5px;border-radius:3px;border:1px solid ${dc}30">${dl}</span>
        </div>
        <div style="font-size:11px;color:var(--fg2);line-height:1.55;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${escapeHtml(sig.content)}</div>

        <!-- 展开详情 (exp-body for max-height animation) -->
        <div class="exp-body" id="${detId}" style="padding-top:8px">
          <div style="margin-top:2px;padding-top:10px;border-top:1px solid var(--border)">
            ${sig.detail?.structural ? `<div style="font-size:11px;color:var(--fg2);line-height:1.6;margin-bottom:6px">${escapeHtml(sig.detail.structural)}</div>` : ''}
            ${sig.detail?.action ? `<div style="background:rgba(34,197,94,0.06);border:1px solid rgba(34,197,94,0.2);border-radius:4px;padding:6px 10px;font-size:11px;color:var(--fg2)"><span style="font-size:9px;font-weight:700;color:var(--accent)">行动 → </span>${escapeHtml(sig.detail.action)}</div>` : ''}
            ${sig.detail?.falsifiable ? `<div style="font-size:10px;color:var(--fg4);font-family:var(--font-mono);margin-top:6px">可证伪：${escapeHtml(sig.detail.falsifiable)}</div>` : ''}
            <div style="font-size:10px;color:var(--fg4);margin-top:6px">${escapeHtml(sig.source || '')} · ${sig.verified ? '<span style="color:var(--accent)">✓</span>' : '<span style="color:var(--orange)">待核实</span>'}</div>
          </div>
        </div>
      </div>
    `;
  });
  sigHtml += `</div>`;

  // ─────────────────────────────────────────────
  // SECTION 2 — 行动项（P0 视觉强化）
  // ─────────────────────────────────────────────
  let actHtml = `
    <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:var(--fg4);margin-bottom:12px;display:flex;align-items:center;gap:8px">
      行动项
      <span style="font-size:10px;color:var(--fg4);font-weight:400">· ${actions.length}项</span>
      <span style="font-size:9px;background:rgba(239,68,68,0.12);color:var(--red);padding:1px 6px;border-radius:3px;font-family:var(--font-mono);font-weight:700">P0×${p0}</span>
      <div style="flex:1;height:1px;background:var(--border)"></div>
    </div>
    <div style="display:grid;gap:10px;margin-bottom:24px">
  `;

  actions.forEach(action => {
    const lvl  = (action.level || '').toUpperCase();
    const wl   = action.workline || '';
    const deadClr = deadlineColor(action.deadline_color);
    const detail  = action.detail || {};
    const forks   = detail.decision_fork;
    const evidence = detail.evidence || [];
    const isP0 = lvl === 'P0';

    const detailId = `brief-detail-${action.id}`;

    // Decision fork HTML
    let forksHtml = '';
    if (forks) {
      const optKeys = ['option_a','option_b','option_c'];
      const optLabels = ['方案A','方案B','方案C'];
      forksHtml = `<div style="display:grid;gap:6px;margin:10px 0">` +
        optKeys.filter(k => forks[k]).map((k,i) => {
          const isRec = forks.recommended === k || (Array.isArray(forks.recommended) && forks.recommended.includes(k));
          return `<div style="background:${isRec ? 'rgba(34,197,94,0.06)' : 'var(--bg3)'};border:1px solid ${isRec ? 'rgba(34,197,94,0.25)' : 'var(--border2)'};border-radius:5px;padding:8px 10px">
            <div style="font-size:9px;font-weight:700;font-family:var(--font-mono);color:${isRec ? 'var(--accent)' : 'var(--fg4)'};margin-bottom:3px">${isRec ? '★ 推荐 ' : ''}${optLabels[i]}</div>
            <div style="font-size:11px;color:var(--fg2);line-height:1.5">${escapeHtml(forks[k])}</div>
          </div>`;
        }).join('') + `</div>` +
        (forks.reason ? `<div style="font-size:10px;color:var(--fg3);padding:5px 8px;background:var(--bg2);border-radius:3px">推荐理由：${escapeHtml(forks.reason)}</div>` : '');
    }

    actHtml += `
      <div class="action-card exp-card ${lvl.toLowerCase()}" data-wl="${escapeHtml(wl)}"
           id="action-card-${action.id}"
           onclick="toggleBriefDetail('${action.id}')"
           style="${isP0 ? 'border-left:3px solid var(--red);' : ''};padding-bottom:0">
        <div class="action-card-header">
          ${prioTag(lvl)}
          <div style="flex:1">
            <div style="font-size:var(--font-size-md);font-weight:600;color:var(--fg);margin-bottom:3px">${escapeHtml(action.title || '')}</div>
            <div style="font-size:var(--font-size-xs);color:var(--fg4);display:flex;gap:var(--sp3);align-items:center">
              ${wlTag(wl)}
              <span style="color:${deadClr};font-family:var(--font-mono)">截止 ${escapeHtml(action.deadline || '')}</span>
              ${action.verified ? '<span style="color:var(--accent);font-size:9px">✓已核实</span>' : '<span style="color:var(--orange);font-size:9px">待核实</span>'}
            </div>
          </div>
          <div class="exp-chevron">
            <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 2l4 3-4 3"/></svg>
          </div>
        </div>
        <div class="action-card-body">${escapeHtml(action.action || '')}</div>
        <!-- expandable detail -->
        <div class="exp-body action-detail" id="${detailId}">
          <div style="padding:12px 0">
            ${detail.background ? `<p style="font-size:12px;color:var(--fg2);line-height:1.65;margin-bottom:10px">${escapeHtml(detail.background)}</p>` : ''}
            ${detail.structural ? `<div style="background:var(--bg3);border-radius:5px;padding:10px 12px;font-size:12px;color:var(--fg2);line-height:1.65;border-left:2px solid var(--accent);margin-bottom:10px">${escapeHtml(detail.structural)}</div>` : ''}
            ${forksHtml}
            ${evidence.length ? `
            <div style="margin-top:10px">
              <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);margin-bottom:6px">证据链</div>
              ${evidence.map(e => `<div style="font-size:11px;color:var(--fg3);padding:3px 0;border-bottom:1px solid var(--border)">${escapeHtml(e)}</div>`).join('')}
            </div>` : ''}
            ${detail.cross_stream ? `<div style="font-size:11px;color:var(--accent);margin-top:10px;padding-top:8px;border-top:1px solid var(--border)">⚡ 主线关联：${escapeHtml(detail.cross_stream)}</div>` : ''}
            ${detail.falsifiable ? `<div style="font-size:10px;color:var(--fg4);margin-top:6px;font-family:var(--font-mono)">可证伪：${escapeHtml(detail.falsifiable)}</div>` : ''}
          </div>
        </div>
        <div class="exp-hint">
          <span class="exp-hint-label-open">展开详情</span>
          <span class="exp-hint-label-close">收起</span>
          <span class="exp-hint-icon">
            <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" width="8" height="8"><path d="M2 3l3 4 3-4"/></svg>
          </span>
        </div>
      </div>
    `;
  });
  actHtml += `</div>`;

  // ─────────────────────────────────────────────
  // SECTION 3 — 核心洞察（折叠，附证据链+置信度说明）
  // ─────────────────────────────────────────────
  const insightDet = insight.detail || {};
  const insightEvid = insightDet.evidence || [];

  const insightHtml = `
    <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:var(--fg4);margin-bottom:10px;display:flex;align-items:center;gap:8px">
      核心洞察
      <div style="flex:1;height:1px;background:var(--border)"></div>
    </div>
    <div class="exp-card" id="insight-card"
         style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:16px 16px 0;margin-bottom:24px"
         onclick="toggleInsightFull()">
      <div style="display:flex;align-items:flex-start;gap:10px;margin-bottom:10px">
        <div style="flex:1">
          <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);margin-bottom:6px">${escapeHtml(insight.tag || '本周核心洞察')}</div>
          <div style="font-size:14px;font-weight:700;color:var(--fg);line-height:1.4;margin-bottom:8px">${escapeHtml(insight.title || '')}</div>
          <div style="font-size:12px;color:var(--fg2);line-height:1.65;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${escapeHtml(insight.content || '')}</div>
        </div>
        <div class="exp-chevron">
          <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" width="10" height="10"><path d="M3 2l4 3-4 3"/></svg>
        </div>
      </div>

      <!-- 置信度 -->
      <div style="display:flex;gap:8px;align-items:center;padding:6px 10px;background:var(--bg3);border-radius:5px;margin-bottom:10px">
        <span style="font-size:9px;font-weight:700;text-transform:uppercase;color:var(--fg4)">置信度</span>
        <span style="font-size:11px;color:var(--fg2);flex:1">${escapeHtml(insight.confidence || '')}</span>
      </div>

      <!-- exp-body: 展开详情 -->
      <div class="exp-body" style="padding-top:2px">
        <div style="border-top:1px solid var(--border);padding-top:12px">
          <div style="font-size:12px;color:var(--fg2);line-height:1.65;margin-bottom:10px">${escapeHtml(insight.content || '')}</div>

          ${insight.confidence_note ? `
          <div style="background:var(--bg3);border-radius:5px;padding:8px 12px;border-left:2px solid var(--fg4);margin-bottom:10px">
            <div style="font-size:9px;text-transform:uppercase;color:var(--fg4);font-weight:700;margin-bottom:3px">置信度说明</div>
            <div style="font-size:11px;color:var(--fg3);line-height:1.6">${escapeHtml(insight.confidence_note)}</div>
          </div>` : ''}

          ${insightDet.surface ? `<div style="margin-bottom:8px"><span style="font-size:9px;font-weight:700;text-transform:uppercase;color:var(--fg4)">表象 </span><span style="font-size:11px;color:var(--fg2)">${escapeHtml(insightDet.surface)}</span></div>` : ''}
          ${insightDet.structural ? `<div style="background:var(--bg3);border-radius:5px;padding:10px 12px;font-size:12px;color:var(--fg2);line-height:1.65;border-left:2px solid var(--accent);margin-bottom:10px">${escapeHtml(insightDet.structural)}</div>` : ''}

          ${insightEvid.length ? `
          <div style="margin-bottom:10px">
            <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);margin-bottom:6px">证据链（${insightEvid.length}条）</div>
            ${insightEvid.map(e => `<div style="font-size:11px;color:var(--fg3);padding:3px 0;border-bottom:1px solid var(--border);display:flex;gap:6px"><span style="color:var(--accent);flex-shrink:0">›</span>${escapeHtml(e)}</div>`).join('')}
          </div>` : ''}

          ${insightDet.cross_stream ? `<div style="font-size:11px;color:var(--accent);padding-top:8px;border-top:1px solid var(--border)">⚡ 主线关联：${escapeHtml(insightDet.cross_stream)}</div>` : ''}
          ${insightDet.falsifiable ? `<div style="font-size:10px;color:var(--fg4);margin-top:6px;font-family:var(--font-mono)">可证伪：${escapeHtml(insightDet.falsifiable)}</div>` : ''}
        </div>
      </div>

      <!-- exp-hint -->
      <div class="exp-hint">
        <span class="exp-hint-label-open">展开证据链</span>
        <span class="exp-hint-label-close">收起</span>
        <span class="exp-hint-icon"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" width="8" height="8"><path d="M2 3l3 4 3-4"/></svg></span>
      </div>
    </div>
  `;

  // ─────────────────────────────────────────────
  // 拼装
  // ─────────────────────────────────────────────
  el.innerHTML = `
    <div class="page-header">
      <span class="page-title">行动简报</span>
      <span class="page-sub">${escapeHtml(meta.period || '')} · 预警级别 <strong style="color:var(--red)">${escapeHtml(meta.alert_label || '')}</strong></span>
      <span class="page-meta" style="margin-left:auto">${formatDate(meta.date)}</span>
    </div>
    ${sigHtml}
    ${actHtml}
    ${insightHtml}
  `;
}

function toggleSigDet(i) {
  const card = document.getElementById(`sig-card-${i}`);
  if (!card) return;
  card.classList.toggle('open');
}

function toggleInsightFull() {
  const card = document.getElementById('insight-card');
  if (!card) return;
  card.classList.toggle('open');
}

function toggleBriefDetail(id) {
  const card = document.getElementById(`action-card-${id}`);
  if (!card) return;
  card.classList.toggle('open');
}

window.renderBrief       = renderBrief;
window.toggleBriefDetail = toggleBriefDetail;
window.toggleSigDet      = toggleSigDet;
window.toggleInsightFull = toggleInsightFull;
