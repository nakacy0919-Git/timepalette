import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../src/components/audio/useJourneyMusic.js',import.meta.url),'utf8')
 .replace(/^import .*;\n/gm,'').replace('export function','function').replace('export default function','function');
function setup(){
 const events=new Map(),win=new Map(),state=[],cleanup=[];
 let audio;
 class Audio{
  constructor(){audio=this;this.paused=true;this.ended=false;this.plays=[];}
  set src(v){this.path=v;this.ended=false;}
  get src(){return this.path;}
  play(){this.paused=false;this.plays.push(this.path);return Promise.resolve();}
  pause(){this.paused=true;}
  load(){}
  removeAttribute(){this.path=null;}
  addEventListener(k,v){events.set(k,v);}
  removeEventListener(k){events.delete(k);}
  emit(k){if(k==='ended'){this.ended=true;this.paused=true;}events.get(k)?.();}
 }
 const ctx={Audio,themeMusic:'theme.mp3',localStorage:{getItem:()=>null,setItem(){}},window:{addEventListener(k,v){win.set(k,v);},removeEventListener(k){win.delete(k);}},useState(v){const i=state.length;state.push(typeof v==='function'?v():v);return [state[i],x=>{state[i]=x;}];},useRef:v=>({current:v}),useEffect:f=>cleanup.push(f()),useCallback:f=>f};
 const result=vm.runInNewContext(source+'\nuseJourneyMusic()',ctx);
 return {audio,result,cleanup:()=>cleanup.forEach(f=>f())};
}
test('opening plays once, then quiet shuffled tracks without consecutive repeats',()=>{
 const {audio,result,cleanup}=setup();
 assert.equal(audio.src,'theme.mp3');assert.equal(audio.loop,false);assert.equal(audio.volume,.28);
 const tracks=[];
 for(let i=0;i<9;i++){audio.emit('ended');tracks.push(audio.src);assert.equal(audio.volume,.10);assert.notEqual(audio.src,'theme.mp3');}
 assert.equal(new Set(tracks.slice(0,3)).size,3);
 for(let i=1;i<tracks.length;i++)assert.notEqual(tracks[i],tracks[i-1]);
 result.toggle();assert.equal(audio.paused,true);const src=audio.src;result.toggle();assert.equal(audio.src,src);
 assert.equal(audio.plays.filter(p=>p==='theme.mp3').length,1);
 cleanup();assert.equal(audio.paused,true);
});
test('failed background files are skipped and never restart intro',()=>{
 const {audio,cleanup}=setup();audio.emit('ended');const failed=[];
 for(let i=0;i<3;i++){failed.push(audio.src);audio.emit('error');}
 assert.equal(new Set(failed).size,3);assert.equal(audio.src,null);assert.equal(audio.plays.filter(p=>p==='theme.mp3').length,1);
 cleanup();
});
