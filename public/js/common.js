import { AVATARS, AVATAR_IDS, getAvatar } from '/shared/avatars.js';
import { icon, paintIcons, ICONS } from './icons.js';

// i18n stub: keeps existing t() calls working; actual translation handled by Google Translate
export const t = (_key, fallback = '') => fallback || _key;
export const getLang = () => document.documentElement.lang || 'en';
export const setLang = () => {};
export const applyI18n = () => {};

/* ----------------------------- tiny helpers ----------------------------- */
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

export const formatNumber = (value) => new Intl.NumberFormat('en-US').format(Number(value) || 0);
export const randomOf = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function randomAvatarId() {
  return randomOf(AVATAR_IDS);
}

export function avatarHTML(id, extraClass = '') {
  const avatar = getAvatar(id);
  return `<span class="avatar ${extraClass}" style="background:${avatar.g}" aria-hidden="true"><img class="avatar-img" src="/avatar/${encodeURIComponent(avatar.id)}.svg" alt="${esc(avatar.name)}" loading="lazy" decoding="async"></span>`;
}

export function avatarName(id) {
  return getAvatar(id).name;
}

export const SHAPES = [
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 22.4 21H1.6L12 2.6Z"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.6 22.4 12 12 22.4 1.6 12 12 1.6Z"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="2.4"/></svg>'
];

export const answerClass = (index) => `ans-${Math.min(3, Math.max(0, index))}`;
export const shapeSVG = (index) => `<span class="shape">${SHAPES[Math.min(3, Math.max(0, index))]}</span>`;

export const COVER_THEMES = ['teal', 'blue', 'violet', 'lime', 'pink', 'indigo', 'orange', 'yellow', 'galaxy'];
export const themeClass = (theme) => `theme-${COVER_THEMES.includes(theme) ? theme : 'galaxy'}`;

