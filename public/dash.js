"use strict";
/* The full-page dashboard: everything in the planner at a glance, on the same entries. */
const Dash=(()=>{
Object.assign(PRE,{pill:'q',read:'b'});
const DB=$('#dash'),I={home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',plan:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',habits:'M4 12l5 5L20 6',projects:'M3 7h7l2 2h9v11H3z',year:'M12 3a9 9 0 1 0 9 9h-9z',goals:'M5 21V4h12l-2 4 2 4H5',vision:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4',body:'M3 12h4l3-7 4 14 3-7h4',meals:'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-3 2-3 8 0 9v9',library:'M5 4h4v16H5zM9 4h4v16H9zM14 5l4-1 3 15-4 1z',travel:'M21 3L3 11l7 3 3 7z'};
const NAV=[['',{home:'Home'}],['Planning',{plan:'Plan',habits:'Habits',projects:'Projects'}],['Vision',{year:'Your year',goals:'Goals',vision:'Vision board'}],['Self-care',{body:'Body',meals:'Meals'}],['Lifestyle',{library:'Library',travel:'Travel'}]],NM=Object.assign({},...NAV.map(n=>n[1]));
const SUB={plan:'Your week in one place. Drag a to-do to another day.',habits:'Tap a day when you did it.',projects:'Bigger things, a few steps at a time.',year:'How it’s adding up.',goals:'What you want, and the next step to it.',vision:'What it looks like when you get there.',body:'Water, sleep, movement and vitamins.',meals:'The week’s food, and what to buy.',library:'What you’re reading, and what’s next.',travel:'Where you’re headed.'};
let on=false,pg='home',hf='',gi=0,wk=null,html='',fresh=true,tr=0;
const st=()=>{try{localStorage.setItem('daybook.dash',JSON.stringify({on,pg}))}catch{}};
const ic=(d,c='')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,pl='M12 5v14M5 12h14';
const T=()=>today(),day=(d=T())=>doc('day-'+d),wG=()=>+set().water||8,yr=()=>T().slice(0,4),ny=()=>T().slice(5)>='12-15'?String(+yr()+1):yr();
const mvOn=d=>all('move').filter(m=>m.d===d).reduce((a,m)=>a+(+m.t||0),0),rdOn=d=>Object.values(day(d).rd||{}).reduce((a,b)=>a+(+b||0),0);
const pn=(c,t,b,a='')=>`<section class="dp ${c}">${t?`<header><h3>${t}</h3>${a}</header>`:''}${b}</section>`;
const add=(q,p,x='')=>`<form class="da" data-q="${q}" ${x}><input name="t" placeholder="${p}" aria-label="${p}" autocomplete="off" enterkeyhint="done"><button aria-label="Add">${ic(pl)}</button></form>`;
const task=t=>`<div class="dt ${t.done?'done':''} ${t.top?'top':''}" data-tk="${esc(t.id)}"><button data-a="dTick" data-id="${esc(t.id)}" role="checkbox" aria-checked="${!!t.done}" aria-label="${esc(t.t)}"><i></i></button><span>${esc(t.t)}</span></div>`;
const none=t=>`<p class="xno">${t}</p>`;
/* a small painted sky stands in until a photo is added */
const SK=[['#2b5c94','#f0b48a','#ffdca8','#16324e'],['#6a73b5','#e8a99c','#ffe6c4','#33406d'],['#2f8fb8','#bfe3e4','#fff2cd','#0f4a5e'],['#1b2858','#b4626b','#ffb27a','#141f3e'],['#3f86a8','#a9d3c0','#ffeab0','#12495a'],['#0f1a3c','#3a4a86','#cfdcff','#0a1330']];
const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const sky=id=>{const h=hash(id),[a,b,s,w]=SK[h%6],x=h%2?206:70+h%180,y=h%2?66:74+h%34,u='s'+h.toString(36);return`<svg class="cv" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path fill="url(#${u})" d="M0 0h320v128H0z"/><circle cx="${x}" cy="${y}" r="21" fill="${s}"/>${h%2?`<path d="M0 128l60-46 34 24 50-52 58 56 40-26 78 44z" fill="${w}" opacity=".9"/>`:''}<path fill="${w}" d="M0 126h320v74H0z"/>${[0,1,2,3].map(i=>`<rect x="${x-26+i*6}" y="${136+i*11}" width="${52-i*12}" height="3" rx="1.500" fill="${s}" opacity="${.8-i*.18}"/>`).join('')}</svg>`};
const pic=(o,l=true)=>`<div class="pc">${o.u?`<img alt="" src="${esc(imgSrc(o.u))}">`:sky(o.id)}${l?`<label aria-label="Change photo">${ic('M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.500 3.500 0 1 0 .01 0')}<input type="file" accept="image/*" data-cov="${esc(o.id)}" hidden></label>`:''}</div>`;
const gp=g=>{const s=g.steps||[];return g.done?1:s.length?s.filter(x=>x.done).length/s.length:0};
const pp=p=>{const t=all('task').filter(x=>x.pr===p.id);return[t,t.length?t.filter(x=>x.done).length/t.length:0]};
const goalsNow=()=>{const a=goals('year',ny());return a.length?a:goals('year',yr())};
const spark=(v,h=56)=>{const m=Math.max(1,...v),p=v.map((x,i)=>[(i/(v.length-1)*300).toFixed(1),(h-6-(x/m)*(h-14)).toFixed(1)]);return`<svg class="sp" viewBox="0 0 300 ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="xf" d="M0 ${h}L${p.map(q=>q.join(' ')).join('L')}L300 ${h}Z"/><path class="l" pathLength="1" d="M${p.map(q=>q.join(' ')).join('L')}"/></svg>`};
const med=()=>{const w=week(T()).filter(d=>d<=T()),n=f=>w.filter(f).length,hs=d=>all('habit').filter(h=>hDue(h,d)&&!+h.f);return[['water','Water',n(d=>+day(d).water>=wG())/3,'reach your water three days'],['habit','Habits',n(d=>{const a=hs(d);return a.length&&a.every(h=>hit(h,d))})/3,'finish every habit three days'],['move','Movement',w.reduce((a,d)=>a+mvOn(d),0)/90,'move for 90 minutes'],['sleep','Sleep',n(d=>+day(d).sleep>=7)/4,'sleep seven hours, four nights'],['read','Reading',w.reduce((a,d)=>a+rdOn(d),0)/50,'read 50 pages']]};

/* ---- pieces used on more than one page ---- */
const water=()=>{const n=+day().water||0;return`${n?'<button class="xlk" data-a="dReset" data-k="water">Clear water</button>':''}<div class="wt">${Gx.glass('dw',n,wG())}<div><div class="nb"><span data-gv="water">${Gx.dots(n)}</span><small data-gt="water">${n>=wG()?'That’s your water for today':`of ${wG()} glasses`}</small></div>${Gx.segs(n,wG())}<div class="rw"><button class="xb" data-a="lWater">Add a glass</button>${n?'<button class="xb xq" data-a="lWater" data-n="-1">Undo</button>':''}</div></div></div>`};
const sleep=()=>{const v=+day().sleep||0;return`${v?'<button class="xlk" data-a="dReset" data-k="sleep">Clear sleep</button>':''}${Gx.dial(v)}<p class="ct" data-gt="sleep">${sleepSay(v)}</p>`};
const medals=()=>{const m=med(),x=m.filter(a=>a[2]<1).sort((a,b)=>b[2]-a[2])[0];return`<div class="mds">${m.map(a=>`<div title="${a[1]}">${Gx.medal(a[0],a[2])}<span>${a[1]}</span></div>`).join('')}</div><p class="ct">${x?`Next up: ${x[3]}`:'Every medal is yours this week.'}</p>`};
const move=()=>{const w=week(T()),v=w.map(mvOn);return`<div class="nb">${Gx.dots(v.reduce((a,b)=>a+b,0))}<small>minutes this week</small></div>${Gx.bars(v,w.map(d=>F(d,{weekday:'narrow'})),{max:45,now:w.indexOf(T())})}`};
const pills=()=>{const a=all('pill'),h=day().pl||{};return`<div class="pls">${a.map(p=>`<button class="${h[p.id]?'on':''}" data-a="dPill" data-id="${esc(p.id)}" aria-pressed="${!!h[p.id]}">${Gx.pill(p.c||0,p.id)}<b>${esc(p.t)}</b><i>${ic(h[p.id]?'M5 12l5 5 9-10':pl)}</i></button>`).join('')}</div>${add('pill',a.length?'Add another':'Add a vitamin, like Vitamin D')}${a.length?`<button class="xlk" data-a="dPillEd">Edit list</button>`:''}`};
const grid=(ds,cls='')=>{const a=all('habit');return a.length?`<div class="hg ${cls}" style="--n:${ds.length}"><div class="xhr xhd"><span></span>${ds.map(d=>`<em class="${d===T()?'xnow':''}">${cls?F(d,{weekday:'narrow'}):+d.slice(8)}</em>`).join('')}</div>${a.map(h=>`<div class="xhr"><span>${esc(h.t)}</span>${ds.map((d,i)=>`<button class="${hit(h,d)?'on':''}" ${d>T()?'disabled':''} style="--i:${i}" data-a="dHab" data-id="${esc(h.id)}" data-d="${d}" aria-label="${esc(h.t)}, ${dm(d)}" aria-pressed="${hit(h,d)}"></button>`).join('')}</div>`).join('')}</div>`:none('No habits yet. Add one and it shows up here.')};
const times=(d,h0,h1)=>{const ev=eventsOn(d),tm=ev.filter(e=>e.s),n=new Date(),now=(n.getHours()*60+n.getMinutes()),a=Math.min(h0,...tm.map(e=>Math.floor(mins(e.s)/60))),z=Math.max(h1,...tm.map(e=>Math.ceil(mins(e.e||e.s)/60))),u=m=>((m/60-a)/(z-a)*100).toFixed(2)+'%',end=[];return`${ev.filter(e=>e.external&&!e.s).map(e=>'<p>'+esc(e.t)+' · All day</p>').join('')}<div class="tl" style="height:${(z-a)*38}px">${Array.from({length:z-a+1},(_,i)=>`<div class="xh" style="top:${i/(z-a)*100}%"><span>${clock(P(a+i)+':00')}</span></div>`).join('')}${tm.map(e=>{const s=mins(e.s),f=Math.max(s+30,e.e?mins(e.e):s+60);let c=end.findIndex(x=>x<=s);if(c<0)c=end.length;end[c]=f;return`<button class="xe" data-a="dGo" data-v="day" style="--c:${HUE[area(e.a)]};top:${u(s)};height:calc(${((f-s)/60/(z-a)*100).toFixed(2)}% - 3px);left:calc(54px + ${c*26}%)"><b>${esc(e.t)}</b><small>${clock(e.s)}</small></button>`}).join('')}${d===T()&&now>a*60&&now<z*60?`<div class="nw" style="top:${u(now)}"></div>`:''}</div>`};
const goalCard=g=>`<article class="gc">${pic(g)}<div><h4>${esc(g.t)}</h4>${Gx.ticks(gp(g),26)}<p>${g.done?'You made it':(g.steps||[]).length?`${g.steps.filter(s=>s.done).length} of ${g.steps.length} steps`:'No steps yet'}</p></div></article>`;
// Read only catalog metadata. Never create or upgrade the reader database.
async function nookSnapshot() {
  const books = await new Promise((resolve, reject) => {
    const req = indexedDB.open('ReadVaultDB');
    req.onupgradeneeded = () => req.transaction.abort();
    req.onerror = req.onblocked = () => reject(Error('Reader unavailable'));
    req.onsuccess = () => {
      const db = req.result, rows = [];
      try {
        const tx = db.transaction('books');
        tx.oncomplete = () => resolve(rows);
        tx.onabort = () => reject(tx.error);
        const cursor = tx.objectStore('books').openCursor();
        cursor.onsuccess = () => {
          const c = cursor.result;
          if (!c) return;
          const b = c.value;
          if (b?.title && !b.generalJournal) {
            const progress = Math.max(0,Math.min(100,Math.round(+b.progress || 0)));
            const done = ['read','complete'].includes(b.status) || progress === 100 || (!b.status && !!b.dateFinished);
            const current = !done && (['current','reading'].includes(b.status) || (progress > 0 && (!b.status || b.status === 'active')));
            const finished = String(b.dateFinished || '').slice(0,10);
            rows.push({title:String(b.title),author:String(b.author || ''),progress,done,current,
              finished:done && /^\d{4}-\d\d-\d\d$/.test(finished) ? finished : ''});
          }
          c.continue();
        };
      } catch (e) { reject(e); }
      finally { db.close(); }
    };
  });
  const days = new Set();
  for (const s of JSON.parse(localStorage.getItem('bn2:sessions') || '[]'))
    if (s?.seconds > 0 && /^\d{4}-\d\d-\d\d$/.test(s.date)) days.add(s.date);
  for (const b of books) if (b.finished) days.add(b.finished);
  return {books, days};
}
let linked=false, shelf=[], dates=new Set(), issue='', generation=0;
try {linked=localStorage.getItem('daybook.nook')==='on'} catch {}
async function refreshShelf(){
  if(!linked || sample)return;
  const token=++generation;
  try {
    const snapshot=await nookSnapshot();
    if(token!==generation)return;
    shelf=snapshot.books;
    dates=snapshot.days;
    issue=shelf.length?'':'No books found. Open Book Nook in this Toolbox first.';
  } catch {
    if(token!==generation)return;
    issue='Cannot refresh. Open Book Nook in the same Toolbox and browser, then retry.';
  }
  draw();
}
function nookPanel(){
  const active=shelf.filter(b=>b.current), finished=shelf.filter(b=>b.done);
  return pn('a12','Book Nook',linked?
    `<p role="status">${issue || (active.length+' reading · '+finished.length+' finished')}</p>
    ${active.map(b=>`<p><b>${esc(b.title)}</b> · ${b.progress}% ${esc(b.author)}</p><progress max="100" value="${b.progress}" style="width:100%"></progress>`).join('')}
    ${finished.length?`<details><summary>Finished books</summary>${finished.map(b=>`<p>${esc(b.title)} · ${esc(b.finished || 'Date unknown')}</p>`).join('')}</details>`:''}
    <div class="rw"><button class="xb" data-a="nRefresh">Refresh</button><button class="xlk" data-a="nToggle">Disconnect</button></div>`:
    '<p>Show reading progress, reading days and finished books from this Toolbox browser. Edit them in Book Nook.</p><button class="xb" data-a="nToggle">Connect Book Nook</button>');
}
function combinedFinished(){
  const local=all('read').filter(b=>b.done);
  const match=(s)=>String(s||'').trim().toLowerCase();
  return local.concat(shelf.filter(b=>b.finished&&!local.some(x=>match(x.t)===match(b.title)&&(!x.by||!b.author||match(x.by)===match(b.author)))).map(b=>({done:b.finished})));
}
Object.assign(A,{
  nRefresh:refreshShelf,
  nToggle(){
    linked=!linked;
    try{localStorage.setItem('daybook.nook',linked?'on':'off')}catch{}
    generation++;shelf=[];dates.clear();issue=linked?'Checking your library…':'';
    if(linked)refreshShelf();
    draw();
  },
  dReset({k}){
    if(!['water','sleep'].includes(k)||!confirm('Clear today’s '+k+' entry?'))return;
    step1(()=>upd('day-'+T(),{[k]:0}));
    render();toast('Entry cleared',undo);
  },
  dClearDay(){
    const d=$('#clearDate').value;
    if(!d||!confirm('Clear the check-in, habit marks, meals, vitamin checks and movement logs for '+d+'? Keep tasks, notes, books and planner pages.'))return;
    step1(()=>{
      const o={...day(d)};
      for(const k of ['water','sleep','energy','mood','h','meals','pl','focus'])delete o[k];
      put(o);
      all('move').filter(m=>m.d===d).forEach(m=>del(m.id));
    });
    $('#dlg').close();render();toast('Daily logs cleared',undo);
  }
});
addEventListener('focus',refreshShelf);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshShelf()});
addEventListener('storage',e=>{if(e.key==='bn2:sessions')refreshShelf()});

const cur=()=>{const a=all('read').filter(b=>!b.done);return a.find(b=>b.at)||a[0]};
const reading=b=>{const p=Math.max(1,+b.p||250),d=Array.from({length:14},(_,i)=>rdOn(plus(T(),i-13))),t=+(day().rd||{})[b.id]||0,av=Math.round(d.reduce((a,x)=>a+x,0)/Math.max(1,d.filter(Boolean).length)),left=p-(b.at||0);return`<div class="rn"><div class="xbk" style="--c:${BC[hash(b.id)%6]}"><b>${esc(b.t)}</b><span>${esc(b.by||'')}</span></div><div class="ri"><h2>${esc(b.t)}</h2><p>${b.by?esc(b.by)+', ':''}${p} pages</p><div class="st2"><button data-a="dRead" data-id="${esc(b.id)}" data-n="-1" aria-label="One page less">${ic('M5 12h14')}</button><div class="nb">${Gx.dots(t)}<small>pages today</small></div><button data-a="dRead" data-id="${esc(b.id)}" data-n="1" aria-label="One page more. Hold to go faster">${ic(pl)}</button></div>${Gx.ticks((b.at||0)/p,44)}<div class="tw"><span>Page ${b.at||0} of ${p}</span><span>${av?`About ${Math.ceil(left/av)} days left`:'Hold + to go faster'}</span></div></div></div>${spark(d)}<div class="rw"><button class="xb" data-a="dBookDone" data-id="${esc(b.id)}">Finished it</button><button class="xb xq" data-a="dBookEd" data-id="${esc(b.id)}">Edit</button></div>`};
const BC=['#c5532f','#2f6f8f','#3e7d4f','#7a3e6b','#22395f','#b98a2c'];

const PGS={
home(){const t=T(),td=tasksOn(t),o=td.filter(x=>!x.done),n=set().name,h=new Date().getHours(),nx=eventsOn(t).find(e=>e.s&&mins(e.s)>h*60+new Date().getMinutes()),b=cur(),g=goalsNow();
 return`<section class="dp hero dk"><canvas id="hs" aria-hidden="true"></canvas><div class="hi"><p>${F(t,{weekday:'long',month:'long',day:'numeric'})}</p><h1>${h<12?'Good morning':h<18?'Good afternoon':'Good evening'}${n?', '+esc(n):''}</h1><div class="hn"><div>${Gx.dots(o.length)}<small>to do</small></div><div>${Gx.dots(td.length-o.length)}<small>done</small></div><div>${Gx.dots(all('habit').filter(x=>hit(x,t)).length)}<small>habits</small></div></div><span class="nx">${nx?`Next, ${esc(nx.t)} at ${clock(nx.s)}`:'The sun climbs as you finish things.'}</span></div></section>`
 +pn('a4 tdy','Today',`<div class="ls">${td.sort((a,b)=>!!a.done-!!b.done||!!b.top-!!a.top).slice(0,8).map(task).join('')||none('Nothing yet. What’s one thing?')}</div>${add('task','Add a to-do')}`,'<button class="xlk" data-a="dPg" data-n="plan">Plan</button>')
 +pn('a4','Water',water())+pn('a4','Sleep',sleep())+pn('a4','Movement',move(),'<button class="xlk" data-a="dPg" data-n="body">Add</button>')
 +pn('a8','Habits this week',grid(week(t),'wk'),'<button class="xlk" data-a="dPg" data-n="habits">See all</button>')+pn('a4','Medals this week',medals())
 +pn('a4','Your day',times(t,8,19),'<button class="xlk" data-a="dGo" data-v="day">Open day</button>')
 + (linked ? nookPanel() : '<div class="a12"><button class="xlk" data-a="dPg" data-n="library">Reading · Connect Book Nook</button></div>')
 +(linked&&!b?'':b?pn('a8 dk rd','Reading now',reading(b)):pn('a8 dk rd','Reading',`<div class="xem"><h2>What are you reading?</h2>${add('book','Book title')}</div>`))
 +(g.length?`<div class="row a12"><h3>Goals</h3><div class="cds">${g.slice(0,4).map(goalCard).join('')}</div></div>`:'')},
plan(){wk??=T();const w=week(wk),so=all('task').filter(t=>!t.d&&!t.pr&&!t.done),late=all('task').filter(t=>t.d&&t.d<T()&&!t.done&&!w.includes(t.d));return`<div class="a12 wh"><button data-a="dWk" data-n="-7" aria-label="Previous week">${ic('M15 5l-7 7 7 7')}</button><b>${dm(w[0])} to ${dm(w[6])}</b><button data-a="dWk" data-n="7" aria-label="Next week">${ic('M9 5l7 7-7 7')}</button>${w.includes(T())?'':'<button class="xlk" data-a="dWk" data-n="0">This week</button>'}</div><div class="a12 cols">${w.map(d=>`<section class="col ${d===T()?'xnow':''}" data-day="${d}"><header><span>${F(d,{weekday:'short'})}</span><b>${+d.slice(8)}</b></header>${eventsOn(d).map(e=>`<button class="ec" data-a="dGo" data-v="day" data-d="${d}" style="--c:${HUE[area(e.a)]}">${e.s?`<small>${clock(e.s)}</small>`:''}${esc(e.t)}</button>`).join('')}${tasksOn(d).map(task).join('')}${add('task','Add',`data-d="${d}"`)}</section>`).join('')}</div>`
 +pn('a4','Sort later',`<div data-day="" class="ls drop">${[...late,...so].map(task).join('')||none('Drop to-dos here when they don’t have a day.')}</div>${add('task','Catch a thought','data-d=""')}`)+pn('a4','Today, hour by hour',times(T(),8,18))+pn('a4','Habits',grid(w,'wk'))},
habits(){const ds=last30(),a=all('habit');return pn('a12','Last 30 days',`<div class="sx">${grid(ds)}</div>${add('habit','Add a habit')}`)+a.map(h=>{const v=[0,1,2,3,4,5,6].map(k=>{let n=0;for(let i=0;i<84;i++){const d=plus(T(),-i);if(D(d).getDay()===k&&hit(h,d))n++}return n}),s=streak(h),r=rate(h,ds),mx=Math.max(...v);return`<section class="dp a3 hb">${pic(h)}<div class="inr"><h4>${esc(h.t)}</h4><div class="nb">${Gx.dots(s)}<small>${+h.f?(s===1?'week':'weeks'):s===1?'day':'days'} in a row</small></div>${Gx.bars(v,['S','M','T','W','T','F','S'],{fmt:()=>''})}<p>${mx?`${Math.round(r.need?r.got/r.need*100:0)}% this month. Most often on ${['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'][v.indexOf(mx)]}.`:'Starts filling in as you go.'}</p></div></section>`}).join('')},
projects(){return projs().map(p=>{const[t,r]=pp(p),nx=t.find(x=>!x.done);return`<section class="dp a4 pj">${pic(p)}<div class="inr"><h4>${esc(p.t||'Untitled')}</h4><div class="tw"><span>${['Someday','In progress','Finished'][p.st]??'In progress'}</span><span>${p.due?'Due '+dm(p.due):''}</span></div>${Gx.ticks(r,40)}<div class="tw"><span>${t.filter(x=>x.done).length} of ${t.length} steps</span><span>${Math.round(r*100)}%</span></div>${nx?`<small>Next step</small>${task(nx)}`:''}${add('ptask','Add a step',`data-p="${esc(p.id)}"`)}</div></section>`}).join('')+pn('a4 nw_','Start something new',add('project','Name the project'))},
year(){const y=yr(),a=all('habit'),f=d=>{const l=hf?a.filter(h=>h.id===hf):a.filter(h=>hDue(h,d)&&!+h.f||hit(h,d));return l.length?l.filter(h=>hit(h,d)).length/l.length:0},r=(doc('reset-'+y).r||[]).slice();while(r.length<10)r.push(0);const lo=r.some(Boolean)?r.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0])[0][1]:-1,ms=Array.from({length:12},(_,i)=>`${y}-${P(i+1)}`);
 return pn('a12',`Habits in ${y}`,`<div class="cps"><button class="${hf?'':'on'}" data-a="dHf" data-n="">All</button>${a.map(h=>`<button class="${hf===h.id?'on':''}" data-a="dHf" data-n="${esc(h.id)}">${esc(h.t)}</button>`).join('')}</div><div class="sx" data-end>${Gx.heat(y,f)}</div>`)
 +pn('a7','Life wheel',`${Gx.wheel(r)}<p class="ct">${lo<0?'Drag each slice out to how full that part of life feels.':`${Gx.LW[lo]} could use the most care right now.`}</p>`)
 +pn('a5','Mood, month by month',`${Gx.bars(ms.map(m=>{const v=mDays(m).map(d=>+day(d).mood).filter(Boolean);return v.length?Math.round(v.reduce((a,b)=>a+b)/v.length*10)/10:0}),['J','F','M','A','M','J','J','A','S','O','N','D'],{max:5,now:+T().slice(5,7)-1})}`)
 +pn('a4','To-dos finished',`<div class="nb">${Gx.dots(all('task').filter(t=>t.done&&(t.d||t.c||'').startsWith(y)).length)}<small>this year</small></div>`)+pn('a4','Minutes moving',`<div class="nb">${Gx.dots(all('move').filter(m=>m.d?.startsWith(y)).reduce((s,m)=>s+(+m.t||0),0))}<small>this year</small></div>`)+pn('a4','Books finished',`<div class="nb">${Gx.dots(combinedFinished().filter(b=>(b.done||'').startsWith(y)).length)}<small>this year</small></div>`)},
