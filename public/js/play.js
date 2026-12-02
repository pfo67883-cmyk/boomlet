import {
  $, $$, esc, formatNumber, avatarHTML, answerClass, shapeSVG, sound,
  wireSound, toast, boomConfetti, syncClock, countdownLoop, showOverlay,
  buildAvatarPicker, randomAvatarId, serverNow, t
} from './common.js';
import { icon, paintIcons } from './icons.js';

/* ----------------------------- state ----------------------------- */
const socket = io();
const params = new URLSearchParams(window.location.search);

const state = {
  pin: null,
  token: null,
  playerId: null,
  playerName: '',
  avatar: null,
  game: null,
  players: [],
  you: null,
  locked: false,
  joined: false,
  ended: false,
  screen: 'enter',
  question: null,
  selected: null,
  answered: false,
  submitting: false,
  myDynamite: 0,
  dynId: null,
  dynPending: false,
  dynTimeout: null,
  stopQuestionTimer: null,
  stopRevealTimer: null,
  startingInterval: null,
  rejoinBusy: false
};

const tokenKey = (pin) => `boomlet:player-token:${pin}`;
const cleanPin = (value) => String(value ?? '').replace(/\D/g, '').slice(0, 6);
const formatPin = (pin) => (pin ? `${pin.slice(0, 3)} ${pin.slice(3)}` : '000 000');

const el = {
  screens: $$('.play-screen'),
  reconnectBanner: $('#reconnectBanner'),
  // entry
  pinStep: $('#pinStep'),
  characterStep: $('#characterStep'),
  pinForm: $('#pinForm'),
  pinInput: $('#pinInput'),
  pinError: $('#pinError'),
  pinSubmit: $('#pinSubmit'),
  chosenPin: $('#chosenPin'),
  changePinBtn: $('#changePinBtn'),
  joinForm: $('#joinForm'),
  nameInput: $('#nameInput'),
  joinError: $('#joinError'),
  joinBtn: $('#joinBtn'),
  randomAvatarBtn: $('#randomAvatarBtn'),
  avatarPicker: $('#avatarPicker'),
  // waiting
  waitingAvatar: $('#waitingAvatar'),
  waitingName: $('#waitingName'),
  waitingGameEmoji: $('#waitingGameEmoji'),
  waitingGameTitle: $('#waitingGameTitle'),
  waitingCount: $('#waitingCount'),
  waitingRoster: $('#waitingRoster'),
  // starting
  startingGame: $('#playerStartingGame'),
  startingNum: $('#playerStartingNum'),
  startingFuse: $('.p-start-fuse span'),
  // question
  progressBar: $('#playerProgressBar'),
  timer: $('#playerTimer'),
  timerNum: $('#playerTimerNum'),
  questionCount: $('#playerQuestionCount'),
  answeredCount: $('#playerAnsweredCount'),
  media: $('#playerMedia'),
  prompt: $('#playerPrompt'),
  answers: $('#playerAnswers'),
  locked: $('#playerLocked'),
  lockedIcon: $('#playerLockedIcon'),
  lockedText: $('#playerLockedText'),
  dynamite: $('#playerDynamite'),
  dynBtn: $('#playerDynBtn'),
  boom: $('#playerBoom'),
  // reveal
  revealProgressBar: $('#playerRevealProgressBar'),
  revealQ: $('#playerRevealQ'),
  resultCard: $('#playerResultCard'),
  resultIcon: $('#playerResultIcon'),
  resultTitle: $('#playerResultTitle'),
  resultSub: $('#playerResultSub'),
  correctShape: $('#playerCorrectShape'),
  correctText: $('#playerCorrectText'),
  yourAnswer: $('#playerYourAnswer'),
  fact: $('#playerFact'),
  factText: $('#playerFactText'),
  rank: $('#playerRank'),
  score: $('#playerScore'),
  dynCount: $('#playerDynCount'),
  leaderboard: $('#playerLeaderboard'),
  dynWin: $('#playerDynWin'),
  nextSeconds: $('#playerNextSeconds'),
  // final
  finalTitle: $('#playerFinalTitle'),
  finalSub: $('#playerFinalSub'),
  podium: $('#playerPodium'),
  finalChamp: $('#playerFinalChamp'),
  finalYou: $('#playerFinalYou'),
  finalCount: $('#playerFinalCount'),
  finalList: $('#playerFinalList')
};

let avatarPicker = null;

/* ----------------------------- helpers ----------------------------- */
function setScreen(name) {
  state.screen = name;
  el.screens.forEach((screen) => {
    screen.classList.toggle('is-hidden', screen.id !== `screen-${name}`);
  });
  if (name !== 'question') stopQuestionTimer();
  if (name !== 'reveal') stopRevealTimer();
  if (name !== 'starting') clearStartingTimer();
  if (name === 'waiting') sound.startLobbyMusic();
  else sound.stopLobbyMusic();
  window.scrollTo(0, 0);
}

