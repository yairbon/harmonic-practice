import {Plot} from './plot.js';
import {rich,tex,esc,fitMath} from './math.js';
import * as M from './signals.js';
const {PI,abs,cos,sin}=Math;
const PIT=[[-PI,'−π'],[-PI/2,'−π/2'],[0,'0'],[PI/2,'π/2'],[PI,'π']];
const fx=(v,d=3)=>(Math.abs(v)<.5*10**-d?0:v).toFixed(d).replace('-','−');
/** A display formula that breaks into lines when the screen is too narrow for it. */
const D=t=>`<span class="md" dir="ltr" tabindex="0" data-t="${esc(t)}">${tex(t,true)}</span>`;
const L=(s,d)=>`<span class="m" dir="ltr">${tex(s,d)}</span>`;
const pick=a=>a[Math.floor(Math.random()*a.length)];
export const LABS=[
 {id:'series',name:'טור פורייה, קפיצות וגיבס',desc:'לאן הטור מתכנס, מתי במידה שווה, ולמה המקדמים הם ההיטל הטוב ביותר.',topics:['fs-sums','fs-uniform','fs-compute','proj'],freq:'fs-sums',ico:'<path stroke="var(--time)" d="M4 46C10 46 8 14 14 14s4 7 8 5 6 0 10 0 4-6 8-5 2 32 8 32 4-7 8-5 6 0 10 0 4-7 8-5 2-22 8-22"/>'},
 {id:'transform',name:'זמן מול תדר',desc:'הזזה, מתיחה ומודולציה בשני הצדדים יחד, כולל מצב הפוך: מהתדר חזרה לזמן.',topics:['ft-ops','ft-compute','ft-sym','ft-plancherel'],freq:'ft-ops',ico:'<path stroke="var(--time)" d="M4 42h10V16h16v26h10"/><path stroke="var(--freq)" d="M54 42c4 0 5-6 8-6s4 6 6 6 2-28 6-28 4 28 6 28 3-6 6-6 4 6 8 6"/>'},
 {id:'conv',name:'קונבולוציה בגרירה',desc:'משקפים, גוררים, וקוראים את השטח. גבולות האינטגרל נראים לעין.',topics:['ft-conv','int-eq'],freq:'ft-conv',ico:'<path stroke="var(--time)" d="M6 50V20h34v30"/><path stroke="var(--freq)" d="M28 50 62 16v34"/>'},
 {id:'sampling',name:'דגימה וקיפול תדר',desc:'העשרה מחוץ לסילבוס, עם קשר לשאלת בחינה אחת על ערכים במספרים השלמים.',topics:['ft-inversion'],freq:null,ico:'<path stroke="var(--time)" d="M4 32c4-26 8-26 12 0s8 26 12 0 8-26 12 0 8 26 12 0 8-26 12 0 8 26 12 0 8-26 12 0"/><g fill="var(--freq)" stroke="none"><circle cx="10" cy="14" r="4"/><circle cx="46" cy="50" r="4"/><circle cx="82" cy="14" r="4"/></g>'}
];
const ctl=(id,label,min,max,step,v)=>`<label class="ctl"><span>${label}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"><output id="${id}o"></output></label>`;
const seg=(id,items)=>`<div class="seg" id="${id}" role="group">${items.map(([k,n],i)=>`<button data-k="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div>`;
const onSeg=(root,id,f)=>root.querySelector('#'+id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);f(b.dataset.k)});
const $$=(root)=>id=>root.querySelector('#'+id);

