import * as S from './store.js';
import {emptyFilter,tapWeek,applyFilter} from './filter.js';
import {rich,para,esc,fitMath,tex} from './math.js';
import {LABS,openLab,closeLab,refreshLab} from './labs.js';
import {fig} from './fig.js';
import * as L from './learn.js';
import {check,parse,toTex} from './calc.js';

const $=s=>document.querySelector(s),view=$('#view');
let topics,G,ver,qs=[],byId={},TD={},F=load('hf',emptyFilter()),session=load('hs',{ids:[],title:''}),live=null,tries={};
try{tries=JSON.parse(sessionStorage.getItem('ht')||'{}')}catch{}
function load(k,d){try{return {...d,...JSON.parse(sessionStorage.getItem(k)||'{}')}}catch{return d}}
const keep=()=>{try{sessionStorage.setItem('hf',JSON.stringify(F));sessionStorage.setItem('hs',JSON.stringify(session))}catch{}};
// Attempts live for the whole visit, so Back, a reload or a look at another screen never loses a half-solved question.
const keepTries=()=>{try{sessionStorage.setItem('ht',JSON.stringify(tries))}catch{}};
const finished=(q,A)=>q.mc?A.mc!==null:!!A.graded;
/** Opening a question from a list starts it afresh if it was already finished. */
const renew=id=>{if(tries[id]&&byId[id]&&finished(byId[id],tries[id]))delete tries[id]};
const SRC={exam:'בחינות',american:'מאגר אמריקאי',booklet:'חוברת התרגילים',homework:'שיעורי בית'};
const LV={high:'שכיחות גבוהה',medium:'שכיחות בינונית',low:'שכיחות נמוכה'};
const NEW={first:null,trap:null,mc:null,tried:{first:[],trap:[],mc:[]},shown:{},hold:null,steps:0,graded:null,ans:[],res:[],miss:0};
const KIND={first:'הכלי הפותח',trap:'מלכודת',solve:'פתרון'};
const HEB='אבגדהו';
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),3200)};
const spec=t=>`<span class="spec" role="img" aria-label="הופיע ב־${t.exam_count} מתוך 12 בחינות">${topics.exams.map(e=>`<i${t.exams.includes(e.id)?' class="on"':''}></i>`).join('')}</span>`;
const badge=t=>`<span class="freq ${t.frequency}">${spec(t)}<span>${LV[t.frequency]}, ${t.exam_count}/12</span></span>`;
const plural=(n,one,many)=>n===1?one:`${n} ${many}`;
const start=(ids,title)=>{if(!ids.length)return;session={ids,title};keep();ids.forEach(renew);keepTries();const h='#/q/'+ids[0];if(location.hash===h){route();scrollTo(0,0)}else location.hash=h};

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
  ${stale()}<div class="quick"><a href="#/exam"><b>סימולציית בחינה</b><span>12 בחינות, עם שעון וניקוד</span></a><a href="#/drill"><b>תרגול בזק</b><span>כלים, מלכודות, משפטים</span></a><a href="#/sheet"><b>איזה כלי?</b><span>מדריכים ונוסחאות</span></a></div>${pace(left.length)}
  <div class="cols"><div>
  ${has?`${due.length?`<section class="panel bad"><h2>${plural(due.length,'טעות אחת מחכה לחזרה','טעויות מחכות לחזרה')}</h2><p>הזמן שנקבע להן הגיע. חזרה קצרה עכשיו תקבע את הנקודה.</p><button class="btn main" data-go="due">חזרה עכשיו</button></section>`:''}
   <section class="panel ${side(q.exam_archetype)}"><div class="bar"><h2>השאלה של היום</h2>${badge(TD[q.topic])}</div><h3>${rich(q.title)}</h3><p class="mute">${esc(q.source.label)}</p><div class="peek box">${rich(q.body)}</div><div class="row"><button class="btn main" data-go="one" data-id="${q.id}">לפתור עכשיו</button><button class="btn" data-go="high">${left.length?`כל השכיחות (${left.length})`:'סיבוב נוסף'}</button></div></section>
   <section class="panel"><div class="bar"><h2>ההתקדמות שלך</h2><b>${done} מתוך ${qs.length}</b></div>
   ${topics.archetypes.map(a=>{const l=qs.filter(q=>q.exam_archetype===a.id),g=l.filter(q=>P[q.id]?.last==='good').length,m=l.filter(q=>P[q.id]&&P[q.id].last!=='good').length;return `<button class="prog ${side(a.id)}" data-go="arch" data-id="${a.id}"><span>${esc(a.name.split(':')[0])}</span><span class="n">${g+m}/${l.length}</span><span class="track"><i style="width:${g/l.length*100}%"></i><i class="half" style="width:${m/l.length*100}%"></i></span></button>`}).join('')}
   <p class="mute">מלא: נפתרה נכון. בהיר: כדאי לחזור אליה.</p></section>${weakPanel(3)}`:`${noPack()}`}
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
    else if(b.dataset.topic)ctx.topic(b.dataset.topic);
    else if(b.dataset.t){home(b.dataset.t);fitMath(view);if(b.matches('.trap'))scrollTo(0,0);else view.querySelector(`#spec [data-t="${b.dataset.t}"]`).focus({preventScroll:true})}
    else if(b.dataset.a)act(b.dataset.a)};
}
const pace=n=>{const d=S.state().settings.exam;if(!d)return qs.length?'<p class="pace"><a href="#/settings">קבעו את תאריך הבחינה</a> כדי לראות כמה שאלות ביום מספיקות.</p>':'';const k=Math.ceil((new Date(d+'T00:00')-Date.now())/864e5);return k<0?'':`<p class="pace"><b>${k===0?'הבחינה היום. בהצלחה.':`${plural(k,'נשאר יום אחד','ימים')} לבחינה.`}</b> ${n&&k?`${n===1?'נשארה שאלה אחת':`נשארו ${n} שאלות`} בשכיחות גבוהה, כלומר ${Math.ceil(n/k)} ביום.`:''}</p>`};
/** Devices that loaded the pack before the detailed explanations need the personal link once more. */
const stale=()=>qs.length&&ver!==topics.version?'<section class="panel fr"><h2>יש גרסה חדשה של השאלות</h2><p>היא כוללת הסבר לכל תשובה שגויה ופתרון מפורט. פתחו שוב את הקישור האישי, או הדביקו אותו כאן. ההתקדמות נשמרת.</p><div class="row"><input type="text" id="lk" dir="ltr" autocomplete="off" aria-label="הקישור האישי" style="flex:1;width:auto;min-width:0"><button class="btn main" data-a="link">עדכון</button></div></section>':'';
const tile=l=>`<a class="tile" href="#/labs/${l.id}"><svg viewBox="0 0 96 64" aria-hidden="true">${l.ico}</svg><b>${l.name}</b></a>`;
const noPack=()=>`<section class="panel tm"><h2>השאלות עוד לא נטענו למכשיר הזה</h2><p>167 שאלות מהבחינות, מהמאגר האמריקאי, מהחוברת ומגיליונות הבית. טוענים פעם אחת, והן נשארות זמינות גם בלי רשת.</p><label for="lk"><b>הדבקת הקישור האישי</b></label><div class="row" style="margin:6px 0 12px"><input type="text" id="lk" dir="ltr" autocomplete="off" style="flex:1;width:auto;min-width:0"><button class="btn main" data-a="link">טעינה</button></div><button class="btn" data-a="pack">טעינה מקובץ questions.json</button></section>`;

