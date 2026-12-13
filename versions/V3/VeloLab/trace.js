(function(G){
const D=[1,5,10,15,30,60,120,180,300,480,600,720,900,1200,1800,2400,3600,5400],DL=['1 s','5 s','10 s','15 s','30 s','1 min','2 min','3 min','5 min','8 min','10 min','12 min','15 min','20 min','30 min','40 min','1 h','1 h 30'];
async function inflate(u8,fmt){return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream(fmt))).arrayBuffer())}
const key=n=>n.split('/').slice(-2).join('/').toLowerCase();
async function openZip(file){
  const sz=file.size,tn=Math.min(sz,70000),tail=new DataView(await file.slice(sz-tn,sz).arrayBuffer());
  let e=-1;for(let i=tn-22;i>=0;i--)if(tail.getUint32(i,true)==0x06054b50){e=i;break}
  if(e<0)throw new Error('Ce fichier n’est pas un zip valide.');
  let cnt=tail.getUint16(e+10,true),cs=tail.getUint32(e+12,true),co=tail.getUint32(e+16,true);
  if(co==0xFFFFFFFF||cnt==0xFFFF){const l=e-20;if(l<0||tail.getUint32(l,true)!=0x07064b50)throw new Error('Zip64 illisible.');
    const o=Number(tail.getBigUint64(l+8,true)),z=new DataView(await file.slice(o,o+56).arrayBuffer());cs=Number(z.getBigUint64(40,true));co=Number(z.getBigUint64(48,true))}
  const buf=await file.slice(co,co+cs).arrayBuffer(),cd=new DataView(buf),u8=new Uint8Array(buf),ents=new Map,td=new TextDecoder();
  for(let p=0;p+46<=cs&&cd.getUint32(p,true)==0x02014b50;){
    const flag=cd.getUint16(p+8,true),method=cd.getUint16(p+10,true);let csz=cd.getUint32(p+20,true),usz=cd.getUint32(p+24,true),nl=cd.getUint16(p+28,true),xl=cd.getUint16(p+30,true),cl=cd.getUint16(p+32,true),off=cd.getUint32(p+42,true);
    const name=td.decode(u8.subarray(p+46,p+46+nl));
    for(let x=p+46+nl,xe=x+xl;x+4<=xe;){const id=cd.getUint16(x,true),len=cd.getUint16(x+2,true);if(id==1){let q=x+4;
      if(usz==0xFFFFFFFF){usz=Number(cd.getBigUint64(q,true));q+=8}if(csz==0xFFFFFFFF){csz=Number(cd.getBigUint64(q,true));q+=8}if(off==0xFFFFFFFF){off=Number(cd.getBigUint64(q,true))}}x+=4+len}
    if(!name.endsWith('/'))ents.set(name,{method,csz,off});p+=46+nl+xl+cl}
  const idx=new Map([...ents.keys()].map(n=>[key(n),n]));
  return{names:()=>[...ents.keys()],has:n=>idx.has(key(n)),
    async read(n){const nm=ents.has(n)?n:idx.get(key(n)),en=ents.get(nm);if(!en)throw new Error('absent du zip');
      const lh=new DataView(await file.slice(en.off,en.off+30).arrayBuffer()),st=en.off+30+lh.getUint16(26,true)+lh.getUint16(28,true);
      const raw=new Uint8Array(await file.slice(st,st+en.csz).arrayBuffer());return en.method==0?raw:inflate(raw,'deflate-raw')}}}
