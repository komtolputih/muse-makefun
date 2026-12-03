import*as f from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
const VE={e:'#VALUE!'},NE={e:'#NUM!'},DE={e:'#DIV/0!'},NA={e:'#N/A'},RE={e:'#REF!'},CE={e:'#CIRC!'},ME={e:'#NAME?'},ie=v=>v&&v.e,fin=x=>isFinite(x)?x:NE;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d*(?::\$?[A-Z]\$?[1-9]\d*)?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(s){let t=[],m,i=0;while(m=TOK.exec(s))t.push(m);
const o=v=>t[i]?.[5]===v;
const b=(n,p)=>()=>{let a=n();while(p.includes(t[i]?.[5]))a=['b',t[i++][5],a,n()];return a};
const P=()=>{let x=t[i++];
if(x[1]||x[2])return['l',x[1]?+x[1]:x[2].slice(1,-1).replaceAll('""','"')];
if(x[3]){let[p,q=p]=x[3].replaceAll('$','').split(':').map(at),a=p[0],b=p[1],c=q[0],d=q[1];return['g',[a<c?a:c,b<d?b:d,a>c?a:c,b>d?b:d],p===q]}
if(x[4]){let w=x[4].toUpperCase(),a=[];
if(!o('('))return w==='TRUE'?['l',!0]:w==='FALSE'?['l',!1]:['m',w];
for(i++;!o(')');o(',')&&i++)a.push(C());i++;return['f',w,a]}
let e=C();i++;return e};
const U=()=>o('-')||o('+')?['n',t[i++][5],U()]:P();
const c=()=>{let a=U();for(;o('%');i++)a=['p',a];return a};
const C=b(b(b(b(b(c,'^'),'*/'),'+-'),'&'),'<><=>=');
return C()}
const days=(y,m,d)=>Date.UTC(y,m-1,d)/864e5;
const civil=z=>{let d=new Date(z*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()]};
function w(T){let C=new Map(),R=[],L=[],K=new Set();
for(let l of T.split('\n'))if(l){let[rf,s]=l.split('\t'),[c,r]=at(rf),x={};
if(s[0]==='=')x.a=parse(s.slice(1)),R.push([rf,c,r]),L.push(x);
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?!0:s==='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
C.set(r*32+c,x)}
const nm=(n,o)=>{
if(n[0]==='g'){let q=n[1],g=(c,r)=>{let x=C.get(r*32+c);if(x&&x.a)o.add(x)};
if(n[2])g(q[0],q[1]);else for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)g(c,r)}
else if(n[0]==='b'){nm(n[2],o);nm(n[3],o)}
else if(n[0]==='n'||n[0]==='p')nm(n[1+(n[0]==='n')],o);
else if(n[0]==='f')for(let a of n[2])nm(a,o)};
for(let f of L){let s=new Set();nm(f.a,s);f.d=s}
const cy=(t,c=t,s=new Set([t]))=>{for(let x of c.d){if(x===t)return 1;if(!s.has(x)&&s.add(x)&&cy(t,x,s))return 1}return 0};
for(let f of L)if(cy(f))K.add(f);
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>v===+v?v:v===null?0:ie(v)?v:v===!0?1:v===!1?0:(m=>m?m[2]?+m[1]/100:+m[1]:VE)(NR.exec(v));
const S=v=>v===+v?''+ +v.toPrecision(15):typeof v=='string'?v:v===null?'':ie(v)?v:v?'TRUE':'FALSE';
const Bo=v=>v===!0||v===!1?v:ie(v)?v:v===null?!1:v===+v?v!==0:(u=>u==='TRUE'?!0:u==='FALSE'?!1:VE)(v.toUpperCase());
const Z=a=>{let v=N(ev(a));return ie(v)?v:Math.trunc(v)};
const rk=v=>v===+v?0:typeof v=='string'?1:2;
const bl=v=>v===+v?0:typeof v=='string'?'':!1;
const ord=(a,b)=>{if(a===null)a=bl(b);if(b===null)b=bl(a);let x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const rc=n=>n[0]==='g'?n[1]:null;
const get=(c,r)=>{let x=C.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(K.has(x))return CE;if(x.v===undefined&&(x.v=ev(x.a))===null)x.v=0;return x.v};
const co=q=>{let o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const nums=a=>{let o=[];for(let n of a){let q=rc(n);if(q){for(let v of co(q)){if(ie(v))return v;v===+v&&o.push(v)}}else{let v=N(ev(n));if(ie(v))return v;o.push(v)}}return o};
const look=(v,l,t)=>{let f=-1,w=rk(v);for(let k=0;k<l.length;k++){let x=l[k];if(x===null||ie(x)||rk(x)!==w)continue;let o=ord(x,v);if(t===0){if(o===0)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const cn=(a,x,y)=>a.length<x||a.length>y;
const sd=(a,l)=>{if(cn(a,1,2))return VE;let t=S(ev(a[0]));if(ie(t))return t;let n=a.length===2?Z(a[1]):1;if(ie(n))return n;if(n<0)return VE;return l?t.slice(0,n):t.slice(-n||1e9)};
const pt=(a,k)=>{if(cn(a,1,1))return VE;let n=Z(a[0]);if(ie(n))return n;return n<61||n>2958465?NE:civil(n-25569)[k]};
const G=(a,f)=>{let x=nums(a);return ie(x)?x:f(x)};
const ex=(a,h)=>G(a,x=>x.reduce((m,y)=>h?y>m?y:m:y<m?y:m,x.length?x[0]:0));
const F={
SUM:a=>G(a,x=>fin(x.reduce((s,y)=>s+y,0))),
AVERAGE:a=>G(a,x=>x.length?fin(x.reduce((s,y)=>s+y,0)/x.length):DE),
MIN:a=>ex(a,0),MAX:a=>ex(a,1),
COUNT:a=>{let n=0;for(let x of a){let q=rc(x);if(q){for(let v of co(q))v===+v&&n++}else{let v=ev(x);if(v===+v||v===!0||v===!1||typeof v=='string'&&!ie(N(v)))n++}}return n},
IF:a=>{if(cn(a,2,3))return VE;let c=Bo(ev(a[0]));if(ie(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):!1},
VLOOKUP:a=>{if(cn(a,3,4))return VE;let v=ev(a[0]);if(ie(v))return v;if(v===null)return NA;let q=rc(a[1]);if(!q)return VE;let c=Z(a[2]);if(ie(c))return c;let p=a.length===4?Bo(ev(a[3])):!0;if(ie(p))return p;if(c<1)return VE;if(c>q[2]-q[0]+1)return RE;let k=look(v,co([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?NA:get(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(cn(a,2,3))return VE;let q=rc(a[0]);if(!q)return VE;let r=Z(a[1]);if(ie(r))return r;let c=1;if(a.length===3){c=Z(a[2]);if(ie(c))return c}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return VE;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return RE;return get(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{if(cn(a,2,3))return VE;let v=ev(a[0]);if(ie(v))return v;if(v===null)return NA;let q=rc(a[1]);if(!q)return VE;let t=a.length===3?Z(a[2]):1;if(ie(t))return t;t=Math.sign(t);if(q[1]!==q[3]&&q[0]!==q[2])return NA;let k=look(v,co(q),t);return k<0?NA:k+1},
CONCAT:a=>{let s='';for(let x of a){let q=rc(x);for(let v of q?co(q):[ev(x)]){let t=S(v);if(ie(t))return t;s+=t}}return s},
LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
LEN:a=>{if(cn(a,1,1))return VE;let t=S(ev(a[0]));return ie(t)?t:t.length},
DATE:a=>{if(cn(a,3,3))return VE;let p=a.map(Z);for(let v of p)if(ie(v))return v;let[y,m,d]=p;if(y<1900||y>9999)return NE;let o=y*12+m-1,u=Math.floor(o/12),s=days(u,o-u*12+1,1)+d+25568;return s>=61&&s<=2958465?s:NE},
YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)};
function bin(o,a,b){
if(o==='&'){let s=S(a);if(ie(s))return s;let t=S(b);return ie(t)?t:s+t}
if(o==='^'||o<'0'){let x=N(a);if(ie(x))return x;let y=N(b);if(ie(y))return y;
if(o==='^'){if(x===0)return y===0?NE:y<0?DE:0;return fin(x**y)}
return o==='+'?fin(x+y):o==='-'?fin(x-y):o==='*'?fin(x*y):y===0?DE:fin(x/y)}
if(ie(a))return a;if(ie(b))return b;let r=ord(a,b);return o[1]?o[0]==='<'?(o[1]==='>'?r!==0:r<=0):r>=0:o==='='?r===0:o==='<'?r<0:r>0}
function ev(n){let k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?get(n[1][0],n[1][1]):VE;
if(k==='m')return ME;
if(k==='n'){let v=ev(n[2]);if(n[1]==='+')return v;let x=N(v);return ie(x)?x:-x}
if(k==='p'){let x=N(ev(n[1]));return ie(x)?x:x/100}
if(k==='f'){let f=F[n[1]];return f?f(n[2]):ME}
return bin(n[1],ev(n[2]),ev(n[3]))}
const fm=v=>ie(v)?v.e:v===+v?''+(v||0):typeof v=='string'?JSON.stringify(v):v?'TRUE':'FALSE';
return R.map(([f,c,r])=>f+'\t'+fm(get(c,r))+'\n').join('')}
for(let id of f.readdirSync(I)){let d=O+'/'+id;f.mkdirSync(d,{recursive:true});f.writeFileSync(d+'/values.txt',w(f.readFileSync(I+'/'+id+'/workbook.txt')+''))}
