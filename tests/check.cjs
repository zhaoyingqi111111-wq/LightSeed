// Run locally with Node. No package manager or external data needed.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const app = vm.createContext({localStorage:{getItem(){return null}},location:{protocol:'file:'}});
const run = expr=>vm.runInContext(expr,app);
for(const src of ['interests','storage','core','profiles','practice','lab','tutor']){
 run(fs.readFileSync(path.join(__dirname,'../src/'+src+'.js'),'utf8'));
}
assert.equal(run('measured()'),'15.0');
assert.equal(run('ref="0";measured()'),null);
assert.equal(run('ref="8";points[1]=points[0];measured()'),null);
assert.match(run('workedExample("2米等于多少厘米？")'),/200 cm/);
assert.match(run('workedExample("How many cm in 1 m?")'),/100 cm/);
assert.match(run('workedExample("1\/4 + 1\/4")'),/1\/2$/);
assert.match(run('workedExample("1/0+2/0")'),/不能为 0/);
assert.equal(run('workedExample("2/3+1/4").endsWith("11/12")'),true);
assert.equal(run('retrieve("长方形面积怎么算？").title'),'长方形面积');
assert(run('update(.32,true)>.32 && update(.32,false)<.32'));
assert.equal(run('p().log=[{i:1,ok:false}];weakest()'),1);
for(let i=0;i<3;i++)for(let k=0;k<4;k++)for(let j=0;j<160;j++){
 const q=run('question('+i+','+k+','+j%2+')');
 assert.equal(q.choices.length,4);
 assert.equal(q.choices.includes(q.ans),true);
 const values=q.choices.map(x=>x.split('/').map(Number).reduce((a,b)=>a/b));
 assert.equal(new Set(values).size,4,JSON.stringify(q));
}
console.log('Passed 1920 randomized quiz cases, calibration, mastery and tutor checks.');

assert.equal(run('workedExample("1/3 + 1/6").endsWith("1/2")'),true);
assert.equal(run('workedExample("1/3 - 1/2").endsWith("-1/6")'),true);
assert.equal(run('workedExample("2/3-4/6").endsWith("= 0")'),true);
assert.match(run('workedExample("长5厘米，宽3厘米，面积是多少？")'),/15 cm²/);
assert.match(run('workedExample("Area of 5 cm x 3 cm")'),/15 cm²/);
assert.match(run('workedExample("2米5厘米等于多少厘米？")'),/205 cm/);
assert.match(run('workedExample("2 m 5 cm to mm")'),/2050 mm/);
assert.match(run('workedExample("长3米，宽2厘米，求面积")'),/单位不同/);
assert(run('update(.32,true,true)<update(.32,true)'));
assert(run('validateProfile({name:"v1",log:[{i:1,ok:true,at:0}],labs:[{cm:"15.0",at:1}]}).log.length===1'));
assert.throws(()=>run('loadProfiles(`{"current":5,"profiles":[]}`)'));
assert.throws(()=>run('readBackup("{}")'));
assert.throws(()=>run('validateProfile({...learner(),draft:{unit:3,list:[1],rows:[]}})'));
assert.throws(()=>run('validateProfile({...learner(),labs:[{cm:"no",at:0}]})'));
assert.throws(()=>run('validateProfile({...learner(),log:[{i:2,ok:false,at:1,spec:[1,123,0],pick:0}]})'));
run('p().log=[]');
run('const mark=(ok,hint=false,code=2)=>p().log.push({i:Math.floor(code/2),ok,hint,at:1,spec:[code,1,0],pick:1})');
run('mark(false);mark(true,true);mark(true,false,3)');
assert.equal(run('reviewQueue()[0].hits'),0);
run('mark(true);mark(true,true)');
assert.equal(run('reviewQueue()[0].hits'),1);
run('mark(false);mark(true)');
assert.equal(run('reviewQueue()[0].hits'),1);
run('mark(true)');
assert.equal(run('reviewQueue().length'),0);
run('data.profiles=[learner("Bo")];p().draft={unit:-1,list:[0,2,4,1,3,5],rows:[]};nextRow(p().draft)');
assert.equal(run('readBackup(JSON.stringify({app:"LightSeed",version:2,profile:p()})).name'),'Bo·2');
assert(run('loadProfiles(JSON.stringify(data)).profiles[0].draft.rows.length===1'));
// Cross-check generated answer keys independently from the numbers printed in the prompt.
for(let j=0;j<12000;j++){
 const code=j%6,i=Math.floor(code/2),level=Math.floor(j/6)%2;
 const seed=(Math.imul(j+1,2654435761)>>>0)||1;
 const q=run('en=0;question('+[i,code,level,seed]+')');
 const localized=run('en=1;restoreQuestion({spec:'+JSON.stringify(q.spec)+',pick:2})');
 assert.equal(JSON.stringify(localized.choices),JSON.stringify(q.choices));
 assert.equal(localized.pick,q.choices[2]);
 assert.equal(localized.ans,q.ans);
 assert.deepEqual(localized.prompt.match(/\d+/g),q.prompt.match(/\d+/g));
 assert.doesNotMatch(localized.prompt,/\b1 (pieces|are|storybooks)\b/);
 const [a,b,c]=q.prompt.match(/\d+/g).map(Number);
 const correct=[b/a,(b+c)/a,a*100+b,b-a,a*b,a/b][code];
 const vals=q.choices.map(v=>v.split('/').map(Number).reduce((m,n)=>m/n));
 assert.equal(new Set(vals).size,4);
 assert.equal(vals[q.choices.indexOf(q.ans)],correct,q.prompt);
}
console.log('Passed 12000 seeded bilingual answer checks, review, transfer and extended tutor checks.');