goals(){const a=goalsNow();if(gi>=a.length)gi=0;const g=a[gi];return(g?`<section class="dp a12 gf">${pic(g)}<div class="inr"><h2>${esc(g.t)}</h2><div class="nb">${Gx.dots(Math.round(gp(g)*100))}<small>percent there</small></div>${Gx.ticks(gp(g),60)}<div class="ls">${(g.steps||[]).map((s,i)=>`<div class="dt ${s.done?'done':''}"><button data-a="dStep" data-id="${esc(g.id)}" data-i="${i}" role="checkbox" aria-checked="${!!s.done}" aria-label="${esc(s.t)}"><i></i></button><span>${esc(s.t)}</span></div>`).join('')}</div>${add('step','Add a step',`data-id="${esc(g.id)}"`)}</div></section>`:'')+`<div class="row a12"><div class="cds">${a.map((x,i)=>`<button class="gb ${i===gi?'on':''}" data-a="dGi" data-n="${i}">${goalCard(x).replace(/<label.*?<\/label>/,'')}</button>`).join('')}</div></div>`+pn('a12',`New goal for ${ny()}`,add('goal','Run a 5K'))},
vision(){const v=all('vis');return v.length?`<div class="a12 vb">${v.map((x,i)=>x.w?`<div class="vw t${i%4}">${esc(x.w)}</div>`:`<img alt="" class="t${i%4}" src="${x.a?esc(imgSrc(x.a)):esc(x.img)}">`).join('')}</div><div class="a12 rw"><button class="xb" data-a="dVis">Add photos or words</button></div>`:pn('a12','',`<div class="xem"><h2>What does ${ny()} look like?</h2><button class="xb" data-a="dVis">Add photos or words</button></div>`)},
body(){const e=last30().slice(-14);return pn('a4 dk','Water',water())+pn('a4 dk','Sleep',sleep())+pn('a4','Movement',`${move()}<div class="cps">${['Walk','Run','Strength','Yoga','Bike','Dance'].map(n=>`<button data-a="dMove" data-n="${n}">${n}</button>`).join('')}</div>`)+pn('a8','Vitamins',pills())+pn('a4','Medals this week',medals())+pn('a6','Sleep, last two weeks',Gx.bars(e.map(d=>+day(d).sleep||0),e.map(d=>+d.slice(8)),{max:9,now:13}))+pn('a6','Mood, last two weeks',Gx.bars(e.map(d=>+day(d).mood||0),e.map(d=>+d.slice(8)),{max:5,now:13}))},
meals(){const w=week(T());return`<div class="a12 cols ml7">${w.map(d=>{const m=day(d).meals||{};return`<section class="col ${d===T()?'xnow':''}"><header><span>${F(d,{weekday:'short'})}</span><b>${+d.slice(8)}</b></header>${[['b','Breakfast'],['l','Lunch'],['d','Dinner']].map(([k,l])=>`<label class="mx mk${k}"><small>${l}</small><textarea rows="2" data-meal="${d}|${k}" placeholder="Add">${esc(m[k]||'')}</textarea></label>`).join('')}</section>`}).join('')}</div>`+pn('a6','Groceries',`<div class="ls two">${all('shop').map(task).join('')||none('Nothing on the list.')}</div>${add('shop','Add to the list')}`)},
library(){const b=cur(),a=all('read'),nx=a.filter(x=>!x.done&&x!==b),dn=a.filter(x=>x.done).sort((p,q)=>p.done<q.done?1:-1),y=yr(),sp=x=>`<button class="xbk sm" style="--c:${BC[hash(x.id)%6]}" data-a="dBookEd" data-id="${esc(x.id)}"><b>${esc(x.t)}</b><span>${esc(x.by||'')}</span></button>`,ds=mDays(T().slice(0,7));return nookPanel()+(linked&&!b?'':b?pn('a7 dk rd','Reading now',reading(b)):pn('a7 dk rd','Reading',`<div class="xem"><h2>What are you reading?</h2></div>`))+pn('a5','Reading days',`<div class="cal2">${Array.from({length:(D(ds[0]).getDay()-(+set().start)+7)%7},()=>'<i></i>').join('')}${ds.map(d=>`<i class="${rdOn(d)||dates.has(d)?'on':''} ${d===T()?'xnow':''}">${+d.slice(8)}</i>`).join('')}</div><p class="ct">${ds.filter(d=>rdOn(d)||dates.has(d)).length} days with a book this month</p>`)
 +pn('a5',`Finished in ${y}`,`<div class="nb">${Gx.dots(combinedFinished().filter(x=>x.done.startsWith(y)).length)}<small>books</small></div>${Gx.bars(Array.from({length:12},(_,i)=>combinedFinished().filter(x=>x.done.startsWith(`${y}-${P(i+1)}`)).length),['J','F','M','A','M','J','J','A','S','O','N','D'],{now:+T().slice(5,7)-1,max:3})}`)
 +pn('a7 dk','On your shelves',`<small>Up next</small><div class="shf">${nx.map(sp).join('')||none('Add what you want to read next.')}</div>${dn.length?`<small>Finished</small><div class="shf">${dn.map(sp).join('')}</div>`:''}${add('book','Add a book')}`)},
