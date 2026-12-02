import{mkdirSync as M,readdirSync as L,readFileSync as G,writeFileSync as W}from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:D='/output'}=process.env;
const E=c=>({e:c});
const e=v=>v&&v.e;
const K=x=>isFinite(x)?x:E('#NUM!');
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>typeof v=='number'?v:v==null?0:e(v)?v:typeof v=='boolean'?v?1:0:(m=>m?+m[1]/(m[2]?100:1):E('#VALUE!'))(NT.exec(v));
const T=v=>typeof v=='string'?v:v==null?'':e(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':+v.toPrecision(15)+'';
const B=v=>typeof v=='boolean'?v:e(v)?v:v==null?false:typeof v=='number'?v!=0:({TRUE:true,FALSE:false}[v.toUpperCase()]??E('#VALUE!'));
const R=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const C=(a,b)=>{a??=b==null?null:[0,'',false][R(b)];b??=a==null?null:[0,'',false][R(a)];if(a==null)return 0;const x=R(a),y=R(b);if(x!=y)return x-y;if(x==1){a=a.toLowerCase();b=b.toLowerCase();}return(a>b)-(a<b);};
const H=v=>e(v)?v:Math.trunc(v);
const TK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d?\d?(?::\$?[A-Z]\$?[1-9]\d?\d?)?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
function parse(src){
let i=0;const ts=[...src.matchAll(TK)];
const op=v=>ts[i]&&ts[i][5]==v;
const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5])){const p=ts[i++][5];a=['B',p,a,n()];}return a;};
const prim=()=>{
const t=ts[i++];
if(!t)throw 0;
if(t[1])return['L',+t[1]];
if(t[2])return['L',t[2].slice(1,-1).replace(/""/g,'"')];
if(t[3]){const v=t[3].replace(/\$/g,''),p=v.split(':').map(s=>[s.charCodeAt(0)-64,+s.slice(1)]);return[p[1]?'G':'R',...p[0],...(p[1]||p[0])];}
if(t[4]){const w=t[4];if(op('(')){i++;const a=[];if(!op(')')){a.push(cm());while(op(',')){i++;a.push(cm());}}if(!op(')'))throw 0;i++;return['F',w,a];}if(w=='TRUE'||w=='FALSE')return['L',w=='TRUE'];return['N',w];}
const x=cm();if(!op(')'))throw 0;i++;return x;
};
const un=()=>{let a=op('-')||op('+')?['U',ts[i++][5],un()]:prim();while(op('%')){i++;a=['P',a];}return a;};
let cm=un;for(const o of[['^'],['*','/'],['+','-'],['&'],['=','<>','<','>','<=','>=']])cm=bin(cm,o);
return cm();
}
function workbook(text){
const cells=new Map();
for(const line of text.split('\n').filter(Boolean)){const[ref,s]=line.split('\t');const x={c:ref.charCodeAt(0)-64,r:+ref.slice(1),t:ref};if(s[0]=='=')x.a=parse(s.slice(1));else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+\.?\d*$/.test(s)?+s:s;cells.set(x.r*32+x.c,x);}
const forms=[...cells.values()].filter(x=>x.a);
const nx=x=>{const o=new Set();const w=n=>{if(!Array.isArray(n))return;if(n[0]=='R'){const g=cells.get(n[2]*32+n[1]);g?.a&&o.add(g);}else if(n[0]=='G'){const q=Q(n);for(const g of forms)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])o.add(g);}else for(const c of n)w(c);};w(x.a);return o;};
const V=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(circ.has(x))return E('#CIRC!');x.v??=ev(x.a)??0;return x.v;};
const Q=n=>n[0]=='G'||n[0]=='R'?n.slice(1):null;
const A=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(V(c,r));return o;};
const S=a=>{const o=[];for(const n of a){const q=Q(n);if(q)for(const v of A(q)){if(e(v))return v;typeof v=='number'&&o.push(v);}else{const v=N(ev(n));if(e(v))return v;o.push(v);}}return o;};
const U=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||e(x)||R(x)!=R(v))continue;const o=C(x,v);if(!t){if(!o)return k;}else if(t>0?o<=0:o>=0)f=k;else break;}return f;};
const cc=(a,l,h)=>a.length<l||a.length>h;
const ag=f=>a=>{const x=S(a);return e(x)?x:f(x);};
const j=(a,l)=>{if(cc(a,1,2))return E('#VALUE!');const t=T(ev(a[0]));if(e(t))return t;const n=a.length>1?H(N(ev(a[1]))):1;if(e(n))return n;if(n<0)return E('#VALUE!');return l?t.slice(0,n):t.slice(-n||9e9);};
const y=(a,k)=>{if(cc(a,1,1))return E('#VALUE!');let n=N(ev(a[0]));if(e(n))return n;if((n=Math.floor(n))<61||n>2958465)return E('#NUM!');const s=new Date((n-25569)*864e5).toISOString();return[+s.slice(0,4),+s.slice(5,7),+s.slice(8,10)][k];};
const F={
SUM:ag(x=>K(x.reduce((s,y)=>s+y,0))),
AVERAGE:ag(x=>x.length?K(x.reduce((s,y)=>s+y,0)/x.length):E('#DIV/0!')),
MIN:ag(x=>x.length?Math.min(...x):0),
MAX:ag(x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=Q(x);if(q){for(const v of A(q))if(typeof v=='number')n++;}else{const v=ev(x);n+=typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&!e(N(v))?1:0;}}return n;},
IF:a=>{if(cc(a,2,3))return E('#VALUE!');const c=B(ev(a[0]));if(e(c))return c;return c?ev(a[1]):a.length>2?ev(a[2]):false;},
VLOOKUP:a=>{if(cc(a,3,4))return E('#VALUE!');const v=ev(a[0]),q=Q(a[1]),c=H(N(ev(a[2]))),ap=a.length>3?B(ev(a[3])):true;if(e(v))return v;if(v==null)return E('#N/A');if(!q)return E('#VALUE!');if(e(c))return c;if(e(ap))return ap;if(c<1)return E('#VALUE!');if(c>q[2]-q[0]+1)return E('#REF!');const k=U(v,A([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?E('#N/A'):V(q[0]+c-1,q[1]+k);},
INDEX:a=>{if(cc(a,2,3))return E('#VALUE!');const q=Q(a[0]),r0=H(N(ev(a[1]))),c0=a.length>2?H(N(ev(a[2]))):null;if(!q)return E('#VALUE!');if(e(r0))return r0;if(e(c0))return c0;let r=r0,c=c0??1;if(c0==null&&q[1]==q[3]&&q[2]>q[0]){c=r;r=1;}if(r<1||c<1)return E('#VALUE!');if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return E('#REF!');return V(q[0]+c-1,q[1]+r-1);},
MATCH:a=>{if(cc(a,2,3))return E('#VALUE!');const v=ev(a[0]),q=Q(a[1]),t0=a.length>2?H(N(ev(a[2]))):1;if(e(v))return v;if(v==null)return E('#N/A');if(!q)return E('#VALUE!');if(e(t0))return t0;const t=Math.sign(t0);if(q[1]!=q[3]&&q[0]!=q[2])return E('#N/A');const k=U(v,A(q),t);return k<0?E('#N/A'):k+1;},
CONCAT:a=>{let s='';for(const n of a){const q=Q(n);for(const v of q?A(q):[ev(n)]){const t=T(v);if(e(t))return t;s+=t;}}return s;},
LEFT:a=>j(a,1),
RIGHT:a=>j(a,0),
LEN:a=>{if(cc(a,1,1))return E('#VALUE!');const t=T(ev(a[0]));return e(t)?t:t.length;},
DATE:a=>{if(cc(a,3,3))return E('#VALUE!');const p=a.map(n=>H(N(ev(n))));for(const x of p)if(e(x))return x;if(p[0]<1900||p[0]>9999)return E('#NUM!');const s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;return s<61||s>2958465?E('#NUM!'):s;},
YEAR:a=>y(a,0),
MONTH:a=>y(a,1),
DAY:a=>y(a,2),
};
function ev(n){
const k=n[0];
if(k=='L')return n[1];if(k=='R')return V(n[1],n[2]);if(k=='G')return E('#VALUE!');if(k=='N')return E('#NAME?');
if(k=='U'){const v=ev(n[2]);if(n[1]=='+')return v;const x=N(v);return e(x)?x:-x;}
if(k=='P'){const x=N(ev(n[1]));return e(x)?x:x/100;}
if(k=='F')return(F[n[1]]||(_=>E('#NAME?')))(n[2]);
let o=n[1],x=ev(n[2]),y=ev(n[3]);
if(o=='&'){const s=T(x);if(e(s))return s;const t=T(y);return e(t)?t:s+t;}
if('=<>'.includes(o[0])){if(e(x))return x;if(e(y))return y;const d=C(x,y);return o=='='?d==0:o=='<>'?d!=0:o=='<'?d<0:o=='>'?d>0:o=='<='?d<=0:d>=0;}
x=N(x);if(e(x))return x;y=N(y);if(e(y))return y;
if(o=='^'){if(x==0&&y==0)return E('#NUM!');if(x==0&&y<0)return E('#DIV/0!');const p=x**y;return p!=p?E('#NUM!'):K(p);}
return{'+':K(x+y),'-':K(x-y),'*':K(x*y),'/':y==0?E('#DIV/0!'):K(x/y)}[o];
}
const rc=(x,s,f)=>{for(const d of nx(x)){if(d==f)return 1;if(!s.has(d)&&s.add(d)&&rc(d,s,f))return 1;}return 0;};
const circ=new Set();
for(const f of forms)if(rc(f,new Set([f]),f))circ.add(f);
const fm=v=>e(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v==null?'0':v+'';
return forms.map(x=>x.t+'\t'+fm(V(x.c,x.r))+'\n').join('');
}
for(const id of L(I)){M(D+'/'+id,{recursive:true});W(D+'/'+id+'/values.txt',workbook(G(I+'/'+id+'/workbook.txt','utf8')));}