// Classroom regressions: decimal rounding, malformed transfers and long-lived learners.
run("clearLab();ref='0.08'");
assert.equal(run('measured()'),'0.2');
assert.equal(run("ref='1.04';measured()"),'2.0');
assert.equal(run("ref='8';measured()"),'15.0');
assert.match(run("workedExample('0.0001 mm to m')"),/0\.0000001 m/);
assert.match(run("workedExample('0 cm to mm')"),/^0 cm = 0 mm/);
assert.match(run("workedExample('10 m to cm')"),/^10 m = 1000 cm/);
assert.doesNotMatch(run("workedExample('1/3 + 1/6')"),/ · /);
assert.throws(()=>run('validateProfile({...learner(),labs:[{cm:0.001,at:2}]})'));
run('data.profiles=[learner()];en=0');
assert(run("nameTaken('Mia') && nameTaken('小禾')"));
run("data.profiles.push(learner('Mia'));en=1");
assert(run('who()!==who(data.profiles[1])'));
run('const testQ=question(0,0,0,818);const testRow={i:0,spec:testQ.spec,at:1,ok:true,pick:testQ.choices.indexOf(testQ.ans)}');
run('const exported=r=>JSON.stringify({app:"LightSeed",version:2,profile:{...learner("Ada"),log:[r]}})');
assert(run('readBackup(exported(testRow)).log[0].ok'));
assert.throws(()=>run('readBackup(exported({...testRow,ok:false}))'));
run('data.profiles=[learner("Long")];en=0');
for(let j=0;j<500;j++){
 const code=(j*5)%6;
 run('mark('+[j%7!==0,j%3===1,code]+')');
 if(j%10===0){
  assert(run('weakest()>=0 && stats().every((s,i)=>s.i===i && s.prob===p().log.filter(r=>r.i===i).reduce((a,r)=>update(a,r.ok,r.hint),.32))'));
  assert(run('score()===Math.round(100*p().log.filter(r=>r.ok).length/p().log.length)+"%"'));
 }
}
assert.equal(run('summary().misses.length'),20);
run('p().log=[]');
assert.equal(run('stats()[0].n'),0);
assert.equal(run('reviewQueue().length'),0);
console.log('Passed rounding, unit formatting, backup consistency and cumulative statistics checks.');
// DOM-free controls with browser-like range clamping.
run(fs.readFileSync(path.join(__dirname,'../src/explore.js'),'utf8'));
run(`
 function fakeSlider(min,max,value){
   const el={min,max};
   return Object.defineProperty(el,'value',{
     get(){return Math.max(el.min,Math.min(el.max,value))},
     set(n){value=Math.max(el.min,Math.min(el.max,Number(n)))}
   });
 }
 const controlsUnderTest={reading0:{},reading1:{},diagram:{},equation:{},goal:{classList:{toggle(){}}}};
 const document={getElementById(id){return controlsUnderTest[id]}};
 function tryReset(i,a,b){
   controlsUnderTest.slide0=fakeSlider(0,10,a);
   controlsUnderTest.slide1=fakeSlider(0,12,b);
   adjust(i);resetExplore(i);
   return $('equation').textContent;
 }
`);
assert.equal(run('tryReset(0,2,1)'),'3/4');
assert.equal(run('tryReset(1,7,8)'),'7 − 2 = 5 cm');
assert.equal(run('tryReset(1,8,9)'),'7 − 2 = 5 cm');
assert.equal(run('tryReset(2,8,8)'),'5 × 3 = 15 cm²');
assert.equal(run('diagram(1,2,7).match(/stroke="#896435"/g).length'),121);
for(let lang=0;lang<2;lang++){
 run('en='+lang);
 for(let code=0;code<6;code++){
  const q=run('question('+Math.floor(code/2)+','+code+',1,719)');
  assert.deepEqual([...q.values],q.prompt.match(/\d+/g).map(Number));
  for (const pick of q.choices.filter(v=>v!==q.ans)){
   q.pick=pick;
   assert(run('explainChoice('+JSON.stringify(q)+')').length>5);
  }
 }
}
assert.match(run('en=0;explainChoice({values:[2,7],spec:[3],pick:"7"})'),/终点刻度/);
assert.match(run('en=1;explainChoice({values:[4,3],spec:[4],pick:"14"})'),/perimeter/);
console.log('Passed slider resets, ruler ticks and feedback checks.');

