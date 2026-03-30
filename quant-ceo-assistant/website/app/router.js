/**
 * router.js — 视图路由器
 */
// ── Theme toggle ──
function toggleTheme() {
  const doc  = document.documentElement;
  const isLight = doc.dataset.theme === 'light';
  const next = isLight ? 'dark' : 'light';
  doc.dataset.theme = next;
  try { localStorage.setItem('ceo-theme', next); } catch(e) {}
  updateThemeIcon(next);
}

function updateThemeIcon(theme) {
  const moon = document.getElementById('theme-icon-moon');
  const sun  = document.getElementById('theme-icon-sun');
  if (moon) moon.style.opacity = theme === 'light' ? '0.3' : '1';
  if (sun)  sun.style.opacity  = theme === 'light' ? '1'   : '0.3';
}

function initTheme() {
  let saved = 'dark';
  try { saved = localStorage.getItem('ceo-theme') || 'dark'; } catch(e) {}
  document.documentElement.dataset.theme = saved;
  updateThemeIcon(saved);
}

window.toggleTheme = toggleTheme;

// ── Router ──
window.Router = {
  currentView: 'brief',

  init() {
    // Apply saved theme first
    initTheme();

    // Nav item click
    document.querySelectorAll('.s-item[data-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        this.navigate(view);
      });
    });

    // WL filter chips
    document.querySelectorAll('.wl-chip').forEach(c => {
      c.addEventListener('click', () => {
        const wl = c.dataset.wl;
        window.applyWLFilter(wl);
      });
    });
    document.querySelectorAll('.wl-chip-all').forEach(c => {
      c.addEventListener('click', () => window.applyWLFilter('all'));
    });

    // Clock
    this.startClock();
  },

  navigate(viewName) {
    // Deactivate old
    document.querySelectorAll('.s-item').forEach(i => i.classList.remove('active'));
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

    // Activate new
    const btn = document.querySelector(`.s-item[data-view="${viewName}"]`);
    const viewEl = document.getElementById(`view-${viewName}`);
    if (btn) btn.classList.add('active');
    if (viewEl) viewEl.classList.add('active');

    this.currentView = viewName;

    // Re-apply WL filter
    if (window.activeWL !== 'all') {
      setTimeout(() => window.applyWLFilter(window.activeWL), 50);
    }
  },

  startClock() {
    const el = document.getElementById('clock');
    const update = () => {
      const now = new Date();
      const pad = n => String(n).padStart(2, '0');
      const week = Math.ceil((now - new Date(now.getFullYear(), 0, 1)) / 604800000);
      el.textContent = `${now.getFullYear()}/${pad(now.getMonth()+1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} · W${week}`;
    };
    update();
    setInterval(update, 1000);
  }
};
