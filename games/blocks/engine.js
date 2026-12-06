// Block Fall: original mixed-polyomino falling puzzle, 12 × 18, 30 lines to clear.
export const W=12,H=18,GOAL=30;
export const LOCK_MS=500,LOCK_RESET_MAX=15;
export const freshLock=()=>({remaining:LOCK_MS,resets:0});
export const validLock=t=>!!t&&Number.isFinite(t.remaining)&&t.remaining>=0&&t.remaining<=LOCK_MS&&Number.isInteger(t.resets)&&t.resets>=0&&t.resets<=LOCK_RESET_MAX;
export const grounded=s=>s.status==='playing'&&!fits(s,{...s.active,y:s.active.y+1});
// Only time spent touching the floor/stack counts. A kick into the air does not grant a free reset.
export function advanceLock(t,s,ms){return grounded(s)?{...t,remaining:Math.max(0,t.remaining-Math.max(0,ms))}:t;}
export function afterStepLock(t,before,r,action){if(r.locked)return freshLock();if((action==='left'||action==='right'||action==='rotate')&&grounded(before)&&t.resets<LOCK_RESET_MAX)return {remaining:LOCK_MS,resets:t.resets+1};return t;}

export const SHAPES=[[[0,0],[1,0]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[1,0],[2,0],[0,1],[2,1]],[[0,0],[0,1],[1,1],[1,2],[2,2]]];
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const clone=s=>JSON.parse(JSON.stringify(s));
function random(s){let x=s.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0||1;return s.rng/4294967296;}
function bag(s){const a=SHAPES.map((_,i)=>i);for(let i=a.length-1;i>0;i--){let j=Math.floor(random(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function take(s){if(!s.bag.length)s.bag=bag(s);return s.bag.pop();}
export function cells(kind,rot=0){let p=SHAPES[kind].map(([x,y])=>[x,y]);for(let i=0;i<rot;i++){p=p.map(([x,y])=>[-y,x]);const a=Math.min(...p.map(c=>c[0])),b=Math.min(...p.map(c=>c[1]));p=p.map(([x,y])=>[x-a,y-b]);}return p;}
export function fits(s,p){return cells(p.kind,p.rot).every(([x,y])=>{x+=p.x;y+=p.y;return x>=0&&x<W&&y>=0&&y<H&&!s.board[y][x];});}
function spawn(s){const kind=s.next.shift();s.next.push(take(s));const width=Math.max(...cells(kind).map(p=>p[0]))+1;s.active={kind,rot:0,x:Math.floor((W-width)/2),y:0};if(!fits(s,s.active))s.status='lost';}
export const DEFAULT_RULES=Object.freeze({mode:'easy',initial:1000,variable:false});
export const HARD_RULES=Object.freeze({mode:'hard',initial:1000,variable:true});
export const LEGACY_RULES=Object.freeze({mode:'legacy',initial:850,variable:true});
export function validRules(r){return !!r&&typeof r==='object'&&typeof r.variable==='boolean'&&(
 r.mode==='easy'&&r.initial===1000&&!r.variable||r.mode==='hard'&&r.initial===1000&&r.variable||
 r.mode==='challenge'&&Number.isInteger(r.initial)&&r.initial>=200&&r.initial<=2000&&r.initial%100===0||
 r.mode==='legacy'&&r.initial===850&&r.variable);}
export const rulesOf=s=>s.rules??LEGACY_RULES;
export function multiplier(r){if(r.mode==='legacy')return 1;return Math.round((Math.sqrt(1000/r.initial)+(r.variable&&r.initial>200?.5:0))*100)/100;}
export const linePoints=n=>[0,180,440,700,1200,1800][n]??(1800+(n-5)*600);
export function create(seed,rules=DEFAULT_RULES){if(!validRules(rules))throw Error('invalid mode');const s={rules:{...rules},seed:seed>>>0||1,rng:seed>>>0||1,board:Array.from({length:H},()=>Array(W).fill(0)),bag:[],next:[],active:null,moves:0,lines:0,score:0,placed:0,status:'playing'};s.next=[take(s),take(s)];spawn(s);return s;}
export const level=s=>{const r=rulesOf(s);return r.mode==='legacy'?1+Math.floor(s.lines/5):1+(r.variable?Math.min(Math.floor(s.score/1000),Math.floor((r.initial-200)/100)):0);};
export const delay=s=>{const r=rulesOf(s);return r.mode==='legacy'?Math.max(180,850-(level(s)-1)*100):Math.max(200,r.initial-(level(s)-1)*100);};
export function ghost(s){let p={...s.active};if(s.status!=='playing')return p;while(fits(s,{...p,y:p.y+1}))p.y++;return p;}
function lock(s){for(const [x,y] of cells(s.active.kind,s.active.rot))s.board[y+s.active.y][x+s.active.x]=s.active.kind+1;s.placed++;const remaining=s.board.filter(row=>!row.every(Boolean)),n=H-remaining.length;s.board=[...Array.from({length:n},()=>Array(W).fill(0)),...remaining];s.lines+=n;const r=rulesOf(s);s.score+=r.mode==='legacy'?n*180+Math.max(0,n-1)*80:Math.round(linePoints(n)*multiplier(r));if(s.lines>=GOAL){s.status='clear';s.score+=Math.round(1000*multiplier(r));s.active=null;}else spawn(s);return n;}
export function step(state,action){if(state.status!=='playing')return null;const s=clone(state),p=s.active;let lines=0,locked=false;if(action==='left'||action==='right'){const q={...p,x:p.x+(action==='left'?-1:1)};if(!fits(s,q))return null;s.active=q;}else if(action==='rotate'){const rot=(p.rot+1)%4;let q=null;for(const [dx,dy] of [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1],[-1,-1],[1,-1],[-2,-1],[2,-1],[0,-2],[-1,-2],[1,-2],[-2,-2],[2,-2]]){const test={...p,rot,x:p.x+dx,y:p.y+dy};if(fits(s,test)){q=test;break;}}if(!q)return null;s.active=q;}else if(action==='drop'){s.active=ghost(s);lines=lock(s);locked=true;}else if(action==='down'||action==='gravity'){const q={...p,y:p.y+1};if(fits(s,q))s.active=q;else return null;}else if(action==='lock'){if(!grounded(s))return null;lines=lock(s);locked=true;}else return null;if(action!=='gravity'&&action!=='lock')s.moves++;return {state:s,lines,locked};}
export function valid(s){if(!s||(s.rules!==undefined&&!validRules(s.rules))||!nat(s.seed)||s.seed<1||s.seed>4294967295||!nat(s.rng)||s.rng<1||s.rng>4294967295||!Array.isArray(s.board)||s.board.length!==H||!s.board.every(r=>Array.isArray(r)&&r.length===W&&r.every(c=>nat(c)&&c<=SHAPES.length)&&!r.every(Boolean))||!Array.isArray(s.bag)||!Array.isArray(s.next)||s.next.length!==2||s.bag.length>SHAPES.length||new Set(s.bag).size!==s.bag.length||![...s.bag,...s.next].every(k=>nat(k)&&k<SHAPES.length)||!['moves','lines','score','placed'].every(k=>nat(s[k]))||!['playing','clear','lost'].includes(s.status))return false;if(s.status==='clear')return s.lines>=GOAL&&s.active===null;if(s.lines>=GOAL)return false;const p=s.active;if(!p||!nat(p.kind)||p.kind>=SHAPES.length||!nat(p.rot)||p.rot>3||!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.x>=W||p.y<0||p.y>=H)return false;return s.status==='playing'?fits(s,p):!fits(s,p);}