run('en=0;data.profiles=[learner()]');
assert.equal(run('retrieve("怎么读尺子").title'),'长度与单位');
assert.match(run("workedExample('2 m and 5 cm to cm')"),/205 cm$/);
assert.match(run("workedExample('2米零5厘米等于多少厘米')"),/205 cm$/);
assert.match(run("workedExample('1/3 和 2/5 哪个大')"),/1\/3 < 2\/5$/);
assert.match(run("workedExample('1/2 vs 2/4')"),/1\/2 = 2\/4$/);
assert.match(run("workedExample('5/0 vs 1/2')"),/不能为 0/);
assert.match(run("workedExample('长5厘米，宽3厘米，周长是多少？')"),/16 cm$/);
assert.match(run("workedExample('Perimeter of 5 cm x 3 cm')"),/16 cm$/);
assert.equal(run('mark(true);advanced(2)'),false);
assert.equal(run('mark(true,true);advanced(2)'),false);
assert.equal(run('mark(true);advanced(2)'),true);
assert.equal(run('advanced(3)'),false);
assert.equal(run('mark(false);advanced(2)'),false);
assert(run('Array(100).fill(0).reduce(a=>update(a,true,true),.32)<=.60'));
assert(run('Array(100).fill(0).reduce(a=>update(a,true),.32)<=.95'));
assert(run('update(.95,false)<.8'));
assert(run("workedDiagram({values:[8,18],spec:[3]}).includes('10 cm')"));
console.log('Passed skill gating, hint limits and bilingual tutor extensions.');

// A theme may change the context but never the operands, answer or distractors.
for(const theme of ['sport','nature','space','art'])for(let lang=0;lang<2;lang++){
 for(let code=0;code<6;code++)for(const seed of [5,819,1191131133,4023540012]){
  const row={spec:[code,seed,seed%2],pick:0};
  const base=run('en='+lang+';restoreQuestion('+JSON.stringify(row)+')');
  const story=run('restoreQuestion('+JSON.stringify({...row,theme})+')');
  assert.notEqual(story.prompt,base.prompt);
  assert.deepEqual(story.prompt.match(/\d+/g).map(Number),[...base.values]);
  assert.deepEqual(story.choices,base.choices);
  assert.equal(story.ans,base.ans);
 }
}
run('const oldProfile=validateProfile({name:"Old",log:[{i:0,ok:true,at:0}],labs:[]})');
assert(run('!oldProfile.goal && !oldProfile.interests.length && summary(oldProfile).hits===1'));
run('const clean=validateProfile({...learner(),goal:42,interests:["space","space","bad","constructor",null]})');
assert(run('clean.goal===0 && clean.interests.join()==="space"'));
run('const dateTest=new Date(2026,11,13),endTest=new Date(2026,11,14)');
assert.equal(run('dailyProgress({log:[+dateTest-1,+dateTest,+endTest-1,+endTest].map(at=>({at}))},dateTest)'),2);
run('data.current=0;data.profiles=[learner("Bo"),learner("Kai")];p().interests=["art"];p().goal=6;mark(false);mark(true)');
assert(run('summary().skills[2].hits===1 && summary().skills[2].n===2 && freshRow(0,0,new Set()).theme==="art"'));
assert(run('data.current=1; !summary().skills[2].n && !p().goal && !freshRow(0,0,new Set()).theme'));
console.log('Passed 192 bilingual themed exercises, daily boundaries and independent profiles.');
