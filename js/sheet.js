// Conventions locked in COURSE_AUDIT.md, part 1.
export const SHEET=[
 ['טור פורייה ממשי',[
  ['הטור','$$f\\sim\\frac{a_0}2+\\sum_{n=1}^\\infty(a_n\\cos nx+b_n\\sin nx)$$'],
  ['מקדמים','$$a_n=\\frac1\\pi\\int_{-\\pi}^{\\pi}f\\cos nx\\,dx,\\quad b_n=\\frac1\\pi\\int_{-\\pi}^{\\pi}f\\sin nx\\,dx$$'],
  ['פרסבל','$$\\frac1\\pi\\int_{-\\pi}^{\\pi}|f|^2=\\frac{|a_0|^2}2+\\sum_{n=1}^\\infty(|a_n|^2+|b_n|^2)$$'],
  ['פרסבל לשתי פונקציות','$$\\frac1\\pi\\int_{-\\pi}^{\\pi}f\\overline g=\\frac{a_0(f)\\overline{a_0(g)}}2+\\sum_{n=1}^\\infty\\left(a_n(f)\\overline{a_n(g)}+b_n(f)\\overline{b_n(g)}\\right)$$']],
  'בבחינות 2022-23 ב, 2023-24 ו־2024-25 הטור נכתב עם $\\frac{a_0}{\\sqrt2}$, ואז $a_0=\\frac1\\pi\\int\\frac f{\\sqrt2}$ ובפרסבל מופיע $|a_0|^2$. מ־2025-26 הכתיב הוא $\\frac{a_0}2$. קראו את השאלה לפני שמציבים.'],
 ['טור פורייה מרוכב',[
  ['הטור','$$f\\sim\\sum_{n=-\\infty}^{\\infty}c_ne^{inx},\\quad c_n=\\frac1{2\\pi}\\int_{-\\pi}^{\\pi}fe^{-inx}dx$$'],
  ['מעבר','$$a_0=2c_0,\\quad a_n=c_n+c_{-n},\\quad b_n=i(c_n-c_{-n})$$'],
  ['פרסבל','$$\\frac1{2\\pi}\\int_{-\\pi}^{\\pi}|f|^2=\\sum_{n=-\\infty}^{\\infty}|c_n|^2$$'],
  ['קונבולוציה מעגלית','$$(f*g)(x)=\\int_{-\\pi}^{\\pi}f(x-t)g(t)dt,\\quad c_n(f*g)=2\\pi c_n(f)c_n(g)$$'],
  ['פרסבל לשתי פונקציות','$$\\frac1{2\\pi}\\int_{-\\pi}^{\\pi}f\\overline g=\\sum_{n=-\\infty}^{\\infty}c_n(f)\\overline{c_n(g)}$$']],
  'הסימן ב־$b_n$ הוא $+i$. בדיקה מהירה: עבור $\\sin x$ מתקבל $c_1=\\frac1{2i}$ ו־$b_1=1$.'],
 ['דוגמאות מוכרות',[
  ['$x$','$$\\sum_{n=1}^\\infty\\frac{2(-1)^{n+1}}n\\sin nx$$'],
  ['$|x|$','$$\\frac\\pi2-\\sum_{n=1}^\\infty\\frac4{\\pi(2n-1)^2}\\cos(2n-1)x$$'],
  ['$\\chi_{[0,\\pi]}$','$$\\frac12+\\sum_{n=1}^\\infty\\frac2{\\pi(2n-1)}\\sin(2n-1)x$$'],
  ['$x$, טור מרוכב','$$\\sum_{n\\ne0}\\frac{i(-1)^n}ne^{inx}$$'],
  ['$|x|$, טור מרוכב','$$\\frac\\pi2-\\sum_{n=-\\infty}^\\infty\\frac2{\\pi(2n-1)^2}e^{i(2n-1)x}$$'],
  ['$\\chi_{[0,\\pi]}$, טור מרוכב','$$\\frac12+\\sum_{n=-\\infty}^\\infty\\frac1{i\\pi(2n-1)}e^{i(2n-1)x}$$']],null],
 ['סינוסים, קוסינוסים וקטע כללי',[
  ['ב־$[0,\\pi]$','$$a_n=\\frac2\\pi\\int_0^\\pi f\\cos nx\\,dx,\\quad b_n=\\frac2\\pi\\int_0^\\pi f\\sin nx\\,dx$$'],
  ['ב־$[a,b]$','$$c_n=\\frac1{b-a}\\int_a^bf(x)e^{-\\frac{2\\pi inx}{b-a}}dx$$'],
  ['ממשי ב־$[a,b]$','$$a_n=\\frac2{b-a}\\int_a^bf\\cos\\frac{2\\pi nx}{b-a}dx,\\quad b_n=\\frac2{b-a}\\int_a^bf\\sin\\frac{2\\pi nx}{b-a}dx$$'],
  ['הטור ב־$[a,b]$','$$f\\sim\\frac{a_0}2+\\sum_{n=1}^\\infty\\left(a_n\\cos\\frac{2\\pi nx}{b-a}+b_n\\sin\\frac{2\\pi nx}{b-a}\\right)$$'],
  ['הטור המרוכב ב־$[a,b]$','$$f\\sim\\sum_{n=-\\infty}^{\\infty}c_ne^{\\frac{2\\pi inx}{b-a}}$$']],
  'טור הסינוסים מתאפס ב־$0$ וב־$\\pi$. אם $f(0)\\ne0$ הוא לא מתכנס אליה שם, ולכן לא במידה שווה.'],
 ['התמרת פורייה',[
  ['ההתמרה','$$\\hat f(\\omega)=\\frac1{2\\pi}\\int_{-\\infty}^{\\infty}f(x)e^{-i\\omega x}dx$$'],
  ['היפוך','$$\\frac{f(x^-)+f(x^+)}2=\\lim_{M\\to\\infty}\\int_{-M}^{M}\\hat f(\\omega)e^{i\\omega x}d\\omega$$'],
  ['פלנשרל','$$\\int_{-\\infty}^{\\infty}f\\overline g\\,dx=2\\pi\\int_{-\\infty}^{\\infty}\\hat f\\,\\overline{\\hat g}\\,d\\omega$$'],
  ['קונבולוציה','$$\\mathcal F[f*g]=2\\pi\\hat f\\hat g$$'],
  ['דואליות','$$\\hat{\\hat f}(x)=\\frac1{2\\pi}f(-x)$$'],
  ['הגדרת $f*g$','$$(f*g)(x)=\\int_{-\\infty}^{\\infty}f(x-t)g(t)\\,dt$$']],
  'הקבוע $\\frac1{2\\pi}$ יושב בהתמרה הישרה, ובהיפוך אין קבוע. לכן $2\\pi$ מופיע גם בקונבולוציה וגם בפלנשרל.'],
 ['טבלת התמרות',[
  ['$e^{-a|x|}$','$$\\frac a{\\pi(\\omega^2+a^2)}$$'],['$\\chi_{[-a,a]}$','$$\\frac{\\sin a\\omega}{\\pi\\omega}$$'],['$\\frac a{x^2+a^2}$','$$\\frac12e^{-a|\\omega|}$$'],['$e^{-a^2x^2}$','$$\\frac1{2a\\sqrt\\pi}e^{-\\frac{\\omega^2}{4a^2}}$$']],null],
 ['כללי התמרה',[
  ['$f(ax+b)$','$$\\frac1{|a|}e^{\\frac{i\\omega b}a}\\hat f\\left(\\frac\\omega a\\right)$$'],['$e^{icx}f$','$$\\hat f(\\omega-c)$$'],['$\\cos(cx)f$','$$\\tfrac12\\left(\\hat f(\\omega-c)+\\hat f(\\omega+c)\\right)$$'],['$\\sin(cx)f$','$$\\tfrac1{2i}\\left(\\hat f(\\omega-c)-\\hat f(\\omega+c)\\right)$$'],['$f^{(n)}$','$$(i\\omega)^n\\hat f(\\omega)$$'],['$x^nf$','$$i^n\\frac{d^n}{d\\omega^n}\\hat f(\\omega)$$']],null],
 ['משפטי התכנסות',[
  ['דיריכלה','אם $f,f\'\\in E$, הטור מתכנס לממוצע הגבולות החד־צדדיים. ב־$\\pm\\pi$ הממוצע הוא $\\frac{f(\\pi^-)+f(-\\pi^+)}2$.'],
  ['מידה שווה','$f$ רציפה, $f(-\\pi)=f(\\pi)$ ו־$f\'\\in E$. אותם תנאים מתירים גזירה איבר־איבר.'],
  ['חלקות','אם $n^{k+\\alpha}a_n$ ו־$n^{k+\\alpha}b_n$ חסומות עם $\\alpha>1$, אז $f\\in C^k$.'],
  ['רימן־לבג','ל־$f\\in L^1$: $\\hat f(\\omega)\\to0$ כש־$|\\omega|\\to\\infty$, ו־$\\hat f$ רציפה.']],null],
 ['זהויות וטור הנדסי',[
  ['$\\sin\\alpha\\sin\\beta$','$$\\tfrac12\\left(\\cos(\\alpha-\\beta)-\\cos(\\alpha+\\beta)\\right)$$'],
  ['$\\cos\\alpha\\cos\\beta$','$$\\tfrac12\\left(\\cos(\\alpha-\\beta)+\\cos(\\alpha+\\beta)\\right)$$'],
  ['$\\sin\\alpha\\cos\\beta$','$$\\tfrac12\\left(\\sin(\\alpha-\\beta)+\\sin(\\alpha+\\beta)\\right)$$'],
  ['$\\sin^2\\alpha$','$$\\tfrac12(1-\\cos2\\alpha)$$'],['$\\cos^2\\alpha$','$$\\tfrac12(1+\\cos2\\alpha)$$'],
  ['$\\sin(\\alpha\\pm\\beta)$','$$\\sin\\alpha\\cos\\beta\\pm\\cos\\alpha\\sin\\beta$$'],
  ['$\\cos(\\alpha\\pm\\beta)$','$$\\cos\\alpha\\cos\\beta\\mp\\sin\\alpha\\sin\\beta$$'],
  ['כפל זווית','$$\\sin2\\alpha=2\\sin\\alpha\\cos\\alpha,\\quad \\cos2\\alpha=\\cos^2\\alpha-\\sin^2\\alpha$$'],
  ['$\\sin\\alpha\\pm\\sin\\beta$','$$2\\sin\\frac{\\alpha\\pm\\beta}2\\cos\\frac{\\alpha\\mp\\beta}2$$'],
  ['$\\cos\\alpha+\\cos\\beta$','$$2\\cos\\frac{\\alpha+\\beta}2\\cos\\frac{\\alpha-\\beta}2$$'],
  ['$\\cos\\alpha-\\cos\\beta$','$$-2\\sin\\frac{\\alpha+\\beta}2\\sin\\frac{\\alpha-\\beta}2$$'],
  ['אוילר','$$e^{ix}=\\cos x+i\\sin x,\\quad \\cos x=\\frac{e^{ix}+e^{-ix}}2,\\quad \\sin x=\\frac{e^{ix}-e^{-ix}}{2i}$$'],
  ['טור הנדסי','$$\\sum_{n=0}^\\infty q^n=\\frac1{1-q},\\quad |q|<1$$']],null]
];