/* ----------------------------- avatars picker ----------------------------- */
export function buildAvatarPicker(container, selectedId, onChange) {
  let selected = AVATAR_IDS.includes(selectedId) ? selectedId : randomAvatarId();
  container.innerHTML = AVATARS.map(
    (a) => `<button type="button" class="avatar-pick${a.id === selected ? ' is-selected' : ''}" data-avatar="${a.id}" aria-pressed="${a.id === selected}" title="${esc(a.name)}">
      <span class="avatar" style="background:${a.g}"><img class="avatar-img" src="/avatar/${encodeURIComponent(a.id)}.svg" alt="${esc(a.name)}" loading="lazy" decoding="async"></span>
      <small>${esc(a.name)}</small>
    </button>`
  ).join('');

  const paint = () => {
    $$('.avatar-pick', container).forEach((btn) => {
      const isSelected = btn.dataset.avatar === selected;
      btn.classList.toggle('is-selected', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  };

  container.addEventListener('click', (event) => {
    const button = event.target.closest('[data-avatar]');
    if (!button) return;
    selected = button.dataset.avatar;
    paint();
    sound.click();
    if (typeof onChange === 'function') onChange(selected);
  });

  return {
    get value() { return selected; },
    set(id) {
      if (AVATAR_IDS.includes(id)) selected = id;
      paint();
    }
  };
}

/* ----------------------------- sound ----------------------------- */
class BoomSound {
  constructor() {
    this.muted = false;
    try { this.muted = localStorage.getItem('boomlet:muted') === '1'; } catch { /* ignore */ }
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.lobbyTimer = null;
    this._lobbyActive = false;
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.5;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    try { localStorage.setItem('boomlet:muted', this.muted ? '1' : '0'); } catch { /* ignore */ }
    if (this.ctx && this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    if (this.muted) this.stopLobbyMusic();
    else if (this._lobbyActive) this.startLobbyMusic();
    syncSoundButtons();
  }

  toggle() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  tone(freq, { dur = 0.14, type = 'sine', vol = 0.12, delay = 0, to = null } = {}) {
    const ctx = this.unlock();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), start);
    if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + dur);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(start);
    osc.stop(start + dur + 0.04);
  }

  noise({ dur = 0.5, vol = 0.3, from = 1800, to = 150 } = {}) {
    const ctx = this.unlock();
    if (!ctx) return;
    const start = ctx.currentTime;
    const frames = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(start);
  }

  click() { this.tone(560, { dur: 0.06, type: 'triangle', vol: 0.07 }); }
  pop() { this.tone(380, { dur: 0.09, type: 'sine', vol: 0.09, to: 720 }); }
  join() {
    this.tone(392, { dur: 0.12, vol: 0.1 });
    this.tone(587, { dur: 0.16, vol: 0.1, delay: 0.1 });
    this.tone(784, { dur: 0.18, vol: 0.08, delay: 0.2 });
  }
  correct() {
    this.tone(523.25, { dur: 0.13, type: 'triangle', vol: 0.13 });
    this.tone(659.25, { dur: 0.13, type: 'triangle', vol: 0.13, delay: 0.09 });
    this.tone(783.99, { dur: 0.22, type: 'triangle', vol: 0.12, delay: 0.18 });
  }
  wrong() {
    this.tone(220, { dur: 0.22, type: 'sawtooth', vol: 0.08, to: 110 });
    this.tone(164, { dur: 0.3, type: 'sine', vol: 0.1, delay: 0.12, to: 82 });
  }
  tick() { this.tone(1080, { dur: 0.04, type: 'square', vol: 0.035 }); }
  spawn() {
    this.tone(280, { dur: 0.24, type: 'triangle', vol: 0.08, to: 980 });
    this.tone(1320, { dur: 0.1, type: 'sine', vol: 0.05, delay: 0.2 });
  }
  boom() {
    this.noise({ dur: 0.65, vol: 0.34, from: 2400, to: 90 });
    this.tone(120, { dur: 0.5, type: 'sine', vol: 0.26, to: 35 });
    this.tone(70, { dur: 0.7, type: 'triangle', vol: 0.2, to: 28 });
  }
  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => this.tone(freq, { dur: 0.3, type: 'triangle', vol: 0.11, delay: i * 0.12 }));
    this.tone(1567.98, { dur: 0.5, type: 'sine', vol: 0.07, delay: 0.5 });
  }

  startLobbyMusic() {
    this._lobbyActive = true;
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    if (this.lobbyTimer) return;
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 0.3;
    this.musicGain.connect(this.master);

    const schedule = () => {
      if (this.muted || !this.lobbyTimer) return;
      const start = ctx.currentTime + 0.08;
      const chords = [
        [261.63, 329.63, 392.00],
        [220.00, 261.63, 329.63],
        [174.61, 220.00, 261.63],
        [196.00, 246.94, 329.63]
      ];
      chords.forEach((chord, i) => {
        const t = start + i * 2;
        chord.forEach((freq) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.06, t + 0.35);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 2);
          osc.connect(g);
          g.connect(this.musicGain);
          osc.start(t);
          osc.stop(t + 2.05);
        });
        const arp = [chord[0], chord[1], chord[2], chord[1]];
        arp.forEach((freq, j) => {
          const tt = t + j * 0.5;
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.value = freq * 2;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, tt);
          g.gain.exponentialRampToValueAtTime(0.04, tt + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.42);
          osc.connect(g);
          g.connect(this.musicGain);
          osc.start(tt);
          osc.stop(tt + 0.48);
        });
      });
      const bass = [130.81, 110.00, 87.31, 98.00];
      bass.forEach((freq, i) => {
        const t = start + i * 2;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.1, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 2.05);
      });
    };

    schedule();
    this.lobbyTimer = window.setInterval(schedule, 8000);
  }

  stopLobbyMusic() {
    this._lobbyActive = false;
    if (this.lobbyTimer) {
      window.clearInterval(this.lobbyTimer);
      this.lobbyTimer = null;
    }
    if (this.musicGain) {
      try { this.musicGain.disconnect(); } catch { /* ignore */ }
      this.musicGain = null;
    }
  }
}

export const sound = new BoomSound();

export function syncSoundButtons() {
  $$('[data-sound-toggle]').forEach((button) => {
    button.innerHTML = sound.muted ? icon('volume-off') : icon('volume-on');
    button.title = sound.muted ? 'Turn sound on' : 'Turn sound off';
    button.setAttribute('aria-label', button.title);
    button.classList.toggle('is-muted', sound.muted);
  });
}

export function wireSound() {
  $$('[data-sound-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const muted = sound.toggle();
      if (!muted) sound.click();
    });
  });
  syncSoundButtons();
}

window.addEventListener('pointerdown', () => sound.unlock(), { once: true, passive: true });

