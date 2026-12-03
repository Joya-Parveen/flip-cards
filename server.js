'use strict';
// UNO-Flip-style multiplayer server. Zero dependencies (Node 18+).
// HTTP + Server-Sent Events + POST /api. State is saved to ./data so restarts keep rooms and the leaderboard.
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000, DATA = path.join(__dirname, 'data');
const COL = { l: ['red', 'yellow', 'green', 'blue'], d: ['pink', 'teal', 'orange', 'purple'] };
const rooms = new Map(), conns = new Map(), who = new Map(), dropT = new Map(), chatT = new Map();
let lb = {}, dirty = false;
try { fs.mkdirSync(DATA, { recursive: true }); } catch (e) {}
try { lb = JSON.parse(fs.readFileSync(path.join(DATA, 'lb.json'), 'utf8')); } catch (e) {}
const DEF = { challenge: true, uno: true, showFlip: true, pub: false, target: 500, hand: 7, timer: 30, level: 'medium', pw: '' };
const OPT = { challenge: 'b', uno: 'b', showFlip: 'b', pub: 'b', target: [100, 250, 500], hand: [5, 7, 10], timer: [0, 20, 30, 45, 60], level: ['easy', 'medium', 'hard'], pw: 's' };

/* ---------- deck & helpers ---------- */
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function mk(side) {
  const a = [];
  COL[side].forEach(c => { for (let k = 0; k < 2; k++) { for (let n = 1; n <= 9; n++) a.push({ c, v: '' + n }); ['D', 'R', 'S', 'F'].forEach(v => a.push({ c, v })); } });
  for (let i = 0; i < 4; i++) { a.push({ c: 'w', v: 'W' }); a.push({ c: 'w', v: 'WD' }); }
  return shuffle(a);
}
const val = (f, s) => { const l = s === 'l'; switch (f.v) { case 'D': return l ? 10 : 20; case 'R': case 'F': return 20; case 'S': return l ? 20 : 30; case 'W': return 40; case 'WD': return l ? 50 : 60; default: return +f.v; } };
const N = r => r.players.length, nm = (r, i) => r.players[i].name;
const nx = (r, from, k = 1) => (((from + r.G.dir * k) % N(r)) + N(r)) % N(r);
const top = G => G.disc[G.disc.length - 1];
function ok(G, c) {
  const f = c[G.side], t = top(G)[G.side];
  return f.c === 'w' || G.color === null || f.c === G.color || (t.c !== 'w' && f.v === t.v);
}
function drawOne(G) { if (!G.deck.length) { const t = G.disc.pop(); G.deck = shuffle(G.disc); G.disc = [t]; } return G.deck.pop() || null; }
const draw = (G, p, n) => { for (let i = 0; i < n; i++) { const c = drawOne(G); if (!c) break; G.hands[p].push(c); } };
function drawUntil(G, p, col) { let c; while ((c = drawOne(G))) { G.hands[p].push(c); if (c[G.side].c === col) break; } }
const say = (G, t) => { G.msg = (G.note ? G.note + ' ' : '') + t; G.note = ''; };
function flipAll(G) { G.side = G.side === 'l' ? 'd' : 'l'; G.disc.reverse(); const f = top(G)[G.side]; G.color = f.c === 'w' ? null : f.c; }
const label = (f, s) => ({ D: s === 'l' ? '+1' : '+5', R: 'reverse', S: s === 'l' ? 'skip' : 'skip all', F: 'flip', W: 'wild', WD: s === 'l' ? '+2' : '+color' }[f.v] || f.v);
const clean = (n, d, len = 12) => String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, len) || d;