function emitAck(event, payload = {}) {
  return new Promise((resolve) => {
    socket.timeout(9000).emit(event, payload, (error, response) => {
      if (error) {
        resolve({ ok: false, error: 'The server took too long. Check your connection and try again.' });
        return;
      }
      resolve(response || { ok: false, error: 'Something fizzled on the server.' });
    });
  });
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

function setError(node, message = '') {
  if (!node) return;
  node.textContent = message;
  node.classList.toggle('is-hidden', !message);
}

function paintUrl() {
  if (!state.pin) return;
  window.history.replaceState({}, '', `/play?pin=${encodeURIComponent(state.pin)}`);
}

function currentPin() {
  return state.pin;
}

/* ----------------------------- entry flow ----------------------------- */
function showPinStep(message = '') {
  setScreen('enter');
  el.pinStep.classList.remove('is-hidden');
  el.characterStep.classList.add('is-hidden');
  setError(el.pinError, message);
  setError(el.joinError, '');
  el.pinInput.value = state.pin || '';
  window.setTimeout(() => el.pinInput.focus(), 40);
}

function showCharacterStep(message = '') {
  setScreen('enter');
  el.pinStep.classList.add('is-hidden');
  el.characterStep.classList.remove('is-hidden');
  el.chosenPin.textContent = formatPin(state.pin);
  setError(el.pinError, '');
  setError(el.joinError, message);
  if (!el.nameInput.value.trim()) window.setTimeout(() => el.nameInput.focus(), 40);
}

function rememberIdentity() {
  try {
    if (state.playerName) localStorage.setItem('boomlet:nickname', state.playerName);
    if (state.avatar) localStorage.setItem('boomlet:avatar', state.avatar);
  } catch { /* ignore */ }
}

async function attemptRejoin(pin, token, { onReconnect = false } = {}) {
  if (state.rejoinBusy) return false;
  state.rejoinBusy = true;
  const response = await emitAck('player:join', { pin, token });
  state.rejoinBusy = false;
  if (!response.ok) {
    if (state.pin) sessionStorage.removeItem(tokenKey(pin));
    if (onReconnect) {
      endSession({
        icon: 'signal',
        title: 'The game slipped away.',
        message: response.error || 'We could not reconnect you to this game.'
      });
    }
    return false;
  }
  state.pin = response.pin;
  state.token = response.token;
  state.playerId = response.playerId;
  state.joined = true;
  state.ended = false;
  const you = response.snapshot?.you;
  if (you) {
    state.playerName = you.name;
    state.avatar = you.avatar;
    state.you = you;
  }
  state.myDynamite = Number(you?.dynamite) || 0;
  sessionStorage.setItem(tokenKey(response.pin), response.token);
  paintUrl();
  rememberIdentity();
  applySnapshot(response.snapshot);
  return true;
}

function applySnapshot(snapshot) {
  if (!snapshot) {
    showPinStep('The server did not send your game. Try again.');
    return;
  }
  state.game = snapshot.game || state.game;
  state.players = snapshot.players || [];
  state.you = snapshot.you || state.players.find((p) => p.id === state.playerId) || state.you;
  state.locked = Boolean(snapshot.locked);
  state.playerName = state.you?.name || state.playerName;
  state.avatar = state.you?.avatar || state.avatar;
  state.myDynamite = Number(state.you?.dynamite) || state.myDynamite;

  if (snapshot.state === 'question' && snapshot.question) {
    showQuestion(snapshot.question, true);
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
    showStarting(state.game);
    return;
  }
  showWaiting();
}

/* ----------------------------- waiting room ----------------------------- */
function renderWaiting() {
  el.waitingAvatar.innerHTML = state.avatar ? avatarHTML(state.avatar) : '';
  el.waitingName.textContent = state.playerName || 'Player';
  el.waitingGameEmoji.innerHTML = icon(state.game?.emoji || 'dynamite');
  el.waitingGameTitle.textContent = state.game?.title || 'Boomlet game';
  el.waitingCount.textContent = String(state.players.length);
  el.waitingRoster.innerHTML = state.players.map((player) => {
    const classes = ['waiting-player'];
    if (player.id === state.playerId) classes.push('is-you');
    if (player.isBot) classes.push('is-bot');
    return `<span class="${classes.join(' ')}">
      ${avatarHTML(player.avatar)}
      <span>${esc(player.name)}${player.isBot ? ' · Bot' : ''}</span>
    </span>`;
  }).join('');
}

function showWaiting() {
  setScreen('waiting');
  hideDynamite();
  apiHideBoom();
  renderWaiting();
}

/* ----------------------------- starting ----------------------------- */
function showStarting(game) {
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
    el.startingNum.textContent = sequence[index];
    el.startingNum.classList.remove('is-pop');
    void el.startingNum.offsetWidth;
    el.startingNum.classList.add('is-pop');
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
function setProgress(barEl, index, total) {
  const safeTotal = Math.max(1, Number(total) || 1);
  const safeIndex = Math.max(0, Number(index) || 0);
  barEl.style.width = `${Math.min(100, ((safeIndex + 1) / safeTotal) * 100)}%`;
}

function showQuestion(question, fromSnapshot = false) {
  clearStartingTimer();
  stopRevealTimer();
  hideDynamite();
  apiHideBoom();
  state.question = question;
  state.selected = null;
  state.answered = false;
  state.submitting = false;
  state.dynId = null;
  setScreen('question');
  syncClock(question.serverNow);

  if (Array.isArray(question.players)) state.players = question.players;
  if (state.you) {
    const fresh = state.players.find((p) => p.id === state.playerId);
    if (fresh) state.you = fresh;
  }

  setProgress(el.progressBar, question.index, question.total);
  el.questionCount.textContent = `Q${(Number(question.index) || 0) + 1} / ${question.total}`;
  const totalPlayers = state.players.length || 1;
  el.answeredCount.textContent = t('play.answeredCount', `${Number(question.answered) || 0} of ${totalPlayers} answered`).replace('{a}', Number(question.answered) || 0).replace('{b}', totalPlayers);

  const media = String(question.media || '').trim();
  el.media.textContent = media;
  el.media.classList.toggle('is-empty', !media);
  el.prompt.textContent = question.prompt || '';

  renderAnswers(question.options || []);
  el.locked.classList.add('is-hidden');
  el.locked.classList.remove('is-missed');

  if (fromSnapshot && question.youAnswered) {
    state.answered = true;
    state.selected = Number.isInteger(question.yourOption) ? question.yourOption : null;
    lockAnswers();
    showLocked('answered');
  } else {
    $$('.p-answer', el.answers).forEach((button) => { button.disabled = false; });
  }

  startQuestionTimer(question);

  if (question.dynamite) {
    syncClock(question.dynamite.serverNow);
    showDynamite(question.dynamite);
  }
}

function renderAnswers(options) {
  el.answers.innerHTML = options.map((option, index) => `
    <button class="p-answer ${answerClass(index)}" type="button" data-option="${index}">
      ${shapeSVG(index)}
      <span class="p-answer-text">${esc(option)}</span>
    </button>`).join('');
}

function startQuestionTimer(question) {
  stopQuestionTimer();
  const totalMs = Math.max(1, (Number(question.timeLimit) || 20) * 1000);
  el.timer.classList.remove('is-low');
  el.timer.style.setProperty('--p', '100%');
  el.timerNum.textContent = String(Math.max(1, Math.ceil(totalMs / 1000)));
  state.stopQuestionTimer = countdownLoop({
    endsAt: question.endsAt,
    total: totalMs,
    onFrame: ({ leftMs, ratio, seconds, changed }) => {
      el.timerNum.textContent = String(seconds);
      el.timer.style.setProperty('--p', `${Math.max(0, Math.min(1, ratio)) * 100}%`);
      const low = leftMs <= 5000 && leftMs > 0;
      el.timer.classList.toggle('is-low', low);
      if (changed && low && seconds > 0) sound.tick();
    },
    onDone: () => {
      el.timerNum.textContent = '0';
      el.timer.classList.remove('is-low');
      onQuestionTimeUp();
    }
  });
}

function onQuestionTimeUp() {
  if (state.screen !== 'question') return;
  $$('.p-answer', el.answers).forEach((button) => { button.disabled = true; });
  if (!state.answered) {
    $$('.p-answer', el.answers).forEach((button) => button.classList.add('is-dim'));
    showLocked('missed');
  }
}

function paintSelection() {
  $$('.p-answer', el.answers).forEach((button) => {
    const isSelected = Number(button.dataset.option) === state.selected;
    button.classList.toggle('is-selected', isSelected);
    button.classList.toggle('is-dim', state.selected !== null && !isSelected);
  });
}

function lockAnswers() {
  $$('.p-answer', el.answers).forEach((button) => {
    button.disabled = true;
    const isSelected = Number(button.dataset.option) === state.selected;
    if (state.selected === null) {
      button.classList.add('is-dim');
    } else {
      button.classList.toggle('is-selected', isSelected);
      button.classList.toggle('is-dim', !isSelected);
    }
  });
}

function showLocked(kind) {
  el.locked.classList.remove('is-hidden');
  if (kind === 'missed') {
    el.locked.classList.add('is-missed');
    el.lockedIcon.innerHTML = icon('clock');
    el.lockedText.textContent = t('play.timesUp', "Time's up! No answer this round.");
  } else {
    el.locked.classList.remove('is-missed');
    el.lockedIcon.innerHTML = icon('lock');
    el.lockedText.textContent = t('play.lockedIn', 'Locked in! Waiting for the reveal…');
  }
}

async function submitAnswer(option) {
  if (state.screen !== 'question' || state.answered || state.submitting) return;
  if (!Number.isInteger(option) || option < 0) return;
  state.submitting = true;
  state.selected = option;
  paintSelection();
  sound.click();

  const response = await emitAck('player:answer', { option });
  if (response.ok) {
    state.answered = true;
    state.submitting = false;
    lockAnswers();
    showLocked('answered');
    sound.pop();
    return;
  }

  state.submitting = false;
  if (response.code === 'answered') {
    state.answered = true;
    lockAnswers();
    showLocked('answered');
    return;
  }
  state.selected = null;
  paintSelection();
  $$('.p-answer', el.answers).forEach((button) => { button.disabled = false; });
  toast(response.error || t('play.answerRejected', 'That answer was not accepted. Try again!'), { icon: 'warning', tone: 'bad' });
}

/* ----------------------------- dynamite ----------------------------- */
function showDynamite(dynamite) {
  if (!dynamite) return;
  state.dynId = dynamite.id;
  state.dynPending = false;
  el.dynamite.style.left = `${Number(dynamite.x) || 50}%`;
  el.dynamite.style.top = `${Number(dynamite.y) || 50}%`;
  el.dynamite.classList.remove('is-hidden');
  el.dynBtn.disabled = false;
  el.dynBtn.classList.remove('is-grabbed');
  sound.spawn();
  if (state.dynTimeout) window.clearTimeout(state.dynTimeout);
  const leftMs = Math.max(0, Number(dynamite.endsAt) - serverNow());
  state.dynTimeout = window.setTimeout(() => {
    if (state.screen === 'question') hideDynamite();
  }, leftMs + 250);
}

function hideDynamite() {
  el.dynamite.classList.add('is-hidden');
  state.dynId = null;
  state.dynPending = false;
  if (state.dynTimeout) {
    window.clearTimeout(state.dynTimeout);
    state.dynTimeout = null;
  }
}

async function grabDynamite() {
  if (!state.dynId || state.dynPending || state.screen !== 'question') return;
  state.dynPending = true;
  el.dynBtn.disabled = true;
  el.dynBtn.classList.add('is-grabbed');
  const id = state.dynId;
  const response = await emitAck('player:grab', { id });
  if (!response.ok) {
    state.dynPending = false;
    hideDynamite();
    toast(t('play.tooLate', 'Too late — the dynamite is gone!'), { icon: 'sparkles', tone: 'bad' });
    return;
  }
  sound.boom();
  window.setTimeout(() => hideDynamite(), 380);
}

function apiHideBoom() {
  el.boom.classList.remove('is-booming');
}

function boomOnPlayer() {
  el.boom.classList.remove('is-booming');
  void el.boom.offsetWidth;
  el.boom.classList.add('is-booming');
  window.setTimeout(() => el.boom.classList.remove('is-booming'), 950);
}

/* ----------------------------- reveal ----------------------------- */
function showReveal(reveal) {
  stopQuestionTimer();
  hideDynamite();
  apiHideBoom();
  state.question = null;
  setScreen('reveal');
  syncClock(reveal.serverNow);

  const index = Number.isInteger(reveal.index) ? reveal.index : 0;
  const total = Number(reveal.total) || (index + 1);
  setProgress(el.revealProgressBar, index, total);
  el.revealQ.textContent = `Q${index + 1}`;

  const result = reveal.results?.[state.playerId] || null;
  const correctIndex = Number(reveal.correctIndex) || 0;
  const correctOption = reveal.question?.options?.[correctIndex] || '…';
  const chosenOption = result?.option != null ? reveal.question?.options?.[result.option] : null;

  el.resultCard.className = 'p-result';
  if (result?.correct) {
    el.resultCard.classList.add('is-correct');
    el.resultIcon.innerHTML = icon('check');
    el.resultTitle.textContent = t('play.nailed', 'Nailed it!');
    el.resultSub.textContent = t('play.plusPoints', `+${formatNumber(result.gain)} points`).replace('{n}', formatNumber(result.gain));
    sound.correct();
  } else if (result?.answered) {
    el.resultCard.classList.add('is-wrong');
    el.resultIcon.innerHTML = icon('cross');
    el.resultTitle.textContent = t('play.notQuite', 'Not quite…');
    el.resultSub.textContent = t('play.noPoints', 'No points this round');
    sound.wrong();
  } else {
    el.resultCard.classList.add('is-missed');
    el.resultIcon.innerHTML = icon('clock');
    el.resultTitle.textContent = t('play.timesUpShort', "Time's up!");
    el.resultSub.textContent = t('play.noAnswer', 'No answer submitted');
    sound.pop();
  }

  el.correctShape.className = `p-correct-shape ${answerClass(correctIndex)}`;
  el.correctShape.innerHTML = shapeSVG(correctIndex);
  el.correctText.textContent = correctOption;

  if (result?.answered && chosenOption) {
    el.yourAnswer.classList.remove('is-hidden');
    el.yourAnswer.classList.toggle('is-right', Boolean(result.correct));
    el.yourAnswer.textContent = result.correct ? t('play.youGotIt', 'You got it') : t('play.youAnswer', `You: ${chosenOption}`).replace('{answer}', chosenOption);
  } else {
    el.yourAnswer.classList.add('is-hidden');
  }

  if (reveal.explanation) {
    el.fact.classList.remove('is-hidden');
    el.factText.textContent = reveal.explanation;
  } else {
    el.fact.classList.add('is-hidden');
  }

  el.rank.textContent = result?.rank ? `#${result.rank}` : '–';
  el.score.textContent = formatNumber(result?.score ?? state.you?.score ?? 0);

  if (reveal.dynamiteWinner && reveal.dynamiteWinner.name === state.playerName) {
    state.myDynamite = Number(reveal.dynamiteWinner.grabs) || state.myDynamite;
  }
  el.dynCount.innerHTML = `${state.myDynamite} ${icon('dynamite')}`;

  if (state.you && result) {
    state.you.score = result.score;
    state.you.rank = result.rank;
  }

  const leaderboard = Array.isArray(reveal.leaderboard) ? reveal.leaderboard.slice(0, 5) : [];
  el.leaderboard.innerHTML = leaderboard.map((player) => {
    const isYou = player.id === state.playerId;
    return `<div class="p-lb-row${isYou ? ' is-you' : ''}">
      <span class="p-lb-rank">${player.rank ?? '–'}</span>
      ${avatarHTML(player.avatar)}
      <span class="p-lb-name">${esc(player.name)}${isYou ? `<em>${t('common.youTag', 'you')}</em>` : ''}</span>
      <span class="p-lb-score">${formatNumber(player.score)}</span>
    </div>`;
  }).join('');

  if (reveal.dynamiteWinner) {
    const mine = reveal.dynamiteWinner.name === state.playerName;
    el.dynWin.classList.remove('is-hidden');
    el.dynWin.classList.toggle('is-you', mine);
    el.dynWin.innerHTML = mine
      ? `${icon('dynamite')} ${t('play.youGrabbed', 'You grabbed the dynamite! +200 points')}`
      : `${icon('dynamite')} ${t('play.otherGrabbed', `${esc(reveal.dynamiteWinner.name)} grabbed the dynamite (+200)}`).replace('{name}', esc(reveal.dynamiteWinner.name))}`;
  } else {
    el.dynWin.classList.add('is-hidden');
  }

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
}

/* ----------------------------- final ----------------------------- */
function podiumSlot(rank, player) {
  if (!player) {
    return `<div class="p-podium-slot place-${rank}">
      <div class="p-podium-person">
        <span class="avatar" style="background:rgba(255,255,255,0.12)">${icon('users')}</span>
        <span class="p-podium-name">—</span>
        <span class="p-podium-score">—</span>
      </div>
      <div class="p-podium-block">${rank}</div>
    </div>`;
  }
  const isYou = player.id === state.playerId;
  return `<div class="p-podium-slot place-${rank}${isYou ? ' is-you' : ''}">
    <div class="p-podium-person">
      ${avatarHTML(player.avatar)}
      <span class="p-podium-name">${esc(player.name)}${isYou ? ` <em>${t('common.youTag', 'you')}</em>` : ''}</span>
      <span class="p-podium-score">${formatNumber(player.score)} pts</span>
    </div>
    <div class="p-podium-block">${rank}</div>
  </div>`;
}

function showFinal(final, party = false) {
  stopQuestionTimer();
  stopRevealTimer();
  hideDynamite();
  apiHideBoom();
  setScreen('final');
  const podium = Array.isArray(final.podium) ? final.podium : [];
  const standings = Array.isArray(final.standings) ? final.standings : [];
  const totalPlayers = Number(final.totalPlayers) || standings.length;
  const me = standings.find((player) => player.id === state.playerId) || state.you || null;
  if (me) {
    state.you = me;
    state.myDynamite = Number(me.dynamite) || 0;
  }

  if (me?.rank === 1) {
    el.finalTitle.textContent = t('play.youWon', 'You won the boom!');
    el.finalSub.textContent = t('play.finalScore', `${formatNumber(me.score)} points · ${me.correct || 0} correct`).replace('{s}', formatNumber(me.score)).replace('{c}', me.correct || 0);
  } else if (me?.rank && me.rank <= 3) {
    el.finalTitle.textContent = t('play.podium', `Podium finish — #${me.rank}!`).replace('{n}', me.rank);
    el.finalSub.textContent = t('play.finalScore', `${formatNumber(me.score)} points · ${me.correct || 0} correct`).replace('{s}', formatNumber(me.score)).replace('{c}', me.correct || 0);
  } else if (me) {
    el.finalTitle.textContent = t('play.finished', `You finished #${me.rank}.`).replace('{n}', me.rank);
    el.finalSub.textContent = t('play.finalScoreDyn', `${formatNumber(me.score)} points · ${me.correct || 0} correct · ${state.myDynamite} dynamite`).replace('{s}', formatNumber(me.score)).replace('{c}', me.correct || 0).replace('{d}', state.myDynamite);
  } else {
    el.finalTitle.textContent = t('play.finalTitle', 'What a boom.');
    el.finalSub.textContent = t('play.finalSummary', `${totalPlayers} players · ${final.game?.questionCount || 0} questions`).replace('{p}', totalPlayers).replace('{q}', final.game?.questionCount || 0);
  }

  el.podium.innerHTML = [0, 1, 2].map((index) => podiumSlot(index + 1, podium[index])).join('');

  const champ = final.dynamiteChamp || null;
  if (champ) {
    const mine = champ.name === state.playerName;
    el.finalChamp.classList.remove('is-empty');
    el.finalChamp.innerHTML = `
      ${avatarHTML(champ.avatar)}
      <div class="pf-copy">
        <small>${t('host.dynamiteChamp', 'Dynamite champion')}</small>
        <strong>${mine ? t('common.you', 'You!') : esc(champ.name)}</strong>
        <span class="pf-sub">${champ.grabs === 1 ? t('host.grabbedOne', '1 stick grabbed') : t('host.grabbed', `${champ.grabs} sticks grabbed`).replace('{n}', champ.grabs)}</span>
      </div>
      <span class="pf-emoji" aria-hidden="true">${icon('dynamite')}</span>`;
    if (mine) state.myDynamite = Number(champ.grabs) || state.myDynamite;
  } else {
    el.finalChamp.classList.add('is-empty');
    el.finalChamp.innerHTML = `${icon('dynamite')} ${t('host.noChampSub2', 'Nobody grabbed the dynamite this time.')}`;
  }

  if (me) {
    el.finalYou.classList.remove('is-hidden');
    el.finalYou.innerHTML = `
      ${avatarHTML(me.avatar)}
      <div class="pf-copy">
        <small>Your result</small>
        <strong>${esc(me.name)}</strong>
      </div>
      <div class="pf-stats">
        <b>#${me.rank ?? '–'}</b>
        <span>${formatNumber(me.score)} pts</span>
        ${me.dynamite ? `<span>${icon('dynamite')} ${me.dynamite}</span>` : ''}
      </div>`;
  } else {
    el.finalYou.classList.add('is-hidden');
  }

  el.finalCount.textContent = totalPlayers === 1 ? t('play.playerOne', '1 player') : t('play.playersMany', `${totalPlayers} players`).replace('{n}', totalPlayers);
  el.finalList.innerHTML = standings.map((player) => {
    const isYou = player.id === state.playerId;
    return `<div class="p-final-row${isYou ? ' is-you' : ''}">
      <span class="p-final-rank">${player.rank ?? '–'}</span>
      ${avatarHTML(player.avatar)}
      <span class="p-final-name">${esc(player.name)}${player.isBot ? ` · ${t('common.bot', 'Bot')}` : ''}${isYou ? `<em>${t('common.youTag', 'you')}</em>` : ''}</span>
      ${player.dynamite ? `<span class="p-final-dyn">${icon('dynamite')} ${player.dynamite}</span>` : ''}
      <span class="p-final-score">${formatNumber(player.score)}</span>
    </div>`;
  }).join('');

  if (party) {
    sound.win();
    window.setTimeout(() => boomConfetti({ count: me?.rank === 1 ? 190 : 130 }), 180);
  }
}

/* ----------------------------- end states ----------------------------- */
function endSession({ icon = 'boom', title, message } = {}) {
  title = title || t('play.gameClosed', 'The game ended.');
  message = message || t('play.hostClosedMsg', 'The host closed this game.');
  if (state.ended) return;
  state.ended = true;
  state.joined = false;
  stopQuestionTimer();
  stopRevealTimer();
  clearStartingTimer();
  hideDynamite();
  if (state.pin) sessionStorage.removeItem(tokenKey(state.pin));
  sound.wrong();
  showOverlay({
    icon,
    title,
    message,
    actionLabel: t('common.backHome', 'Back home'),
    onAction: () => { window.location.href = '/'; }
  });
}

/* ----------------------------- socket events ----------------------------- */
socket.on('connect', async () => {
  showReconnect(false);
  if (state.joined && state.pin && state.token && !state.ended) {
    await attemptRejoin(state.pin, state.token, { onReconnect: true });
  }
});

socket.on('disconnect', () => {
  if (state.joined && !state.ended) showReconnect(true);
});

socket.on('lobby:update', (payload) => {
  state.players = payload.players || [];
  state.locked = Boolean(payload.locked);
  if (payload.game) state.game = payload.game;
  const me = state.players.find((player) => player.id === state.playerId);
  if (me) {
    state.you = me;
    state.playerName = me.name;
    state.avatar = me.avatar;
  }
  if (state.screen === 'waiting') renderWaiting();
});

socket.on('game:starting', (payload) => {
  if (payload?.game) state.game = payload.game;
  state.answered = false;
  state.selected = null;
  showStarting(payload?.game || state.game);
});

socket.on('question:start', (question) => {
  showQuestion(question, false);
});

socket.on('answer:count', (payload) => {
  if (state.screen !== 'question') return;
  const answered = Number(payload.answered) || 0;
  const total = Number(payload.total) || state.players.length || 1;
  el.answeredCount.textContent = t('play.answeredCount', `${answered} of ${total} answered`).replace('{a}', answered).replace('{b}', total);
});

socket.on('dynamite:spawn', (payload) => {
  if (state.screen !== 'question') return;
  syncClock(payload.serverNow);
  showDynamite(payload);
});

socket.on('dynamite:won', (payload) => {
  if (state.screen !== 'question') return;
  const mine = payload.playerId === state.playerId;
  hideDynamite();
  if (mine) {
    state.myDynamite = Number(payload.grabs) || state.myDynamite + 1;
    if (state.you) state.you.score = payload.score;
    boomOnPlayer();
    sound.boom();
    toast(t('play.youGrabbedToast', 'You grabbed the dynamite! +200'), { icon: 'dynamite', tone: 'boom' });
  } else {
    toast(t('play.otherGrabbedToast', `${payload.name} grabbed the dynamite!`).replace('{name}', payload.name), { icon: 'sparkles', tone: 'bad' });
  }
});

socket.on('dynamite:gone', () => {
  if (state.screen === 'question') hideDynamite();
});

socket.on('question:reveal', (reveal) => {
  showReveal(reveal);
});

socket.on('game:end', (final) => {
  showFinal(final, true);
});

socket.on('game:reset', (payload) => {
  state.game = payload.game || state.game;
  state.players = payload.players || [];
  state.locked = Boolean(payload.locked);
  const me = state.players.find((player) => player.id === state.playerId);
  if (me) state.you = me;
  state.playerName = state.you?.name || state.playerName;
  state.avatar = state.you?.avatar || state.avatar;
  state.myDynamite = 0;
  state.answered = false;
  state.selected = null;
  state.question = null;
  showWaiting();
  toast(t('play.newRound', 'New round! Back to the lobby.'), { icon: 'party', tone: 'good' });
});

socket.on('player:kicked', () => {
  endSession({
    icon: 'boot',
    title: 'You got kicked.',
    message: 'The host removed you from the lobby. Rude. But them\'s the rules.'
  });
});

socket.on('player:replaced', () => {
  endSession({
    icon: 'users',
    title: 'This game is open elsewhere.',
    message: 'Your player was taken over in another tab or device. Stick to one screen per player!'
  });
});

socket.on('host:gone', () => {
  endSession({
    icon: 'sparkles',
    title: 'The host closed the game.',
    message: 'That PIN is done. Head home and join a fresh game.'
  });
});

/* ----------------------------- join wiring ----------------------------- */
wireSound();

avatarPicker = buildAvatarPicker(el.avatarPicker, (() => {
  try { return localStorage.getItem('boomlet:avatar'); } catch { return null; }
})(), (id) => {
  state.avatar = id;
});
state.avatar = avatarPicker.value;

try {
  const savedName = localStorage.getItem('boomlet:nickname');
  if (savedName) el.nameInput.value = savedName;
} catch { /* ignore */ }

el.pinInput.addEventListener('input', () => {
  el.pinInput.value = cleanPin(el.pinInput.value);
  el.pinInput.classList.remove('shake');
  setError(el.pinError, '');
});

el.pinForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const pin = cleanPin(el.pinInput.value);
  if (!/^\d{6}$/.test(pin)) {
    el.pinInput.classList.add('shake');
    window.setTimeout(() => el.pinInput.classList.remove('shake'), 450);
    setError(el.pinError, t('play.enterPin', 'Enter the six-digit game PIN from the host screen.'));
    el.pinInput.focus();
    return;
  }
  state.pin = pin;
  paintUrl();
  sound.click();
  showCharacterStep();
});

