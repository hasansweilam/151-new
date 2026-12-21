const el = id => document.getElementById(id);
const views = [['ext','Residence 151'],['liv','Living & dining'],['kit','Kitchen'],['b1','Bedroom']];
const query = new URLSearchParams(location.search);
const floor = el('floor'), unit = el('unit'), room = el('room');
floor.value = /^[0-4]$/.test(query.get('level')) ? query.get('level') : '0';
unit.value = query.get('unit') === 'B' ? 'B' : 'A';
room.add(new Option('Furnished cutaway','plan'));
rooms.forEach(([key,name])=>room.add(new Option(name,key)));
let current = 0, timer;
function renderPlan(canvas,selected) {
 const ctx = canvas.getContext('2d');
 const small = canvas.id==='mini';
 const scale = canvas.width/2640;
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(const [key,name,points] of rooms){
   const path = new Path2D();
   const coords = points.map(([x,y])=>[y*scale,(unit.value==='A'? x-75:1010-x)*scale]);
   coords.forEach(([x,y])=>path.lineTo(x,y));
   path.closePath();
   ctx.fillStyle = key===selected ? '#cc9154' : small ? '#fff5e433':'#e6ddce';
   ctx.fill(path);
   ctx.strokeStyle=small?'#fff5e4':'#574e43';
   ctx.lineWidth=small?2:3;
   ctx.stroke(path);
   if(!small && !['hall','wc','rt','ft'].includes(key)){
     const center = axis => coords.reduce((sum,p)=>sum+p[axis],0)/coords.length;
     ctx.font='19px Arial';
     ctx.fillStyle='#241c14';
     ctx.textAlign='center';
     ctx.fillText(name.split(' &')[0].replace('Master bedroom','Master'),center(0),center(1),100);
   }
 }
 canvas.onclick=e=>{
   const b=canvas.getBoundingClientRect();
   const y=(e.clientX-b.left)/b.width*2640;
   const v=(e.clientY-b.top)/b.height*canvas.height/scale;
   const x=unit.value==='A'?v+75:1010-v;
   for(const [key,name,points] of rooms){
     const path=new Path2D();
     points.forEach(p=>path.lineTo(...p));
     path.closePath();
     if(ctx.isPointInPath(path,x,y)){
       if(small) openPicker(key);
       else {room.value=key;update();}
       return;
     }
   }
 };
}
function update(){
 el('unitLabel').textContent=floor.selectedOptions[0].text+' · Apartment '+unit.value+' ↗';
 renderPlan(el('mini'),views[current][0]);
 renderPlan(el('plan'),room.value);
}
function stop(){
 clearInterval(timer);
 timer=null;
 el('play').textContent='▷  Play tour';
}
function show(index,automatic=false){
 if(!automatic) stop();
 current=(index+views.length)%views.length;
 const [key,name]=views[current];
 el('caption').textContent=current?'Interior concept':'Architectural concept';
 el('title').textContent=name;
 el('choose').firstChild.textContent=current?'Walk inside ':'Select apartment ';
 el('overview').classList.toggle('active',!current);
 el('interior').classList.toggle('active',!!current);
 el('locator').hidden=!current;
 for(const id of ['stage','strip']){
   Array.from(el(id).children).forEach((item,i)=>item.classList.toggle('active',i===current));
 }
 update();
}
function openPicker(key){
 stop();
 room.value=key;
 update();
 el('picker').showModal();
}
function enter(key){
 const params=new URLSearchParams({level:floor.value,unit:unit.value,room:key});
 location.href='model.html?'+params;
}
views.forEach(([key,name],i)=>{
 const img=new Image();
 img.src='studio/'+key+'.png';
 img.alt=name+' concept';
 el('stage').append(img);
 const button=document.createElement('button');
 button.title=name;
 button.setAttribute('aria-label',name);
 button.style.backgroundImage='url('+img.src+')';
 button.onclick=()=>show(i);
 el('strip').append(button);
});
el('play').onclick=()=>{
 if(timer) return stop();
 el('play').textContent='Ⅱ  Pause tour';
 show(current+1,true);
 timer=setInterval(()=>show(current+1,true),6500);
};
el('prev').onclick=()=>show(current-1);
el('next').onclick=()=>show(current+1);
el('brand').onclick=el('overview').onclick=()=>show(0);
el('interior').onclick=()=>show(1);
el('plans').onclick=()=>openPicker('plan');
el('model').onclick=()=>enter(current?views[current][0]:'');
el('unitLabel').onclick=()=>openPicker(views[current][0]);
el('choose').onclick=()=>current?enter(views[current][0]):openPicker('plan');
el('closePicker').onclick=()=>el('picker').close();
el('enter').onclick=()=>enter(room.value);
el('whole').onclick=()=>enter('floor');
el('stack').onclick=()=>enter('stack');
room.onchange=floor.onchange=unit.onchange=update;
document.addEventListener('keydown',e=>{
 if(el('picker').open)return;
 if(e.key==='ArrowRight')show(current+1);
 if(e.key==='ArrowLeft')show(current-1);
});
show(Math.max(0,views.findIndex(v=>v[0]===query.get('room'))));
