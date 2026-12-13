// Keep the original storage key so profiles from the first version are preserved.
// Saved questions contain a numeric seed and option index, never HTML or uploaded photos.
const storageKey='lightseed-math-v1';
const learner=(name='')=>({name,interests:[],goal:0,log:[],labs:[],done:false,draft:null});
const validTheme=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(themes,id);
const storyOf=r=>validTheme(r.theme)?{theme:r.theme}:{};
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const validSpec=s=>Array.isArray(s)&&s.length===3&&integer(s[0],0,5)&&integer(s[1],1,4294967295)&&integer(s[2],0,1);
function validDraft(d) {
 if(!d)return null;
 if(!integer(d.unit,-2,2)||!Array.isArray(d.list)||!d.list.length||d.list.length>6||
    !d.list.every(c=>integer(c,0,5))||!Array.isArray(d.rows)||!d.rows.length||d.rows.length>d.list.length)
   throw Error('Bad practice');
 const rows=d.rows.map((r,i)=>{
   if(!validSpec(r.spec)||r.spec[0]!==d.list[i]||!integer(r.pick,i===d.rows.length-1?-1:0,3))
     throw Error('Bad response');
   return {spec:r.spec,pick:r.pick,hint:r.hint===true,...storyOf(r)};
 });
 return {unit:d.unit,list:d.list,rows};
}
function validateProfile(x,checkAnswers=false){
 if(typeof x.name!=='string'||x.name.length>10||!Array.isArray(x.log)||!Array.isArray(x.labs))
   throw Error('Bad learner');
 const at=v=>{if(!integer(v,0,8640000000000000))throw Error('Bad date');return v};
 const log=x.log.map(r=>{
   if(!integer(r.i,0,2)||typeof r.ok!=='boolean')throw Error('Bad result');
   const row={i:r.i,ok:r.ok,at:at(r.at)};
   if(r.spec!=null){
     if(!validSpec(r.spec)||Math.floor(r.spec[0]/2)!==r.i||!integer(r.pick,0,3))throw Error('Bad item');
     Object.assign(row,{spec:r.spec,pick:r.pick,hint:r.hint===true,...storyOf(r)});
     if(checkAnswers){
       const q=restoreQuestion(row);
       if(row.ok!==(q.pick===q.ans))throw Error('Inconsistent answer');
     }
   }
   return row;
 });
 const labs=x.labs.map(l=>{
   if(!['string','number'].includes(typeof l.cm)||!(Number(l.cm)>=.1&&Number.isFinite(Number(l.cm))))throw Error('Bad measurement');
   return {cm:Number(l.cm).toFixed(1),at:at(l.at),demo:l.demo===true,checked:l.checked===true};
 });
 const interests=Array.isArray(x.interests)?[...new Set(x.interests.filter(validTheme))]:[];
 const goal=[4,6,10].includes(x.goal)?x.goal:0;
 return {name:x.name,log,labs,interests,goal,done:x.done===true,draft:validDraft(x.draft)};
}
function loadProfiles(raw){
 const d=JSON.parse(raw);
 if(!Array.isArray(d.profiles)||!integer(d.current,0,d.profiles.length-1))throw Error('Bad data');
 return {lang:d.lang===1?1:0,current:d.current,profiles:d.profiles.map(x=>validateProfile(x))};
}
let canStore=true,storageIssue='',lastSaved=null,data;
try {
 lastSaved=localStorage.getItem(storageKey);
 if(lastSaved!==null)data=loadProfiles(lastSaved);
}catch{
 canStore=false;storageIssue=lastSaved===null?'unavailable':'invalid';
}
data ||= {lang:0,current:0,profiles:[learner()]};
let en=data.lang;
function save(){
 if(storageIssue==='invalid'||storageIssue==='conflict')return false;
 try{
   if(localStorage.getItem(storageKey)!==lastSaved){
     storageIssue='conflict';canStore=false;return false;
   }
   const next=JSON.stringify(data);
   localStorage.setItem(storageKey,next);
   lastSaved=next;canStore=true;storageIssue='';return true;
 }catch{storageIssue='unavailable';canStore=false;return false}
}
function storageNotice(){
 if(canStore)return '';
 const reason=storageIssue==='conflict'?t('其他页面已更新学习记录。请备份本页档案后刷新。','Progress changed in another tab. Back up this profile and reload.'):
   storageIssue==='invalid'?t('旧档案无法读取，已保留原数据。','Could not read the stored profiles. Original data preserved.'):
   t('浏览器存储不可用或已满。','Storage is unavailable or full.');
 return `<aside role="alert" class="notice">${reason} ${t('当前更改仅临时保留在本页。','New changes are temporary.')} ${btn(t('备份档案','Back up'),'backup()','link')}</aside>`;
}
function backup(){
 const a=document.createElement('a');
 const file=JSON.stringify({app:'LightSeed',version:2,profile:p()});
 a.href=URL.createObjectURL(new Blob([file],{type:'application/json'}));
 a.download='LightSeed-'+new Date().toISOString().slice(0,10)+'.json';
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function nameTaken(name){
 return data.profiles.some(y=>y.name?y.name===name:['小禾','Mia'].includes(name));
}
function readBackup(text){
 const file=JSON.parse(text);
 if(file.app!=='LightSeed'||file.version!==2)throw Error('Unsupported file');
 const x=validateProfile(file.profile,true);
 const orig=x.name||t('小禾','Mia');
 let name=orig,n=1;
 while(nameTaken(name)){
   const end='·'+(++n);
   name=orig.slice(0,10-end.length)+end;
 }
 x.name=name;
 return x;
}
async function importProfile(input){
 const file=input.files[0],msg=$('importStatus');
 if(!file)return;
 try{
   if(file.size>5*1024*1024)throw Error('Too big');
   const x=readBackup(await file.text());
   if(!input.isConnected||!$('dialog').open)return;
   if(!confirm(t('作为新档案导入「'+x.name+'」？原档案将保留。','Import '+x.name+' as a new learner? Existing profiles will be kept.')))return;
   const previous=data.current;
   data.current=data.profiles.push(x)-1;
   if(!save()){
     // Roll back before offering an explicitly temporary session.
     data.profiles.pop();data.current=previous;
     render();
     const reason=storageIssue==='conflict'?t('其他页面已更新记录。','Another tab changed the records.'):
       t('无法保存到本机，请保留原备份。','Cannot save on this device. Keep the original backup.');
     if(!confirm(reason+t('仅在当前页面临时导入吗？取消将保留原档案。',' Import only for this session? Cancel to keep the current profiles.'))){
       msg.textContent=reason+t(' 未导入。',' Import cancelled.');return;
     }
     data.current=data.profiles.push(x)-1;
   }
   choose(data.current,'home',false);
 }catch{msg.textContent=t('无法导入，请选择不超过 5 MB 的微光学堂档案。','Choose a valid LightSeed profile up to 5 MB.')}
 finally{input.value=''}
}
