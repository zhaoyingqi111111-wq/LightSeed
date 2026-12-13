// These interactives use only vector geometry and native range inputs.
const defaults=[[4,3],[2,7],[5,3]];
let exploration=defaults.map(pair=>pair.slice());
function diagram(i,a,b){
 const text=(x,y,s,size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214d42" font-size="${size}" font-weight="600">${s}</text>`;
 let drawing='';
 if(i===0){
   const vertex=k=>[104+65*Math.sin(2*Math.PI*k/a),85-65*Math.cos(2*Math.PI*k/a)].join(' ');
   for(let k=0;k<a;k++){
     drawing+=`<path d="M104 85 L${vertex(k)} A65 65 0 0 1 ${vertex(k+1)} Z" fill="${k<b?'#ef9141':'#ffe4ae'}" stroke="#fff" stroke-width="3"/>`;
   }
   drawing+=text(245,71,b,34)+text(245,123,a,34)+'<path d="M216 84h58" stroke="#376855" stroke-width="3" stroke-linecap="round"/>';
 }else if(i===1){
   drawing='<rect x="10" y="92" width="320" height="56" rx="7" fill="#ffe7a7"/>';
   const end=Math.max(12,b),scale=300/end;
   for(let k=0;k<=end*10;k++){
     const x=20+scale*k/10;
     drawing+=`<path d="M${x} 92v${k%10?(k%5?9:16):24}" stroke="#896435" stroke-width="1.5"/>`;
     if(!(k%10))drawing+=text(x,136,k/10,end>14?11:13);
   }
   const x=a*scale+20,w=(b-a)*scale;
   drawing+=`<path d="M${x} 88V39h${w}v49" fill="none" stroke="#26946f" stroke-dasharray="4 3" stroke-width="2"/><path d="M${x} 57h${w-15}l15 10 -15 10H${x}Z" fill="#ffc489"/><rect x="${x}" y="57" width="${w-15}" height="20" fill="#4597ba"/><path d="M${x+w} 67l-7 -5v10Z" fill="#20475a"/>`+text(x+w/2,27,(b-a)+' cm');
 }else{
   const size=Math.min(32,254/a,121/b),x=175-a*size/2,y=96-b*size/2;
   for(let r=0;r<b;r++)for(let c=0;c<a;c++){
     drawing+=`<rect x="${x+c*size}" y="${y+r*size}" width="${size-1.4}" height="${size-1.4}" rx="2" fill="${r%2?'#8872cc':'#a994e6'}"/>`;
   }
   drawing+=text(175,y-12,a+' cm')+text(x-24,100,b+' cm',13);
 }
 return `<svg viewBox="0 0 340 170" aria-hidden="true">${drawing}</svg>`;
}
function controls(i){
 return [
  [t('平均分成','Equal slices'),t('取出','Slices taken'),2,10],
  [t('起点 (cm)','Start (cm)'),t('终点 (cm)','End (cm)'),0,8],
  [t('长 (cm)','Length (cm)'),t('宽 (cm)','Width (cm)'),1,10]
 ][i];
}
function manipulative(i){
 const [first,second,min,max]=controls(i);
 const [a,b]=exploration[i];
 const inputs=[first,second].map((name,j)=>`<label><span>${name}<strong id="reading${j}"></strong></span>
 <input type="range" id="slide${j}" min="${j?(i===0?0:1):min}" max="${j?12:max}" value="${j?b:a}" oninput="adjust(${i})"></label>`).join('');
 return `<section class="sandbox c${i}"><div class="row"><b>${ic('star',17)}${t('动手试一试','Try it yourself')}</b>${btn(t('重置','Reset'),'resetExplore('+i+')','link')}</div>
 <div class="experiment"><div id="diagram"></div><div>${inputs}</div></div>
 <div class="challenge" aria-live="polite"><strong id="equation"></strong><span id="goal"></span></div></section>`;
}
function resetExplore(i){
 // Update the dependent limits before the browser clamps the second value.
 $('slide0').value=defaults[i][0];adjust(i,defaults[i][1]);
}
function adjust(i,resetTo){
 const a=Number($('slide0').value),second=$('slide1');
 second.min=i===1?a+1:i===0?0:1;
 second.max=[a,12,8][i];
 if(resetTo!==undefined)second.value=resetTo;
 const b=Number(second.value);
 exploration[i]=[a,b];
 $('reading0').textContent=a;$('reading1').textContent=b;
 $('diagram').innerHTML=diagram(i,a,b);
 $('equation').textContent=[b+'/'+a,b+' − '+a+' = '+(b-a)+' cm',a+' × '+b+' = '+a*b+' cm²'][i];
 const solved=[a===3&&b===2,b-a===6,a*b===24][i];
 const goal=[t('分成 3 份，取出 2 份。','Take 2 of 3 equal slices.'),t('让铅笔长 6 厘米。','Make the pencil 6 cm long.'),t('搭出面积为 24 cm² 的长方形。','Build a rectangle of 24 cm².')][i];
 $('goal').textContent=solved?t('✓ 挑战成功！','✓ Challenge complete!'):t('挑战 · ','Goal · ')+goal;
 $('goal').classList.toggle('solved',solved);
}

// Paper practice for classes with fewer devices than learners.
let sheet=[],withAnswers=false,focused=false;
function newSheet(targeted=true,answers=false){
 const queue=reviewQueue().map(r=>r.code);
 focused=targeted&&queue.length>0;
 const focus=focused?queue:[0,1,2,3,4,5];
 const avoid=new Set();
 sheet=Array.from({length:6},(_,i)=>{
   const code=focus[i%focus.length];
   return freshRow(code,advanced(code),avoid);
 });
 withAnswers=answers;go('paper');
}
function paperPage(){
 const rows=sheet.map(restoreQuestion);
 const title=focused?t('错题专项练习','Targeted practice'):t('数学综合练习','Mixed practice');
 return `<section class="paperTools row">${btn(ic('back')+t('学习报告','Progress'),"go('report')",'link')}
 <div class="actions">${reviewQueue().length?btn(focused?t('改为综合练习','Use mixed practice'):t('改为错题专项','Focus on mistakes'),'newSheet(!focused,withAnswers)','link'):''}<label class="toggle"><input type="checkbox" ${withAnswers?'checked':''} onchange="withAnswers=this.checked;$('solutions').hidden=!withAnswers">${t('附上答案页','Include answer key')}</label>
 ${btn(t('换一组','Refresh'),'newSheet(focused,withAnswers)','secondary')}${btn(t('打印 / 存为 PDF','Print / Save PDF'),'window.print()')}</div></section>
 <article class="panel sheet"><div class="row"><h2>LightSeed · ${title}</h2><small>${t('姓名','Name')} __________</small></div>
 ${rows.map((q,i)=>`<div class="exercise"><b>${i+1}. ${q.prompt}</b><div>${q.choices.map((v,j)=>`<span>${'ABCD'[j]}. ${v}</span>`).join('')}</div></div>`).join('')}</article>
 <article id="solutions" class="panel sheet" ${withAnswers?'':'hidden'}><h2>${t('答案与解析','Answer key')}</h2>
 ${rows.map((q,i)=>`<div class="exercise"><b>${i+1}. ${'ABCD'[q.choices.indexOf(q.ans)]}. ${q.ans} · ${skillName(q.spec[0])}</b><p>${q.why}</p></div>`).join('')}</article>`;
}