/* ---------- game engine ---------- */
function newRound(r, reset) {
  const n = N(r), o = r.opts;
  r.rid = (r.rid || 0) + 1; r.afk = Array(n).fill(0);
  const L = mk('l'), D = mk('d');
  r.G = { deck: L.map((l, i) => ({ l, d: D[i] })), side: 'l', dir: 1, cur: 0, color: null, hands: Array.from({ length: n }, () => []), drew: false, over: false, chal: null, pend: -1, pd: 0, mv: 0, rid: r.rid,
    scores: (reset || !r.G) ? Array(n).fill(0) : r.G.scores, msg: '', note: '', o: { challenge: o.challenge, uno: o.uno, target: o.target } };
  const G = r.G;
  for (let p = 0; p < n; p++) draw(G, p, o.hand);
  let t = G.deck.pop(); while (t.l.v === 'WD') { G.deck.unshift(t); t = G.deck.pop(); }
  G.disc = [t]; G.color = t.l.c === 'w' ? null : t.l.c;
  const v = t.l.v; let m = 'New round. ' + nm(r, 0) + ' goes first.';
  if (v === 'D') { draw(G, 0, 1); G.cur = nx(r, 0); m = 'Start card is Draw One: ' + nm(r, 0) + ' draws 1 and is skipped.'; }
  else if (v === 'S') { G.cur = nx(r, 0); m = 'Start card is Skip: ' + nm(r, 0) + ' is skipped.'; }
  else if (v === 'R') { G.dir = -1; G.cur = n - 1; m = 'Start card is Reverse: ' + nm(r, n - 1) + ' goes first.'; }
  else if (v === 'F') { flipAll(G); m = 'Start card is Flip: everything flips to the dark side.'; }
  else if (v === 'W') { G.color = COL.l[Math.floor(Math.random() * 4)]; m = 'Start card is Wild: colour is ' + G.color + '.'; }
  say(G, m); commit(r);
}
function penalize(r, a) {
  const G = r.G;
  if (G.pend >= 0 && G.pend !== a && Math.random() < .5) { draw(G, G.pend, 2); G.note = nm(r, G.pend) + ' forgot to say UNO and draws 2.'; }
  G.pend = -1;
}
function advance(r) { penalize(r, r.G.cur); r.G.mv++; r.G.cur = nx(r, r.G.cur); r.G.drew = false; commit(r); }
function finish(r, p, m, step) {
  const G = r.G, h = G.hands[p]; G.mv++;
  say(G, m + (h.length === 1 ? ' (' + nm(r, p) + ' has one card)' : ''));
  if (!h.length) {
    const win = [p];
    let pts = 0; G.hands.forEach((x, i) => { if (!win.includes(i)) x.forEach(c => pts += val(c[G.side], G.side)); });
    win.forEach(i => G.scores[i] += pts);
    G.over = true; G.winner = p; G.pts = pts; G.done = G.scores[p] >= G.o.target;
    if (G.done) recordMatch(r, win);
    commit(r); return;
  }
  if (step !== 0) G.cur = nx(r, G.cur, step);
  G.drew = false; commit(r);
}
function recordMatch(r, win) {
  r.players.forEach((p, i) => { if (!p.bot && p.pid) { const e = lb[p.pid] || (lb[p.pid] = { n: p.name, w: 0, g: 0, a: p.av }); e.n = p.name; e.a = p.av; e.g++; if (win.includes(i)) e.w++; } });
  try { fs.writeFileSync(path.join(DATA, 'lb.json'), JSON.stringify(lb)); } catch (e) {}
}
function play(r, p, i, chosen) {
  penalize(r, p);
  const G = r.G, h = G.hands[p], card = h[i], s = G.side, f = card[s];
  const bluff = !!G.color && h.some((c, j) => j !== i && c[s].c === G.color);
  h.splice(i, 1); G.disc.push(card); G.color = f.c === 'w' ? chosen : f.c;
  if (h.length === 1 && !r.players[p].bot && G.o.uno) G.pend = p;
  const v = nx(r, G.cur), m = nm(r, p) + ' played ' + (f.c === 'w' ? 'wild' : f.c + ' ' + label(f, s));
  if (f.v === 'R') { G.dir *= -1; finish(r, p, m + ' – reversed', N(r) === 2 ? 2 : 1); }
  else if (f.v === 'S') { if (s === 'd') finish(r, p, m + ' – everyone skipped', 0); else finish(r, p, m + ' – ' + nm(r, v) + ' skipped', 2); }
  else if (f.v === 'D') { const n = s === 'l' ? 1 : 5; draw(G, v, n); finish(r, p, m + ' – ' + nm(r, v) + ' draws ' + n, 2); }
  else if (f.v === 'F') { flipAll(G); finish(r, p, m + ' – FLIP to the ' + (G.side === 'l' ? 'light' : 'dark') + ' side!', 1); }
  else if (f.v === 'WD') {
    G.chal = { p, v, bluff, s, col: G.color, m };
    const bot = r.players[v].bot;
    if (bot || !G.o.challenge) resolveWild(r, G.o.challenge && bot && Math.random() < .35);
    else { say(G, m + ' – ' + nm(r, v) + ' may challenge'); commit(r); }
  }
  else finish(r, p, m + (f.v === 'W' ? ' – colour is ' + G.color : ''), 1);
}
function resolveWild(r, ch) {
  const G = r.G, { p, v, bluff, s, col, m } = G.chal; G.chal = null; let t;
  if (!ch) { s === 'l' ? draw(G, v, 2) : drawUntil(G, v, col); t = nm(r, v) + ' draws cards'; }
  else if (bluff) { s === 'l' ? draw(G, p, 2) : drawUntil(G, p, col); t = 'challenge won, ' + nm(r, p) + ' bluffed and draws'; }
  else { if (s === 'l') draw(G, v, 4); else { drawUntil(G, v, col); draw(G, v, 2); } t = 'challenge failed, ' + nm(r, v) + ' draws extra'; }
  finish(r, p, m + ' – ' + t, 2);
}
function bot(r) {
  const G = r.G, p = G.cur, h = G.hands[p], lv = r.opts.level, nc = G.hands[nx(r, p)].length;
  const legal = () => { const match = !!G.color && h.some(c => c[G.side].c === G.color), a = []; h.forEach((c, i) => { if (ok(G, c) && !(c[G.side].v === 'WD' && match && Math.random() > (lv === 'easy' ? .6 : .12))) a.push(i); }); return a; };
  let idx = legal();
  if (!idx.length) {
    const c = drawOne(G); if (c) { h.push(c); idx = legal().filter(i => i === h.length - 1); }
    if (!idx.length) { say(G, nm(r, p) + ' drew and passed.'); return advance(r); }
  }
  const score = i => {
    const c = h[i][G.side]; let s = Math.random() * 3; if (lv === 'easy') return s;
    const w = c.c === 'w'; if (!w) s += 6;
    if (lv === 'hard') {
      const act = ['D', 'S', 'R', 'F'].includes(c.v) || c.v === 'WD';
      if (act && nc <= 3) s += 25; if (act) s += 4;
      if (w && !(h.length <= 3 || nc <= 2)) s -= 20;
      if (c.v === 'F' && h.length > 4) s += 8;
      if (!w) s += h.filter(x => x[G.side].c === c.c).length;
    }
    return s;
  };
  const i = idx.reduce((b, x) => score(x) > score(b) ? x : b, idx[0]), f = h[i][G.side];
  let col; if (f.c === 'w') { const cnt = {}; h.forEach(x => { const k = x[G.side].c; if (k !== 'w') cnt[k] = (cnt[k] || 0) + 1; }); col = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || COL[G.side][0]; }
  play(r, p, i, col);
}
function commit(r) { dirty = true; arm(r); pushRoom(r); drive(r); }
function drive(r) {
  clearTimeout(r.bt);
  const G = r.G; if (r.phase !== 'play' || !G || G.over || G.chal) return;
  const p = G.cur; if (r.players[p].bot) r.bt = setTimeout(() => { if (r.G === G && !G.over && G.cur === p && !G.chal) bot(r); }, 900 + Math.random() * 400);
}
function arm(r) {
  clearTimeout(r.tt); const G = r.G;
  if (r.phase !== 'play' || !G || G.over || !r.opts.timer) return;
  const w = G.chal ? G.chal.v : G.cur; if (r.players[w].bot) { G.dl = 0; return; }
  const key = G.rid + '|' + G.mv + '|' + (G.chal ? 1 : 0);
  if (G.dk !== key) { G.dk = key; G.dl = Date.now() + r.opts.timer * 1000; }
  r.tt = setTimeout(() => timeout(r, key), Math.max(0, G.dl - Date.now()) + 60);
}
function timeout(r, key) {
  const G = r.G; if (!G || G.over || G.dk !== key) return;
  const w = G.chal ? G.chal.v : G.cur, pl = r.players[w]; if (pl.bot) return;
  r.afk[w] = (r.afk[w] || 0) + 1;
  if (r.afk[w] >= 2) { const old = pl.pid; pl.bot = true; pl.pid = null; pl.name += ' (bot)'; if (old) { who.delete(old); send(old, { t: 'kicked', why: 'You were inactive and a bot took your seat.' }); send(old, { t: 'state', v: null }); } }
  if (G.chal) resolveWild(r, false); else { if (G.drew) { /* already drew: pass */ advance(r); } else bot(r); }
}

