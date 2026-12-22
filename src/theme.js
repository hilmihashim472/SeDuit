const KEY = 'seduit.theme';
export const readTheme = () => { try { return localStorage.getItem(KEY) || 'auto'; } catch { return 'auto'; } };

/** 'auto' follows the phone. The colour of the phone's own top bar goes along. */
export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'auto') delete root.dataset.theme; else root.dataset.theme = theme;
  for (const m of document.querySelectorAll('meta[name=theme-color]')) {
    m.dataset.own ??= m.content;
    m.content = theme === 'auto' ? m.dataset.own : theme === 'dark' ? '#0f5f52' : '#5fd6b8';
  }
}
export function saveTheme(theme) {
  try { theme === 'auto' ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, theme); } catch { /* it still applies until closed */ }
  applyTheme(theme);
}
