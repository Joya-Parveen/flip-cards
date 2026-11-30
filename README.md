# Flip Cards – online multiplayer

A two-sided (Light/Dark) card game with private rooms, random matchmaking, bots and a Rule Book.
Server-authoritative (hands stay hidden), zero npm dependencies, Node 18+.

## Run locally
    npm start        # then open http://localhost:3000

Open it in two browser windows: Create Room in one, Join Room (Room ID) in the other.

## Deploy (so friends can play over the internet)
Any Node host works – Render, Railway, Fly.io, a VPS, etc.
- Build command: (none)   Start command: `npm start`   Port: uses `$PORT` automatically.
- Keep a single instance (rooms live in memory).
- If you use a reverse proxy, disable response buffering for `/events` (Server-Sent Events).
  Nginx: `proxy_buffering off;`

## How it works
- `GET /events?pid=…` – Server-Sent Events stream: your private game view, online count, emoji.
- `POST /api` – actions: create, join, search, addBot, start, play, draw, pass, uno, challenge, next, emoji, leave.
- Disconnected players are replaced by a bot after 20 s; reconnecting (same browser) restores your seat.
- Players can use the invite link `/?room=12345`.

## Rules implemented
Uno-Flip-style rules: Light/Dark sides, Flip, Draw One/Five, Skip/Skip Everyone, Reverse,
Wild, Wild Draw Two / Wild Draw Color with challenges, UNO call (forget = draw 2 if caught),
round scoring, first to 500 wins the match.
