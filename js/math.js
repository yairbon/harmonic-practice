// Text with $inline$, $$display$$ and **bold**. Every formula sits in its own dir="ltr" box.
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function tex(s,display=false){
  try{return window.katex.renderToString(s,{displayMode:display,throwOnError:true,strict:'ignore',output:'htmlAndMathml'})}
  catch{return `<code>${esc(s)}</code>`}
}
export function rich(s){
  return String(s??'').split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map((p,i)=>{
    if(i%2) return p.startsWith('$$')?`<span class="md" dir="ltr" tabindex="0">${tex(p.slice(2,-2),true)}</span>`:`<span class="m" dir="ltr">${tex(p.slice(1,-1))}</span>`;
    return (i?esc(p).replace(/^[.,:;!?)\]]/,'\u2060$&'):esc(p)).replace(/(\S) +(?=\*\*(?:[א-ו]|\d)\.)/g,'$1\n').replace(/^ (?=\*\*(?:[א-ו]|\d)\.)/,i?'\n':'').replace(/\n/g,'<br>');
  }).join('').replace(/\*\*([\s\S]+?)\*\*/g,'<b>$1</b>');
}
/** Marks formulas wider than their container so they scroll instead of stretching the page. */
export function fitMath(root){
  for(const m of root.querySelectorAll('.m')){m.classList.remove('long');const box=m.closest('.box,.opt>span:last-child,td,p,div');if(!box?.clientWidth)continue;
    // Short formulas stay on one line; a long one may break between terms, and scrolls only if one term is too wide.
    m.classList.add('nb');if(m.getBoundingClientRect().width>box.clientWidth*.6) m.classList.remove('nb');if(m.getBoundingClientRect().width>box.clientWidth) m.classList.add('long')}
  for(const m of root.querySelectorAll('.md')){
    const f=()=>{m.classList.toggle('long',m.scrollWidth>m.clientWidth+2);m.classList.toggle('end',m.scrollLeft+m.clientWidth>=m.scrollWidth-4)};
    f();m.onscroll=f;
  }
}