travel(){const a=trips().filter(t=>!(t.to||t.from)||(t.to||t.from)>=T()).sort((x,y)=>(x.from||'9')<(y.from||'9')?-1:1);if(tr>=a.length)tr=0;const t=a[tr];if(!t)return pn('a12','',`<div class="xem"><h2>Where to next?</h2>${add('trip','Beach weekend')}</div>`);const it=all('titem').filter(x=>x.p===t.id),n=t.from?span(T(),t.from):null;return`<section class="dp a12 dk tp">${pic(t)}<div class="inr"><small>${n===null?'Someday':n>0?'Coming up':'Happening now'}</small><h2>${esc(t.t||'Untitled trip')}</h2><p>${t.from?dwm(t.from)+(t.to?' to '+dwm(t.to):''):'Pick dates to start the countdown'}</p><div class="rw"><label class="xb xq">From <input type="date" data-trip="${esc(t.id)}|from" value="${esc(t.from||'')}"></label><label class="xb xq">To <input type="date" data-trip="${esc(t.id)}|to" value="${esc(t.to||'')}"></label></div></div>${n>0?`<div class="cd">${Gx.dots(n)}<small>${n===1?'day':'days'} to go</small></div>`:''}</section>`+[['book','To book'],['do','To do there'],['pack','To pack']].map(([k,l])=>{const x=it.filter(i=>i.w===k);return pn('a4',l,`${Gx.ticks(x.length?x.filter(i=>i.done).length/x.length:0,36)}<div class="ls">${x.map(task).join('')}</div>${add('titem','Add',`data-p="${esc(t.id)}" data-w="${k}"`)}`)}).join('')+`<div class="row a12"><div class="cds">${a.map((x,i)=>`<button class="gb ${i===tr?'on':''}" data-a="dTr" data-n="${i}"><article class="gc">${pic(x,false)}<div><h4>${esc(x.t||'Untitled trip')}</h4><p>${x.from?dm(x.from):'No dates yet'}</p></div></article></button>`).join('')}</div></div>`+pn('a4','Another trip',add('trip','Name it'))}
};

