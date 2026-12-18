import {
  $, $$, esc, formatNumber, avatarHTML, answerClass, shapeSVG, themeClass,
  sound, wireSound, toast, boomConfetti, syncClock, countdownLoop, copyText,
  displayHost, showOverlay, getMyGames, getMyGame, bumpGamePlays, t
} from './common.js';
import { icon, paintIcons } from './icons.js';

/* ----------------------------- state ----------------------------- */
const socket = io();
const params = new URLSearchParams(window.location.search);

const state = {
  pin: null,
  hostToken: null,
  game: null,
  players: [],
  locked: false,
  demo: params.get('demo') === '1',
  screen: 'loading',
  question: null,
  reveal: null,
  final: null,
  answered: new Set(),
  dynWinnerId: null,
  joinUrl: null,
  info: null,
  leaving: false,
  booted: false,
  startedFromUrl: false,
  stopQuestionTimer: null,
  stopRevealTimer: null,
  startingInterval: null,
  lastLobbyCount: 0
};

const hostKey = (pin) => `boomlet:host:${pin}`;
const demoKey = (pin) => `boomlet:host-demo:${pin}`;

const el = {
  screens: $$('.host-screen'),
  reconnectBanner: $('#reconnectBanner'),
  // setup
  setupOfficial: $('#setupOfficial'),
  setupCustom: $('#setupCustom'),
  // error
  errorTitle: $('#errorTitle'),
  errorMsg: $('#errorMsg'),
  retrySetup: $('#retrySetup'),
  // lobby
  joinHostText: $('#joinHostText'),
  copyJoinBtn: $('#copyJoinBtn'),
  pinDisplay: $('#pinDisplay'),
  lockBtn: $('#lockBtn'),
  addBotsBtn: $('#addBotsBtn'),
  startBtn: $('#startBtn'),
  demoBadge: $('#demoBadge'),
  lockBadge: $('#lockBadge'),
  lobbyGameEmoji: $('#lobbyGameEmoji'),
  lobbyGameTitle: $('#lobbyGameTitle'),
  lobbyQuestionCount: $('#lobbyQuestionCount'),
  lobbyCount: $('#lobbyCount'),
  lobbyHint: $('#lobbyHint'),
  lobbyPlayers: $('#lobbyPlayers'),
  lobbyEmpty: $('#lobbyEmpty'),
  emptyBotsBtn: $('#emptyBotsBtn'),
  copyLinkEmpty: $('#copyLinkEmpty'),
  inviteLink: $('#inviteLink'),
  copyInviteBtn: $('#copyInviteBtn'),
  // starting
  startingGame: $('#startingGame'),
  startingNumber: $('#startingNumber'),
  startingFuse: $('.starting-fuse span'),
  // question
  questionGameTitle: $('#questionGameTitle'),
  questionProgressText: $('#questionProgressText'),
  questionProgressBar: $('#questionProgressBar'),
  answeredNum: $('#answeredNum'),
  answeredTotal: $('#answeredTotal'),
  timerOrb: $('#timerOrb'),
  timerNum: $('#timerNum'),
  questionBadge: $('#questionBadge'),
  hostMedia: $('#hostMedia'),
  hostPrompt: $('#hostPrompt'),
  hostAnswers: $('#hostAnswers'),
  hostRosterCount: $('#hostRosterCount'),
  hostPlayerChips: $('#hostPlayerChips'),
  hostDynamite: $('#hostDynamite'),
  hostBoom: $('#hostBoom'),
  // reveal
  revealGameTitle: $('#revealGameTitle'),
  revealProgressText: $('#revealProgressText'),
  revealProgressBar: $('#revealProgressBar'),
  revealPrompt: $('#revealPrompt'),
  revealCorrect: $('#revealCorrect'),
  revealShape: $('#revealShape'),
  revealCounts: $('#revealCounts'),
  revealFact: $('#revealFact'),
  revealFactText: $('#revealFactText'),
  revealDynamite: $('#revealDynamite'),
  nextSeconds: $('#nextSeconds'),
  nextBtn: $('#nextBtn'),
  revealLeaderboard: $('#revealLeaderboard'),
  // final
  finalKicker: $('#finalKicker'),
  finalSummary: $('#finalSummary'),
  finalPodium: $('#finalPodium'),
  dynamiteChamp: $('#dynamiteChamp'),
  finalPlayerCount: $('#finalPlayerCount'),
  finalStandings: $('#finalStandings'),
  playAgainBtn: $('#playAgainBtn')
};

