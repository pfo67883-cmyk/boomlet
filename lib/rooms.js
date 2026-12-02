import crypto from 'node:crypto';
import { getGameById, sanitizeCustomGame } from './games.js';
import { AVATARS } from '../shared/avatars.js';

export const sessions = new Map();
export const DYNAMITE_POINTS = 200;
export const MAX_PLAYERS = 60;
const HOST_GRACE_MS = 25000;

const BOT_NAMES = [
  'TNTina', 'Boomer', 'Sparky', 'Fuse', 'Ka-Bot', 'Blaster', 'Dyna', 'Rocket',
  'Kaboom', 'Sizzle', 'Nitro', 'Ember', 'Wildfire', 'Zap', 'TNTom', 'Cinder',
  'Boomerang', 'Short Fuse'
];

export const roomOf = (pin) => `game:${pin}`;
const token = () => crypto.randomBytes(18).toString('hex');
export const randomInt = (min, max) => crypto.randomInt(min, max + 1);

export function makePin() {
  for (let i = 0; i < 100; i += 1) {
    const pin = String(crypto.randomInt(100000, 1000000));
    if (!sessions.has(pin)) return pin;
  }
  throw new Error('Could not allocate a game PIN');
}

export function publicGame(game) {
  return {
    title: game.title,
    emoji: game.emoji,
    theme: game.theme || 'galaxy',
    description: game.description || '',
    questionCount: game.questions.length
  };
}

export function publicPlayer(player) {
  return {
    id: player.id,
    name: player.name,
    avatar: player.avatar,
    isBot: player.isBot,
    connected: player.connected,
    score: player.score,
    dynamite: player.dynamite,
    correct: player.correct
  };
}

export function rankedPlayers(session) {
  return [...session.players.values()]
    .sort((a, b) => b.score - a.score || b.dynamite - a.dynamite || a.name.localeCompare(b.name))
    .map((player, index) => ({ ...publicPlayer(player), rank: index + 1 }));
}

export function findPlayerByToken(session, playerToken) {
  if (!playerToken) return null;
  for (const player of session.players.values()) {
    if (player.token && player.token === playerToken) return player;
  }
  return null;
}

export function createSession(game, socket) {
  const pin = makePin();
  const session = {
    pin,
    game,
    hostToken: token(),
    hostSocketId: socket.id,
    hostGraceTimer: null,
    state: 'lobby',
    locked: false,
    players: new Map(),
    qIndex: -1,
    answers: new Map(),
    currentQuestion: null,
    questionSource: null,
    endsAt: 0,
    dynamite: null,
    lastReveal: null,
    lastFinal: null,
    timers: new Set(),
    endingSoon: false,
    destroyed: false,
    createdAt: Date.now()
  };
  sessions.set(pin, session);
  socket.join(roomOf(pin));
  socket.data.pin = pin;
  socket.data.role = 'host';
  return session;
}

export function attachHostSocket(session, socket) {
  if (session.hostGraceTimer) {
    clearTimeout(session.hostGraceTimer);
    session.hostGraceTimer = null;
  }
  session.hostSocketId = socket.id;
  socket.join(roomOf(session.pin));
  socket.data.pin = session.pin;
  socket.data.role = 'host';
}

export function markHostAway(io, session) {
  session.hostSocketId = null;
  if (session.hostGraceTimer) clearTimeout(session.hostGraceTimer);
  session.hostGraceTimer = setTimeout(() => {
    if (sessions.get(session.pin) === session && !session.hostSocketId) {
      destroySession(io, session);
    }
  }, HOST_GRACE_MS);
}

export function destroySession(io, session) {
  if (session.destroyed) return;
  session.destroyed = true;
  clearGameTimers(session);
  if (session.hostGraceTimer) {
    clearTimeout(session.hostGraceTimer);
    session.hostGraceTimer = null;
  }
  sessions.delete(session.pin);
  io.to(roomOf(session.pin)).emit('host:gone');
}

