// The optional network mode only works through the local Python server.
const server=location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname);
let chatController=null,network=false,pending=false,messages=[],generation=0;
function chatReset(){chatController?.abort();chatController=null;messages=[];generation++;pending=false}
const hints=()=>page==='lesson'?[
 ['1/3 + 1/6',t('什么是分母？','What is a denominator?')],
 [t('2米5厘米等于多少厘米？','2 m 5 cm to cm'),t('1厘米等于多少毫米？','1 cm to mm')],
 [t('长5厘米，宽3厘米，面积是多少？','Area of 5 cm x 3 cm'),t('什么是周长？','What is perimeter?')]
 ][lesson]:[t('分数是什么意思？','What is a fraction?'),t('1 米等于多少厘米？','How many cm in 1 m?'),t('长方形面积怎么算？','How do I find area?')];
function tutor(){
 return `<aside class="panel tutor"><div class="row"><div class="buddy">${avatar()}<div><h2>${t('微光老师','Seed Tutor')}</h2>
 <small><i></i>${network?t('AI 模型已开启','AI enabled'):t('离线辅导','Offline lessons')}</small></div></div>
 <button class="icon" aria-label="${t('辅导设置','Tutor settings')}" onclick="settings()">${ic('gear',19)}</button></div>
 <div id="messages" aria-live="polite"><div class="bubble">${t('你好呀！今天有什么数学问题想和我一起探索？','Hi! What math question would you like to explore today?')}</div>
 ${messages.map(m=>`<div class="bubble ${m.user?'mine':''}">${m.label?`<small>${esc(m.label)}</small>`:''}${esc(m.s)}</div>`).join('')}
 ${pending?`<div class="bubble">${t('正在思考…','Thinking…')}</div>`:''}</div>
 ${messages.length?btn(t('清空对话','Clear conversation'),'chatReset();refreshTutor(true)','link tiny'):`<div class="prompts">${hints().map((h,i)=>btn(ic('star',15)+h,'ask(hints()['+i+'])','prompt')).join('')}</div>`}
 <form class="field" onsubmit="event.preventDefault();ask($('question').value)"><input id="question" required maxlength="350" autocomplete="off" aria-label="${t('数学问题','Math question')}" placeholder="${t('输入你的数学问题…','Ask a math question…')}"><button class="primary" aria-label="${t('发送','Send')}" ${pending?'disabled':''}>${ic('send')}</button></form></aside>`
}
function retrieve(q){
 const groups=[/分数|分母|分子|饼|几份|几分|fraction|numerator|denominator|pizza|pie|slice|[/]/i,/厘米|毫米|长度|多少米|换算|单位|直尺|尺子|量|\bcm\b|\bmm\b|met(er|re)|ruler|length|measure|\d\s*米/i,/面积|正方形|长方形|矩形|周长|方格|平方|perimeter|rectangle|square|area/i];
 const rank=units().map((u,i)=>({i,u,v:(groups[i].test(q)?10:0)+(q.includes(u.title)?5:0)}));
 if(/面积|周长|长方形|矩形|perimeter|area|rectangle/i.test(q))rank[2].v+=3;
 const hit=rank.sort((a,b)=>b.v-a.v)[0];return hit.v?hit.u:null;
}
// A few transparent, deterministic worked examples are available without a model.
function workedExample(raw){
 const q=raw.trim().toLowerCase().normalize('NFKC').replace(/[？?。!]$/,'').trim();
 const convert=q.match(/^(?:how many (millimeters?|centimeters?|meters?|mm|cm|m) (?:are )?in )?(\d{1,6}(?:\.\d{1,4})?)\s*(毫米|厘米|米|mm|cm|m)(?:\s*(?:等于|是|有|换成|换算成|=|in|to)\s*(?:多少|几)?\s*(毫米|厘米|米|mm|cm|m))?$/);
 if(convert && !!convert[1]!==!!convert[4]){
 const unit=x=>x.replace(/^millimeters?$|^毫米$/,'mm').replace(/^centimeters?$|^厘米$/,'cm').replace(/^meters?$|^米$/,'m');
 const a=unit(convert[3]),b=unit(convert[1]||convert[4]);
 const scale={mm:1,cm:10,m:1000},factor=scale[a]/scale[b];
 const decimal=x=>x.toFixed(7).replace(/\.?0+$/,'');
 const n=decimal(Number(convert[2])),result=decimal(Number(n)*factor);
 if(a===b)return n+' '+a+' = '+n+' '+b;
 return n+' '+a+' = '+result+' '+b+'\n'+(factor>=1?'1 '+a+' = '+factor+' '+b+' → '+n+' × '+factor:'1 '+b+' = '+1/factor+' '+a+' → '+n+' ÷ '+1/factor)+' = '+result;
 }
 const mixed=q.match(/^(\d{1,5})\s*(?:米|m)\s*(?:and\s+|零\s*)?(\d{1,4})\s*(?:厘米|cm)\s*(?:等于|是|=|in|to|换成)\s*(?:多少|几)?\s*(毫米|厘米|米|mm|cm|m)$/);
 if(mixed){
   const [,a,b,u]=mixed,cm=Number(a)*100+Number(b);
   const more=/^(米|m)$/.test(u)?' = '+cm/100+' m':/^(毫米|mm)$/.test(u)?' = '+cm*10+' mm':'';
   return t('先把米换成厘米，再相加。','Convert meters to centimeters, then add.')+'\n'+a+' × 100 + '+b+' = '+cm+' cm'+more;
 }
 const compare=q.match(/^(\d{1,3})\s*\/\s*(\d{1,3})\s*(?:和|与|vs\.?|or|[?<>])\s*(\d{1,3})\s*\/\s*(\d{1,3})\s*(?:哪个大|谁大|谁更大|哪个更大|比较大小)?$/);
 if(compare){
   const [a,b,c,d]=compare.slice(1).map(Number);
   if(!b||!d)return t('分母不能为 0。','A denominator cannot be zero.');
   const sign=a*d===c*b?'=':a*d>c*b?'>':'<';
   return t('先通分，再比较分子。','Compare the numerators over a common denominator.')+
    '\n'+a+'/'+b+' = '+a*d+'/'+(b*d)+'\n'+c+'/'+d+' = '+c*b+'/'+(b*d)+'\n'+a+'/'+b+' '+sign+' '+c+'/'+d;
 }
 const area=q.match(/^(?:(?:长方形)?长|area of |perimeter of )\s*(\d{1,4})\s*(厘米|毫米|米|cm|mm|m)\s*[,，]?\s*(?:宽|x|×|\*)\s*(\d{1,4})\s*(厘米|毫米|米|cm|mm|m)\s*[,，]?\s*(?:求?(?:面积|周长)(?:是?多少|是多大)?|area|perimeter)?$/);
 if(area){
   const [,a,u,b,v]=area;
   const unit=x=>({米:'m',厘米:'cm',毫米:'mm'}[x]||x);
   if(!Number(a)||!Number(b))return t('长和宽都需要大于零。','Both sides must be positive.');
   if(unit(u)!==unit(v))return t('两个单位不同，请先把长和宽换成相同单位。','Convert both sides to the same unit first.');
   if((/周长|perimeter/.test(q))&&(/面积|area/.test(q)))return '';
   if(/周长|perimeter/.test(q)){
     return t('长方形周长 = (长 + 宽) × 2。','Perimeter = (length + width) × 2.')+
       '\n('+a+' + '+b+') × 2 = '+(2*(Number(a)+Number(b)))+' '+unit(u);
   }
   return t('长方形面积 = 长 × 宽。','Area = length × width.')+'\n'+a+' × '+b+' = '+(a*b)+' '+unit(u)+'²';
 }
 const frac=q.match(/^(\d{1,3})\s*\/\s*(\d{1,3})\s*([+\-−])\s*(\d{1,3})\s*\/\s*(\d{1,3})\s*(?:=|等于多少)?$/);
 if(frac){
   const a=Number(frac[1]),b=Number(frac[2]),c=Number(frac[4]),d=Number(frac[5]),op=frac[3];
   if(!b||!d)return t('分母不能为 0。请先检查等分的份数。','A denominator cannot be zero. Check the number of parts.');
   const gcd=(x,y)=>y?gcd(y,x%y):x;
   const den=b*d/gcd(b,d),left=a*(den/b),right=c*(den/d),n=op==='+'?left+right:left-right;
   const factor=gcd(Math.abs(n),den);
   const lead=b===d?t('同分母分数相加减，分母保持不变。','Keep the common denominator. Combine the numerators.'):
     t('先通分。分母的最小公倍数是 ','Use a common denominator. The least common multiple is ')+den+
     '\n'+a+'/'+b+' = '+left+'/'+den+'\n'+c+'/'+d+' = '+right+'/'+den;
   const answer=den===factor?String(n/factor):(n/factor)+'/'+(den/factor);
   const raw=n+'/'+den;
   return lead+'\n('+left+' '+op+' '+right+') / '+den+' = '+raw+(raw===answer?'':' = '+answer);
 }
 return '';
}
// Repaint only the tutor. Keep drafts typed during a slow model response.
function refreshTutor(sent=false){
 const panel=document.querySelector('aside.tutor');
 if(!panel)return;
 const input=$('question'),draft=sent?'':input.value;
 const focused=input===document.activeElement;
 const cursor=input.selectionStart;
 panel.outerHTML=tutor();
 $('messages').scrollTop=$('messages').scrollHeight;
 const next=$('question');next.value=draft;
 if(focused||sent){
   next.focus({preventScroll:true});
   if(!sent)next.setSelectionRange(cursor,cursor);
 }
}
async function ask(txt){
 const q=txt.trim();if(pending||!q)return;
 const u=retrieve(q),g=generation;
 const worked=workedExample(q);
 const fallback=worked?{label:t('本地计算','Offline calculation'),s:worked}:{label:t('本地课程','Local lesson')+(u?' · '+u.title:''),s:u?[u.rule,u.lead,u.tip].join('\n'):t('目前离线课程覆盖分数、长度换算和长方形面积。试试输入“1/3 + 1/6”或“长5厘米，宽3厘米，面积是多少？”','Offline topics include fractions, length and area. Try “1/4 + 2/4” or “2 m to cm”.')};
 // Keep the last twenty exchanges on this shared device.
 if(messages.length>=40)messages.splice(0,messages.length-38);
 messages.push({s:q,user:true});
 if(!network){messages.push(fallback);refreshTutor(true);return}
 pending=true;refreshTutor(true);
 const controller=chatController=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),32000);
 try{
 const res=await fetch('/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,english:!!en,context:u?[u.rule,u.lead,u.tip].join(' '):''}),signal:controller.signal});
 if(!res.ok)throw Error();let result=await res.json();if(g!==generation)return;
 if(typeof result.answer!=='string'||!result.answer.trim())throw Error();
 messages.push({label:t('AI 生成 · 请核对','AI answer · Check the result'),s:result.answer});
 }catch{if(g!==generation)return;messages.push({...fallback,label:t('连接失败，已改用本地课程','Connection failed · Offline lesson')});network=false}
 finally{clearTimeout(timeout);if(chatController===controller)chatController=null}
 if(g===generation){pending=false;refreshTutor()}
}
function settings(){
 openBox(t('学习设置','Settings'),`<h3>${t('辅导方式','Tutoring mode')}</h3>
 <p>${t('离线模式按关键词查找内置数学讲解，不会调用大模型。','Offline mode finds matching explanations in the built-in lessons. It does not call a model.')}</p>
 <label class="toggle"><input type="checkbox" id="online" ${network?'checked':''} ${server?'':'disabled'}>${t('开启已配置的 AI 服务','Use the configured AI service')}</label>
 <p class="muted">${!server?t('双击版仅支持离线模式。要使用模型，请按 README 配置 .env 后运行启动脚本。','The standalone file works offline only. To connect a model, set up .env and start the local server as described in README.'):t('请由成人配置 .env。开启后将当前问题和匹配的教材发送给所选模型，云端可能收费。请勿输入个人信息。','An adult should configure .env. Enabling AI sends each question and matched lesson to that model. Cloud charges may apply. Avoid personal details.')}</p>
 <div id="configState" role="status"></div>
 <div class="actions">${btn(t('保存设置','Save settings'),'applyMode()')}${btn(t('清空当前学习记录','Clear my progress'),'erase()','secondary')}</div>`)
}
async function applyMode(){
 const control=$('online'),on=control.checked,version=generation;
 const valid=()=>control.isConnected&&$('dialog').open&&version===generation&&control.checked===on;
 if(on){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4500);
 try{let res=await fetch('/status',{signal:controller.signal});if(!res.ok||!(await res.json()).ready)throw Error()}
 catch{if(!valid())return;$('configState').textContent=t('还未配置模型。请查看 README 并重启本地服务。','Model not configured. Check README and restart the local server.');return}
 finally{clearTimeout(timer)}
 }
 if(!valid())return;
 network=on;chatReset();closeBox();render();toast(t('设置已保存','Settings saved'))
}
function erase(){if(confirm(t('清空当前档案的答题、测量和聊天记录？','Clear answers, measurements and chat for this learner?'))){data.profiles[data.current]={...learner(p().name),interests:p().interests,goal:p().goal};choose(data.current)}}