function parseFIT(b){
  if(b.length<14||String.fromCharCode(b[8],b[9],b[10],b[11])!=='.FIT')throw new Error('fichier FIT invalide');
  const dv=new DataView(b.buffer,b.byteOffset,b.byteLength),hs=b[0],end=Math.min(b.length,hs+dv.getUint32(4,true)),defs={},R=[];let p=hs,ts=0;
  while(p<end){const h=b[p++];let lt,comp=false;
    if(h&0x80){lt=(h>>5)&3;comp=true;let t=(ts&~31)+(h&31);if(t<ts)t+=32;ts=t}
    else if(h&0x40){lt=h&15;const le=b[p+1]==0,g=dv.getUint16(p+2,le),n=b[p+4],f=[];p+=5;let size=0;
      for(let i=0;i<n;i++){f.push([b[p],b[p+1]]);size+=b[p+1];p+=3}
      if(h&0x20){const nd=b[p++];for(let i=0;i<nd;i++){size+=b[p+1];p+=3}}
      defs[lt]={le,g,f,size};continue}
    else lt=h&15;
    const d=defs[lt];if(!d)throw new Error('structure FIT inattendue');
    if(d.g==20){const r={};let q=p;for(const[num,sz]of d.f){
        if(sz==1){const v=b[q];if(v!=255)r[num]=v}else if(sz==2){const v=dv.getUint16(q,d.le);if(v!=65535)r[num]=v}
        else if(sz==4){const v=num<2?dv.getInt32(q,d.le):dv.getUint32(q,d.le);if(v!=2147483647&&v!=4294967295)r[num]=v}q+=sz}
      if(!comp&&r[253]!=null)ts=r[253];
      const al=r[78]!=null?r[78]/5-500:r[2]!=null?r[2]/5-500:null;
      R.push({t:ts+631065600,p:r[7]??null,hr:r[3]??null,cad:r[4]??null,s:(r[73]??r[6])!=null?(r[73]??r[6])/1000:null,dist:r[5]!=null?r[5]/100:null,lat:r[0]!=null?r[0]*180/2147483648:null,lon:r[1]!=null?r[1]*180/2147483648:null,alt:al})}
    p+=d.size}
  return R}
function parseXML(s){const R=[],re=/<(trkpt|Trackpoint)\b([\s\S]*?)<\/\1>/g;let m;
  while(m=re.exec(s)){const x=m[2],g=r=>{const k=x.match(r);return k?parseFloat(k[1]):null},tm=x.match(/<(?:time|Time)>([^<]+)</);
    let lat=g(/lat="([-\d.]+)"/),lon=g(/lon="([-\d.]+)"/);if(lat==null){lat=g(/<LatitudeDegrees>([-\d.]+)/);lon=g(/<LongitudeDegrees>([-\d.]+)/)}
    R.push({t:tm?Date.parse(tm[1])/1000:null,p:g(/<(?:\w+:)?(?:power|Watts)>([\d.]+)/),hr:g(/<(?:\w+:)?(?:hr|Value)>([\d.]+)/),cad:g(/<(?:\w+:)?(?:cad|Cadence)>([\d.]+)/),s:null,dist:g(/<DistanceMeters>([\d.]+)/),lat,lon,alt:g(/<(?:ele|AltitudeMeters)>([-\d.]+)/)})}
  return R}
function fill(a,miss,gap){let last=-1;for(let i=0;i<a.length;i++)if(a[i]!==miss){if(last>=0&&i-last>1&&i-last<=gap)for(let j=last+1;j<i;j++)a[j]=a[last];last=i}}
function prefix(P,n){const S=new Float64Array(n+1);for(let i=0;i<n;i++)S[i+1]=S[i]+(P[i]>0?P[i]:0);return S}
function bestWin(S,n,d){if(d>n)return null;let b=-1,bi=0;for(let i=0;i+d<=n;i++){const v=S[i+d]-S[i];if(v>b){b=v;bi=i}}return{w:Math.round(b/d),i:bi}}
function bestFrom(S,n,s,d){if(s<0||s+d>n)return null;let b=0;for(let i=s;i+d<=n;i++){const v=S[i+d]-S[i];if(v>b)b=v}return Math.round(b/d)}
function efforts(S,n,d,max=8){if(d>n)return[];const m=[];for(let i=0;i+d<=n;i++)m.push([(S[i+d]-S[i])/d,i]);m.sort((a,b)=>b[0]-a[0]);
  const out=[],bl=new Uint8Array(n+1),top=m[0][0];if(top<=0)return[];
  for(const[v,i]of m){if(out.length>=max||v<top*.85)break;if(bl[i])continue;out.push({i,d,avg:Math.round(v)});bl.fill(1,Math.max(0,i-d+1),Math.min(n,i+d))}
  return out.sort((a,b)=>a.i-b.i)}