export function later(session, fn, ms) {
  const timer = setTimeout(() => {
    session.timers.delete(timer);
    try {
      fn();
    } catch (error) {
      console.error('Timer error:', error);
    }
  }, ms);
  session.timers.add(timer);
  return timer;
}

export function clearGameTimers(session) {
  for (const timer of session.timers) clearTimeout(timer);
  session.timers.clear();
  session.endingSoon = false;
}

export function lobbyUpdate(io, session) {
  io.to(roomOf(session.pin)).emit('lobby:update', {
    pin: session.pin,
    state: session.state,
    locked: session.locked,
    players: rankedPlayers(session),
    game: publicGame(session.game)
  });
}

export function addBot(session) {
  const usedNames = new Set([...session.players.values()].map((p) => p.name.toLowerCase()));
  const usedAvatars = new Set([...session.players.values()].map((p) => p.avatar));
  let name = BOT_NAMES.find((candidate) => !usedNames.has(candidate.toLowerCase()));
  if (!name) {
    let suffix = 2;
    const base = BOT_NAMES[randomInt(0, BOT_NAMES.length - 1)];
    name = `${base} ${suffix}`;
    while (usedNames.has(name.toLowerCase())) {
      suffix += 1;
      name = `${base} ${suffix}`;
    }
  }
  let avatar = AVATARS.find((a) => !usedAvatars.has(a.id))?.id;
  if (!avatar) avatar = AVATARS[randomInt(0, AVATARS.length - 1)].id;

  const bot = {
    id: `bot-${token().slice(0, 8)}`,
    token: null,
    name,
    avatar,
    isBot: true,
    connected: true,
    socketId: null,
    score: 0,
    correct: 0,
    dynamite: 0,
    answeredOption: null,
    lastCorrect: null,
    gain: 0,
    answeredAt: 0
  };
  session.players.set(bot.id, bot);
  return bot;
}

export function buildHostSnapshot(session) {
  const ranked = rankedPlayers(session);
  const snapshot = {
    pin: session.pin,
    state: session.state,
    locked: session.locked,
    game: publicGame(session.game),
    players: ranked
  };
  if (session.state === 'question' && session.currentQuestion) {
    snapshot.question = {
      ...session.currentQuestion,
      players: ranked,
      answered: session.answers.size,
      dynamite: session.dynamite && !session.dynamite.winner
        ? { ...session.dynamite, serverNow: Date.now() }
        : null,
      serverNow: Date.now()
    };
  }
  if (session.state === 'reveal' && session.lastReveal) {
    snapshot.reveal = { ...session.lastReveal, serverNow: Date.now() };
  }
  if (session.state === 'ended' && session.lastFinal) {
    snapshot.final = session.lastFinal;
  }
  return snapshot;
}

export function buildPlayerSnapshot(session, player) {
  const ranked = rankedPlayers(session);
  const me = ranked.find((p) => p.id === player.id) || { ...publicPlayer(player), rank: null };
  const snapshot = {
    pin: session.pin,
    state: session.state,
    locked: session.locked,
    game: publicGame(session.game),
    players: ranked,
    you: me
  };
  if (session.state === 'question' && session.currentQuestion) {
    snapshot.question = {
      ...session.currentQuestion,
      serverNow: Date.now(),
      answered: session.answers.size,
      youAnswered: player.answeredOption != null,
      yourOption: player.answeredOption ?? null,
      dynamite: session.dynamite && !session.dynamite.winner
        ? {
            id: session.dynamite.id,
            x: session.dynamite.x,
            y: session.dynamite.y,
            endsAt: session.dynamite.endsAt,
            serverNow: Date.now()
          }
        : null
    };
  }
  if (session.state === 'reveal' && session.lastReveal) {
    snapshot.reveal = { ...session.lastReveal, serverNow: Date.now() };
  }
  if (session.state === 'starting') snapshot.starting = true;
  if (session.state === 'ended' && session.lastFinal) snapshot.final = session.lastFinal;
  return snapshot;
}

