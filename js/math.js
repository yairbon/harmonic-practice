// Text with $inline$, $$display$$ and **bold**. Every formula sits in its own dir="ltr" box.
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function tex(s,display=false){
  try{return window.katex.renderToString(s,{displayMode:display,throwOnError:true,strict:'ignore',output:'htmlAndMathml'})}
  catch{return `<code>${esc(s)}</code>`}
}
export function rich(s){
  return String(s??'').split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map((p,i)=>{
    if(i%2) return p.startsWith('$$')?`<span class="md" dir="ltr" tabindex="0" data-t="${esc(p.slice(2,-2))}">${tex(p.slice(2,-2),true)}</span>`:`<span class="m" dir="ltr">${tex(p.slice(1,-1))}</span>`;
    return (i?esc(p).replace(/^[.,:;!?)\]]/,'\u2060$&'):esc(p)).replace(/(\S) +(?=\*\*(?:[א-ו]|\d)\.)/g,'$1\n').replace(/^ (?=\*\*(?:[א-ו]|\d)\.)/,i?'\n':'').replace(/\n/g,'<br>');
  }).join('').replace(/\*\*([\s\S]+?)\*\*/g,'<b>$1</b>');
}
const toks=s=>s.match(/\\[a-zA-Z]+|\\[\s\S]|[\s\S]/g)||[];
const OPEN=['{','\\left','\\begin'],CLOSE=['}','\\right','\\end'],REL=['=','\\le','\\ge','\\sim','\\xrightarrow'];
/** Rewrites a formula that is too wide as short lines: a new line before each further "=", and at level 2 also between terms of a long sum. */
export function lines(t,level=1){
  const m=t.match(/^\s*\\begin\{aligned\}([\s\S]*)\\end\{aligned\}([\s\S]*)$/),body=m&&!m[1].includes('\\begin{aligned}')?m[1]+m[2]:t;
  const size=s=>s.replace(/\\[a-zA-Z]+|[{}_^\s]/g,'x').length,out=[];let cur='',d=0,par=0,rel=0,cont=false,last='';
  const push=(next)=>{if(cur.trim())out.push([cont,cur]);cur='';cont=next;last=''};
  for(const k of toks(body)){
    if(OPEN.includes(k))d++;else if(CLOSE.includes(k))d--;
    else if(!d){
      if(k==='('||k==='[')par++;else if(k===')'||k===']')par=Math.max(0,par-1);
      if(k==='\\\\'){push(false);rel=0;par=0;continue}
      if(k==='&'){if(!cur.trim())cont=true;continue}
      if(k==='\\qquad'||k==='\\Longrightarrow'){push(false);rel=0;if(k==='\\qquad')continue}
      else if(REL.includes(k)){if(cur.replace(/\\quad|\s/g,'')&&(rel||cont||level>1&&size(cur)>12))push(true);rel++}
      else if(level>1&&!par&&(k==='+'||k==='-')&&last&&!REL.includes(last)&&size(cur)>14)push(true);
    }
    cur+=k;if(k.trim()&&k!=='\\quad')last=k;
  }
  push(false);
  return `\\begin{aligned}${out.map(([c,s])=>'&'+(c?'\\quad ':'')+s.replace(/^(\s|\\quad(?![a-zA-Z]))+|(\s|\\quad(?![a-zA-Z]))+$/g,'')).join('\\\\[4pt]')}\\end{aligned}`;
}
/** Marks formulas wider than their container so they scroll instead of stretching the page. */
export function fitMath(root){
  for(const m of root.querySelectorAll('.m')){m.classList.remove('long');const box=m.closest('.box,.opt>span:last-child,td,p,div');if(!box?.clientWidth)continue;
    // Short formulas stay on one line; a long one may break between terms, and scrolls only if one term is too wide.
    m.classList.add('nb');if(m.getBoundingClientRect().width>box.clientWidth*.6) m.classList.remove('nb');if(m.getBoundingClientRect().width>box.clientWidth) m.classList.add('long')}
  for(const m of root.querySelectorAll('.md')){
    const w=m.dataset.t?m.clientWidth:0,wide=()=>m.scrollWidth>m.clientWidth+2;
    if(m.dataset.w&&+m.dataset.w!==w){m.innerHTML=tex(m.dataset.t,true);m.style.fontSize='';delete m.dataset.w}
    if(w&&!m.dataset.w&&wide())for(const l of [1,2]){const h=tex(lines(m.dataset.t,l),true);if(h.startsWith('<code'))break;m.innerHTML=h;m.dataset.w=w;if(!wide())break}
    // what is still slightly too wide shrinks a little; only the widest formulas are left to scroll
    if(w&&m.dataset.w&&!m.style.fontSize&&wide())m.style.fontSize=`${Math.max(76,Math.floor(97*w/m.scrollWidth))}%`;
    const f=()=>{m.classList.toggle('long',m.scrollWidth>m.clientWidth+2);m.classList.toggle('end',m.scrollLeft+m.clientWidth>=m.scrollWidth-4)};
    f();m.onscroll=f;
  }
}