function series(root){
  root.innerHTML=`${seg('mode',[['see','חקירה'],['ab','אתגר התפרים'],['build','בניית מקדמים']])}<div id="b" style="margin-top:14px"></div>`;
  const b=root.querySelector('#b'),go=k=>({see,ab,build})[k](b);onSeg(root,'mode',go);see(b);
}
function see(root){
  root.innerHTML=`<label class="mute" for="fn">פונקציה</label><select id="fn">${M.SERIES.map((s,i)=>`<option value="${i}">${['x','|x|','אינדיקטור של \u2066[0, π]\u2069','x − π בחצי הימני','π − x ימין, x שמאל','\u2066sin 4|x|\u2069','cos x בקטע האמצעי'][i]}</option>`).join('')}</select>
  <div class="lab"><div><p id="t"></p><canvas id="c" role="img" aria-label="גרף הפונקציה והסכום החלקי"></canvas><p class="row"><span class="lg d" style="--c:var(--mute)">ההמשכה המחזורית</span><span class="lg" style="--c:var(--time)">הסכום החלקי</span></p><canvas id="s" role="img" aria-label="מקדמי הטור"></canvas><p class="row"><span class="lg" style="--c:var(--freq)">${L('a_n')}</span><span class="lg" style="--c:var(--time)">${L('b_n')}</span></p></div>
  <div>${ctl('N','סדר N',1,60,1,9)}${ctl('p','נקודה '+L('x_0'),-3.5,3.5,.01,0)}<div class="row"><button class="chip" data-x="0">${L('x_0=0')}</button><button class="chip" data-x="${PI}">${L('x_0=\\pi')}</button></div>
  <div class="card"><h3>נחשו לפני שמגלים</h3><p>לאן הטור מתכנס ב־${L('x_0')}? והאם ההתכנסות בכל הקטע במידה שווה?</p><button class="btn" id="rv">הצגת התשובה</button><div id="a"></div></div><p id="r" class="read" aria-live="polite"></p></div></div>`;
  const $=$$(root);let S,co,open=false,x0=0;
  const P=new Plot($('c'),{x:[-3.6,3.6],y:[-4,4],h:230,xt:PIT}),Q=new Plot($('s'),{x:[-.7,20.7],y:[-1,1],h:130,xt:[0,5,10,15,20]});
  const draw=()=>{
    const N=+$('N').value;$('No').textContent=N;$('po').textContent=abs(abs(x0)-PI)<1e-9?x0<0?'−π':'π':fx(x0,2);
    P.begin().line(x=>M.periodic(S.f,x),'--mute',{w:1.6,dash:[5,4],jump:.35}).line(x=>M.partial(co,N,x),'--time').vline(x0,'--freq');
    const v=M.partial(co,N,x0);P.dot(x0,v,'--time');if(open)P.dot(x0,M.dirichlet(S.f,x0),'--freq',6,true);
    Q.begin();for(let n=0;n<=20;n++){const on=n<=N;if(on){Q.stem(n-.14,n?co.a[n]:co.a[0]/2,'--freq',{r:3});if(n)Q.stem(n+.14,co.b[n],'--time',{r:3})}}
    $('r').innerHTML=`<span>${L(`S_{${N}}(x_0)`)} = <span dir="ltr">${fx(v)}</span></span><span>${L('\\frac{a_0}2')} = <span dir="ltr">${fx(co.a[0]/2)}</span></span>`;
    if(open){const u=S.jumps.length===0,d=M.dirichlet(S.f,x0);$('a').innerHTML=`<p class="say">הטור מתכנס ב־${L('x_0')} ל־<b dir="ltr">${fx(d)}</b>, ממוצע הגבולות החד־צדדיים. ${u?'ההמשכה המחזורית רציפה והנגזרת רציפה למקוטעין, ולכן ההתכנסות <b>במידה שווה</b>.':'יש קפיצה '+S.jumps.map(j=>j==='in'?'ב־0':'בתפר \u2066±π\u2069').join(' וגם ')+', ולכן ההתכנסות <b>אינה במידה שווה</b>. ליד הקפיצה נשארת חריגה של כ־9% מגודלה, גם כש־N גדל.'}</p>`}else $('a').innerHTML='';
  };
  const load=i=>{S=M.SERIES[i];co=M.fourier(S.f,S.br,60);let m=0;for(let x=-PI;x<PI;x+=.01)m=Math.max(m,abs(S.f(x)));const lo=S.id==='step'?-.3*m:-1.3*m;P.y=[S.id==='half'?-.25:S.id==='abs'?-.5:lo,1.3*m];const k=Math.max(...co.a.slice(1).map(abs),abs(co.a[0]/2),...co.b.map(abs))*1.15;Q.y=[-k,k];$('t').innerHTML=L('\\displaystyle '+S.tex);open=false;$('rv').textContent='הצגת התשובה';draw()};
  $('fn').onchange=e=>load(+e.target.value);$('N').oninput=draw;$('p').oninput=e=>{x0=+e.target.value;for(const k of [-PI,PI])if(abs(x0-k)<.006)x0=k;draw()};
  root.onclick=e=>{const c=e.target.closest('[data-x]');if(c){x0=+c.dataset.x;$('p').value=x0;draw()}};
  P.drag(x=>{x0=Math.max(-3.5,Math.min(3.5,x));for(const k of [-PI,0,PI])if(abs(x0-k)<.06)x0=k;$('p').value=x0;draw()});
  $('rv').onclick=()=>{open=!open;$('rv').textContent=open?'הסתרה':'הצגת התשובה';draw()};
  load(0);redraw=draw;
}
function ab(root){
  root.innerHTML=`<p>מצאו ${L('A,B')} שעבורם הטור של הפונקציה מתכנס ל־${L('f')} <b>במידה שווה</b>. נסו קודם לכתוב את שתי המשוואות.</p><span class="md" dir="ltr">${tex('f(x)=\\begin{cases}A-Bx^2&0\\le x\\le\\pi\\\\Ax+B+1&-\\pi\\le x<0\\end{cases}',true)}</span>
  <div class="lab"><div><canvas id="c" role="img" aria-label="גרף הפונקציה התלויה בפרמטרים"></canvas></div><div>${ctl('A','A',-1,4,.01,2.6)}${ctl('B','B',-1,2,.01,1)}<div class="row"><button class="btn main" id="ck">בדיקה</button><button class="btn text" id="sl">הצגת הפתרון</button></div><div id="a" aria-live="polite"></div></div></div>`;
  const $=$$(root),P=new Plot($('c'),{x:[-3.6,3.6],y:[-12,6],h:260,xt:PIT});let co;
  const v=()=>[+$('A').value,+$('B').value],f=x=>{const [A,B]=v();return x>=0?A-B*x*x:A*x+B+1};
  const draw=()=>{const [A,B]=v();$('Ao').textContent=fx(A,2);$('Bo').textContent=fx(B,2);co=M.fourier(f,[-PI,0,PI],25);
    let hi=1,lo=-1;for(let x=-PI;x<PI;x+=.05){hi=Math.max(hi,f(x));lo=Math.min(lo,f(x))}P.y=[lo-1,hi+1];
    P.begin().line(x=>M.periodic(f,x),'--mute',{w:1.6,dash:[5,4],jump:.35}).line(x=>M.partial(co,25,x),'--time');
    for(const [x,g] of [[0,A-B-1],[PI,A-B*PI*PI+A*PI-B-1]])if(abs(g)>.08)for(const e of [-1e-6,1e-6])P.dot(x,M.periodic(f,x+e),'--bad',5,true)};
  $('A').oninput=$('B').oninput=()=>{draw();$('a').innerHTML=''};
  $('ck').onclick=()=>{const [A,B]=v(),g0=A-B-1,g1=A-B*PI*PI+A*PI-B-1,ok=abs(g0)<.03&&abs(g1)<.08;$('a').innerHTML=`<p class="say ${ok?'ok':'bad'}">${ok?`נכון, עד כדי דיוק המחוון. הערכים המדויקים הם ${L('A=\\frac\\pi{\\pi-1}')} ו־${L('B=\\frac1{\\pi-1}')}. אז אין קפיצה ב־0 ובתפר, ולכן ההתכנסות במידה שווה.`:`קפיצה ב־0: <b dir="ltr">${fx(g0,2)}</b>. קפיצה בתפר: <b dir="ltr">${fx(g1,2)}</b>. שתיהן צריכות להתאפס.`}</p>`};
  $('sl').onclick=()=>{$('B').value=1/(PI-1);$('A').value=PI/(PI-1);draw();$('a').innerHTML=`<p class="say">רציפות ב־0: ${L('A=B+1')}. תפר: ${L('A-B\\pi^2=-A\\pi+B+1')}. לכן ${L('A=\\frac{\\pi}{\\pi-1},\\ B=\\frac1{\\pi-1}')}. זו שאלה 30 במאגר האמריקאי, ומשפחה קרובה לה הופיעה בשתי בחינות 2025-26 ב.</p>`};
  draw();redraw=draw;
}
function build(root){
  const opts=[M.SERIES[0],{id:'sq',f:x=>x>=0?1:-1,br:[-PI,0,PI],k:'b'},M.SERIES[1]],kind=S=>S.id==='abs'?'a':'b';let S=M.SERIES[0],co,c;
  root.innerHTML=`<p>גררו את הקווים בגרף התחתון עד שהסכום יתאים לקו המקווקו. ריבוע המרחק הוא</p>${D('\\|f-T\\|^2=\\frac1\\pi\\int_{-\\pi}^{\\pi}(f-T)^2dx')}<div class="lab"><div><canvas id="c" role="img" aria-label="פונקציית המטרה והסכום שנבנה"></canvas><canvas id="s" role="slider" tabindex="0" aria-label="מקדמים לגרירה" aria-valuetext=""></canvas></div><div><p class="read" id="r" aria-live="polite"></p><div class="row"><button class="btn main" id="ck">בדיקה</button><button class="btn" id="nx">פונקציה אחרת</button><button class="btn text" id="sl">הצגת ההיטל</button></div><div id="a"></div></div></div>`;
  const $=$$(root),P=new Plot($('c'),{x:[-3.6,3.6],y:[-4,4],h:220,xt:PIT}),Q=new Plot($('s'),{x:[.4,6.6],y:[-3,3],h:200,xt:[1,2,3,4,5,6]});let sel=1;
  const T=x=>{let s=kind(S)==='a'?co.a[0]/2:0;for(let n=1;n<=6;n++)s+=c[n]*(kind(S)==='a'?cos(n*x):sin(n*x));return s},real=n=>co[kind(S)][n];
  const err=()=>{let s=M.integrate(x=>S.f(x)**2,-PI,PI,4000)/PI-(kind(S)==='a'?co.a[0]**2/2:0),m=s;for(let n=1;n<=6;n++){m-=real(n)**2;s+=c[n]**2-2*c[n]*real(n)}return [s,m]};
  const draw=()=>{P.begin().line(x=>M.periodic(S.f,x),'--mute',{w:1.8,dash:[5,4],jump:.35}).line(T,'--time');Q.begin();for(let n=1;n<=6;n++)Q.stem(n,c[n],'--freq',{w:4,r:n===sel?9:7,hollow:n===sel});const [s,m]=err();$('r').innerHTML=`<span>המרחק בריבוע: <b dir="ltr">${fx(s)}</b></span><span>המינימום האפשרי: <span dir="ltr">${fx(m)}</span></span>`;$('s').setAttribute('aria-valuetext',`n=${sel}, ערך ${fx(c[sel],2)}`)};
  const load=x=>{S=x;co=M.fourier(S.f,S.br,6);c=[0,0,0,0,0,0,0];const m=Math.max(...[1,2,3,4,5,6].map(n=>abs(real(n))))*1.5;Q.y=[-m,m];P.y=S.id==='sq'?[-1.7,1.7]:S.id==='abs'?[-.6,3.8]:[-4,4];$('a').innerHTML='';draw()};
  Q.drag((x,y)=>{c[sel]=Math.max(Q.y[0],Math.min(Q.y[1],abs(y)<Q.y[1]*.04?0:y));draw()},x=>{sel=Math.max(1,Math.min(6,Math.round(x)))});$('s').style.touchAction='none';
  $('s').onkeydown=e=>{const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d)return;e.preventDefault();sel=Math.max(1,Math.min(6,sel+d[0]));c[sel]+=d[1]*Q.y[1]/50;draw()};
  $('ck').onclick=()=>{const [s,m]=err(),ok=s-m<.06*Math.max(m,.3);let w=1;for(let n=1;n<=6;n++)if(abs(c[n]-real(n))>abs(c[w]-real(w)))w=n;$('a').innerHTML=`<p class="say ${ok?'ok':'bad'}">${ok?'מצוין. הגעתם להיטל: המקדמים הממזערים הם בדיוק מקדמי פורייה, וכל שינוי שלהם מגדיל את המרחק.':`עוד לא. הפער הגדול ביותר הוא במקדם מספר <b>${w}</b>.`}</p>`};
  $('sl').onclick=()=>{for(let n=1;n<=6;n++)c[n]=real(n);draw();$('a').innerHTML=`<p class="say">${S.id==='x'?L('b_n=\\frac{2(-1)^{n+1}}n'):S.id==='abs'?L('a_{2k-1}=-\\frac4{\\pi(2k-1)^2}'):L('b_{2k-1}=\\frac4{\\pi(2k-1)}')}. המרחק שנשאר הוא הזנב של פרסבל.</p>`};
  $('nx').onclick=()=>load(opts[(opts.indexOf(S)+1)%opts.length]);load(S);redraw=draw;
}
function transform(root){
  root.innerHTML=`${seg('mode',[['see','חקירה'],['rev','אתגר הפוך']])}<div class="f"><div class="chips" id="fn">${M.BASE.map((s,i)=>`<button class="chip" data-i="${i}" aria-pressed="${!i}">${L(s.tex)}</button>`).join('')}</div></div><p id="t"></p>
  <div class="lab"><div><canvas id="c" role="img" aria-label="הפונקציה בזמן"></canvas><p class="row"><span class="lg" style="--c:var(--time)">${L('g(x)=\\cos(cx)\\,f(ax+b)')}</span></p><canvas id="s" role="img" aria-label="ההתמרה"></canvas><p class="row"><span class="lg" style="--c:var(--freq)">${L('\\mathrm{Re}\\,\\hat g')}</span><span class="lg" style="--c:var(--ok)">${L('\\mathrm{Im}\\,\\hat g')}</span><span class="lg d" style="--c:var(--mute)" id="lt">${L('|\\hat g|')}</span></p></div>
  <div>${ctl('a','מתיחה a',.4,3,.05,1)}${ctl('b','הזזה b',-3,3,.05,0)}${ctl('k','מודולציה c',0,8,.1,0)}<p class="mute">אפשר לגרור את הגרף העליון להזזה, ואת התחתון למודולציה.</p><p id="r" class="read"></p><div id="ch"></div></div></div>`;
  const $=$$(root);let B=M.BASE[0],mode='see',goal=null;
  const P=new Plot($('c'),{x:[-6,6],y:[-1.15,1.25],h:200,xt:[-4,-2,0,2,4]}),Q=new Plot($('s'),{x:[-12,12],y:[-.5,1],h:210,xt:[-8,-4,0,4,8]});
  const val=()=>({a:+$('a').value,b:+$('b').value,c:+$('k').value});
  const draw=()=>{const p=val(),g=M.gOf(B,p),G=M.GOf(B,p);$('ao').textContent=fx(p.a,2);$('bo').textContent=fx(p.b,2);$('ko').textContent=fx(p.c,1);
    const R=Math.max(6,abs(p.b/p.a)+4);P.x=[-R,R];P.xt=R>6?[-10,-5,0,5,10].filter(t=>abs(t)<R):[-4,-2,0,2,4];P.begin().line(g,'--time',{jump:.7});
    const T=goal&&M.GOf(B,goal);let m=.05;for(let w=-12;w<=12;w+=.1){m=Math.max(m,Math.hypot(G(w).re,G(w).im));if(T)m=Math.max(m,Math.hypot(T(w).re,T(w).im))}Q.y=[-m*1.1,m*1.15];Q.begin();
    if(T)Q.line(w=>T(w).re,'--freq',{w:1.8,dash:[5,4]}).line(w=>T(w).im,'--ok',{w:1.8,dash:[5,4]});else Q.line(w=>Math.hypot(G(w).re,G(w).im),'--mute',{w:1.6,dash:[5,4]});
    Q.line(w=>G(w).re,'--freq').line(w=>G(w).im,'--ok',{w:2});
    const n=v=>String(+v.toFixed(2)),ar=`${p.a===1?'':n(p.a)}x${p.b?(p.b>0?'+':'')+n(p.b):''}`;
    $('t').innerHTML=D(`f=${B.tex}\\ \\longrightarrow\\ \\hat f(\\omega)=${B.ft}\\qquad ${p.c?`\\cos(${n(p.c)}x)\\,`:''}f(${ar})\\ \\longrightarrow\\ `+(p.c?`\\tfrac12\\left(\\hat h(\\omega-${n(p.c)})+\\hat h(\\omega+${n(p.c)})\\right),\\ \\hat h(\\omega)=`:'')+`${p.a===1?'':`\\tfrac1{${n(p.a)}}`}${p.b?`e^{i\\omega\\cdot${p.b<0?`(${n(p.b/p.a)})`:n(p.b/p.a)}}`:''}\\hat f${p.a===1?'(\\omega)':`\\!\\left(\\tfrac{\\omega}{${n(p.a)}}\\right)`}`);
    const E=M.integrate(x=>g(x)**2,-30,30,12000),F=2*PI*M.integrate(w=>G(w).re**2+G(w).im**2,-150,150,24000);
    $('r').innerHTML=mode==='see'?`<span>${L('\\int|g|^2')} = <span dir="ltr">${fx(E,2)}</span></span><span>${L('2\\pi\\int|\\hat g|^2')} = <span dir="ltr">${fx(F,2)}</span></span><span>${L('\\hat g(0)=\\frac1{2\\pi}\\int g')} = <span dir="ltr">${fx(G(0).re)}</span></span><span class="mute">החישוב מקורב, ולכן ייתכן הבדל קטן בספרה האחרונה.</span>`:'';fitMath(root)};
  const neu=()=>{goal={a:pick([.5,.75,1.5,2,2.5]),b:pick([-2,-1,0,1,2]),c:pick([0,0,3,5])};$('a').value=1;$('b').value=0;$('k').value=0;ch();draw()};
  const ch=()=>{$('ch').innerHTML=mode==='rev'?`<div class="card"><h3>מה הייתה הפונקציה בזמן?</h3><p>הקווים המקווקווים הם ההתמרה הנתונה. מצאו ${L('a,b,c')} שמתאימים לה.</p><div class="row"><button class="btn main" id="ck">בדיקה</button><button class="btn" id="nx">אתגר חדש</button></div><div id="an" aria-live="polite"></div></div>`:'';
    if(mode==='rev'){$('nx').onclick=neu;$('ck').onclick=()=>{const p=val(),bad=[abs(p.a-goal.a)>.11?'הרוחב והגובה (מתיחה)':'',abs(p.b-goal.b)>.16?'החלק המדומה והתנודה (הזזה)':'',abs(p.c-goal.c)>.21?'מיקום השיאים (מודולציה)':''].filter(Boolean);$('an').innerHTML=`<p class="say ${bad.length?'bad':'ok'}">${bad.length?'עדיין לא תואם: '+bad.join(', ')+'.':`נכון: ${L(`a=${goal.a},\\ b=${goal.b},\\ c=${goal.c}`)}.`}</p>`}}};
  onSeg(root,'mode',k=>{mode=k;$('lt').hidden=k==='rev';goal=null;k==='rev'?neu():(ch(),draw())});
  $('fn').onclick=e=>{const c=e.target.closest('[data-i]');if(!c)return;for(const x of $('fn').children)x.setAttribute('aria-pressed',x===c);B=M.BASE[c.dataset.i];mode==='rev'?neu():draw()};
  for(const i of ['a','b','k'])$(i).oninput=draw;
  let s0,v0;P.drag(x=>{const p=val();$('b').value=v0-(x-s0)*p.a;draw()},x=>{s0=x;v0=val().b});Q.drag(x=>{$('k').value=abs(v0+(x-s0)*(s0<0?-1:1));draw()},x=>{s0=x;v0=val().c});
  draw();redraw=draw;
}
function conv(root){
  root.innerHTML=`<div class="chips" id="fn">${['שני מלבנים','דעיכה וסינוס','רמפה והשיקוף שלה','זוגית ואי־זוגית'].map((s,i)=>`<button class="chip" data-i="${i}" aria-pressed="${!i}">${s}</button>`).join('')}</div><p id="t"></p>
  <div class="lab"><div><canvas id="c" role="img" aria-label="שתי הפונקציות ומכפלתן"></canvas><p class="row"><span class="lg" style="--c:var(--time)">${L('f(t)')}</span><span class="lg" style="--c:var(--freq)">${L('g(x-t)')}</span><span class="lg" style="--c:var(--ok)" id="lp">המכפלה</span></p><canvas id="s" role="img" aria-label="תוצאת הקונבולוציה"></canvas></div>
  <div>${ctl('x','x',-4,4,.05,-2.5)}<p id="r" class="read" aria-live="polite"></p><div class="card"><h3>חשבו ובדקו</h3><p id="qq"></p><div class="row"><input type="number" step="any" inputmode="decimal" id="in" aria-label="התשובה שלך" style="flex:1;width:auto" dir="ltr"><button class="btn main" id="ck">בדיקה</button></div><div id="a" aria-live="polite"></div></div></div></div>`;
  const $=$$(root);let C,x=0,full=false,ask;
  const P=new Plot($('c'),{x:[-4,4],y:[-1,1],h:190}),Q=new Plot($('s'),{x:[-4,4],y:[-1,1],h:170});let tab=[];
  const at=v=>{const i=(v-C.t[0])/(C.t[1]-C.t[0])*200,k=Math.max(0,Math.min(199,Math.floor(i)));return tab[k]+(tab[k+1]-tab[k])*(i-k)};
  const draw=()=>{$('xo').textContent=fx(x,2);const g=t=>C.g(x-t);const k3=C.id==='ramp'?3:1;$('lp').textContent=k3>1?'המכפלה, בשליש מהגובה':'המכפלה';P.begin().area(t=>C.f(t)*g(t)/k3,'--ok').line(C.f,'--time',{jump:.6}).line(g,'--freq',{jump:.6});
    Q.begin();if(full)Q.line(at,'--mute',{w:1.5,dash:[5,4]});if(x>C.t[0])Q.line(at,'--ok',{to:x});Q.dot(x,at(x),'--ok');
    const lo=Math.max(C.sup[0],x-C.sup[3]),hi=Math.min(C.sup[1],x-C.sup[2]);$('r').innerHTML=`<span>${L('(f*g)(x)')} = <b dir="ltr">${fx(at(x),2)}</b></span><span>${C.sup[1]>10&&C.sup[0]<-10?'התומך: כל הישר':hi<=lo?'התומכים לא נחתכים':`גבולות: <span dir="ltr">${fx(lo,2)} ≤ t ≤ ${fx(hi,2)}</span>`}</span>`};
  const load=i=>{C=M.CONV[i];tab=Array.from({length:201},(_,k)=>M.convAt(C,C.t[0]+(C.t[1]-C.t[0])*k/200));full=false;
    const mx=Math.max(...tab),mn=Math.min(...tab),fm=i===2?3.4:1.25;P.x=Q.x=C.t;P.y=[i===3?-1.1:-.15*fm,fm];Q.y=[mn<-.01?mn*1.2:-.1*mx,mx*1.2];const tk=[];for(let v=Math.ceil(C.t[0]);v<=C.t[1];v+=2)tk.push(v);P.xt=Q.xt=tk;
    x=C.t[0]+1.2;$('x').min=C.t[0];$('x').max=C.t[1];$('x').value=x;$('t').innerHTML=D(`${C.tf},\\qquad ${C.tg},\\qquad (f*g)(x)=\\int_{-\\infty}^{\\infty}f(t)g(x-t)\\,dt`);
    ask=[1,2,-1,1][i];$('qq').innerHTML=`מהו ${L(`(f*g)(${ask})`)}? דיוק של שתי ספרות מספיק.`;$('in').value='';$('a').innerHTML='';draw()};
  $('fn').onclick=e=>{const c=e.target.closest('[data-i]');if(!c)return;for(const k of $('fn').children)k.setAttribute('aria-pressed',k===c);load(+c.dataset.i)};
  $('x').oninput=e=>{x=+e.target.value;draw()};const mv=v=>{x=Math.max(C.t[0],Math.min(C.t[1],v));$('x').value=x;draw()};let s0,v0;P.drag(v=>mv(v0+v-s0),v=>{s0=v;v0=x});Q.drag(mv);
  $('ck').onclick=()=>{const v=M.convAt(C,ask),u=parseFloat($('in').value);if(!Number.isFinite(u)){$('a').innerHTML='<p class="say bad">כתבו מספר ואז בדקו.</p>';return}const ok=abs(u-v)<Math.max(.015,.02*abs(v));full=ok;$('a').innerHTML=`<p class="say ${ok?'ok':'bad'}">${ok?`נכון, <b dir="ltr">${fx(v)}</b>. ${rich(C.hint)}`:'לא מדויק. גררו את '+L('x')+` עד ${ask} וקראו את גבולות האינטגרל.`}</p>`;draw()};
  $('in').onkeydown=e=>{if(e.key==='Enter')$('ck').click()};
  load(0);redraw=draw;
}
function sampling(root){
  root.innerHTML=`<p class="note"><b>העשרה.</b> דגימה וקיפול תדר אינם מופיעים בסילבוס, בספר או בדף הנוסחאות. הקשר לבחינה: ב־2022-23 ב מועד א שאלה 4ב(2) נתון ש־${L('\\hat f')} נתמכת ב־${L('[-\\pi,\\pi]')} והערכים במספרים השלמים קובעים את הפונקציה.</p>${seg('mode',[['see','חקירה'],['rev','אתגר הפוך']])}
  <div class="lab" style="margin-top:14px"><div><canvas id="c" role="img" aria-label="האות והדגימות"></canvas><p class="row"><span class="lg" style="--c:var(--time)" id="l1">${L('\\cos\\omega x')}</span><span class="lg d" style="--c:var(--freq)" id="l2"></span></p><canvas id="s" role="img" aria-label="תמונת התדר עם ההעתקים"></canvas><p class="mute" id="l3">בתדר: הקו המלא הוא התדר המקורי, החלולים הם ההעתקים, והתחום בין הקווים האנכיים הוא ${L('[-\\frac\\pi T,\\frac\\pi T]')}.</p></div>
  <div>${ctl('w','תדר '+L('\\omega'),.2,12,.1,5)}${ctl('T','מרווח T',.2,1.6,.05,1)}<p id="r" aria-live="polite"></p><div id="ch"></div></div></div>`;
  const $=$$(root);let mode='see',goal=0;const P=new Plot($('c'),{x:[-.3,8],y:[-1.35,1.35],h:210,xt:[0,2,4,6,8]}),Q=new Plot($('s'),{x:[-14,14],y:[-.1,1.25],h:130,xt:[-12,-6,0,6,12]});
  const draw=()=>{const w=mode==='rev'?goal:+$('w').value,T=mode==='rev'?1:+$('T').value,al=M.alias(w,T);$('wo').textContent=mode==='rev'?'?':fx(w,1);$('To').textContent=fx(T,2);
    P.begin();if(mode==='see'){P.line(x=>cos(w*x),'--time');P.line(x=>cos(al*x),'--freq',{dash:[6,4]})}else P.line(x=>cos(+$('w').value*x),'--freq',{dash:[6,4]});
    for(let n=0;n*T<=8;n++)P.dot(n*T,cos(w*n*T),'--ink',5);
    Q.begin().vline(-PI/T,'--ok').vline(PI/T,'--ok');if(mode==='see'){for(let k=-8;k<=8;k++)for(const s of [-1,1])if(k)Q.stem(s*w+k*2*PI/T,.7,'--freq',{w:2,hollow:true});for(const s of [-1,1])Q.stem(s*w,1,'--time')}
    if(mode==='see')$('r').innerHTML=w<=PI/T+1e-9?`${L('\\omega\\le\\frac\\pi T')}: הדגימות קובעות את התדר, <b dir="ltr">${fx(al,2)}</b>.`:`${L('\\omega>\\frac\\pi T')}: אותן דגימות בדיוק מתקבלות מתדר <b dir="ltr">${fx(al,2)}</b>. זה קיפול.`;else{$('r').innerHTML='';$('wo').textContent=fx(+$('w').value,1)}};
  const say=$('l3').innerHTML,legend=()=>{$('l2').innerHTML=mode==='rev'?`${L('\\cos\\omega x')} לפי התדר שבחרתם`:'התדר הנמוך ביותר שמתאים לדגימות';$('l3').innerHTML=mode==='rev'?`התחום בין הקווים האנכיים הוא ${L('[-\\pi,\\pi]')}.`:say};legend();
  const neu=()=>{goal=pick([.6,1.1,1.6,2.1,2.6])+pick([0,2*PI]);$('w').value=6;$('ch').innerHTML=`<div class="card"><h3>איזה תדר ב־${L('[0,\\pi]')} מתאים לנקודות?</h3><p>${L('T=1')}. הזיזו את ${L('\\omega')} עד שהעקומה עוברת בכל הדגימות.</p><div class="row"><button class="btn main" id="ck">בדיקה</button><button class="btn" id="nx">אתגר חדש</button></div><div id="an" aria-live="polite"></div></div>`;$('nx').onclick=neu;
    $('ck').onclick=()=>{const u=+$('w').value,t=M.alias(goal,1),same=abs(M.alias(u,1)-t)<.06;$('an').innerHTML=`<p class="say ${same&&u<=PI?'ok':'bad'}">${same?(u<=PI?'נכון. כל תדר אחר עם אותן דגימות נמצא מחוץ לתחום.':'העקומה עוברת בנקודות, אבל התדר מחוץ ל־'+L('[0,\\pi]')+'. חפשו את התדר הנמוך.'):'העקומה עוד לא עוברת בכל הנקודות.'}</p>`};draw()};
  onSeg(root,'mode',k=>{mode=k;$('T').closest('.ctl').hidden=k==='rev';$('l1').hidden=k==='rev';legend();k==='rev'?neu():($('ch').innerHTML='',draw())});$('w').oninput=$('T').oninput=draw;draw();redraw=draw;
}
let redraw=null;
export function openLab(id,root){redraw=null;({series,transform,conv,sampling})[id](root)}
export const closeLab=()=>{redraw=null};
export const refreshLab=()=>redraw?.();