export function addHumanPlayer(session, socket, name, avatarId) {
  const player = {
    id: `p-${token().slice(0, 10)}`,
    token: token(),
    name,
    avatar: avatarId,
    isBot: false,
    connected: true,
    socketId: socket.id,
    score: 0,
    correct: 0,
    dynamite: 0,
    answeredOption: null,
    lastCorrect: null,
    gain: 0,
    answeredAt: 0
  };
  session.players.set(player.id, player);
  return player;
}

export function attachPlayerSocket(session, player, socket) {
  if (player.socketId && player.socketId !== socket.id) {
    const oldSocket = socket.nsp.sockets.get(player.socketId);
    if (oldSocket) {
      oldSocket.leave(roomOf(session.pin));
      oldSocket.data.pin = null;
      oldSocket.data.playerId = null;
      oldSocket.emit('player:replaced');
    }
  }
  player.socketId = socket.id;
  player.connected = true;
  socket.join(roomOf(session.pin));
  socket.data.pin = session.pin;
  socket.data.role = 'player';
  socket.data.playerId = player.id;
}

export function removePlayer(io, session, player) {
  session.players.delete(player.id);
  session.answers.delete(player.id);
  if (player.socketId) {
    const playerSocket = io.sockets.sockets.get(player.socketId);
    if (playerSocket) {
      playerSocket.leave(roomOf(session.pin));
      playerSocket.data.pin = null;
      playerSocket.data.playerId = null;
      playerSocket.emit('player:kicked');
    }
  }
  lobbyUpdate(io, session);
}

export function startGame(io, session) {
  clearGameTimers(session);
  session.state = 'starting';
  session.qIndex = -1;
  session.answers.clear();
  session.dynamite = null;
  session.lastReveal = null;
  session.lastFinal = null;
  for (const player of session.players.values()) {
    player.score = 0;
    player.correct = 0;
    player.dynamite = 0;
    player.answeredOption = null;
    player.lastCorrect = null;
    player.gain = 0;
  }
  io.to(roomOf(session.pin)).emit('game:starting', {
    countdown: 3,
    game: publicGame(session.game)
  });
  later(session, () => startQuestion(io, session, 0), 3150);
}

export function startQuestion(io, session, index) {
  if (!session.game.questions[index]) {
    endGame(io, session);
    return;
  }
  clearGameTimers(session);
  const question = session.game.questions[index];
  session.state = 'question';
  session.qIndex = index;
  session.answers.clear();
  session.dynamite = null;
  session.lastReveal = null;
  session.questionSource = question;
  for (const player of session.players.values()) {
    player.answeredOption = null;
    player.lastCorrect = null;
    player.gain = 0;
    player.answeredAt = 0;
  }
  const now = Date.now();
  session.endsAt = now + question.time * 1000;
  session.currentQuestion = {
    index,
    total: session.game.questions.length,
    prompt: question.text,
    media: question.media || '',
    options: question.options,
    timeLimit: question.time,
    endsAt: session.endsAt,
    serverNow: now,
    game: { title: session.game.title, emoji: session.game.emoji },
    players: rankedPlayers(session)
  };
  io.to(roomOf(session.pin)).emit('question:start', {
    ...session.currentQuestion,
    serverNow: Date.now(),
    answered: 0,
    dynamite: null
  });

  later(session, () => endQuestion(io, session), question.time * 1000 + 120);

  for (const player of session.players.values()) {
    if (!player.isBot) continue;
    const delay = randomInt(1400, Math.max(2000, Math.min(9200, question.time * 1000 - 1000)));
    later(session, () => {
      if (session.state !== 'question' || session.qIndex !== index) return;
      const right = Math.random() < 0.64;
      let choice = question.correct;
      if (!right) {
        const wrong = question.options.map((_, i) => i).filter((i) => i !== question.correct);
        choice = wrong[randomInt(0, wrong.length - 1)];
      }
      recordAnswer(io, session, player, choice);
    }, delay);
  }

  const spawnWindow = Math.max(3000, Math.min(9000, question.time * 1000 - 5000));
  const spawnDelay = randomInt(Math.min(2800, spawnWindow), spawnWindow);
  later(session, () => spawnDynamite(io, session), spawnDelay);
}

