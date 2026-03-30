/**
 * main.js — 应用入口：初始化数据并挂载所有视图
 */

(async function boot() {
  // Step 1: 初始化路由器（导航 + 时钟）
  Router.init();

  // Step 2: 加载数据
  const data = await initData();

  // Step 3: 更新 footer 状态
  const dotData = document.getElementById('dot-data');
  const footerUpdated = document.getElementById('footer-updated');
  const dotIntent = document.getElementById('dot-intent');
  const footerIntent = document.getElementById('footer-intent');

  if (data.brief) {
    if (dotData) dotData.classList.add('ok');
    if (footerUpdated) footerUpdated.textContent = `数据已加载 · ${data.brief.meta?.date || ''}`;
  } else {
    if (footerUpdated) footerUpdated.textContent = '数据加载失败';
  }

  // Step 4: 更新 sidebar badge（intent badge = week）
  const now = new Date();
  const week = Math.ceil((now - new Date(now.getFullYear(), 0, 1)) / 604800000);
  const badgeIntent = document.getElementById('badge-intent');
  if (badgeIntent) badgeIntent.textContent = `W${week}`;

  if (dotIntent) {
    dotIntent.classList.add('ok');
    if (footerIntent) footerIntent.textContent = '意图模型已加载';
  }

  // Step 5: 更新顶栏周期
  const topbarPeriod = document.getElementById('topbar-period');
  if (topbarPeriod) topbarPeriod.textContent = `2026 · W${week}`;

  // Step 6: 更新监管雷达 badge
  const badgeReg = document.getElementById('badge-reg');
  if (badgeReg && data.competitors?.regulatory) {
    const redCount = data.competitors.regulatory.filter(r => r.level === 'RED').length;
    badgeReg.textContent = String(redCount);
    if (redCount > 0) badgeReg.style.background = 'var(--red-bg)', badgeReg.style.color = 'var(--red)';
  }

  // Step 7: 渲染当前视图（首屏）和预渲染关键视图
  renderBrief();
  renderIntent();
  renderCompetitors();
  renderAIMatrix();
  renderRegulatory();
  renderAIRadar();
  renderVCRadar();
  renderResearch();

  // Step 8: 路由 nav 绑定视图渲染（已在 Router 中处理，但需保证每次切换后激活状态正确）
  console.log('✅ 参谋台启动完成', {
    views: 8,
    data: Object.keys(data).filter(k => !!data[k]).length + '/6',
    week: `W${week}`
  });
})();
