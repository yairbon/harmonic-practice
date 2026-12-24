import * as S from './store.js';
import {emptyFilter,tapWeek,applyFilter} from './filter.js';
import {rich,esc,fitMath} from './math.js';
import {LABS,openLab,closeLab,refreshLab} from './labs.js';
import {SHEET} from './sheet.js';

const $=s=>document.querySelector(s),view=$('#view');
let topics,qs=[],byId={},TD={},F=load('hf',emptyFilter()),session=load('hs',{ids:[],title:''}),live=null;
function load(k,d){try{return {...d,...JSON.parse(sessionStorage.getItem(k)||'{}')}}catch{return d}}
const keep=()=>{try{sessionStorage.setItem('hf',JSON.stringify(F));sessionStorage.setItem('hs',JSON.stringify(session))}catch{}};
const SRC={exam:'בחינות',american:'מאגר אמריקאי',booklet:'חוברת התרגילים',homework:'שיעורי בית'};
const LV={high:'שכיחות גבוהה',medium:'שכיחות בינונית',low:'שכיחות נמוכה'};
const KIND={first:'הכלי הפותח',trap:'מלכודת',solve:'פתרון'};
const HEB='אבגדהו';
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),3200)};
const spec=t=>`<span class="spec" role="img" aria-label="הופיע ב־${t.exam_count} מתוך 12 בחינות">${topics.exams.map(e=>`<i${t.exams.includes(e.id)?' class="on"':''}></i>`).join('')}</span>`;
const badge=t=>`<span class="freq ${t.frequency}">${spec(t)}<span>${LV[t.frequency]}, ${t.exam_count}/12</span></span>`;
const plural=(n,one,many)=>n===1?one:`${n} ${many}`;
const start=(ids,title)=>{if(!ids.length)return;session={ids,title};keep();location.hash='#/q/'+ids[0]};

