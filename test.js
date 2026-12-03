// Smoke test: 2 human clients + bots play full games with different rule sets (Node 18+).  Run: node test.js
const base = 'http://localhost:' + (process.env.PORT || 3000);
function client(pid, name) {
  const c = { pid, name, S: null };
  c.api = async (type, x = {}) => { const r = await fetch(base + '/api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pid, type, name, ...x }) }); const j = await r.json(); if (j.error) throw new Error(pid + ' ' + type + ': ' + j.error); return j; };
  (async () => { const r = await fetch(base + '/events?pid=' + pid); const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '';
    for (;;) { const { value, done } = await rd.read(); if (done) break; buf += dec.decode(value); let k; while ((k = buf.indexOf('\n\n')) >= 0) { const ev = buf.slice(0, k); buf = buf.slice(k + 2); const line = ev.split('\n').find(l => l.startsWith('data: ')); if (line) { const d = JSON.parse(line.slice(6)); if (d.t === 'state') { c.S = d.v; react(c); } } } } })();
  return c;
}
const last = {};
async function react(c) {
  const S = c.S; if (!S || !S.game) return; const g = S.game, key = JSON.stringify([g.cur, g.hand.length, g.msg, g.chal, g.drew, g.pd]);
  if (last[c.pid] === key) return; last[c.pid] = key;
  try {
    if (g.chal && !g.chal.wait) return c.api('challenge', { yes: Math.random() < .5 });
    if (g.over || g.chal) return;
    if (g.cur !== S.me) return;
    if (g.pend) await c.api('uno');
    const idx = g.hand.map((x, i) => x.ok ? i : -1).filter(i => i >= 0);
    if (idx.length) { const i = idx[0], h = g.hand[i]; const col = h.c === 'w' ? (g.side === 'l' ? 'red' : 'pink') : undefined; await c.api('play', { i, color: col }); }
    else if (!g.drew) await c.api('draw'); else await c.api('pass');
  } catch (e) { console.log('ERR', e.message); }
}
async function run(label, opts, expectSeats) {
  const a = client('testa' + Math.random().toString(36).slice(2, 8), 'Alice'), b = client('testb' + Math.random().toString(36).slice(2, 8), 'Bob');
  await new Promise(r => setTimeout(r, 300));
  await a.api('create'); await new Promise(r => setTimeout(r, 200)); const id = a.S.id;
  for (const k in opts) await a.api('opts', { k, v: opts[k] });
  await b.api('join', { room: id }); await a.api('addBot'); await new Promise(r => setTimeout(r, 200));
  await a.api('opts', { k: 'target', v: 100 });
  await a.api('start'); const t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    await new Promise(r => setTimeout(r, 400));
    const g = a.S && a.S.game; if (g && g.over) { console.log('OK  ', label, '| seats', a.S.players.length, '| winner', a.S.players[g.winner].name, 'pts', g.pts, '| match done', g.done); return true; }
  }
  console.log('FAIL', label, a.S.game && a.S.game.msg); return false;
}
(async () => {
  let ok = true;
  ok = await run('defaults', {}) && ok;
  ok = await run('no challenges, no UNO penalty, hidden flip sides, 10 cards, hard bots', { challenge: false, uno: false, showFlip: false, hand: 10, level: 'hard' }) && ok;
  ok = await run('5 cards, easy bots, 100 pts', { hand: 5, level: 'easy', target: 100 }) && ok;
  console.log(ok ? 'ALL PASSED' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
})();
