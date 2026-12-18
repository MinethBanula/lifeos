const $=s=>document.querySelector(s),dlg=$('dialog'),D=86400000,localDay=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/D,range=n=>Array.from({length:n},(_,i)=>i),day=n=>new Date(n*D),fmt=(n,o)=>day(n).toLocaleDateString('en-GB',{timeZone:'UTC',...o}),iso=n=>day(n).toISOString().slice(0,10),mo=n=>fmt(n,{month:'short'}),num=n=>iso(n).slice(-2),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),btn=(s,a,c='')=>'<button type=button class="'+c+'" onclick="'+a+'">'+s+'</button>',tabs=(items,i,f)=>'<div class=group>'+items.map((x,j)=>btn(x,f+'('+j+')',j===i?'on':'')).join('')+'</div>',colors=['#496088','#466421','#DE5017','#EFB24B','#97B96D','#6CA3C8'],key='mineth.demo.4'
let today=localDay()
let projects=['Portfolio','Chakra','BHANU','Mineth Archive','Fitness','Schema 360','Avaroniq'].map((name,i)=>({name,icon:i%5,type:i?'Long-term':'One-time',state:i>4?1:0,sleep:today,last:today-[0,3,12,8,1,24,33][i],ms:[['Sketch','Design','Test','Launch'],['Brief','Pitch'],['Demo','Mix','Master','Release'],['Shoot','Edit'],['Start','3 km','4 km','5 km'],[],[]][i].map((name,j)=>{let a=today+[[-3,0,4,7],[-5,2],[-4,-1,3,7],[-2,4],[-5,-2,2,6]][i][j];return{name,a,b:a+(i===1||i===3?2:1),done:j===0&&[0,1,4].includes(i),tasks:[{text:[['Choose case studies','Finish Yathra page','Check mobile layout','Publish site'],['Define the offer','Send client proposal'],['Record vocals','Mix the intro','Check final levels','Upload track'],['Photograph shop signs','Select five frames'],['Evening walk','Run along the lake','Run 4 km','Run 5 km']][i][j],date:a,done:j===0&&[0,1,4].includes(i)}]}})})),solo=[],page=0,mode=1,statusFilter=0,focusDay=today,start=today-(innerWidth<740?1:5),w=60,timer
try{let data=JSON.parse(localStorage.getItem(key));if(data)({projects,solo}=data)}catch{}
const family=['Slate blue','Moss','Persimmon','Marigold','Sage','Sky blue']
projects.forEach((p,i)=>{if(!Number.isInteger(p.theme)||!colors[p.theme])p.theme=i%colors.length})
function nextTone(){
 const counts=colors.map((_,i)=>projects.filter(p=>p.theme===i&&p.state===0).length)
 return counts.indexOf(Math.min(...counts))
}
function shade(p,j){
 const theme=p.theme
 const base=colors[theme]||colors[0]
 const dark=[0,1].includes(theme)
 const tilt=[0,1,2,3,2,1][j%6]
 const completed=dark?[0,-.06,-.12,-.18]:[0,.055,.11,.165]
 const upcoming=dark?[.78,.71,.64,.57]:[.72,.65,.58,.51]
 const amount=p.ms[j].done?completed[tilt]:p.ms.findIndex(x=>!x.done)===j?(dark ? .48 : .28):upcoming[tilt]
 return '#'+base.slice(1).match(/../g).map(pair=>{
  let v=parseInt(pair,16)
  return Math.round(v+((amount<0?0:255)-v)*Math.abs(amount)).toString(16).padStart(2,'0')
 }).join('')
}
const active=()=>projects.map((p,i)=>i).filter(i=>projects[i].state===0),age=p=>p.last==null?'No activity':today===p.last?'Today':today-p.last===1?'Yesterday':(today-p.last)+' days ago',color=(p,j)=>shade(p,j),label=(m,j)=>String(j+1).padStart(2,'0')+' '+esc(m.name),nameBtn=i=>btn('<span>'+esc(projects[i].name)+'</span>','detail('+i+')','project'+(overdue(projects[i])?' overdue':'')),empty='<div class=empty>Nothing here yet. Use + to add something.</div>'
function save(msg){try{localStorage.setItem(key,JSON.stringify({projects,solo}))}catch{msg='Changes will last for this session only'}dlg.close();render();if(msg){let el=$('#notice');el.textContent=msg;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,2500)}}
let opened=-1;function go(n){opened=-1;page=n;statusFilter=0;render()}
function change(n){mode=n;render()}
function shift(n){if(!n){start=today-(innerWidth<740?1:5);focusDay=today}else if(mode){start+=7*n;focusDay=start+5}else{let d=day(focusDay);focusDay=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+n,1)/D;start=focusDay}render()}
function heading(){let a=mode?start:focusDay,b=mode?a+Math.max(1,Math.round($('.track')?.clientWidth/w)||14)-1:a;return (mode?mo(a)+(mo(a)===mo(b)?'':' — '+mo(b)):fmt(a,{month:'long'}))+'<small>'+iso(a).slice(0,4)+(day(b).getUTCFullYear()!==day(a).getUTCFullYear()?' / '+iso(b).slice(2,4):'')+'</small>'}
function render(){unhint();
let names=['Projects','','Calendar'],controls=page===2?'<div class=tools>'+tabs(['Month','Timeline'],mode,'change')+[-1,0,1].map(n=>btn(n?'<svg aria-label="'+(n<0?'Previous':'Next')+'" viewBox="0 0 16 16"><path d="'+(n<0?'M10 2L4 8L10 14':'M6 2L12 8L6 14')+'" stroke="currentColor" fill="none" stroke-width="1.5"/></svg>':'Today','shift('+n+')')).join('')+'</div>':tabs(['Active','Hibernating','Completed'].map((x,i)=>x+' '+projects.filter(p=>p.state===i).length),statusFilter,'filterBy')
$('main').innerHTML='<header><div class="brand flex"><svg width="24" height="24" viewBox="0 0 24 24">'+range(6).map(n=>'<path stroke="black" transform="rotate('+n*30+' 12 12)" d="M12 0V24"/>').join('')+'</svg> Planet</div><nav>'+names.map((x,i)=>!x?'':btn(x,'go('+i+')',page===i?'current':'')).join('')+'</nav><button class=circle aria-label="Add" onclick="add()">+</button></header><div class=bar><h1>'+(page===2?heading():names[page])+'</h1>'+controls+'</div><section></section>'
if(page===2)mode?timeline():month();else if(opened>=0)projectView(opened);else cards()

}
function filterBy(n){statusFilter=n;render()}
function timeline(){unhint();
let ids=active(),row=x=>'<div class=row>'+x+'</div>'
$('section').innerHTML='<div class=timeline><div><div class="row head">Projects</div>'+ids.map(i=>row('<div>'+nameBtn(i)+'<small class=summary>'+tally(projects[i])+' done</small><small class=mobile>'+age(projects[i])+'</small></div>')).join('')+'</div><div class=activity><div class="row head">Last activity</div>'+ids.map(i=>row('<span title="Last recorded progress" style="color:'+(!projects[i].last?'#777':today-projects[i].last>=15?'#b74040':today-projects[i].last>=8?'#ad541f':today-projects[i].last>=4?'#8b6418':'inherit')+'">'+age(projects[i])+'</span>')).join('')+'</div><div class=track></div></div>'+(!ids.length?empty:'')
let t=$('.track'),count=Math.min(14,Math.max(1,Math.floor(t.clientWidth/55)));w=t.clientWidth/count;let base=start-42,len=count+84,style='style="width:'+w*len+'px"'
t.innerHTML='<div class="strip row head" '+style+'>'+range(len).map(k=>{let n=base+k;return '<button tabindex="'+(k>=42&&k<42+count?0:-1)+'" class=date style="width:'+w+'px" onclick="daily('+n+')"><span>'+(num(n)==='01'||n===start?mo(n):'&nbsp;')+'</span><b class="'+(n===today?'on':'')+'">'+num(n)+'</b></button>'}).join('')+'</div>'+ids.map(i=>{let p=projects[i];return '<div class="strip row" '+style+'>'+p.ms.map((m,j)=>m.b<base||m.a>=base+len?'':'<button class="block '+(m.done?'checked':'')+'" '+attrs(i,j)+' style="left:'+((m.a-base)*w)+'px;width:'+((m.b-m.a+1)*w)+'px;border-radius:'+(p.ms[j-1]?.b===m.a-1?'0':'8px')+' '+(p.ms[j+1]?.a===m.b+1?'0 0':'8px 8px')+' '+(p.ms[j-1]?.b===m.a-1?'0':'8px')+';background:'+color(p,j)+'" onpointerdown="drag(event,'+i+','+j+')" onclick="if(!moved)editM('+i+','+j+')"><span style="position:relative;left:'+((Math.max(0,start-m.a)-Math.max(0,m.b-start-count+1))*w/2)+'px">'+ordinal(j)+'</span><i></i></button>').join('')+'</div>'}).join('')
t.scrollLeft=w*42;$('h1').innerHTML=heading()
let delay;t.onscroll=()=>{clearTimeout(delay);delay=setTimeout(()=>{if(!t.isConnected)return;let delta=Math.round(t.scrollLeft/w)-42;if(delta){start=base+42+delta;focusDay=start+Math.min(5,count-1);timeline()}},180)}
}
let moved=false
function drag(e,i,j){let m=projects[i].ms[j],b=e.currentTarget,resize=e.target.tagName==='I',dx=0;moved=false;b.setPointerCapture(e.pointerId);b.onpointermove=v=>{dx=Math.round((v.clientX-e.clientX)/w);if(resize)dx=Math.max(dx,m.a-m.b);moved=!!dx;if(resize)b.style.width=(m.b-m.a+1+dx)*w+'px';else b.style.translate=dx*w+'px'}
b.onpointerup=()=>{b.onpointermove=null;if(dx){let ms=projects[i].ms;if((j>0&&!resize&&m.a+dx<=ms[j-1].b)||(ms[j+1]&&m.b+dx>=ms[j+1].a)){moved=false;save('Leave room for the adjacent milestone');return}if(!resize)m.a+=dx;m.b+=dx;m.tasks.forEach(t=>{if(!t.done)t.date=resize?Math.min(t.date,m.b):t.date+dx});save('Schedule updated');setTimeout(()=>moved=false,150)}};b.onpointercancel=render}
function events(n){let items=[];active().forEach(i=>projects[i].ms.forEach((m,j)=>{if(m.a<=n&&m.b>=n)items.push({m,i,j});m.tasks.forEach(t=>{if(t.date===n)items.push({t,i,j})})}));solo.forEach(t=>{if(t.date===n)items.push({t})});return items}
let showSpans=true;try{showSpans=localStorage.getItem('showSpans')!=='false'}catch{}
function inlineTask({i=-1,j=-1,t},large=false){
 const p=projects[i],index=(p?.ms[j].tasks||solo).indexOf(t)
 return '<label class="todo '+(large?'big':'')+'" title="'+esc((p?p.name+' · ':'')+t.text)+'"><input type=checkbox class=round '+(t.done?'checked':'')+' onchange="toggle('+i+','+j+','+index+')"><span>'+(large?'<small>'+esc(p?.name||'Personal')+'</small>':'')+esc(t.text)+'</span></label>'
}
function pick(n){focusDay=n;start=n-2;render()}
function month(){
 let first=focusDay-Number(num(focusDay))+1,a=first-(day(first).getUTCDay()+6)%7,end=day(first)
 end.setUTCMonth(end.getUTCMonth()+1)
 const total=Math.ceil((+end/D-a)/7),tasks=events(focusDay).filter(x=>x.t),done=tasks.filter(x=>x.t.done).length
 let banner='<div class=focusbar><button class=focusdate onclick="daily(focusDay)"><span class=pie style="--angle:'+(tasks.length?360*done/tasks.length:0)+'deg">'+num(focusDay)+'</span><span>'+(focusDay===today?'Today':fmt(focusDay,{weekday:'long'}))+'<small>'+done+' of '+tasks.length+' tasks done</small></span></button><div class=focuslist>'+(tasks.map(x=>inlineTask(x,true)).join('')||'<small>No tasks planned for this day</small>')+'</div>'+btn('+ Add task','taskForm(focusDay)','primary')+'</div>'
 let grid='<div class=calwrap><div class=weekdays>'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(s=>'<div>'+s+'</div>').join('')+'</div>'
 for(let r=0;r<total;r++){
 let from=a+7*r, days=range(7).map(k=>from+k),rows=[],spans=[]
 if(showSpans)active().forEach(i=>projects[i].ms.forEach((m,j)=>{if(m.a<=from+6&&m.b>=from)spans.push({i,j,m})}))
 let bands=spans.sort((a,b)=>a.m.a-b.m.a).map(({i,j,m})=>{
 let col=Math.max(m.a-from,0),stop=Math.min(m.b-from,6),lane=rows.findIndex(x=>x<col)
 if(lane<0)lane=rows.length
 rows[lane]=stop
 return '<button class="band '+(m.done?'checked':'')+'" '+attrs(i,j)+' style="grid-column:'+(col+1)+' / '+(stop+2)+';grid-row:'+(lane+2)+';background-color:'+color(projects[i],j)+'" onclick="editM('+i+','+j+')"><b>'+ordinal(j)+'</b><span>'+esc(projects[i].name)+(stop>col?' · '+esc(m.name):'')+'</span></button>'
 }).join('')
 let last=2+rows.length
 grid+='<div class=week>'+days.map((n,k)=>'<div class="wash '+(n===focusDay?'selected':k>4?'weekend':'')+'" style="grid-column:'+(k+1)+';grid-row:1 / '+(last+1)+'"></div><div class=daytop style="grid-column:'+(k+1)+';grid-row:1"><button class="number '+(n===today?'on':mo(n)!==mo(first)?'muted':'')+'" aria-label="'+iso(n)+'" onclick="pick('+n+')">'+Number(num(n))+'</button><button class=quickday aria-label="Add task on '+iso(n)+'" onclick="taskForm('+n+')">+</button></div>').join('')+bands+days.map((n,k)=>'<div class=daytasks style="grid-column:'+(k+1)+';grid-row:'+last+'" onclick="if(event.target===this)pick('+n+')">'+events(n).filter(x=>x.t).map(x=>inlineTask(x)).join('')+'</div>').join('')+'</div>'
 }
 $('section').innerHTML=banner+'<div class=caltools><label><input type=checkbox '+(showSpans?'checked':'')+' onchange="showSpans=this.checked;try{localStorage.setItem(&quot;showSpans&quot;,showSpans)}catch{}month()"> Show milestones</label></div>'+grid+'</div>'
}
const ordinal=j=>String(j+1).padStart(2,'0')
const late=(p,m)=>p.state===0&&!m.done&&Number.isFinite(m.b)&&m.b<today
const overdue=p=>p.ms.some(m=>late(p,m))
function tally(p){return p.ms.filter(m=>m.done).length+' of '+p.ms.length}
function attrs(i,j){
 const p=projects[i],m=p.ms[j]
 const dark=m.done&&[0,1].includes(p.theme)
 const current=p.ms.findIndex(x=>!x.done)===j
 return (late(p,m)?'data-late="yes" ':'')+(current?'aria-current="step" ':'')+(dark?'data-dark="yes" ':'')+'data-m="'+i+','+j+'" aria-label="'+esc(p.name)+' · '+label(m,j)+(m.done?' completed':late(p,m)?' overdue':'')+'" onmouseenter="hint(this)" onmouseleave="unhint()" onfocus="hint(this)" onblur="unhint()"'
}
function rail(i){
 const p=projects[i],n=p.ms.length,idx=p.ms.findIndex(x=>!x.done)
 if(!n)return ''
 return '<div class="rail" style="--count:'+n+';--position:'+((idx+.5)*100/n)+'%" data-live="'+(idx>=0)+'">'+p.ms.map((m,j)=>'<button '+attrs(i,j)+' class="tile '+(m.done?'checked':'')+'" style="--tint:'+color(p,j)+'" onclick="editM('+i+','+j+')"><span>'+ordinal(j)+'</span></button>').join('')+'</div>'
}
function unhint(){document.getElementById('hint')?.remove()}
function hint(el){
 unhint()
 let [i,j]=el.dataset.m.split(',').map(Number),p=projects[i],m=p.ms[j],box=document.createElement('aside')
 box.id='hint';box.setAttribute('role','tooltip')
 const date=n=>fmt(n,{day:'numeric',month:'short'}),tasks=m.tasks.filter(t=>!t.done)
 box.innerHTML='<small>'+esc(p.name)+' · '+ordinal(j)+' / '+p.ms.length+'</small><strong>'+esc(m.name)+'</strong><small>'+date(m.a)+(m.a===m.b?'':' – '+date(m.b))+(m.done?' · Completed':late(p,m)?' · Overdue':el.hasAttribute('aria-current')?' · Current':'')+'</small>'+(tasks.length?'<div>'+tasks.slice(0,4).map(t=>'<p>'+esc(t.text)+'</p>').join('')+(tasks.length>4?'<small>+'+(tasks.length-4)+' more</small>':'')+'</div>':m.tasks.length?'<div>All tasks complete</div>':'')
 document.body.append(box)
 let r=(el.querySelector("span")||el).getBoundingClientRect(),h=box.offsetHeight
 box.style.left=Math.max(10,Math.min(innerWidth-box.offsetWidth-12,r.left+r.width/2-box.offsetWidth/2))+'px'
 box.style.top=Math.max(8,r.top>h+15?r.top-h-20:Math.min(innerHeight-h-8,r.bottom+20))+'px'
}
window.addEventListener('scroll',unhint,true)
window.addEventListener('pointerdown',unhint,true)
window.addEventListener('keydown',e=>{if(e.key==='Escape')unhint()})