/* ----------------------------- i18n (Google Translate) ----------------------------- */
function initGoogleTranslate() {
  if (window.__boomletGTranslate) return;
  window.__boomletGTranslate = true;

  // Container for Google widget (hidden, we drive it with our own button)
  const container = document.createElement('div');
  container.id = 'google_translate_element';
  container.style.cssText = 'position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;overflow:hidden;';
  document.body.appendChild(container);

  window.googleTranslateElementInit = () => {
    try {
      new window.google.translate.TranslateElement({
        pageLanguage: 'en',
        includedLanguages: 'en,es',
        autoDisplay: false,
        layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE
      }, 'google_translate_element');
    } catch { /* ignore */ }
  };

  const script = document.createElement('script');
  script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  script.async = true;
  document.head.appendChild(script);
}

function getGoogLang() {
  const m = document.cookie.match(/(?:^|;)\s*googtrans=\/en\/([^;]+)/);
  return m ? m[1] : 'en';
}

function setGoogLang(lang) {
  const val = `/en/${lang}`;
  document.cookie = `googtrans=${val};path=/`;
  document.cookie = `googtrans=${val};path=/;domain=${location.hostname}`;
  // Also try setting via combo if widget loaded
  const combo = document.querySelector('.goog-te-combo');
  if (combo) {
    combo.value = lang;
    combo.dispatchEvent(new Event('change'));
    syncLangButtons();
    return;
  }
  location.reload();
}

function ensureLangButtons() {
  document.querySelectorAll('[data-sound-toggle]').forEach((soundBtn) => {
    if (soundBtn.parentElement?.querySelector('[data-lang-toggle]')) return;
    const btn = document.createElement('button');
    btn.className = 'icon-btn lang-btn';
    btn.type = 'button';
    btn.dataset.langToggle = '';
    btn.setAttribute('aria-label', 'Language');
    soundBtn.insertAdjacentElement('beforebegin', btn);
  });
  syncLangButtons();
  wireLangToggle();
}

function syncLangButtons() {
  const lang = getGoogLang();
  const label = lang === 'es' ? 'ES' : 'EN';
  const title = lang === 'es' ? 'Español (España)' : 'English';
  document.querySelectorAll('[data-lang-toggle]').forEach((b) => {
    b.textContent = label;
    b.title = title;
    b.setAttribute('aria-label', `Language: ${title}`);
  });
  document.documentElement.lang = lang === 'es' ? 'es' : 'en';
}

function wireLangToggle() {
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    if (btn.dataset.langWired) return;
    btn.dataset.langWired = '1';
    btn.addEventListener('click', () => {
      const next = getGoogLang() === 'es' ? 'en' : 'es';
      setGoogLang(next);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  ensureLangButtons();
  initGoogleTranslate();
});
if (document.readyState !== 'loading') {
  ensureLangButtons();
  initGoogleTranslate();
}

/* ----------------------------- toasts ----------------------------- */
export function toast(message, { icon: iconName = 'dynamite', tone = 'default', duration = 3000 } = {}) {
  let stack = $('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.append(stack);
  }
  const el = document.createElement('div');
  el.className = `toast tone-${tone}`;
  const iconEl = document.createElement('span');
  iconEl.className = 'toast-ico';
  if (ICONS[iconName]) iconEl.innerHTML = icon(iconName);
  else iconEl.textContent = iconName;
  const textEl = document.createElement('span');
  textEl.textContent = message;
  el.append(iconEl, textEl);
  stack.append(el);
  window.setTimeout(() => {
    el.classList.add('is-out');
    window.setTimeout(() => el.remove(), 240);
  }, duration);
  return el;
}

/* ----------------------------- confetti ----------------------------- */
export function boomConfetti({ count = 150, duration = 4200, spread = 1.6 } = {}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti-canvas';
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  document.body.append(canvas);

  const colors = ['#ff8a3d', '#ff4d8d', '#ffd166', '#a078ff', '#2bd9c4', '#ffffff', '#bdf25a', '#5b8dff'];
  const width = window.innerWidth;
  const height = window.innerHeight;

  const particles = Array.from({ length: count }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * spread;
    const speed = 5 + Math.random() * 13;
    return {
      x: width / 2 + (Math.random() - 0.5) * 70,
      y: height * 0.42 + (Math.random() - 0.5) * 30,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 5 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.3,
      shape: Math.random() > 0.72 ? 'circle' : 'rect'
    };
  });

  const started = performance.now();
  let frame = 0;

  const draw = (now) => {
    const elapsed = now - started;
    ctx.clearRect(0, 0, width, height);
    const alpha = elapsed > duration - 700 ? Math.max(0, (duration - elapsed) / 700) : 1;
    ctx.globalAlpha = alpha;
    for (const p of particles) {
      p.vy += 0.22;
      p.vx *= 0.994;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      ctx.restore();
    }
    if (elapsed < duration) {
      frame = window.requestAnimationFrame(draw);
    } else {
      window.cancelAnimationFrame(frame);
      canvas.remove();
    }
  };
  frame = window.requestAnimationFrame(draw);
}

