// Shared card encoding and state clone.
export const rank=c=>c%13+1;
export const suit=c=>Math.floor(c/13);
export const red=c=>suit(c)%2;
export const copy=s=>JSON.parse(JSON.stringify(s));

// The longest exposed alternating descending tail of a column.
export function connectedStart(p, floor=0){
  let j=p.length-1;
  if(j<floor)return -1;
  while(j>floor&&rank(p[j-1])===rank(p[j])+1&&red(p[j-1])!==red(p[j]))j--;
  return j;
}
