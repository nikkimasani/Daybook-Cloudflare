"use strict";
/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+P(d.getMonth()+1)+'-'+P(d.getDate());
const D=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,(b||1)-1,c||1)};
const today=()=>iso(new Date());
const plus=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const plusM=(m,n)=>{const d=D(m+'-01');d.setMonth(d.getMonth()+n);return iso(d).slice(0,7)};
const span=(a,b)=>Math.round((D(b)-D(a))/864e5);
const F=(s,o)=>D(s).toLocaleDateString('en-US',o);
const dm=s=>F(s,{month:'short',day:'numeric'}),dwm=s=>F(s,{weekday:'short',month:'short',day:'numeric'});
const clock=t=>{if(!t)return'';let[h,m]=t.split(':').map(Number);return(h%12||12)+(m?':'+P(m):'')+(h<12?' am':' pm')};
const mins=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
const nid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pct=n=>Math.round(n*100)+'%';
const AREA={work:'Work',family:'Family',home:'Home',health:'Health',personal:'Personal'};
const HUE={work:'#2f62b5',family:'#c08a00',home:'#b8552a',health:'#3f8b32',personal:'#5b6b82'};
const REP={'':'Just once',daily:'Every day',weekday:'Every weekday',weekly:'Every week',two:'Every 2 weeks',monthly:'Every month',yearly:'Every year'};
const FREQ={daily:'Every day',weekday:'Weekdays',1:'Once a week',2:'2 a week',3:'3 a week',4:'4 a week',5:'5 a week'};
const EVERY={7:'Every week',14:'Every 2 weeks',30:'Every month',90:'Every 3 months',180:'Twice a year',365:'Every year'};
const area=a=>AREA[a]?a:'personal',tint=a=>`background:linear-gradient(95deg,var(--${area(a)}) 30%,color-mix(in srgb,var(--${area(a)}) 45%,#fff))`,dot=a=>AREA[a]?`<i class="dot" style="background:${HUE[a]}"></i>`:'';

/* ---------- storage: this device first, then the private synced copy ---------- */
const KEY='daybook.v1';
let keep=null,M=new Map(),dirty=new Map(),sample=false,ready=false,mode='local',coll=null,answered=false,down=null;
const all=k=>[...M.values()].filter(o=>o.k===k).sort((a,b)=>ordOf(a)-ordOf(b)||(a.id<b.id?-1:1));
const ordOf=t=>t.ord??(parseInt(t.id.slice(1,9),36)||0);
const kindOf=id=>id.split('-')[0];
const doc=id=>M.get(id)||{id,k:kindOf(id)};
const set=()=>{const o={name:'Nikki',start:1,acc:'blue',water:8,...M.get('setup-main')};if(o.acc==='pink')o.acc='blue';return o};
let sv;const store=()=>{clearTimeout(sv);sv=setTimeout(storeNow,250)};
const storeNow=()=>{if(sample||!ready)return;if(window.DaybookStore){DaybookStore.save(M);return}try{localStorage.setItem(KEY,JSON.stringify({docs:[...M.values()],dirty:[...dirty]}))}catch{}};
const mark=(id,op)=>{if(sample)return;dirty.set(id,op+'|'+Math.random());store();later()};
const put=o=>{logChange(o.id,M.get(o.id),o);M.set(o.id,o);mark(o.id,'set');return o};
const upd=(id,patch)=>put({...doc(id),...patch});
const del=id=>{const o=M.get(id);if(!o)return;logChange(id,o,undefined);M.delete(id);mark(id,'del');return o};
const setPath=(id,path,v)=>{const ks=path.split('.'),o={...doc(id)};let c=o;ks.slice(0,-1).forEach(k=>c=c[k]={...c[k]});c[ks.at(-1)]=v;put(o)};
let ft,busy=false,wait=700;const later=()=>{clearTimeout(ft);if(coll)ft=setTimeout(flush,wait)};
async function flush(){
  if(busy||!coll||!answered||sample)return;busy=true;
  while(dirty.size&&coll){
    const batch=[...dirty].slice(0,4);let bad=null;
    await Promise.all(batch.map(async([id,tok])=>{
      try{const o=M.get(id);o?await coll.doc(id).set(o):await coll.doc(id).delete();if(dirty.get(id)===tok)dirty.delete(id);wait=700}
      catch(e){bad=e?.code||'unavailable'}}));
    store();
    if(bad){if(/invalid|quota|revoked|not_granted|disabled|removed/.test(bad)){mode=bad==='quota_exceeded'?'full':'local';coll=null}else wait=Math.min(wait*2,60000);break}
  }
  busy=false;if(dirty.size)later();status();
}
const goals=(sc,p)=>all('goal').filter(g=>g.sc===sc&&g.p===p);
const status=()=>{const e=$('#sync');if(e)e.textContent=syncText()};
const syncText=()=>sample?'You’re looking at the example. Your own planner is safe.':mode==='sync'?(dirty.size?'Saving…':'Saved to your Claude account and synced across your devices.'):mode==='full'?'Your synced storage is full. New entries stay on this device.':mode==='wait'?'Can’t reach your synced planner yet. Entries are kept on this device.':window.DaybookStore?DaybookSync.text():'Saved in this browser only. Download a backup now and then.';