/* ----------------------------- local games ----------------------------- */
const GAMES_KEY = 'boomlet:my-games:v1';

export function newGameId() {
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getMyGames() {
  try {
    const raw = localStorage.getItem(GAMES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((game) => game && typeof game === 'object' && game.id && Array.isArray(game.questions))
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch {
    return [];
  }
}

export function saveMyGame(game) {
  const games = getMyGames();
  const index = games.findIndex((item) => item.id === game.id);
  const existing = index >= 0 ? games[index] : null;
  const record = {
    ...game,
    createdAt: existing?.createdAt || game.createdAt || Date.now(),
    updatedAt: Date.now(),
    plays: game.plays ?? existing?.plays ?? 0
  };
  if (index >= 0) games[index] = record;
  else games.unshift(record);
  try { localStorage.setItem(GAMES_KEY, JSON.stringify(games)); } catch { /* ignore */ }
  return record;
}

export function getMyGame(id) {
  return getMyGames().find((game) => game.id === id) || null;
}

export function deleteMyGame(id) {
  const games = getMyGames().filter((game) => game.id !== id);
  try { localStorage.setItem(GAMES_KEY, JSON.stringify(games)); } catch { /* ignore */ }
}

export function bumpGamePlays(id) {
  const game = getMyGame(id);
  if (!game) return;
  game.plays = (game.plays || 0) + 1;
  saveMyGame(game);
}

/* ----------------------------- clock sync ----------------------------- */
let clockOffset = 0;

export function syncClock(serverNow) {
  if (Number.isFinite(serverNow)) clockOffset = serverNow - Date.now();
}

export function serverNow() {
  return Date.now() + clockOffset;
}

export function countdownLoop({ endsAt, total = 0, onFrame, onDone }) {
  let stopped = false;
  let lastSecond = -1;
  let raf = 0;
  const step = () => {
    if (stopped) return;
    const leftMs = Math.max(0, endsAt - serverNow());
    const ratio = total > 0 ? Math.min(1, leftMs / total) : 0;
    const seconds = Math.ceil(leftMs / 1000);
    if (typeof onFrame === 'function') onFrame({ leftMs, ratio, seconds, changed: seconds !== lastSecond });
    lastSecond = seconds;
    if (leftMs <= 0) {
      stopped = true;
      if (typeof onDone === 'function') onDone();
      return;
    }
    raf = window.requestAnimationFrame(step);
  };
  step();
  return () => {
    stopped = true;
    window.cancelAnimationFrame(raf);
  };
}

/* ----------------------------- clipboard / urls ----------------------------- */
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    return true;
  } catch {
    return false;
  }
}

export function playLink(pin) {
  const url = new URL('/play', window.location.origin);
  if (pin) url.searchParams.set('pin', pin);
  return url.toString();
}

export function displayHost(host) {
  return String(host || '').replace(/^https?:\/\//, '');
}

/* ----------------------------- misc UI ----------------------------- */
export function setBusy(button, busy, label = 'Loading…') {
  if (!button) return;
  if (busy) {
    button.dataset.label = button.textContent;
    button.textContent = label;
    button.disabled = true;
  } else {
    if (button.dataset.label) button.textContent = button.dataset.label;
    button.disabled = false;
    delete button.dataset.label;
  }
}

export function wireModalClose(modal) {
  if (!modal) return;
  modal.addEventListener('click', (event) => {
    if (event.target === modal) modal.remove();
  });
}

export function showOverlay({ icon: iconName = 'dynamite', title, message, actionLabel, onAction }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const iconMarkup = ICONS[iconName] ? icon(iconName) : esc(iconName);
  backdrop.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true">
      <div class="modal-emoji">${iconMarkup}</div>
      <h3>${esc(title)}</h3>
      <p>${esc(message)}</p>
      <div class="modal-actions"></div>
    </div>`;
  const actions = $('.modal-actions', backdrop);
  if (actionLabel) {
    const button = document.createElement('button');
    button.className = 'btn btn-primary';
    button.textContent = actionLabel;
    button.addEventListener('click', () => {
      backdrop.remove();
      if (onAction) onAction();
    });
    actions.append(button);
  }
  document.body.append(backdrop);
  return backdrop;
}