/* ---------- practice ---------- */
let shown=30;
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
  const list=()=>{const r=applyFilter(qs,F,S.state()),P=S.state().progress;
    $('#list').innerHTML=`<h2 aria-live="polite">${r.length?plural(r.length,'שאלה אחת מתאימה','שאלות מתאימות'):'אין שאלה שמתאימה לכל הסינונים'}</h2>${r.length?'':'<p>הסירו אחד מהסינונים, למשל השבוע או המקור.</p>'}
     ${r.slice(0,shown).map(q=>`<a class="q ${side(q.exam_archetype)} ${P[q.id]?.last==='good'?'done':''}" href="#/q/${q.id}" data-id="${q.id}"><h3>${rich(q.title)}</h3><div class="meta"><span>${esc(q.source.label)}</span><span>שבוע ${q.week}</span>${badge(TD[q.topic])}</div><div class="peek box">${rich(q.body)}</div></a>`).join('')}
     ${r.length>shown?'<button class="btn" data-more>עוד שאלות</button>':''}`;
    $('#go').innerHTML=`<button class="btn main" data-start ${r.length?'':'disabled'}>${r.length?`תרגול (${r.length})`:'אין שאלות מתאימות'}</button><button class="btn" data-shuf ${r.length>1?'':'disabled'}>סדר אקראי</button><button class="btn" data-clear>ניקוי</button>`;
    list.r=r;fitMath($('#list'))};
  list();
  $('#txt').oninput=e=>{F.text=e.target.value;shown=30;keep();list()};
  view.onclick=e=>{const b=e.target.closest('button,a.q');if(!b)return;const {f,v}=b.dataset;if(f||'clear' in b.dataset)shown=30;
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
  const at=session.ids.indexOf(id),A=live=tries[id]=tries[id]||{...structuredClone(NEW),id},e=S.state().errors[id];
  const part=k=>k==='mc'?q.mc:k==='first'?q.first_step:q.trap;
  // A wrong choice explains itself and leaves the rest open, so the right idea can still be found alone.
  const quiz=k=>{const o=part(k),fin=A[k]!==null,T=A.tried[k],rest=o.options.map((_,i)=>i).filter(i=>i!==o.answer&&!T.includes(i)&&o.why?.[i]);
    return o.options.map((t,i)=>{const no=T.includes(i),ok=fin&&i===o.answer;return `<button class="opt ${ok?'ok':no?'no':''}" data-k="${k}" data-i="${i}" ${fin||no?'disabled':''}><span class="k">${HEB[i]}</span><span>${rich(t)}</span></button>${no&&o.why?.[i]?`<div class="why no box"><b>איפה זה נשבר:</b> ${rich(o.why[i])}</div>`:ok&&k==='mc'&&!A.shown.mc?`<div class="why box"><b>למה זה נכון:</b> ${rich(o.why[i])}</div>`:''}`}).join('')
    +(!fin&&T.length?`<div class="say bad" data-say><b>עוד לא.</b> ההסבר מופיע מתחת לבחירה. נסו שוב מבין מה שנשאר. <button class="btn text" data-give="${k}">להראות את התשובה</button></div>`:'')
    +(fin?`${A.shown[k]?`<div class="say box" data-say><b>התשובה: ${HEB[o.answer]}.</b> ${rich(o.options[o.answer])}<div class="gap">${rich(k==='mc'?o.why[o.answer]:o.explanation)}</div>${A.hold===k?`<button class="btn main" data-cont>${k==='first'?'הבנתי, למלכודת':q.mc?'הבנתי, לבחירת התשובה':'הבנתי, לפתרון'}</button>`:''}</div>`:k==='mc'?'':`<div class="say box ok" data-say><b>נכון.</b> ${rich(o.explanation)}</div>`}${rest.length?`<details class="others"><summary>למה לא ${rest.length===1?'האפשרות שנשארה':'האפשרויות האחרות'}</summary>${rest.map(i=>`<div class="box"><b>${HEB[i]}.</b> ${rich(o.why[i])}</div>`).join('')}</details>`:''}`:'')};
  const s1=A.first!==null&&A.hold!=='first',s2=s1&&A.trap!==null&&A.hold!=='trap',N=L.total(q),all=A.steps>=N,done=q.mc?A.mc!==null:A.steps>0&&all;
  view.innerHTML=`<div class="row sp"><span class="mute">${at>=0?`${esc(session.title)}, ${at+1} מתוך ${session.ids.length}`:''}</span><a class="btn text" href="#/practice">לכל השאלות</a></div>
  <section class="qhead ${side(q.exam_archetype)}"><h1>${rich(q.title)}</h1>
  <div class="meta" style="margin-top:8px"><b>${esc(q.source.label)}</b><span>שבוע ${q.week}</span>${badge(TD[q.topic])}</div>
  <div class="meta" style="margin-top:4px"><span>${esc(q.frequency_note)}</span></div>
  <div class="row help"><button data-help="${q.topic}">מדריך: ${esc(TD[q.topic].name)}</button><button data-help="sheet">דף נוסחאות</button></div>
  <ol class="steps">${[['הכלי הפותח',s1],['המלכודת',s2],['פתרון',done]].map(([t,d],i,l)=>`<li class="${d?'done':!i||l[i-1][1]?'now':''}">${t}</li>`).join('')}</ol></section>
  <div class="card box">${rich(q.body)}${q.mc&&!s2?`<div class="mute" style="margin-top:10px">${q.mc.options.map((o,i)=>`<div class="box"><b>${HEB[i]}.</b> ${rich(o)}</div>`).join('')}</div>`:''}</div>
  <section class="stage ${s1?'':'live'}"><h2>הכלי הפותח</h2><p>${rich(q.first_step.question)}</p>${quiz('first')}</section>
  ${s1?`<section class="stage ${s2?'':'live'}"><h2>המלכודת</h2><p>${rich(q.trap.question)}</p>${quiz('trap')}</section>`:''}
  ${s2?`<section class="stage live"><h2>${q.mc?'בחירת התשובה':'פתרון'}</h2>
    ${q.check&&(!A.steps||A.res.length)?answerBox(q,A):''}
    ${q.mc?`${quiz('mc')}${done&&q.solution.length?`<h3 style="margin-top:18px">${q.full?'הפתרון המלא':'הדרך המלאה'}</h3>${q.full?L.full(q)+L.why(q):`<ol class="path">${L.steps(q)}</ol>`}`:''}`:`${A.steps?`<p class="mute">${Math.min(A.steps,N)} מתוך ${N} צעדים</p>`:`<p${q.check?' class="or"':''}>${q.check?'או השוו לפתרון המלא, צעד אחרי צעד.':'פתרו על דף, ורק אז חשפו את הפתרון המלא, צעד אחרי צעד.'}</p>`}${L.full(q,A.steps)}
      ${all?'':`<div class="row"><button class="btn main" data-step="1">${A.steps?'הצעד הבא':'חשיפת הצעד הראשון'}</button><button class="btn text" data-step="99">כל הפתרון</button></div>`}`}
    ${done?fig(q.fig):''}${done&&!q.mc?`<div class="say box"><b>תשובה סופית</b>${para(q.answer.replace(/\$;\s+/g,"$$\n"))}</div>${L.why(q)}`:''}
    ${done&&q.note?`<div class="note box"><b>שימו לב:</b> ${rich(q.note)}</div>`:''}${done&&q.related?`<p class="mute box">${rich(q.related)}</p>`:''}
    ${done?`<p class="mute">${q.verified==='numeric'?'התוצאות החישוביות בשאלה נבדקו גם נומרית.':'התשובה נבדקה בגזירה ידנית.'}</p>`:''}
    ${done&&!q.mc&&!A.graded?`<h3>איך הלך?</h3><div class="grade"><button class="btn" data-g="good">פתרתי נכון</button><button class="btn" data-g="partial">חלקית</button><button class="btn" data-g="bad">טעיתי</button></div>`:''}</section>`:''}
  ${done&&(q.mc||A.graded)?`<section>${e?.status==='open'?`<label for="note"><b>נשמר בבנק הטעויות.</b> כתבו במשפט אחד מה השתבש. זה מה שיופיע בחזרה.</label><textarea id="note" rows="2" placeholder="למשל: שכחתי 2π במשפט הקונבולוציה">${esc(e.note)}</textarea>`:''}${sim(q).length?`<h3>עוד שאלות עם אותו רעיון</h3>${sim(q).map(x=>`<a class="q ${side(x.exam_archetype)}" href="#/q/${x.id}"><b>${rich(x.title)}</b><div class="mute">${esc(x.source.label)}</div></a>`).join('')}`:''}</section>`:''}
  ${finished(q,A)?'<div class="row"><button class="btn text" data-redo>לתרגל את השאלה מחדש</button></div>':''}
  <div class="go">${at>0?`<a class="btn" href="#/q/${session.ids[at-1]}">הקודמת</a>`:''}${at>=0&&at<session.ids.length-1?`<a class="btn ${done&&(q.mc||A.graded)?'main':''}" style="flex:1" href="#/q/${session.ids[at+1]}">השאלה הבאה</a>`:at>=0?'<a class="btn" style="flex:1" href="#/">סיום הסבב</a>':''}</div>`;
  fitMath(view);keepTries();
  for(const t of view.querySelectorAll('details'))t.ontoggle=()=>fitMath(t);
  if(q.check)bindAnswers(q,A);
  const n=$('#note');if(n)n.onchange=()=>{S.setNote(id,n.value);toast('ההערה נשמרה')};
  view.onclick=ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;const {k,i,step,g,give,help:h}=b.dataset;
    if(h)return help(h);
    if('check' in b.dataset)return checkAnswers(q,A);
    if(b.dataset.ins)return;
    if('redo' in b.dataset){delete tries[id];question(id);return scrollTo(0,0)}
    if('cont' in b.dataset){const j=A.hold==='first'?1:2;A.hold=null;question(id);const s=view.querySelectorAll('.stage')[j];if(s){s.tabIndex=-1;s.focus({preventScroll:true});s.scrollIntoView({block:'start'})}return}
    const K=k||give,fresh=K&&!A.tried[K].length;
    if(K){const o=part(K),ok=k&&+i===o.answer;
      if(fresh)S.recordStep(id,K==='mc'?'solve':K,ok);
      if(k&&!ok){A.tried[K].push(+i);S.logError(id,K==='mc'?'solve':K);if(A.tried[K].length>=o.options.length-1)A[K]=o.answer}else A[K]=o.answer;
      // An answer that was shown, not found, stays alone on the screen until the reader moves on.
      if(A[K]!==null&&!ok){A.shown[K]=1;if(K!=='mc')A.hold=K}
      if(K==='mc'&&A.mc!==null)S.grade(id,A.tried.mc.length?'bad':A.tried.first.length||A.tried.trap.length?'partial':'good')}
    else if(step){const was=A.steps;A.steps=Math.min(L.total(q),was+ +step);A.at=+step>1?was:A.steps-1}
    else if(g){A.graded=g;if(g!=='good')S.logError(id,'solve');if(!A.missed)S.recordStep(id,'solve',g==='good');S.grade(id,g)}
    else return;
    const y=scrollY;question(id);scrollTo(0,y);due();keepTries();
    const st=view.querySelectorAll('.stage')[K==='first'?0:K==='trap'?1:2],t=K?(k&&A[K]===null?st.querySelector(`[data-k][data-i="${i}"]+.why`):st.querySelector('[data-say]')):step?st.querySelectorAll('.st')[A.at]:null;if(t){t.tabIndex=-1;t.focus({preventScroll:true});t.scrollIntoView({block:K&&A.shown[K]?'center':'nearest'})}};
}
/* ---------- typed final answers ---------- */
const PAD=[['π','π'],['√','√(|)'],['x²','^2'],['xⁿ','^(|)'],['e','e^(|)'],['a/b','/'],['( )','(|)'],['|x|','|\u0001|']];
const vname=v=>v==='w'?'ω':v;
const proves=q=>/הוכיחו|הראו|נמקו/.test(q.body);
function answerBox(q,A){
  const ok=q.check.every((_,i)=>A.res[i]?.ok),lock=A.steps>0;
  return `<div class="ans"><h3>בדיקת התשובה שלי</h3>${lock?'':'<p class="mute">הקלידו את מה שיצא על הדף. אפשר למלא רק חלק מהסעיפים.</p>'}
  ${q.check.map((f,i)=>{const r=A.res[i];return `<div class="af ${r?r.ok?'ok':'bad':''}"><label for="a${i}" class="box">${rich(f.l)}</label><input id="a${i}" data-ans="${i}" type="text" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(A.ans[i]||'')}" ${r?.ok||lock?'readonly':''}><div class="prev" id="p${i}">${preview(A.ans[i],f,r)}</div>${r?r.ok?'<div class="fb"><b>נכון.</b></div>':`<div class="fb box"><b>לא מתאים.</b> ${rich(r.bad?esc(r.bad):r.hint||'לא זיהיתי טעות מוכרת. חזרו לשלב הראשון על הדף, או פתחו את הפתרון שלב אחרי שלב.')}</div>`:''}</div>`}).join('')}
  ${ok?`<div class="say ok"><b>כל התוצאות נכונות.</b> ${proves(q)?'יש בשאלה גם הוכחה או נימוק, ולכן השוו את הדרך לפתרון וסמנו איך הלך.':'הפתרון המלא מופיע למטה, להשוואה עם הדרך שלכם.'}</div>`:lock?'':`<div class="pad" dir="ltr">${PAD.map(([l,v])=>`<button data-ins="${esc(v)}" aria-label="הוספת ${esc(l)}">${esc(l)}</button>`).join('')}${[...new Set(q.check.flatMap(f=>f.v||[]))].map(v=>`<button data-ins="${vname(v)}">${vname(v)}</button>`).join('')}</div><button class="btn main" data-check>בדיקה</button>`}</div>`;
}
function preview(s,f,r){if(!s?.trim())return '';try{const n=parse(s,f.v||[]);return `<span class="md" dir="ltr" tabindex="0">${tex(r?.tex||toTex(n),true)}</span>`}catch(e){return `<span class="mute">${esc(e.message)}</span>`}}
let field=null;
function bindAnswers(q,A){
  for(const e of view.querySelectorAll('[data-ans]')){const i=+e.dataset.ans;e.onfocus=()=>field=e;e.oninput=()=>{A.ans[i]=e.value;A.res[i]=null;keepTries();e.closest('.af').className='af';e.closest('.af').querySelector('.fb')?.remove();$('#p'+i).innerHTML=preview(e.value,q.check[i]);fitMath($('#p'+i))};e.onkeydown=k=>{if(k.key==='Enter')checkAnswers(q,A)}}
  // pointerdown keeps the phone keyboard open while a symbol is inserted.
  for(const b of view.querySelectorAll('[data-ins]')){b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{
    const e=field?.isConnected&&!field.readOnly?field:view.querySelector('[data-ans]:not([readonly])');if(!e)return;const [a,z,c]=[e.selectionStart,e.selectionEnd,b.dataset.ins],bar=c.includes('\u0001')?'\u0001':'|',one=c.length===1,at=one?-1:c.indexOf(bar),t=at<0?c:c.replace(bar,e.value.slice(a,z));
    e.focus();e.setRangeText(t,a,z,'end');if(at>=0){const p=a+at+(z-a);e.setSelectionRange(p,p)}e.dispatchEvent(new Event('input'))}}
}
function checkAnswers(q,A){
  let n=0;q.check.forEach((f,i)=>{const s=A.ans[i];if(A.res[i]?.ok||!s?.trim())return;n++;try{A.res[i]=check(s,f)}catch(e){A.res[i]={ok:false,bad:e.message};return}if(!A.res[i].ok)A.miss++});
  if(!n)return toast('קודם מקלידים תשובה');
  if(A.miss&&!A.missed){A.missed=1;S.logError(q.id,'solve');S.recordStep(q.id,'solve',false)}
  if(q.check.every((_,i)=>A.res[i]?.ok)){A.steps=L.total(q);if(!proves(q)){A.graded=A.miss?'partial':'good';if(!A.miss)S.recordStep(q.id,'solve',true);S.grade(q.id,A.graded)}}
  const y=scrollY;question(q.id);scrollTo(0,y);due();view.querySelector('.af.bad,.ans .say')?.scrollIntoView({block:'center'});
}
/** Same main topic first, then most shared topics; unseen questions before seen ones. */
function sim(q){const P=S.state().progress;return qs.filter(x=>x.id!==q.id&&x.topic===q.topic).map(x=>[x,x.topics.filter(t=>q.topics.includes(t)).length-(P[x.id]?2:0)+(x.source.type==='exam'?.5:0)]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0])}
function help(k){
  const d=$('#help');d.innerHTML=`<div class="row sp"><h2>${k==='sheet'?'דף נוסחאות':esc(TD[k].name)}</h2><button class="btn" data-x>סגירה</button></div>${k==='sheet'?L.sheetHTML():L.guideHTML(ctx,k)}`;
  d.onclick=e=>{const b=e.target.closest('[data-topic]');if(e.target===d||e.target.closest('[data-x],a'))d.close();if(b){d.close();ctx.topic(b.dataset.topic)}};d.showModal();d.scrollTop=0;fitMath(d);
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

/* ---------- errors and weakness map ---------- */
const pct=x=>Math.round(x*100)+'%';
function weakPanel(n){
  const w=S.weakness(qs,topics.topics).slice(0,n),r=S.stageRates(),tot=r.first.n+r.trap.n+r.solve.n;
  if(tot<4||!qs.length)return `<section class="panel"><h2>מפת החולשות</h2><p class="mute">אחרי כמה שאלות תופיע כאן תמונה של מה כדאי לחזק: באיזה נושא, ובאיזה שלב של הפתרון.</p></section>`;
  const st=[['first','זיהוי הכלי'],['trap','המלכודת'],['solve','הפתרון']].filter(([k])=>r[k].n),low=[...st].sort((a,b)=>r[a[0]].rate-r[b[0]].rate)[0],tip={first:'כדאי תרגול בזק על הכלי הפותח, ואת הטבלה „איזה כלי” בלימוד.',trap:'כדאי לעבור על המלכודות במדריכים לפני כל סבב.',solve:'השלב החלש הוא הפתרון עצמו. כדאי לפתור על דף עד הסוף ולהשוות לפירוט שלב אחר שלב.'}[low[0]];
  return `<section class="panel"><h2>מפת החולשות</h2><div class="rates">${st.map(([k,l])=>`<div><b>${pct(r[k].rate)}</b><span>${l}</span></div>`).join('')}</div><p class="mute">אחוז ההצלחה בניסיון הראשון. ${r[low[0]].rate<.85?tip:''}</p>${w.map(x=>`<div class="weak ${side(x.t.archetype)}"><div><b>${esc(x.t.name)}</b> ${spec(x.t)}</div><span class="n">${pct(x.rate)}</span><span class="track"><i style="width:${x.rate*100}%"></i></span><div class="row"><button class="btn" data-topic="${x.t.id}">תרגול</button><a class="btn text" href="#/guide/${x.t.id}">מדריך</a></div></div>`).join('')}</section>`;
}
function errors(){
  const o=S.openErrors(),now=Date.now(),day=t=>{const d=Math.ceil((t-now)/864e5);return d<=0?'לחזרה היום':d===1?'לחזרה מחר':`לחזרה בעוד ${d} ימים`};
  const cnt={};for(const [,e] of o)for(const k of e.kinds)cnt[k]=(cnt[k]||0)+1;
  view.innerHTML=`<h1>טעויות וחולשות</h1>${weakPanel(6)}<h2 style="margin-top:22px">בנק הטעויות</h2>${o.length?`<p>${Object.entries(cnt).map(([k,n])=>`${KIND[k]||esc(k)}: ${n}`).join(' · ')}</p><div class="row"><button class="btn main" data-a="run">תרגול הטעויות</button></div>`:'<div class="card"><p>עוד אין טעויות. כל תשובה שגויה בשלב הכלי הפותח, המלכודת או הפתרון תישמר כאן ותחזור אחרי יום, 3, 7 ו־16 ימים.</p><a class="btn" href="#/practice">לתרגול</a></div>'}
  ${o.map(([id,e])=>{const q=byId[id];return `<article class="card"><h3>${q?`<a href="#/q/${id}">${rich(q.title)}</a>`:esc(id)}</h3><div class="meta"><span>${q?esc(q.source.label):'שאלה שאינה במאגר הטעון'}</span><b>${day(e.due)}</b><span>${e.kinds.map(k=>KIND[k]||esc(k)).join(', ')}</span></div><textarea rows="1" data-n="${id}" aria-label="הערה לטעות" placeholder="מה השתבש?" style="margin-top:10px">${esc(e.note)}</textarea><button class="btn text" data-rm="${id}">הסרה מהבנק</button></article>`}).join('')}
  <section><h2>מעבר בין הטלפון לטאבלט</h2><p class="mute">מייצאים קובץ במכשיר אחד וטוענים בשני. לכל שאלה נשמר העדכון האחרון, ודבר לא נמחק.</p><div class="row"><button class="btn" data-a="export">ייצוא</button><button class="btn" data-a="import">ייבוא</button></div></section>`;
  view.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='run')start(o.map(([i])=>i).filter(i=>byId[i]),'תרגול טעויות');else if(b.dataset.a)act(b.dataset.a);else if(b.dataset.topic)ctx.topic(b.dataset.topic);else if(b.dataset.rm){S.closeError(b.dataset.rm);errors();due();toast('הוסר מהבנק')}};
  view.onchange=e=>{if(e.target.dataset.n){S.setNote(e.target.dataset.n,e.target.value);toast('ההערה נשמרה')}};
}

function settings(){
  const t=S.state().settings.theme;
  view.innerHTML=`<h1>גיבוי, מאגר והגדרות</h1>
  <section class="card"><h2>מאגר השאלות</h2><p>${qs.length?`טעונות ${qs.length} שאלות. המאגר שמור במכשיר הזה בלבד.`:'עדיין לא נטען מאגר.'}</p><div class="row"><button class="btn ${qs.length?'':'main'}" data-a="pack">${qs.length?'טעינת גרסה אחרת':'טעינת מאגר השאלות'}</button>${qs.length?'<button class="btn text" data-a="drop">הסרה מהמכשיר</button>':''}</div></section>
  <section class="card"><h2>ההתקדמות שלי</h2><p>${Object.keys(S.state().progress).length} שאלות תורגלו, ${S.openErrors().length} טעויות פתוחות.</p><div class="row"><button class="btn" data-a="export">ייצוא</button><button class="btn" data-a="import">ייבוא</button><button class="btn text" data-a="wipe">מחיקת ההתקדמות</button></div></section>
  <section class="card"><h2>תאריך הבחינה</h2><label for="xd" class="mute">לחישוב קצב יומי בדף הבית</label><input type="date" id="xd" value="${esc(S.state().settings.exam||'')}"></section>
  <section class="card"><h2>תצוגה</h2><div class="seg">${[['auto','לפי המכשיר'],['light','בהיר'],['dark','כהה']].map(([k,n])=>`<button data-th="${k}" aria-pressed="${t===k}">${n}</button>`).join('')}</div></section>
  <section class="card"><h2>התקנה למסך הבית</h2><p>באייפון ובאייפד: פתחו בספארי, הקישו על שיתוף ואז על „הוספה למסך הבית”. באנדרואיד: תפריט הדפדפן ואז „התקנת אפליקציה”.</p><p>האפליקציה המותקנת שומרת נתונים בנפרד מהדפדפן, לכן ייתכן שתתבקשו להדביק בה את הקישור האישי פעם אחת. בלי התקנה, ספארי עלול למחוק נתונים של אתר שלא נפתח שבוע, ולכן כדאי להתקין או לייצא גיבוי.</p></section>`;
  $('#xd').onchange=e=>{S.setSetting('exam',e.target.value);toast('נשמר')};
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
  else if(a==='wipe'){S.clearAll();L.reset();tries={};keepTries();due();settings();toast('ההתקדמות נמחקה')}
  else if(a==='drop'){await S.dropPack();use(null);settings();toast('המאגר הוסר מהמכשיר')}
}
const use=p=>{qs=p?.questions||[];ver=p?.version;byId=Object.assign(Object.create(null),Object.fromEntries(qs.map(q=>[q.id,q])))};
const due=()=>{const n=S.dueErrors().filter(([i])=>byId[i]).length,b=$('#due');b.hidden=!n;b.textContent=n};
const theme=()=>{const t=S.state().settings.theme;t==='auto'?delete document.documentElement.dataset.theme:document.documentElement.dataset.theme=t;refreshLab()};
function route(){
  const [,a='',b]=location.hash.split('/');
  if(a==='unlock'){history.replaceState(null,'','#/');view.innerHTML='<h1>טוען את השאלות</h1>';unlock(b||'').then(()=>{route();due()});return}
 view.className='';view.onclick=view.onchange=null;closeLab();L.stopTick();$('#help').close();if(a!=='q')live=null;
  ({__proto__:null,'':home,practice,q:()=>question(b),labs:()=>b?lab(b):labs(),errors,sheet:()=>L.learn(ctx),guide:()=>L.guide(ctx,b),exam:()=>L.exam(ctx,b),drill:()=>L.drill(ctx),settings}[a]||home)();
  fitMath(view);const tab={q:'practice',exam:'practice',drill:'practice',guide:'sheet',settings:''}[a]??a;
  for(const l of document.querySelectorAll('#nav a'))l.getAttribute('href')==='#/'+tab?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current');
}
// Back returns to the place that was left; a tap on a link opens at the top.
history.scrollRestoration='manual';const pos={};let here=location.hash,tapped=0;
addEventListener('scroll',()=>{pos[here]=scrollY},{passive:true});
addEventListener('hashchange',()=>{const back=Date.now()-tapped>700,h=$('#help');
  // Where the browser does not close a dialog on Back by itself, Back closes it and the page underneath stays.
  if(h.open){h.close();history.forward();return}
  here=location.hash;const y=back?pos[here]||0:0;route();scrollTo(0,y);view.focus({preventScroll:true})});
// The second tap of a double tap must not land on whatever the first one has just drawn, or confirm a deletion.
let last={t:0};addEventListener('click',e=>{const now=Date.now(),b=e.target.closest?.('button,a');tapped=now;
  if(b&&e.clientX&&now-last.t<350&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<12&&(b!==last.b||b.dataset.sure)&&!b.closest('#lab')){e.preventDefault();e.stopPropagation();return}
  last={t:now,x:e.clientX,y:e.clientY,b};
  if(b?.matches('a[href^="#/q/"]')&&!b.closest('.go')){renew(b.hash.slice(4));keepTries()}},true);
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{fitMath(view);refreshLab()},120)});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',refreshLab);
const ctx={view,badge,spec,side,noPack,act:a=>act(a),due:()=>due(),/** Carry a drill answer into the full question, so it is not asked again. */
  seed(id,k,a){const q=byId[id],A=tries[id]={...structuredClone(NEW),id},o=k==='first'?q.first_step:q.trap;A[k]=o.answer;if(a!==o.answer){A.tried[k]=[a];A.shown[k]=1}keepTries()},topic:t=>start(applyFilter(qs,{...emptyFilter(),topics:[t]}).map(q=>q.id),TD[t].name),get qs(){return qs},get byId(){return byId},get TD(){return TD},get topics(){return topics},get G(){return G}};
[topics,G]=await Promise.all(['topics','guides'].map(async f=>(await fetch(`data/${f}.json`)).json()));TD=Object.assign(Object.create(null),Object.fromEntries(topics.topics.map(t=>[t.id,t])));
theme();use(await S.loadPack());route();due();
if(qs.length&&ver!==topics.version)S.packKey().then(async k=>{if(k){use(await S.unlockPack(k));if(!live)route()}}).catch(()=>{});
document.fonts?.ready.then(()=>{fitMath(view);refreshLab()});
if(navigator.serviceWorker?.controller){let once;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!once&&!live){once=1;location.reload()}})}
if('serviceWorker' in navigator&&location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(()=>{});
