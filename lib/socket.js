import { getGameById, sanitizeCustomGame } from './games.js';
import { AVATARS, AVATAR_IDS } from '../shared/avatars.js';
import {
  sessions, MAX_PLAYERS, roomOf, createSession, publicGame, buildHostSnapshot,
  buildPlayerSnapshot, findPlayerByToken, attachHostSocket, markHostAway,
  destroySession, addBot, addHumanPlayer, attachPlayerSocket, removePlayer,
  lobbyUpdate, recordAnswer, awardDynamite, startGame, advance, resetToLobby
} from './rooms.js';

const respond = (fn, data) => {
  if (typeof fn === 'function') fn(data);
};

const cleanPin = (value) => String(value ?? '').replace(/\D/g, '').slice(0, 6);

const cleanName = (value) => {
  const raw = String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return Array.from(raw).slice(0, 16).join('');
};

function hostSession(socket) {
  const session = sessions.get(socket.data?.pin);
  if (!session || socket.data.role !== 'host' || session.hostSocketId !== socket.id) return null;
  return session;
}

function playerSession(socket) {
  const session = sessions.get(socket.data?.pin);
  if (!session || socket.data.role !== 'player') return null;
  const player = session.players.get(socket.data.playerId);
  if (!player || player.socketId !== socket.id) return null;
  return { session, player };
}

