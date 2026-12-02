// Shared custom SVG icon set. No emoji, no external assets.
// Usage: icon('name') returns an inline <svg>; paintIcons() fills [data-icon] slots.

export const ICONS = {
  // --- brand / dynamite ---
  dynamite: '<g transform="rotate(-35 12 12.5) translate(0.4,2.2)"><rect x="5" y="7" width="14" height="8.5" rx="2.2" fill="#ff5c35" stroke="#7a1f0a" stroke-width="1.4"/><rect x="8" y="7" width="2" height="8.5" fill="#ffd166"/><rect x="14" y="7" width="2" height="8.5" fill="#ffd166"/><path d="M19 10c4-1.5 3-6.5 1-7.5" fill="none" stroke="#ffd166" stroke-width="1.6" stroke-linecap="round"/><circle cx="20.5" cy="2" r="2.2" fill="#ffd166"/><circle cx="20.5" cy="2" r="3.6" fill="#ffd166" opacity=".25"/></g>',
  boom: '<path d="M12 2l1.6 4.6 4.4-2.1-2.1 4.4 4.6 1.6-4.6 1.6 2.1 4.4-4.4-2.1-1.6 4.6-1.6-4.6-4.4 2.1 2.1-4.4-4.6-1.6 4.6-1.6-2.1-4.4 4.4 2.1Z" fill="#ff8a3d" stroke="#7a1f0a" stroke-width="1.2" stroke-linejoin="round"/>',
  spark: '<path d="M12 3l1.2 4 3.8-1.8-1.8 3.8 4 1.2-4 1.2 1.8 3.8-3.8-1.8-1.2 4-1.2-4-3.8 1.8 1.8-3.8-4-1.2 4-1.2-1.8-3.8 3.8 1.8Z" fill="#ffd166"/>',

  // --- ui ---
  'volume-on': '<path d="M4 9h3l4-4v14l-4-4H4Z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M17.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  'volume-off': '<path d="M4 9h3l4-4v14l-4-4H4Z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 15V6a2 2 0 0 1 2-2h9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  close: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  play: '<path d="M7 5.5v13l11-6.5Z" fill="currentColor"/>',
  edit: '<path d="M4 20h4l10-10-4-4L4 16Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 7l4 4" stroke="currentColor" stroke-width="1.8"/>',
  trash: '<path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  warning: '<path d="M12 3l9 16H3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 9v4M12 16h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  link: '<path d="M10 14a4 4 0 0 1 0-5.6l2-2a4 4 0 0 1 5.6 5.6l-1 1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M14 10a4 4 0 0 1 0 5.6l-2 2a4 4 0 0 1-5.6-5.6l1-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  lock: '<rect x="6" y="11" width="12" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  unlock: '<rect x="6" y="11" width="12" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 8 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  bot: '<rect x="6" y="8" width="12" height="10" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 4v4M8 12h.01M16 12h.01M9 15h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  signal: '<path d="M3 17l4-4 3 3 5-6 6 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="3" cy="17" r="1.2" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3.5 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  lightbulb: '<path d="M9 18h6M10 21h4M8 11a4 4 0 1 1 8 0c0 1.6-.9 2.6-2 3.4V16H10v-1.6C8.9 13.6 8 12.6 8 11Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  cross: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.1" fill="currentColor"/>',
  trophy: '<path d="M7 4h10v3a5 5 0 0 1-10 0Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 0-3 3M10 12v3M14 12v3M7 18h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  sparkles: '<path d="M12 3l1 3.5 3.5 1-3.5 1-1 3.5-1-3.5-3.5-1 3.5-1ZM19 13l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7ZM5 14l.6 2 2 .6-2 .6-.6 2-.6-2-2-.6 2-.6Z" fill="currentColor"/>',
  lightning: '<path d="M13 2L5 13h6l-1 9 9-12h-6l1-8Z" fill="currentColor"/>',
  palette: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.5" cy="9" r="1.4" fill="currentColor"/><circle cx="12" cy="7.5" r="1.4" fill="currentColor"/><circle cx="15.5" cy="9" r="1.4" fill="currentColor"/><circle cx="9.5" cy="13.5" r="1.4" fill="currentColor"/><circle cx="13" cy="14" r="1.4" fill="currentColor"/>',
  rocket: '<path d="M12 3c3 2 5 6 5 10l-2 2-3 1-3-1-2-2c0-4 2-8 5-10Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="11" r="1.6" fill="currentColor"/><path d="M7 15l-3 3 4-1M17 15l3 3-4-1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="18" r="1" fill="currentColor"/>',
  tv: '<rect x="3" y="6" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 21h6M12 18v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  users: '<circle cx="8" cy="9" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 19c0-2.8 2.2-5 5-5s5 2.2 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="17" cy="9" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15 14.5c2.5.4 4.5 2.4 4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  save: '<path d="M5 4h11l3 3v13H5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 4v5h8V4M8 14h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  ghost: '<path d="M7 12c0-4 2.2-7 5-7s5 3 5 7v7l-2-1.5-1.5 1.5-1.5-1.5-1.5 1.5L9 17.5 7 19Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="10" cy="12" r="1" fill="currentColor"/><circle cx="14" cy="12" r="1" fill="currentColor"/>',
  boot: '<path d="M5 14l2-7h4l1 4h4l3 3v3H5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 7V4M11 7V4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  skip: '<path d="M5 6l8 6-8 6ZM13 6l8 6-8 6Z" fill="currentColor"/>',
  refresh: '<path d="M20 7v5h-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 17v-5h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.5 8.5A7 7 0 0 1 19 9.5M17.5 15.5A7 7 0 0 1 5 14.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  flag: '<path d="M6 4v16M6 4h10l-2 4 2 4H6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  party: '<path d="M4 20l6-16 4 10 6-4-4 10Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="18" cy="5" r="1" fill="currentColor"/><circle cx="20" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="7" r="1" fill="currentColor"/>',
  couch: '<path d="M4 14v-3a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v3M14 14v-3a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v3M3 14h18v4H3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  keypad: '<rect x="5" y="5" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 9h.01M12 9h.01M15 9h.01M9 12h.01M12 12h.01M15 12h.01M9 15h.01M12 15h.01M15 15h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  brain: '<path d="M9 5a3 3 0 0 0-3 3 3 3 0 0 0-1 5 3 3 0 0 0 2 4 3 3 0 0 0 4 1M15 5a3 3 0 0 1 3 3 3 3 0 0 1 1 5 3 3 0 0 1-2 4 3 3 0 0 1-4 1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9 5v13M15 5v13M9 9h6M9 13h6M9 17h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  globe: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  film: '<rect x="4" y="6" width="16" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 9h16M4 15h16M8 6v3M12 6v3M16 6v3M8 15v3M12 15v3M16 15v3" stroke="currentColor" stroke-width="1.4"/>',
  paw: '<circle cx="8" cy="9" r="2" fill="currentColor"/><circle cx="16" cy="9" r="2" fill="currentColor"/><circle cx="6" cy="14" r="1.7" fill="currentColor"/><circle cx="18" cy="14" r="1.7" fill="currentColor"/><ellipse cx="12" cy="16" rx="4" ry="3" fill="currentColor"/>',
  headphones: '<path d="M4 12a8 8 0 0 1 16 0" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="12" width="4" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="17" y="12" width="4" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  gamepad: '<rect x="3" y="8" width="18" height="10" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11v4M6 13h4M16 12h.01M18 14h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  pizza: '<path d="M12 3l9 17H3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="10" cy="12" r="1.4" fill="currentColor"/><circle cx="14" cy="15" r="1.4" fill="currentColor"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.5" cy="16" r="1" fill="currentColor"/><circle cx="13" cy="14" r="1" fill="currentColor"/>',
  music: '<path d="M9 17V6l11-2v11M9 17a2 2 0 1 1-2-2 2 2 0 0 1 2 2ZM20 15a2 2 0 1 1-2-2 2 2 0 0 1 2 2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  book: '<path d="M5 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H5ZM19 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  crown: '<path d="M4 18h16l-1-9-4 3-3-5-3 5-4-3-1 9Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" fill="currentColor"/>',
  target: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  camera: '<rect x="4" y="7" width="16" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="13" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 7l1-2h4l1 2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  search: '<circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  gear: '<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  home: '<path d="M4 11l8-7 8 7v9H5v-9Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 20v-6h4v6" stroke="currentColor" stroke-width="1.8"/>',
  back: '<path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  info: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 10v6M12 7h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  help: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9.5 9a2.5 2.5 0 0 1 4.5 1.5c0 1.5-2 2-2 3.5M12 17h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  numbers: '<rect x="5" y="5" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 9h6M12 9v6M9 15h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
};

// game cover aliases
ICONS.science = ICONS.flask;
ICONS.world = ICONS.globe;
ICONS.movies = ICONS.film;
ICONS.animals = ICONS.paw;
ICONS.custom = ICONS.palette;

export function icon(name, { className = '', title = '' } = {}) {
  const markup = ICONS[name] || ICONS.info || '';
  const cls = ['icon', className].filter(Boolean).join(' ');
  const titleTag = title ? `<title>${escapeHtml(title)}</title>` : '';
  return `<svg class="${cls}" viewBox="0 0 24 24" overflow="visible" aria-hidden="${title ? 'false' : 'true'}" focusable="false">${titleTag}${markup}</svg>`;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function paintIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => {
    const name = el.dataset.icon;
    if (!name) return;
    el.innerHTML = icon(name, { className: el.dataset.iconClass || '' });
  });
}

// auto-paint on load
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => paintIcons());
  } else {
    paintIcons();
  }
}