/* ---- drawing ---- */
function draw(){if(!on||!ready)return;DB.dataset.th=set().dth==='glow'?'glow':'day';const h=PGS[pg]();if(h!==html){const m=$('#dmain'),f=m.contains(document.activeElement)?document.activeElement:null,q=f?.form?.dataset,key=q&&f.name?`form[data-q="${q.q}"]${['d','p','id','w'].filter(k=>q[k]!=null).map(k=>`[data-${k}="${CSS.escape(q[k])}"]`).join('')} [name=${f.name}]`:'',val=f?.value,sx=$$('.sx,.cols,.cds',m).map(e=>e.scrollLeft);html=h;
  $('#dgrid').innerHTML=h;$('#dhead').innerHTML=pg==='home'?'':`<h1>${NM[pg]}</h1><p>${SUB[pg]}</p>`;$$('#dnav [data-n]').forEach(b=>{const o=b.dataset.n===pg;b.classList.toggle('on',o);o?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});$('#dttl').textContent=pg==='home'?'':NM[pg];
  if(fresh){$$('[data-end]',m).forEach(e=>e.scrollLeft=1e4);const n=$('.cols .xnow',m);if(n)n.parentNode.scrollLeft=n.offsetLeft-14;m.scrollTop=0}else $$('.sx,.cols,.cds',m).forEach((e,i)=>e.scrollLeft=sx[i]||0);
  if(key){const i=$(key,m);if(i){i.value=val;i.focus({preventScroll:true})}}Gx.mount(m);const g=$('#dgrid');if(fresh&&!Scene.still){g.classList.remove('xin');g.offsetWidth;g.classList.add('xin');clearTimeout(draw.t);draw.t=setTimeout(()=>g.classList.remove('xin'),2200)}fresh=false}
 if($('#dsy'))$('#dsy').textContent=DaybookSync.label();$('#dth').innerHTML=ic(DB.dataset.th==='glow'?'M12 4V2M12 22v-2M4 12H2M22 12h-2M6 6L4.500 4.500M19.500 19.500L18 18M6 18l-1.500 1.500M19.500 4.500L18 6M12 8a4 4 0 1 0 .01 0':'M19 14.500A8 8 0 0 1 9.500 5 8 8 0 1 0 19 14.500z')+`<span>${DB.dataset.th==='glow'?'Daylight':'Glow'}</span>`}
