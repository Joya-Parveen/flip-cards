'use strict';
// Flip Cards – authoritative multiplayer server. No dependencies (Node 18+).
// HTTP + Server-Sent Events (server -> client) + POST /api (client -> server).
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000;
const BOTS = ['Ava', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay'];
const COL = { l: ['red', 'yellow', 'green', 'blue'], d: ['pink', 'teal', 'orange', 'purple'] };
const rooms = new Map(), conns = new Map(), who = new Map(), dropT = new Map();

/* ---------------- deck & helpers ---------------- */
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function mk(side) {
  const a = [];
  COL[side].forEach(c => { for (let k = 0; k < 2; k++) { for (let n = 1; n <= 9; n++) a.push({ c, v: '' + n }); ['D', 'R', 'S', 'F'].forEach(v => a.push({ c, v })); } });
  for (let i = 0; i < 4; i++) { a.push({ c: 'w', v: 'W' }); a.push({ c: 'w', v: 'WD' }); }
  return shuffle(a);
}
const val = (f, s) => { const l = s === 'l'; switch (f.v) { case 'D': return l ? 10 : 20; case 'R': case 'F': return 20; case 'S': return l ? 20 : 30; case 'W': return 40; case 'WD': return l ? 50 : 60; default: return +f.v; } };
const N = r => r.players.length;
const nm = (r, i) => r.players[i].name;
const nx = (r, from, k = 1) => (((from + r.G.dir * k) % N(r)) + N(r)) % N(r);
const top = G => G.disc[G.disc.length - 1];
const ok = (G, c) => { const f = c[G.side], t = top(G)[G.side]; return f.c === 'w' || G.color === null || f.c === G.color || (t.c !== 'w' && f.v === t.v); };
function drawOne(G) { if (!G.deck.length) { const t = G.disc.pop(); G.deck = shuffle(G.disc); G.disc = [t]; } return G.deck.pop() || null; }
const draw = (G, p, n) => { for (let i = 0; i < n; i++) { const c = drawOne(G); if (!c) break; G.hands[p].push(c); } };
function drawUntil(G, p, col) { let c; while ((c = drawOne(G))) { G.hands[p].push(c); if (c[G.side].c === col) break; } }
const say = (G, t) => { G.msg = (G.note ? G.note + ' ' : '') + t; G.note = ''; };
function flipAll(G) { G.side = G.side === 'l' ? 'd' : 'l'; G.disc.reverse(); const f = top(G)[G.side]; G.color = f.c === 'w' ? null : f.c; }
const label = (f, s) => ({ D: s === 'l' ? '+1' : '+5', R: 'reverse', S: s === 'l' ? 'skip' : 'skip all', F: 'flip', W: 'wild', WD: s === 'l' ? '+2' : '+color' }[f.v] || f.v);

/* ---------------- game engine ---------------- */
function newRound(r, reset) {
  const n = N(r), L = mk('l'), D = mk('d');
  r.G = { deck: L.map((l, i) => ({ l, d: D[i] })), side: 'l', dir: 1, cur: 0, color: null, hands: Array.from({ length: n }, () => []), drew: false, over: false, chal: null, pend: -1, scores: (reset || !r.G) ? Array(n).fill(0) : r.G.scores, msg: '', note: '' };
  const G = r.G;
  for (let p = 0; p < n; p++) draw(G, p, 7);
  let t = G.deck.pop(); while (t.l.v === 'WD') { G.deck.unshift(t); t = G.deck.pop(); }
  G.disc = [t]; G.color = t.l.c === 'w' ? null : t.l.c;
  const v = t.l.v; let m = 'New round. ' + nm(r, 0) + ' goes first.';
  if (v === 'D') { draw(G, 0, 1); G.cur = nx(r, 0); m = 'Start card is Draw One: ' + nm(r, 0) + ' draws 1 and is skipped.'; }
  else if (v === 'S') { G.cur = nx(r, 0); m = 'Start card is Skip: ' + nm(r, 0) + ' is skipped.'; }
  else if (v === 'R') { G.dir = -1; G.cur = n - 1; m = 'Start card is Reverse: ' + nm(r, n - 1) + ' goes first, other direction.'; }
  else if (v === 'F') { flipAll(G); m = 'Start card is Flip: everything flips to the dark side.'; }
  else if (v === 'W') { G.color = COL.l[Math.floor(Math.random() * 4)]; m = 'Start card is Wild: colour is ' + G.color + '.'; }
  say(G, m); commit(r);
}
function penalize(r, a) {
  const G = r.G;
  if (G.pend >= 0 && G.pend !== a && Math.random() < .5) { draw(G, G.pend, 2); G.note = nm(r, G.pend) + ' forgot to say UNO and draws 2.'; }
  G.pend = -1;
}
function advance(r) { penalize(r, r.G.cur); r.G.cur = nx(r, r.G.cur); r.G.drew = false; commit(r); }
function finish(r, p, m, step) {
  const G = r.G, h = G.hands[p];
  say(G, m + (h.length === 1 ? ' (' + nm(r, p) + ' has one card)' : ''));
  if (!h.length) {
    let pts = 0; G.hands.forEach(x => x.forEach(c => pts += val(c[G.side], G.side)));
    G.scores[p] += pts; G.over = true; G.winner = p; G.pts = pts; commit(r); return;
  }
  if (step !== 0) G.cur = nx(r, G.cur, step);
  G.drew = false; commit(r);
}
function play(r, p, i, chosen) {
  penalize(r, p);
  const G = r.G, h = G.hands[p], card = h[i], s = G.side, f = card[s];
  const bluff = !!G.color && h.some((c, j) => j !== i && c[s].c === G.color);
  h.splice(i, 1); G.disc.push(card); G.color = f.c === 'w' ? chosen : f.c;
  if (h.length === 1 && !r.players[p].bot) G.pend = p;
  const v = nx(r, G.cur), m = nm(r, p) + ' played ' + (f.c === 'w' ? 'wild' : f.c + ' ' + label(f, s));
  if (f.v === 'R') { G.dir *= -1; finish(r, p, m + ' – reversed', N(r) === 2 ? 2 : 1); }
  else if (f.v === 'S') { if (s === 'd') finish(r, p, m + ' – everyone skipped', 0); else finish(r, p, m + ' – ' + nm(r, v) + ' skipped', 2); }
  else if (f.v === 'D') { const n = s === 'l' ? 1 : 5; draw(G, v, n); finish(r, p, m + ' – ' + nm(r, v) + ' draws ' + n, 2); }
  else if (f.v === 'F') { flipAll(G); finish(r, p, m + ' – FLIP to the ' + (G.side === 'l' ? 'light' : 'dark') + ' side!', 1); }
  else if (f.v === 'WD') {
    G.chal = { p, v, bluff, s, col: G.color, m };
    if (r.players[v].bot) resolveWild(r, Math.random() < .35);
    else { say(G, m + ' – ' + nm(r, v) + ' may challenge'); commit(r); }
  } else finish(r, p, m + (f.v === 'W' ? ' – colour is ' + G.color : ''), 1);
}
function resolveWild(r, ch) {
  const G = r.G, { p, v, bluff, s, col, m } = G.chal; G.chal = null; let t;
  if (!ch) { s === 'l' ? draw(G, v, 2) : drawUntil(G, v, col); t = nm(r, v) + ' draws cards'; }
  else if (bluff) { s === 'l' ? draw(G, p, 2) : drawUntil(G, p, col); t = 'challenge won, ' + nm(r, p) + ' bluffed and draws'; }
  else { if (s === 'l') draw(G, v, 4); else { drawUntil(G, v, col); draw(G, v, 2); } t = 'challenge failed, ' + nm(r, v) + ' draws extra'; }
  finish(r, p, m + ' – ' + t, 2);
}
function bot(r) {
  const G = r.G, p = G.cur, h = G.hands[p];
  const legal = () => { const match = !!G.color && h.some(c => c[G.side].c === G.color), a = []; h.forEach((c, i) => { if (ok(G, c) && !(c[G.side].v === 'WD' && match && Math.random() > .15)) a.push(i); }); return a; };
  let idx = legal();
  if (!idx.length) {
    const c = drawOne(G); if (c) { h.push(c); idx = legal().filter(i => i === h.length - 1); }
    if (!idx.length) { say(G, nm(r, p) + ' drew and passed.'); advance(r); return; }
  }
  const nw = idx.filter(i => h[i][G.side].c !== 'w'), pool = nw.length ? nw : idx, i = pool[Math.floor(Math.random() * pool.length)];
  let col; if (h[i][G.side].c === 'w') { const cnt = {}; h.forEach(x => { const k = x[G.side].c; if (k !== 'w') cnt[k] = (cnt[k] || 0) + 1; }); col = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || COL[G.side][0]; }
  play(r, p, i, col);
}
function commit(r) { pushRoom(r); drive(r); }
function drive(r) {
  clearTimeout(r.bt);
  const G = r.G; if (r.phase !== 'play' || !G || G.over || G.chal) return;
  const p = G.cur; if (r.players[p].bot) r.bt = setTimeout(() => { if (r.G === G && !G.over && G.cur === p && !G.chal) bot(r); }, 1100);
}

/* ---------------- rooms ---------------- */
function view(r, pid) {
  const pi = r.players.findIndex(p => p.pid === pid), G = r.G;
  const v = { id: r.id, phase: r.phase, max: r.max, rand: !!r.rand, vs: !!r.vs, me: pi, host: r.host === pid,
    left: r.rand ? Math.max(0, Math.ceil((r.deadline - Date.now()) / 1000)) : 0,
    players: r.players.map((p, i) => { const o = { name: p.name, bot: !!p.bot, host: p.pid === r.host, n: G ? G.hands[i].length : 0 };
      if (G && r.phase === 'play' && i !== pi) { const k = G.side === 'l' ? 'd' : 'l'; o.b = G.hands[i].map(c => ({ c: c[k].c, v: c[k].v })); } return o; }) };
  if (r.phase === 'play' && G) {
    v.game = { side: G.side, dir: G.dir, cur: G.cur, color: G.color, top: top(G)[G.side], deck: G.deck.length,
      hand: pi >= 0 ? G.hands[pi].map(c => ({ c: c[G.side].c, v: c[G.side].v, ok: ok(G, c) })) : [],
      pile: G.deck.length ? { c: G.deck[G.deck.length - 1][G.side === 'l' ? 'd' : 'l'].c, v: G.deck[G.deck.length - 1][G.side === 'l' ? 'd' : 'l'].v } : null,
      under: G.disc.slice(-4, -1).map(c => ({ c: c[G.side].c, v: c[G.side].v })),
      drew: G.drew, pend: G.pend === pi, over: G.over, winner: G.winner, pts: G.pts, scores: G.scores, msg: G.msg,
      chal: G.chal ? (G.chal.v === pi ? { p: G.chal.p, s: G.chal.s, col: G.chal.col } : { wait: true }) : null };
  }
  return v;
}
const send = (pid, o) => { const res = conns.get(pid); if (res) res.write('data: ' + JSON.stringify(o) + '\n\n'); };
const pushRoom = r => r.players.forEach(p => { if (!p.bot) send(p.pid, { t: 'state', v: view(r, p.pid) }); });
function newRoom(pid, name, o = {}) {
  let id; do { id = String(10000 + Math.floor(Math.random() * 90000)); } while (rooms.has(id));
  const r = Object.assign({ id, host: pid, max: 6, phase: 'lobby', players: [{ pid, name }], G: null }, o);
  rooms.set(id, r); who.set(pid, id); return r;
}
function closeRoom(r) { clearTimeout(r.bt); rooms.delete(r.id); r.players.forEach(p => { if (p.pid && who.get(p.pid) === r.id) who.delete(p.pid); }); }
function startRoom(r) {
  if (r.players.length < 2) addBot(r);
  r.phase = 'play'; newRound(r, true);
}
function addBot(r) { let k = 1; while (r.players.some(p => p.name === 'Bot ' + k)) k++; r.players.push({ pid: null, name: 'Bot ' + k, bot: true }); }
function dropPlayer(pid) {
  const r = rooms.get(who.get(pid)); who.delete(pid); if (!r) return;
  const i = r.players.findIndex(p => p.pid === pid); if (i < 0) return;
  if (r.phase === 'lobby') r.players.splice(i, 1);
  else r.players[i] = { pid: null, name: r.players[i].name + ' (bot)', bot: true };
  const human = r.players.find(p => !p.bot);
  if (!human) { closeRoom(r); return; }
  if (r.host === pid) r.host = human.pid;
  pushRoom(r); if (r.phase === 'play') drive(r);
}
const clean = n => String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 12) || 'Player';

