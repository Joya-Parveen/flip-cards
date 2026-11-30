// Smoke test: 2 human clients play a full online game (Node 18+).
const base='http://localhost:'+(process.env.PORT||3000);
function client(pid,name){
  const c={pid,name,S:null,log:[]};
  c.api=async(type,x={})=>{const r=await fetch(base+'/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pid,type,name,...x})});const j=await r.json();if(j.error)throw new Error(pid+' '+type+': '+j.error);return j};
  (async()=>{const r=await fetch(base+'/events?pid='+pid);const rd=r.body.getReader();const dec=new TextDecoder();let buf='';
    for(;;){const {value,done}=await rd.read();if(done)break;buf+=dec.decode(value);let k;while((k=buf.indexOf('\n\n'))>=0){const ev=buf.slice(0,k);buf=buf.slice(k+2);if(ev.startsWith('data: ')){const d=JSON.parse(ev.slice(6));if(d.t==='state'){c.S=d.v;react(c)}}}}})();
  return c;
}
let busy={};
async function react(c){
  const S=c.S;if(!S||!S.game)return;const g=S.game;
  if(busy[c.pid]===JSON.stringify(g))return;busy[c.pid]=JSON.stringify(g);
  try{
    if(g.chal&&!g.chal.wait)return c.api('challenge',{yes:Math.random()<.5});
    if(g.over)return;
    if(g.cur!==S.me||g.chal)return;
    if(g.pend)await c.api('uno');
    const idx=g.hand.map((x,i)=>x.ok?i:-1).filter(i=>i>=0);
    if(idx.length){const i=idx[0];const col=g.hand[i].c==='w'?(g.side==='l'?'red':'pink'):undefined;await c.api('play',{i,color:col})}
    else if(!g.drew)await c.api('draw'); else await c.api('pass');
  }catch(e){console.log('ERR',e.message)}
}
(async()=>{
  const a=client('testpidaaaa1','Alice'),b=client('testpidbbbb2','Bob');
  await new Promise(r=>setTimeout(r,300));
  await a.api('create');await new Promise(r=>setTimeout(r,200));const id=a.S.id;console.log('room',id);
  await b.api('join',{room:id});await a.api('addBot');
  await new Promise(r=>setTimeout(r,200));
  console.log('lobby players',a.S.players.map(p=>p.name).join(','));
  await a.api('start');
  const t0=Date.now();
  while(Date.now()-t0<90000){
    await new Promise(r=>setTimeout(r,500));
    const g=a.S&&a.S.game;if(g&&g.over){console.log('GAME OVER winner',a.S.players[g.winner].name,'pts',g.pts,'scores',g.scores.join(','));
      console.log('Bob sees hand',b.S.game.hand.length,'Alice hand',a.S.game.hand.length);process.exit(0)}
    if(g&&Math.floor((Date.now()-t0)/500)%20===0)console.log('turn',g.cur,'msg:',g.msg);
  }
  console.log('TIMEOUT',a.S.game&&a.S.game.msg);process.exit(1);
})();