el.changePinBtn.addEventListener('click', () => {
  el.pinInput.value = state.pin || '';
  showPinStep();
});

el.nameInput.addEventListener('input', () => setError(el.joinError, ''));

el.randomAvatarBtn.addEventListener('click', () => {
  const id = randomAvatarId();
  avatarPicker.set(id);
  state.avatar = id;
  sound.pop();
});

el.joinForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (state.rejoinBusy) return;
  const name = el.nameInput.value.replace(/\s+/g, ' ').trim();
  if (!name) {
    setError(el.joinError, t('play.nameNeeded', 'Give yourself a nickname first!'));
    el.nameInput.focus();
    return;
  }
  if (name.length < 2) {
    setError(el.joinError, t('play.nameShort', 'At least two characters, please.'));
    el.nameInput.focus();
    return;
  }
  if (!state.pin) {
    showPinStep(t('play.pinFirst', 'Enter a game PIN first.'));
    return;
  }

  state.playerName = name;
  state.avatar = avatarPicker.value;
  const original = el.joinBtn.innerHTML;
  el.joinBtn.disabled = true;
  el.joinBtn.textContent = t('play.joining', 'Joining…');
  setError(el.joinError, '');

  const response = await emitAck('player:join', { pin: state.pin, name, avatar: state.avatar });
  el.joinBtn.disabled = false;
  el.joinBtn.innerHTML = original;

  if (!response.ok) {
    if (response.code === 'no-game') {
      showPinStep(response.error || t('play.noGame', "We couldn't find a game with that PIN."));
      el.pinInput.focus();
      return;
    }
    if (response.code === 'started') {
      showOverlay({
        icon: 'flag',
        title: t('play.tooLateTitle', 'Too late!'),
        message: t('play.tooLateMsg', 'That game already started. Ask the host to reopen the lobby, or try another PIN.'),
        actionLabel: t('play.tryAnother', 'Try another PIN'),
        onAction: () => {
          state.pin = null;
          el.pinInput.value = '';
          window.history.replaceState({}, '', '/play');
          showPinStep();
        }
      });
      return;
    }
    setError(el.joinError, response.error || t('play.joinFail', 'Could not join that game.'));
    if (response.code === 'name-taken') el.nameInput.focus();
    return;
  }

  state.pin = response.pin;
  state.token = response.token;
  state.playerId = response.playerId;
  state.joined = true;
  state.ended = false;
  const you = response.snapshot?.you;
  if (you) {
    state.playerName = you.name;
    state.avatar = you.avatar;
    state.you = you;
    state.myDynamite = Number(you.dynamite) || 0;
  }
  sessionStorage.setItem(tokenKey(response.pin), response.token);
  paintUrl();
  rememberIdentity();
  sound.join();
  applySnapshot(response.snapshot);
});