function cards(){
 let items=projects.map((p,i)=>{
 if(p.state!==statusFilter)return ''
 const next=p.ms.findIndex(m=>!m.done), title=next<0?'Add milestone':esc(p.ms[next].name)
 return '<article class="card '+(overdue(p)?'overdue':'')+'"><button class=cover onclick="detail('+i+')" aria-label="Open '+esc(p.name)+'">'+'<span class=kind>'+p.type+'</span><strong>'+esc(p.name)+'</strong></button><button class=more aria-label="Actions for '+esc(p.name)+'" onclick="menu(event,'+i+')">•••</button><div class=stats>'+tally(p)+' milestones done'+(overdue(p)?'<small class=lateLabel>Overdue</small>':'')+'</div>'+rail(i)+'<div class=facts><div><small>'+(p.state===2?'Milestones':'Next milestone')+'</small><span class=truncate>'+(p.state===2?p.ms.length:next<0&&p.ms.length?'All done':next<0?'Unscheduled':title)+'</span></div><div><small>Last activity</small><span>'+age(p)+'</span></div></div></article>'
 }).join('')
 $('section').innerHTML='<div class=cards>'+items+(statusFilter===0?btn('<span>＋</span>New project','editP()','newcard'):'')+'</div>'+(!items&&statusFilter?'<div class=empty>No '+(statusFilter===1?'hibernating':'completed')+' projects yet.</div>':'')
}
function detail(i){page=0;opened=i;statusFilter=projects[i].state;render();$('section').classList.add('arrive');window.scrollTo(0,0)}
function back(){opened=-1;render()}
function projectView(i){
 const p=projects[i]
 $('.bar').innerHTML='<div class=projectTitle>'+btn('Projects','back()','crumb')+' / '+p.type+'<div class=flex>'+'<h1>'+esc(p.name)+'</h1></div></div><div class=tools>'+(p.state?btn('Reactivate','state('+i+',0)','primary'):btn('Log progress','progress('+i+')'))+btn('•••','menu(event,'+i+')')+'</div>'
 $('section').innerHTML='<div class=notes><div class="pair sub"><h2>Milestones <small class=metric>'+tally(p)+' done</small></h2><small>Last activity · '+age(p)+'</small></div>'+rail(i)+p.ms.map((m,j)=>'<div class=note><span class=seq>'+ordinal(j)+'</span><input class=round type=checkbox aria-label="Complete '+esc(m.name)+'" '+(m.done?'checked':'')+' onchange="finish('+i+','+j+')"><input class="noteText '+(m.done?'done':'')+'" aria-label="Milestone '+(j+1)+'" maxlength=72 value="'+esc(m.name)+'" onchange="renameItem(this,'+i+','+j+')" onkeydown="editKey(event,this)"><button type=button aria-label="Dates and tasks for '+esc(m.name)+'" title="Dates and tasks" class=options onclick="editM('+i+','+j+')">•••</button></div>').join('')+(p.state?'':'<form class=note id=quick><button aria-label="Add milestone" class=plus>+</button><input class=noteText id=draft placeholder="Add a milestone" aria-label="New milestone" maxlength=72 autocomplete=off></form>')+'</div>'
 if(!p.state){
 const draft=$('#draft')
 $('#quick').onsubmit=e=>{e.preventDefault();let name=draft.value.trim();if(!name){draft.focus();return}
 let a=Math.max(today,(p.ms.at(-1)?.b??today-1)+1)
 p.ms.push({name,a,b:a,done:false,tasks:[]});save();$('#draft').focus()}
 }
}
function editKey(e,input){
 if(e.isComposing)return
 if(e.key==='Enter'){e.preventDefault();input.blur();$('#draft')?.focus()}
 if(e.key==='Escape'){input.value=input.defaultValue;input.blur()}
}
function renameItem(input,i,j){
 const m=projects[i].ms[j]
 m.name=input.value.trim()||m.name;input.value=input.defaultValue=m.name
 try{localStorage.setItem(key,JSON.stringify({projects,solo}))}catch{save('Changes will last for this session only')}
}
function modal(title,html,submit){unhint();dlg.innerHTML='<div class=pair><h2>'+esc(title)+'</h2>'+btn('×','dlg.close()','circle')+'</div>'+html;if(submit)$('form').onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(e.target)))};dlg.showModal()}
const field=(title,name,v='',type='text')=>'<label>'+title+'<input required '+(type==='text'?'maxlength=72 pattern=".*\\S.*"':'')+' name="'+name+'" type='+type+' value="'+esc(v)+'"></label>',submit=s=>'<button class=primary>'+s+'</button>',select=(title,name,arr,v)=>'<label>'+title+'<select name="'+name+'">'+arr.map(([id,s])=>'<option value="'+id+'" '+(v==id?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>'
function add(){if(!page){if(opened<0)return editP();if(projects[opened].state)return editP(opened);return $("#draft").focus()}modal('Add','<div style="display:grid;margin-top:20px">'+btn('New project','editP()')+(active().length?btn('New milestone','editM()'):'')+btn('New task','taskForm(today)')+'</div>')}
function editP(i=-1){let p=projects[i];modal(p?'Edit project':'New project','<form>'+field('Project name','name',p?.name||'')+select('Type','type',['Long-term','One-time'].map(s=>[s,s]),p?.type)+select('Colour','theme',family.map((f,k)=>[k,f]),p?.theme??nextTone())+submit('Save project')+'</form>',v=>{v.theme=Number(v.theme);if(p)Object.assign(p,v);else{i=projects.push({...v,ms:[],state:0,last:null})-1}save();detail(i)})}
function progress(i){projects[i].last=today;save('Progress logged')}
function menu(e,i){e.stopPropagation();$('.menu')?.remove();let a=document.createElement('div'),r=e.currentTarget.getBoundingClientRect();a.className='menu';a.style.left=Math.min(innerWidth-183,r.right-20)+'px';a.style.top=Math.min(innerHeight-210,r.bottom)+'px';a.innerHTML=btn('Edit project','editP('+i+')')+(projects[i].state?btn('Reactivate','state('+i+',0)'):btn('Hibernate','state('+i+',1)')+btn('Complete','state('+i+',2)'))+btn('Delete','removeP('+i+')','danger');document.body.append(a)}
document.addEventListener('click',()=>$('.menu')?.remove());document.addEventListener('keydown',e=>{if(e.key==='Escape')$('.menu')?.remove()})
function state(i,s){let p=projects[i];if(s===1)p.sleep=today;if(p.state===1&&p.last!=null&&s===0)p.last+=today-p.sleep;if(s===2)p.last=today;p.state=s;opened=-1;save(['Project reactivated','Project hibernating','Project completed'][s])}
function removeP(i){modal('Delete '+projects[i].name+'?','<p>This removes its milestones and tasks permanently.</p><div class=pair>'+btn('Cancel','dlg.close()')+btn('Delete project','opened=-1;projects.splice('+i+',1);save()','danger')+'</div>')}
function finish(i,j){let p=projects[i],m=p.ms[j];m.done=!m.done;if(m.done)p.last=today;save();document.querySelectorAll('.round')[j]?.classList.add('pop')}
function editM(i=-1,j=-1){let p=projects[i],m=p?.ms[j],d=Math.max(today,(p?.ms.at(-1)?.b??today-1)+1)
modal(m?'Edit milestone':'New milestone','<form>'+(i<0?select('Project','project',active().map(k=>[k,projects[k].name]),active()[0]):'<small>'+esc(p.name)+'</small>')+field('Milestone','name',m?.name||'')+'<div class=pair>'+field('Starts','a',iso(m?.a??d),'date')+field('Ends','b',iso(m?.b??d+1),'date')+'</div><small id=error></small>'+submit('Save milestone')+'</form>'+(m?'<p>Tasks</p>'+m.tasks.map((t,k)=>'<label class=check><input type=checkbox '+(t.done?'checked':'')+' onchange="toggle('+i+','+j+','+k+');editM('+i+','+j+')">'+esc(t.text)+'<small>'+iso(t.date)+'</small></label>').join('')+'<br>'+btn('+ Task','taskForm('+m.a+','+i+','+j+')')+btn(m.done?'Reopen':'Mark done','finish('+i+','+j+')')+btn('Delete','deleteM('+i+','+j+')','danger'):''),v=>{let a=Date.parse(v.a)/D,b=Date.parse(v.b)/D;if(b<a){$('#error').textContent='End date must be on or after start.';return}let q=p||projects[v.project];if(q.ms.some(x=>x!==m&&x.a<=b&&x.b>=a)){$('#error').textContent='Choose dates outside the other milestone blocks.';return}if(m){m.tasks.forEach(t=>{if(!t.done)t.date=Math.min(b,Math.max(a,t.date+a-m.a))});Object.assign(m,{a,b,name:v.name})}else q.ms.push({a,b,name:v.name,tasks:[],done:false});q.ms.sort((x,y)=>x.a-y.a);if(page===2){start=a-(innerWidth<740?0:3);focusDay=a}save('Milestone saved')})}
function deleteM(i,j){modal('Delete milestone?','<p>This also removes its tasks.</p>'+btn('Cancel','dlg.close()')+btn('Delete','projects['+i+'].ms.splice('+j+',1);save()','danger'))}
function toggle(i,j,k){let m=projects[i]?.ms[j],t=(m?m.tasks:solo)[k];t.done=!t.done;if(m){if(t.done)projects[i].last=today;else m.done=false}save()}
function daily(n){let ev=events(n);modal(fmt(n,{weekday:'long',month:'short',day:'numeric'}),'<p>'+ev.filter(x=>x.t&&!x.t.done).length+' open tasks</p>'+ev.map(({m,t,i=-1,j=-1})=>m?'<div class=line>'+btn(esc(projects[i].name)+' · '+label(m,j),'editM('+i+','+j+')')+'</div>':'<label class=check><input type=checkbox '+(t.done?'checked':'')+' onchange="toggle('+i+','+j+','+(projects[i]?.ms[j].tasks||solo).indexOf(t)+');daily('+n+')"><span class="'+(t.done?'done':'')+'">'+esc(t.text)+'</span><small>'+esc(projects[i]?.name||'')+'</small></label>').join('')+'<br>'+btn('+ Add task','taskForm('+n+')','primary'))}
function taskForm(n,i=-1,j=-1){let opts=opened>=0?[]:[['-1,-1','Independent task']];(opened>=0?[opened]:active()).forEach(k=>projects[k].ms.forEach((m,l)=>opts.push([k+','+l,projects[k].name+' · '+m.name])));modal('New task','<form>'+field('Task','text')+field('Day','date',iso(n),'date')+select('Milestone','target',opts,i+','+j)+submit('Add task')+'</form>',v=>{let [k,l]=v.target.split(','),m=projects[k]?.ms[l],date=Date.parse(v.date)/D;if(m)m.done=false;(m?m.tasks:solo).push({text:v.text,date,done:false});if(page===2&&!mode)focusDay=date;save();if(page===2&&mode)daily(date)})}
let rt;window.onresize=()=>{clearTimeout(rt);rt=setTimeout(()=>{if(page===2&&mode)render()},160)}
render()

setInterval(()=>{
 const nextDay=localDay()
 if(nextDay!==today&&!dlg.open&&!document.activeElement.matches('input,textarea,select')){
  today=nextDay
  render()
 }
},30000)