function handle(pid, b) {
  const t = b.type, name = clean(b.name);
  let r = rooms.get(who.get(pid));
  if (t === 'create') {
    if (r) dropPlayer(pid);
    r = newRoom(pid, name, b.vs ? { vs: true } : {});
    if (b.vs) addBot(r);
    return pushRoom(r);
  }
  if (t === 'join') {
    const j = rooms.get(String(b.room || '').trim());
    if (!j || j.phase !== 'lobby') throw new Error('Room not found or already started');
    if (j.players.length >= j.max) throw new Error('Room is full');
    if (r && r !== j) dropPlayer(pid);
    if (!j.players.some(p => p.pid === pid)) j.players.push({ pid, name });
    who.set(pid, j.id); return pushRoom(j);
  }
  if (t === 'search') {
    const size = +b.size || 0;
    let j = [...rooms.values()].find(x => x.rand && x.phase === 'lobby' && x.players.length < x.max && x.size === size);
    if (r) dropPlayer(pid);
    if (j) { j.players.push({ pid, name }); who.set(pid, j.id); return pushRoom(j); }
    j = newRoom(pid, name, { rand: true, size, max: size || 6, deadline: Date.now() + 30000 });
    return pushRoom(j);
  }
  if (!r) throw new Error('You are not in a room');
  const pi = r.players.findIndex(p => p.pid === pid), host = r.host === pid, G = r.G;
  switch (t) {
    case 'leave': dropPlayer(pid); return send(pid, { t: 'state', v: null });
    case 'addBot': if (host && r.phase === 'lobby' && r.players.length < r.max) { addBot(r); pushRoom(r); } return;
    case 'removeBot': if (host && r.phase === 'lobby' && r.players[b.i] && r.players[b.i].bot) { r.players.splice(b.i, 1); pushRoom(r); } return;
    case 'start': if (!host || r.phase !== 'lobby') return; if (r.players.length < 2 && !r.vs) throw new Error('You need at least 2 players'); return startRoom(r);
    case 'emoji': r.players.forEach(p => !p.bot && send(p.pid, { t: 'emo', p: pi, e: String(b.e).slice(0, 4) })); return;
  }
  if (r.phase !== 'play' || !G) return;
  switch (t) {
    case 'play': {
      if (G.cur !== pi || G.over || G.chal) throw new Error('Not your turn');
      const c = G.hands[pi][b.i]; if (!c) throw new Error('Bad card');
      if (!ok(G, c)) throw new Error('That card does not match');
      let col; if (c[G.side].c === 'w') { col = b.color; if (!COL[G.side].includes(col)) throw new Error('Choose a colour'); }
      return play(r, pi, b.i, col);
    }
    case 'draw': {
      if (G.cur !== pi || G.over || G.chal || G.drew) throw new Error('Cannot draw now');
      const c = drawOne(G); if (!c) throw new Error('Draw pile is empty');
      penalize(r, pi); G.hands[pi].push(c);
      if (ok(G, c)) { G.drew = true; say(G, nm(r, pi) + ' drew a card and can play it.'); return commit(r); }
      say(G, nm(r, pi) + ' drew and passed.'); return advance(r);
    }
    case 'pass': if (G.cur === pi && G.drew && !G.over) return advance(r); return;
    case 'uno': if (G.pend === pi) { G.pend = -1; say(G, nm(r, pi) + ' says UNO!'); commit(r); } return;
    case 'challenge': if (G.chal && G.chal.v === pi) return resolveWild(r, !!b.yes); return;
    case 'next': if (host && G.over) return newRound(r, G.scores[G.winner] >= 500); return;
  }
}