/* ---------- home ---------- */
const dayPick=a=>a[Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)%a.length];
const side=a=>a==='D'||a==='E'?'fr':'tm';
function home(sel){
  view.className='wide home';
  const due=S.dueErrors().filter(([id])=>byId[id]).map(([id])=>id),P=S.state().progress,hy=applyFilter(qs,{...emptyFilter(),high:true}),left=hy.filter(q=>!P[q.id]);
  const T=topics.topics,c=TD[sel]||T.reduce((a,b)=>b.exam_count>a.exam_count?b:a),n=qs.filter(q=>q.topics.includes(c.id)).length,has=qs.length>0;
  const q=has&&dayPick(left.length?left:hy),done=qs.filter(q=>P[q.id]).length;
  const traps=T.filter(t=>t.frequency==='high'&&t.id!==c.id).sort((a,b)=>b.exam_count-a.exam_count),d0=Math.floor(Date.now()/864e5)%traps.length,three=[0,1,2].map(k=>traps[(d0+k*3)%traps.length]);
  view.innerHTML=`<section class="hero"><h1>מה באמת חוזר בבחינה</h1>
   <div class="plot"><div class="big" id="spec">${T.map(t=>`<button data-t="${t.id}" aria-pressed="${t===c}" aria-label="${esc(t.name)}, ${t.exam_count} מתוך 12"><i style="height:${t.exam_count/12*100}%"></i></button>`).join('')}</div></div>
   <div class="bigax"><span dir="rtl">שבוע 1</span><span dir="rtl">כל קו הוא נושא. הגובה: בכמה מ־12 הבחינות הופיע</span><span dir="rtl">שבוע 13</span></div>
   <div class="pick"><div><h2>${esc(c.name)}</h2><p><b>${c.exam_count} מתוך 12 בחינות</b>, שבוע ${c.week}</p><p>המלכודת: ${esc(c.trap)}</p></div>${has?`<button class="btn" data-go="topic" data-t="${c.id}" ${n?'':'disabled'}>${n?`תרגול ${plural(n,'שאלה אחת','שאלות')}`:'אין שאלות'}</button>`:''}</div></section>
  <div class="cols"><div>
  ${has?`${due.length?`<section class="panel bad"><h2>${plural(due.length,'טעות אחת מחכה לחזרה','טעויות מחכות לחזרה')}</h2><p>הזמן שנקבע להן הגיע. חזרה קצרה עכשיו תקבע את הנקודה.</p><button class="btn main" data-go="due">חזרה עכשיו</button></section>`:''}
   <section class="panel ${side(q.exam_archetype)}"><div class="bar"><h2>השאלה של היום</h2>${badge(TD[q.topic])}</div><h3>${rich(q.title)}</h3><p class="mute">${esc(q.source.label)}</p><div class="peek box">${rich(q.body)}</div><div class="row"><button class="btn main" data-go="one" data-id="${q.id}">לפתור עכשיו</button><button class="btn" data-go="high">${left.length?`כל השכיחות (${left.length})`:'סיבוב נוסף'}</button></div></section>
   <section class="panel"><div class="bar"><h2>ההתקדמות שלך</h2><b>${done} מתוך ${qs.length}</b></div>
   ${topics.archetypes.map(a=>{const l=qs.filter(q=>q.exam_archetype===a.id),g=l.filter(q=>P[q.id]?.last==='good').length,m=l.filter(q=>P[q.id]&&P[q.id].last!=='good').length;return `<button class="prog ${side(a.id)}" data-go="arch" data-id="${a.id}"><span>${esc(a.name.split(':')[0])}</span><span class="n">${g+m}/${l.length}</span><span class="track"><i style="width:${g/l.length*100}%"></i><i class="half" style="width:${m/l.length*100}%"></i></span></button>`}).join('')}
   <p class="mute">מלא: נפתרה נכון. בהיר: כדאי לחזור אליה.</p></section>`:`${noPack()}`}
  </div><div>
   <section class="panel"><h2>מעבדות</h2><div class="tiles">${LABS.map(tile).join('')}</div></section>
   <section class="panel"><h2>מלכודות שעולות נקודות</h2>${three.map(t=>`<button class="trap" data-t="${t.id}"><b>${esc(t.name)}</b> ${spec(t)}<span>${esc(t.trap)}</span></button>`).join('')}</section>
   <a class="btn text" href="#/settings">גיבוי, מאגר והגדרות</a></div></div>`;
  view.onclick=e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset.go;
    if(g==='due')start(due,'חזרה על טעויות');
    else if(g==='high')start((left.length?left:hy).map(q=>q.id),'שכיחות גבוהה');
    else if(g==='one')start([b.dataset.id,...left.map(q=>q.id).filter(i=>i!==b.dataset.id)],'שכיחות גבוהה');
    else if(g==='arch'){F={...emptyFilter(),arch:[b.dataset.id]};keep();location.hash='#/practice'}
    else if(g==='topic')start(applyFilter(qs,{...emptyFilter(),topics:[b.dataset.t]}).map(q=>q.id),TD[b.dataset.t].name);
    else if(b.dataset.t){home(b.dataset.t);fitMath(view);if(b.matches('.trap'))scrollTo(0,0);else view.querySelector(`#spec [data-t="${b.dataset.t}"]`).focus({preventScroll:true})}
    else if(b.dataset.a)act(b.dataset.a)};
}
const tile=l=>`<a class="tile" href="#/labs/${l.id}"><svg viewBox="0 0 96 64" aria-hidden="true">${l.ico}</svg><b>${l.name}</b></a>`;
const noPack=()=>`<section class="panel tm"><h2>השאלות עוד לא נטענו למכשיר הזה</h2><p>156 שאלות מהבחינות, מהמאגר האמריקאי ומהחוברת. טוענים פעם אחת, והן נשארות זמינות גם בלי רשת.</p><label for="lk"><b>הדבקת הקישור האישי</b></label><div class="row" style="margin:6px 0 12px"><input type="text" id="lk" dir="ltr" autocomplete="off" style="flex:1;width:auto;min-width:0"><button class="btn main" data-a="link">טעינה</button></div><button class="btn" data-a="pack">טעינה מקובץ questions.json</button></section>`;

