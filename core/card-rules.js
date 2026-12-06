// Shared card encoding and state clone.
export const rank=c=>c%13+1;
export const suit=c=>Math.floor(c/13);
export const red=c=>suit(c)%2;
export const copy=s=>JSON.parse(JSON.stringify(s));
