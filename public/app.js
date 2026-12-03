'use strict';
/* ===================== utils ===================== */
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const HEX = { red: '#e8332d', yellow: '#f6c800', green: '#2fa84f', blue: '#2d6ccd', pink: '#e63e9b', teal: '#12a39b', orange: '#f58a1f', purple: '#6a3aa2', w: '#111' };
const COL = { l: ['red', 'yellow', 'green', 'blue'], d: ['pink', 'teal', 'orange', 'purple'] };
/* ===================== language ===================== */
const L = {
  en: { online: 'players online', name_ph: 'Your name', room_ph: 'Room ID', create: 'Create Room', join: 'Join', spectate: 'Watch', random: 'Random', comp: 'vs Bot', browse: 'Rooms', rules: 'Rules', tutorial: 'Learn', profile: 'Profile', leaders: 'Top 10', roomid: 'Room ID', options: 'Game options', players: 'Players', addbot: 'Add Bot', start: 'Start Game', exit: 'Exit', yourturn: 'YOUR TURN', pass: 'Pass', chat: 'Chat', chat_ph: 'Type a message…', yourcards: 'Your Cards', hostmsg: 'You are the host – press Start to begin!', waitmsg: 'Waiting for the host to start…', cd: 'Game starts in {n} seconds', public: 'Public room', password: 'Password', timer: 'Turn timer', target: 'Target score', hand: 'Start cards', level: 'Bot level', settings: 'Settings', sound: 'Sound effects', music: 'Music', vib: 'Vibration', cardsize: 'Card size', hint: 'Highlight playable cards', lang: 'Language', theme: 'Theme', low: 'Low effects (smoother on slow devices)', back: 'Card back', close: 'Close', next: 'Next round', newmatch: 'Rematch', tolobby: 'Back to lobby', spectating: 'You are watching', reconnecting: 'Reconnecting…', easy: 'Easy', medium: 'Medium', hard: 'Hard', off: 'Off', mute: 'Mute', kick: 'Kick', remove: 'Remove', choosecol: 'Choose a colour', pwask: 'This room needs a password:', locked: 'Locked until', stats: 'Stats', ach: 'Badges', daily: 'Daily', recent: 'Recent', backs: 'Card backs', games: 'Matches', wins: 'Match wins', streak: 'Win streak', best: 'Best streak', flips: 'Flips played', cards: 'Cards played', rwins: 'Round wins', none: 'Nothing yet', done: 'Done!', next2: 'Next', prev2: 'Back', practice: 'Practice vs Bot', noroom: 'No public rooms right now', watch: 'Watch', joinb: 'Join', ranks: 'Leaderboard', youwin: 'You win the round!', wins2: 'wins the round', matchw: 'wins the match!', waithost: 'Waiting for the host…' },
  hi: { online: 'खिलाड़ी ऑनलाइन', name_ph: 'अपना नाम', room_ph: 'रूम आईडी', create: 'रूम बनाएं', join: 'जुड़ें', spectate: 'देखें', random: 'रैंडम', comp: 'बॉट से', browse: 'रूम्स', rules: 'नियम', tutorial: 'सीखें', profile: 'प्रोफ़ाइल', leaders: 'टॉप 10', roomid: 'रूम आईडी', options: 'खेल विकल्प', players: 'खिलाड़ी', addbot: 'बॉट जोड़ें', start: 'खेल शुरू करें', exit: 'बाहर', yourturn: 'आपकी बारी', pass: 'पास', chat: 'चैट', chat_ph: 'संदेश लिखें…', yourcards: 'आपके कार्ड', hostmsg: 'आप होस्ट हैं – शुरू करने के लिए Start दबाएं!', waitmsg: 'होस्ट के शुरू करने का इंतज़ार…', cd: 'खेल {n} सेकंड में शुरू', public: 'सार्वजनिक रूम', password: 'पासवर्ड', timer: 'बारी का टाइमर', target: 'लक्ष्य अंक', hand: 'शुरुआती कार्ड', level: 'बॉट स्तर', settings: 'सेटिंग्स', sound: 'ध्वनि प्रभाव', music: 'संगीत', vib: 'कंपन', cardsize: 'कार्ड का आकार', hint: 'खेलने योग्य कार्ड चमकाएं', lang: 'भाषा', theme: 'थीम', low: 'कम इफ़ेक्ट (धीमे फ़ोन पर बेहतर)', back: 'कार्ड बैक', close: 'बंद करें', next: 'अगला राउंड', newmatch: 'दोबारा खेलें', tolobby: 'लॉबी में जाएं', spectating: 'आप देख रहे हैं', reconnecting: 'दोबारा जुड़ रहा है…', easy: 'आसान', medium: 'मध्यम', hard: 'कठिन', off: 'बंद', mute: 'म्यूट', kick: 'निकालें', remove: 'हटाएं', choosecol: 'रंग चुनें', pwask: 'इस रूम का पासवर्ड डालें:', locked: 'लॉक', stats: 'आँकड़े', ach: 'बैज', daily: 'आज की चुनौती', recent: 'हाल के खिलाड़ी', backs: 'कार्ड बैक', games: 'मैच', wins: 'मैच जीत', streak: 'जीत की लड़ी', best: 'सर्वश्रेष्ठ लड़ी', flips: 'Flip खेले', cards: 'कार्ड खेले', rwins: 'राउंड जीत', none: 'अभी कुछ नहीं', done: 'पूरा!', next2: 'आगे', prev2: 'पीछे', practice: 'बॉट से अभ्यास', noroom: 'अभी कोई सार्वजनिक रूम नहीं', watch: 'देखें', joinb: 'जुड़ें', ranks: 'लीडरबोर्ड', youwin: 'आप राउंड जीते!', wins2: 'राउंड जीता', matchw: 'मैच जीत गया!', waithost: 'होस्ट का इंतज़ार…' }
};
/* ===================== settings ===================== */
const ST = Object.assign({ sfx: .8, music: .35, musicOn: true, vib: true, size: 100, hint: true, lang: 'en', theme: 'violet', low: false, back: 'classic', av: '🙂', mute: false }, jget('flipST', {}));
const saveST = () => jset('flipST', ST);
const t = (k, o) => { let s = (L[ST.lang] && L[ST.lang][k]) || L.en[k] || k; if (o) for (const x in o) s = s.replace('{' + x + '}', o[x]); return s; };
function applyLang() { document.documentElement.lang = ST.lang; document.querySelectorAll('[data-i]').forEach(e => e.textContent = t(e.dataset.i)); document.querySelectorAll('[data-ph]').forEach(e => e.placeholder = t(e.dataset.ph)); setOnline(window._on || 0); }
function applySettings() {
  document.documentElement.style.setProperty('--zs', ST.size / 100);
  document.body.dataset.theme = ST.theme; document.body.classList.toggle('low', !!ST.low);
  $('avBtn').textContent = ST.av; $('mute').textContent = ST.mute ? '🔇' : '🔊'; applyLang(); Snd.vol();
}
Object.assign(L.en, { cw: 'Clockwise', ccw: 'Counter-clockwise', nexttag: 'NEXT', younext: 'you’re next', connecting: 'Connecting…', online1: 'player online', host: 'HOST', you: 'YOU', waiting: 'Waiting…', hostonly: 'Only the host can change these options.', o_rules: 'UNO Flip rules', o_match: 'Match', o_bots: 'Bots', o_room: 'Room', o_chal: 'Wild Draw challenges', o_chal_d: 'The next player may challenge a Wild Draw they think was bluffed.', o_uno: 'UNO call penalty', o_uno_d: 'Forget to press UNO! at one card and get caught: draw 2.', o_flip: 'See opponents’ flip sides', o_flip_d: 'Like the real game: you see the other side of everyone’s cards.', o_target_d: 'Points needed to win the match.', o_hand_d: 'Cards dealt at the start of each round.', o_timer_d: 'Seconds per turn before the game auto-plays.', o_level_d: 'How clever the bots play.', o_pub_d: 'List this room in the public rooms browser.', o_pw_d: 'Optional. Players need it to join.', done: 'Done', cards: 'cards', pts: 'points', audio: 'Audio', gameplay: 'Gameplay', display: 'Display', musicon: 'Background music', turnof: '{n}’s turn', youwinm: 'You win the match!', copied: 'Invite link copied', matchw: 'wins the match!', pwask: 'This room needs a password.' });
Object.assign(L.hi, { cw: 'घड़ी की दिशा', ccw: 'उल्टी दिशा', nexttag: 'अगला', younext: 'अगली बारी आपकी', connecting: 'जुड़ रहा है…', online1: 'खिलाड़ी ऑनलाइन', host: 'होस्ट', you: 'आप', waiting: 'इंतज़ार…', hostonly: 'ये विकल्प सिर्फ़ होस्ट बदल सकता है।', o_rules: 'UNO Flip नियम', o_match: 'मैच', o_bots: 'बॉट', o_room: 'रूम', o_chal: 'Wild Draw चैलेंज', o_chal_d: 'अगला खिलाड़ी बलफ़ लगने पर Wild Draw को चैलेंज कर सकता है।', o_uno: 'UNO पेनल्टी', o_uno_d: 'एक कार्ड बचने पर UNO! भूले और पकड़े गए: 2 कार्ड खींचें।', o_flip: 'विरोधियों की फ़्लिप साइड देखें', o_flip_d: 'असली खेल की तरह सबके कार्ड की दूसरी साइड दिखती है।', o_target_d: 'मैच जीतने के लिए ज़रूरी अंक।', o_hand_d: 'हर राउंड की शुरुआत में बाँटे गए कार्ड।', o_timer_d: 'बारी के सेकंड, उसके बाद खेल खुद चलता है।', o_level_d: 'बॉट कितने होशियार खेलें।', o_pub_d: 'इस रूम को सार्वजनिक सूची में दिखाएं।', o_pw_d: 'वैकल्पिक। जुड़ने के लिए ज़रूरी।', done: 'हो गया', cards: 'कार्ड', pts: 'अंक', audio: 'ऑडियो', gameplay: 'गेमप्ले', display: 'डिस्प्ले', musicon: 'बैकग्राउंड म्यूज़िक', turnof: '{n} की बारी', youwinm: 'आप मैच जीत गए!', copied: 'इनवाइट लिंक कॉपी हुआ', matchw: 'ने मैच जीता!', pwask: 'इस रूम के लिए पासवर्ड चाहिए।' });
function setOnline(n) { window._on = n; $('online').textContent = n; $('onlTxt').textContent = t(n === 1 ? 'online1' : 'online'); }

