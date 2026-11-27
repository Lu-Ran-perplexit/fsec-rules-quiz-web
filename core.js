'use strict';
window.QuizCore=(()=>{
 const bank=window.RULE_LAB,questions=bank.questions,byId=new Map(questions.map(q=>[q.id,q]));
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const equal=(a,b)=>Array.isArray(a)&&a.length===b.length&&[...a].sort((x,y)=>x-y).every((v,i)=>v===[...b].sort((x,y)=>x-y)[i]);
 const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
 const pool=(track,common=true,topic='all')=>questions.filter(q=>(q.bank===track||(common&&q.bank==='common'))&&(topic==='all'||q.topic===topic));
 function layer(list,n){const groups=shuffle([...new Set(list.map(q=>q.topic))]);const picked=groups.slice(0,n).map(t=>shuffle(list.filter(q=>q.topic===t))[0]);return [...picked,...shuffle(list.filter(q=>!picked.some(p=>p.id===q.id))).slice(0,n-picked.length)];}
 const falseJudgment=q=>q.type==='判断'&&equal(q.answer,[1]);
 function balanced(list,n,falseCount){const negative=list.filter(falseJudgment),other=list.filter(q=>!falseJudgment(q));return negative.length>=falseCount&&other.length>=n-falseCount?[...layer(negative,falseCount),...layer(other,n-falseCount)]:layer(list,n);}
 function makeExam(track){const q=[...balanced(questions.filter(q=>q.bank==='common'),4,2),...balanced(questions.filter(q=>q.bank===track),16,6)];while(q.filter(x=>x.critical).length<4){let changed=false;for(const i of shuffle(q.map((_,i)=>i).filter(i=>!q[i].critical))){const sub=shuffle(questions.filter(x=>x.bank===q[i].bank&&x.critical&&falseJudgment(x)===falseJudgment(q[i])&&!q.some(y=>y.id===x.id)))[0];if(sub){q[i]=sub;changed=true;break;}}if(!changed)break;}return shuffle(q).map(q=>q.id);}
 function grade(ids,answers){const rows=ids.map(id=>{const q=byId.get(id);return {id,correct:equal(answers[id]||[],q.answer),critical:q.critical};});const correct=rows.filter(r=>r.correct).length;const critical=rows.filter(r=>r.critical);return {rows,correct,total:ids.length,score:Math.round(correct/ids.length*100),safetyTotal:critical.length,safetyCorrect:critical.filter(r=>r.correct).length,pass:correct/ids.length>=.8&&critical.every(r=>r.correct)};}
 function locate(text,needle){const chars=[],map=[];for(let i=0;i<text.length;i++)if(!/\s/.test(text[i])){chars.push(text[i]);map.push(i);}const n=needle.replace(/\s/g,'');const p=chars.join('').indexOf(n);return p<0?null:{start:map[p],end:map[p+n.length-1]+1};}
 function highlighted(text,needle,excerpt=true){const found=locate(text,needle);let start=0,end=text.length;if(excerpt&&text.length>350&&found){start=Math.max(0,found.start-100);end=Math.min(text.length,Math.max(found.end+140,start+300));}const clipped=text.slice(start,end);const local=locate(clipped,needle);return {html:(start?'…':'')+(local?escape(clipped.slice(0,local.start))+'<mark>'+escape(clipped.slice(local.start,local.end))+'</mark>'+escape(clipped.slice(local.end)):escape(clipped))+(end<text.length?'…':''),clipped:start>0||end<text.length};}
 const pdfLink=(key,page)=>encodeURI(bank.documents[key].file)+'#page='+page;
 const label={common:'赛事通用',mechanical:'机械',electrical:'电气'};
 return Object.freeze({bank,questions,byId,escape,equal,shuffle,pool,makeExam,grade,locate,highlighted,pdfLink,label});
})();