const FALLBACK_GAMES = [
  { id: 'science', title: 'Science Sparks', emoji: 'flask', theme: 'teal', tag: 'Official', questionCount: 8, description: 'Bubbling facts, cosmic trivia and one or two lab explosions.' },
  { id: 'world', title: 'World Wanderer', emoji: 'globe', theme: 'blue', tag: 'Trending', questionCount: 8, description: 'Capitals, rivers and giant deserts. Passport not required.' },
  { id: 'movies', title: 'Movie Mayhem', emoji: 'film', theme: 'violet', tag: 'Fan favourite', questionCount: 8, description: 'Blockbusters, quotes and post-credit scenes. Lights, camera, trivia!' },
  { id: 'animals', title: 'Wild Kingdom', emoji: 'paw', theme: 'lime', tag: 'Official', questionCount: 8, description: 'Fast cats, three-hearted octopuses and extremely chill pandas.' },
  { id: 'music', title: 'Music Madness', emoji: 'headphones', theme: 'pink', tag: 'Trending', questionCount: 8, description: 'Pop hooks, dusty vinyl and songs stuck in your head.' },
  { id: 'gaming', title: 'Game On', emoji: 'gamepad', theme: 'indigo', tag: 'New', questionCount: 8, description: 'Pixel classics, power-ups and final bosses.' },
  { id: 'food', title: 'Foodie Frenzy', emoji: 'pizza', theme: 'orange', tag: 'Fan favourite', questionCount: 8, description: 'Snack facts, kitchen chaos and very serious pizza opinions.' },
  { id: 'brain', title: 'Brain Burners', emoji: 'brain', theme: 'yellow', tag: 'Tricky', questionCount: 8, description: 'Riddles and logic puzzles that smell like smoke.' }
];

let officialGames = null;

/* ----------------------------- tiny helpers ----------------------------- */
function setScreen(name) {
  state.screen = name;
  el.screens.forEach((screen) => {
    screen.classList.toggle('is-hidden', screen.id !== `screen-${name}`);
  });
  if (name !== 'question') stopQuestionTimer();
  if (name !== 'reveal') stopRevealTimer();
  if (name !== 'starting') clearStartingTimer();
  if (name === 'lobby') sound.startLobbyMusic();
  else sound.stopLobbyMusic();
  window.scrollTo(0, 0);
}

function emitAck(event, payload = {}) {
  return new Promise((resolve) => {
    socket.timeout(9000).emit(event, payload, (error, response) => {
      if (error) {
        resolve({ ok: false, error: 'The server took too long to answer. Check your connection.' });
        return;
      }
      resolve(response || { ok: false, error: 'Something fizzled on the server.' });
    });
  });
}

function showError(title, message) {
  el.errorTitle.textContent = title || 'Something fizzled.';
  el.errorMsg.textContent = message || 'That game could not be started.';
  setScreen('error');
}

function stopQuestionTimer() {
  if (state.stopQuestionTimer) {
    state.stopQuestionTimer();
    state.stopQuestionTimer = null;
  }
}

function stopRevealTimer() {
  if (state.stopRevealTimer) {
    state.stopRevealTimer();
    state.stopRevealTimer = null;
  }
}

function clearStartingTimer() {
  if (state.startingInterval) {
    window.clearInterval(state.startingInterval);
    state.startingInterval = null;
  }
}

function showReconnect(show) {
  el.reconnectBanner.classList.toggle('is-hidden', !show);
}

function playerName(player) {
  return player?.name || 'Player';
}

/* ----------------------------- invite links ----------------------------- */
async function loadInfo() {
  try {
    const response = await fetch('/api/info');
    if (!response.ok) throw new Error('Bad response');
    state.info = await response.json();
  } catch {
    state.info = null;
  }
  paintInvite();
}

function baseUrl() {
  const host = window.location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
  if (isLocal && state.info?.lanUrl) return state.info.lanUrl.replace(/\/$/, '');
  return window.location.origin.replace(/\/$/, '');
}

function paintInvite() {
  if (!el.joinHostText) return;
  const display = `${displayHost(baseUrl())}/play`;
  el.joinHostText.textContent = display;
  el.inviteLink.textContent = display;
  let url = `${baseUrl()}/play`;
  if (state.pin) url += `?pin=${encodeURIComponent(state.pin)}`;
  el.inviteLink.href = url;
  state.joinUrl = url;
}

async function copyJoinLink() {
  const url = state.joinUrl || `${baseUrl()}/play`;
  const copied = await copyText(url);
  toast(copied ? t('host.copied', 'Join link copied. Send it to your crew!') : t('host.copyFail', 'Could not copy the link — read it off the screen.'), {
    icon: copied ? 'link' : 'warning',
    tone: copied ? 'good' : 'bad'
  });
}

/* ----------------------------- setup screen ----------------------------- */
function parseCount(game) {
  if (Number.isFinite(game?.questionCount)) return game.questionCount;
  return Array.isArray(game?.questions) ? game.questions.length : 0;
}

function setupCard(game, { official = false, custom = false } = {}) {
  const count = parseCount(game);
  const label = custom ? 'Your game' : game.tag || 'Official';
  return `
    <button class="setup-game" type="button" ${official ? `data-official="${esc(game.id)}"` : `data-custom="${esc(game.id)}"`} aria-label="Host ${esc(game.title)}">
      <span class="setup-cover ${themeClass(game.theme)}">${icon(game.emoji || 'dynamite')}</span>
      <span class="setup-info">
        <strong>${esc(game.title || 'Untitled game')}</strong>
        <small>${esc(game.description || `${count} questions of pure chaos.`)}</small>
        <em>${esc(label)} · ${count} ${count === 1 ? 'question' : 'questions'}</em>
      </span>
      <span class="setup-go" aria-hidden="true">${icon('play')}</span>
    </button>`;
}

