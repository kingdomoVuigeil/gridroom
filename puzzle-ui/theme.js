// Set the palette before loading the stylesheet to avoid a bright first frame.
(() => {
  const key = 'gridroom.word-games.theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const light = meta.content;
  const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>';
  const moon = '<path d="M20.9 13A9 9 0 0 1 11 3.1a9 9 0 1 0 9.9 9.9Z"/>';
  let mode;
  try { mode = localStorage.getItem(key); } catch {}
  function apply() {
    const dark = mode === 'dark' || (mode !== 'light' && system.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    root.style.colorScheme = root.dataset.theme;
    meta.content = dark ? meta.dataset.dark : light;
    const button = document.getElementById('themeButton');
    if (!button) return;
    button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    button.setAttribute('aria-label', button.title);
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24">' + (dark ? sun : moon) + '</svg>';
  }
  apply();
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.getElementById('themeButton').onclick = e => {
      mode = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, mode); } catch {}
      apply();
      if (e.detail) e.currentTarget.blur();
    };
  });
  system.addEventListener?.('change', apply);
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) { mode = e.newValue; apply(); }
  });
})();