function scheduleEarlyEnd(io, session) {
  const participants = [...session.players.values()].filter((p) => p.isBot || p.connected);
  if (!participants.length) return;
  if (!participants.every((p) => p.answeredOption != null)) return;
  if (session.endingSoon) return;
  session.endingSoon = true;
  later(session, () => endQuestion(io, session), 1100);
}

export function recordAnswer(io, session, player, option) {
  if (session.state !== 'question' || player.answeredOption != null) return false;
  const question = session.questionSource;
  if (!Number.isInteger(option) || option < 0 || option >= question.options.length) return false;
  const maxTime = question.time * 1000;
  const remaining = Math.max(0, Math.min(maxTime, session.endsAt - Date.now()));
  const correct = option === question.correct;
  const points = correct ? 500 + Math.round(500 * (remaining / maxTime)) : 0;
  player.answeredOption = option;
  player.answeredAt = Date.now();
  player.lastCorrect = correct;
  player.gain = points;
  player.score += points;
  if (correct) player.correct += 1;
  session.answers.set(player.id, { option, at: player.answeredAt, points, correct });
  io.to(roomOf(session.pin)).emit('answer:count', {
    answered: session.answers.size,
    total: session.players.size,
    playerId: player.id
  });
  scheduleEarlyEnd(io, session);
  return true;
}

export function spawnDynamite(io, session) {
  if (session.state !== 'question') return;
  const timeLeft = session.endsAt - Date.now();
  if (timeLeft < 3000) return;
  const duration = Math.min(4800, Math.max(2600, timeLeft - 500));
  const dynamite = {
    id: `d-${token().slice(0, 8)}`,
    x: randomInt(16, 84),
    y: randomInt(22, 64),
    endsAt: Date.now() + duration,
    winner: null
  };
  session.dynamite = dynamite;
  io.to(roomOf(session.pin)).emit('dynamite:spawn', {
    id: dynamite.id,
    x: dynamite.x,
    y: dynamite.y,
    endsAt: dynamite.endsAt,
    serverNow: Date.now(),
    points: DYNAMITE_POINTS
  });

  later(session, () => {
    if (session.dynamite && session.dynamite.id === dynamite.id && !session.dynamite.winner) {
      session.dynamite = null;
      io.to(roomOf(session.pin)).emit('dynamite:gone', { id: dynamite.id });
    }
  }, duration + 60);

  for (const player of session.players.values()) {
    if (!player.isBot || Math.random() > 0.22) continue;
    const grabDelay = randomInt(700, Math.max(1000, duration - 500));
    later(session, () => {
      if (session.state !== 'question' || session.qIndex < 0) return;
      if (!session.dynamite || session.dynamite.id !== dynamite.id || session.dynamite.winner) return;
      awardDynamite(io, session, player);
    }, grabDelay);
  }
}

export function awardDynamite(io, session, player) {
  const dynamite = session.dynamite;
  if (!dynamite || dynamite.winner || session.state !== 'question') return false;
  if (Date.now() > dynamite.endsAt + 300) return false;
  dynamite.winner = player.id;
  player.dynamite += 1;
  player.score += DYNAMITE_POINTS;
  io.to(roomOf(session.pin)).emit('dynamite:won', {
    id: dynamite.id,
    playerId: player.id,
    name: player.name,
    avatar: player.avatar,
    points: DYNAMITE_POINTS,
    grabs: player.dynamite,
    score: player.score,
    serverNow: Date.now()
  });
  return true;
}

