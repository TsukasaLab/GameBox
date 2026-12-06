/* GameBox shared audio. Original procedural music; no downloaded audio assets. */
(()=>{'use strict';
const styles={jazz:{bpm:88,wave:'triangle',bass:'sine',swing:.12},piano:{bpm:76,wave:'triangle',bass:'sine',swing:0},lofi:{bpm:82,wave:'sine',bass:'triangle',swing:.08},musicbox:{bpm:86,wave:'sine',bass:'sine',swing:0},retro:{bpm:106,wave:'square',bass:'triangle',swing:0}};
const chords=[[48,55,59,62,64],[45,52,55,60,64],[41,48,52,57,60],[43,50,53,59,62],[48,55,59,62,67],[40,47,50,55,59],[41,48,52,57,65],[43,50,53,57,62]];
const melodies=[[76,null,74,72,null,74,71,null],[72,null,76,null,79,76,74,null],[72,null,69,72,null,76,77,null],[74,null,71,null,69,71,74,null],[76,null,79,76,null,74,72,null],[71,null,67,71,74,null,76,null],[77,null,76,72,null,69,72,null],[74,null,71,69,67,null,71,null]];
const defaults={bgm:false,bgmVolume:30,bgmTrack:'jazz',sound:false,soundVolume:50};let settings={...defaults},ctx=null,master=null,music=null,fx=null,playing=false,preview=false,timer=null,step=0,next=0,voices=new Set();
const clamp=v=>Math.max(0,Math.min(100,Number.isFinite(Number(v))?Number(v):0));const freq=n=>440*2**((n-69)/12);
function available(){return !!(window.AudioContext||window.webkitAudioContext)}
function init(){if(ctx||!available())return;try{ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain();music.connect(master);fx.connect(master);master.connect(ctx.destination);volumes();}catch(e){ctx=null;}}
function volumes(){if(!ctx)return;const now=ctx.currentTime;master.gain.setValueAtTime(document.hidden?0:.75,now);music.gain.setValueAtTime(clamp(settings.bgmVolume)/100,now);fx.gain.setValueAtTime(clamp(settings.soundVolume)/100,now);}
function tone(note,t,d,amp,wave,bus,slide){if(!ctx||amp<=0)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=wave;o.frequency.setValueAtTime(freq(note),t);if(slide!=null)o.frequency.exponentialRampToValueAtTime(freq(slide),t+d*.8);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+Math.min(.012,d*.18));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);const voice={o,g,bus};voices.add(voice);o.onended=()=>{voices.delete(voice);try{o.disconnect();g.disconnect()}catch{}};o.start(t);o.stop(t+d+.015);}
function stopVoices(bus){for(const v of [...voices])if(!bus||v.bus===bus){try{v.o.stop();v.g.disconnect()}catch{}voices.delete(v);}}
function beat(t,k){const style=styles[settings.bgmTrack]||styles.jazz,bar=Math.floor(k/8)%chords.length,i=k%8,c=chords[bar],m=melodies[bar][i],d=60/style.bpm/2,tt=t+(i%2?d*style.swing:0);const type=settings.bgmTrack;
if(type==='musicbox'){tone(c[1+i%4]+12,tt,d*1.8,.105,'sine',music);if(m!=null)tone(m+12,tt,d*2.2,.09,'sine',music);if(i===0)tone(c[0],tt,d*4,.075,'sine',music);return;}
if(i===0||i===4)tone(c[i===0?0:1]-12,tt,d*2.7,.13,style.bass,music);
if(type==='piano'){tone(c[1+i%4],tt,d*1.8,.10,'triangle',music);}else if(i===0||i===3||i===6){for(const n of c.slice(2))tone(n,tt,d*1.7,type==='retro'?.027:.048,style.wave,music);}
if(m!=null)tone(m,tt,d*1.5,type==='retro'?.045:.115,style.wave,music);
if(type==='lofi'&&(i===2||i===6))tone(33,tt,.075,.055,'sine',music,24);
}
function schedule(){if(!ctx||ctx.state!=='running'||document.hidden)return;const d=60/(styles[settings.bgmTrack]||styles.jazz).bpm/2;if(next<ctx.currentTime)next=ctx.currentTime+.025;while(next<ctx.currentTime+.15){beat(next,step++);next+=d;}}
function stop(){if(timer!==null){clearInterval(timer);timer=null;}stopVoices(music);step=0;}
function reconcile(){if(!ctx)return;const want=!document.hidden&&ctx.state==='running'&&((playing&&settings.bgm)||preview);if(!want){if(timer!==null)stop();return;}if(timer===null){next=ctx.currentTime+.035;step=0;timer=setInterval(schedule,45);schedule();}}
function unlock(){if(!(settings.bgm||settings.sound||preview))return;init();if(!ctx)return;if(ctx.state!=='running')ctx.resume().then(reconcile).catch(()=>{});else reconcile();}
function configure(s){const old=settings.bgmTrack;settings={...defaults,...s};if(!styles[settings.bgmTrack])settings.bgmTrack='jazz';volumes();if(old!==settings.bgmTrack&&timer!==null)stop();if(!settings.bgm&&!preview)stop();if(!settings.sound)stopVoices(fx);reconcile();}
function setPlaying(on){playing=!!on;preview=false;reconcile();}
function setPreview(on){preview=!!on;if(preview)unlock();else reconcile();return preview;}
const effects={select:[[77,0,.065,.10,'sine']],move:[[60,0,.095,.12,'triangle',67]],foundation:[[72,0,.12,.13,'sine'],[79,.065,.18,.11,'sine']],invalid:[[53,0,.095,.09,'triangle',48]],shuffle:[[55,0,.05,.10,'triangle'],[60,.045,.05,.10,'triangle'],[64,.09,.065,.10,'triangle'],[67,.135,.08,.10,'triangle']],undo:[[67,0,.09,.10,'sine',60]],hint:[[72,0,.085,.08,'sine'],[76,.08,.13,.08,'sine']],clear:[[60,0,.26,.13,'triangle'],[64,.14,.26,.13,'triangle'],[67,.28,.26,.13,'triangle'],[72,.42,.48,.16,'triangle'],[76,.42,.48,.07,'sine'],[79,.42,.48,.07,'sine']]};
function effect(name,force=false){if((!settings.sound&&!force)||document.hidden)return;init();if(!ctx)return;const play=()=>{if(document.hidden||(!settings.sound&&!force))return;const t=ctx.currentTime+.015;for(const [n,off,d,a,w,slide] of effects[name]||[])tone(n,t+off,d,a,w,fx,slide);};if(ctx.state==='running')play();else ctx.resume().then(play).catch(()=>{});}
function hidden(){volumes();if(document.hidden){stop();stopVoices(fx);preview=false;}else reconcile();}
document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',()=>{stop();stopVoices(fx);preview=false;});window.addEventListener('pageshow',hidden);document.addEventListener('pointerdown',unlock,true);document.addEventListener('keydown',unlock,true);window.GameBoxAudio={configure,setPlaying,setPreview,effect,unlock,available};})();