function go(n){if(n==="library")refreshShelf();if(!PGS[n])return;pg=n;fresh=true;html='';DB.classList.remove('nav');draw();st()}
function build(){DB.innerHTML=`<aside id="dnav"><div class="lg"><img src="linen.webp" alt="" hidden>${ic('M5 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5zM8.500 3v18')}<b>Daybook</b><button data-a="dNav" aria-label="Close menu">${ic('M6 6l12 12M18 6L6 18')}</button></div><nav>${NAV.map(([t,o])=>`${t?`<h6>${t}</h6>`:''}${Object.entries(o).map(([k,l])=>`<button data-a="dPg" data-n="${k}">${ic(I[k])}<span>${l}</span></button>`).join('')}`).join('')}</nav><footer><button data-a="dGo">${ic('M4 4h7a2 2 0 0 1 1 2 2 2 0 0 1 1-2h7v15h-7l-1 2-1-2H4zM12 6v14')}<span>Paper planner</span></button><button data-a="dClose">${ic('M3 16c3-2 6-2 9 0s6 2 9 0M3 20c3-2 6-2 9 0s6 2 9 0M12 4a4.500 4.500 0 0 1 4.500 7.500h-9A4.500 4.500 0 0 1 12 4z')}<span>Sky view</span></button><button data-a="dTheme" id="dth"></button>${window.DaybookStore?`<button data-a="sync">${ic('M20 7v5h-5M4 17v-5h5M19 12a7 7 0 0 0-12.500-3.500L4 12M5 12a7 7 0 0 0 12.500 3.500L20 12')}<span id="dsy"></span></button>`:''}<button data-a="settings"><span>Clear daily logs</span></button><button data-a="settings">${ic('M4 7h10M18 7h2M4 17h2M10 17h10M16 5a2 2 0 1 0 .01 0M8 15a2 2 0 1 0 .01 0')}<span>Settings</span></button></footer></aside><div id="dscr" data-a="dNav"></div><div id="dmain" tabindex="-1"><div id="dbar"><button data-a="dNav" aria-label="Menu">${ic('M4 7h16M4 12h16M4 17h10')}</button><b id="dttl"></b><form class="da ct_" style="min-width:0" data-q="catch"><input name="t" placeholder="Quick note" style="min-width:0;width:100%" aria-label="Catch a thought, sort it later" autocomplete="off" enterkeyhint="done"></form><button data-a="dClose" style="width:auto;white-space:nowrap;padding:0 6px">Sky view</button><button data-a="dGo" style="width:auto;padding:0 6px">Planner</button></div><header id="dhead"></header><div id="dgrid"></div></div>`}
function open(e){refreshShelf();if(!DB.firstChild)build();on=true;fresh=true;html='';DB.hidden=false;$('#life').inert=true;setTimeout(()=>document.body.classList.toggle('dashon',on),Scene.still?0:740);const b=e?.getBoundingClientRect?.();draw();st();if(b&&!Scene.still){const x=b.left+b.width/2,y=b.top+b.height/2;DB.animate([{clipPath:`circle(0 at ${x}px ${y}px)`},{clipPath:`circle(${Math.hypot(innerWidth,innerHeight)}px at ${x}px ${y}px)`}],{duration:720,easing:'cubic-bezier(.4,0,.2,1)'})}}
function close(){on=false;document.body.classList.remove('dashon');st();DB.classList.remove('nav');$('#life').inert=false;const b=$('#dopen').getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,end=()=>{if(on)return;DB.hidden=true;$('#dgrid').innerHTML=''};Scene.run(true);Life.draw();if(Scene.still)return end();DB.animate([{clipPath:`circle(${Math.hypot(innerWidth,innerHeight)}px at ${x}px ${y}px)`},{clipPath:`circle(0 at ${x}px ${y}px)`}],{duration:480,easing:'cubic-bezier(.4,0,.2,1)'}).onfinish=end}
/* the live sky, copied into the banner on Home */
let fc=0;Scene.after(c=>{if(!on||pg!=='home'||DB.dataset.th==='glow')return;const h=$('#hs');if(!h||(++fc&1&&innerWidth<900))return;const W=h.clientWidth,H=h.clientHeight;if(!W)return;const r=Math.min(1.5,devicePixelRatio||1);if(h.width!==Math.round(W*r)){h.width=Math.round(W*r);h.height=Math.round(H*r)}const sh=Math.min(c.height,c.width*H/W),sw=sh*W/H;h.getContext('2d').drawImage(c,(c.width-sw)/2,Math.max(0,Math.min(c.height-sh,c.height*(sh<c.height*.7&&c.height>c.width?.35:.4)-sh/2)),sw,sh,0,0,h.width,h.height)});
setInterval(()=>{if(!on||planOpen)return;const h=$('#hs');let see=DB.dataset.th==='glow';if(!see&&h){const b=h.getBoundingClientRect();see=b.bottom>0}Scene.run(see)},400);