function renderOfficialSetup(games) {
  if (!el.setupOfficial) return;
  el.setupOfficial.innerHTML = games.map((game) => setupCard(game, { official: true })).join('');
}

function renderCustomSetup() {
  if (!el.setupCustom) return;
  const games = getMyGames();
  el.setupCustom.innerHTML = games.length
    ? games.map((game) => setupCard(game, { custom: true })).join('')
    : `<div class="setup-custom-empty">
        <span><strong>No creations yet.</strong> Your custom games will appear here.</span>
        <a class="btn btn-ghost btn-sm" href="/create">Build a game →</a>
      </div>`;
}

async function loadOfficialGames() {
  if (officialGames) {
    renderOfficialSetup(officialGames);
    return;
  }
  try {
    const response = await fetch('/api/games');
    if (!response.ok) throw new Error('Bad response');
    const data = await response.json();
    officialGames = Array.isArray(data.games) && data.games.length ? data.games : FALLBACK_GAMES;
  } catch {
    officialGames = FALLBACK_GAMES;
  }
  renderOfficialSetup(officialGames);
}

function openSetup() {
  state.pin = null;
  state.hostToken = null;
  state.game = null;
  state.players = [];
  state.locked = false;
  state.question = null;
  state.reveal = null;
  state.final = null;
  state.demo = false;
  state.startedFromUrl = false;
  if (window.location.search) window.history.replaceState({}, '', '/host');
  renderCustomSetup();
  setScreen('setup');
  if (officialGames) renderOfficialSetup(officialGames);
  else {
    el.setupOfficial.innerHTML = Array.from({ length: 4 }, () => '<div class="setup-game skeleton"></div>').join('');
    loadOfficialGames();
  }
}

/* ----------------------------- session creation ----------------------------- */
async function createGame(payload, { bumpId = null } = {}) {
  setScreen('loading');
  const response = await emitAck('host:create', payload);
  if (!response.ok) {
    showError('Could not start that game.', response.error || 'Try picking another pack.');
    return false;
  }
  state.pin = response.pin;
  state.hostToken = response.hostToken;
  state.game = response.game;
  state.players = response.players || [];
  state.locked = Boolean(response.locked);
  state.lastLobbyCount = state.players.length;
  sessionStorage.setItem(hostKey(response.pin), response.hostToken);
  sessionStorage.setItem(demoKey(response.pin), state.demo ? '1' : '0');
  if (bumpId) bumpGamePlays(bumpId);
  paintUrl();
  paintInvite();
  paintLobbyBase();
  renderLobby();
  setScreen('lobby');
  if (state.demo) {
    await addBots(6, { quiet: true });
    state.startedFromUrl = true;
    window.setTimeout(() => {
      if (state.screen === 'lobby' && state.players.length > 0) startGame();
    }, 700);
  }
  return true;
}

function paintUrl() {
  if (!state.pin) return;
  const query = `?pin=${encodeURIComponent(state.pin)}${state.demo ? '&demo=1' : ''}`;
  window.history.replaceState({}, '', `/host${query}`);
}

async function rejoin() {
  if (!state.pin || !state.hostToken) return false;
  setScreen('loading');
  const response = await emitAck('host:rejoin', { pin: state.pin, hostToken: state.hostToken });
  if (!response.ok) {
    sessionStorage.removeItem(hostKey(state.pin));
    showError('That game has closed.', response.error || 'The host session is no longer available.');
    return false;
  }
  state.hostToken = response.hostToken;
  paintUrl();
  paintInvite();
  applySnapshot(response.snapshot);
  return true;
}

function applySnapshot(snapshot) {
  if (!snapshot) {
    showError('Could not restore the game.', 'The server did not send a game state.');
    return;
  }
  state.game = snapshot.game || state.game;
  state.players = snapshot.players || [];
  state.locked = Boolean(snapshot.locked);
  state.lastLobbyCount = state.players.length;
  paintLobbyBase();
  paintInvite();
  if (snapshot.state === 'question' && snapshot.question) {
    showQuestion(snapshot.question);
    return;
  }
  if (snapshot.state === 'reveal' && snapshot.reveal) {
    showReveal(snapshot.reveal);
    return;
  }
  if (snapshot.state === 'ended' && snapshot.final) {
    showFinal(snapshot.final, false);
    return;
  }
  if (snapshot.state === 'starting') {
    startStartingScreen(state.game);
    return;
  }
  renderLobby();
  setScreen('lobby');
}