/* ===================== sound & music (synthesised in the browser – no files) ===================== */
const Snd = (() => {
  let ac, sfx, mus, comp, nb, mt, nextT = 0, step = 0;
  const BPM = 92, SP = 60 / BPM / 4;
  const ctx = () => {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A();
      comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .22;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 13000; comp.connect(lp); lp.connect(ac.destination);
      const room = (tm, fb, wet) => { const d = ac.createDelay(1), f = ac.createGain(), w = ac.createGain(); d.delayTime.value = tm; f.gain.value = fb; w.gain.value = wet; d.connect(f); f.connect(d); d.connect(w); w.connect(comp); return d; };
      sfx = ac.createGain(); sfx.connect(comp); sfx.connect(room(.19, .35, .25)); sfx.connect(room(.31, .3, .2));
      mus = ac.createGain(); mus.connect(comp); mus.connect(room(60 / BPM / 2, .28, .16));
      nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      vol();
    }
    if (ac.state === 'suspended') ac.resume(); return ac;
  };
  const musicOn = () => ST.musicOn && !ST.mute && ST.music > 0;
  const level = () => (musicOn() ? ST.music * .28 : 0);
  function vol() { if (ac) { sfx.gain.value = ST.mute ? 0 : ST.sfx; mus.gain.setTargetAtTime(level(), ac.currentTime, .05); } }
  function duck(sec) { if (!ac) return; const t = ac.currentTime; mus.gain.cancelScheduledValues(t); mus.gain.setTargetAtTime(level() * .2, t, .05); mus.gain.setTargetAtTime(level(), t + sec, .5); }
  /* ----- sound effects: soft and tidy ----- */
  function env(g, s, v, d, a = .015) { g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + a); g.gain.exponentialRampToValueAtTime(.0005, s + d); }
  function tone(f, d = .3, type = 'sine', v = .06, to, at = 0) {
    const c = ctx(); if (!c || ST.mute || ST.sfx <= 0) return; const s = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); env(g, s, v, d); o.connect(g); g.connect(sfx); o.start(s); o.stop(s + d + .05);
  }
  function noise(d = .1, v = .1, f = 1500, to, at = 0) {
    const c = ctx(); if (!c || ST.mute || ST.sfx <= 0) return; const s = c.currentTime + at, src = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    src.buffer = nb; fl.type = 'bandpass'; fl.Q.value = .7; fl.frequency.setValueAtTime(f, s); if (to) fl.frequency.exponentialRampToValueAtTime(to, s + d); env(g, s, v, d, d * .3); src.connect(fl); fl.connect(g); g.connect(sfx); src.start(s, Math.random() * .5, d + .05);
  }
  const S = {
    click: () => tone(480, .08, 'sine', .035, 380),
    play: () => { noise(.1, .09, 1400, 500); tone(150, .16, 'sine', .07, 85); },
    draw: () => noise(.22, .07, 450, 1700),
    flip: () => { duck(2); tone(62, 1.2, 'sine', .3, 28); noise(.95, .15, 180, 3200); tone(110, .95, 'sawtooth', .045, 440); tone(165, .95, 'sawtooth', .03, 660); noise(.7, .1, 5000, 9000, .5); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 1.5, 'sine', .055, undefined, .55 + i * .06)); },
    turn: () => { tone(523, .5, 'sine', .045); tone(659, .6, 'sine', .045, undefined, .13); },
    uno: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .5, 'sine', .05, undefined, i * .1)),
    wild: () => { for (let i = 0; i < 5; i++) tone(780 * (1 + i * .22), .55, 'sine', .03, undefined, i * .06); },
    err: () => tone(190, .22, 'sine', .05, 140),
    alarm: () => { tone(196, .4, 'triangle', .06); tone(147, .55, 'triangle', .06, undefined, .22); },
    win: () => { duck(2.5); [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 1, 'sine', .055, undefined, i * .13)); },
    lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, .55, 'triangle', .045, undefined, i * .22)),
    emoji: () => tone(700, .12, 'sine', .045, 1000), msg: () => tone(660, .14, 'sine', .04)
  };
  /* ----- background music: mellow, low-key lo-fi groove (92 BPM, C major, 8-bar cycle) ----- */
  const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
  const ROOT = [48, 45, 41, 43], TRI = [[0, 4, 7, 11], [0, 3, 7, 10], [0, 4, 7, 11], [0, 4, 7, 9]], PENT = [72, 74, 76, 79, 81, 84];
  const MOT = [[0, -1, -1, 2, -1, -1, 4, -1, -1, 2, -1, -1, 0, -1, -1, -1], [4, -1, -1, 2, -1, -1, 0, -1, 2, -1, -1, 4, -1, -1, 5, -1], [2, -1, -1, 4, -1, -1, 5, -1, -1, 4, -1, 2, -1, -1, -1, -1], [0, -1, 2, -1, -1, 4, -1, -1, 2, -1, -1, 0, -1, -1, -1, -1]];
  const ORDER = [0, 1, 0, 3, 2, 1, 0, 3], BASS = { 0: 0, 6: 0, 10: 7, 14: 5 };
  function voice(type, f, t, d, v, lpf, det) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + d);
    if (lpf) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lpf; o.connect(fl); fl.connect(g); } else o.connect(g);
    g.connect(mus); o.start(t); o.stop(t + d + .03);
  }
  function mnoise(t, d, v, type, f) { const src = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = nb; fl.type = type; fl.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); src.connect(fl); fl.connect(g); g.connect(mus); src.start(t, Math.random() * .5, d + .02); }
  function kick(t) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); g.gain.setValueAtTime(.45, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); g.connect(mus); o.start(t); o.stop(t + .26); }
  function playStep(n, t0) {
    const bar = Math.floor(n / 16) % 8, s = n % 16, ch = bar % 4, t = t0 + (s % 2 ? SP * .14 : 0);
    if (s === 0 || s === 7 || s === 10) kick(t);
    if (s === 4 || s === 12) mnoise(t, .1, .13, 'bandpass', 1500);
    if (s % 4 === 2) mnoise(t, .04, .03, 'highpass', 8000);
    if (BASS[s] !== undefined) voice('sine', mtof(ROOT[ch] + BASS[s]), t, .42, .22, 320);
    if (s === 0 || s === 10) TRI[ch].forEach((iv, k) => voice('triangle', mtof(ROOT[ch] + 24 + iv), t, .7, .028, 1500, (k - 1.5) * 4));
    if (bar >= 1) { const m = MOT[ORDER[bar]][s]; if (m >= 0) voice('triangle', mtof(PENT[m]), t, .5, .05, 2400); }
  }
  function tick() {
    if (!ac || ac.state !== 'running' || document.hidden || !musicOn()) { nextT = 0; return; }
    const now = ac.currentTime; if (!nextT || nextT < now - .05) nextT = now + .06;
    while (nextT < now + .4) { playStep(step++, nextT); nextT += SP; }
  }
  return { play(n) { try { S[n] && S[n](); } catch (e) {} }, unlock() { ctx(); if (!mt) mt = setInterval(tick, 90); }, vol, duck };
})();
document.addEventListener('pointerdown', () => Snd.unlock(), { once: true });
document.addEventListener('click', e => { if (e.target.closest('.btn,.ib')) Snd.play('click'); });
/* ===================== stats, badges, daily ===================== */
const STAT = Object.assign({ games: 0, wins: 0, streak: 0, best: 0, flips: 0, cards: 0, wilds: 0, rounds: 0, rw: 0, ach: {}, recent: {}, daily: {} }, jget('flipStats', {}));
const saveStat = () => jset('flipStats', STAT);
const today = () => new Date().toISOString().slice(0, 10);
const dly = () => { if (STAT.daily.d !== today()) STAT.daily = { d: today(), flips: 0, wins: 0, cards: 0, nowild: false }; return STAT.daily; };
const DAILY = [{ en: 'Win a round without playing a Wild', hi: 'बिना Wild खेले एक राउंड जीतें', ok: d => d.nowild, p: d => d.nowild ? '1/1' : '0/1' }, { en: 'Play 5 Flip cards', hi: '5 Flip कार्ड खेलें', ok: d => d.flips >= 5, p: d => Math.min(5, d.flips) + '/5' }, { en: 'Win 2 rounds', hi: '2 राउंड जीतें', ok: d => d.wins >= 2, p: d => Math.min(2, d.wins) + '/2' }, { en: 'Play 25 cards', hi: '25 कार्ड खेलें', ok: d => d.cards >= 25, p: d => Math.min(25, d.cards) + '/25' }];
const ACH = [{ k: 'first', ic: '🥇', en: 'First match win', hi: 'पहली मैच जीत', ok: () => STAT.wins >= 1 }, { k: 'flip10', ic: '🔄', en: 'Flip Master – 10 Flips in one match', hi: 'Flip मास्टर – एक मैच में 10 Flip', ok: () => false }, { k: 'comeback', ic: '👑', en: 'Comeback King – win holding 10+ cards earlier', hi: 'कमबैक किंग – 10+ कार्ड से वापसी', ok: () => false }, { k: 'wildfree', ic: '🌈', en: 'Wild-free round win', hi: 'बिना Wild राउंड जीत', ok: () => false }, { k: 'streak3', ic: '🔥', en: '3 match wins in a row', hi: 'लगातार 3 मैच जीत', ok: () => STAT.best >= 3 }, { k: 'vet', ic: '🎖', en: 'Play 25 matches', hi: '25 मैच खेलें', ok: () => STAT.games >= 25 }];
const BACKS = [{ k: 'classic', need: 0 }, { k: 'gold', need: 3 }, { k: 'ocean', need: 10 }];
let M = { flips: 0 }, RD = { wild: false, max: 0 };
function unlock(k) { if (STAT.ach[k]) return; STAT.ach[k] = 1; saveStat(); const a = ACH.find(x => x.k === k); toast('🏅 ' + (ST.lang === 'hi' ? a.hi : a.en)); Snd.play('win'); }
function checkAch() { ACH.forEach(a => { if (!STAT.ach[a.k] && a.ok()) unlock(a.k); }); }
function toast(m, type) { const e = $('toast'); e.textContent = m; e.className = 'on' + (type ? ' ' + type : ''); clearTimeout(window.tt); window.tt = setTimeout(() => e.classList.remove('on'), 2600); }
let loads = 0, lt; function loadStart() { loads++; clearTimeout(lt); lt = setTimeout(() => $('load').classList.add('on'), 150); } function loadEnd() { if (--loads <= 0) { loads = 0; clearTimeout(lt); $('load').classList.remove('on'); } }
/* ===================== cards ===================== */
const SV = { R: '<svg viewBox="0 0 24 24" fill="#fff"><g transform="rotate(-45 12 12)"><path d="M4 8h11V4l6 5-6 5v-4H4z"/><path d="M20 14H9v-4l-6 5 6 5v-4h11z"/></g></svg>',
  S: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4"><circle cx="12" cy="12" r="8.5"/><path d="M6 18L18 6"/></svg>',
  F: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3" width="12" height="17" rx="2"/><path d="M12 14h9m0 0l-3-3m3 3l-3 3"/></svg>',
  A: '<svg viewBox="0 0 24 24" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><rect x="3" y="13" width="18" height="8" rx="2"/><rect x="5" y="9.5" width="14" height="5" rx="1.5"/><path d="M12 2.5v6m0 0l-2.4-2.4M12 8.5l2.4-2.4" fill="none" stroke-width="2"/></svg>',
  C: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 11-2.6-5.9"/><path d="M19.5 3v5h-5"/></svg>' };
function sym(f, s) { switch (f.v) { case 'D': return s === 'l' ? '+1' : '+5'; case 'R': return SV.R; case 'S': return s === 'l' ? SV.S : SV.C; case 'F': return SV.F; case 'W': return ''; case 'WD': return s === 'l' ? '+2' : SV.A; default: return f.v; } }
function card(f, s) {
  const e = document.createElement('div'), w = f.c === 'w', m = sym(f, s);
  e.className = 'uc' + (s === 'd' ? ' dk' : '') + (w ? ' wild' : ''); e.style.setProperty('--cc', w && s === 'd' ? '#e9e8f0' : HEX[f.c]);
  const cr = w && f.v === 'W' ? '<span class="qd"></span>' : m;
  e.innerHTML = '<div class="ov"></div><div class="mid">' + m + '</div><span class="cr a">' + cr + '</span><span class="cr b">' + cr + '</span>';
  return e;
}
function back() { const e = document.createElement('div'); e.className = 'uc back' + (ST.back !== 'classic' ? ' b-' + ST.back : ''); e.innerHTML = '<div class="ov"></div><div class="mid">FLIP</div>'; return e; }
/* ===================== networking ===================== */
let pid = jget('flipPid', null);
if (!pid) { pid = Array.from({ length: 16 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join(''); jset('flipPid', pid); }
let S = null, prev = null, winShown = false, chalShown = false, chatLog = [], unread = 0, sideOpen = false, sideTab = 'chat', tmr = { tl: 0, tt: 0, ta: -1, at: 0 }, optSig = '', lastRoom = null;
$('nm').value = jget('flipName', '');
const myName = () => { const n = $('nm').value.trim().slice(0, 12) || 'Player'; jset('flipName', n); return n; };
async function api(type, x = {}) {
  loadStart(); try { const r = await fetch('/api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ pid, type, name: myName(), av: ST.av }, x)) }); const j = await r.json(); if (j.error) throw new Error(j.error); return j; }
  catch (e) { toast(e.message || 'Network error', 'err'); Snd.play('err'); throw e; } finally { loadEnd(); }
}
const go = (ty, x) => api(ty, x).catch(() => {});
function connect() {
  const es = new EventSource('/events?pid=' + pid);
  es.onopen = () => { $('netb').hidden = true; };
  es.onerror = () => { $('netb').textContent = t('reconnecting'); $('netb').hidden = false; };
  es.onmessage = m => { const d = JSON.parse(m.data);
    if (d.t === 'state') { S = d.v; ui(); } else if (d.t === 'online') setOnline(d.n);
    else if (d.t === 'emo') emoji(d.p, d.e); else if (d.t === 'chat') chatAdd(d); else if (d.t === 'kicked') toast(d.why); };
}
const show = id => { const was = ['home', 'lobby', 'game'].find(x => !$(x).hidden); ['home', 'lobby', 'game'].forEach(x => $(x).hidden = x !== id); $('bChat').hidden = id === 'home'; document.documentElement.classList.toggle('ingame', id === 'game'); if (was !== id) window.scrollTo(0, 0); };
function ui() {
  if (!S) { prev = null; winShown = false; chalShown = false; optSig = ''; lastRoom = null; $('ovl').classList.remove('on'); document.documentElement.dataset.side = 'l'; closeSide(); show('home'); return; }
  if (lastRoom !== S.id) { lastRoom = S.id; chatLog = []; unread = 0; $('bd').hidden = true; renderChat(); }
  if (S.phase === 'lobby') { prev = null; winShown = false; $('ovl').classList.remove('on'); document.documentElement.dataset.side = 'l'; lobby(); } else game();
  if (sideOpen && sideTab === 'pl') renderPl();
}
function m2(html, after) { optOpen = false; $('box2').innerHTML = html; $('box2').scrollTop = 0; $('ovl2').classList.add('on'); if (after) after($('box2')); }
const closeM2 = () => { optOpen = false; $('ovl2').classList.remove('on'); clearInterval(window.bTimer); };
$('ovl2').addEventListener('click', e => { if (e.target.id === 'ovl2') closeM2(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeM2(); $('rules').hidden = true; closeSide(); } });
/* ---------- home ---------- */
$('create').onclick = () => go('create');
async function joinRoom(kind, room) {
  room = room || $('jid').value.trim(); if (!room) return toast('Room ID?');
  try { await api(kind, { room }); closeM2(); }
  catch (e) { if (/Password required|Wrong password/.test(e.message)) { askPw(pw => go(kind, { room, pw })); } }
}
$('join').onclick = () => joinRoom('join'); $('spec').onclick = () => joinRoom('spectate');
$('bComp').onclick = () => go('create', { vs: true });
$('bRandom').onclick = () => m2('<h2>' + t('random') + '</h2><div class="cols" id="szc"></div><button class="btn grey" id="szx">' + t('close') + '</button>', b => {
  [['0', '⚡ 2–6'], ['2', '1v1'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']].forEach(([v, l]) => { const x = document.createElement('button'); x.textContent = l; x.style.background = '#43305f'; x.onclick = () => { closeM2(); go('search', { size: v }); }; b.querySelector('#szc').appendChild(x); });
  b.querySelector('#szx').onclick = closeM2; });
$('bBrowse').onclick = () => {
  const draw = async () => { let list = []; try { list = await (await fetch('/rooms')).json(); } catch (e) {}
    const b = $('box2'); if (!b.querySelector('#rl')) return;
    b.querySelector('#rl').innerHTML = list.length ? list.map(r => '<div class="li"><span style="font-size:1.3rem">' + esc(r.av || '🙂') + '</span><b>' + esc(r.host || '?') + '</b><small>' + r.n + '/' + r.max + (r.lock ? ' 🔒' : '') + '</small><button class="btn" data-id="' + r.id + '" data-k="' + (r.phase === 'lobby' ? 'join' : 'spectate') + '">' + t(r.phase === 'lobby' ? 'joinb' : 'watch') + '</button></div>').join('') : '<p>' + t('noroom') + '</p>';
    b.querySelectorAll('[data-id]').forEach(x => x.onclick = () => joinRoom(x.dataset.k, x.dataset.id)); };
  m2('<h2>' + t('browse') + '</h2><div id="rl"></div><button class="btn grey" id="bx">' + t('close') + '</button>', b => { b.querySelector('#bx').onclick = closeM2; });
  draw(); clearInterval(window.bTimer); window.bTimer = setInterval(draw, 4000);
};
$('bLead').onclick = async () => {
  m2('<h2>🏆 ' + t('ranks') + '</h2><div id="lbl">…</div><button class="btn grey" id="bx">' + t('close') + '</button>', b => b.querySelector('#bx').onclick = closeM2);
  let l = []; try { l = await (await fetch('/leaderboard')).json(); } catch (e) {}
  const el = $('lbl'); if (el) el.innerHTML = l.length ? l.map((x, i) => '<div class="li"><span>' + (i + 1) + '</span><span style="font-size:1.2rem">' + esc(x.a || '🙂') + '</span><b>' + esc(x.n) + '</b><small>' + x.w + ' / ' + x.g + '</small></div>').join('') : '<p>' + t('none') + '</p>';
};
$('avBtn').onclick = () => m2('<h2>Avatar</h2><div class="grid8" id="ag"></div><button class="btn grey" id="bx">' + t('close') + '</button>', b => {
  '🙂😎🤠🦊🐼🐯🦁🐸🐵🐙🦄🐲👽🤖👑🔥⚡🌙🍀🎯🎲🏆🎩🧠'.match(/./gu).forEach(e => { const x = document.createElement('button'); x.textContent = e; if (e === ST.av) x.className = 'on'; x.onclick = () => { ST.av = e; saveST(); applySettings(); closeM2(); }; b.querySelector('#ag').appendChild(x); });
  b.querySelector('#bx').onclick = closeM2; });
/* ---------- Settings and Game options: one shared modal style ---------- */
const sw = (id, on, dis) => '<label class="sw"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + (dis ? ' disabled' : '') + '><i></i></label>';
const setRow = (title, desc, ctl) => '<div class="set"><div class="sl"><b>' + title + '</b>' + (desc ? '<small>' + desc + '</small>' : '') + '</div>' + ctl + '</div>';
const seg = (k, vals, cur, fmt, dis) => '<div class="seg" data-k="' + k + '">' + vals.map(v => '<button data-v="' + v + '" class="' + (v == cur ? 'on' : '') + '"' + (dis ? ' disabled' : '') + '>' + fmt(v) + '</button>').join('') + '</div>';
const opt = (id, vals, cur) => '<select class="sel" id="' + id + '">' + vals.map(([v, l, d]) => '<option value="' + v + '"' + (v === cur ? ' selected' : '') + (d ? ' disabled' : '') + '>' + l + '</option>').join('') + '</select>';
function settingsM() {
  m2('<h2>⚙ ' + t('settings') + '</h2><div class="msec">' + t('audio') + '</div>' +
    setRow(t('sound'), '', '<input type="range" id="sSfx" min="0" max="1" step=".05" value="' + ST.sfx + '">') +
    setRow(t('musicon'), '', sw('sMusOn', ST.musicOn)) + setRow(t('music'), '', '<input type="range" id="sMus" min="0" max="1" step=".05" value="' + ST.music + '">') +
    '<div class="msec">' + t('gameplay') + '</div>' + setRow(t('hint'), '', sw('sHint', ST.hint)) + setRow(t('vib'), '', sw('sVib', ST.vib)) +
    '<div class="msec">' + t('display') + '</div>' + setRow(t('cardsize'), '', '<input type="range" id="sSize" min="70" max="130" step="5" value="' + ST.size + '">') +
    setRow(t('theme'), '', opt('sTheme', [['violet', 'Violet'], ['midnight', 'Midnight'], ['forest', 'Forest'], ['neon', 'Neon']], ST.theme)) +
    setRow(t('lang'), '', opt('sLang', [['en', 'English'], ['hi', 'हिन्दी']], ST.lang)) +
    setRow(t('back'), '', opt('sBack', BACKS.map(b => [b.k, b.k + (STAT.wins < b.need ? ' 🔒' + b.need : ''), STAT.wins < b.need], ST.back))) +
    setRow(t('low'), '', sw('sLow', ST.low)) + '<button class="btn pri" id="sx">' + t('close') + '</button>', b => {
    const q = s => b.querySelector(s);
    q('#sSfx').oninput = e => { ST.sfx = +e.target.value; saveST(); Snd.vol(); }; q('#sSfx').onchange = () => Snd.play('play');
    q('#sMusOn').onchange = e => { ST.musicOn = e.target.checked; saveST(); Snd.unlock(); Snd.vol(); };
    q('#sMus').oninput = e => { ST.music = +e.target.value; saveST(); Snd.unlock(); Snd.vol(); };
    q('#sVib').onchange = e => { ST.vib = e.target.checked; saveST(); };
    q('#sSize').onchange = e => { ST.size = +e.target.value; saveST(); applySettings(); rerender(); };
    q('#sHint').onchange = e => { ST.hint = e.target.checked; saveST(); rerender(); };
    q('#sLow').onchange = e => { ST.low = e.target.checked; saveST(); applySettings(); };
    q('#sLang').onchange = e => { ST.lang = e.target.value; saveST(); applySettings(); optSig = ''; rerender(); settingsM(); };
    q('#sTheme').onchange = e => { ST.theme = e.target.value; saveST(); applySettings(); };
    q('#sBack').onchange = e => { ST.back = e.target.value; saveST(); rerender(); };
    q('#sx').onclick = closeM2; });
}
$('bSet').onclick = settingsM;
$('mute').onclick = () => { ST.mute = !ST.mute; saveST(); applySettings(); };
const rerender = () => { prevSig.hand = prevSig.draw = prevSig.disc = prevSig.opps = ''; if (S) ui(); };
let optOpen = false, optRO = false;
const optSummary = o => o.target + ' ' + t('pts') + ' · ' + (o.timer ? o.timer + 's' : t('off')) + ' · ' + o.hand + ' ' + t('cards');
function optionsM() {
  if (!S || !S.opts) return; const o = S.opts, ro = !S.host;
  m2('<h2>⚙ ' + t('options') + '</h2>' + (ro ? '<p style="color:var(--mut)">' + t('hostonly') + '</p>' : '') +
    '<div class="msec">' + t('o_rules') + '</div>' + setRow(t('o_chal'), t('o_chal_d'), sw('oChallenge', o.challenge, ro)) + setRow(t('o_uno'), t('o_uno_d'), sw('oUno', o.uno, ro)) + setRow(t('o_flip'), t('o_flip_d'), sw('oShowFlip', o.showFlip, ro)) +
    '<div class="msec">' + t('o_match') + '</div>' + setRow(t('target'), t('o_target_d'), seg('target', [100, 250, 500], o.target, v => v, ro)) + setRow(t('hand'), t('o_hand_d'), seg('hand', [5, 7, 10], o.hand, v => v, ro)) + setRow(t('timer'), t('o_timer_d'), seg('timer', [0, 20, 30, 45, 60], o.timer, v => v || t('off'), ro)) +
    '<div class="msec">' + t('o_bots') + '</div>' + setRow(t('level'), t('o_level_d'), seg('level', ['easy', 'medium', 'hard'], o.level, v => t(v), ro)) +
    '<div class="msec">' + t('o_room') + '</div>' + setRow(t('public'), t('o_pub_d'), sw('oPub', o.pub, ro)) + setRow(t('password'), t('o_pw_d'), '<label class="inp"><input id="oPw" maxlength="8" autocomplete="off" value="' + esc(o.pw) + '"' + (ro ? ' disabled' : '') + '></label>') +
    '<button class="btn pri" id="ox">' + t('done') + '</button>', b => {
    const q = s => b.querySelector(s), send = (k, v) => go('opts', { k, v });
    q('#oChallenge').onchange = e => send('challenge', e.target.checked); q('#oUno').onchange = e => send('uno', e.target.checked); q('#oShowFlip').onchange = e => send('showFlip', e.target.checked); q('#oPub').onchange = e => send('pub', e.target.checked);
    q('#oPw').onchange = e => send('pw', e.target.value);
    b.querySelectorAll('.seg').forEach(sg => sg.addEventListener('click', e => { const v = e.target.dataset.v; if (v == null || e.target.disabled) return; send(sg.dataset.k, /^\d+$/.test(v) ? +v : v); }));
    q('#ox').onclick = closeM2; });
  optOpen = true; optRO = ro;
}
function syncOptions() {
  if (!optOpen || !S || !S.opts) return; if (optRO !== !S.host) { optionsM(); return; }
  const o = S.opts, b = $('box2'), q = s => b.querySelector(s); if (!q('#oChallenge')) return;
  q('#oChallenge').checked = o.challenge; q('#oUno').checked = o.uno; q('#oShowFlip').checked = o.showFlip; q('#oPub').checked = o.pub;
  b.querySelectorAll('.seg').forEach(sg => sg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.v == o[sg.dataset.k])));
  if (document.activeElement !== q('#oPw')) q('#oPw').value = o.pw;
}
function askPw(cb) {
  m2('<h2>🔒 ' + t('password') + '</h2><p>' + t('pwask') + '</p><label class="inp" style="margin-bottom:8px"><input id="pwi" maxlength="8" autocomplete="off"></label><button class="btn pri" id="pwok">OK</button>', b => {
    const i = b.querySelector('#pwi'), ok = () => { if (i.value) { closeM2(); cb(i.value); } }; setTimeout(() => i.focus(), 60); b.querySelector('#pwok').onclick = ok; i.onkeydown = e => { if (e.key === 'Enter') ok(); }; });
}
/* ---------- profile ---------- */
function profileM(tab = 'stats') {
  const tabs = ['stats', 'ach', 'daily', 'recent', 'backs'];
  const d = dly(), ch = DAILY[new Date().getDate() % 4];
  let body = '';
  if (tab === 'stats') body = [['games', STAT.games], ['wins', STAT.wins], ['rwins', STAT.rw], ['streak', STAT.streak], ['best', STAT.best], ['flips', STAT.flips], ['cards', STAT.cards]].map(([k, v]) => '<div class="li"><b>' + t(k) + '</b><span>' + v + '</span></div>').join('');
  else if (tab === 'ach') body = ACH.map(a => '<div class="li ach' + (STAT.ach[a.k] ? ' on' : '') + '"><span style="font-size:1.3rem">' + a.ic + '</span><b>' + (ST.lang === 'hi' ? a.hi : a.en) + '</b></div>').join('');
  else if (tab === 'daily') body = '<div class="li"><span style="font-size:1.3rem">' + (ch.ok(d) ? '✅' : '🎯') + '</span><b>' + (ST.lang === 'hi' ? ch.hi : ch.en) + '</b><small>' + ch.p(d) + '</small></div>';
  else if (tab === 'recent') { const r = Object.entries(STAT.recent).sort((a, b) => b[1] - a[1]).slice(0, 10); body = r.length ? r.map(([n, ts]) => '<div class="li"><b>' + esc(n) + '</b><small>' + new Date(ts).toLocaleDateString() + '</small></div>').join('') : '<p>' + t('none') + '</p>'; }
  else body = BACKS.map(b => '<div class="li"><b>' + b.k + '</b><small>' + (STAT.wins < b.need ? '🔒 ' + b.need + ' ' + t('wins') : (ST.back === b.k ? '✔' : '')) + '</small>' + (STAT.wins >= b.need && ST.back !== b.k ? '<button class="btn" data-b="' + b.k + '">OK</button>' : '') + '</div>').join('');
  m2('<h2>📊 ' + t('profile') + '</h2><div class="tabs2">' + tabs.map(x => '<button data-t="' + x + '" class="' + (x === tab ? 'on' : '') + '">' + t({ stats: 'stats', ach: 'ach', daily: 'daily', recent: 'recent', backs: 'backs' }[x]) + '</button>').join('') + '</div>' + body + '<button class="btn grey" id="bx">' + t('close') + '</button>', b => {
    b.querySelectorAll('[data-t]').forEach(x => x.onclick = () => profileM(x.dataset.t)); b.querySelectorAll('[data-b]').forEach(x => x.onclick = () => { ST.back = x.dataset.b; saveST(); rerender(); profileM('backs'); }); b.querySelector('#bx').onclick = closeM2; });
}
$('bProf').onclick = () => profileM();
/* ---------- tutorial ---------- */
const TUT = [
  { en: 'Goal: be the first to empty your hand. Play a card that matches the top card by colour or number.', hi: 'लक्ष्य: सबसे पहले अपने सारे कार्ड खत्म करें। रंग या नंबर मिलने वाला कार्ड खेलें।', c: [[{ c: 'red', v: '5' }, 'l'], [{ c: 'red', v: '9' }, 'l'], [{ c: 'blue', v: '5' }, 'l']] },
  { en: 'No match? Tap the draw pile. If the new card fits you may play it, otherwise press Pass.', hi: 'कार्ड नहीं मिला? ड्रॉ पाइल दबाएं। नया कार्ड चल सके तो खेलें, वरना Pass दबाएं।', c: [] },
  { en: 'Action cards: Draw (+1), Skip, Reverse and Wild (you choose the colour).', hi: 'एक्शन कार्ड: ड्रॉ (+1), Skip, Reverse और Wild (रंग आप चुनते हैं)।', c: [[{ c: 'blue', v: 'D' }, 'l'], [{ c: 'red', v: 'S' }, 'l'], [{ c: 'yellow', v: 'R' }, 'l'], [{ c: 'w', v: 'W' }, 'l']] },
  { en: 'FLIP! Everything turns to the Dark side: new colours and tougher cards like +5.', hi: 'FLIP! सब कुछ डार्क साइड पर पलट जाता है: नए रंग और +5 जैसे कठिन कार्ड।', c: [[{ c: 'green', v: 'F' }, 'l'], [{ c: 'teal', v: 'F' }, 'd'], [{ c: 'orange', v: 'D' }, 'd'], [{ c: 'purple', v: 'S' }, 'd']] },
  { en: 'Press UNO! when you have one card left. Wild Draw cards can be challenged if you think they were bluffed.', hi: 'एक कार्ड बचे तो UNO! दबाएं। Wild Draw पर बलफ़ लगे तो Challenge करें।', c: [[{ c: 'w', v: 'WD' }, 'l'], [{ c: 'w', v: 'WD' }, 'd']] },
  { en: 'Win rounds to collect points from the cards left in others’ hands. First to the target score wins the match!', hi: 'राउंड जीतकर अंक पाएं। पहले टारगेट तक पहुँचने वाला मैच जीतता है!', c: [] }];
function tutM(i = 0) {
  const s = TUT[i];
  m2('<h2>🎓 ' + t('tutorial') + ' ' + (i + 1) + '/' + TUT.length + '</h2><div class="step"><div class="cs" id="cs"></div><p>' + (ST.lang === 'hi' ? s.hi : s.en) + '</p></div><div class="row">' + (i ? '<button class="btn grey" id="tp">' + t('prev2') + '</button>' : '') + (i < TUT.length - 1 ? '<button class="btn pri" id="tn">' + t('next2') + '</button>' : '<button class="btn pri" id="tg">' + t('practice') + '</button>') + '</div>', b => {
    const cs = b.querySelector('#cs'); if (!s.c.length) cs.appendChild(back()); s.c.forEach(([f, sd]) => cs.appendChild(card(f, sd)));
    if (b.querySelector('#tp')) b.querySelector('#tp').onclick = () => tutM(i - 1); if (b.querySelector('#tn')) b.querySelector('#tn').onclick = () => tutM(i + 1);
    if (b.querySelector('#tg')) b.querySelector('#tg').onclick = () => { closeM2(); ST.hint = true; saveST(); go('create', { vs: true }); }; });
}
$('bTut').onclick = () => tutM();
/* ---------- rule book ---------- */
const RB = [['★ Special Rules', [[{ c: 'yellow', v: 'F' }, 'l', '<b>Flip</b> – Every hand, the draw pile and the discard pile turn to the other side. The new top card sets the colour.'], [{ c: 'teal', v: 'F' }, 'd', '<b>Flip back</b> – A Flip on the Dark side returns the game to the Light side.'], ['UNO', '', '<b>UNO!</b> – Press UNO! when you are down to one card. Forget and get caught: draw 2.'], [{ c: 'w', v: 'WD' }, 'l', '<b>Challenge</b> – Think a Wild Draw was bluffed? Challenge it. Right: they draw instead. Wrong: you draw extra.'], ['10', '', '<b>Scoring</b> – Round winner scores the cards left in opponents’ hands. Numbers = face value, +1: 10, +5 / Reverse / Skip / Flip: 20, Skip Everyone: 30, Wild: 40, Wild +2: 50, Wild Draw Color: 60.']]],
  ['⚙ Room options (host)', [[{ c: 'w', v: 'WD' }, 'l', '<b>Wild Draw challenges</b> – When on, the next player may challenge a Wild Draw. When off, they simply draw.'], ['UNO', '', '<b>UNO call penalty</b> – When on, forgetting UNO! at one card and being caught costs 2 cards.'], [{ c: 'pink', v: 'F' }, 'd', '<b>See flip sides</b> – When on, you can see the other side of opponents’ cards, like in the real game.'], ['500', '', '<b>Match settings</b> – Points to win (100, 250 or 500), starting cards (5, 7 or 10) and a turn timer that auto-plays when time runs out.']]],
  ['☀ Light Side', [[{ c: 'blue', v: '7' }, 'l', '<b>Numbers</b> – Match by colour or number.'], [{ c: 'blue', v: 'D' }, 'l', '<b>Draw One</b> – Next player draws 1 and loses their turn.'], [{ c: 'red', v: 'S' }, 'l', '<b>Skip</b> – Next player loses their turn.'], [{ c: 'yellow', v: 'R' }, 'l', '<b>Reverse</b> – Changes direction.'], [{ c: 'w', v: 'W' }, 'l', '<b>Wild</b> – Choose the next colour.'], [{ c: 'w', v: 'WD' }, 'l', '<b>Wild Draw Two</b> – Next player draws 2, you choose the colour. Best played when you have no matching colour.']]],
  ['🌑 Dark Side', [[{ c: 'pink', v: '4' }, 'd', '<b>Numbers</b> – Match by colour or number.'], [{ c: 'orange', v: 'D' }, 'd', '<b>Draw Five</b> – Next player draws 5 and loses their turn.'], [{ c: 'purple', v: 'S' }, 'd', '<b>Skip Everyone</b> – All others are skipped; you play again.'], [{ c: 'teal', v: 'R' }, 'd', '<b>Reverse</b> – Changes direction.'], [{ c: 'w', v: 'W' }, 'd', '<b>Wild</b> – Choose the next colour.'], [{ c: 'w', v: 'WD' }, 'd', '<b>Wild Draw Color</b> – Next player draws until they get your colour. A failed challenge costs 2 extra.']]]];
function openRules() {
  const tb = $('rbt'); tb.innerHTML = '';
  RB.forEach(([n, rows]) => { const th = document.createElement('tr'); th.innerHTML = '<th colspan="2">' + n + '</th>'; tb.appendChild(th);
    rows.forEach(([f, s, tx]) => { const tr = document.createElement('tr'), c = document.createElement('td'), d = document.createElement('td'); c.className = 'c'; d.className = 't'; d.innerHTML = tx;
      if (typeof f === 'string') c.innerHTML = '<span class="ub">' + (f === 'UNO' ? 'UNO!' : f) + '</span>'; else c.appendChild(card(f, s)); tr.appendChild(c); tr.appendChild(d); tb.appendChild(tr); }); });
  $('rules').hidden = false; $('rules').querySelector('.rbs').scrollTop = 0;
}
$('bRules').onclick = openRules; $('rclose').onclick = () => $('rules').hidden = true;
document.addEventListener('click', e => { if (e.target.closest('.rb')) openRules(); if (e.target.closest('.exit')) leave(); });
function leave() { go('leave'); winShown = false; prev = null; $('ovl').classList.remove('on'); S = null; ui(); }
/* ---------- lobby: fixed-size seat grid, so buttons never change size ---------- */
async function act(btn, type, x) { btn.classList.add('busy'); try { await api(type, x); } catch (e) {} btn.classList.remove('busy'); }
function lobby() {
  show('lobby'); const o = S.opts;
  $('rid').textContent = S.id; $('pc').textContent = S.players.length + '/' + S.max; $('specN').hidden = !S.spec; $('specN').textContent = '👁 ' + S.spec;
  let h = '';
  for (let i = 0; i < S.max; i++) {
    const p = S.players[i];
    h += p ? '<div class="slot"><span class="av2">' + esc(p.av) + '</span><div class="sn"><b>' + esc(p.name) + '</b><small>' + [p.host ? t('host') : '', p.bot ? 'BOT' : '', i === S.me ? t('you') : '', p.muted ? '🔇' : ''].filter(Boolean).join(' · ') + '</small></div>' +
      (S.host && i !== S.me ? (p.bot ? '' : '<button class="sx" data-mu="' + i + '" title="' + t('mute') + '">🔇</button>') + '<button class="sx" data-ki="' + i + '" title="' + t(p.bot ? 'remove' : 'kick') + '">✕</button>' : '') + '</div>'
      : '<div class="slot empty"><span class="av2">＋</span><div class="sn"><small>' + t('waiting') + '</small></div></div>';
  }
  $('lp').innerHTML = h;
  $('addBot').hidden = !S.host; $('addBot').disabled = S.players.length >= S.max; $('start').hidden = !S.host;
  $('lnote').textContent = S.rand ? t('cd', { n: S.left }) : (S.host ? t('hostmsg') : t('waitmsg'));
  $('share').hidden = $('copy').hidden = S.vs; $('optSum').textContent = optSummary(o);
  syncOptions();
}
$('lp').addEventListener('click', e => { const m = e.target.dataset.mu, k = e.target.dataset.ki; if (m != null) go('mute', { i: +m }); if (k != null) go('kick', { i: +k }); });
$('optBtn').onclick = optionsM;
$('addBot').onclick = () => act($('addBot'), 'addBot'); $('start').onclick = () => act($('start'), 'start');
$('create').onclick = () => act($('create'), 'create'); $('bComp').onclick = () => act($('bComp'), 'create', { vs: true });
$('jid').addEventListener('keydown', e => { if (e.key === 'Enter') $('join').click(); }); $('nm').addEventListener('keydown', e => { if (e.key === 'Enter') $('create').click(); });
const link = () => location.origin + '/?room=' + S.id;
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(link()); toast('✔ ' + t('copied'), 'ok'); } catch (e) { toast('Room ID: ' + S.id); } };
$('share').onclick = async () => { try { if (navigator.share) await navigator.share({ title: 'UNO Flip', text: 'Join my game! Room ID ' + S.id, url: link() }); else { await navigator.clipboard.writeText(link()); toast('✔ ' + t('copied'), 'ok'); } } catch (e) {} };
/* ---------- chat / players side panel ---------- */
const QC = { en: ['Nice one!', 'Hurry up!', 'Oops!', 'GG', 'Well played', 'Your turn!'], hi: ['बढ़िया!', 'जल्दी करो!', 'अरे!', 'GG', 'शानदार', 'तुम्हारी बारी!'] };
function renderQC() { $('qc').innerHTML = ''; QC[ST.lang].forEach(m => { const b = document.createElement('button'); b.textContent = m; b.onclick = () => go('chat', { m }); $('qc').appendChild(b); }); }
function chatAdd(d) { chatLog.push(d); if (chatLog.length > 60) chatLog.shift(); if (!sideOpen || sideTab !== 'chat') { unread++; $('bd').textContent = unread; $('bd').hidden = false; } renderChat(); Snd.play('msg'); }
function renderChat() { const el = $('chatlog'); el.innerHTML = chatLog.map(c => '<p><b>' + esc(c.n) + '</b> ' + esc(c.m) + '</p>').join(''); el.scrollTop = 1e9; }
function renderPl() {
  if (!S) return; const el = $('plist');
  el.innerHTML = S.players.map((p, i) => '<div class="li"><span style="font-size:1.2rem">' + esc(p.av) + '</span><b>' + esc(p.name) + (p.host ? ' 👑' : '') + (p.muted ? ' 🔇' : '') + '</b><small>' + (S.game ? p.n : '') + '</small>' + (S.host && i !== S.me ? (p.bot ? '' : '<button class="btn" data-mu="' + i + '">' + t('mute') + '</button>') + '<button class="btn" data-ki="' + i + '">' + t(p.bot ? 'remove' : 'kick') + '</button>' : '') + '</div>').join('') + (S.spec ? '<p style="color:var(--mut)">👁 ' + S.spec + '</p>' : '');
}
$('plist').addEventListener('click', e => { const m = e.target.dataset.mu, k = e.target.dataset.ki; if (m != null) go('mute', { i: +m }); if (k != null) go('kick', { i: +k }); });
function openSide(tab) { sideOpen = true; sideTab = tab; $('side').classList.add('on'); $('tChat').classList.toggle('on', tab === 'chat'); $('tPl').classList.toggle('on', tab === 'pl'); $('chatlog').hidden = $('qc').hidden = $('chatin').hidden = tab !== 'chat'; $('plist').hidden = tab !== 'pl'; if (tab === 'chat') { unread = 0; $('bd').hidden = true; renderChat(); } else renderPl(); }
function closeSide() { sideOpen = false; $('side').classList.remove('on'); }
$('bChat').onclick = () => sideOpen ? closeSide() : openSide('chat');
$('tChat').onclick = () => openSide('chat'); $('tPl').onclick = () => openSide('pl'); $('tX').onclick = closeSide;
$('cm').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.value.trim()) { go('chat', { m: e.target.value }); e.target.value = ''; } });
/* ===================== game ===================== */
const DOT = { red: '#ff1a1a', yellow: '#ffd000', green: '#12b800', blue: '#1a1aff', pink: '#ff2d95', teal: '#00c2b3', orange: '#ff8a00', purple: '#8a2bff' };
const prevSig = { opps: '', hand: '', draw: '', disc: '' };
const rect = el => el.getBoundingClientRect();
function fly(el, from, o = {}) {
  if (ST.low || !el || !from || !el.animate) return; const r = rect(el), dx = from.left + from.width / 2 - (r.left + r.width / 2), dy = from.top + from.height / 2 - (r.top + r.height / 2);
  el.animate([{ translate: dx + 'px ' + dy + 'px', rotate: (o.rot || 0) + 'deg', scale: o.scale || .55, opacity: .3 }, { translate: '0 0', rotate: '0deg', scale: 1, opacity: 1 }], { duration: o.dur || 380, delay: o.delay || 0, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
}
function ghost(from, to, delay) {
  if (ST.low) return; const e = back(); e.style.cssText += ';position:fixed;z-index:40;pointer-events:none;left:' + from.left + 'px;top:' + from.top + 'px'; document.body.appendChild(e);
  const dx = to.left + to.width / 2 - from.left - from.width / 2, dy = to.top + to.height / 2 - from.top - from.height / 2;
  const a = e.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.4) rotate(25deg)', opacity: .2 }], { duration: 480, delay, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }); a.onfinish = () => e.remove();
}
function seatPos(j, n, spec) { const a = (spec ? 90 + 360 * j / n : (n === 1 ? 270 : 200 + 140 * j / (n - 1))) * Math.PI / 180, nw = innerWidth < 640, rx = nw ? 33 : 43; return [50 + rx * Math.cos(a), (spec ? 50 : nw ? 38 : 60) + (spec ? 42 : nw ? 24 : 34) * Math.sin(a)]; }
function burst(el, col) { if (ST.low || !el) return; const r = rect(el), b = document.createElement('div'); b.className = 'burst'; b.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height / 2) + 'px;--bc:' + col; document.body.appendChild(b); setTimeout(() => b.remove(), 700); }
function plus(el, tx) { if (ST.low || !el) return; const r = rect(el), d = document.createElement('div'); d.className = 'plus'; d.textContent = tx; d.style.left = (r.left + r.width / 2 - 20) + 'px'; d.style.top = (r.top + r.height / 3) + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1400); }
function fxMsg(m) { if (/everyone skipped/.test(m)) banner('SKIP ALL', '#7a4aa0'); else if (/skipped/.test(m)) banner('SKIP', '#a82636'); else if (/reversed/.test(m)) banner('REVERSE', '#2d6ccd'); else if (/challenge (won|failed)/.test(m)) banner('CHALLENGE', '#a82636'); }
function banner(tx, c) { if (ST.low) return; const b = document.createElement('div'); b.className = 'banner'; b.textContent = tx; b.style.setProperty('--bc', c); document.body.appendChild(b); setTimeout(() => b.remove(), 1300); }
function emoji(p, e) { Snd.play('emoji'); const el = (S && p === S.me) ? $('hand') : document.getElementById('op' + p); if (!el || !S.players[p]) return; const r = rect(el), d = document.createElement('div'); d.className = 'float'; d.innerHTML = e + '<small>' + esc(S.players[p].name) + '</small>'; d.style.left = (r.left + r.width / 2 - 24) + 'px'; d.style.top = (r.top + (p === S.me ? 0 : r.height)) + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1800); }
function confetti() {
  const cv = $('fx'), c = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight; const cols = Object.values(HEX);
  const ps = Array.from({ length: 110 }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * .5, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 3.5, r: 4 + Math.random() * 5, c: cols[Math.floor(Math.random() * 8)], a: Math.random() * 6 }));
  let n = 0; (function f() { c.clearRect(0, 0, cv.width, cv.height); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.a += .12; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore(); }); if (++n < 220) requestAnimationFrame(f); else c.clearRect(0, 0, cv.width, cv.height); })();
}
function oppHTML(i, p, os, cw, compact, cmp5) {
  const n = compact ? 0 : Math.min(p.n, 14), fw = cw * 1.5, cwd = cw * .46, sp = n > 1 ? Math.min(cw * .18, (fw - cwd) / (n - 1)) : 0; let f = '';
  for (let j = 0; j < n; j++) { const e = p.b ? card(p.b[j] || { c: 'w', v: 'W' }, os) : back(); e.style.left = ((fw - cwd) / 2 + (j - (n - 1) / 2) * sp) + 'px'; e.style.transform = 'rotate(' + ((j - (n - 1) / 2) * Math.min(6, 40 / Math.max(n, 1))) + 'deg)'; e.style.zIndex = j; f += e.outerHTML; }
  return '<div class="opp' + (compact ? ' cmp' : '') + (cmp5 ? ' cmp5' : '') + '" id="op' + i + '" data-i="' + i + '">' + (compact ? '' : '<div class="fan" style="width:' + fw + 'px">' + f + '</div>') + '<div class="nm">' + esc(p.av) + ' <span class="t">' + esc(p.name) + '</span> <small>(' + p.n + ')</small></div><div class="tb"></div></div>';
}
/* Board layout is a CSS grid: opponents (top / left / right) | table | your hand. Nothing is absolutely positioned, so nothing can overlap. */
function game() {
  show('game'); if (optOpen) closeM2(); const g = S.game; if (!g) return;
  const N = S.players.length, spec = S.me < 0, side = g.side, os = side === 'l' ? 'd' : 'l', hd = $('hand');
  document.documentElement.dataset.side = side;
  const fresh = !prev || prev.rid !== g.rid, mine = !spec && g.cur === S.me && !g.over && !g.chal, cw = rect($('draw')).width || 80;
  const list = []; if (spec) for (let i = 0; i < N; i++) list.push(i); else for (let k = 1; k < N; k++) list.push((S.me + k) % N);
  const wide = innerWidth >= 900, compact = (innerWidth < 640 && list.length >= 3) || (innerWidth < 900 && list.length >= 5), cmp5 = compact && list.length >= 5;
  const osig = [wide, compact, cmp5, Math.round(cw), side].join() + list.map(i => { const p = S.players[i]; return p.name + '|' + p.av + '|' + p.n + '|' + (p.b || []).map(x => x.c + x.v).join(''); }).join('/');
  if (osig !== prevSig.opps) {
    prevSig.opps = osig; const n = list.length;
    const grp = !wide || n === 1 ? { top: list, left: [], right: [] } : n === 2 ? { top: [], left: [list[0]], right: [list[1]] } : { left: [list[0]], right: [list[n - 1]], top: list.slice(1, n - 1) };
    const mk = ids => ids.map(i => oppHTML(i, S.players[i], os, cw, compact, cmp5)).join('');
    $('sTop').innerHTML = mk(grp.top); $('sLeft').innerHTML = mk(grp.left); $('sRight').innerHTML = mk(grp.right);
  }
  const nxt = (g.cur + g.dir + N) % N;
  document.querySelectorAll('.opp').forEach(e => { const i = +e.dataset.i; e.classList.toggle('act', i === g.cur && !g.over); e.classList.toggle('nxt', i === nxt && i !== g.cur && !g.over); e.dataset.nxt = t('nexttag'); });
  /* table */
  const dc = g.color ? DOT[g.color] : null; $('dot').style.background = dc || 'conic-gradient(#ff1a1a,#12b800,#1a1aff,#ffd000,#ff1a1a)'; $('dot').style.boxShadow = dc ? '0 0 36px 4px ' + dc + '99' : '0 0 30px rgba(255,255,255,.25)'; $('disc').style.setProperty('--dc', dc || '#555');
  $('arrows').classList.toggle('rev', g.dir !== 1);
  const dsig = (g.pile ? g.pile.c + g.pile.v : '') + side + ST.back + g.deck + ST.size;
  if (dsig !== prevSig.draw) { prevSig.draw = dsig; const dr = $('draw'); dr.innerHTML = '';
    for (let k = 3; k >= 1; k--) { const gh = back(); gh.style.cssText += ';position:absolute;left:0;top:0;transform:translate(' + k * 2.5 + 'px,' + k * 2.5 + 'px)'; dr.appendChild(gh); }
    if (g.pile) { const pc = card(g.pile, os); pc.style.cssText += ';position:absolute;left:0;top:0'; dr.appendChild(pc); }
    const cn = document.createElement('div'); cn.className = 'cnt'; cn.textContent = g.deck; dr.appendChild(cn); }
  const tsig = g.top.c + g.top.v + '|' + (g.under || []).map(f => f.c + f.v).join() + side + ST.size; let topEl;
  if (tsig !== prevSig.disc) { prevSig.disc = tsig;
    const stk = (g.under || []).map((f, i) => { const u = card(f, side); u.style.cssText += ';position:absolute;left:0;top:0;rotate:' + ((((i + 1) * 37 + f.v.length * 11) % 26) - 13) + 'deg'; return u; });
    topEl = card(g.top, side); const hh = (g.top.c + g.top.v).split('').reduce((a, c) => a + c.charCodeAt(0), 0); topEl.style.cssText += ';position:absolute;left:0;top:0;rotate:' + ((hh % 11) - 5) + 'deg'; $('disc').replaceChildren(...stk, topEl);
  } else topEl = $('disc').lastChild;
  /* status row */
  $('msg').textContent = g.msg;
  const tt = $('turn'), wasMine = tt.classList.contains('me'); tt.className = mine ? 'me' : '';
  if (mine && !wasMine) { tt.classList.add('slide'); setTimeout(() => tt.classList.remove('slide'), 500); }
  $('turnTx').textContent = spec ? t('spectating') : g.over ? '' : mine ? t('yourturn') : t('turnof', { n: S.players[g.cur].name }) + (!spec && nxt === S.me && nxt !== g.cur ? ' · ' + t('younext') : '');
  $('cnt').textContent = spec ? '' : t('yourcards') + ': ' + g.hand.length; $('handwrap').style.visibility = spec ? 'hidden' : ''; $('emo').hidden = spec;
  /* hand */
  const n = g.hand.length, sig = g.hand.map(c => c.c + c.v).join() + side + ST.size + innerWidth;
  if (sig !== prevSig.hand) { prevSig.hand = sig; hd.replaceChildren();
    const W = Math.min(hd.clientWidth || innerWidth, 1000), step = n > 1 ? Math.min(cw * .78, (W - cw - 30) / (n - 1)) : 0, mid = (n - 1) / 2;
    g.hand.forEach((c, i) => { const e = card(c, side); e.style.setProperty('--x', (W / 2 - cw / 2 + (i - mid) * step) + 'px'); e.style.setProperty('--y', (Math.abs(i - mid) ** 1.6 * 2) + 'px'); e.style.setProperty('--r', ((i - mid) * Math.min(4, 36 / Math.max(n, 1))) + 'deg'); e.style.zIndex = i; e.onclick = () => playCard(i); hd.appendChild(e); });
  }
  [...hd.children].forEach((e, i) => { const c = g.hand[i]; if (c) e.classList.toggle('ok', mine && c.ok); });
  hd.className = (mine ? 'mine ' : '') + (ST.hint ? 'hint' : ''); $('handwrap').classList.toggle('mine', mine);
  if (!mine) $('cpick').hidden = true; $('draw').classList.toggle('nudge', mine && !g.drew && !g.hand.some(c => c.ok) && !ST.low);
  $('pass').hidden = !(mine && g.drew); $('uno').hidden = !g.pend;
  /* effects from what changed since the last update */
  if (fresh) {
    [...hd.children].forEach((e, i) => fly(e, rect($('draw')), { delay: i * 60, dur: 460, rot: -40 })); Snd.play('draw');
    RD = { wild: false, max: g.hand.length }; if (g.scores.every(x => x === 0)) M = { flips: 0 };
    S.players.forEach(p => { if (!p.bot && p.name && !/^Player$/.test(p.name)) STAT.recent[p.name] = Date.now(); }); delete STAT.recent[$('nm').value.trim()]; saveStat();
  } else if (prev.counts.length === N) {
    const dec = S.players.findIndex((p, i) => p.n < prev.counts[i]);
    if (dec >= 0) { Snd.play(g.top.c === 'w' ? 'wild' : 'play'); if (ST.vib && navigator.vibrate) navigator.vibrate(12); const src = dec === S.me ? rect($('hand')) : (document.getElementById('op' + dec) ? rect(document.getElementById('op' + dec)) : null); fly(topEl, src, { dur: 340, rot: dec === S.me ? -12 : 25, scale: .5 }); }
    S.players.forEach((p, i) => { const d = p.n - prev.counts[i]; if (d <= 0) return; Snd.play('draw');
      if (i === S.me) [...hd.children].slice(-d).forEach((e, k) => fly(e, rect($('draw')), { delay: k * 80, dur: 420, rot: -30 }));
      else { const el = document.getElementById('op' + i); if (el) { el.classList.add('bump'); setTimeout(() => el.classList.remove('bump'), 400); for (let k = 0; k < Math.min(d, 3); k++) ghost(rect($('draw')), rect(el), k * 100); } } });
    if (side !== prev.side) { Snd.play('flip'); $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on'); banner('FLIP!', '#9b3a82');
      if (!ST.low && hd.children.length) [...hd.children].forEach((e, i) => e.animate([{ rotate: 'y 90deg', opacity: 0 }, { rotate: 'y 0deg', opacity: 1 }], { duration: 520, delay: i * 25, easing: 'ease-out', fill: 'backwards' })); }
    S.players.forEach((p, i) => { if (p.n === 1 && prev.counts[i] > 1) { Snd.play('uno'); banner('UNO!', '#a82636'); } });
    if (mine && prev.cur !== S.me) Snd.play('turn'); if (g.chal && !prev.chal) Snd.play('alarm');
    if (prev.color !== g.color) { $('dot').classList.remove('rip'); void $('dot').offsetWidth; $('dot').classList.add('rip'); }
    if (g.msg !== prev.msg) fxMsg(g.msg);
    if (topEl && prev.top !== g.top.c + g.top.v + side && !ST.low) setTimeout(() => burst(topEl, HEX[g.top.c]), 260);
    S.players.forEach((p, i) => { const d = p.n - prev.counts[i]; if (d >= 2) plus(i === S.me ? $('hand') : document.getElementById('op' + i), '+' + d); });
  }
  if (!spec) RD.max = Math.max(RD.max, g.hand.length);
  tmr = { tl: g.tl, tt: g.tt, ta: g.ta, at: Date.now() };
  prev = { rid: g.rid, side, counts: S.players.map(p => p.n), cur: g.cur, chal: !!g.chal, over: g.over, hand: n, dir: g.dir, color: g.color, msg: g.msg, top: g.top.c + g.top.v + side };
  if (g.over) win(g); else if (winShown) { winShown = false; $('ovl').classList.remove('on'); }
  if (g.chal && !g.chal.wait && !chalShown && !$('ovl').classList.contains('on')) chal(g.chal);
  if (!g.chal) chalShown = false;
}
setInterval(() => {
  if (!S || !S.game || $('game').hidden) return; const m = tmr, rem = m.tl ? Math.max(0, m.tl - (Date.now() - m.at)) : 0, pct = m.tt ? rem / m.tt * 100 : 0, me = m.ta === S.me && m.tl > 0;
  $('ring').style.display = me ? '' : 'none'; if (me) { $('ring').style.setProperty('--p', pct); $('rs').textContent = Math.ceil(rem / 1000); $('ring').classList.toggle('low', rem < 5000); }
  document.querySelectorAll('.opp .tb').forEach(e => { e.style.transform = 'scaleX(' + (+e.parentNode.dataset.i === m.ta && m.tl > 0 ? pct / 100 : 0) + ')'; });
}, 250);
/* ---------- playing cards ---------- */
function playCard(i) {
  const g = S.game, c = g.hand[i]; $('cpick').hidden = true; if (!c || S.me < 0 || g.over || g.chal || g.cur !== S.me) return;
  if (!c.ok) { Snd.play('err'); const h = $('hand'); h.classList.remove('shake'); void h.offsetWidth; h.classList.add('shake'); toast('✖', 'err'); return; }
  if (c.c === 'w') pickColor(col => { count(c); go('play', { i, color: col }); }); else { count(c); go('play', { i }); }
}
function count(c) { const d = dly(); STAT.cards++; d.cards++; if (c.v === 'F') { STAT.flips++; d.flips++; M.flips++; if (M.flips >= 10) unlock('flip10'); } if (c.c === 'w') { STAT.wilds++; RD.wild = true; } saveStat(); }
function pickColor(cb) {
  const el = $('cpick'); el.innerHTML = '';
  COL[S.game.side].forEach((c, i) => { const b = document.createElement('button'); b.style.background = HEX[c]; b.style.animation = 'pop2 .3s ' + (i * .06) + 's backwards'; b.setAttribute('aria-label', c); b.onclick = () => { el.hidden = true; cb(c); }; el.appendChild(b); });
  el.hidden = false; Snd.play('wild');
}
function chal(c) {
  chalShown = true;
  $('box').innerHTML = '<h2>' + esc(S.players[c.p].name) + ': ' + (c.s === 'l' ? 'Wild +2' : 'Wild Draw Color') + '</h2><p><span style="display:inline-block;width:22px;height:22px;border-radius:50%;vertical-align:middle;border:2px solid #fff;background:' + HEX[c.col] + '"></span></p><div class="row"><button class="btn red" id="ch">⚔ Challenge</button><button class="btn pri" id="ac">Accept</button></div>';
  $('ovl').classList.add('on');
  $('ch').onclick = () => { $('ovl').classList.remove('on'); go('challenge', { yes: true }); }; $('ac').onclick = () => { $('ovl').classList.remove('on'); go('challenge', { yes: false }); };
}
function recordRound(g, me) {
  if (S.me < 0) return; const d = dly(); STAT.rounds++;
  if (me) { STAT.rw++; d.wins++; if (!RD.wild) { d.nowild = true; unlock('wildfree'); } if (RD.max >= 10) unlock('comeback'); }
  if (g.done) { STAT.games++; if (me) { STAT.wins++; STAT.streak++; STAT.best = Math.max(STAT.best, STAT.streak); } else STAT.streak = 0; }
  saveStat(); checkAch();
}
function win(g) {
  if (winShown) return; winShown = true; const w = g.winner, spec = S.me < 0, me = !spec && w === S.me;
  recordRound(g, me); setTimeout(() => { Snd.play(me ? 'win' : 'lose'); if (me && !ST.low) confetti(); }, 300);
  const order = S.players.map((p, i) => i).sort((a, b) => g.scores[b] - g.scores[a]);
  const rows = order.map((i, k) => '<div class="rank' + (i === S.me ? ' me' : '') + '"><span>' + (k + 1) + '</span><span style="font-size:1.3rem">' + esc(S.players[i].av) + '</span><b>' + esc(S.players[i].name) + (i === w ? ' 🏆' : '') + '</b><span>' + g.scores[i] + '</span></div>').join('');
  $('box').innerHTML = '<h2>🏆 ' + (me ? t('youwin') : esc(S.players[w].name) + ' ' + t('wins2')) + '</h2><p>+' + g.pts + ' ' + t('pts') + '</p>' + rows +
    (g.done ? '<p style="margin-top:8px"><b style="color:var(--gold)">' + (me ? '🎉 ' + t('youwinm') : esc(S.players[w].name) + ' ' + t('matchw')) + '</b></p>' : '') +
    (S.host ? '<button class="btn pri" id="again">' + t(g.done ? 'newmatch' : 'next') + '</button><button class="btn" id="tolob">' + t('tolobby') + '</button>' : '<p style="color:var(--mut)">' + t('waithost') + '</p>') + '<button class="btn red exit">' + t('exit') + '</button>';
  $('ovl').classList.add('on');
  if (S.host) { $('again').onclick = () => { winShown = false; $('ovl').classList.remove('on'); go('next'); }; $('tolob').onclick = () => { winShown = false; $('ovl').classList.remove('on'); go('lobby'); }; }
}
/* ---------- controls & start-up ---------- */
$('draw').onclick = () => { if (S && S.game && S.me >= 0 && S.game.cur === S.me) go('draw'); else if (S && S.game) Snd.play('err'); };
$('pass').onclick = () => go('pass'); $('uno').onclick = () => { Snd.play('uno'); go('uno'); };
['👍', '😂', '😮', '😡', '🔥', '❤️', '😎', '🤔'].forEach(e => { const b = document.createElement('button'); b.textContent = e; b.onclick = () => { $('emoRow').hidden = true; go('emoji', { e }); }; $('emoRow').appendChild(b); });
$('emoBtn').onclick = ev => { ev.stopPropagation(); $('emoRow').hidden = !$('emoRow').hidden; }; document.addEventListener('click', e => { if (!e.target.closest('#emo')) $('emoRow').hidden = true; });
(function drawArrows() { // big, dark, subtle ring arrows behind the table (same as the reference); mirrored when play reverses
  const g = $('arrows'), cx = 310, cy = 220, rx = 300, ry = 210, ns = 'http://www.w3.org/2000/svg', pt = a => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)], deg = Math.PI / 180;
  [[200 * deg, 345 * deg], [20 * deg, 165 * deg]].forEach(([a0, a1]) => {
    let d = ''; for (let k = 0; k <= 28; k++) { const [x, y] = pt(a0 + (a1 - a0) * k / 28); d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'rgba(0,0,0,.34)'); p.setAttribute('stroke-width', '26'); p.setAttribute('stroke-linecap', 'butt'); g.appendChild(p);
    const [x, y] = pt(a1), dx = -rx * Math.sin(a1), dy = ry * Math.cos(a1), l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, px = -uy, py = ux;
    const h = document.createElementNS(ns, 'polygon'); h.setAttribute('points', [[x + ux * 66, y + uy * 66], [x + px * 46, y + py * 46], [x - px * 46, y - py * 46]].map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')); h.setAttribute('fill', 'rgba(0,0,0,.34)'); h.setAttribute('stroke', 'rgba(0,0,0,.34)'); h.setAttribute('stroke-width', '4'); h.setAttribute('stroke-linejoin', 'round'); g.appendChild(h); });
})();
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (S && S.game && !$('game').hidden) { prevSig.hand = prevSig.opps = prevSig.draw = prevSig.disc = ''; game(); } }, 150); });
const q0 = new URLSearchParams(location.search).get('room'); if (q0) $('jid').value = q0.replace(/\D/g, '').slice(0, 5);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
applySettings(); renderQC(); show('home'); $('netb').textContent = t('connecting'); $('netb').hidden = false; connect();