/* ---------- rooms ---------- */
function view(r, pid) {
  const pi = r.players.findIndex(p => p.pid === pid), G = r.G, host = r.host === pid;
  const v = { id: r.id, phase: r.phase, max: r.max, rand: !!r.rand, vs: !!r.vs, me: pi, host, lock: !!r.opts.pw, spec: r.spec.length,
    opts: Object.assign({}, r.opts, { pw: host ? r.opts.pw : '' }),
    left: r.rand ? Math.max(0, Math.ceil((r.deadline - Date.now()) / 1000)) : 0,
    players: r.players.map((p, i) => {
      const o = { name: p.name, av: p.av || '🙂', bot: !!p.bot, host: p.pid === r.host, muted: !!(p.pid && r.muted.includes(p.pid)), n: G && r.phase === 'play' ? G.hands[i].length : 0 };
      if (G && r.phase === 'play' && i !== pi && r.opts.showFlip) { const k = G.side === 'l' ? 'd' : 'l'; o.b = G.hands[i].map(c => ({ c: c[k].c, v: c[k].v })); }
      return o;
    }) };
  if (r.phase === 'play' && G) {
    const t = top(G)[G.side], other = G.side === 'l' ? 'd' : 'l', mine = pi >= 0 && G.cur === pi && !G.over && !G.chal;
    const actor = G.chal ? G.chal.v : G.cur;
    v.game = { side: G.side, dir: G.dir, cur: G.cur, color: G.color, top: t, deck: G.deck.length, rid: G.rid,
      hand: pi >= 0 ? G.hands[pi].map(c => ({ c: c[G.side].c, v: c[G.side].v, ok: ok(G, c) })) : [],
      pile: G.deck.length ? { c: G.deck[G.deck.length - 1][other].c, v: G.deck[G.deck.length - 1][other].v } : null,
      under: G.disc.slice(-4, -1).map(c => ({ c: c[G.side].c, v: c[G.side].v })),
      drew: G.drew, pend: G.pend === pi, over: G.over, winner: G.winner, pts: G.pts, done: !!G.done, target: G.o.target, scores: G.scores, msg: G.msg,
      ta: actor, tl: (r.opts.timer && G.dl && !G.over && !r.players[actor].bot) ? Math.max(0, G.dl - Date.now()) : 0, tt: r.opts.timer * 1000,
      chal: G.chal ? (G.chal.v === pi ? { p: G.chal.p, s: G.chal.s, col: G.chal.col } : { wait: true }) : null };
  }
  return v;
}
const send = (pid, o) => { const res = conns.get(pid); if (res) res.write('data: ' + JSON.stringify(o) + '\n\n'); };
const everyone = r => r.players.filter(p => !p.bot && p.pid).map(p => p.pid).concat(r.spec.map(s => s.pid));
const pushRoom = r => everyone(r).forEach(pid => send(pid, { t: 'state', v: view(r, pid) }));
function newRoom(pid, name, av, o = {}) {
  let id; do { id = String(10000 + Math.floor(Math.random() * 90000)); } while (rooms.has(id));
  const r = Object.assign({ id, host: pid, max: 6, phase: 'lobby', players: [{ pid, name, av }], spec: [], muted: [], opts: Object.assign({}, DEF), G: null, afk: [] }, o);
  rooms.set(id, r); who.set(pid, id); dirty = true; return r;
}
function closeRoom(r) { clearTimeout(r.bt); clearTimeout(r.tt); rooms.delete(r.id); everyone(r).forEach(p => { if (who.get(p) === r.id) who.delete(p); }); dirty = true; }
function addBot(r) { let k = 1; while (r.players.some(p => p.name === 'Bot ' + k)) k++; r.players.push({ pid: null, name: 'Bot ' + k, av: '🤖', bot: true }); }
function startRoom(r) {
  const o = r.opts;
  if (r.players.length < 2) addBot(r);
  r.phase = 'play'; r.muted = r.muted || []; newRound(r, true);
}
function dropPlayer(pid) {
  const r = rooms.get(who.get(pid)); who.delete(pid); if (!r) return;
  const s = r.spec.findIndex(x => x.pid === pid); if (s >= 0) { r.spec.splice(s, 1); pushRoom(r); return; }
  const i = r.players.findIndex(p => p.pid === pid); if (i < 0) return;
  if (r.phase === 'lobby') r.players.splice(i, 1);
  else r.players[i] = { pid: null, name: r.players[i].name + ' (bot)', av: '🤖', bot: true };
  const human = r.players.find(p => !p.bot);
  if (!human) { closeRoom(r); return; }
  if (r.host === pid) r.host = human.pid;
  pushRoom(r); if (r.phase === 'play') { drive(r); arm(r); }
}
function handle(pid, b) {
  const t = b.type, name = clean(b.name, 'Player'), av = clean(b.av, '🙂', 8);
  let r = rooms.get(who.get(pid));
  const pwOk = j => { if (j.opts.pw && j.opts.pw !== String(b.pw || '')) throw new Error(b.pw ? 'Wrong password' : 'Password required'); };
  if (t === 'create') { if (r) dropPlayer(pid); r = newRoom(pid, name, av, b.vs ? { vs: true } : {}); if (b.vs) addBot(r); return pushRoom(r); }
  if (t === 'join' || t === 'spectate') {
    const j = rooms.get(String(b.room || '').trim()); if (!j) throw new Error('Room not found');
    pwOk(j);
    if (r && r !== j) dropPlayer(pid);
    if (t === 'join') {
      if (j.phase !== 'lobby') throw new Error('Game already started – use Spectate');
      if (j.players.length >= j.max) throw new Error('Room is full');
      if (!j.players.some(p => p.pid === pid)) j.players.push({ pid, name, av });
    } else { if (j.spec.length >= 20) throw new Error('Too many spectators'); if (!j.spec.some(x => x.pid === pid) && !j.players.some(p => p.pid === pid)) j.spec.push({ pid, name }); }
    who.set(pid, j.id); dirty = true; return pushRoom(j);
  }
  if (t === 'search') {
    const size = +b.size || 0;
    let j = [...rooms.values()].find(x => x.rand && x.phase === 'lobby' && x.players.length < x.max && x.size === size);
    if (r) dropPlayer(pid);
    if (j) { j.players.push({ pid, name, av }); who.set(pid, j.id); return pushRoom(j); }
    j = newRoom(pid, name, av, { rand: true, size, max: size || 6, deadline: Date.now() + 30000 }); j.opts.timer = 30; return pushRoom(j);
  }
  if (!r) throw new Error('You are not in a room');
  const pi = r.players.findIndex(p => p.pid === pid), host = r.host === pid, G = r.G;
  const speakerName = pi >= 0 ? r.players[pi].name : (r.spec.find(x => x.pid === pid) || {}).name || name;
  switch (t) {
    case 'leave': dropPlayer(pid); return send(pid, { t: 'state', v: null });
    case 'addBot': if (host && r.phase === 'lobby' && r.players.length < r.max) { addBot(r); pushRoom(r); } return;
    case 'removeBot': if (host && r.phase === 'lobby' && r.players[b.i] && r.players[b.i].bot) { r.players.splice(b.i, 1); pushRoom(r); } return;
    case 'opts': {
      if (!host || r.phase !== 'lobby') return; const k = b.k, spec = OPT[k]; if (!spec) return;
      let v = b.v; if (spec === 'b') v = !!v; else if (spec === 's') v = String(v || '').replace(/[^\w]/g, '').slice(0, 8); else { v = spec.find(x => x == v); if (v === undefined) return; }
      r.opts[k] = v; dirty = true; return pushRoom(r);
    }
    case 'start': if (!host || r.phase !== 'lobby') return; if (r.players.length < 2 && !r.vs) throw new Error('You need at least 2 players'); return startRoom(r);
    case 'lobby': if (host && r.phase === 'play') { r.phase = 'lobby'; r.G = null; clearTimeout(r.bt); clearTimeout(r.tt); pushRoom(r); } return;
    case 'kick': { if (!host || !r.players[b.i] || b.i === pi) return; const k = r.players[b.i]; if (k.bot) { if (r.phase === 'lobby') r.players.splice(b.i, 1); pushRoom(r); return; }
      const kp = k.pid; send(kp, { t: 'kicked', why: 'The host removed you from the room.' }); dropPlayer(kp); send(kp, { t: 'state', v: null }); return; }
    case 'mute': { if (!host || !r.players[b.i] || !r.players[b.i].pid) return; const kp = r.players[b.i].pid, x = r.muted.indexOf(kp); if (x >= 0) r.muted.splice(x, 1); else r.muted.push(kp); return pushRoom(r); }
    case 'emoji': if (r.muted.includes(pid)) return; return everyone(r).forEach(p => send(p, { t: 'emo', p: pi, e: String(b.e).slice(0, 4) }));
    case 'chat': {
      if (r.muted.includes(pid)) return; const now = Date.now(); if (now - (chatT.get(pid) || 0) < 600) return; chatT.set(pid, now);
      const m = String(b.m || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 120); if (!m) return;
      return everyone(r).forEach(p => send(p, { t: 'chat', p: pi, n: speakerName, m, ts: now }));
    }
  }
  if (r.phase !== 'play' || !G || pi < 0) return;
  r.afk[pi] = 0;
  switch (t) {
    case 'play': {
      const c = G.hands[pi][b.i]; if (!c) throw new Error('Bad card');
      if (G.over || G.chal || G.cur !== pi) throw new Error('Not your turn');
      const f = c[G.side]; let col;
      if (f.c === 'w') { col = b.color; if (!COL[G.side].includes(col)) throw new Error('Choose a colour'); }
      if (!ok(G, c)) throw new Error('That card does not match');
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
    case 'next': if (host && G.over) return newRound(r, G.done); return;
  }
}

/* ---------- persistence ---------- */
const replacer = (k, v) => (k === 'bt' || k === 'tt') ? undefined : v;
function saveRooms() { if (!dirty) return; dirty = false; try { fs.writeFileSync(path.join(DATA, 'rooms.json'), JSON.stringify([...rooms.values()], replacer)); } catch (e) {} }
function loadRooms() {
  try {
    JSON.parse(fs.readFileSync(path.join(DATA, 'rooms.json'), 'utf8')).forEach(r => {
      if (!r.players.some(p => !p.bot)) return;
      r.opts = Object.assign({}, DEF, r.opts); if (r.G) r.G.o = Object.assign({ challenge: true, uno: true }, r.G.o);
      rooms.set(r.id, r); r.players.forEach(p => { if (p.pid) { who.set(p.pid, r.id); dropT.set(p.pid, setTimeout(() => dropPlayer(p.pid), 90000)); } });
      r.spec.forEach(s => who.set(s.pid, r.id));
      if (r.G) r.G.dk = null; drive(r); arm(r);
    });
  } catch (e) {}
}

/* ---------- http ---------- */
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const json = (res, o) => { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/events') {
    const pid = u.searchParams.get('pid') || ''; if (!/^[a-z0-9]{8,40}$/.test(pid)) { res.writeHead(400); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    const old = conns.get(pid); if (old && old !== res) try { old.end(); } catch (e) {}
    conns.set(pid, res); clearTimeout(dropT.get(pid));
    const r = rooms.get(who.get(pid));
    res.write('retry: 1500\n\ndata: ' + JSON.stringify({ t: 'state', v: r ? view(r, pid) : null }) + '\n\n');
    res.write('data: ' + JSON.stringify({ t: 'online', n: conns.size }) + '\n\n');
    req.on('close', () => { if (conns.get(pid) === res) { conns.delete(pid); dropT.set(pid, setTimeout(() => dropPlayer(pid), 25000)); } });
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
  if (u.pathname === '/rooms') {
    return json(res, [...rooms.values()].filter(r => r.opts.pub && !r.vs && !r.rand).map(r => ({ id: r.id, host: (r.players.find(p => p.pid === r.host) || {}).name, av: (r.players.find(p => p.pid === r.host) || {}).av, n: r.players.length, max: r.max, phase: r.phase, lock: !!r.opts.pw, o: r.opts })));
  }
  if (u.pathname === '/leaderboard') return json(res, Object.values(lb).sort((a, b) => b.w - a.w || a.g - b.g).slice(0, 10).map(x => ({ n: x.n, a: x.a, w: x.w, g: x.g })));
  if (u.pathname === '/health') { res.end('ok'); return; }
  const file = path.join(__dirname, 'public', path.normalize(u.pathname).replace(/^(\.\.[\/\\])+/, ''));
  const f = fs.existsSync(file) && fs.statSync(file).isFile() ? file : path.join(__dirname, 'public', 'index.html');
  res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log('UNO Flip running on http://localhost:' + PORT));

loadRooms();
setInterval(() => { rooms.forEach(r => { if (r.phase === 'lobby' && r.rand) { if (Date.now() >= r.deadline || r.players.length >= r.max) { try { startRoom(r); } catch (e) {} } else pushRoom(r); } }); }, 1000);
setInterval(saveRooms, 5000);
setInterval(() => { const m = JSON.stringify({ t: 'online', n: conns.size }); conns.forEach(res => res.write('data: ' + m + '\n\n')); }, 5000);
setInterval(() => conns.forEach(res => res.write(': ping\n\n')), 20000);
process.on('SIGINT', () => { dirty = true; saveRooms(); process.exit(0); });
