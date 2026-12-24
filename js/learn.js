// Guides, formula sheet, quick drill and the exam simulation. Every screen gets the shared context from app.js.
import * as S from './store.js';
import {rich,para,esc,fitMath} from './math.js';
import {SHEET} from './sheet.js';
import {fig} from './fig.js';
const HEB='אבגדהו';
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- guides ---------- */
export const guideHTML=(c,id)=>{const t=c.TD[id],g=c.G.guides[id];if(!g)return '';const ex=g.ex&&c.byId[g.ex],n=c.qs.filter(q=>q.topics.includes(id)).length;
  return `<div class="meta"><span>שבוע ${t.week}</span>${c.badge(t)}</div><p class="lead box">${rich(g.idea)}</p>
  <h3>איך מזהים בשאלה</h3><ul class="box">${g.see.map(x=>`<li>${rich(x)}</li>`).join('')}</ul>
  <h3>המתכון</h3><ol class="recipe box">${g.do.map(x=>`<li>${rich(x)}</li>`).join('')}</ol>
  <h3>איפה מאבדים נקודות</h3><ul class="pits box"><li>${esc(t.trap)}</li>${g.pit.map(x=>`<li>${rich(x)}</li>`).join('')}</ul>
  ${c.G.theorems.filter(x=>x.topics.includes(id)).map(x=>`<h3>המשפט לציטוט</h3>${thmHTML(x)}`).join('')}
  <div class="row">${ex?`<a class="btn main" href="#/q/${g.ex}">דוגמה מלאה: ${rich(ex.title)}</a>`:''}${n?`<button class="btn" data-topic="${id}">תרגול הנושא (${n})</button>`:''}</div>`};
export function guide(c,id){
  const t=c.TD[id];if(!t)return learn(c);
  c.view.innerHTML=`<div class="row sp"><h1>${esc(t.name)}</h1><a class="btn text" href="#/sheet">לכל המדריכים</a></div><section class="panel ${c.side(t.archetype)}">${guideHTML(c,id)}</section>`;
  c.view.onclick=e=>{const b=e.target.closest('[data-topic]');b&&c.topic(b.dataset.topic)};
}
export const sheetHTML=()=>`<div class="sheet">${SHEET.map(([h,rows,w])=>`<section class="panel"><h2>${h}</h2><table>${rows.map(([a,b])=>`<tr><td style="width:26%">${rich(a)}</td><td style="max-width:0" class="box">${rich(b)}</td></tr>`).join('')}</table>${w?`<div class="note box">${rich(w)}</div>`:''}</section>`).join('')}</div>`;
const thmHTML=x=>`<details class="thm"><summary>${rich(x.name)}</summary><h4>מה חייבים לבדוק</h4><ul class="box">${x.cond.map(a=>`<li>${rich(a)}</li>`).join('')}</ul><h4>מה מקבלים</h4><p class="box">${rich(x.then)}</p><h4>איך כותבים בבחינה</h4><p class="box cite">${rich(x.cite)}</p><h4>מה לא צריך</h4><ul class="box">${x.no.map(a=>`<li><b>${rich(a.t)}.</b> ${rich(a.w)}</li>`).join('')}</ul><p class="mute">ברשימות הקורס: ${/^\d/.test(x.num)?'משפט ':''}${x.num}, עמ׳ ${x.page}. הניסוח כאן מקוצר.</p></details>`;
let tab='clues';
export function learn(c){
  c.view.className='wide';
  const body={clues:()=>`<p>הרמז בנוסח השאלה, ולידו הכלי שפותח אותה. לחיצה פותחת את המדריך.</p><div class="clues">${c.G.clues.map(([a,b,t])=>`<a href="#/guide/${t}"><span class="box">${rich(a)}</span><b class="box">${rich(b)}</b></a>`).join('')}</div>`,
    guides:()=>`<p>לכל נושא: הרעיון, איך מזהים, מתכון, ודוגמה פתורה מהבחינות או מחומרי הקורס.</p>${c.topics.archetypes.map(a=>`<section class="panel ${c.side(a.id)}"><h2>${esc(a.name)}</h2><div class="glist">${c.topics.topics.filter(t=>t.archetype===a.id).map(t=>`<a href="#/guide/${t.id}"><b>${esc(t.name)}</b>${c.spec(t)}</a>`).join('')}</div></section>`).join('')}`,
    thms:()=>`<p>לכל משפט: מה בודקים, מה מקבלים, ומשפט מוכן לכתיבה בבחינה. <a href="#/drill">לתרגול המשפטים</a></p>${c.topics.archetypes.map(a=>{const l=c.G.theorems.filter(x=>c.TD[x.topics[0]].archetype===a.id);return l.length?`<section class="panel ${c.side(a.id)}"><h2>${esc(a.name)}</h2>${l.map(thmHTML).join('')}</section>`:''}).join('')}`,
    sheet:()=>`<p class="mute">לפי דף הנוסחאות של הקורס. בספרים אחרים הקבועים יושבים במקום אחר.</p>${sheetHTML()}`}[tab]();
  c.view.innerHTML=`<h1>לימוד</h1><div class="seg wideseg">${[['clues','איזה כלי'],['guides','מדריכים'],['thms','משפטים'],['sheet','נוסחאות']].map(([k,n])=>`<button data-tab="${k}" aria-pressed="${tab===k}">${n}</button>`).join('')}</div>${body}`;
  c.view.onclick=e=>{const b=e.target.closest('[data-tab]');if(b){tab=b.dataset.tab;learn(c);fitMath(c.view)}};
  for(const t of c.view.querySelectorAll('details'))t.ontoggle=()=>fitMath(t);
}