/* ---------- planner logic ---------- */
const wkStart=s=>plus(s,-((D(s).getDay()-(+set().start)+7)%7));
const week=s=>[0,1,2,3,4,5,6].map(i=>plus(wkStart(s),i));
const mDays=m=>{const n=new Date(+m.slice(0,4),+m.slice(5),0).getDate();return Array.from({length:n},(_,i)=>m+'-'+P(i+1))};
const occurs=(e,d)=>{if(!e.d||d<e.d||(e.until&&d>e.until))return false;const n=span(e.d,d),w=D(d).getDay();
  const last=new Date(+d.slice(0,4),+d.slice(5,7),0).getDate(),same=+d.slice(8)===Math.min(+e.d.slice(8),last);
  switch(e.rep||''){case'daily':return true;case'weekday':return w>0&&w<6;case'weekly':return n%7===0;case'two':return n%14===0;case'monthly':return same;case'yearly':return same&&d.slice(5,7)===e.d.slice(5,7);default:return n===0}};
const sharedCalendar=new Map();
addEventListener('message',event=>{
  if(window===parent||event.source!==parent||event.origin!==location.origin||event.data?.type!=='toolbox-agenda'||!Array.isArray(event.data.events))return;
  shareCalendar(event.data.events);
});
function shareCalendar(rows){
  sharedCalendar.clear();
  rows.forEach(({d,t,s,e},i)=>{
    if(!sharedCalendar.has(d))sharedCalendar.set(d,[]);
    sharedCalendar.get(d).push({id:'external-'+i,t,s,e,d,a:'work',external:true});
  });
  if(ready&&!typing())render();
}
// Inside the Toolbox the calendar comes from there. On its own, Daybook reads Google Calendar itself.
let calFeed=null;
if(parent!==window)parent.postMessage({type:'agenda-ready'},location.origin);
else import('./calendar-feed.js').then(m=>{calFeed=m.calendarFeed({key:'daybook.calendars',onEvents:shareCalendar});const c=document.getElementById('cals');if(c)calFeed.mount(c)}).catch(()=>{});
const eventsOn=d=>all('event').filter(e=>occurs(e,d)).concat(sample?[]:sharedCalendar.get(d)||[]).sort((a,b)=>(a.s||'').localeCompare(b.s||''));
const tasksOn=d=>all('task').filter(t=>t.d===d);
const hDue=(h,d)=>(h.c||d)<=d&&(h.f==='weekday'?D(d).getDay()%6!==0:true);
const hit=(h,d)=>!!M.get('day-'+d)?.h?.[h.id];
const rate=(h,days)=>{const ds=days.filter(d=>d<=today()&&hDue(h,d)),got=ds.filter(d=>hit(h,d)).length,need=+h.f?h.f*ds.length/7:ds.length;return{got:Math.min(got,need),need}};
const rates=(hs,days)=>{let g=0,n=0;hs.forEach(h=>{const r=rate(h,days);g+=r.got;n+=r.need});return n?g/n:0};
const streak=h=>{let n=0,d=today();if(+h.f){let w=wkStart(d);const ok=()=>week(w).filter(x=>hit(h,x)).length>=+h.f;if(ok())n++;w=plus(w,-7);while(ok()&&n<200){n++;w=plus(w,-7)}return n}
  if(!hit(h,d))d=plus(d,-1);while(n<999&&d>=(h.c||'2000')){if(hDue(h,d)){if(!hit(h,d))break;n++}d=plus(d,-1)}return n};
const jobDue=j=>j.log?.length?plus([...j.log].sort().at(-1),+j.every||7):(j.c||today());
const last30=()=>Array.from({length:30},(_,i)=>plus(today(),i-29));

const PRE={move:'w',vis:'v',event:'e',task:'t',habit:'h',job:'j',goal:'g',project:'p',coll:'c',item:'i',trip:'r',shop:'s',titem:'x',note:'n'};

