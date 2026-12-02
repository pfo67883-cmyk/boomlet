import {
  $, $$, esc, avatarHTML, wireSound, toast, deleteMyGame, getMyGames,
  themeClass, sound, t
} from './common.js';
import { icon, paintIcons } from './icons.js';

wireSound();

/* ----------------------------- proof avatars ----------------------------- */
const proof = $('#proofAvatars');
if (proof) {
  proof.innerHTML = ['frog', 'fox', 'panda', 'cat', 'robot']
    .map((id) => avatarHTML(id))
    .join('');
}

/* ----------------------------- join by PIN ----------------------------- */
const joinForm = $('#joinForm');
const pinInput = $('#joinPin');

if (pinInput) {
  pinInput.addEventListener('input', () => {
    pinInput.value = pinInput.value.replace(/\D/g, '').slice(0, 6);
    pinInput.classList.remove('field-error');
  });
}

if (joinForm) {
  joinForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const pin = pinInput.value.trim();
    if (!/^\d{6}$/.test(pin)) {
      pinInput.classList.add('shake');
      window.setTimeout(() => pinInput.classList.remove('shake'), 450);
      toast(t('home.pinError', 'Type the 6-digit game PIN from the host screen.'), { icon: 'keypad', tone: 'bad' });
      pinInput.focus();
      return;
    }
    sound.join();
    window.location.href = `/play?pin=${encodeURIComponent(pin)}`;
  });
}

/* ----------------------------- official games ----------------------------- */
const officialGrid = $('#officialGames');

const FALLBACK_GAMES = [
  { id: 'science', title: 'Science Sparks', emoji: 'flask', theme: 'teal', tag: 'Official', questionCount: 8 },
  { id: 'world', title: 'World Wanderer', emoji: 'globe', theme: 'blue', tag: 'Trending', questionCount: 8 },
  { id: 'movies', title: 'Movie Mayhem', emoji: 'film', theme: 'violet', tag: 'Fan favourite', questionCount: 8 },
  { id: 'animals', title: 'Wild Kingdom', emoji: 'paw', theme: 'lime', tag: 'Official', questionCount: 8 },
  { id: 'music', title: 'Music Madness', emoji: 'headphones', theme: 'pink', tag: 'Trending', questionCount: 8 },
  { id: 'gaming', title: 'Game On', emoji: 'gamepad', theme: 'indigo', tag: 'New', questionCount: 8 },
  { id: 'food', title: 'Foodie Frenzy', emoji: 'pizza', theme: 'orange', tag: 'Fan favourite', questionCount: 8 },
  { id: 'brain', title: 'Brain Burners', emoji: 'brain', theme: 'yellow', tag: 'Tricky', questionCount: 8 }
];

function officialCard(game) {
  const count = Number(game.questionCount) || 0;
  const tag = game.tag ? `<span class="game-tag">${esc(game.tag)}</span>` : '';
  return `
    <a class="game-card" href="/host?game=${encodeURIComponent(game.id)}" aria-label="Host ${esc(game.title)}">
      <span class="game-cover ${themeClass(game.theme)}">
        ${tag}
        <span class="game-emoji" aria-hidden="true">${icon(game.emoji || 'dynamite')}</span>
        <span class="game-play" aria-hidden="true">${icon('play')}</span>
      </span>
      <span class="game-card-body">
        <h3>${esc(game.title)}</h3>
        <p>${count} ${count === 1 ? 'question' : 'questions'} <span aria-hidden="true">·</span> 20s each</p>
      </span>
    </a>`;
}

function renderOfficial(games) {
  if (!officialGrid) return;
  window.__boomletOfficial = games;
  officialGrid.innerHTML = games.map(officialCard).join('');
  officialGrid.setAttribute('aria-busy', 'false');
}

async function loadOfficialGames() {
  try {
    const response = await fetch('/api/games');
    if (!response.ok) throw new Error('Bad response');
    const data = await response.json();
    const games = Array.isArray(data.games) && data.games.length ? data.games : FALLBACK_GAMES;
    renderOfficial(games);
  } catch {
    renderOfficial(FALLBACK_GAMES);
    toast(t('home.libError', 'Could not reach the game library. Showing the local line-up.'), { icon: 'signal', tone: 'bad' });
  }
}

loadOfficialGames();

/* ----------------------------- your games ----------------------------- */
const myGrid = $('#myGamesGrid');

function averageTime(questions) {
  if (!Array.isArray(questions) || !questions.length) return 20;
  const total = questions.reduce((sum, q) => sum + (Number(q.time) || 20), 0);
  return Math.round(total / questions.length);
}