/* ---------- quick drill ---------- */
let D=null;
export function drill(c){
  c.view.className='';
  if(!D){
    c.view.innerHTML=`<h1>תרגול בזק</h1><section class="panel tm"><h2>איזה כלי פותח?</h2><p>עשר שאלות מהנושאים השכיחים. רק בוחרים את הצעד הראשון, בלי לפתור. בערך חמש דקות.</p><button class="btn main" data-d="tool" ${c.qs.length?'':'disabled'}>התחלה</button></section>
    <section class="panel tm"><h2>איפה המלכודת?</h2><p>אותו רעיון, על הטעות הנפוצה בכל שאלה.</p><button class="btn main" data-d="trap" ${c.qs.length?'':'disabled'}>התחלה</button></section>
    <section class="panel fr"><h2>משפטים ותנאים</h2><p>אילו תנאים חייבים לבדוק, והאם השימוש במשפט תקין. עשר שאלות קצרות מתוך 21 המשפטים של הקורס.</p><button class="btn main" data-d="thm">התחלה</button></section>
    <section class="panel fr"><h2>כרטיסיות נוסחאות</h2><p>רואים צד אחד, אומרים בקול את השני, ומגלים. מה שלא ידעתם חוזר ראשון.</p><button class="btn main" data-d="cards">התחלה</button></section>`;
  }else if(D.k==='cards'){
    const x=D.l[D.i];if(!x)return end(c);
    c.view.innerHTML=`${bar()}<section class="panel fr flash"><p class="mute">${x.h}</p><div class="big box">${rich(x.a)}</div>${D.open?`<div class="back box">${rich(x.b)}</div><div class="row"><button class="btn main" data-kn="1">ידעתי</button><button class="btn" data-kn="0">עוד לא</button></div>`:'<button class="btn main" data-open>לגלות</button>'}</section>`;
  }else if(D.k==='thm'){
    const x=D.l[D.i];if(!x)return end(c);c.view.innerHTML=bar()+thmItem(c,x);for(const t of c.view.querySelectorAll('details'))t.ontoggle=()=>fitMath(t);
  }else{
    const q=c.byId[D.l[D.i]];if(!q)return end(c);const o=D.k==='tool'?q.first_step:q.trap;
    c.view.innerHTML=`${bar()}<section class="panel ${c.side(q.exam_archetype)}"><h2>${rich(q.title)}</h2><p class="mute">${esc(q.source.label)}</p><div class="box">${rich(q.body)}${q.mc?`<div class="mute gap">${q.mc.options.map((t,i)=>`<div class="box">(${i+1}) ${rich(t)}</div>`).join('')}</div>`:''}</div></section>
    <section class="stage live"><p class="mute">${D.k==='tool'?'הכלי הפותח':'המלכודת'}</p><h2>${rich(o.question)}</h2>${o.options.map((t,i)=>`<button class="opt ${D.a==null?'':i===o.answer?'ok':i===D.a?'no':''}" data-o="${i}" ${D.a==null?'':'disabled'}><span class="k">${HEB[i]}</span><span>${rich(t)}</span></button>${D.a!=null&&i===D.a&&i!==o.answer&&o.why?`<div class="why no box"><b>למה לא:</b> ${rich(o.why[i])}</div>`:''}`).join('')}
    ${D.a==null?'':`<div class="say box ${D.a===o.answer?'ok':'bad'}">${D.a===o.answer?`<b>נכון.</b> ${rich(o.explanation)}`:`<b>התשובה: ${HEB[o.answer]}.</b> ${rich(o.options[o.answer])}<div class="gap">${rich(o.explanation)}</div>`}</div><div class="row"><button class="btn main" data-next>הבאה</button><button class="btn text" data-full>לפתור את כל השאלה</button></div>`}</section>`;
  }
  c.view.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.d){const P=S.state();
      if(d.d==='thm')D={k:'thm',i:0,ok:0,l:thmPick(c,P.cards)};
      else if(d.d==='cards'){const l=SHEET.slice(0,7).flatMap(([h,r],i)=>r.map(([a,b],j)=>({id:`c${i}-${j}`,h,a,b})));D={k:'cards',i:0,ok:0,l:shuffle(l).sort((x,y)=>(P.cards[x.id]?.box||0)-(P.cards[y.id]?.box||0)).slice(0,12)}}
      else{const k=d.d==='tool'?'first':'trap',h=shuffle(c.qs.filter(q=>q.exam_frequency==='high')).sort((x,y)=>(P.steps[x.id]?.[k]??-1)-(P.steps[y.id]?.[k]??-1));D={k:d.d,i:0,ok:0,l:h.slice(0,10).map(q=>q.id)}}}
    else if(d.c!=null){D.p=new Set(D.p);D.p.has(+d.c)?D.p.delete(+d.c):D.p.add(+d.c)}
    else if('done' in d||d.u!=null){const x=D.l[D.i];D.u=d.u!=null?d.u==='1':null;D.fin=1;D.good=x.j<0?x.o.every((a,i)=>a.ok===!!D.p?.has(i)):x.t.cases[x.j].ok===D.u;D.ok+=D.good;S.card(x.id,D.good)}
    else if('open' in d)D.open=1;
    else if(d.kn){S.card(D.l[D.i].id,+d.kn);D.ok+=+d.kn;D.open=0;D.i++}
    else if(d.o){D.a=+d.o;const q=c.byId[D.l[D.i]],k=D.k==='tool'?'first':'trap',ok=D.a===(k==='first'?q.first_step:q.trap).answer;D.ok+=ok;S.recordStep(q.id,k,ok);if(!ok)S.logError(q.id,k)}
    else if('next' in d){D.a=null;D.p=null;D.fin=0;D.i++}
    else if('full' in d){const id=D.l[D.i];c.seed(id,D.k==='tool'?'first':'trap',D.a);location.hash='#/q/'+id;return}
    else if('stop' in d)D=null;else return;
    const y=scrollY;drill(c);fitMath(c.view);scrollTo(0,d.o||d.c!=null||d.u!=null||'done' in d?y:0);c.due();if(d.o||d.u!=null||'done' in d)for(const s of ['[data-next]','.say'])c.view.querySelector(s)?.scrollIntoView({block:'nearest'})};
}
/** Weak cards first; a frequent topic pulls its theorem forward. At most four of ten ask for the conditions. */
function thmPick(c,B){
  const all=c.G.theorems.flatMap(t=>[-1,...t.cases.keys()].map(j=>({t,j,id:`t:${t.id}:${j}`,s:(B[`t:${t.id}:${j}`]?.box??.5)*12-Math.random()*(4+c.TD[t.topics[0]].exam_count)}))).sort((a,b)=>a.s-b.s),l=[],n={};
  let q=0;for(const x of all){if(l.length===10)break;if((n[x.t.id]||0)>=2||x.j<0&&q>=4)continue;n[x.t.id]=(n[x.t.id]||0)+1;if(x.j<0){q++;x.o=shuffle([...x.t.cond.map(t=>({t,ok:true})),...x.t.no.map(a=>({t:a.t,w:a.w,ok:false}))])}l.push(x)}
  return shuffle(l);
}
function thmItem(c,x){
  const t=x.t,f=D.fin,side=c.side(c.TD[t.topics[0]].archetype),nx=`<div class="row"><button class="btn main" data-next>הבאה</button></div>`;
  if(x.j<0)return `<section class="panel ${side}"><h2>${rich(t.name)}</h2><p class="mute">המסקנה</p><div class="box">${rich(t.then)}</div></section><section class="stage live"><h2>מה חייבים לבדוק כדי לקבל אותה?</h2><p class="mute">מסמנים את כל התנאים הדרושים, ורק אותם.</p>${x.o.map((a,i)=>{const p=!!D.p?.has(i);return `<button class="opt ck ${f?a.ok?'ok':p?'no':'':p?'pick1':''}" data-c="${i}" aria-pressed="${p}" ${f?'disabled':''}><span class="k">${p?'✓':''}</span><span>${rich(a.t)}</span></button>${f&&a.ok&&!p?'<div class="why no"><b>חסר.</b> זה תנאי שחייבים לבדוק.</div>':f&&!a.ok?`<div class="why ${p?'no':'na'} box"><b>לא נדרש.</b> ${rich(a.w)}</div>`:''}`}).join('')}
    ${f?`<div class="say box ${D.good?'ok':'bad'}"><b>${D.good?'בדיוק.':'לא מדויק.'}</b> כך כותבים בבחינה: ${rich(t.cite)}</div>${nx}`:`<button class="btn main" data-done ${D.p?.size?'':'disabled'}>בדיקה</button>`}</section>`;
  const k=t.cases[x.j];
  return `<section class="panel ${side}"><p class="mute">${rich(t.name)}</p><div class="box case">${rich(k.t)}</div></section><section class="stage live"><h2>השימוש במשפט תקין?</h2><div class="grade two">${[[1,'תקין'],[0,'לא תקין']].map(([v,l])=>`<button class="btn ${f?(k.ok===!!v?'right':D.u===!!v?'wrong':''):''}" data-u="${v}" ${f?'disabled':''}>${l}</button>`).join('')}</div>${f?`<div class="say box ${D.good?'ok':'bad'}"><b>${D.good?'נכון.':k.ok?'השימוש דווקא תקין.':'השימוש לא תקין.'}</b> ${rich(k.w)}</div>${thmHTML(t)}${nx}`:''}</section>`;
}
const bar=()=>`<div class="row sp"><span class="mute">${D.i+1} מתוך ${D.l.length}</span><button class="btn text" data-stop>סיום</button></div><div class="track thin"><i style="width:${D.i/D.l.length*100}%"></i></div>`;
function end(c){const {ok,l}=D;D=null;c.view.innerHTML=`<h1>${ok} מתוך ${l.length}</h1><section class="panel"><p>${ok===l.length?'הכול נכון.':'מה שלא יצא נשמר, ויחזור ראשון בפעם הבאה.'}</p><div class="row"><a class="btn main" href="#/drill" data-again>עוד סבב</a><a class="btn" href="#/">לדף הבית</a></div></section>`;c.view.onclick=e=>{if(e.target.closest('[data-again]')){e.preventDefault();drill(c);scrollTo(0,0)}}}