/* ---------- practice ---------- */
function practice(){
  view.className='wide';
  if(!qs.length){view.innerHTML=`<h1>תרגול</h1>${noPack()}`;view.onclick=e=>{const a=e.target.closest('[data-a]');a&&act(a.dataset.a)};return}
  const chip=(k,v,l)=>`<button class="chip" data-f="${k}" data-v="${v}" aria-pressed="${F[k].includes(v)}">${l}</button>`;
  view.innerHTML=`<div class="split"><div class="side"><h1>תרגול</h1>
   <div class="f"><button class="hy" data-f="high" aria-pressed="${F.high}"><span class="sw"></span><span><b>רק מה ששכיח בבחינה</b><span class="mute">נושאים שהופיעו ב־7 בחינות או יותר, מהשכיח ביותר.</span></span></button></div>
   <div class="f"><h3>שבוע</h3><div class="seg" style="margin-bottom:10px">${[['single','יחיד'],['range','טווח'],['multi','כמה']].map(([k,n])=>`<button data-f="mode" data-v="${k}" aria-pressed="${F.mode===k}">${n}</button>`).join('')}</div><div class="chips">${Array.from({length:13},(_,i)=>`<button class="chip" data-f="week" data-v="${i+1}" aria-pressed="${F.weeks.includes(i+1)}">${i+1}</button>`).join('')}</div><p class="mute">${esc(topics.weeks_note)}</p></div>
   <div class="f"><h3>אב־טיפוס בבחינה</h3><div class="chips">${topics.archetypes.map(a=>chip('arch',a.id,esc(a.name))).join('')}</div></div>
   <div class="f"><h3>מקור</h3><div class="chips">${Object.entries(SRC).map(([k,n])=>chip('src',k,n)).join('')}</div></div>
   <div class="f"><h3>מצב</h3><div class="seg">${[['all','הכול'],['new','עוד לא תרגלתי'],['err','טעיתי']].map(([k,n])=>`<button data-f="status" data-v="${k}" aria-pressed="${F.status===k}">${n}</button>`).join('')}</div></div>
   <div class="f"><label for="txt"><b>חיפוש</b></label><input type="search" id="txt" value="${esc(F.text)}" placeholder="נושא, בחינה או מספר שאלה"></div>
   ${F.topics.length?`<div class="f chips">${F.topics.map(t=>`<button class="chip" data-f="topics" data-v="${t}" aria-pressed="true">${esc(TD[t].name)} ✕</button>`).join('')}</div>`:''}
   </div><div id="list"></div></div><div class="go" id="go"></div>`;
  let shown=30;const list=()=>{const r=applyFilter(qs,F,S.state()),P=S.state().progress;
    $('#list').innerHTML=`<h2 aria-live="polite">${r.length?plural(r.length,'שאלה אחת מתאימה','שאלות מתאימות'):'אין שאלה שמתאימה לכל הסינונים'}</h2>${r.length?'':'<p>הסירו אחד מהסינונים, למשל השבוע או המקור.</p>'}
     ${r.slice(0,shown).map(q=>`<a class="q ${side(q.exam_archetype)} ${P[q.id]?.last==='good'?'done':''}" href="#/q/${q.id}" data-id="${q.id}"><h3>${rich(q.title)}</h3><div class="meta"><span>${esc(q.source.label)}</span><span>שבוע ${q.week}</span>${badge(TD[q.topic])}</div><div class="peek box">${rich(q.body)}</div></a>`).join('')}
     ${r.length>shown?'<button class="btn" data-more>עוד שאלות</button>':''}`;
    $('#go').innerHTML=`<button class="btn main" data-start ${r.length?'':'disabled'}>${r.length?`תרגול (${r.length})`:'אין שאלות מתאימות'}</button><button class="btn" data-shuf ${r.length>1?'':'disabled'}>סדר אקראי</button><button class="btn" data-clear>ניקוי</button>`;
    list.r=r;fitMath($('#list'))};
  list();
  $('#txt').oninput=e=>{F.text=e.target.value;keep();list()};
  view.onclick=e=>{const b=e.target.closest('button,a.q');if(!b)return;const {f,v}=b.dataset;
    if(b.matches('a.q')){session={ids:list.r.map(q=>q.id),title:'תרגול מסונן'};keep();return}
    if('more' in b.dataset){shown+=30;return list()}
    if('start' in b.dataset)return start(list.r.map(q=>q.id),'תרגול מסונן');
    if('shuf' in b.dataset){const a=list.r.map(q=>q.id);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return start(a,'תרגול מעורבב')}
    if('clear' in b.dataset)F=emptyFilter();
    else if(f==='week')F=tapWeek(F,+v);
    else if(f==='mode')F={...F,mode:v,weeks:v==='single'?F.weeks.slice(0,1):F.weeks};
    else if(f==='high')F.high=!F.high;
    else if(f==='status')F.status=v;
    else if(f)F[f]=F[f].includes(v)?F[f].filter(x=>x!==v):[...F[f],v];
    else return;
    keep();const y=scrollY,s=$('.side').scrollTop;practice();scrollTo(0,y);$('.side').scrollTop=s;
    (f?view.querySelector(`[data-f="${f}"]${v?`[data-v="${v}"]`:''}`):view.querySelector('[data-clear]'))?.focus({preventScroll:true})};
}