/* ---- doing things ---- */
Object.assign(A,{
 dOpen(d,e){open(e)},dClose(){close()},dPg(d){go(d.n)},dNav(){DB.classList.toggle('nav')},dGo(d){if(d.d)ui.day=d.d;DB.classList.remove('nav');A.lPlan({v:d.v})},dVis(){close();Life.goto(8,false)},
 dTheme(){step1(()=>upd('setup-main',{dth:set().dth==='glow'?'':'glow'}));fresh=true;html='';draw()},
 dTick(d,e){if(DB.dataset.moved)return;const w=e.closest('.dt'),was=doc(d.id).done;w.classList.toggle('done',!was);if(!was&&!Scene.still)w.classList.add('pop_');setTimeout(()=>{step1(()=>upd(d.id,{done:!was}));if(!was){Scene.flare(.6)}render()},was||Scene.still?0:420)},
 dHab(d,e){const id='day-'+d.d,h={...doc(id).h};if(h[d.id])delete h[d.id];else h[d.id]=1;step1(()=>upd(id,{h}));render()},
 dPill(d,e){const h={...day().pl},w=!h[d.id];if(w)h[d.id]=1;else delete h[d.id];if(w&&!Scene.still)$('.pl',e).animate([{transform:'none'},{transform:'translateY(-16px) rotate(-20deg)',offset:.35},{transform:'translateY(3px) rotate(6deg) scale(1.04,.95)',offset:.75},{transform:'none'}],{duration:520,easing:'cubic-bezier(.3,.7,.3,1)'});setTimeout(()=>{step1(()=>upd('day-'+T(),{pl:h}));render()},w&&!Scene.still?430:0)},
 dPillEd(d,e){openPop(`<h3>Vitamins</h3>${all('pill').map(p=>`<div class="fl" style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="flex:1">${esc(p.t)}</span><button class="bt" data-a="dPillC" data-id="${esc(p.id)}">Color</button><button class="bt red" data-a="dDel" data-id="${esc(p.id)}">Remove</button></div>`).join('')}`,e)},dPillC(d){step1(()=>upd(d.id,{c:((doc(d.id).c||0)+1)%6}));render()},dDel(d){closePop();step1(()=>del(d.id));toast('Removed',undo);render()},
 dHf(d){hf=d.n;fresh=true;html='';draw()},dDay(d){if(d.d<=T())A.dGo({v:'day',d:d.d})},dGi(d){gi=+d.n;draw();$('#dmain').scrollTo({top:0,behavior:'smooth'})},dTr(d){tr=+d.n;draw()},dWk(d){wk=+d.n?plus(wk,+d.n):T();fresh=true;draw()},
 dStep(d){const o=doc(d.id);step1(()=>upd(d.id,{steps:o.steps.map((s,i)=>i===+d.i?{...s,done:!s.done}:s)}));render()},
 dMove(d,e){openPop(`<h3>${d.n}</h3><div class="bs">${[10,20,30,45,60].map(m=>`<button class="bt" data-a="dMv" data-n="${d.n}" data-m="${m}">${m} min</button>`).join('')}</div>`,e)},dMv(d){closePop();step1(()=>make('move',{n:d.n,d:T(),t:+d.m}));toast(`${d.m} min ${d.n.toLowerCase()} added`,undo);render()},
 dRead(d){if(A.dRead.held)return;readBy(d.id,+d.n);render()},dBookDone(d){const b=doc(d.id);step1(()=>upd(d.id,{done:T(),at:+b.p||b.at||0}));toast('Finished. On to the next one',undo);render()},
 dBookEd(d,e){const b=doc(d.id);openPop(`<h3>${esc(b.t)}</h3><form data-q="bookEd" data-id="${esc(d.id)}"><label class="fl">Title<input name="t" value="${esc(b.t)}" required></label><label class="fl">Author<input name="by" value="${esc(b.by||'')}"></label><label class="fl">Pages<input name="p" type="number" min="1" max="5000" value="${esc(b.p||250)}"></label><label class="fl">On page<input name="at" type="number" min="0" max="5000" value="${esc(b.at||0)}"></label><div class="bs"><button class="bt main">Save</button>${b.done?`<button type="button" class="bt" data-a="dBookBack" data-id="${esc(d.id)}">Read again</button>`:''}<button type="button" class="bt red" data-a="dDel" data-id="${esc(d.id)}">Remove</button></div></form>`,e)},dBookBack(d){closePop();step1(()=>upd(d.id,{done:'',at:0}));render()}});