/* ---------------- http ---------------- */
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/events') {
    const pid = u.searchParams.get('pid') || ''; if (!/^[a-z0-9]{8,40}$/.test(pid)) { res.writeHead(400); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    const old = conns.get(pid); if (old && old !== res) try { old.end(); } catch (e) {}
    conns.set(pid, res); clearTimeout(dropT.get(pid));
    const r = rooms.get(who.get(pid));
    res.write('data: ' + JSON.stringify({ t: 'state', v: r ? view(r, pid) : null }) + '\n\n');
    res.write('data: ' + JSON.stringify({ t: 'online', n: conns.size }) + '\n\n');
    req.on('close', () => { if (conns.get(pid) === res) { conns.delete(pid); dropT.set(pid, setTimeout(() => dropPlayer(pid), 20000)); } });
    return;
  }
  if (u.pathname === '/api' && req.method === 'POST') {
    let body = ''; req.on('data', d => { body += d; if (body.length > 10000) req.destroy(); });
    req.on('end', () => {
      res.setHeader('Content-Type', 'application/json');
      try { const b = JSON.parse(body); if (!/^[a-z0-9]{8,40}$/.test(b.pid || '')) throw new Error('Bad player id'); handle(b.pid, b); res.end('{"ok":true}'); }
      catch (e) { res.statusCode = 400; res.end(JSON.stringify({ error: e.message })); }
    });
    return;
  }
  if (u.pathname === '/health') { res.end('ok'); return; }
  const file = path.join(__dirname, 'public', path.normalize(u.pathname).replace(/^(\.\.[\/\\])+/, ''));
  const f = fs.existsSync(file) && fs.statSync(file).isFile() ? file : path.join(__dirname, 'public', 'index.html');
  res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log('Flip Cards running on http://localhost:' + PORT));

setInterval(() => {
  rooms.forEach(r => {
    if (r.phase === 'lobby' && r.rand) { if (Date.now() >= r.deadline || r.players.length >= r.max) startRoom(r); else pushRoom(r); }
  });
}, 1000);
setInterval(() => { const m = JSON.stringify({ t: 'online', n: conns.size }); conns.forEach(res => res.write('data: ' + m + '\n\n')); }, 5000);
setInterval(() => conns.forEach(res => res.write(': ping\n\n')), 20000);