/* ---------- trainer: opening tool, trap, solution ---------- */
function question(id){
  const q=byId[id];if(!q){view.innerHTML=qs.length?'<h1>השאלה לא נמצאה</h1><p>ייתכן שהיא שייכת לגרסה אחרת של המאגר.</p><a class="btn" href="#/practice">לכל השאלות</a>':noPack();view.onclick=e=>{const a=e.target.closest('[data-a]');a&&act(a.dataset.a)};return}
  const at=session.ids.indexOf(id),A=live?.id===id?live:(live={id,first:null,trap:null,mc:null,steps:0,graded:null}),e=S.state().errors[id];
  const quiz=(k,o)=>o.options.map((t,i)=>`<button class="opt ${A[k]===null?'':i===o.answer?'ok':i===A[k]?'no':''}" data-k="${k}" data-i="${i}" ${A[k]===null?'':'disabled'}><span class="k">${HEB[i]}</span><span>${rich(t)}</span></button>${k==='mc'&&A.mc!==null?`<div class="why box">${rich(q.mc.why[i])}</div>`:''}`).join('');
  const say=(k,o)=>A[k]===null?'':`<div class="say box ${A[k]===o.answer?'ok':'bad'}"><b>${A[k]===o.answer?'נכון.':'לא זה.'}</b> ${rich(o.explanation)}</div>`;
  const s1=A.first!==null,s2=A.trap!==null,all=A.steps>=q.solution.length,done=q.mc?A.mc!==null:A.steps>0&&all;
  view.innerHTML=`<div class="row sp"><span class="mute">${at>=0?`${esc(session.title)}, ${at+1} מתוך ${session.ids.length}`:''}</span><a class="btn text" href="#/practice">לכל השאלות</a></div>
  <section class="qhead ${side(q.exam_archetype)}"><h1>${rich(q.title)}</h1>
  <div class="meta" style="margin-top:8px"><b>${esc(q.source.label)}</b><span>שבוע ${q.week}</span><span>${esc(topics.archetypes.find(a=>a.id===q.exam_archetype).name)}</span></div>
  <div class="meta" style="margin-top:4px">${badge(TD[q.topic])}<span>${esc(q.frequency_note)}</span></div>
  <ol class="steps">${[['הכלי הפותח',s1],['המלכודת',s2],['פתרון',done]].map(([t,d],i,l)=>`<li class="${d?'done':!i||l[i-1][1]?'now':''}">${t}</li>`).join('')}</ol></section>
  <div class="card box">${rich(q.body)}${q.mc&&!s2?`<div class="mute" style="margin-top:10px">${q.mc.options.map((o,i)=>`<div class="box"><b>${HEB[i]}.</b> ${rich(o)}</div>`).join('')}</div>`:''}</div>
  <section class="stage ${s1?'':'live'}"><h2>הכלי הפותח</h2><p>${rich(q.first_step.question)}</p>${quiz('first',q.first_step)}${say('first',q.first_step)}</section>
  ${s1?`<section class="stage ${s2?'':'live'}"><h2>המלכודת</h2><p>${rich(q.trap.question)}</p>${quiz('trap',q.trap)}${say('trap',q.trap)}</section>`:''}
  ${s2?`<section class="stage live"><h2>${q.mc?'בחירת התשובה':'פתרון'}</h2>
    ${q.mc?quiz('mc',q.mc):`${A.steps?'':'<p>פתרו על דף, ורק אז חשפו שלב אחרי שלב.</p>'}<div class="sol">${q.solution.slice(0,A.steps).map(s=>`<div class="box">${rich(s)}</div>`).join('')}</div>
      ${all?`<div class="say box"><b>תשובה סופית:</b> ${rich(q.answer)}</div>`:`<div class="row"><button class="btn main" data-step="1">${A.steps?'השלב הבא':'חשיפת השלב הראשון'}</button><button class="btn text" data-step="99">כל הפתרון</button></div>`}`}
    ${done&&q.note?`<div class="note box"><b>שימו לב:</b> ${rich(q.note)}</div>`:''}${done&&q.related?`<p class="mute box">${rich(q.related)}</p>`:''}
    ${done?`<p class="mute">${q.verified==='numeric'?'התוצאות החישוביות בשאלה נבדקו גם נומרית.':'התשובה נבדקה בגזירה ידנית.'}</p>`:''}
    ${done&&!q.mc&&!A.graded?`<h3>איך הלך?</h3><div class="grade"><button class="btn" data-g="good">פתרתי נכון</button><button class="btn" data-g="partial">חלקית</button><button class="btn" data-g="bad">טעיתי</button></div>`:''}</section>`:''}
  ${done&&(q.mc||A.graded)?`<section>${e?.status==='open'?`<label for="note"><b>נשמר בבנק הטעויות.</b> מה בדיוק השתבש?</label><textarea id="note" rows="2" placeholder="למשל: שכחתי 2π במשפט הקונבולוציה">${esc(e.note)}</textarea>`:''}</section>`:''}
  <div class="go">${at>0?`<a class="btn" href="#/q/${session.ids[at-1]}">הקודמת</a>`:''}${at>=0&&at<session.ids.length-1?`<a class="btn ${done&&(q.mc||A.graded)?'main':''}" style="flex:1" href="#/q/${session.ids[at+1]}">השאלה הבאה</a>`:at>=0?'<a class="btn" style="flex:1" href="#/">סיום הסבב</a>':''}</div>`;
  fitMath(view);
  const n=$('#note');if(n)n.onchange=()=>{S.setNote(id,n.value);toast('ההערה נשמרה')};
  view.onclick=ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;const {k,i,step,g}=b.dataset;
    if(k){A[k]=+i;const o=k==='mc'?q.mc:k==='first'?q.first_step:q.trap,ok=+i===o.answer;if(!ok)S.logError(id,k==='mc'?'solve':k);if(k==='mc'){S.grade(id,ok?(A.first===q.first_step.answer&&A.trap===q.trap.answer?'good':'partial'):'bad')}}
    else if(step)A.steps=Math.min(q.solution.length,A.steps+ +step);
    else if(g){A.graded=g;if(g!=='good')S.logError(id,'solve');S.grade(id,g)}
    else return;
    const y=scrollY;question(id);scrollTo(0,y);due();
    const stages=view.querySelectorAll('.stage');const t=k&&k!=='mc'?stages[k==='first'?0:1].querySelector('.say'):null;if(t){t.tabIndex=-1;t.focus({preventScroll:true});t.scrollIntoView({block:'nearest'})}};
}