const readBy=(id,n)=>{const b=doc(id),o=day().rd||{},v=Math.max(0,(+o[id]||0)+n),k=v-(+o[id]||0);if(!k)return;step1(()=>{upd('day-'+T(),{rd:{...o,[id]:v}});upd(id,{at:clamp((+b.at||0)+k,0,+b.p||5000)})})};
/* hold plus or minus and the pages run */
DB.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-a=dRead]');if(!b)return;const{id,n}=b.dataset;let t=0,k=0;const step=()=>{A.dRead.held=true;readBy(id,+n*(k>14?5:1));k++;render();t=setTimeout(step,Math.max(45,190-k*12))};t=setTimeout(step,420);const up=()=>{clearTimeout(t);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);setTimeout(()=>A.dRead.held=false,30)};addEventListener('pointerup',up);addEventListener('pointercancel',up)});
/* pick a to-do up and drop it on another day */
DB.addEventListener('pointerdown',e=>{const w=e.target.closest('.dt[data-tk]');if(!w||pg!=='plan'||e.button)return;const x0=e.clientX,y0=e.clientY,tc=e.pointerType!=='mouse';let g=null,to=null,hold=tc?setTimeout(()=>lift(x0,y0),280):0;
 const lift=(x,y)=>{const b=w.getBoundingClientRect();g=w.cloneNode(true);g.classList.add('xgh');g.style.width=b.width+'px';g.dx=x-b.left;g.dy=y-b.top;document.body.append(g);w.classList.add('lf');put_(x,y);navigator.vibrate?.(8)},put_=(x,y)=>{g.style.transform=`translate(${x-g.dx}px,${y-g.dy}px) rotate(1.6deg)`;const c=document.elementFromPoint(x,y)?.closest('[data-day]');if(c!==to){to?.classList.remove('ov');to=c;to?.classList.add('ov')}const s=$('.cols',DB),r=s.getBoundingClientRect();if(x>r.right-36)s.scrollLeft+=14;else if(x<r.left+36)s.scrollLeft-=14};
 const mv=q=>{if(g){q.preventDefault();put_(q.clientX,q.clientY)}else if(Math.hypot(q.clientX-x0,q.clientY-y0)>7){if(tc)up(q);else lift(q.clientX,q.clientY)}},tm=q=>{if(g)q.preventDefault()},up=()=>{clearTimeout(hold);removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);DB.removeEventListener('touchmove',tm);if(!g)return;g.remove();w.classList.remove('lf');to?.classList.remove('ov');DB.dataset.moved=1;setTimeout(()=>delete DB.dataset.moved,60);if(to&&to.dataset.day!==(doc(w.dataset.tk).d||'')){step1(()=>upd(w.dataset.tk,{d:to.dataset.day}));toast(to.dataset.day?`Moved to ${F(to.dataset.day,{weekday:'long'})}`:'Saved for later',undo);render()}};
 addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up);DB.addEventListener('touchmove',tm,{passive:false})});