/* ---------- exam simulation ---------- */
const XK='harmonic.exam';let X=null;const readX=()=>{try{X=JSON.parse(localStorage.getItem(XK));if(!X?.id||!X.mc||!X.pt)X=null}catch{X=null}};readX();
globalThis.addEventListener?.('storage',e=>{if(e.key===XK)readX()});
export const reset=()=>{D=X=null;keepX()};
const keepX=()=>{try{X?localStorage.setItem(XK,JSON.stringify(X)):localStorage.removeItem(XK)}catch{}};
let tick;export const stopTick=()=>clearInterval(tick);
/** Questions of one exam in order. A question that returned from another exam comes with the wording, points and solution it had there. */
const pt=(r,q)=>q.points,asIn=(q,r)=>q.var?.[r]?{...q,fig:null,note:null,check:null,solution:[],...q.var[r]}:q;
// What each form allowed, from its cover page. The file of E02 has no cover page.
const AIDS={E02:'לקובץ הבחינה הזו אין עמוד הנחיות, ולכן לא ידוע מה הותר בה.',E09:'בטופס: כל חומר עזר אסור, אין דפי נוסחאות, ומותר מחשבון.',E11:'בטופס: כל חומר עזר אסור חוץ ממחשבון פשוט, ודף נוסחאות מחולק עם הבחינה.'};AIDS.E10=AIDS.E09;AIDS.E12=AIDS.E11;
const aids=id=>AIDS[id]||'בטופס: מותרים מחשבון פשוט ודף הנוסחאות של הקורס.';
// Question 5 of these exams was for one group only, and question 9 for reservists only, so neither is part of the grade.
const EXTRA=/^(E0[3-8]-5|E1[12]-9)/;
export const examQs=(qs,e,extra=false)=>qs.flatMap(q=>q.source.exam===e?[[q.id,q]]:(q.also_in||[]).filter(r=>r.startsWith(e+'-')).map(r=>[r,asIn(q,r)])).filter(([r])=>EXTRA.test(r)===extra).sort((a,b)=>a[0].localeCompare(b[0],'en',{numeric:true}));
export function exam(c,id){
  const {view}=c;
  if(!c.qs.length){view.innerHTML=`<h1>סימולציית בחינה</h1>${c.noPack()}`;view.onclick=e=>{const a=e.target.closest('[data-a]');a&&c.act(a.dataset.a)};return}
  if(!id||!c.topics.exams.some(e=>e.id===id))return examList(c);
  const l=examQs(c.qs,id),name=c.topics.exams.find(e=>e.id===id).label,num=r=>r.split('-')[1].replace(/([a-d])$/,(_,x)=>' '+{a:'א',b:'ב',c:'ג',d:'ד'}[x]),sum=l.reduce((a,[r,q])=>a+pt(r,q),0),more=examQs(c.qs,id,true);
  if(X?.id!==id){
    view.innerHTML=`<h1>בחינה ${esc(name)}</h1><section class="panel tm"><p><b>${l.length} סעיפים, ${sum} נקודות.</b> השאלות מופיעות בלי רמזים. פותרים על דף, ובסוף מקבלים פתרון מלא לכל שאלה ונותנים לעצמכם ניקוד.</p>
    ${X?`<p class="note">יש בחינה אחרת פתוחה. התחלה כאן תסגור אותה.</p>`:''}<h3>כמה זמן?</h3><div class="seg mins" id="mins">${[[120,'קצר'],[180,'רגיל'],[225,'תוספת 25%'],[270,'תוספת 50%']].map(([m,l])=>`<button data-m="${m}" aria-pressed="${m===(S.state().settings.mins||180)}"><b>${m}</b><span>${l}</span></button>`).join('')}</div><p class="mute">בדקות. הבחינה עצמה נמשכת 3 שעות, והבחירה נשמרת לפעם הבאה.</p><p class="note">${aids(id)}${sum===105?' הניקוד בטופס מסתכם ב־105.':''}</p>${more.length?`<p class="mute">${/^E1/.test(id)?'שאלה 9 בבחינה הזו הייתה למשרתי מילואים בלבד':'שאלה 5 בבחינה הזו הייתה לקבוצה אחת בלבד'}, ולכן היא לא נכללת בציון.</p><details class="sol"><summary>השאלה הזו והפתרון שלה</summary>${more.map(([r,q])=>`<div class="box">${rich(q.body)}</div><details class="sol"><summary>הפתרון המלא</summary>${solution(q)}</details>`).join('')}</details>`:''}<div class="row"><button class="btn main" data-begin>להתחיל</button><a class="btn text" href="#/exam">לכל הבחינות</a></div></section>`;
    view.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m){S.setSetting('mins',+b.dataset.m);for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b)}else if('begin' in b.dataset){X={id,start:Date.now(),min:+view.querySelector('#mins [aria-pressed=true]').dataset.m,mc:{},pt:{},done:false};keepX();exam(c,id);fitMath(view);scrollTo(0,0)}};for(const t of view.querySelectorAll('details'))t.ontoggle=()=>fitMath(t);return}
  const pts=([r,q])=>q.mc?(X.mc[r]===q.mc.answer?pt(r,q):0):X.pt[r],got=l.reduce((a,x)=>a+(pts(x)||0),0),left=l.filter(([r,q])=>!q.mc&&X.pt[r]==null).length;
  const mc=(r,q)=>q.mc.options.map((o,i)=>`<button class="opt ${!X.done?(X.mc[r]===i?'pick1':''):i===q.mc.answer?'ok':X.mc[r]===i?'no':''}" data-r="${r}" data-i="${i}" aria-pressed="${X.mc[r]===i}" ${X.done?'disabled':''}><span class="k">${HEB[i]}</span><span>${rich(o)}</span></button>${X.done?`<div class="why box ${i===q.mc.answer?'':'no'}">${rich(q.mc.why[i])}</div>`:''}`).join('');
  view.innerHTML=`<div class="clock" id="clock"><b>${esc(name)}</b><span id="tm" dir="ltr"></span></div>${X.done?`<section class="panel ${left?'':'tm'}"><h1>${got} מתוך ${sum}</h1><p>${left?`נשארו ${left} סעיפים בלי ניקוד. פתחו את הפתרון, השוו לדף שלכם ובחרו כמה קיבלתם.`:'הניקוד נשמר. סעיפים שלא קיבלו ניקוד מלא נכנסו לבנק הטעויות.'}</p></section>`:''}
  ${l.map(([r,q])=>`<section class="panel ${c.side(q.exam_archetype)}"><div class="bar"><h2>שאלה ${num(r)}</h2><b>${pt(r,q)} נקודות</b></div><div class="box">${rich(q.body)}</div>${q.mc?mc(r,q):''}
   ${X.done?`<details class="sol" ${X.op===r?'open':''} data-op="${r}"><summary>הפתרון המלא</summary>${solution(q)}</details>${q.mc?'':`<h3>כמה נקודות?</h3><div class="grade five">${[0,.25,.5,.75,1].map(k=>{const v=Math.round(pt(r,q)*k*2)/2;return `<button class="btn ${X.pt[r]===v?'main':''}" data-r="${r}" data-p="${v}">${v}</button>`}).join('')}</div>`}`:''}</section>`).join('')}
  <div class="go">${X.done?`<button class="btn main" data-close>${left?'סגירה בלי שמירה':'סיום'}</button>`:'<button class="btn main" data-end>סיימתי, לפתרונות</button><button class="btn" data-quit>ביטול</button>'}</div>`;
  const clock=()=>{const e=document.querySelector('#tm');if(!e)return stopTick();const s=X.done?0:X.start+X.min*6e4-Date.now(),a=Math.abs(s)/1e3|0;e.textContent=X.done?'':`${s<0?'+':''}${a/3600|0}:${String((a/60|0)%60).padStart(2,'0')}:${String(a%60).padStart(2,'0')}`;e.className=s<0?'late':''};
  stopTick();clock();if(!X.done)tick=setInterval(clock,1000);
  view.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;let top=false;
    if(d.i)X.mc[d.r]=+d.i;
    else if(d.p!=null){X.pt[d.r]=+d.p;X.op=null;if(l.every(([r,q])=>q.mc||X.pt[r]!=null)){const s=l.reduce((a,x)=>a+pts(x),0);
      // Changing a score later corrects this attempt; it is not a new one.
      if(!X.log){X.log={};X.best=S.state().exams[id]?.best||0;X.had=l.map(x=>x[1].id).filter(i=>S.state().errors[i]?.status==='open');S.saveExam(id,s,sum)}else S.saveExam(id,s,sum,X.best);
      for(const x of l){const q=x[1],k=pts(x)/pt(...x),g=k===1?'good':k>=.5?'partial':'bad',was=X.log[x[0]];if(g===was)continue;X.log[x[0]]=g;if(g==='good'){if(was&&!X.had.includes(q.id))S.closeError(q.id)}else if(!was||was==='good')S.logError(q.id,'solve');S.grade(q.id,g);S.recordStep(q.id,'solve',k===1)}c.due()}}
    else if(('end' in d||'quit' in d||('close' in d&&left))&&!d.sure){d.sure=1;b.textContent='לחיצה נוספת לאישור';return}
    else if('end' in d){X.done=true;top=true}
    else{X=null;keepX();location.hash='#/exam';return}
    keepX();const y=scrollY;exam(c,id);fitMath(view);scrollTo(0,top?0:y)};
  for(const t of view.querySelectorAll('details'))t.ontoggle=()=>{fitMath(t);if(t.open&&t.dataset.op)X.op=t.dataset.op};
}
function examList(c){
  const E=S.state().exams;
  c.view.innerHTML=`<h1>סימולציית בחינה</h1><p>12 בחינות אמיתיות מהקורס, עם הניקוד שלהן ועם שעון. כדאי לשמור את שתי האחרונות לשבוע שלפני הבחינה.</p><div class="exams">${[...c.topics.exams].reverse().map(e=>{const l=examQs(c.qs,e.id),r=E[e.id];return `<a class="panel ${X?.id===e.id?'fr':'tm'}" href="#/exam/${e.id}"><h2>${esc(e.label)}</h2><p class="mute">${l.length} סעיפים</p>${X?.id===e.id?'<b>פתוחה, להמשיך</b>':r?`<b>${r.score} מתוך ${r.of}</b>${r.n>1?`<span class="mute"> הטוב ביותר: ${r.best}</span>`:''}`:'<span class="mute">עוד לא נפתרה</span>'}</a>`}).join('')}</div>`;c.view.className='wide';c.view.onclick=null;
}
/** Steps with their elaboration, the figure and the final answer. */
export const steps=(q,n=99,det=true)=>q.solution.slice(0,n).map((s,i)=>`<li class="box"><div>${para(s)}</div>${det&&q.detail?.[i]?`<div class="det"><b>איך ולמה</b>${para(q.detail[i])}</div>`:''}</li>`).join('');
/** How many steps can be revealed one by one: titled steps of the full solution, or the short path of an American question. */
export const total=q=>q.full&&!q.mc?q.full.reduce((a,x)=>a+x.s.length,0):q.solution.length;
// The complete solution, part by part: the idea of the part, then short numbered steps, each with a title. n limits how many steps are shown.
const step=(s,i)=>{const m=s.match(/^\*\*((?:\$[^$]*\$|[^*$])+)\*\*\s*([\s\S]*)$/),t=m?m[1].replace(/[.:]$/,''):'',b=(m?m[2]:s).replace(/^[,.:]\s*/,'');return `<li class="st box"><h4><span class="no">${i+1}</span><span>${rich(t)}</span></h4>${para(b)}</li>`};
export const full=(q,n=1e3)=>q.full.map(x=>{const k=Math.min(n,x.s.length);n-=k;return k>0?`<section class="part">${x.h||x.p?`<h3>${x.h?`סעיף ${x.h} `:''}${x.p?`<span class="mute">${x.p} נקודות</span>`:''}</h3>`:''}${x.plan?`<div class="plan box"><b>הרעיון</b>${para(x.plan)}</div>`:''}<ol class="sts">${x.s.slice(0,k).map(step).join('')}</ol></section>`:''}).join('');
export const why=q=>q.solution.length?`<details class="others"><summary>תקציר לחזרה, עם הערה לכל שלב</summary><ol class="path">${steps(q)}</ol></details>`:'';
export const solution=q=>`${q.full?full(q):`<ol class="path">${steps(q)}</ol>`}${fig(q.fig)}<div class="say box"><b>תשובה סופית</b>${para(q.answer.replace(/\$;\s+/g,"$$\n"))}</div>${q.note?`<div class="note box"><b>שימו לב:</b> ${rich(q.note)}</div>`:''}${q.full?why(q):''}`;