/* ----------------------------- lobby ----------------------------- */
function paintLobbyBase() {
  const game = state.game;
  if (!game) return;
  el.lobbyGameEmoji.innerHTML = icon(game.emoji || 'dynamite');
  el.lobbyGameTitle.textContent = game.title || 'Boomlet game';
  el.lobbyQuestionCount.textContent = String(parseCount(game));
  el.pinDisplay.textContent = state.pin ? `${state.pin.slice(0, 3)} ${state.pin.slice(3)}` : '000 000';
}

function renderLobby() {
  const players = state.players;
  el.lobbyCount.textContent = String(players.length);
  el.demoBadge.classList.toggle('is-hidden', !state.demo);
  el.lockBadge.classList.toggle('is-hidden', !state.locked);
  el.lockBtn.classList.toggle('is-locked', state.locked);
  el.lockBtn.innerHTML = icon(state.locked ? 'lock' : 'unlock');
  el.lockBtn.title = state.locked ? 'Unlock the lobby' : 'Lock the lobby';
  el.lockBtn.setAttribute('aria-label', el.lockBtn.title);
  el.startBtn.disabled = players.length === 0;
  el.addBotsBtn.disabled = players.length >= 60;
  el.lobbyEmpty.classList.toggle('is-hidden', players.length > 0);

  el.lobbyHint.textContent = state.locked
    ? t('host.lockedMsg', 'Lobby locked. New players are stuck at the door until you unlock it.')
    : players.length === 0
      ? t('host.waitingPlayers', 'Players: open the link above, enter the PIN and pick a character.')
      : players.length === 1
        ? t('host.playerIn', '1 player is in. Add more friends or hit Start!')
        : t('host.playersIn', `${players.length} players are in. Add more friends or hit Start!`).replace('{n}', players.length);

  el.lobbyPlayers.innerHTML = players.map((player) => `
    <div class="player-card">
      <div class="player-card-avatar">${avatarHTML(player.avatar)}</div>
      <div class="player-card-name">
        ${esc(player.name)}
        ${player.isBot ? '<span class="player-bot-label">Bot</span>' : ''}
      </div>
      <button class="kick-player" type="button" data-kick="${esc(player.id)}" title="Remove ${esc(player.name)}" aria-label="Remove ${esc(player.name)}">${icon('close')}</button>
    </div>`).join('');

  if (players.length) el.lobbyEmpty.classList.add('is-hidden');
  paintInvite();
}

async function addBots(count = 3, { quiet = false } = {}) {
  const response = await emitAck('host:addBots', { count });
  if (!response.ok) {
    toast(response.error || t('host.botFail', 'The bots are not answering.'), { icon: 'bot', tone: 'bad' });
    return;
  }
  if (!quiet) {
    toast(response.added === 1 ? t('host.botJoined', '1 bot joined the lobby.') : t('host.botsJoined', `${response.added} bots joined the lobby.`).replace('{n}', response.added), { icon: 'bot', tone: 'good' });
    sound.pop();
  }
}

async function toggleLock() {
  const response = await emitAck('host:lock', { locked: !state.locked });
  if (!response.ok) {
    toast(response.error || t('host.lockFail', 'Could not change the lock.'), { icon: 'lock', tone: 'bad' });
    return;
  }
  state.locked = response.locked;
  renderLobby();
  sound.click();
}

async function startGame() {
  if (el.startBtn.disabled) return;
  el.startBtn.disabled = true;
  const response = await emitAck('host:start', {});
  if (!response.ok) {
    el.startBtn.disabled = false;
    toast(response.error || t('host.startFail', 'The game could not start.'), { icon: 'dynamite', tone: 'bad' });
    renderLobby();
  }
}

async function kickPlayer(playerId) {
  const response = await emitAck('host:kick', { playerId });
  if (!response.ok) toast(response.error || t('host.kickFail', 'That player could not be removed.'), { icon: 'boot', tone: 'bad' });
  else sound.pop();
}

/* ----------------------------- starting ----------------------------- */
function startStartingScreen(game) {
  setScreen('starting');
  el.startingGame.textContent = game?.title || state.game?.title || 'Boomlet';
  if (el.startingFuse) {
    el.startingFuse.style.animation = 'none';
    void el.startingFuse.offsetWidth;
    el.startingFuse.style.animation = '';
  }
  clearStartingTimer();
  const sequence = ['3', '2', '1', 'GO!'];
  let index = 0;
  const paint = () => {
    el.startingNumber.textContent = sequence[index];
    el.startingNumber.classList.remove('is-pop');
    void el.startingNumber.offsetWidth;
    el.startingNumber.classList.add('is-pop');
    if (index < sequence.length - 1) sound.tick();
    else sound.pop();
  };
  paint();
  state.startingInterval = window.setInterval(() => {
    index += 1;
    if (index >= sequence.length) {
      clearStartingTimer();
      return;
    }
    paint();
  }, 1000);
}

