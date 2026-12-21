/* Gulit global theme preference: dark by default, saved per browser. */
(() => {
  const KEY = 'gulit_theme_preference_v1';
  let saved = 'dark';
  try { saved = localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'; } catch (_) {}
  const apply = (theme) => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const button = document.querySelector('[data-theme-toggle]');
    if (button) {
      button.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
      button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      button.setAttribute('aria-pressed', String(theme === 'dark'));
    }
  };
  apply(saved);
  const mount = () => {
    let button = document.querySelector('[data-theme-toggle]');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'theme-toggle';
      button.dataset.themeToggle = '';
      button.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem(KEY, next); } catch (_) {}
        apply(next);
      });
      const host = document.querySelector('.header-menu-content') || document.querySelector('.header-main') || document.querySelector('.auth-shell') || document.body;
      if (host.classList.contains('header-menu-content') || host.classList.contains('header-main')) host.appendChild(button);
      else document.body.appendChild(button);
    }
    apply(document.documentElement.dataset.theme || saved);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
