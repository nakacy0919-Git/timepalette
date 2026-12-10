// Local tabletop duel. One shuffled, non-repeating question queue, two independent players.
export function createFaceBattle(deck,names,duration,random=Math.random){
 const questions=[...new Map(deck.map(q=>[q.id,q])).values()];
 if(questions.length<2||![60,120,180,300,600,900].includes(duration))throw Error('invalid_duel');
 for(let i=questions.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[questions[i],questions[j]]=[questions[j],questions[i]];}
 const shuffled=questions.map(q=>{const choices=q.choices.map((label,i)=>({label,i}));for(let i=3;i>0;i--){const j=Math.floor(random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}return {...q,choices:choices.map(x=>x.label),correctIndex:choices.findIndex(x=>x.i===q.correctIndex)};});
 return {deck:shuffled,duration,deadline:null,pausedAt:null,phase:'lobby',next:2,players:[0,1].map(slot=>({slot,name:String(names[slot]||'').trim().slice(0,24)||'TEAM '+(slot+1),index:slot,correct:0,attempts:0,feedback:null,ready:false}))};
}
export function faceRemaining(s,now){return s.deadline===null?s.duration*1000:Math.max(0,s.deadline-(s.pausedAt??now));}
export function facePhase(s,now){return s.phase==='playing'&&faceRemaining(s,now)===0?'finished':s.phase;}
export function faceQuestion(s,slot){const p=s.players[slot];return p&&p.index!==null?s.deck[p.index]:null;}
export function faceAction(s,a,now){
 const phase=facePhase(s,now);
 if(a.type==='start'&&phase==='lobby')return {...s,phase:'playing',deadline:now+s.duration*1000};
 if(a.type==='finish'&&phase==='playing')return {...s,phase:'finished'};
 if(a.type==='pause'&&phase==='playing'&&s.pausedAt===null)return {...s,pausedAt:now};
 if(a.type==='resume'&&phase==='playing'&&s.pausedAt!==null)return {...s,deadline:s.deadline+Math.max(0,now-s.pausedAt),pausedAt:null};
 if(phase!=='playing'||s.pausedAt!==null||![0,1].includes(a.slot))return s;
 const p=s.players[a.slot],q=faceQuestion(s,a.slot);
 if(!q||a.index!==p.index||a.id!==q.id)return s;
 const update=(patch,extra={})=>({...s,...extra,players:s.players.map(x=>x.slot===p.slot?{...x,...patch}:x)});
 if(a.type==='ready'&&!p.feedback&&!p.ready)return update({ready:true});
 if(a.type==='advance'&&p.feedback){if(now<p.feedback.until)return s;return update({feedback:null,ready:false,index:s.next<s.deck.length?s.next:null},{next:Math.min(s.deck.length,s.next+1)});}
 if(p.feedback)return s;
 if(a.type==='skip'&&!p.ready)return update({index:s.next<s.deck.length?s.next:null,ready:false},{next:Math.min(s.deck.length,s.next+1)});
 if(a.type!=='answer'||!p.ready||!Number.isInteger(a.choice)||a.choice<0||a.choice>3)return s;
 const correct=a.choice===q.correctIndex;
 return update({correct:p.correct+Number(correct),attempts:p.attempts+1,feedback:{correct,choice:a.choice,answer:q.choices[q.correctIndex],explanation:q.explanation||'',until:now+650}});
}
export function faceWinner(s){const [a,b]=s.players;return a.correct===b.correct?null:a.correct>b.correct?a.slot:b.slot;}
