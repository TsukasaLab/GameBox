/* One atomic snapshot; migrate v1 keys only after a successful write. */
window.GameBoxStorage=(()=>{
 const prefix='gamebox.v1.', key='gamebox.snapshot.v2';let data={},available=true,legacy=[];
 const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 try{const raw=localStorage.getItem(key);if(raw!==null){const parsed=JSON.parse(raw);if(!plain(parsed))throw Error('snapshot');data=parsed;}else{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(prefix)||k===prefix+'test')continue;try{data[k.slice(prefix.length)]=JSON.parse(localStorage.getItem(k));legacy.push(k)}catch{}}} }catch{available=false;}
 function latest(){if(!available)return;try{const raw=localStorage.getItem(key);if(raw!==null){const parsed=JSON.parse(raw);if(plain(parsed))data=parsed;}}catch{}}
 function commit(next){if(!available){data=clone(next);return false;}try{localStorage.setItem(key,JSON.stringify(next));data=clone(next);for(const k of legacy){try{localStorage.removeItem(k)}catch{}}legacy=[];return true;}catch{return false;}}
 return {get available(){return available},get(k,f){latest();return Object.hasOwn(data,k)?clone(data[k]):f},set(k,v){latest();return commit({...data,[k]:v})},patch(values){latest();return commit({...data,...values})},remove(k){latest();const next={...data};delete next[k];return commit(next)},snapshot(){latest();return clone(data)},replace(next){if(!available||!plain(next))return false;return commit(next)}};
})();