function ownedCard(game) {
  const count = Array.isArray(game.questions) ? game.questions.length : 0;
  const plays = Number(game.plays) || 0;
  const playedLabel = plays === 0 ? t('home.neverHosted', 'Never hosted') : plays === 1 ? t('home.hostedOnce', 'Hosted 1 time') : t('home.hostedTimes', `Hosted ${plays} times`).replace('{n}', plays);
  return `
    <article class="game-card owned-card" data-id="${esc(game.id)}">
      <a class="game-cover ${themeClass(game.theme)}" href="/host?id=${encodeURIComponent(game.id)}" aria-label="Host ${esc(game.title)}">
        <span class="game-tag">Your game</span>
        <span class="game-emoji" aria-hidden="true">${icon(game.emoji || 'dynamite')}</span>
        <span class="game-play" aria-hidden="true">${icon('play')}</span>
      </a>
      <div class="game-card-body">
        <h3>${esc(game.title || 'Untitled game')}</h3>
        <p>${count} ${count === 1 ? 'question' : 'questions'} · ${averageTime(game.questions)}s avg · ${esc(playedLabel)}</p>
        <div class="owned-actions">
          <a class="btn btn-primary btn-sm" href="/host?id=${encodeURIComponent(game.id)}">${t('home.host', 'Host')}</a>
          <a class="icon-btn" href="/create?id=${encodeURIComponent(game.id)}" title="Edit game" aria-label="Edit ${esc(game.title)}">${icon('edit')}</a>
          <button class="icon-btn" type="button" data-delete="${esc(game.id)}" title="Delete game" aria-label="Delete ${esc(game.title)}">${icon('trash')}</button>
        </div>
      </div>
    </article>`;
}

function emptyState() {
  return `
    <div class="empty-games">
      <div class="empty-art" aria-hidden="true">${icon('dynamite')}</div>
      <div>
        <h3>${t('home.empty.title', 'Your games live here')}</h3>
        <p>${t('home.empty.desc', 'Build a quiz about anything — inside jokes, biology, your dog. Boomlet remembers it in this browser.')}</p>
        <a class="btn btn-light btn-sm" href="/create">${t('home.empty.cta', 'Create your first game')} <span aria-hidden="true">→</span></a>
      </div>
    </div>`;
}

function createTile() {
  return `
    <a class="create-tile" href="/create">
      <span class="create-plus" aria-hidden="true">+</span>
      <strong>${t('home.buildNew', 'Build a new game')}</strong>
      <p>${t('home.buildNewDesc', 'Your questions, your rules, your chaos.')}</p>
    </a>`;
}

function renderMyGames() {
  if (!myGrid) return;
  const games = getMyGames();
  myGrid.innerHTML = games.length
    ? games.map(ownedCard).join('') + createTile()
    : emptyState() + createTile();
}

if (myGrid) {
  myGrid.addEventListener('click', (event) => {
    const deleteButton = event.target.closest('[data-delete]');
    if (!deleteButton) return;
    event.preventDefault();
    const game = getMyGames().find((item) => item.id === deleteButton.dataset.delete);
    if (game) confirmDelete(game);
  });
}

function confirmDelete(game) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="deleteTitle">
      <div class="modal-emoji">${icon('trash')}</div>
      <h3 id="deleteTitle">${t('home.deleteTitle', 'Delete this game?')}</h3>
      <p>${t('home.deleteMsg', `"${esc(game.title || 'Untitled game')}" will disappear from this browser. This cannot be undone.`).replace('{title}', esc(game.title || 'Untitled game'))}</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" data-cancel>${t('home.keep', 'Keep it')}</button>
        <button class="btn btn-primary" type="button" data-confirm>${t('home.delete', 'Delete game')}</button>
      </div>
    </div>`;
  document.body.append(backdrop);

  const close = () => backdrop.remove();
  $('[data-cancel]', backdrop).addEventListener('click', close);
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) close();
  });
  $('[data-confirm]', backdrop).addEventListener('click', () => {
    deleteMyGame(game.id);
    close();
    renderMyGames();
    toast(t('home.deleted', 'Game deleted. Fresh start!'), { icon: 'trash' });
  });
}

renderMyGames();

window.addEventListener('storage', (event) => {
  if (!event.key || event.key.startsWith('boomlet:my-games')) renderMyGames();
});

window.addEventListener('boomlet:lang', () => {
  renderOfficial(window.__boomletOfficial || FALLBACK_GAMES);
  renderMyGames();
});

/* Keyboard shortcut: press J to jump to the PIN field */
document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'j' && !event.metaKey && !event.ctrlKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    pinInput?.focus();
  }
});