/* ----------------------------- question ----------------------------- */
function setProgress(textEl, barEl, index, total) {
  const safeTotal = Math.max(1, Number(total) || 1);
  const safeIndex = Math.max(0, Number(index) || 0);
  textEl.textContent = t('host.questionOf', `Question ${safeIndex + 1} of ${safeTotal}`).replace('{a}', safeIndex + 1).replace('{b}', safeTotal);
  barEl.style.width = `${Math.min(100, ((safeIndex + 1) / safeTotal) * 100)}%`;
}

function showQuestion(question) {
  clearStartingTimer();
  stopRevealTimer();
  state.question = question;
  state.reveal = null;
  state.answered = new Set();
  state.dynWinnerId = null;
  setScreen('question');
  syncClock(question.serverNow);

  const game = question.game || state.game || {};
  el.questionGameTitle.textContent = game.title || 'Boomlet game';
  setProgress(el.questionProgressText, el.questionProgressBar, question.index, question.total);
  el.questionBadge.textContent = `Q${(Number(question.index) || 0) + 1} / ${question.total}`;
  el.answeredNum.textContent = String(question.answered || 0);
  el.answeredTotal.textContent = String(state.players.length || question.players?.length || 0);

  const media = String(question.media || '').trim();
  el.hostMedia.textContent = media;
  el.hostMedia.classList.toggle('is-empty', !media);

  el.hostPrompt.textContent = question.prompt || '';
  el.hostAnswers.innerHTML = (question.options || []).map((option, index) => `
    <div class="host-answer ${answerClass(index)}">
      ${shapeSVG(index)}
      <span class="ha-text">${esc(option)}</span>
    </div>`).join('');

  el.hostDynamite.classList.add('is-hidden');
  el.hostBoom.classList.remove('is-booming');
  renderQuestionChips();
  startQuestionTimer(question);

  if (question.dynamite) {
    syncClock(question.dynamite.serverNow);
    showDynamite(question.dynamite);
  }
}

function startQuestionTimer(question) {
  stopQuestionTimer();
  const totalMs = Math.max(1, (Number(question.timeLimit) || 20) * 1000);
  el.timerOrb.classList.remove('is-low');
  el.timerOrb.style.setProperty('--p', '100%');
  el.timerNum.textContent = String(Math.max(1, Math.ceil(totalMs / 1000)));
  state.stopQuestionTimer = countdownLoop({
    endsAt: question.endsAt,
    total: totalMs,
    onFrame: ({ leftMs, ratio, seconds, changed }) => {
      el.timerNum.textContent = String(seconds);
      el.timerOrb.style.setProperty('--p', `${Math.max(0, Math.min(1, ratio)) * 100}%`);
      const low = leftMs <= 5000 && leftMs > 0;
      el.timerOrb.classList.toggle('is-low', low);
      if (changed && low && seconds > 0) sound.tick();
    },
    onDone: () => {
      el.timerNum.textContent = '0';
      el.timerOrb.classList.remove('is-low');
    }
  });
}

function renderQuestionChips() {
  el.hostRosterCount.textContent = String(state.players.length);
  el.hostPlayerChips.innerHTML = state.players.map((player) => {
    const classes = ['host-chip'];
    if (state.answered.has(player.id)) classes.push('is-answered');
    if (player.connected === false) classes.push('is-offline');
    if (state.dynWinnerId === player.id) classes.push('is-dyn');
    return `<span class="${classes.join(' ')}">
      ${avatarHTML(player.avatar)}
      <span class="host-chip-name">${esc(player.name)}</span>
    </span>`;
  }).join('');
}

function showDynamite(dynamite) {
  if (!dynamite) return;
  el.hostDynamite.style.left = `${Number(dynamite.x) || 50}%`;
  el.hostDynamite.style.top = `${Number(dynamite.y) || 50}%`;
  el.hostDynamite.classList.remove('is-hidden');
  sound.spawn();
}

function hideDynamite() {
  el.hostDynamite.classList.add('is-hidden');
}

function boomOnHost() {
  el.hostBoom.classList.remove('is-booming');
  void el.hostBoom.offsetWidth;
  el.hostBoom.classList.add('is-booming');
  window.setTimeout(() => el.hostBoom.classList.remove('is-booming'), 1000);
}

