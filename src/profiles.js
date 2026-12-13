// Only store preset identifiers. Report dates follow the device's local calendar.
function topicLabels(x){
 return x.interests.map(id=>t(...themes[id])).join(t('、',', '))||t('通用题目','General practice');
}
function dailyProgress(x,now=new Date()){
 const day=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
 const end=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1).getTime();
 let n=0;
 for(const row of x.log)if(row.at>=day&&row.at<end)n++;
 return n;
}
function goalText(x){
 if(!x.goal)return t('未设每日目标','No daily goal');
 const count=dailyProgress(x);
 return t('今日 ','Today ')+count+' / '+x.goal+t(' 题',' questions')+(count>=x.goal?' ✓':'');
}
function editProfile(){
 const x=p();
 openBox(t('兴趣与目标','Interests & goals'),`<form id="preferences" onsubmit="saveProfile(event)">
 <label class="learner-name">${t('学习昵称','Nickname')}<input id="editName" maxlength="10" value="${esc(x.name)}" placeholder="${who(x)}" ${x.name?'required':''} oninput="this.setCustomValidity('')"></label>
 <fieldset><legend>${t('我感兴趣的主题','My interests')}</legend>
 <div class="topics">${Object.entries(themes).map(([id,labels])=>`<label><input type="checkbox" name="interest" value="${id}" ${x.interests.includes(id)?'checked':''}>${t(...labels)}</label>`).join('')}</div>
 <small>${t('可以多选。新题会融入这些主题，原有错题和答题记录保持不变。','Pick any topics for new questions. Previous questions and answers stay the same.')}</small></fieldset>
 <fieldset><legend>${t('每天练几题？','Daily practice goal')}</legend>
 <div class="topics">${[0,4,6,10].map(n=>`<label><input type="radio" name="goal" value="${n}" ${x.goal===n?'checked':''}>${n?n+t(' 题',' questions'):t('不设目标','None')}</label>`).join('')}</div></fieldset>
 <p class="muted">${t('同一浏览器里的其他人能看到档案，请用昵称。','Profiles are visible to others in this browser. Use a nickname.')}</p>
 <button class="primary">${t('保存档案','Save profile')}</button></form>`);
}
function saveProfile(e){
 e.preventDefault();
 const input=$('editName'),name=input.value.trim(),x=p();
 if((x.name&&!name)||(name!==x.name&&nameTaken(name))){
   input.setCustomValidity(t('请换一个昵称','Choose another nickname'));input.reportValidity();return;
 }
 const values=new FormData(e.currentTarget);
 x.name=name;x.interests=values.getAll('interest');x.goal=Number(values.get('goal'));
 const persisted=save();
 closeBox();render();
 toast(persisted?t('已保存，新题将使用你的兴趣主题','Saved. New questions will use your interests.'):t('本次修改仅临时保留','Changes are temporary'));
}
function learnerSummary(x){
 return `<section class="panel personal"><div class="row"><h2>${t('我的学习计划','My learning plan')}</h2>
 ${btn(t('兴趣与目标','Interests & goals'),'editProfile()','link')}</div>
 <div class="plan-info"><b>${topicLabels(x)}</b><span>${goalText(x)}</span></div>
 ${x.goal?`<div class="track"><span style="width:${Math.min(100,100*dailyProgress(x)/x.goal)}%"></span></div>`:''}
 <div class="plan-skills">${summary(x).skills.map((s,i)=>`<div>${skillName(i)}<strong>${s.n?s.hits+' / '+s.n:'—'}</strong></div>`).join('')}</div>
 <small>${t('按题型显示答对题数 / 已答题数，横线表示尚未记录。','Each skill shows correct answers / attempts. A dash means no attempts yet.')}</small></section>`;
}
