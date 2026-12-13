const paths={
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 lab:'M8 3h8M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
 graph:'M4 20V11h3v9zM11 20V4h3v16zM18 20V8h3v12z',
 home:'m3 10 9-8 9 8v10H15v-6H9v6H3z',
 language:'M2 5h12M8 2v3M4 9q3 5 8 7M12 5q-2 8-9 12M12 21l5-13 5 13M14 17h6',
 person:'M2 20q1-6 7-6t7 6M9 3a4 4 0 1 0 .01 0M16 4q5 3 0 7M18 14q4 1 4 6',
 gear:'M9 4l.6-2h4.8l.6 2 2 1.2 2-.4 2.5 4-1.3 1.6v3l1.3 1.7-2.5 4-2-.4-2 1.2-.6 2H9.6L9 20l-2-1.2-2 .4-2.5-4 1.3-1.7v-3L2.5 9 5 5l2 .4z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 right:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',down:'m6 9 6 6 6-6',next:'m9 5 7 7-7 7',
 send:'M12 20V4M5 11l7-7 7 7',close:'m6 6 12 12M6 18 18 6',check:'m4 12 5 5L20 6',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 cloud:'M7 19a5 5 0 0 1-1-10 6.6 6.6 0 0 1 13 1 4.5 4.5 0 0 1-1 9H7m2-6 2 2 4-4',
 ruler:'M2 16 16 2l6 6L8 22Zm4-4 2 2m2-6 3 3m1-7 2 2',
 star:'M10 4q1 9 9 9-8 1-9 9-1-8-9-9 8 0 9-9ZM19 2v6m-3-3h6',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M1 12h2M21 12h2M12 21v2M4 4l1.5 1.5M18.5 18.5 20 20M4 20l1.5-1.5M18.5 5.5 20 4',
 chat:'M21 12a9 9 0 0 1-13 8l-6 1 2-5a9 9 0 1 1 17-4ZM8 12h.1m3.9 0h.1m3.9 0h.1'
};
const ic=(id,w=20)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
const art=(id,c='')=>`<svg class="${c}" viewBox="${id==='land'?'0 0 1120 284':id==='avatar'?'0 0 168 184':id==='sample'?'0 0 720 440':'0 0 200 128'}" aria-hidden="true"><use href="#${id}" width="100%" height="100%"/></svg>`;
const avatar=()=>`<span class="avatar">${art('avatar')}</span>`;
const btn=(txt,action,cls='primary')=>`<button class="${cls}" onclick="${action}">${txt}</button>`;
let page='home',lesson=0,quiz=null,noticeTimer;
function toast(s){$('toast').textContent=s;$('toast').className='show';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').className='',3600)}
function openBox(title,body,wide=false){
 const d=$('dialog');d.className=wide?'wide':'';
 d.innerHTML=`<div class="row"><h2>${title}</h2><button class="icon" aria-label="${t('关闭','Close')}" onclick="closeBox()">${ic('close')}</button></div>${body}`;
 if(!d.open)d.showModal();
 d.scrollTop=0;
}
function closeBox(){$('dialog').close()}
$('dialog').onclick=e=>{if(e.target!==e.currentTarget)return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeBox()};
function go(dest,i){closeBox();page=dest;if(i!=null)lesson=i;render();scrollTo(0,0)}
const heading=(title,desc)=>`<section class="heading"><h1>${title}</h1><p>${desc}</p></section>`;
function render(){
 observing?.disconnect();observing=null;
 document.documentElement.lang=en?'en':'zh-CN';
 let active=page==='paper'?'report':['quiz','lesson','result'].includes(page)?'courses':page;
 const tabs=[['home','home','学习首页','Home'],['courses','book','课程中心','Lessons'],['lab','lab','测量实验室','Measure'],['report','graph','学习报告','Progress']];
 $('top').innerHTML=`<div class="wrap header">
 <button class="brand" onclick="go('home')"><svg width="39" height="40" viewBox="0 0 42 42" fill="currentColor" aria-hidden="true"><path d="M2 18q10 0 17 7v15Q14 34 2 34Z"/><path d="M40 18Q30 18 23 25v15q6-6 17-6Z"/><path d="M21 21Q19 6 36 2q2 16-15 19" fill="#56ad53"/><path d="M18 20Q6 19 6 7q12 0 12 13" fill="#8bc254"/></svg>LightSeed</button>
 <nav>${tabs.map(([dest,icon,z,e])=>btn(ic(icon,18)+t(z,e),`go('${dest}')`,active===dest?'selected':'')).join('')}</nav>
 <div class="tools">${btn(ic('language')+t('中文','EN'),'switchLanguage()','lang')}<button class="icon" title="${t('设置','Settings')}" aria-label="${t('设置','Settings')}" onclick="settings()">${ic('gear',21)}</button>
 <button class="profile" onclick="profiles()" aria-label="${t('切换学生','Switch learner')}">${avatar()}<b>${who()}</b>${ic('down',15)}</button></div></div>`;
 $('root').innerHTML=`<div class="wrap main">${storageNotice()}${({home,courses,paper:paperPage,lesson:lessonPage,quiz:quizPage,result:resultPage,lab:labPage,report:reportPage,teacher:teacherPage}[page])()}
 <footer><span>${ic('cloud',17)} ${!canStore?t('当前只能临时保存','Session only'):t('学习记录保存在本机','Progress saved on this device')}</span>${btn(ic('person',17)+t('教师视图','Teacher view'),"go('teacher')",'link')}</footer></div>`;
 if(page==='lab')mountLab();
 if(page==='lesson')adjust(lesson);
 if($('messages'))$('messages').scrollTop=$('messages').scrollHeight;
}
function switchLanguage(){
 const draft=$('question')?.value;
 data.lang=en=1-en;save();chatReset();render();
 if(draft)$('question').value=draft;
}
function cards(){
 return `<div class="cards">${units().map(({title,tag},i)=>{
 const a=stats()[i];
 return `<button class="course" onclick="go('lesson',${i})">
 <span class="cover c${i}">${art('a'+i)}</span>
 <span class="coursebody"><small>${tag}</small><strong>${title}</strong><span class="tiny">${ic('clock',15)}${t('约 5 分钟','5 min')}<i></i>${t('4 道练习','4 questions')}</span>
 ${a.n?`<span class="track"><span style="width:${a.pct}%"></span></span><small>${t('掌握度估计','Est. mastery')} ${a.pct}%</small>`:`<span class="start">${t('开始学习','Start lesson')} ${ic('right',16)}</span>`}</span></button>`
 }).join('')}</div>`
}
function home(){
 const a=p().done,u=units()[weakest()],d=p().draft,open=reviewQueue();
 const line=d?resumeText(d):a?t('今天推荐学习「'+u.title+'」，一起进步吧。','Try '+u.title+' for your next step.'):t('用 6 道小题，找到适合你的学习起点。','Find your starting point with six quick questions.');
 const cta=d?t('继续练习','Resume'):a?t('学习推荐课程','Try this lesson'):t('开始学情小测','Take a quick quiz');
 return `<section class="hero">${art('land','land')}
 <div class="intro"><div class="eyebrow">${ic('sun',20)}${t('小学数学  ·  自主学习','PRIMARY MATH  ·  SELF-STUDY')}</div>
 <h1>${t('你好，','Hello, ')}${who()}${t('！','!')}</h1>
 <p>${line}</p>
 ${btn(cta+ic('right',19),d?'resume()':a?"go('lesson',weakest())":'start(-1)')}
 </div></section>
 <div class="dashboard"><section><div class="row rowtitle"><h2>${t('探索课程','Explore lessons')}</h2>${btn(t('全部课程','All lessons')+ic('next',16),"go('courses')",'link')}</div>${cards()}
 ${open.length?`<button class="labteaser revise" onclick="go('report');document.querySelector('.notebook').scrollIntoView()"><span class="labicon">${ic('book',24)}</span><span><b>${t('错题本','Mistake notebook')} · ${open.length}</b><small>${t('下一步，巩固','Practice next · ')}${skillName(open[0].code)}</small></span>${ic('right')}</button>`:''}
 <button class="labteaser" onclick="go('lab')"><span class="labicon">${ic('ruler',26)}</span><span><b>${t('测量实验室','Measurement lab')}</b><small>${t('用一张照片，量一量身边的物品。','Measure everyday objects from a photo.')}</small></span>${ic('right')}</button>
 </section>${tutor()}</div>`;
}
function resumeBanner(){
 return p().draft?`<button class="strip row resume" onclick="resume()"><b>${resumeText(p().draft)}</b>${ic('right')}</button>`:'';
}
function courses(){return heading(t('课程中心','Lessons'),t('选择一个单元学习，也可以先用 6 道题了解自己的掌握情况。','Choose a topic or start with a six-question check-up.'))+resumeBanner()+`<section class="strip row"><b>${ic('star')}${t('学情小测 · 3 个知识点','Quick quiz · 3 skills')}</b>${btn(t('开始小测','Start quiz')+ic('right'),'start(-1)')}</section>`+cards()}
function lessonPage(){
 let u=units()[lesson];
 return `<div class="dashboard"><section>${btn(ic('back')+t('全部课程','All lessons'),"go('courses')",'link')}
 <article class="panel reading"><div class="lessonicon c${lesson}">${art('a'+lesson)}</div><p class="label">${u.tag}</p><h1>${u.title}</h1><p>${u.lead}</p>${manipulative(lesson)}<blockquote>${u.rule} ${u.tip}</blockquote>
 <div class="actions">${btn(t('开始练习','Practice')+ic('right'),'start(lesson)')}${lesson!==0?btn(t('动手测量','Open lab'),"go('lab')",'secondary'):''}</div></article></section>${tutor()}</div>`
}
function reportPage(){
 const x=p();
 return heading(t('学习报告','Progress'),who()+t(' · 本机累计记录',' · On this device'))+
 `${resumeBanner()}<div class="metrics">${[[x.log.length,t('已答题目','Answers')],[score(),t('正确率','Accuracy')],[x.labs.length,t('测量记录','Measurements')]].map(([v,t])=>`<div class="panel"><small>${t}</small><h2>${v}</h2></div>`).join('')}</div>
 <section class="panel"><div class="row"><h2>${t('知识点掌握度','Skill estimates')}</h2>${btn(t('生成练习单','Worksheet')+ic('book',16),'newSheet()','secondary')}</div>
 ${stats().map(a=>`<div class="skill"><div class="row"><b>${units()[a.i].title}</b><span>${a.n?a.pct+'%':t('待测','Unassessed')}</span></div><div class="track"><span style="width:${a.pct}%"></span></div><small>${t('答对','Correct')} ${a.hits} / ${a.n}</small></div>`).join('')}
 <p class="muted">${t('每个单元分别估计掌握度。仅靠提示最多升到 60%。同类题独立答对两次后才可能加难。结果仅供参考。','Hints alone can raise a topic estimate to 60%. Harder problems require two independent successes on the same skill. Estimates are approximate.')}</p>
 ${btn(x.log.length?t('练习薄弱项','Practice next skill'):t('开始小测','Start quiz'),x.log.length?'start(weakest())':'start(-1)')}</section>
 ${learnerSummary(x)}
 ${notebook()}
 <section class="panel"><h2>${t('最近的测量','Recent measurements')}</h2>${x.labs.slice(-5).reverse().map(l=>`<div class="review row"><span>${new Date(l.at).toLocaleDateString()} · ${l.demo?t('示例','Sample'):t('照片','Photo')}</span><b>${l.cm} cm ${l.checked?'✓':''}</b></div>`).join('')||`<p>${t('还没有测量记录。','No measurements yet.')}</p>`}${x.labs.some(l=>l.checked)?`<small>✓ ${t('已完成毫米换算','Converted to millimeters')}</small><br>`:''}${btn(t('进入实验室','Go to lab')+ic('right'),"go('lab')",'link')}</section>`
}
function teacherPage(){
 return heading(t('教师视图','Teacher view'),t('仅汇总当前浏览器中的学习档案。共用设备请使用昵称，所有使用者都能查看。','Only profiles in this browser appear here. Use nicknames on shared devices. Anyone on this device can access this view.'))+
 `${groupReview()}
 <section class="panel"><div class="row"><h2>${t('学生档案','Learners')} · ${data.profiles.length}</h2>${btn(t('管理档案','Manage'),'profiles()','secondary')}</div>
 ${data.profiles.map((x,i)=>`<div class="row review"><div><b>${who(x)}</b><p>${x.log.length} ${t('题 · 正确率','answers · accuracy')} ${score(x)} · ${x.labs.length} ${t('次测量','measures')}</p><small>${topicLabels(x)} · ${goalText(x)}</small><br><small>${x.log.length?t('建议复习 ','Suggested: ')+units()[weakest(x)].title:t('建议先做学情小测','Start with the quiz')}</small></div>${btn(t('切换查看','Switch')+ic('next'),`choose(${i},'report')`,'link')}</div>`).join('')}</section>`
}
function groupReview(){
 const counts=Array(6).fill(0);
 for(const x of data.profiles)for(const item of reviewQueue(x))counts[item.code]++;
 const active=counts.map((count,code)=>({count,code})).filter(a=>a.count).sort((a,b)=>b.count-a.count);
 return active.length?`<section class="panel"><h2>${t('共同难点','Common difficulties')}</h2>
 <p class="muted">${t('按还需独立练习的学生人数排序。切换到个人报告可生成针对性练习单。','Ranked by learners still practicing. Open a profile for a tailored worksheet.')}</p>
 ${active.map(a=>`<div class="classSkill"><b>${skillName(a.code)}</b><span class="track"><span style="width:${100*a.count/data.profiles.length}%"></span></span><span>${a.count} / ${data.profiles.length}</span></div>`).join('')}</section>`:'';
}
function choose(i,to='home',persist=true){data.current=i;network=false;if(persist)save();chatReset();clearLab();quiz=null;sheet=[];exploration=defaults.map(pair=>pair.slice());go(to)}
function profiles(){
 openBox(t('学习档案','Learners'),`<p>${t('记录仅保存在当前浏览器中，请使用昵称。','Use nicknames. Records stay in this browser.')}</p>
 ${data.profiles.map((x,i)=>btn(avatar()+who(x)+(i===data.current?ic('check'):''),'choose('+i+')','list')).join('')}
 <div class="profile-prefs">${btn(who()+' · '+t('兴趣与目标','Interests & goals')+ic('next',16),'editProfile()','link')}<small>${topicLabels(p())} · ${goalText(p())}</small></div>
 <form class="field" onsubmit="addLearner(event)"><input id="nickname" required maxlength="10" placeholder="${t('新学生昵称','New nickname')}" aria-label="${t('昵称','Nickname')}"><button class="primary">${t('添加','Add')}</button></form>
 <div class="port"><b>${t('离线转移档案','Transfer offline')}</b><p>${t('包含当前昵称、兴趣、每日目标、学习进度和测量记录。明文文件，请妥善保管。','Contains this nickname, interests, goal, progress and measurements in plain text. Store privately.')}</p>
 <div class="actions">${btn(t('导出当前档案','Export profile'),'backup()','secondary')}
 <label class="upload">${t('导入新档案','Import profile')}<input id="profileFile" type="file" accept=".json,application/json" onchange="importProfile(this)"></label></div><small id="importStatus" role="status"></small></div>
 ${btn(ic('person')+t('教师视图','Teacher view'),"go('teacher')",'link')}`)
}
function addLearner(e){e.preventDefault();let name=$('nickname').value.trim();if(!name||nameTaken(name)){$('nickname').setCustomValidity(t('请换一个昵称','Choose a different nickname'));$('nickname').reportValidity();$('nickname').oninput=()=>$('nickname').setCustomValidity('');return}
 choose(data.profiles.push(learner(name))-1);toast(t('点击头像设置兴趣与目标','Open the profile to choose interests and a goal'))}