/* ---------- labs ---------- */
function labs(){
  view.innerHTML=`<h1>מעבדות</h1><p>נחשו קודם, ורק אז הזיזו. כל מעבדה קשורה לשאלות שהופיעו בבחינות.</p><div class="labgrid">${LABS.map(l=>`<a class="card labcard" href="#/labs/${l.id}"><svg viewBox="0 0 96 64" aria-hidden="true">${l.ico}</svg><div><h2>${l.name}</h2><p class="mute">${l.desc}</p>${l.freq?badge(TD[l.freq]):'<span class="mute">העשרה</span>'}</div></a>`).join('')}</div>`;view.className='wide';view.onclick=null;
}
function lab(id){
  const l=LABS.find(x=>x.id===id);if(!l)return labs();view.className='wide';
  const rel=applyFilter(qs,{...emptyFilter(),topics:l.topics,high:false});
  view.innerHTML=`<div class="row sp"><h1>${l.name}</h1><a class="btn text" href="#/labs">לכל המעבדות</a></div><p class="mute">${l.desc}</p><div id="lab"></div>${rel.length?`<section><button class="btn" id="rel">${plural(rel.length,'שאלה קשורה אחת','שאלות קשורות')}</button></section>`:''}`;
  view.onclick=null;openLab(id,$('#lab'));fitMath(view);
  $('#lab').addEventListener('click',e=>{if(e.target.closest('button')){fitMath($('#lab'));const r=$('#lab .say');if(r&&e.target.closest('#ck,#sl,#rv'))r.scrollIntoView({block:'nearest'})}});
  if($('#rel'))$('#rel').onclick=()=>{F={...emptyFilter(),topics:[...l.topics]};keep();location.hash='#/practice'};
}