function analyze(R){
  const pts=R.filter(r=>r.t!=null&&isFinite(r.t)).sort((a,b)=>a.t-b.t);if(pts.length<2)return{};
  const t0=Math.round(pts[0].t),n=Math.round(pts[pts.length-1].t-t0)+1;if(n<2||n>100000)return{};
  const P=new Int16Array(n).fill(-1),H=new Uint8Array(n),Cd=new Uint8Array(n).fill(255),V=new Uint16Array(n).fill(65535),A=new Int16Array(n).fill(-32768),Ds=new Float64Array(n).fill(NaN),G=new Float32Array(2*Math.ceil(n/5)).fill(NaN);let np=0;
  for(const r of pts){const i=Math.round(r.t-t0);if(i<0||i>=n)continue;
    if(r.p!=null){P[i]=Math.min(2500,r.p);np++}if(r.hr!=null)H[i]=Math.min(255,r.hr);if(r.cad!=null)Cd[i]=Math.min(254,r.cad);if(r.s!=null)V[i]=Math.min(65534,Math.round(r.s*360));
    if(r.alt!=null)A[i]=Math.round(r.alt*2);if(r.dist!=null)Ds[i]=r.dist;if(r.lat!=null&&r.lon!=null&&Math.abs(r.lat)>.01){const j=(i/5|0)*2;if(isNaN(G[j])){G[j]=r.lat;G[j+1]=r.lon}}}
  [[P,-1],[H,0],[Cd,255],[V,65535],[A,-32768]].forEach(([a,m])=>fill(a,m,5));
  if(V.every(x=>x==65535)){let li=-1;for(let i=0;i<n;i++)if(!isNaN(Ds[i])){if(li>=0&&i>li){const v=Math.round((Ds[i]-Ds[li])/(i-li)*360);for(let j=li+1;j<=i;j++)V[j]=Math.max(0,Math.min(65534,v))}li=i}}
  const hasP=np>=Math.max(30,pts.length*.3),Pf=new Float32Array(n);if(hasP)for(let i=0;i<n;i++)Pf[i]=P[i]>0?P[i]:0;
  const o={t0,n},S=prefix(hasP?P:new Int16Array(n),n);
  if(hasP){o.pc=D.map(d=>{const b=bestWin(S,n,d);return b?b.w:null});
    const h=(s,d=300)=>bestFrom(S,n,s,d);let k100=-1,e1=-1,e2=-1,cd=0,ge=0,pa=null;const sm=new Float32Array(n);
    for(let i=0;i<n;i++){let s=0,c=0;for(let j=Math.max(0,i-4);j<=Math.min(n-1,i+4);j++)if(A[j]!=-32768){s+=A[j]/2;c++}sm[i]=c?s/c:NaN}
    for(let i=0;i<n;i++){if(V[i]!=65535)cd+=V[i]/360000;if(!isNaN(sm[i])){if(pa!=null&&sm[i]-pa>.3)ge+=sm[i]-pa;pa=sm[i]}
      if(k100<0&&cd>=100)k100=i;if(e1<0&&ge>=1000)e1=i;if(e2<0&&ge>=2000)e2=i}
    o.fat={h1:h(3600),h2:h(7200),h3:h(10800),k100:k100>=0?h(k100):null,e1000:e1>=0?h(e1):null,e2000:e2>=0?h(e2):null,l30:h(Math.max(0,n-1800))};
    let q=0,c4=0,cn=0;for(let i=30;i<=n;i++){const m=(S[i]-S[i-30])/30;q+=m**4;cn++}o.npc=cn?Math.round((q/cn)**.25):null;
    o.ph=Array(70).fill(0);for(let i=0;i<n;i++)if(P[i]>=0)o.ph[Math.min(69,P[i]/10|0)]++}
  const hv=[];for(let i=0;i<n;i++)if(H[i])hv.push(H[i]);if(hv.length){o.hh=Array(40).fill(0);hv.forEach(x=>o.hh[Math.max(0,Math.min(39,(x-30)/5|0))]++)}
  // résumé
  let km=0,mv=0,ge2=0,pa2=null,ps=0,pc_=0,cs=0,cc=0,amx=-1e9,amn=1e9,hmx=0,cmx=0;
  for(let i=0;i<n;i++){if(V[i]!=65535){km+=V[i]/360000;if(V[i]>50)mv++}
    if(A[i]!=-32768){const a=A[i]/2;amx=Math.max(amx,a);amn=Math.min(amn,a)}if(P[i]>=0&&hasP){ps+=P[i];pc_++}if(Cd[i]!=255&&Cd[i]>0){cs+=Cd[i];cc++;cmx=Math.max(cmx,Cd[i])}if(H[i])hmx=Math.max(hmx,H[i])}
  {let pa=null;for(let i=0;i<n;i+=1){if(A[i]==-32768)continue;let s=0,c=0;for(let j=Math.max(0,i-4);j<=Math.min(n-1,i+4);j++)if(A[j]!=-32768){s+=A[j]/2;c++}const v=s/c;if(pa!=null&&v-pa>.3)ge2+=v-pa;pa=v}}
  o.sum={km:+km.toFixed(2),min:Math.round(n/60),mov:Math.round(mv/60),v:mv?+(km/(mv/3600)).toFixed(2):null,dp:Math.round(ge2),amax:amx>-1e9?Math.round(amx):null,amin:amn<1e9?Math.round(amn):null,p:pc_?Math.round(ps/pc_):null,hr:hv.length?Math.round(hv.reduce((x,y)=>x+y,0)/hv.length):null,hrmax:hmx||null,cad:cc?Math.round(cs/cc):null,cmx:cmx||null};
  const gi=[];for(let j=0;j<G.length;j+=2)if(!isNaN(G[j]))gi.push(j);
  if(gi.length>10){const st=Math.max(1,Math.floor(gi.length/200));o.tr=[];for(let k=0;k<gi.length;k+=st)o.tr.push(+G[gi[k]].toFixed(4),+G[gi[k]+1].toFixed(4))}
  const no=(a,m)=>a.every(x=>x===m)?null:a;
  o.stream={t0,n,P:hasP?P:null,H:no(H,0),C:no(Cd,255),V:no(V,65535),A:no(A,-32768),G:G.some(x=>!isNaN(x))?G:null};
  return o}
async function processEntry(z,name){
  let b=await z.read(name),n=name.toLowerCase();if(n.endsWith('.gz')){b=await inflate(b,'gzip');n=n.slice(0,-3)}
  if(n.endsWith('.fit'))return analyze(parseFIT(b));if(/\.(gpx|tcx)$/.test(n))return analyze(parseXML(new TextDecoder().decode(b)));throw new Error('format non géré')}
async function processBuffer(name,b){let n=name.toLowerCase();if(n.endsWith('.gz')){b=await inflate(b,'gzip');n=n.slice(0,-3)}if(n.endsWith('.fit'))return analyze(parseFIT(b));if(/\.(gpx|tcx)$/.test(n))return analyze(parseXML(new TextDecoder().decode(b)));throw new Error('format non géré')}
G.Trace={openZip,parseFIT,parseXML,analyze,processEntry,processBuffer,prefix,bestWin,bestFrom,efforts,D,DL};if(typeof module!='undefined')module.exports=G.Trace;
})(typeof window!='undefined'?window:globalThis);
