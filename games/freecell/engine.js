// FreeCell rules, independent of the UI. Cards: suit * 13 + rank - 1.
import {rank,suit,red,copy,connectedStart} from '../../core/card-rules.js?v=0.6.0';
export {rank,suit,red,copy};
export const won=s=>s.found.every(p=>p.length===13);
export function deal(seed){
  let n=seed>>>0; const deck=Array.from({length:52},(_,i)=>i);
  function random(){n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}
  for(let i=51;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
  const cols=Array.from({length:8},()=>[]);deck.forEach((c,i)=>cols[i%8].push(c));
  return {seed:seed>>>0,cols,cells:[null,null,null,null],found:[[],[],[],[]],moves:0};
}
export function valid(s){
  if(!s||!Number.isInteger(s.seed)||s.seed<0||s.seed>4294967295||!Number.isInteger(s.moves)||s.moves<0||!Array.isArray(s.cols)||s.cols.length!==8||!s.cols.every(Array.isArray)||!Array.isArray(s.cells)||s.cells.length!==4||!Array.isArray(s.found)||s.found.length!==4||!s.found.every(Array.isArray))return false;
  const all=[...s.cols.flat(),...s.cells.filter(c=>c!==null),...s.found.flat()];return all.length===52&&new Set(all).size===52&&all.every(c=>Number.isInteger(c)&&c>=0&&c<52)&&s.found.every(p=>p.every((c,j)=>suit(c)===suit(p[0])&&rank(c)===j+1))&&new Set(s.found.filter(p=>p.length).map(p=>suit(p[0]))).size===s.found.filter(p=>p.length).length;
}
// Older versions allowed arbitrary foundation positions. Normalize without losing cards.
export function normalize(s){if(!valid(s))return s;const out=copy(s);out.found=[[],[],[],[]];for(const pile of s.found)if(pile.length)out.found[suit(pile[0])]=[...pile];return out;}
export function run(s,a){
  if(!a||!Number.isInteger(a.i))return null;
  if(a.type==='cell'){const c=s.cells[a.i];return c==null?null:[c];}
  if(a.type!=='col'||!s.cols[a.i]||!Number.isInteger(a.j)||a.j<0||a.j>=s.cols[a.i].length)return null;
  const p=s.cols[a.i].slice(a.j);return p.every((c,i)=>!i||(rank(p[i-1])===rank(c)+1&&red(p[i-1])!==red(c)))?p:null;
}
export function capacity(s,b){const emptyCells=s.cells.filter(c=>c===null).length;const emptyCols=s.cols.filter(p=>!p.length).length-(b.type==='col'&&s.cols[b.i]?.length===0?1:0);return (emptyCells+1)*2**Math.max(0,emptyCols);}
export function legal(s,a,b){
  if(!a||!b||!Number.isInteger(b.i)||a.type===b.type&&a.i===b.i)return false;
  const p=run(s,a);if(!p)return false;const c=p[0];
  if(b.type==='cell')return b.i>=0&&b.i<4&&p.length===1&&s.cells[b.i]===null;
  if(b.type==='found'){const f=s.found[b.i];return !!f&&p.length===1&&rank(c)===f.length+1&&b.i===suit(c);}
  if(b.type!=='col'||!s.cols[b.i]||p.length>capacity(s,b))return false;
  const d=s.cols[b.i].at(-1);return d===undefined||rank(d)===rank(c)+1&&red(d)!==red(c);
}
export function move(s,a,b){if(!legal(s,a,b))return false;const p=run(s,a);if(a.type==='col')s.cols[a.i].splice(a.j);else s.cells[a.i]=null;if(b.type==='cell')s.cells[b.i]=p[0];else if(b.type==='found')s.found[b.i].push(p[0]);else s.cols[b.i].push(...p);s.moves++;return true;}
export function progress(s,i){return s.found.find(p=>p.length&&suit(p[0])===i)?.length||0;}
export function safe(s,c){const r=rank(c);return r<=2||[0,1,2,3].every(i=>i%2===red(c)||progress(s,i)>=r-1);}
export function sources(s){return [...s.cols.flatMap((p,i)=>p.map((_,j)=>({type:'col',i,j})).filter(a=>run(s,a))),...s.cells.flatMap((c,i)=>c===null?[]:[{type:'cell',i}])];}
export function destinations(s){return [...s.found.map((_,i)=>({type:'found',i})),...s.cols.map((_,i)=>({type:'col',i})),...s.cells.map((_,i)=>({type:'cell',i}))];}
export function foundationMoves(s){return sources(s).flatMap(a=>s.found.map((_,i)=>({a,b:{type:'found',i}})).filter(({a,b})=>legal(s,a,b)));}
export function autoStep(s){const m=foundationMoves(s).find(({a})=>safe(s,run(s,a)[0]));return m?move(s,m.a,m.b):false;}
export function hint(s){let candidates=[];for(const a of sources(s)){const p=run(s,a),c=p[0];for(const b of destinations(s)){if(!legal(s,a,b))continue;let score=b.type==='found'?(safe(s,c)?100:45):b.type==='col'?(s.cols[b.i].length?60:30):10;if(a.type==='cell')score+=15;if(a.type==='col'&&a.j===0)score+=12;if(b.type==='col'&&!s.cols[b.i].length&&a.type==='col'&&a.j===0)score-=45;score+=Math.min(10,p.length);candidates.push({a,b,score});}}return candidates.sort((x,y)=>y.score-x.score)[0]||null;}

// Resolve the largest legal exposed suffix of the chosen run. Core rules stay strict.
export function resolveMove(s,a,b){
  a=selectableSource(s,a);
  const p=run(s,a);if(!p||!b||a.type===b.type&&a.i===b.i)return null;
  if(legal(s,a,b))return {a,b,count:p.length};
  if(a.type!=='col')return null;
  for(let j=a.j+1;j<s.cols[a.i].length;j++){
    const from={type:'col',i:a.i,j};if(legal(s,from,b))return {a:from,b,count:s.cols[a.i].length-j};
  }return null;
}
// Double tap: exposed single card to its foundation first, then first empty free cell.
export function quickMove(s,a){const p=run(s,a);if(!p||p.length!==1)return null;const f={type:'found',i:suit(p[0])};if(legal(s,a,f))return {a,b:f,count:1};if(a.type==='col')for(let i=0;i<s.cells.length;i++){const b={type:'cell',i};if(legal(s,a,b))return {a,b,count:1};}return null;}

// Any tapped card in a nonempty column selects its entire movable connected tail.
// A tap above that tail also selects it as a forgiving fallback.
export function selectableSource(s,a){
  if(a?.type!=='col')return run(s,a)?a:null;
  const p=s.cols[a.i];
  if(!p||!Number.isInteger(a.j)||a.j<0||a.j>=p.length)return null;
  return {type:'col',i:a.i,j:connectedStart(p)};
}
