// Offline-verified deals. The original seeded deal function remains unchanged
// so old saves and replay retain the exact same card layout.
export function pickSeed(deals, previous){
  const keys=Object.keys(deals);if(!keys.length)throw Error('No verified deals');
  let i=crypto.getRandomValues(new Uint32Array(1))[0]%keys.length;
  if(keys.length>1&&Number(keys[i])===previous)i=(i+1)%keys.length;
  return Number(keys[i]);
}
export function boardKey(s,canonical=false){
  let cols=s.cols.map((p,i)=>(s.hidden?s.hidden[i]+':':'')+p.join(','));if(canonical)cols.sort();
  const extra=s.cells?(canonical?s.cells.filter(c=>c!==null).sort((a,b)=>a-b):s.cells).join(','):s.stock.join(',')+'|'+s.waste.join(',');
  return s.found.map(p=>p.length).join(',')+'|'+cols.join(';')+'|'+extra;
}
export function decodePath(path){const out=[];for(let i=0;i<path.length;i+=3){const n=parseInt(path.slice(i,i+3),36),x=n>>4,y=n&15;const a=x<256?{type:'col',i:x>>5,j:x&31}:x<260?{type:'cell',i:x-256}:x===260?{type:'waste',i:0}:{type:'stock',i:0};const b=x===261?null:y<8?{type:'col',i:y}:y<12?{type:'cell',i:y-8}:{type:'found',i:y-12};out.push({a,b});}return out;}
// The known solution is indexed only for the current seed. No solver runs on the phone.
export function createGuide(E,deals){let seed=null,route=new Map();return function(s,history=[]){
  if(E.won(s))return null;
  if(seed!==s.seed){seed=s.seed;route=new Map();const path=deals[seed];if(path){const t=E.deal(seed);for(const m of decodePath(path)){const k=boardKey(t);if(!(m.b?E.move(t,m.a,m.b):E.draw(t))){route.clear();break;}route.set(k,m);}if(!E.won(t))route.clear();}}
  const known=route.get(boardKey(s));if(known)return known;
  // Off the verified route: prefer progress, avoid previously visited states and
  // permutations of equivalent columns/free cells. Never call an unproven position "unsolvable".
  const seen=new Set(history.map(t=>boardKey(t,true)));seen.add(boardKey(s,true));
  const candidates=[];const fc=!!s.cells;
  function offer(a,b){const t=E.copy(s);if(!(b?E.move(t,a,b):E.draw(t)))return;const k=boardKey(t,true);if(seen.has(k))return;
    const found=t.found.reduce((n,p)=>n+p.length,0)-s.found.reduce((n,p)=>n+p.length,0);
    const revealed=s.hidden?s.hidden.reduce((n,v,i)=>n+v-t.hidden[i],0):0;
    let score=found*90+revealed*120;
    if(b?.type==='found'&&!E.safe(s,E.run(s,a)[0]))score-=40;
    if(a.type==='waste')score+=65;
    if(a.type==='cell')score+=35;
    if(a.type==='col'&&b){if(!t.cols[a.i].length)score+=fc?55:45;const c=t.cols[a.i].at(-1);if(c!==undefined&&E.rank(c)===t.found[E.suit(c)].length+1)score+=55;}
    if(b?.type==='col')score+=fc?18:10;
    if(b?.type==='cell')score-=12;
    if(a.type==='stock')score+=35;
    if(a.type==='found')score-=25;
    if(route.has(boardKey(t)))score+=1000;
    candidates.push({a,b,score});
  }
  for(const a of E.sources(s))for(const b of E.destinations(s)){if(!E.legal(s,a,b))continue;const m=E.resolveMove(s,a,b);if(!m||m.a.j!==a.j)continue;offer(a,b);}
  if(!fc){if(s.stock.length||s.waste.length)offer({type:'stock',i:0},null);for(let i=0;i<4;i++)if(s.found[i].length)for(let j=0;j<s.cols.length;j++){const a={type:'found',i},b={type:'col',i:j};if(E.legal(s,a,b))offer(a,b);}}
  return candidates.sort((a,b)=>b.score-a.score)[0]||null;
};}
