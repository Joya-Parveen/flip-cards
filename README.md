# UNO Flip – online multiplayer (zero dependencies)

Run locally:   npm start      then open http://localhost:3000   (Ctrl+Shift+R to refresh)

Files – replace / upload ALL of these when updating a deployed copy:
- server.js                                   game server (rooms, UNO Flip rules, bots, timers, chat, leaderboard)
- public/index.html, style.css, app.js        the game page
- public/sw.js, manifest.webmanifest, icon.svg, icon-192.png, icon-512.png   (installable app)
- package.json                                unchanged
- test.js                                     optional self-test: run  node server.js  in one terminal, node test.js in another

UNO Flip host options: Wild Draw challenges, UNO call penalty, see opponents' flip sides,
points to win (100/250/500), start cards (5/7/10), turn timer, bot level, public room, password.