/* ---------- errors ---------- */
function errors(){
  const o=S.openErrors(),now=Date.now(),day=t=>{const d=Math.ceil((t-now)/864e5);return d<=0?'לחזרה היום':d===1?'לחזרה מחר':`לחזרה בעוד ${d} ימים`};
  const cnt={};for(const [,e] of o)for(const k of e.kinds)cnt[k]=(cnt[k]||0)+1;
  view.innerHTML=`<h1>בנק טעויות</h1>${o.length?`<p>${Object.entries(cnt).map(([k,n])=>`${KIND[k]||esc(k)}: ${n}`).join(' · ')}</p><div class="row"><button class="btn main" data-a="run">תרגול הטעויות</button></div>`:'<div class="card"><p>עוד אין טעויות. כל תשובה שגויה בשלב הכלי הפותח, המלכודת או הפתרון תישמר כאן ותחזור אחרי יום, 3, 7 ו־16 ימים.</p><a class="btn" href="#/practice">לתרגול</a></div>'}
  ${o.map(([id,e])=>{const q=byId[id];return `<article class="card"><h3>${q?`<a href="#/q/${id}">${rich(q.title)}</a>`:esc(id)}</h3><div class="meta"><span>${q?esc(q.source.label):'שאלה שאינה במאגר הטעון'}</span><b>${day(e.due)}</b><span>${e.kinds.map(k=>KIND[k]||esc(k)).join(', ')}</span></div><textarea rows="1" data-n="${id}" aria-label="הערה לטעות" placeholder="מה השתבש?" style="margin-top:10px">${esc(e.note)}</textarea><button class="btn text" data-rm="${id}">הסרה מהבנק</button></article>`}).join('')}
  <section><h2>מעבר בין הטלפון לטאבלט</h2><p class="mute">מייצאים קובץ במכשיר אחד וטוענים בשני. לכל שאלה נשמר העדכון האחרון, ודבר לא נמחק.</p><div class="row"><button class="btn" data-a="export">ייצוא</button><button class="btn" data-a="import">ייבוא</button></div></section>`;
  view.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='run')start(o.map(([i])=>i).filter(i=>byId[i]),'תרגול טעויות');else if(b.dataset.a)act(b.dataset.a);else if(b.dataset.rm){S.closeError(b.dataset.rm);errors();due();toast('הוסר מהבנק')}};
  view.onchange=e=>{if(e.target.dataset.n){S.setNote(e.target.dataset.n,e.target.value);toast('ההערה נשמרה')}};
}

function sheet(){
  view.className='wide';view.innerHTML=`<h1>נוסחאות ומוסכמות</h1><p class="mute">לפי דף הנוסחאות של הקורס. בספרים אחרים הקבועים יושבים במקום אחר.</p><div class="sheet">${SHEET.map(([h,rows,w])=>`<section class="panel"><h2>${h}</h2><table>${rows.map(([a,b])=>`<tr><td style="width:26%">${rich(a)}</td><td style="max-width:0" class="box">${rich(b)}</td></tr>`).join('')}</table>${w?`<div class="note box">${rich(w)}</div>`:''}</section>`).join('')}</div>`;view.onclick=null;
}
function settings(){
  const t=S.state().settings.theme;
  view.innerHTML=`<h1>גיבוי, מאגר והגדרות</h1>
  <section class="card"><h2>מאגר השאלות</h2><p>${qs.length?`טעונות ${qs.length} שאלות. המאגר שמור במכשיר הזה בלבד.`:'עדיין לא נטען מאגר.'}</p><div class="row"><button class="btn ${qs.length?'':'main'}" data-a="pack">${qs.length?'טעינת גרסה אחרת':'טעינת מאגר השאלות'}</button>${qs.length?'<button class="btn text" data-a="drop">הסרה מהמכשיר</button>':''}</div></section>
  <section class="card"><h2>ההתקדמות שלי</h2><p>${Object.keys(S.state().progress).length} שאלות תורגלו, ${S.openErrors().length} טעויות פתוחות.</p><div class="row"><button class="btn" data-a="export">ייצוא</button><button class="btn" data-a="import">ייבוא</button><button class="btn text" data-a="wipe">מחיקת ההתקדמות</button></div></section>
  <section class="card"><h2>תצוגה</h2><div class="seg">${[['auto','לפי המכשיר'],['light','בהיר'],['dark','כהה']].map(([k,n])=>`<button data-th="${k}" aria-pressed="${t===k}">${n}</button>`).join('')}</div></section>
  <section class="card"><h2>התקנה למסך הבית</h2><p>באייפון ובאייפד: פתחו בספארי, הקישו על שיתוף ואז על „הוספה למסך הבית”. באנדרואיד: תפריט הדפדפן ואז „התקנת אפליקציה”.</p></section>`;
  view.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.th){S.setSetting('theme',b.dataset.th);theme();settings()}
    else if((b.dataset.a==='wipe'||b.dataset.a==='drop')&&!b.dataset.sure){b.dataset.sure=1;b.textContent='לחיצה נוספת תמחק';b.style.color='var(--bad)'}else act(b.dataset.a)};
}

