/**
 * views/intent.js — 意图模型视图（v2 — 从 intent.json 动态加载）
 * 本质：CEO 每周打开第一件事 = 明确本周"正在追问什么"，不是读新闻
 * 信息层级：① 活跃决策窗口（置顶 · 最高紧迫度）→ ② 5个核心关注点（折叠）→ ③ 更新提示
 */
function renderIntent() {
  const el = document.getElementById('view-intent');
  const raw = window.CEOData.intent;
  const { wlTag, formatDate, escapeHtml } = window.CEOHelpers;

  // 兼容：如果 intent.json 未加载，回退到 brief.json 的 meta
  const data = raw || {};
  const meta = data.meta || {};
  const focusItems = data.focus_items || [];
  const windows    = data.decision_windows || [];

  const colorMap = {
    red:    'var(--red)',
    orange: 'var(--orange)',
    yellow: 'var(--yellow)',
    green:  'var(--accent)',
  };

  // ─────────────────────────────────────────────
  // SECTION 0 — 活跃决策窗口（置顶！最高信息密度）
  // ─────────────────────────────────────────────
  let windowsHtml = '';
  if (windows.length) {
    const redCount = windows.filter(w => w.urgency === 'red').length;
    windowsHtml = `
      <div style="margin-bottom:24px">
        <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:var(--red);margin-bottom:10px;display:flex;align-items:center;gap:8px">
          活跃决策窗口
          <span style="font-size:9px;background:rgba(239,68,68,0.12);color:var(--red);padding:1px 6px;border-radius:3px;font-family:var(--font-mono);font-weight:700">🔴×${redCount}</span>
          <div style="flex:1;height:1px;background:rgba(239,68,68,0.2)"></div>
        </div>
        <table style="width:100%;border-collapse:collapse">
          <thead>
            <tr style="border-bottom:1px solid var(--border2)">
              <th style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700;padding:4px 8px;text-align:left">事项</th>
              <th style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700;padding:4px 8px;text-align:left;width:120px">截止时间</th>
              <th style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700;padding:4px 8px;text-align:left">不处理的代价</th>
              <th style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700;padding:4px 8px;text-align:left;width:60px">主线</th>
            </tr>
          </thead>
          <tbody>
    `;
    windows.forEach(w => {
      const clr = colorMap[w.urgency] || 'var(--fg4)';
      windowsHtml += `
        <tr data-wl="${escapeHtml(w.workline || '')}" style="border-bottom:1px solid var(--border)">
          <td style="font-size:12px;font-weight:600;color:var(--fg);padding:8px 8px">${escapeHtml(w.item || '')}</td>
          <td style="padding:8px 8px"><span style="color:${clr};font-family:var(--font-mono);font-size:11px;font-weight:700">${escapeHtml(w.deadline || '')}</span></td>
          <td style="font-size:11px;color:var(--fg3);padding:8px 8px">${escapeHtml(w.cost || '')}</td>
          <td style="padding:8px 8px">${wlTag(w.workline)}</td>
        </tr>
      `;
    });
    windowsHtml += `</tbody></table></div>`;
  }

  // ─────────────────────────────────────────────
  // SECTION 1 — 5个核心关注点（折叠式卡片）
  // ─────────────────────────────────────────────
  let focusHtml = `
    <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:var(--fg4);margin-bottom:12px;display:flex;align-items:center;gap:8px">
      本周核心关注点
      <span style="font-size:10px;color:var(--fg4);font-weight:400">· ${focusItems.length}项</span>
      <div style="flex:1;height:1px;background:var(--border)"></div>
    </div>
    <div style="display:grid;gap:8px;margin-bottom:24px">
  `;

  focusItems.forEach((item, i) => {
    const cardId = `intent-card-${item.id || i}`;
    focusHtml += `
      <div class="exp-card" style="background:var(--card);border:1px solid var(--border);border-radius:8px;overflow:hidden"
           id="${cardId}" onclick="toggleIntentCard('${item.id || i}')">
        <!-- 折叠头 -->
        <div style="padding:12px 16px;display:flex;align-items:center;gap:10px">
          <span style="font-size:10px;font-weight:700;font-family:var(--font-mono);color:var(--fg4);flex-shrink:0">关注 ${String(item.id || (i+1)).padStart(2,'0')}</span>
          <div style="flex:1">
            <div style="font-size:13px;font-weight:600;color:var(--fg);line-height:1.4">${escapeHtml(item.title || '')}</div>
            <div style="margin-top:3px">${wlTag(item.workline || '')}</div>
          </div>
          <div class="exp-chevron">
            <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5"
                 width="10" height="10"><path d="M3 2l4 3-4 3"/></svg>
          </div>
        </div>

        <!-- 展开内容 (exp-body) -->
        <div class="exp-body" style="border-top:1px solid transparent;padding:0 16px">
          <div style="padding:12px 0">
            ${item.hypothesis ? `
            <div style="margin-bottom:8px">
              <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--fg4);font-weight:700;margin-bottom:4px">当前假设</div>
              <div style="font-size:12px;color:var(--fg2);line-height:1.65">${escapeHtml(item.hypothesis)}</div>
            </div>` : ''}
            ${item.upgrade_condition ? `
            <div style="background:var(--bg3);border-radius:5px;padding:8px 12px;border-left:2px solid var(--orange);margin-bottom:8px">
              <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.5px;color:var(--orange);font-weight:700;margin-bottom:3px">升级条件</div>
              <div style="font-size:11px;color:var(--fg2);line-height:1.6">${escapeHtml(item.upgrade_condition)}</div>
            </div>` : ''}
            ${item.decision_window ? `
            <div style="display:flex;align-items:flex-start;gap:6px;padding:6px 10px;background:var(--bg3);border-radius:5px">
              <span style="font-size:9px;font-weight:700;text-transform:uppercase;color:var(--fg4);white-space:nowrap;padding-top:1px">窗口</span>
              <span style="font-size:11px;color:var(--fg3);line-height:1.5">${escapeHtml(item.decision_window)}</span>
            </div>` : ''}
          </div>
        </div>

        <!-- exp-hint 提示 -->
        <div class="exp-hint" style="margin-top:0">
          <span class="exp-hint-label-open">展开假设与条件</span>
          <span class="exp-hint-label-close">收起</span>
          <span class="exp-hint-icon"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" width="8" height="8"><path d="M2 3l3 4 3-4"/></svg></span>
        </div>
      </div>
    `;
  });
  focusHtml += `</div>`;

  // ─────────────────────────────────────────────
  // 拼装
  // ─────────────────────────────────────────────
  el.innerHTML = `
    <div class="page-header">
      <span class="page-title">意图模型</span>
      <span class="page-sub">${escapeHtml(meta.period || '')} · ${escapeHtml(meta.date || '')}</span>
      <span class="page-meta" style="margin-left:auto">${escapeHtml(meta.update_cycle || '每周一更新')}</span>
    </div>

    <div style="background:var(--accent-bg);border:1px solid var(--accent-border);border-radius:6px;padding:10px 14px;margin-bottom:20px;font-size:11px;color:var(--accent)">
      ⚡ 意图模型是所有分析的起点——先确认本周"正在追问什么"，再进入具体数据
    </div>

    ${windowsHtml}
    ${focusHtml}

    <!-- 更新提示（降级展示） -->
    <div style="margin-top:8px">
      <details style="background:var(--bg3);border:1px solid var(--border2);border-radius:6px;padding:10px 14px">
        <summary style="font-size:10px;color:var(--fg4);cursor:pointer;user-select:none">每周一快捷更新提示词（点击展开）</summary>
        <div style="background:var(--bg2);border-radius:4px;padding:10px 12px;font-family:var(--font-mono);font-size:10px;color:var(--fg2);line-height:1.8;border:1px solid var(--border);margin-top:8px">
          更新意图模型 intent.json：<br>
          - 本周重点关注：[用1-2句话说当下最紧迫的3-5件事]<br>
          - 活跃决策窗口：[截止日期 · 代价]<br>
          - 上周关注点是否有结论：[有/无]<br>
          - 本周几号：[填写]
        </div>
      </details>
    </div>
  `;
}

function toggleIntentCard(id) {
  const card  = document.getElementById(`intent-card-${id}`);
  const arrow = document.getElementById(`intent-arrow-${id}`);
  if (!card) return;
  const open = card.style.display !== 'none';
  card.style.display = open ? 'none' : 'block';
  if (arrow) arrow.style.transform = open ? '' : 'rotate(90deg)';
}

window.renderIntent      = renderIntent;
window.toggleIntentCard  = toggleIntentCard;
