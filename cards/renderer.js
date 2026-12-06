/* 独自 SVG。マークの座標は角のインデックスとは別の領域に固定。 */
(()=>{
const pipPaths=[
'M0 -8 C-2 -5 -9 -1 -9 4 C-9 9 -3 11 0 5 C3 11 9 9 9 4 C9 -1 2 -5 0 -8 Z M0 3 L-4 10 H4 Z',
'M0 9 C-2 6 -9 1 -9 -4 C-9 -11 -2 -11 0 -5 C2 -11 9 -11 9 -4 C9 1 2 6 0 9 Z',
'M0 -10 A5 5 0 0 1 4 -2 A5 5 0 1 1 2 6 L5 10 H-5 L-2 6 A5 5 0 1 1 -4 -2 A5 5 0 0 1 0 -10Z',
'M0 -10 L8 0 0 10 -8 0Z'];
const row=(y)=>[[29,y],[71,y]], pair=(a,b)=>[...row(a),...row(b)];
const layout={1:[[50,72]],2:[[50,43],[50,101]],3:[[50,43],[50,72],[50,101]],4:pair(43,101),5:[...pair(43,101),[50,72]],6:[...row(43),...row(72),...row(101)],7:[...row(43),...row(72),...row(101),[50,57.5]],8:[...row(43),...row(72),...row(101),[50,57.5],[50,86.5]],9:[...row(43),...row(62),...row(82),...row(101),[50,72]],10:[...row(43),...row(57.5),...row(72),...row(86.5),...row(101)]};
const rank=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const pip=(s,x,y,scale=1,rot=0,cls='')=>`<path class="${cls}" d="${pipPaths[s]}" transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})"/>`;
function face(r,s,t){
 if(t.faceStyle==='monogram')return `<text x="50" y="82" font-size="46" text-anchor="middle" class="rank">${rank[r]}</text>${pip(s,50,99,.55)}`;
 const crown=r===11?'<path d="M34 53 Q50 28 66 53 L65 58 H35Z" fill="var(--gold)" stroke="var(--ink)"/><path d="M33 55 H67" stroke="var(--ink)" stroke-width="2"/>':`<path d="M34 51 L31 36 42 42 50 32 58 42 69 36 66 51Z" fill="var(--gold)" stroke="var(--ink)" stroke-width="1.2"/>`;
 return `<g stroke-linejoin="round" stroke-linecap="round"><path d="M50 30 L80 55 V94 L50 116 20 94 V55Z" fill="none" stroke="var(--gold)" stroke-width="1"/><path d="M27 106 L29 88 43 79 H57 L71 88 73 106Z" fill="var(--back)" stroke="var(--ink)"/><path d="M39 81 L50 102 61 81 66 87 50 109 34 87Z" fill="var(--gold)"/><path d="M37 56 Q31 72 38 83 L34 88 H66 L62 83 Q69 72 63 56Z" fill="${r===12?'var(--back)':'var(--gold)'}" stroke="var(--ink)"/><path d="M40 55 Q50 49 60 55 L62 68 Q61 79 50 84 Q39 79 38 68Z" fill="#f2d5b0" stroke="var(--ink)" stroke-width="1"/><path d="M43 64 H46 M54 64 H57 M50 66 L48 71 H51 M46 75 Q50 77 54 75" fill="none" stroke="var(--ink)" stroke-width="1.2"/>${r===13?'<path d="M39 71 Q43 85 50 88 Q57 85 61 71 L55 79 H45Z" fill="var(--ink)"/>':''}${crown}<path d="M32 94 L68 104" stroke="var(--gold)" stroke-width="2"/>${pip(s,50,96,.38)}</g>`;
}
function front(c,t){const idx=`<g class="index"><text x="7" y="19" font-size="19" class="rank">${rank[c.r]}</text>${pip(c.s,c.r===10?35:26,13,.49)}</g>`;const center=c.r<=10?layout[c.r].map(([x,y])=>pip(c.s,x,y,c.r===1?2.25:c.r<=3?1.08:c.r<=6?.9:c.r<=8?.74:.59,y>72?180:0,'center-pip')).join(''):face(c.r,c.s,t);return `<svg viewBox="0 0 100 145" class="card-art" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${idx}${center}<g transform="rotate(180 50 72.5)">${idx}</g></svg>`;}
function back(t){const lattice=Array.from({length:11},(_,i)=>{const x=-100+i*22;return `<path d="M${x} 8 L${x+128} 137 M${x+128} 8 L${x} 137"/>`;}).join('');return `<svg viewBox="0 0 100 145" class="card-art" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="4" width="92" height="137" rx="7" fill="var(--back)"/><svg x="10" y="10" width="80" height="125" viewBox="10 10 80 125" overflow="hidden"><g stroke="var(--back-line)" fill="none" stroke-width=".65" opacity=".7">${t.backPattern==='lattice'?lattice:'<path d="M50 12 L88 72 50 133 12 72Z M50 26 L77 72 50 119 23 72Z"/>'}</g></svg><rect x="9" y="9" width="82" height="127" rx="4" fill="none" stroke="var(--back-line)"/><path d="M50 45 L69 72 50 100 31 72Z" fill="var(--back)" stroke="var(--back-line)"/>${pip(0,50,71,1.2,0,'back-emblem')}<path d="M15 15 H23 M15 15 V23 M85 130 H77 M85 130 V122" fill="none" stroke="var(--back-line)" stroke-width="1.3"/></svg>`;}
window.GameBoxCards={front,back,layout};
})();