document.addEventListener('submit',e=>{const f=e.target,q=f.dataset.q;if(!q)return;e.preventDefault();e.stopImmediatePropagation();const t=(f.t.value||'').trim();if(!t)return;const d=f.dataset;if(q==='bookEd'){step1(()=>upd(d.id,{t,by:f.by.value.trim(),p:+f.p.value||250,at:+f.at.value||0}));closePop();return render()}f.t.value='';
 step1(()=>({task:()=>make('task',{t,d:d.d??T()}),catch:()=>make('task',{t,d:''}),habit:()=>ADD.habit(t),project:()=>ADD.project(t),ptask:()=>ADD.ptask(t,d.p),goal:()=>ADD.goal(t,'year',ny()),step:()=>ADD.step(t,d.id),shop:()=>ADD.shop(t),titem:()=>ADD.titem(t,d.p,d.w),trip:()=>make('trip',{t}),pill:()=>make('pill',{t,c:all('pill').length%6}),book:()=>make('read',{t,p:250,at:0})})[q]?.());if(q==='catch')toast('Saved to Sort later, in Plan',undo);render()},true);
document.addEventListener('change',async e=>{const f=e.target,d=f.dataset;if(d.meal){const[x,k]=d.meal.split('|');step1(()=>upd('day-'+x,{meals:{...day(x).meals,[k]:f.value.trim()}}));html=''}else if(d.trip){const[i,k]=d.trip.split('|');step1(()=>upd(i,{[k]:f.value}));f.blur();render()}else if(d.cov&&f.files[0]){busy_('Adding photo');try{const{c}=await readImg(f.files[0],1200);const u=await store_(c,false);step1(()=>upd(d.cov,{u}));toast('Photo added',undo);render()}catch{toast('Couldn’t add that here')}}});
function sampleData(){const t=T(),S=(id,o)=>M.set(id,{id,...o});[['Vitamin D',0],['Magnesium',3],['Omega-3',2],['Iron',1]].forEach(([n,c],i)=>S('q0000'+i,{k:'pill',t:n,c}));[['Pride and Prejudice','Jane Austen',432,196,''],['The Secret Garden','Frances Hodgson Burnett',331,0,''],['Middlemarch','George Eliot',880,0,''],['Little Women','Louisa May Alcott',449,449,plus(t,-20)],['Emma','Jane Austen',474,474,plus(t,-52)],['Jane Eyre','Charlotte Brontë',532,532,plus(t,-96)]].forEach(([a,by,p,at,done],i)=>S('b0000'+i,{k:'read',t:a,by,p,at,done}));for(let i=0;i<14;i++){const id='day-'+plus(t,-i),v=[12,22,0,18,31,9,24,16,0,27,14,20,8,25][i];M.set(id,{...doc(id),rd:{b00000:v},...(i?{}:{pl:{q00000:1}})})}}
function start(){refreshShelf();let j={};try{j=JSON.parse(localStorage.getItem('daybook.dash'))||{}}catch{}if(PGS[j.pg])pg=j.pg;return!!j.on}
return{draw,open,close,go,sample:sampleData,start,get on(){return on}}
})();