el.answers.addEventListener('click', (event) => {
  const button = event.target.closest('[data-option]');
  if (!button) return;
  submitAnswer(Number(button.dataset.option));
});

el.dynBtn.addEventListener('click', grabDynamite);

window.addEventListener('boomlet:lang', () => {
  if (state.screen === 'waiting') renderWaiting();
});

/* ----------------------------- boot ----------------------------- */
async function boot() {
  const pinParam = cleanPin(params.get('pin'));
  if (params.get('pin') && !/^\d{6}$/.test(pinParam)) {
    showPinStep('That PIN looks wrong. Game PINs have six digits.');
    return;
  }

  if (pinParam) {
    state.pin = pinParam;
    el.chosenPin.textContent = formatPin(pinParam);
    paintUrl();
    let token = null;
    try { token = sessionStorage.getItem(tokenKey(pinParam)); } catch { /* ignore */ }
    if (token) {
      setScreen('loading');
      const restored = await attemptRejoin(pinParam, token);
      if (restored) return;
      state.pin = pinParam;
      el.chosenPin.textContent = formatPin(pinParam);
      showPinStep('We could not rejoin that game. Check the PIN, or ask the host for a new one.');
      return;
    }
    showCharacterStep();
    return;
  }

  showPinStep();
}

boot();
