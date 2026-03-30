/**
 * views/research.js — 论文追踪视图
 * 字段：data.papers，每篇有 detail.three_way, detail.core_finding, urgency_level
 */
function renderResearch() {
  const el = document.getElementById('view-research');
  const data = window.CEOData.research;
  const { wlTag, confBadge, escapeHtml, formatDate } = window.CEOHelpers;

  if (!data) {
    el.innerHTML = `<div class="empty-state"><p class="empty-state-msg">数据加载失败</p></div>`;
    return;
  }

  const papers = data.papers || [];
  const meta   = data.meta   || {};

  // Stats
  const urgent    = papers.filter(p => (p.urgency_level ?? 9) <= 0).length;
  const highQuant = papers.filter(p => p.relevance_quant >= 3).length;
  const highAI    = papers.filter(p => p.relevance_ai >= 3).length;
  const highVC    = papers.filter(p => p.relevance_vc >= 3).length;

  // urgency styling
  const urgStyle = [
    { label: '立即跟进', color: 'var(--red)',    bg: 'var(--red-bg)',    border: 'var(--red-border)' },
    { label: '本月内',   color: 'var(--orange)', bg: 'var(--orange-bg)', border: 'rgba(245,158,11,0.3)' },
    { label: '本季度',   color: 'var(--yellow)', bg: 'var(--yellow-bg)', border: 'rgba(234,179,8,0.3)' },
    { label: '持续关注', color: 'var(--fg4)',    bg: 'var(--bg3)',       border: 'var(--border2)' },
  ];
  function urgTag(level) {
    const s = urgStyle[level ?? 3] || urgStyle[3];
    return `<span style="font-size:10px;font-weight:800;font-family:var(--font-mono);padding:2px 7px;border-radius:3px;background:${s.bg};color:${s.color};border:1px solid ${s.border}">${s.label}</span>`;
  }

  // Relevance dots
  function relDots(score, color) {
    return Array.from({length: 3}, (_, i) =>
      `<span style="width:6px;height:6px;border-radius:50%;background:${i < score ? color : 'var(--border2)'};display:inline-block"></span>`
    ).join('');
  }

  let html = `
    <div class="page-header">
      <span class="page-title">论文追踪</span>
      <span class="page-sub">${escapeHtml(meta.update_cycle || '')} · 三轴相关度标注</span>
      <span class="page-meta" style="margin-left:auto">更新 ${escapeHtml(meta.last_updated || '')}</span>
    </div>

    <!-- Stats row -->
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:24px">
      <div style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:14px 16px">
        <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);margin-bottom:4px">追踪论文</div>
        <div style="font-size:22px;font-weight:800;font-family:var(--font-mono);color:var(--fg)">${papers.length}</div>
        <div style="font-size:10px;color:var(--fg4)">本期</div>
      </div>
      <div style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:14px 16px">
        <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);margin-bottom:4px">立即跟进</div>
        <div style="font-size:22px;font-weight:800;font-family:var(--font-mono);color:var(--red)">${urgent}</div>
        <div style="font-size:10px;color:var(--fg4)">高优先级</div>
      </div>
      <div style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:14px 16px">
        <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);margin-bottom:4px">相关度分布</div>
        <div style="display:flex;gap:8px;margin-top:4px;align-items:center">
          <span style="font-size:10px;color:var(--accent)">量化×${highQuant}</span>
          <span style="font-size:10px;color:var(--blue)">AI×${highAI}</span>
          <span style="font-size:10px;color:var(--purple)">VC×${highVC}</span>
        </div>
        <div style="font-size:10px;color:var(--fg4);margin-top:2px">高相关（3分）</div>
      </div>
      <div style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:14px 16px">
        <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);margin-bottom:4px">三轴说明</div>
        <div style="font-size:10px;color:var(--fg3);line-height:1.6">量化主业 / AI研究 / 创投判断<br>0=无关 · 1=低 · 2=中 · 3=高</div>
      </div>
    </div>
  `;

  // Group by urgency_level
  const byLevel = { 0: [], 1: [], 2: [], 3: [] };
  papers.forEach(p => {
    const l = p.urgency_level ?? 3;
    if (!byLevel[l]) byLevel[l] = [];
    byLevel[l].push(p);
  });

  const levelMeta = [
    { key: 0, title: '立即跟进', color: 'var(--red)' },
    { key: 1, title: '本月内评估', color: 'var(--orange)' },
    { key: 2, title: '本季度', color: 'var(--yellow)' },
    { key: 3, title: '持续关注', color: 'var(--fg4)' },
  ];

  levelMeta.forEach(lm => {
    const group = byLevel[lm.key];
    if (!group || !group.length) return;

    html += `
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;${lm.key > 0 ? 'margin-top:28px;' : ''}">
        <span style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:${lm.color}">${lm.title}</span>
        <span style="font-size:10px;color:var(--fg4)">${group.length}篇</span>
        <div style="flex:1;height:1px;background:var(--border)"></div>
      </div>
      <div style="display:grid;gap:12px">
    `;

    group.forEach(paper => {
      const det = paper.detail || {};
      const tw  = det.three_way || [];
      const detId = `res-det-${paper.id}`;
      const trl = paper.trl;

      html += `
        <div class="exp-card" style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:16px 16px 0"
             onclick="toggleResDet('${paper.id}')" id="res-card-${paper.id}">

          <!-- Head -->
          <div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:10px">
            <div style="flex:1">
              <div style="font-size:13px;font-weight:700;color:var(--fg);line-height:1.4;margin-bottom:4px">${escapeHtml(paper.short_title || paper.title || '')}</div>
              <div style="font-size:10px;color:var(--fg4);margin-bottom:6px;font-family:var(--font-mono)">
                ${escapeHtml(paper.venue || '')} · ${escapeHtml(paper.authors || '')} · ${formatDate(paper.date)}
              </div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                ${urgTag(lm.key)}
                ${trl !== undefined ? `<span style="font-size:9px;font-family:var(--font-mono);padding:1px 5px;border-radius:3px;background:var(--bg3);color:var(--fg3);border:1px solid var(--border2)" title="技术成熟度 TRL 1-9">TRL ${trl}</span>` : ''}
                ${paper.verified ? '<span style="font-size:9px;color:var(--accent);font-family:var(--font-mono)">✓已核实</span>' : '<span style="font-size:9px;color:var(--orange);font-family:var(--font-mono)">待核实</span>'}
              </div>
            </div>
            <!-- 三轴相关度 -->
            <div style="text-align:center;flex-shrink:0;display:flex;flex-direction:column;gap:4px;min-width:60px">
              <div style="display:flex;align-items:center;gap:4px;justify-content:flex-end">
                <span style="font-size:9px;color:var(--accent)">量化</span>
                <div style="display:flex;gap:2px">${relDots(paper.relevance_quant, 'var(--accent)')}</div>
              </div>
              <div style="display:flex;align-items:center;gap:4px;justify-content:flex-end">
                <span style="font-size:9px;color:var(--blue)">AI</span>
                <div style="display:flex;gap:2px">${relDots(paper.relevance_ai, 'var(--blue)')}</div>
              </div>
              <div style="display:flex;align-items:center;gap:4px;justify-content:flex-end">
                <span style="font-size:9px;color:var(--purple)">VC</span>
                <div style="display:flex;gap:2px">${relDots(paper.relevance_vc, 'var(--purple)')}</div>
              </div>
            </div>
          </div>

          <!-- Insight summary — 默认2行截断 -->
          <div style="font-size:12px;color:var(--fg2);line-height:1.65;margin-bottom:10px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden"
               id="res-summary-${paper.id}">${escapeHtml(paper.insight || '')}</div>

          <!-- Action needed -->
          ${paper.action ? `
          <div style="background:rgba(34,197,94,0.06);border:1px solid rgba(34,197,94,0.2);border-radius:5px;padding:8px 12px;margin-bottom:10px">
            <span style="font-size:9px;font-weight:800;text-transform:uppercase;color:var(--accent)">建议行动 → </span>
            <span style="font-size:12px;color:var(--fg)">${escapeHtml(paper.action)}</span>
          </div>` : ''}

          <!-- Expandable (exp-body for animation) -->
          <div class="exp-body" id="${detId}" style="padding-top:2px">
            <div style="padding-top:10px;border-top:1px solid var(--border)">

              ${det.core_finding ? `
              <div style="margin-bottom:12px">
                <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700;margin-bottom:6px">核心发现</div>
                <p style="font-size:12px;color:var(--fg2);line-height:1.65">${escapeHtml(det.core_finding)}</p>
              </div>` : ''}

              ${tw.length ? `
              <div style="margin-bottom:12px">
                <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700;margin-bottom:6px">三轴分析</div>
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
                  ${tw.map(t => {
                    const colMap = { '量化策略':'var(--accent)', 'iQuestLab AI研究':'var(--blue)', '创投判断':'var(--purple)' };
                    const c = colMap[t.dim] || 'var(--fg3)';
                    return `<div style="background:var(--bg3);border-radius:5px;padding:10px 12px;border-top:2px solid ${c}">
                      <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.3px;color:${c};margin-bottom:4px">${escapeHtml(t.dim)}</div>
                      <div style="font-size:10px;color:var(--fg4);margin-bottom:4px">相关度：${escapeHtml(t.rel)}</div>
                      <div style="font-size:11px;color:var(--fg2);line-height:1.5">${escapeHtml(t.detail)}</div>
                    </div>`;
                  }).join('')}
                </div>
              </div>` : ''}

              ${det.competitor_signal ? `
              <div style="background:rgba(167,139,250,0.06);border:1px solid rgba(167,139,250,0.2);border-radius:5px;padding:8px 12px;margin-bottom:8px">
                <div style="font-size:9px;font-weight:700;text-transform:uppercase;color:var(--purple);margin-bottom:3px">竞对信号</div>
                <div style="font-size:11px;color:var(--fg2);line-height:1.6">${escapeHtml(det.competitor_signal)}</div>
              </div>` : ''}

              ${det.follow_up ? `
              <div style="background:var(--bg3);border-radius:5px;padding:8px 12px;border-left:2px solid var(--orange)">
                <div style="font-size:9px;font-weight:700;text-transform:uppercase;color:var(--orange);margin-bottom:3px">待跟进问题</div>
                <div style="font-size:11px;color:var(--fg2);line-height:1.6">${escapeHtml(det.follow_up)}</div>
              </div>` : ''}
            </div>
          </div>

          <!-- Footer (exp-hint) -->
          <div class="exp-hint" style="margin-top:10px">
            <span style="font-size:10px;color:var(--fg4);font-family:var(--font-mono);margin-right:auto">${escapeHtml(paper.venue || '')} · ${formatDate(paper.date)}</span>
            <span class="exp-hint-label-open">展开分析</span>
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

function toggleResDet(id) {
  const card = document.getElementById(`res-card-${id}`);
  if (!card) return;
  card.classList.toggle('open');
}

// legacy compat
function toggleResearch(id) { toggleResDet(id); }

window.renderResearch  = renderResearch;
window.toggleResearch  = toggleResearch;
window.toggleResDet    = toggleResDet;