/* ---------- actions ---------- */
async function unlock(k){
  try{const p=await S.unlockPack(k);use(p);toast(`נטענו ${p.questions.length} שאלות`);return true}catch{toast('הקישור לא תקין, או שאין חיבור לרשת');return false}
}
async function act(a){
  if(a==='link'){const k=$('#lk').value.trim().split(/[\/#]/).pop();if(k&&await unlock(k)){route();due()}return}
  if(a==='pack'||a==='import'){const i=$('#file');i.value='';i.onchange=async()=>{try{const f=i.files[0];if(!f)return;const d=JSON.parse(await f.text());
      if(d.kind==='harmonic-question-pack'){if(!S.validPack(d))throw 0;await S.savePack(d);use(d);toast(`נטענו ${d.questions.length} שאלות`)}
      else if(d.kind==='harmonic-progress')toast(`עודכנו ${S.importData(d)} רשומות`);else throw 0;
      route();due()}catch{toast('הקובץ אינו קובץ מאגר או גיבוי תקין של האפליקציה')}};i.click()}
  else if(a==='export'){const name=`harmonic-${new Date().toISOString().slice(0,10)}.json`,f=new File([JSON.stringify(S.exportData())],name,{type:'application/json'});
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
    const l=document.createElement('a');l.href=URL.createObjectURL(f);l.download=name;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5e3);toast('קובץ הגיבוי ירד למכשיר')}
  else if(a==='wipe'){S.clearAll();due();settings();toast('ההתקדמות נמחקה')}
  else if(a==='drop'){await S.dropPack();use(null);settings();toast('המאגר הוסר מהמכשיר')}
}
const use=p=>{qs=p?.questions||[];byId=Object.fromEntries(qs.map(q=>[q.id,q]))};
const due=()=>{const n=S.dueErrors().filter(([i])=>byId[i]).length,b=$('#due');b.hidden=!n;b.textContent=n};
const theme=()=>{const t=S.state().settings.theme;t==='auto'?delete document.documentElement.dataset.theme:document.documentElement.dataset.theme=t;refreshLab()};
function route(){
  const [,a='',b]=location.hash.split('/');
  if(a==='unlock'){history.replaceState(null,'','#/');view.innerHTML='<h1>טוען את השאלות</h1>';unlock(b||'').then(()=>{route();due()});return}
 view.className='';view.onclick=view.onchange=null;closeLab();if(a!=='q')live=null;
  ({'':home,practice,q:()=>question(b),labs:()=>b?lab(b):labs(),errors,sheet,settings}[a]||home)();
  fitMath(view);const tab={q:'practice',settings:''}[a]??a;
  for(const l of document.querySelectorAll('#nav a'))l.getAttribute('href')==='#/'+tab?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current');
}
addEventListener('hashchange',()=>{route();scrollTo(0,0);view.focus({preventScroll:true})});
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{fitMath(view);refreshLab()},120)});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',refreshLab);
topics=await (await fetch('data/topics.json')).json();TD=Object.fromEntries(topics.topics.map(t=>[t.id,t]));
theme();use(await S.loadPack());route();due();document.fonts?.ready.then(()=>{fitMath(view);refreshLab()});
if(navigator.serviceWorker?.controller){let once;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!once&&!live){once=1;location.reload()}})}
if('serviceWorker' in navigator&&location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(()=>{});