export function bindSockets(io) {
  io.on('connection', (socket) => {
    /* ------------------------------- HOST ------------------------------- */

    socket.on('host:create', (payload, callback) => {
      if (socket.data.role === 'host' && sessions.has(socket.data.pin)) {
        respond(callback, { ok: false, error: 'You are already hosting a game in this tab.' });
        return;
      }
      let game = null;
      if (payload && typeof payload.gameId === 'string') {
        game = getGameById(payload.gameId);
      } else if (payload && payload.game) {
        game = sanitizeCustomGame(payload.game);
      }
      if (!game) {
        respond(callback, { ok: false, error: 'That game could not be loaded.' });
        return;
      }
      const session = createSession(game, socket);
      respond(callback, {
        ok: true,
        hostToken: session.hostToken,
        pin: session.pin,
        state: 'lobby',
        game: publicGame(game),
        players: [],
        locked: false
      });
    });

    socket.on('host:rejoin', (payload, callback) => {
      const pin = cleanPin(payload?.pin);
      const hostToken = String(payload?.hostToken ?? '');
      const session = sessions.get(pin);
      if (!session || !hostToken || session.hostToken !== hostToken) {
        respond(callback, { ok: false, error: 'That hosted game is no longer available.' });
        return;
      }
      attachHostSocket(session, socket);
      respond(callback, {
        ok: true,
        hostToken: session.hostToken,
        pin: session.pin,
        snapshot: buildHostSnapshot(session)
      });
    });

    socket.on('host:addBots', (payload, callback) => {
      const session = hostSession(socket);
      if (!session) return respond(callback, { ok: false, error: 'Host session not found.' });
      if (session.state !== 'lobby') {
        return respond(callback, { ok: false, error: 'You can only add bots in the lobby.' });
      }
      const wanted = Math.max(1, Math.min(6, Number.parseInt(payload?.count, 10) || 3));
      let added = 0;
      while (added < wanted && session.players.size < MAX_PLAYERS) {
        addBot(session);
        added += 1;
      }
      lobbyUpdate(io, session);
      respond(callback, { ok: true, added });
    });

    socket.on('host:kick', (payload, callback) => {
      const session = hostSession(socket);
      if (!session) return respond(callback, { ok: false, error: 'Host session not found.' });
      if (session.state !== 'lobby') {
        return respond(callback, { ok: false, error: 'Players can only be removed in the lobby.' });
      }
      const player = session.players.get(String(payload?.playerId ?? ''));
      if (!player) return respond(callback, { ok: false, error: 'Player not found.' });
      removePlayer(io, session, player);
      respond(callback, { ok: true });
    });

    socket.on('host:lock', (payload, callback) => {
      const session = hostSession(socket);
      if (!session) return respond(callback, { ok: false, error: 'Host session not found.' });
      session.locked = Boolean(payload?.locked);
      lobbyUpdate(io, session);
      respond(callback, { ok: true, locked: session.locked });
    });

    socket.on('host:start', (_payload, callback) => {
      const session = hostSession(socket);
      if (!session) return respond(callback, { ok: false, error: 'Host session not found.' });
      if (session.state !== 'lobby') {
        return respond(callback, { ok: false, error: 'The game has already started.' });
      }
      if (session.players.size === 0) {
        return respond(callback, { ok: false, error: 'Add some players (or bots) first!' });
      }
      startGame(io, session);
      respond(callback, { ok: true });
    });

    socket.on('host:next', (_payload, callback) => {
      const session = hostSession(socket);
      if (!session) return respond(callback, { ok: false, error: 'Host session not found.' });
      if (session.state !== 'reveal') {
        return respond(callback, { ok: false, error: 'Nothing to skip right now.' });
      }
      advance(io, session);
      respond(callback, { ok: true });
    });

    socket.on('host:restart', (_payload, callback) => {
      const session = hostSession(socket);
      if (!session) return respond(callback, { ok: false, error: 'Host session not found.' });
      if (session.state !== 'ended') {
        return respond(callback, { ok: false, error: 'Finish the game first.' });
      }
      resetToLobby(io, session);
      respond(callback, { ok: true });
    });

    socket.on('host:leave', (_payload, callback) => {
      const session = hostSession(socket);
      if (session) {
        destroySession(io, session);
        socket.leave(roomOf(session.pin));
        socket.data.pin = null;
        socket.data.role = null;
      }
      respond(callback, { ok: true });
    });

    /* ------------------------------ PLAYER ------------------------------ */

    socket.on('player:join', (payload, callback) => {
      const pin = cleanPin(payload?.pin);
      const session = sessions.get(pin);
      if (!session) {
        return respond(callback, { ok: false, code: 'no-game', error: "We couldn't find a game with that PIN." });
      }

      const token = typeof payload?.token === 'string' ? payload.token : '';
      if (token) {
        const existing = findPlayerByToken(session, token);
        if (existing) {
          attachPlayerSocket(session, existing, socket);
          respond(callback, {
            ok: true,
            reconnected: true,
            pin: session.pin,
            playerId: existing.id,
            token: existing.token,
            snapshot: buildPlayerSnapshot(session, existing)
          });
          if (session.state === 'lobby') lobbyUpdate(io, session);
          return;
        }
      }

      if (session.state !== 'lobby') {
        return respond(callback, { ok: false, code: 'started', error: 'This game is already in progress.' });
      }
      if (session.locked) {
        return respond(callback, { ok: false, code: 'locked', error: 'The host locked this lobby. Hang tight!' });
      }
      if (session.players.size >= MAX_PLAYERS) {
        return respond(callback, { ok: false, code: 'full', error: 'This lobby is completely full.' });
      }

      const name = cleanName(payload?.name);
      if (!name) {
        return respond(callback, { ok: false, code: 'invalid-name', error: 'Give yourself a nickname first!' });
      }
      const taken = [...session.players.values()].some(
        (p) => p.name.toLowerCase() === name.toLowerCase()
      );
      if (taken) {
        return respond(callback, { ok: false, code: 'name-taken', error: 'That name is already in the lobby. Try another!' });
      }

      const requestedAvatar = String(payload?.avatar ?? '');
      const avatar = AVATAR_IDS.includes(requestedAvatar)
        ? requestedAvatar
        : AVATARS[Math.floor(Math.random() * AVATARS.length)].id;

      const player = addHumanPlayer(session, socket, name, avatar);
      attachPlayerSocket(session, player, socket);
      respond(callback, {
        ok: true,
        pin: session.pin,
        playerId: player.id,
        token: player.token,
        snapshot: buildPlayerSnapshot(session, player)
      });
      lobbyUpdate(io, session);
    });

    socket.on('player:answer', (payload, callback) => {
      const found = playerSession(socket);
      if (!found) return respond(callback, { ok: false, error: 'Player session not found.' });
      const { session, player } = found;
      if (session.state !== 'question') {
        return respond(callback, { ok: false, error: 'There is no question to answer right now.' });
      }
      if (player.answeredOption != null) {
        return respond(callback, { ok: false, code: 'answered', error: 'You already locked in an answer.' });
      }
      const success = recordAnswer(io, session, player, payload?.option);
      respond(callback, success ? { ok: true } : { ok: false, error: 'That answer was not accepted.' });
    });

    socket.on('player:grab', (payload, callback) => {
      const found = playerSession(socket);
      if (!found) return respond(callback, { ok: false, error: 'Player session not found.' });
      const { session, player } = found;
      const dynamite = session.dynamite;
      if (session.state !== 'question' || !dynamite || dynamite.id !== String(payload?.id ?? '') || dynamite.winner) {
        return respond(callback, { ok: false, error: 'Too late!' });
      }
      const success = awardDynamite(io, session, player);
      respond(callback, success ? { ok: true } : { ok: false, error: 'Too late!' });
    });

    /* ----------------------------- DISCONNECT ---------------------------- */

    socket.on('disconnect', () => {
      const pin = socket.data?.pin;
      if (!pin) return;
      const session = sessions.get(pin);
      if (!session) return;

      if (socket.data.role === 'host' && session.hostSocketId === socket.id) {
        markHostAway(io, session);
        return;
      }

      if (socket.data.role === 'player') {
        const player = session.players.get(socket.data.playerId);
        if (!player || player.socketId !== socket.id) return;
        player.connected = false;
        player.socketId = null;
        if (session.state === 'lobby' || session.state === 'starting') {
          session.players.delete(player.id);
          lobbyUpdate(io, session);
        }
      }
    });
  });
}
