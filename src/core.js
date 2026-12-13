'use strict';
const $ = id=>document.getElementById(id);
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const t=(zh,eng)=>en?eng:zh;
const p=()=>data.profiles[data.current];
function who(x=p()){
 if(x.name)return esc(x.name);
 const label=t('小禾','Mia');
 return data.profiles.some(y=>y.name===label)?label+t('（默认）',' (default)'):label;
}
const units=()=>[
 {title:t('认识分数','Fractions'),tag:t('数与运算','Numbers'),
 lead:t('把一张饼平均切成 4 块，取出 3 块，就是整张饼的 3/4。','Cut a pie into 4 equal slices. Take 3 slices and you have 3/4 of the pie.'),
 rule:t('分母表示平均分了几份，分子表示取了几份。','The denominator counts all equal parts. The numerator counts the parts taken.'),
 tip:t('比较同分母分数时，分子越大，分数越大。','With equal denominators, the larger numerator means the larger fraction.')},
 {title:t('长度与单位','Length & units'),tag:t('生活测量','Measurement'),
 lead:t('一条彩带长 2 米 5 厘米。2 米等于 200 厘米，再加 5 厘米，得到 205 厘米。','A ribbon measures 2 m and 5 cm. That is 200 cm plus 5 cm, or 205 cm.'),
 rule:t('1 米 = 100 厘米，1 厘米 = 10 毫米。','1 m = 100 cm and 1 cm = 10 mm.'),
 tip:t('大单位换成小单位用乘法。读尺子时用终点刻度减去起点刻度。','Multiply to convert to smaller units. On a ruler, subtract the starting mark from the ending mark.')},
 {title:t('长方形面积','Rectangle area'),tag:t('图形与几何','Geometry'),
 lead:t('每排摆 5 个边长 1 厘米的小方格，一共摆 3 排。数一数，5 × 3 = 15 个，所以面积是 15 平方厘米。','Arrange 3 rows of 5 one-centimeter squares. There are 5 × 3 = 15 squares, so the area is 15 cm².'),
 rule:t('长方形面积 = 长 × 宽。周长 = (长 + 宽) × 2。','Area = length × width. Perimeter = 2 × (length + width).'),
 tip:t('面积表示铺满内部需要多少小方格，用平方单位。周长是围一圈的长度。','Area counts the squares inside. Perimeter measures the distance around the edges.')}
];
// One Bayesian knowledge tracing state per skill. Feedback follows each answer.
function update(prior,correct,hinted=false) {
 const guess=.25,slip=.1,learn=.1;
 const a=prior*(correct?1-slip:slip), b=(1-prior)*(correct?guess:1-guess);
 // A correct answer with a hint is a learning opportunity, not independent evidence.
 // Demo policy: hints alone cannot cross the difficulty threshold. Keep
 // uncertainty even after long streaks so mistakes can still move the estimate.
 if(hinted&&correct)return Math.max(prior,Math.min(.60,prior+(1-prior)*learn));
 const post=a/(a+b);
 return Math.min(.95,post+(1-post)*learn);
}
// A learner's answer log is append-only. Import and reset allocate a new array.
const summaries=new WeakMap();
function summary(x=p()){
 const rows=x.log;
 let state=summaries.get(rows);
 if(!state||state.n>rows.length){
   state={n:0,hits:0,units:[0,1,2].map(i=>({i,n:0,hits:0,prob:.32,pct:0})),open:new Map(),misses:[],
     skills:Array.from({length:6},()=>({prob:.32,independent:0,n:0,hits:0}))};
   summaries.set(rows,state);
 }
 while(state.n<rows.length){
   const r=rows[state.n++],u=state.units[r.i];
   u.n++;u.prob=update(u.prob,r.ok,r.hint);u.pct=Math.round(u.prob*100);
   if(r.ok){state.hits++;u.hits++}
   if(!r.spec)continue;
   const code=r.spec[0],prior=state.open.get(code),skill=state.skills[code];
   skill.n++;if(r.ok)skill.hits++;
   skill.prob=update(skill.prob,r.ok,r.hint);
   if(!r.ok)skill.independent=0;
   else if(!r.hint)skill.independent++;
   if(!r.ok){
     state.open.set(code,{row:r,code,hits:0});
     state.misses.unshift(r);if(state.misses.length>20)state.misses.pop();
   }else if(!r.hint&&prior&&++prior.hits>=2)state.open.delete(code);
 }
 return state;
}
function advanced(code,x=p()){
 const s=summary(x).skills[code];
 return s.independent>=2&&s.prob>.65;
}
function stats(x=p()){return summary(x).units}
function weakest(x=p()){
 const active=new Set(reviewQueue(x).map(item=>item.row.i));
 return [...stats(x)].sort((a,b)=>Number(active.has(b.i))-Number(active.has(a.i))||a.prob-b.prob||a.n-b.n)[0].i
}
function score(x=p()){return x.log.length?Math.round(100*summary(x).hits/x.log.length)+'%':'—'}
const rand=(m,n)=>m+Math.floor(Math.random()*(n-m+1));
function shuffle(a,randomInt=rand){
 for(let i=a.length-1;i>0;i--){let j=randomInt(0,i);[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
// Seeded generator v1. Preserve the draw order for portable, bilingual review.
function question(i,k,level,seed=rand(1,4294967295)){
 const spec=[i*2+k%2,seed,Number(!!level)];
 function next(m,n){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   return m+Math.floor((seed/4294967296)*(n-m+1));
 }
 let a=next(3,level?10:6),b=next(1,a-1),v=next(2,8),z=next(2,9),phase=k%2;
 let prompt,ans,why,alts,values;
 const m=level?a+6:a;
 if(i===0){
  if(!phase){
   prompt=t(`把一个苹果平均切成 ${a} 份，取了 ${b} 份。取了整个苹果的几分之几？`,`An apple is cut into ${a} equal pieces. You take ${b} of them. What fraction is that?`);
   ans=b+'/'+a;alts=[a+'/'+b,b+'/'+(a+1),(b+1)+'/'+a];
   why=t(`总数是 ${a}，放在分母。选中的数量是 ${b}，放在分子。`,`There are ${a} parts in all. Put the selected count, ${b}, over ${a}.`);
  }else{
   let x=next(1,a-1), y=next(1,a-x);
   prompt=t(`一张饼平均分成 ${a} 份，小林拿走 ${x} 份，阿雨拿走 ${y} 份。两人共拿走几分之几？`,`A pie has ${a} equal slices. Lee takes ${x} and Jo takes ${y}. What fraction did they take together?`);
   if(spec[1]%3===1)prompt=t(`把纸带平均分成 ${a} 段，先涂红 ${x} 段，再将另外 ${y} 段涂蓝。涂色部分占几分之几？`,`A strip has ${a} equal sections. Color ${x} red and ${y} others blue. What fraction is colored?`);
   if(spec[1]%3===2)prompt=t(`读物共 ${a} 页，昨天读 ${x} 页，今天接着读 ${y} 页。已经读了全书的几分之几？`,`A booklet has ${a} pages. You read ${x} yesterday and ${y} more today. What fraction have you read?`);
   values=[a,x,y];
   ans=(x+y)+'/'+a;alts=[x+'/'+a,(x+y)+'/'+(a+1),(x+y)+'/'+(a+2)];
   if(x*2===a*y)alts[2]='0/'+a;
   why=t('每份大小不变，分母不变，只把取走的份数相加。','Add the numerators. The parts have the same size, so keep the denominator.')+` ${x} + ${y} = ${x+y}. ${x}/${a} + ${y}/${a} = ${ans}.`;
  }
 }else{
  if(i===1){
   if(!phase){
    prompt=t(`${a} 米 ${v} 厘米等于多少厘米？`,`How many centimeters are in ${a} m and ${v} cm?`);
    ans=a*100+v;why=`${a} × 100 + ${v} = ${ans} cm`;alts=[a*10+v,a+v,a*100+v*10];
   }else{
    prompt=t(`铅笔左端对准 ${v} 厘米，右端对准 ${v+a} 厘米。它长多少厘米？`,`A pencil runs from the ${v} cm mark to ${v+a} cm. How long is it in cm?`);
    ans=a;why=`${v+a} − ${v} = ${a} cm`;alts=[a+v,a+2*v,a+1];
   }
  }else{

   if(!phase){
    prompt=t(`一张长方形卡片长 ${m} 厘米，宽 ${b} 厘米。面积是多少平方厘米？`,`A card is ${m} cm long and ${b} cm wide. What is its area in cm²?`);
    ans=m*b;alts=[m+b,2*(m+b),m*b+b];why=`${m} × ${b} = ${ans} cm²`;
   }else{
    prompt=t(`长方形菜地面积为 ${m*z} 平方米，一条边长 ${z} 米，另一条边长多少米？`,`A garden has an area of ${m*z} m². One side is ${z} m. Find the other side in meters.`);
    ans=m;alts=[m*z-z,m*z+z,m+z];why=`${m*z} ÷ ${z} = ${m} m`;
   }
  }
  for(let j=1;new Set([ans,...alts]).size<4;j++)alts.push(ans+j);
  ans=String(ans);alts=alts.map(String);
 }
 // Context only changes the story. Keep the numerical facts and their order identical.
 const variants=[
  ()=>[
   t(`书架上有 ${a} 本书，其中 ${b} 本是故事书。故事书占这些书的几分之几？`,`A shelf holds ${a} books, including ${b} ${b===1?"storybook":"storybooks"}. What fraction are storybooks?`),
   t(`一条纸带平均分成 ${a} 段，涂绿 ${b} 段。绿色部分占整条纸带的几分之几？`,`A strip has ${a} equal sections. You color ${b} of them green. What fraction is green?`)
  ],
  null,
  ()=>[
   t(`教室要用 ${a} 米 ${v} 厘米的彩带。要剪多少厘米？`,`The class needs ${a} m and ${v} cm of ribbon. How many centimeters should you cut?`),
   t(`绳子长 ${a} 米，又接上 ${v} 厘米。一共长多少厘米？`,`A rope is ${a} m long. Add ${v} cm. What is the new length in centimeters?`)
  ],
  ()=>[
   t(`橡皮的两端分别对准 ${v} 和 ${v+a} 厘米刻度。橡皮长多少厘米？`,`An eraser starts at ${v} cm and ends at ${v+a} cm on a ruler. Find its length in cm.`),
   t(`在尺子上从 ${v} 厘米处画到 ${v+a} 厘米处。这条线段长多少厘米？`,`A line goes from ${v} cm to ${v+a} cm on a ruler. How long is the line in cm?`)
  ],
  ()=>[
   t(`长方形贴纸长 ${m} 厘米，宽 ${b} 厘米。它的面积是多少平方厘米？`,`A sticker measures ${m} cm by ${b} cm. What area does it cover in cm²?`),
   t(`长方形纸片长 ${m} 厘米，宽 ${b} 厘米。用面积为一平方厘米的方格铺满它，需要多少个？`,`A piece of paper is ${m} cm long and ${b} cm wide. How many square centimeters cover it?`)
  ],
  ()=>[
   t(`长方形教室占地 ${m*z} 平方米，一条边为 ${z} 米。另一条边是多少米？`,`A rectangular classroom covers ${m*z} m² and one side is ${z} m. Find the other side in meters.`),
   t(`一块长方形草坪面积有 ${m*z} 平方米，其中一边为 ${z} 米。另一条边是多少米？`,`A rectangular lawn has an area of ${m*z} m² and one side measures ${z} m. How long is the other side in meters?`)
  ]
 ];
 const story=spec[1]%3;
 if(story&&spec[0]!==1)prompt=variants[spec[0]]()[story-1];
 values ||= [[a,b],null,[a,v],[v,v+a],[m,b],[m*z,z]][spec[0]];
 return {i,spec,values,prompt,ans,why,choices:shuffle([...new Set([ans,...alts])].slice(0,4),next)};
}