/* ----------------------------- reveal ----------------------------- */
function showReveal(reveal) {
  stopQuestionTimer();
  hideDynamite();
  state.reveal = reveal;
  state.final = null;
  setScreen('reveal');
  syncClock(reveal.serverNow);

  const game = reveal.game || state.game || {};
  el.revealGameTitle.textContent = game.title || 'Boomlet game';
  const index = Number.isInteger(reveal.index) ? reveal.index : (state.question?.index ?? 0);
  const total = Number(reveal.total) || state.game?.questionCount || (index + 1);
  setProgress(el.revealProgressText, el.revealProgressBar, index, total);

  el.revealPrompt.textContent = reveal.question?.prompt || '';
  const correctIndex = Number(reveal.correctIndex) || 0;
  el.revealCorrect.textContent = reveal.question?.options?.[correctIndex] || '…';
  el.revealShape.innerHTML = shapeSVG(correctIndex);

  const counts = Array.isArray(reveal.counts) ? reveal.counts : [];
  const totalAnswers = counts.reduce((sum, count) => sum + (Number(count) || 0), 0);
  el.revealCounts.innerHTML = (reveal.question?.options || []).map((option, index) => {
    const count = Number(counts[index]) || 0;
    const percent = totalAnswers > 0 ? Math.round((count / totalAnswers) * 100) : 0;
    const width = count > 0 ? Math.max(3, percent) : 0;
    return `<div class="count-row ${answerClass(index)}${index === correctIndex ? ' is-correct' : ''}">
      <span class="count-shape">${shapeSVG(index)}</span>
      <div class="count-main">
        <div class="count-meta">
          <span class="count-label">${esc(option)}</span>
          <span class="count-value">${count} ${count === 1 ? 'answer' : 'answers'}</span>
        </div>
        <div class="count-track"><span class="count-fill" style="width:${width}%"></span></div>
      </div>
      <span class="count-pct">${percent}%</span>
    </div>`;
  }).join('');

  if (reveal.explanation) {
    el.revealFact.classList.remove('is-empty');
    el.revealFactText.textContent = reveal.explanation;
  } else {
    el.revealFact.classList.add('is-empty');
  }

  if (reveal.dynamiteWinner) {
    el.revealDynamite.classList.remove('is-hidden');
    el.revealDynamite.innerHTML = `${icon('dynamite')} ${esc(reveal.dynamiteWinner.name)} grabbed the dynamite (+200)`;
  } else {
    el.revealDynamite.classList.add('is-hidden');
  }

  const leaderboard = Array.isArray(reveal.leaderboard) ? reveal.leaderboard.slice(0, 8) : [];
  el.revealLeaderboard.innerHTML = leaderboard.map((player) => `
    <div class="lb-row">
      <span class="lb-rank">${player.rank ?? '–'}</span>
      ${avatarHTML(player.avatar)}
      <span class="lb-name">${esc(player.name)}</span>
      <span class="lb-score">${formatNumber(player.score)}</span>
    </div>`).join('');

  el.nextBtn.disabled = false;
  stopRevealTimer();
  state.stopRevealTimer = countdownLoop({
    endsAt: reveal.nextAt,
    total: Math.max(1, reveal.nextAt - (reveal.serverNow || Date.now())),
    onFrame: ({ seconds }) => {
      el.nextSeconds.textContent = String(seconds);
    },
    onDone: () => {
      el.nextSeconds.textContent = '0';
    }
  });
  sound.correct();
}

/* ----------------------------- final ----------------------------- */
function podiumSlot(rank, player) {
  if (!player) {
    return `<div class="podium-slot place-${rank} is-empty">
      <div class="podium-person">
        <span class="avatar" style="background:rgba(255,255,255,0.12)">${icon('users')}</span>
        <span class="podium-medal">${rank}</span>
        <strong class="podium-name">Nobody yet</strong>
        <span class="podium-score">—</span>
      </div>
      <div class="podium-block">${rank}</div>
    </div>`;
  }
  return `<div class="podium-slot place-${rank}">
    <div class="podium-person">
      ${rank === 1 ? `<span class="podium-crown" aria-hidden="true">${icon('crown')}</span>` : ''}
      ${avatarHTML(player.avatar)}
      <span class="podium-medal">${rank}</span>
      <strong class="podium-name">${esc(player.name)}</strong>
      <span class="podium-score">${formatNumber(player.score)} pts</span>
    </div>
    <div class="podium-block">${rank}</div>
  </div>`;
}

function renderDynamiteChamp(champ) {
  if (!champ) {
    el.dynamiteChamp.className = 'dynamite-champ is-empty';
    el.dynamiteChamp.innerHTML = `
      <span class="champ-kicker">${t('host.dynamiteChamp', 'Dynamite champion')}</span>
      <div class="champ-main"><div class="champ-copy"><strong>${t('host.noChamp', 'No one. Yet.')}</strong><span>${t('host.noChampSub', 'Not a single stick was grabbed. Bold.')}</span></div></div>
      <span class="champ-emoji" aria-hidden="true">${icon('dynamite')}</span>`;
    return;
  }
  el.dynamiteChamp.className = 'dynamite-champ';
  el.dynamiteChamp.innerHTML = `
    <span class="champ-kicker">${t('host.dynamiteChamp', 'Dynamite champion')}</span>
    <div class="champ-main">
      ${avatarHTML(champ.avatar)}
      <div class="champ-copy">
        <strong>${esc(champ.name)}</strong>
        <span>${champ.grabs === 1 ? t('host.grabbedOne', '1 stick grabbed') : t('host.grabbed', `${champ.grabs} sticks grabbed`).replace('{n}', champ.grabs)}${champ.isBot ? ` · ${t('common.bot', 'Bot')}` : ''}</span>
      </div>
    </div>
    <span class="champ-emoji" aria-hidden="true">${icon('dynamite')}</span>`;
}

