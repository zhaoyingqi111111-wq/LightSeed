// Six subskills share three broader BKT states. The review queue prioritizes
// specific errors; a skill leaves the queue after two independent successes.
function skillName(code){
 return [t('读懂分数','Reading fractions'),t('同分母相加','Adding fractions'),
 t('米与厘米','Meters to cm'),t('读尺子','Reading a ruler'),
 t('求面积','Finding area'),t('已知面积求边长','Finding a side')][code];
}
function clue(code){
 return [
 t('先数平均分成了几份，把这个数写在分母。再数取了几份。','Count all equal pieces for the denominator. Then count the pieces taken.'),
 t('每一份的大小变了吗？只把两次选中的份数相加。','All parts are equal. Add the two selected counts.'),
 t('先把米数乘以 100，再加上剩下的厘米数。','Multiply the meters by 100, then add the extra centimeters.'),
 t('看清左端刻度。用右端的读数减去左端的读数。','Check where the object starts. Subtract the left reading from the right reading.'),
 t('想象每一排的小方格，再数有几排。长乘宽得到面积。','Count squares in a row, then count the rows. Multiply length by width.'),
 t('两条边的长度相乘就是面积，试试用面积除以已知的边长。','The sides multiply to the area. Divide the area by the known side.')
 ][code];
}
function restoreQuestion(row){
 const [code,seed,level]=row.spec;
 const q=question(Math.floor(code/2),code%2,level,seed);
 if(validTheme(row.theme))q.prompt=interestPrompt(row.theme,code,q.values)||q.prompt;
 q.pick=q.choices[row.pick];q.hint=row.hint;
 return q;
}
function reviewQueue(x=p()){
 return [...summary(x).open.values()].sort((a,b)=>a.hits-b.hits||a.row.at-b.row.at);
}
const facts=q=>q.spec[0]+'|'+q.values.join(',');
function freshRow(code,level,avoid){
 let q;
 for(let tries=0;tries<64;tries++){
   q=question(Math.floor(code/2),code%2,level);
   if(!avoid.has(facts(q)))break;
 }
 avoid.add(facts(q));
 const topics=p().interests;
 const row={spec:q.spec,pick:-1,hint:false};
 if(topics.length)row.theme=topics[q.spec[1]%topics.length];
 return row;
}
function nextRow(d){
 const code=d.list[d.rows.length];
 const previous=[],log=p().log;
 for(let i=log.length-1;i>=0&&previous.length<3;i--)if(log[i].spec?.[0]===code)previous.push(log[i]);
 const avoid=new Set([...previous,...d.rows].map(r=>facts(restoreQuestion(r))));
 d.rows.push(freshRow(code,advanced(code),avoid));
}
function practiceTitle(d){
 return d.unit===-2?t('错题巩固','Review practice'):d.unit===-1?t('学情小测','Quick quiz'):units()[d.unit].title;
}
function resumeText(d){
 return t('继续','Resume ')+practiceTitle(d)+' · '+d.rows.length+' / '+d.list.length;
}
function start(unit,codes){
 const old=p().draft;
 if(old){
   if(old.unit===unit&&(!codes||(codes.length===old.list.length&&codes.every((c,i)=>old.list[i]===c))))return resume();
   if(!confirm(t('开始新的练习会替换未完成的练习，已答记录会保留。继续吗？','Replace the unfinished practice? Recorded answers will stay.')))return;
 }
 const list=codes||(unit===-1?[0,2,4,1,3,5]:[0,1,0,1].map(k=>unit*2+k));
 const d=p().draft={unit,list,rows:[]};
 nextRow(d);save();resume();
}
function startReview(code){
 const items=reviewQueue().filter(r=>code==null||r.code===code).slice(0,3);
 if(!items.length)return;
 const codes=items.map(r=>r.code);
 start(-2,codes.concat(items.filter(r=>!r.hits).map(r=>r.code)));
}
function resume(){
 quiz=p().draft?{...p().draft}:null;
 if(quiz){go('quiz');$('quizPrompt').focus({preventScroll:true})}
}
function showHint(){
 const row=quiz.rows.at(-1);
 if(row.pick!==-1||row.hint)return;
 row.hint=true;save();render();$('hint').focus();
}
function quizPage(){
 const row=quiz.rows.at(-1),q=quiz.q=restoreQuestion(row);
 const n=quiz.rows.length,total=quiz.list.length;
 const answered=q.pick!==undefined;
 return `<section class="panel test">
 <div class="row">${btn(ic('back',18)+t('稍后继续','Pause'),"go('courses')",'link')}<b>${practiceTitle(quiz)}</b><small>${n} / ${total}</small></div>
 <div class="track"><span style="width:${100*n/total}%"></span></div>
 <span class="label">${units()[q.i].title} · ${skillName(q.spec[0])}</span><h2 id="quizPrompt" tabindex="-1">${q.prompt}</h2>
 ${!answered&&q.hint?`<blockquote id="hint" tabindex="-1">${clue(q.spec[0])}</blockquote>`:''}
 <div class="choices">${q.choices.map((v,k)=>`<button ${answered?'disabled':''} class="${answered?(v===q.ans?'good':v===q.pick?'bad':''):''}" onclick="answer(${k})"><b>${'ABCD'[k]}</b>${v}</button>`).join('')}</div>
 ${answered?`<div role="status" class="feedback ${q.pick===q.ans?'good':'bad'}"><b>${q.pick===q.ans?t('答对了！','Correct!'):t('再看一下，答案是 ','The answer is ')+q.ans}</b><br>${q.why}
 ${q.pick!==q.ans?`<div>${explainChoice(q)}</div>${workedDiagram(q)}`:''}</div>
 ${btn((n===total?t('查看结果','See results'):t('下一题','Next question'))+ic('right'),'advance()')}`:
 q.hint?'':btn(ic('star',17)+t('给我一个提示','Show a hint'),"showHint()",'link')}
 </section>`;
}
function answer(k){
 const row=quiz.rows.at(-1);
 if(row.pick!==-1||!integer(k,0,3))return;
 row.pick=k;
 const q=restoreQuestion(row);
 p().log.push({...row,i:q.i,ok:q.pick===q.ans,at:Date.now()});
 save();render();
 const next=document.querySelector('.test .primary');
 next.focus({preventScroll:true});
 const feedback=document.querySelector('.feedback');
 if(feedback.getBoundingClientRect().height+next.offsetHeight+40>innerHeight){
   feedback.scrollIntoView({block:'start'});
 }else next.scrollIntoView({block:'nearest'});
}
function advance(){
 if(quiz.rows.at(-1).pick<0)return;
 if(quiz.rows.length===quiz.list.length){
   if(quiz.unit===-1)p().done=true;
   p().draft=null;save();go('result');
 }else{nextRow(quiz);save();render();scrollTo(0,0);$('quizPrompt').focus({preventScroll:true})}
}
// Reveal a diagram only after the learner commits to an answer.
function workedDiagram(q){
 const [a,b,c]=q.values;
 let drawing;
 switch(q.spec[0]){
   case 0:drawing=diagram(0,a,b);break;
   case 1:drawing=diagram(0,a,b+c);break;
   case 3:drawing=diagram(1,a,b);break;
   case 4:drawing=diagram(2,a,b);break;
   case 5:drawing=diagram(2,a/b,b);break;
   default:return '';
 }
 return '<div class="worked">'+drawing+'</div>';
}
// Match a distractor to an observable calculation, without guessing intent.
function explainChoice(q){
 const [a,b,c]=q.values,answer=Number(q.pick);
 switch(q.spec[0]){
   case 0:
    if(q.pick===a+'/'+b)return t('分子和分母的位置反了。总份数写在分数线下面。','The two counts are reversed. Write the total under the line.');
    break;
   case 1:
    if(q.pick===b+'/'+a)return t('你选的 '+q.pick+' 只算了第一部分。还要加上另外的 '+c+' 份。','Your choice, '+q.pick+', counts only the first part. Add the other '+c+' as well.');
    break;
   case 2:
    if(answer===a*10+b)return t('米换算成厘米要乘 100。厘米换算成毫米才乘 10。','Multiply meters by 100 for centimeters. The factor 10 converts centimeters to millimeters.');
    break;
   case 3:
    if(answer===b)return t('你选的 '+b+' 是终点刻度。从 '+a+' 厘米开始，前面的 '+a+' 厘米不算。','You chose '+b+', the end mark. The first '+a+' cm come before the object starts.');
    if(answer===a+b)return t('相加得到两个刻度的和。长度是两点之间的差。','Adding gives the sum of the marks. Their difference gives the length.');
    break;
   case 4:
    if(answer===2*(a+b))return t('你选的 '+answer+' 是周长的数值。面积要数内部的一平方厘米方格。','Your choice, '+answer+', gives the perimeter. Count the square centimeters inside for area.');
    break;
   case 5:
    if(answer===a-b)return t('检验一下，所选边长乘以 '+b+' 应该得到 '+a+' 平方米。','Check your choice by multiplying it by '+b+'. The product should be '+a+' m².');
 }
 return clue(q.spec[0]);
}
function mistakeText(q){
 return `<b>${q.prompt}</b><p>${t('你的答案','Your answer')} ${q.pick} · ${t('正确答案','Correct answer')} ${q.ans}</p>${q.why}<div>${explainChoice(q)}</div>`;
}
function resultPage(){
 const a=quiz.rows.map(restoreQuestion),wrong=a.filter(q=>q.ans!==q.pick),i=weakest(),pending=reviewQueue();
 return `<section class="panel test"><div class="row"><h1>${t('练习完成','Practice complete')}</h1><h2>${a.length-wrong.length} / ${a.length}</h2></div>
 <p>${t('接下来建议学习','Next suggested topic: ')} <b>${units()[i].title}</b></p>
 <div class="actions">${btn(t('去学习','Open lesson'),"go('lesson',"+i+")")}${btn(t('学习报告','Progress'),"go('report')",'secondary')}
 ${pending.length?btn(t('练习同类题','Practice similar questions'),'startReview()','link'):''}</div>
 ${wrong.map(q=>`<div class="review">${mistakeText(q)}</div>`).join('')}</section>`;
}
function notebook(){
 const queue=reviewQueue(),misses=summary().misses;
 return `<section class="panel notebook"><div class="row"><h2>${t('错题本','Mistake notebook')}</h2><b class="label">${queue.length} ${t('个题型待巩固','to review')}</b></div>
 <p class="muted">${queue.length?t('每类展示最近一次错题。独立答对两道同类题，就能完成这项巩固。','Each skill shows its latest mistake. Solve two similar questions without hints to clear it.'):t('暂时没有待巩固的题型。','No skills awaiting review.')}</p>
 ${queue.length?btn(t('开始错题巩固','Review mistakes')+ic('right',17),'startReview()'):''}
 ${queue.map(({code,hits,row})=>`<div class="review"><div class="row"><b class="label">${skillName(code)} · ${hits}/2</b>${btn(t('单独练习','Practice')+ic('next',15),'startReview('+code+')','link')}</div>
 <div>${mistakeText(restoreQuestion(row))}</div></div>`).join('')}
 ${misses.length?`<details><summary>${t('查看最近错题','Recent mistakes')} · ${Math.min(20,misses.length)}</summary>${misses.slice(0,20).map(row=>`<div class="review"><small>${new Date(row.at).toLocaleDateString()} · ${skillName(row.spec[0])}</small><br>${mistakeText(restoreQuestion(row))}</div>`).join('')}</details>`:''}
 </section>`;
}
