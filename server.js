import express from 'express';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { PUBLIC_GAMES } from './lib/games.js';
import { bindSockets } from './lib/socket.js';
import { getAvatar, AVATAR_IDS } from './shared/avatars.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 200_000,
  pingInterval: 20000,
  pingTimeout: 20000
});

app.disable('x-powered-by');
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'], maxAge: 0 }));
app.use('/shared', express.static(path.join(__dirname, 'shared'), { maxAge: '1h' }));

app.get('/api/games', (_req, res) => {
  res.json({ games: PUBLIC_GAMES });
});

function getLanUrls() {
  const found = [];
  const seen = new Set();
  for (const [name, addresses] of Object.entries(os.networkInterfaces())) {
    for (const address of addresses || []) {
      const ip = address.address;
      if (address.family !== 'IPv4' || address.internal) continue;
      if (ip.startsWith('169.254.')) continue; // link-local, not reachable from other devices
      if (seen.has(ip)) continue;
      seen.add(ip);
      const virtual = /vmware|virtualbox|vbox|hyper-?v|vethernet|docker|wsl|loopback|tunnel|tap|tun|npcap/i.test(name);
      const isPrivate =
        /^192\.168\./.test(ip) ||
        /^10\./.test(ip) ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(ip);
      found.push({ ip, rank: (virtual ? 2 : 0) + (isPrivate ? 0 : 1) });
    }
  }
  return found.sort((a, b) => a.rank - b.rank).map((entry) => `http://${entry.ip}:${PORT}`);
}

app.get('/avatar/:id.svg', (req, res) => {
  if (!AVATAR_IDS.includes(req.params.id)) {
    res.status(404).type('text/plain').send('Not found');
    return;
  }
  res.type('image/svg+xml').set('Cache-Control', 'public, max-age=3600').send(getAvatar(req.params.id).art);
});

app.get('/api/info', (_req, res) => {
  const lanUrls = getLanUrls();
  res.json({
    port: PORT,
    lanUrl: lanUrls[0] || null,
    lanUrls
  });
});

for (const [route, file] of [
  ['/', 'index.html'],
  ['/create', 'create.html'],
  ['/host', 'host.html'],
  ['/play', 'play.html']
]) {
  app.get(route, (_req, res) => {
    res.sendFile(path.join(__dirname, 'public', file));
  });
}

bindSockets(io);

server.listen(PORT, '0.0.0.0', () => {
  const lan = getLanUrls();
  console.log('');
  console.log('  🧨  BOOMLET is live');
  console.log(`  Host a game:  http://localhost:${PORT}`);
  console.log(`  Join a game:  http://localhost:${PORT}/play`);
  if (lan.length) {
    console.log(`  On your Wi-Fi: ${lan[0]}/play`);
  }
  console.log('');
});