function showFinal(final, party = false) {
  stopQuestionTimer();
  stopRevealTimer();
  hideDynamite();
  state.final = final;
  state.question = null;
  state.reveal = null;
  setScreen('final');
  const podium = Array.isArray(final.podium) ? final.podium : [];
  const standings = Array.isArray(final.standings) ? final.standings : [];
  const totalPlayers = Number(final.totalPlayers) || standings.length;
  const questions = parseCount(final.game || state.game);

  el.finalKicker.textContent = podium.length
    ? (totalPlayers === 1 ? t('host.finalKickerOne', '1 player. One champion.') : t('host.finalKickerMany', `${totalPlayers} players. One champion.`).replace('{n}', totalPlayers))
    : t('host.thatsAWrap', "That's a wrap!");
  el.finalSummary.textContent = t('host.finalSummary', `${totalPlayers} ${totalPlayers === 1 ? 'player' : 'players'} made it through ${questions} ${questions === 1 ? 'question' : 'questions'} · one stick of dynamite · zero mercy`)
    .replace('{p}', totalPlayers).replace('{q}', questions);
  el.finalPodium.innerHTML = [0, 1, 2].map((index) => podiumSlot(index + 1, podium[index])).join('');
  renderDynamiteChamp(final.dynamiteChamp || null);
  el.finalPlayerCount.textContent = `${totalPlayers} ${totalPlayers === 1 ? 'player' : 'players'}`;
  el.finalStandings.innerHTML = standings.map((player) => `
    <div class="standing-row">
      <span class="standing-rank">${player.rank ?? '–'}</span>
      ${avatarHTML(player.avatar)}
      <span class="standing-name">${esc(player.name)}${player.isBot ? ' · Bot' : ''}</span>
      ${player.dynamite ? `<span class="standing-dyn">${icon('dynamite')} ${player.dynamite}</span>` : ''}
      <span class="standing-score">${formatNumber(player.score)}</span>
    </div>`).join('');
  el.playAgainBtn.disabled = false;

  if (party) {
    sound.win();
    window.setTimeout(() => boomConfetti({ count: 190 }), 180);
  }
}

/* ----------------------------- socket events ----------------------------- */
socket.on('connect', async () => {
  showReconnect(false);
  if (state.booted && state.pin && state.hostToken && !state.leaving) {
    const restored = await rejoin();
    if (!restored) showReconnect(false);
  }
});

socket.on('disconnect', () => {
  if (!state.leaving) showReconnect(true);
});

socket.on('lobby:update', (payload) => {
  const previous = state.players.length;
  state.players = payload.players || [];
  state.locked = Boolean(payload.locked);
  if (payload.game) state.game = payload.game;
  if (state.screen === 'lobby') {
    renderLobby();
    if (state.players.length > previous) sound.pop();
  } else if (state.screen === 'question') {
    renderQuestionChips();
  }
});

socket.on('game:starting', (payload) => {
  if (payload?.game) state.game = payload.game;
  state.answered = new Set();
  state.dynWinnerId = null;
  startStartingScreen(payload?.game || state.game);
});

socket.on('question:start', (question) => {
  showQuestion(question);
});

socket.on('answer:count', (payload) => {
  el.answeredNum.textContent = String(payload.answered ?? state.answered.size);
  if (Number.isFinite(payload.total)) el.answeredTotal.textContent = String(payload.total);
  if (payload.playerId) state.answered.add(payload.playerId);
  if (state.screen === 'question') renderQuestionChips();
});

socket.on('dynamite:spawn', (payload) => {
  syncClock(payload.serverNow);
  showDynamite(payload);
});

socket.on('dynamite:won', (payload) => {
  syncClock(payload.serverNow);
  state.dynWinnerId = payload.playerId;
  hideDynamite();
  boomOnHost();
  sound.boom();
  toast(t('host.dynGrabbed', `${payload.name} grabbed the dynamite! +${payload.points}`).replace('{name}', payload.name).replace('{n}', payload.points), { icon: 'dynamite', tone: 'boom' });
  if (state.screen === 'question') renderQuestionChips();
});

socket.on('dynamite:gone', () => {
  hideDynamite();
});

socket.on('question:reveal', (reveal) => {
  showReveal(reveal);
});

socket.on('game:end', (final) => {
  showFinal(final, true);
});

socket.on('game:reset', (payload) => {
  stopQuestionTimer();
  stopRevealTimer();
  clearStartingTimer();
  state.players = payload.players || [];
  state.locked = Boolean(payload.locked);
  state.game = payload.game || state.game;
  state.question = null;
  state.reveal = null;
  state.final = null;
  state.answered = new Set();
  state.dynWinnerId = null;
  paintLobbyBase();
  renderLobby();
  setScreen('lobby');
  toast(t('host.reopenLobby', 'Lobby reopened. Same crew, fresh fuse!'), { icon: 'party', tone: 'good' });
});

socket.on('host:gone', () => {
  if (state.leaving) return;
  sessionStorage.removeItem(hostKey(state.pin));
  showError('This game has ended.', 'The host session closed or expired. Start a fresh game whenever you are ready.');
});