/* ---------- example planner (kept in memory only) ---------- */
function samples(){
  M=new Map();const t=today(),w=week(t),S=(k,v)=>{const o={id:PRE[k]+'0'+String(M.size).padStart(4,'0'),k,c:plus(t,-90),...v};M.set(o.id,o);return o.id},m=t.slice(0,7),y=t.slice(0,4),r=(a,b)=>{const x=Math.sin(a*12.9+b*78.2)*43758.5;return x-Math.floor(x)};
  const old=plus(w[0],-84);
  [['Breakfast and get ready',t,'07:00','07:45','personal'],['Team check-in',old,'09:00','09:30','work','weekday'],['Deep work',old,'09:45','11:30','work','weekday'],['Walk at lunch',old,'12:30','13:00','health','weekday'],['Pilates class',plus(old,2),'18:00','18:50','health','weekly'],['Long walk',plus(old,5),'09:00','10:15','health','weekly'],['Grocery run',t,'17:30','18:15','home'],['Dinner with friends',plus(w[0],5),'19:00','21:00','personal'],['Book club',plus(old,3),'19:00','20:30','personal','two'],['Recycling out',plus(old,1),'','','home','weekly'],['Pay credit card',m+'-18','','','home','monthly'],['Dentist',m+'-22','15:00','15:45','health'],['Mom’s birthday',+y-1+'-'+m.slice(5)+'-12','','','family','yearly'],['Wedding anniversary, Aunt Rose',+y-1+'-06-14','','','family','yearly']].forEach(([a,d,s,e,ar,rep])=>S('event',{t:a,d,s,e,a:ar,rep:rep||''}));
  [['Finish the monthly report',t,'work',0,1],['Call the car shop',t,'home',1,1],['Send birthday card',t,'family',1,1],['Reply to the landlord',t,'home',0],['Order new running shoes',t,'health',1],['Print the return label',t,'personal',0],['Water the plants',t,'home',1]].forEach(([a,d,ar,done,top])=>S('task',{t:a,d,a:ar,done:!!done,top:!!top}));
  const X=['Plan next week','Clear the inbox','Wash the towels','Book a haircut','Update the slides','Pick up the package','Sort the mail','Prep lunches','Back up the laptop','Text Dana back','Return library books','Renew the gym pass'],ar=['work','work','home','personal','work','home'];
  w.filter(d=>d!==t).forEach((d,i)=>[0,1,2].forEach(j=>S('task',{t:X[(i*3+j)%12],d,a:ar[(i+j)%6],done:d<t&&r(i,j)<.85})));
  S('task',{t:'Find a frame for the print',d:'',a:'home',done:false});S('task',{t:'Look into dance classes',d:'',a:'personal',done:false});
  const H=[['8 glasses of water','daily',.8],['Get outside','daily',.86],['Read 20 pages','daily',.9],['Pilates or the gym',3,.45],['Ten minute tidy','daily',.75],['Laptop shut by 6','weekday',.7]].map(([a,f,p])=>[S('habit',{t:a,f}),f,p]);
  const ml=[['Oatmeal','Leftovers','Spaghetti and salad'],['Eggs on toast','Tomato soup','Sheet-pan chicken'],['Yogurt and granola','Chicken salad','Chickpea curry'],['Smoothie','Rice bowl','Tacos'],['Bagel','Turkey wrap','Homemade pizza'],['Pancakes','Grilled cheese','Dinner out'],['Omelet','Pasta salad','Roast chicken']];
  for(let i=0;i<75;i++){const d=plus(t,-i),h={};H.forEach(([id,f,p],j)=>{if(f==='weekday'&&D(d).getDay()%6===0)return;if(i===0?j<3:j===2&&i<12||r(i,j)<p)h[id]=1});M.set('day-'+d,{id:'day-'+d,k:'day',h,water:i?3+Math.floor(r(i,20)*6):5,mood:i?2+Math.floor(r(i,21)*4):4,energy:4+Math.floor(r(i,22)*6),sleep:6+Math.floor(r(i,23)*5)/2})}
  w.forEach((d,i)=>{const id='day-'+d,[b,l,e]=ml[i];M.set(id,{...doc(id),meals:{b,l,d:e}})});
  M.set('week-'+w[0],{id:'week-'+w[0],k:'week',care:'Early night on Thursday, long bath on Sunday',note:'Slow start, much better from Wednesday.'});
  M.set('month-'+m,{id:'month-'+m,k:'month',well:'Sleeping better since the phone stays in the kitchen.',proud:'Finished the big report a day early.',hard:'Two very late weeks in a row.',learn:'A walk at lunch holds the whole day together.',next:'A real finish time.',look:'A few slow days, then a trip.'});
  M.set('year-'+y,{id:'year-'+y,k:'year',word:'Steady',more:'Slow mornings, dinners with friends, books'});
  [['Send the holiday photos',1],['Two evenings with no plans',0],['Finish the hall closet',0]].forEach(([a,n])=>S('goal',{t:a,sc:'month',p:m,done:!!n,a:'personal'}));
  ['Deep clean the fridge','Check the budget'].forEach((a,i)=>S('goal',{t:a,sc:'ritual',p:m,done:!i}));S('goal',{t:'One evening off a week',sc:'ritual',p:plusM(m,-1),done:true});
  [['Run a 5K without stopping','health',['Buy shoes','Run twice a week','Sign up for a race'],2],['Read 24 books','personal',['First 6','Next 6','Next 6','Last 6'],3],['Save for a big trip','home',['Pick the place','Open a savings pot','Set a monthly amount'],1]].forEach(([a,x,s,n])=>S('goal',{t:a,a:x,sc:'year',p:y,steps:s.map((q,i)=>({t:q,done:i<n}))}));
  [['Refresh the bedroom','home',1,['Choose a paint color','Order curtains','Hang the shelves'],2],['Portfolio update','work',1,['Collect screenshots','Write three stories','Ask for feedback'],1]].forEach(([a,x,st,k,n])=>{const p=S('project',{t:a,a:x,st,due:plus(t,24)});k.forEach((q,i)=>S('task',{t:q,d:'',pr:p,done:i<n}))});
  [['Vacuum',7,1],['Change the sheets',7,1],['Trash out',7,0],['Clean the bathroom',14,0],['Wash the car',30,0],['Change the air filter',90,1]].forEach(([a,e,n])=>S('job',{t:a,every:e,log:n?[t]:[plus(t,-e)]}));
  const C=(a,st,its)=>{const c=S('coll',{t:a,st});its.forEach(([q,n,s,x])=>S('item',{t:q,n:x||'',st:s,s:n,c}))};
  C('Movies',['Watchlist','Watched'],[['Past Lives',5,1],['The Holdovers',4,1],['Paddington 2',0,0,'Rainy Sunday']]);C('Books',['To read','Reading','Finished'],[['Pride and Prejudice',5,2],['The Secret Garden',0,1],['Middlemarch',0,0]]);C('Restaurants',['To try','Been','Go back'],[['The taco spot by the park',5,2,'Get the salsa verde'],['New ramen place',0,0,'Go early'],['Corner bakery',4,2],['Rooftop place downtown',3,1]]);C('Gift ideas',['Idea','Bought'],[['Linen apron',0,0,'For Mom'],['Puzzle, 1000 pieces',0,1]]);
  S('note',{t:'Things that make a good weekend',b:'One plan, not three.\nCoffee outside.\nSomething made by hand.\nPhone in the drawer after dinner.',u:2});S('note',{t:'Paint colors to test',b:'Warm white for the hall\nDeep blue for the bedroom',u:1});
  const p=S('trip',{t:'Beach weekend',from:plus(t,41),to:plus(t,44),n:'Ask about late checkout.'});[['Book the hotel','book',1],['Rent a car','book',0],['Sunrise walk','do',0],['Seafood shack','do',0],['Sunscreen','pack',0],['Book and headphones','pack',1]].forEach(([a,x,n])=>S('titem',{t:a,p,w:x,done:!!n}));
  M.set('day-'+t,{...doc('day-'+t),st:[{n:'cup',x:80,y:34,r:-6},{n:'star',x:92,y:66,r:12}],note:''});M.set('day-'+plus(t,1),{...doc('day-'+plus(t,1)),st:[{n:'mountain',x:85,y:40,r:0}]});M.set('day-'+plus(t,-2),{...doc('day-'+plus(t,-2)),st:[{n:'ball',x:85,y:40,r:8}]});
  ['Spinach','Chickpeas','Lemons','Coffee','Greek yogurt'].forEach((a,i)=>S('shop',{t:a,done:i===3}));
  M.set('reset-'+y,{id:'reset-'+y,k:'reset',r:[4,3,3,4,5,3,2,4,3,4],ck:{0:true,3:true},keep:'Lunch walks and Sunday planning',stop:'Email after dinner',begin:'One free evening a week',letgo:'Finishing books I don’t like'});
}

