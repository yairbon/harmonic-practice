// Mathematics of the labs, in the course convention: f^(w)=(1/2pi) Int f e^{-iwx}dx, series a0/2 + Sum(a_n cos + b_n sin).
const {PI,sin,cos,exp,abs,sqrt,sign}=Math;
export const integrate=(f,a,b,n=2000)=>{const h=(b-a)/n;let s=0;for(let i=0;i<n;i++)s+=f(a+(i+.5)*h);return s*h};
const pieces=(f,br,n=3000)=>{let s=0;for(let i=0;i<br.length-1;i++)s+=integrate(f,br[i],br[i+1],n);return s};
export function fourier(f,br,N){
  const a=[],b=[];for(let n=0;n<=N;n++){a.push(pieces(x=>f(x)*cos(n*x),br)/PI);b.push(n?pieces(x=>f(x)*sin(n*x),br)/PI:0)}
  return {a,b};
}
export const partial=({a,b},N,x)=>{let s=a[0]/2;for(let n=1;n<=N;n++)s+=a[n]*cos(n*x)+b[n]*sin(n*x);return s};
/** Value given by Dirichlet's theorem: average of one-sided limits of the periodic extension. */
export const periodic=(f,x)=>{let u=(x+PI)%(2*PI);if(u<0)u+=2*PI;return f(u-PI)};
export const dirichlet=(f,x)=>(periodic(f,x-1e-7)+periodic(f,x+1e-7))/2;
export const SERIES=[
 {id:'x',tex:'f(x)=x',f:x=>x,br:[-PI,PI],jumps:['seam']},
 {id:'abs',tex:'f(x)=|x|',f:abs,br:[-PI,0,PI],jumps:[]},
 {id:'step',tex:'f=\\chi_{[0,\\pi]}',f:x=>x>=0?1:0,br:[-PI,0,PI],jumps:['in','seam']},
 {id:'ramp',tex:'f(x)=\\begin{cases}x-\\pi&0\\le x\\le\\pi\\\\0&-\\pi\\le x<0\\end{cases}',f:x=>x>=0?x-PI:0,br:[-PI,0,PI],jumps:['in']},
 {id:'saw',tex:'f(x)=\\begin{cases}\\pi-x&0<x\\le\\pi\\\\x&-\\pi\\le x\\le0\\end{cases}',f:x=>x>0?PI-x:x,br:[-PI,0,PI],jumps:['in','seam']},
 {id:'sin4',tex:'f(x)=\\sin4|x|',f:x=>sin(4*abs(x)),br:[-PI,0,PI],jumps:[]},
 {id:'half',tex:'f(x)=\\cos x\\cdot\\chi_{[-\\frac\\pi2,\\frac\\pi2]}',f:x=>abs(x)<=PI/2?cos(x):0,br:[-PI,-PI/2,PI/2,PI],jumps:[]}
];
const C=(re,im=0)=>({re,im}),sc=(w,f,z)=>abs(w)<1e-4?z:f(w);
export const BASE=[
 {id:'box',tex:'\\chi_{[-1,1]}(x)',ft:'\\frac{\\sin\\omega}{\\pi\\omega}',f:x=>abs(x)<=1?1:0,F:w=>C(sc(w,w=>sin(w)/(PI*w),1/PI))},
 {id:'tri',tex:'(1-|x|)\\chi_{[-1,1]}(x)',ft:'\\frac{1-\\cos\\omega}{\\pi\\omega^2}',f:x=>Math.max(0,1-abs(x)),F:w=>C(sc(w,w=>(1-cos(w))/(PI*w*w),1/(2*PI)))},
 {id:'exp',tex:'e^{-|x|}',ft:'\\frac1{\\pi(1+\\omega^2)}',f:x=>exp(-abs(x)),F:w=>C(1/(PI*(1+w*w)))},
 {id:'gau',tex:'e^{-x^2}',ft:'\\frac1{2\\sqrt\\pi}e^{-\\omega^2/4}',f:x=>exp(-x*x),F:w=>C(exp(-w*w/4)/(2*sqrt(PI)))},
 {id:'lor',tex:'\\frac1{1+x^2}',ft:'\\frac12e^{-|\\omega|}',f:x=>1/(1+x*x),F:w=>C(exp(-abs(w))/2)},
 {id:'one',tex:'e^{-x}\\chi_{x>0}',ft:'\\frac1{2\\pi(1+i\\omega)}',f:x=>x>0?exp(-x):0,F:w=>C(1/(2*PI*(1+w*w)),-w/(2*PI*(1+w*w)))}
];
/** g(x)=cos(cx) f(ax+b) and its transform by the three rules of the formula sheet. */
export const gOf=(B,{a,b,c})=>x=>cos(c*x)*B.f(a*x+b);
export const GOf=(B,{a,b,c})=>w=>{
  const G=v=>{const z=B.F(v/a),t=v*b/a,k=1/abs(a);return C(k*(z.re*cos(t)-z.im*sin(t)),k*(z.re*sin(t)+z.im*cos(t)))};
  const p=G(w-c),q=G(w+c);return C((p.re+q.re)/2,(p.im+q.im)/2);
};
export const CONV=[
 {id:'box',tf:'f=\\chi_{[-1,1]}',tg:'g=\\chi_{[-1,1]}',f:x=>abs(x)<=1?1:0,g:x=>abs(x)<=1?1:0,t:[-4,4],y:[-.3,2.3],sup:[-1,1,-1,1],hint:'התוצאה היא משולש. לפי משפט הקונבולוציה התמרתו היא $2\\pi$ כפול ריבוע ההתמרה של האינדיקטור: $\\widehat{f*f}=2\\pi\\hat f^2$.'},
 {id:'es',tf:'f=e^{-x}\\chi_{x>0}',tg:'g=\\sin x\\cdot\\chi_{[0,\\pi]}',f:x=>x>=0?exp(-x):0,g:x=>x>=0&&x<=PI?sin(x):0,t:[-2,8],y:[-.3,1.15],sup:[0,12,0,PI],hint:'שני תחומים שונים: לפני שהחלון יוצא מהתומך של הסינוס ואחריו.'},
 {id:'ramp',tf:'f=x\\cdot\\chi_{[0,3]}',tg:'g(x)=f(-x)',f:x=>x>=0&&x<=3?x:0,g:x=>x<=0&&x>=-3?-x:0,t:[-5,5],y:[-1,9.6],sup:[0,3,-3,0],hint:'קונבולוציה עם השיקוף נותנת פונקציה זוגית, ולכן הערך ב־$-x$ שווה לערך ב־$x$.'},
 {id:'sgn',tf:'f=e^{-|x|}',tg:'g=\\mathrm{sign}(x)e^{-|x|}',f:x=>exp(-abs(x)),g:x=>sign(x)*exp(-abs(x)),t:[-6,6],y:[-1.1,1.1],sup:[-14,14,-14,14],hint:'התוצאה הסגורה היא $xe^{-|x|}$.'}
];
export function convAt(P,x){const lo=Math.max(P.sup[0],x-P.sup[3]),hi=Math.min(P.sup[1],x-P.sup[2]);if(hi<=lo) return 0;
  const br=[lo,...[0,x].filter(v=>v>lo&&v<hi).sort((a,b)=>a-b),hi];return pieces(t=>P.f(t)*P.g(x-t),br,600)}
/** Lowest frequency that gives the same samples at spacing T. */
export const alias=(w,T)=>{const W=2*PI/T;return abs(w-W*Math.round(w/W))};
