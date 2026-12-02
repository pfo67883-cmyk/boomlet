# 🧨 Boomlet

**Grab the dynamite. Steal the show.**

Boomlet is a live trivia party game in the spirit of Kahoot! and Blooket. Host a game on the big screen, players join from their phones with a 6-digit PIN, pick a chaotic character, answer fast and race to tap the dynamite for a **+200 point boom**.

---

## Quick start

> **Deploy note:** Boomlet uses Socket.IO and in-memory game state, so it needs a **persistent Node server**. It is **not compatible with Vercel serverless** (WebSockets/persistent state). 
> 
> **Free option that works from GitHub:** deploy on **Render** (free web service). The included `render.yaml` is ready: push to GitHub, create a new Render Blueprint/Web Service from the repo, and Render will run `npm install` + `npm start`. Free Render services may spin down after inactivity (cold start on first request).

```bash
npm install
npm start
```

Open **http://localhost:3000**. Node.js 18+ is required.

To use a different port:

```powershell
$env:PORT=4000; npm start
```

For development with automatic restarts:

```bash
npm run dev
```

## Play with friends on the same Wi-Fi

1. Start the server on the computer connected to your Wi-Fi.
2. Open `http://localhost:3000/host` on the shared screen and pick a game.
3. The lobby shows a **Join at** address (for example `http://192.168.0.42:3000/play`) and a 6-digit PIN.
4. Players on the same network open that address and enter the PIN.

The server binds to `0.0.0.0`, so other devices can connect. If they can't, allow Node.js through the Windows firewall for **private networks** when prompted. The displayed LAN address prefers your real Wi-Fi/Ethernet adapter over virtual adapters.

> Boomlet uses plain HTTP on your local network. That is fine for a home or classroom game, but don't expose it to the public internet without putting it behind HTTPS and some form of rate limiting.

## Try the demo

Open **http://localhost:3000/host?demo=1** — Boomlet adds six bots and starts automatically. No need to gather a crowd. You can also click **Try a demo** on the home page.

## How a game works

1. **Host** picks an official pack or one of their own creations.
2. **Players** join with the PIN, type a nickname and choose one of 28 original vector characters.
3. The host starts the round. Each question has a countdown and four colour/shape-coded answers.
4. **Score 500–1000 points** for a correct answer; faster answers are worth more.
5. Once per question, a stick of dynamite appears on every player's screen. The **first player to tap it gets +200 points**.
6. After each question, the host screen shows the correct answer, answer distribution, a fun fact and the top-5 leaderboard.
7. After the last question, the **podium** celebrates the top three, the final standings show everyone, and the **Dynamite Champion** is crowned for the most sticks grabbed.
8. Hit **Play again** to reset scores and reopen the same lobby.

Reconnecting is built in: refresh the host page and the game is restored via its host token; players can rejoin with their saved token, and a short host grace period keeps the room alive during a refresh.

## Built-in games

Eight official packs ship with the game, each with eight questions:

| Pack | Vibe |
| --- | --- |
| Science Sparks | Bubbling facts, cosmic trivia, lab explosions |
| World Wanderer | Capitals, rivers and giant deserts |
| Movie Mayhem | Blockbusters, quotes and post-credit scenes |
| Wild Kingdom | Fast cats, three-hearted octopuses and chill pandas |
| Music Madness | Mozart to Minecraft parodies |
| Game On | Boss fights, battle royales and square... things |
| Foodie Frenzy | Snacks, spices and pineapple-pizza debate |
| Brain Burners | Riddles, big traps, read-every-word-twice |

## Create your own game

Open **/create** (or **Create +** on the home page):

- Give the game a title, description, cover icon and cover theme.
- Write up to any number of questions with 2–4 answers, a timer (10/20/30/45/60s) and an optional fun fact.
- Mark the correct answer with its shape button. Drag-free reordering and duplicate tools are built into each question card.
- **Save game** keeps it in this browser; **Save & host** saves it and opens a lobby immediately.
- Custom games are stored in `localStorage` under `boomlet:my-games:v1`. They live only in the browser that created them — there is no account or database.

## Tech stack

- **Node.js + Express 4** for the HTTP server and static pages
- **Socket.IO 4** for live lobbies, questions, answers and dynamite races
- **Vanilla ES modules** on the front end, no build step
- **CSS** with custom properties and per-game theme classes
- **Fredoka + Nunito** from Google Fonts, with system-font fallbacks

## Project structure

```
server.js            Express + Socket.IO entry point
lib/
  games.js           Official packs, public game list, custom game sanitizer
  rooms.js           Room state machine, scoring, dynamite, bots, snapshots
  socket.js          Host and player Socket.IO event handlers
shared/
  avatars.js         28 character definitions shared by host and player UIs
public/
  js/icons.js        Custom SVG icon set used across the UI
public/
  index.html         Home: join form, official packs, local games
  create.html        Game studio
  host.html          Host screen: setup, lobby, question, reveal, final
  play.html          Player screen: PIN, character, question, results
  css/               base, themes, home, create, host, play
  js/                Page controllers and shared helpers
```

## Handy routes

| Route | Purpose |
| --- | --- |
| `/` | Home and PIN join |
| `/play` | Player entry (`/play?pin=123456`) |
| `/host` | Pick a game and host |
| `/host?demo=1` | Demo with bots |
| `/host?pin=123456` | Reopen a host session in the same browser |
| `/create` | Create a custom game |
| `/create?id=...` | Edit a saved custom game |
| `/api/games` | Official game list |
| `/api/info` | Port and detected LAN URLs |
| `/avatar/:id.svg` | Character artwork |

## Notes and limitations

- No database: rooms live in memory on the server, custom games live in the browser's local storage.
- Restarting the server clears active rooms.
- Scores and dynamite grabs are validated on the server, but this is a friendly party game, not a hardened competitive platform.
- Sound effects and waiting-lobby music are generated with the Web Audio API and respect the mute button.
- Characters and website icons are custom SVG artwork, not emoji.
- The interface is designed to be responsive from phones to projector-sized screens.
