const fresh=()=>[[86,190],[246,190],[340,32],[640,32]];
let lastMeasurement=null,observing=null;
let points=fresh(),ref='8',photo='',selected=0,placed=4;
function clearLab(){lastMeasurement=null;if(photo)URL.revokeObjectURL(photo);photo='';placed=4;ref='8';points=fresh();selected=0}
function lengthOf(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
function measured(){
 if(placed<4||!(Number(ref)>=.01&&Number(ref)<=10000))return null;
 let [a,b,c,d]=points,base=lengthOf(a,b);
 if(base<12||lengthOf(c,d)<4)return null;
 // Round the estimate once, to the nearest millimeter (decimal half up).
 const mm=lengthOf(c,d)*Number(ref)*10/base;
 const result=(Math.round(mm+Number.EPSILON*mm*2)/10).toFixed(1);
 return Number(result)>0?result:null;
}
function labPage(){
 return heading(t('测量实验室','Measurement lab'),t('用已知长度当尺子。照片只在本机处理，不上传，也不保存。','Use a known length as your ruler. Images stay on this device and are never saved.'))+
 `<div class="labgrid"><section class="panel"><div class="row"><h2>${photo?t('我的照片','My photo'):t('示例 · 量出笔记本的宽','Sample · Notebook width')}</h2>${btn(t('还原示例','Reset sample'),'clearLab();render()','link')}</div>
 <div id="board">${photo?`<img alt="${t('待测物品','Object')}" src="${photo}" id="picture">`:art('sample')}
 <svg id="overlay" viewBox="0 0 720 440" preserveAspectRatio="none"></svg></div>
 <div class="actions"><label class="upload">${t('选择照片或拍照','Choose or take photo')}<input type="file" id="photo" accept="image/jpeg,image/png,image/webp" onchange="loadPhoto(this)"></label>${btn(t('重标四个点','Mark points again'),'restartPoints()','secondary')}</div>
 <p class="muted">${t('垂直俯拍，让参照物和被测物在同一平面。避免包含人脸或个人信息。结果仅供数学练习。','Shoot straight down. Keep both items on one flat surface. Leave out faces and personal details. Estimates are for practice only.')}</p></section>
 <section class="panel steps"><div class="pointLabel"><b>1</b>${t('标出参照物两端','Mark reference ends')}</div>
 <p>${t('用橙色的 A、B 标记已知长度。','Place orange marks A and B on a known length.')}</p>
 <label class="measure">${t('实际长度','Actual length')} <input id="ref" type="number" min="0.01" max="10000" step="any" value="${esc(ref)}" oninput="ref=this.value;drawMarks()"> cm</label>
 <div class="pointLabel green"><b>2</b>${t('标出物品两端','Mark the object')}</div><p>${t('绿色的 C、D 之间就是要测的距离。','The green segment C–D is the length to find.')}</p>
 <div id="tools" class="actions">${['A','B','C','D'].map((n,i)=>btn(n,'selectPoint('+i+')','mark')).join('')}</div><small id="help"></small>
 <div class="value" aria-live="polite"><small>${t('估算长度','Estimated length')}</small><h1 id="output"></h1><small id="formula"></small></div>
 <button class="primary" id="saveLab" onclick="saveMeasure()">${ic('check',18)}${t('记录并挑战','Save & practice')}</button>
 </section></div>`
}
function loadPhoto(input){
 const f=input.files[0];if(!f)return;
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>15*1024*1024){toast(t('请选择 15 MB 内的 JPG、PNG 或 WebP 图片。','Choose a JPG, PNG or WebP up to 15 MB.'));return}
 const url=URL.createObjectURL(f),tmp=new Image();
 input.value='';
 input.dataset.photo=url;
 tmp.onload=()=>{if(!input.isConnected||input.dataset.photo!==url){URL.revokeObjectURL(url);return}clearLab();photo=url;placed=0;points=[];ref='';render()};
 tmp.onerror=()=>{URL.revokeObjectURL(url);toast(t('无法读取图片，请换一张。','Cannot read that image.'))};tmp.src=url
}
function restartPoints(){points=[];placed=0;selected=0;drawMarks()}
function selectPoint(i){if(i<=placed)selected=i;drawMarks()}
function mountLab(){
 const o=$('overlay');let drag=null,frame=0;
 if(typeof ResizeObserver==='function'){
   observing=new ResizeObserver(()=>{if(o.isConnected)drawMarks()});
   observing.observe(o);
 }
 if(photo){
 const pic=$('picture'),sync=()=>{if(pic.isConnected)drawMarks()};pic.onload=sync;if(pic.complete)sync()
 }
 // Track a drag relative to its grab point. Tapping a handle must not shift it.
 function move(e){
   const {bounds:b,h,index,dx,dy}=drag;
   points[index]=[Math.min(720,Math.max(0,(e.clientX-b.left)*720/b.width+dx)),
     Math.min(h,Math.max(0,(e.clientY-b.top)*h/b.height+dy))];
   placed=points.length;
 }
 o.onpointerdown=e=>{
   if(drag||!e.isPrimary||e.button!==0)return;
   const bounds=o.getBoundingClientRect(),h=height();
   if(!bounds.width||!bounds.height)return;
   const hit=placed===4?e.target.getAttribute('data-i'):null;
   if(placed===4&&hit===null)return;
   e.preventDefault();o.setPointerCapture(e.pointerId);
   if(hit!==null)selected=Number(hit);
   const dx=hit===null?0:points[selected][0]-(e.clientX-bounds.left)*720/bounds.width;
   const dy=hit===null?0:points[selected][1]-(e.clientY-bounds.top)*h/bounds.height;
   drag={id:e.pointerId,index:selected,bounds,h,dx,dy};
   if(hit===null)move(e);
   drawMarks();
 };
 o.onpointermove=e=>{
   if(e.pointerId!==drag?.id)return;
   move(e);
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(o.isConnected)drawMarks()});
 };
 function finish(e){
   if(e.pointerId!==drag?.id)return;
   cancelAnimationFrame(frame);frame=0;drag=null;
   if(placed<4)selected=placed;
   drawMarks();
   if($('tools').contains(document.activeElement))$('tools').children[selected].focus({preventScroll:true});
 }
 o.onpointerup=o.onpointercancel=o.onlostpointercapture=finish;
 $('tools').addEventListener('focusin',e=>{
   const i=[...$('tools').children].indexOf(e.target);
   if(i>=0&&i<=placed&&i!==selected)selectPoint(i);
 });
 $('tools').onkeydown=e=>{
 const dir={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(!dir||!points[selected])return;e.preventDefault();
 points[selected]=points[selected].map((v,k)=>Math.min(k?height():720,Math.max(0,v+dir[k]*(e.shiftKey?10:1))));drawMarks()};
 drawMarks()
}
function height(){let img=$('picture');return img?.naturalWidth?720*img.naturalHeight/img.naturalWidth:440}
function drawMarks(){
 const o=$('overlay');o.setAttribute('viewBox','0 0 720 '+height());
 let lines='',circles='';const sz=Math.max(12,Math.min(44,14*720/Math.max(1,o.clientWidth)));
 points.forEach(([x,y],i)=>{
 const col=i<2?'#c66012':'#03765c';
 if(i%2)lines+=`<line x1="${points[i-1][0]}" y1="${points[i-1][1]}" x2="${x}" y2="${y}" stroke="${col}" stroke-width="5"/>`;
 circles+=`<g transform="translate(${x} ${y})"><circle r="${sz}" stroke="white" stroke-width="${i===selected?4:2}" fill="${col}" data-i="${i}"/><text fill="white" text-anchor="middle" font-size="${sz}" font-weight="bold" dy=".34em" style="pointer-events:none">${'ABCD'[i]}</text></g>`
 });
 o.innerHTML=lines+circles;
 [...$('tools').children].forEach((b,i)=>{b.classList.toggle('chosen',i===selected);b.setAttribute('aria-pressed',String(i===selected));b.disabled=i>placed});
 $('help').textContent=placed<4?t('点击图片标记 ','Tap the image for ' )+'ABCD'[selected]:t('拖动圆点，或选中上方字母后用方向键微调。','Drag a point, or select a letter and use the arrow keys.');
 let value=measured();
 $('output').textContent=value?value+' cm':'—';
 const reason=placed<4?t('请依次标好四个点。','Mark all four points in order.'):
   !(Number(ref)>=.01&&Number(ref)<=10000)?t('参照长度应在 0.01 到 10000 cm 之间。','Enter a reference from 0.01 to 10000 cm.'):
   lengthOf(points[0],points[1])<12?t('参照线太短，请拉开 A、B。','Move A and B farther apart.'):
   lengthOf(points[2],points[3])<4?t('测量线太短，请拉开 C、D。','Move C and D farther apart.'):
   t('结果小于 0.05 cm，无法保留到 0.1 cm。请核对参照长度。','Below 0.05 cm. Check the reference length. Results display to 0.1 cm.');
 $('formula').textContent=value?`CD ÷ AB × ${Number(ref)} cm`:reason;
 $('saveLab').disabled=!value||Number(value)<=0;
}
function saveMeasure(){
 let cm=measured();if(!cm)return;
 const signature=JSON.stringify([points,Number(ref),!!photo]);
 if(lastMeasurement?.signature!==signature){
   const entry={cm,demo:!photo,at:Date.now(),checked:false};
   p().labs.push(entry);lastMeasurement={signature,entry};
   if(!save()||document.querySelector('.notice'))render();
 }
 openBox(canStore?t('测量已记录','Measurement saved'):t('临时测量','Temporary measurement'),`${storageNotice()}<p>${t('你测得的长度是','Your result was')} <b>${cm} cm</b> ${t('换成毫米是多少？','How many millimeters is that?')}</p>
 <form class="field" onsubmit="event.preventDefault();checkMeasure()"><input required id="mm" type="number" step="any" placeholder="mm" aria-label="mm"><button class="primary">${t('检查','Check')}</button></form><p id="reply" role="status"></p>${btn(t('查看学习报告','View progress')+ic('right'),"go('report')",'link')}`)
}
function checkMeasure(){
 const entry=lastMeasurement.entry,mm=Math.round(Number(entry.cm)*10);
 const ok=Number($('mm').value)===mm;
 if(ok&&!entry.checked){
   entry.checked=true;
   const stored=save();
   if(!stored||document.querySelector('.notice')){
     render();
     $('dialog').querySelector('.notice')?.remove();
     $('dialog').querySelector('h2').textContent=stored?t('测量已记录','Measurement saved'):t('临时测量','Temporary measurement');
     if(!stored)$('reply').insertAdjacentHTML('afterend',storageNotice());
   }
 }
 $('reply').textContent=ok?t('答对了！','Correct!')+' '+entry.cm+' cm = '+mm+' mm':t('1 厘米等于 10 毫米，再试一下。','Try again. 1 cm = 10 mm.');
}