/* ----------------------------- wiring ----------------------------- */
wireSound();

document.addEventListener('click', (event) => {
  if (event.target.closest('[data-exit]')) confirmExit();
});

el.copyJoinBtn.addEventListener('click', copyJoinLink);
el.copyInviteBtn.addEventListener('click', copyJoinLink);
el.copyLinkEmpty.addEventListener('click', copyJoinLink);

el.addBotsBtn.addEventListener('click', () => addBots(3));
el.emptyBotsBtn.addEventListener('click', () => addBots(3));
el.lockBtn.addEventListener('click', toggleLock);
el.startBtn.addEventListener('click', startGame);

el.lobbyPlayers.addEventListener('click', (event) => {
  const button = event.target.closest('[data-kick]');
  if (button) kickPlayer(button.dataset.kick);
});

el.setupOfficial.addEventListener('click', (event) => {
  const card = event.target.closest('[data-official]');
  if (!card) return;
  state.demo = false;
  sound.click();
  createGame({ gameId: card.dataset.official });
});

el.setupCustom.addEventListener('click', (event) => {
  const card = event.target.closest('[data-custom]');
  if (!card) return;
  const game = getMyGame(card.dataset.custom);
  if (!game) {
    toast('That game is no longer in this browser.', { icon: 'ghost', tone: 'bad' });
    renderCustomSetup();
    return;
  }
  state.demo = false;
  sound.click();
  createGame({ game }, { bumpId: game.id });
});

el.nextBtn.addEventListener('click', async () => {
  el.nextBtn.disabled = true;
  stopRevealTimer();
  const response = await emitAck('host:next', {});
  if (!response.ok) {
    el.nextBtn.disabled = false;
    toast(response.error || t('host.nextFail', 'Could not move on.'), { icon: 'skip', tone: 'bad' });
  }
});

el.playAgainBtn.addEventListener('click', async () => {
  el.playAgainBtn.disabled = true;
  const response = await emitAck('host:restart', {});
  if (!response.ok) {
    el.playAgainBtn.disabled = false;
    toast(response.error || t('host.restartFail', 'Could not reopen the lobby.'), { icon: 'refresh', tone: 'bad' });
  }
});

el.retrySetup.addEventListener('click', () => openSetup());

function confirmExit() {
  if (state.leaving) return;
  if (!state.pin) {
    window.location.href = '/';
    return;
  }
  const modal = showOverlay({
    icon: 'users',
    title: 'Leave this game?',
    message: state.screen === 'lobby'
      ? 'This closes the lobby and disconnects everyone waiting in it.'
      : 'The game ends for everyone and the PIN stops working.',
    actionLabel: 'Leave game',
    onAction: leaveGame
  });
  const actions = $('.modal-actions', modal);
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'btn btn-ghost';
  cancel.textContent = 'Stay';
  cancel.addEventListener('click', () => modal.remove());
  actions.prepend(cancel);
}

function leaveGame() {
  state.leaving = true;
  if (state.pin) sessionStorage.removeItem(hostKey(state.pin));
  socket.emit('host:leave');
  window.setTimeout(() => {
    window.location.href = '/';
  }, 160);
}

window.addEventListener('boomlet:lang', () => {
  if (state.screen === 'lobby') { paintLobbyBase(); renderLobby(); }
  if (state.screen === 'final' && state.final) showFinal(state.final, false);
});

/* ----------------------------- boot ----------------------------- */
async function boot() {
  loadInfo();
  const pin = (params.get('pin') || '').replace(/\D/g, '').slice(0, 6);
  if (params.get('pin') && !/^\d{6}$/.test(pin)) {
    showError('That PIN looks wrong.', 'Game PINs have six digits. Head home and start fresh.');
    return;
  }
  if (pin) {
    const token = sessionStorage.getItem(hostKey(pin));
    if (!token) {
      showError('This game link has expired.', 'The host session lives in the browser that created it. Start a new game from the home page.');
      return;
    }
    state.pin = pin;
    state.hostToken = token;
    state.demo = params.get('demo') === '1' || sessionStorage.getItem(demoKey(pin)) === '1';
    await rejoin();
    state.booted = true;
    return;
  }

  const gameParam = params.get('game');
  if (state.demo) {
    state.startedFromUrl = true;
    const gameId = gameParam || params.get('id') || 'brain';
    await createGame({ gameId });
    state.booted = true;
    return;
  }
  if (gameParam) {
    state.startedFromUrl = true;
    await createGame({ gameId: gameParam });
    state.booted = true;
    return;
  }
  const customId = params.get('id');
  if (customId) {
    state.startedFromUrl = true;
    const game = getMyGame(customId);
    if (!game) {
      showError('That game is not in this browser.', 'Custom games are saved locally. Create it again, or try an official pack.');
      state.booted = true;
      return;
    }
    await createGame({ game }, { bumpId: game.id });
    state.booted = true;
    return;
  }

  openSetup();
  state.booted = true;
}

boot();