export function endQuestion(io, session) {
  if (session.state !== 'question') return;
  clearGameTimers(session);
  const question = session.questionSource;
  if (!question) {
    endGame(io, session);
    return;
  }
  const dynamiteWinnerId = session.dynamite?.winner || null;
  if (session.dynamite && !session.dynamite.winner) {
    io.to(roomOf(session.pin)).emit('dynamite:gone', { id: session.dynamite.id });
  }
  session.dynamite = null;
  session.state = 'reveal';

  const counts = question.options.map((_, optionIndex) =>
    [...session.answers.values()].filter((answer) => answer.option === optionIndex).length
  );
  const ranked = rankedPlayers(session);
  const rankMap = new Map(ranked.map((p) => [p.id, p.rank]));
  const results = {};
  for (const player of session.players.values()) {
    const answer = session.answers.get(player.id);
    results[player.id] = {
      answered: !!answer,
      correct: !!answer?.correct,
      option: answer?.option ?? null,
      gain: answer?.points ?? 0,
      score: player.score,
      rank: rankMap.get(player.id) ?? null
    };
  }
  const dynWinner = dynamiteWinnerId ? session.players.get(dynamiteWinnerId) : null;
  const now = Date.now();
  session.lastReveal = {
    index: session.qIndex,
    total: session.game.questions.length,
    correctIndex: question.correct,
    counts,
    explanation: question.explanation || '',
    question: {
      prompt: question.text,
      media: question.media || '',
      options: question.options,
      timeLimit: question.time
    },
    results,
    leaderboard: ranked.slice(0, 8),
    totalPlayers: session.players.size,
    dynamiteWinner: dynWinner
      ? { name: dynWinner.name, avatar: dynWinner.avatar, grabs: dynWinner.dynamite }
      : null,
    nextAt: now + 7000,
    serverNow: now,
    game: { title: session.game.title, emoji: session.game.emoji }
  };
  io.to(roomOf(session.pin)).emit('question:reveal', session.lastReveal);
  later(session, () => advance(io, session), 7200);
}

export function advance(io, session) {
  if (session.state !== 'reveal') return;
  clearGameTimers(session);
  if (session.qIndex + 1 < session.game.questions.length) {
    startQuestion(io, session, session.qIndex + 1);
  } else {
    endGame(io, session);
  }
}

export function endGame(io, session) {
  if (session.state === 'ended') return;
  clearGameTimers(session);
  session.state = 'ended';
  session.dynamite = null;
  const ranked = rankedPlayers(session);
  const dynamitePlayers = [...session.players.values()]
    .filter((p) => p.dynamite > 0)
    .sort((a, b) => b.dynamite - a.dynamite || b.score - a.score || a.name.localeCompare(b.name));
  const dynamiteChamp = dynamitePlayers[0] || null;
  session.lastFinal = {
    podium: ranked.slice(0, 3),
    standings: ranked,
    totalPlayers: session.players.size,
    dynamiteChamp: dynamiteChamp
      ? {
          name: dynamiteChamp.name,
          avatar: dynamiteChamp.avatar,
          grabs: dynamiteChamp.dynamite,
          isBot: dynamiteChamp.isBot
        }
      : null,
    game: publicGame(session.game),
    serverNow: Date.now()
  };
  io.to(roomOf(session.pin)).emit('game:end', session.lastFinal);
}

export function resetToLobby(io, session) {
  clearGameTimers(session);
  for (const [id, player] of [...session.players.entries()]) {
    if (!player.isBot && !player.connected) session.players.delete(id);
  }
  for (const player of session.players.values()) {
    player.score = 0;
    player.correct = 0;
    player.dynamite = 0;
    player.answeredOption = null;
    player.lastCorrect = null;
    player.gain = 0;
  }
  session.state = 'lobby';
  session.qIndex = -1;
  session.answers.clear();
  session.currentQuestion = null;
  session.questionSource = null;
  session.dynamite = null;
  session.lastReveal = null;
  session.lastFinal = null;
  session.endsAt = 0;
  io.to(roomOf(session.pin)).emit('game:reset', {
    game: publicGame(session.game),
    players: rankedPlayers(session),
    locked: session.locked
  });
  lobbyUpdate(io, session);
}


