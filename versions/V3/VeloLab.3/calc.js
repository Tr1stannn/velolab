(function(G){
const T=G.Trace||require('./trace.js'),C=G.Core||require('./core.js'),D=T.D,DL=T.DL,I=n=>D.indexOf(n);
const avg=C.avg,sum=C.sum;
const addDays=(d,n)=>new Date(new Date(d+'T12:00:00Z').getTime()+n*864e5).toISOString().slice(0,10);
function best(rs,i){let b=null;rs.forEach(r=>{if(r.pc&&r.pc[i]!=null&&(!b||r.pc[i]>b.pc[i]))b=r});return b}
function weightAt(set,d){const w=(set.weights||[]).slice().sort((a,b)=>a.d<b.d?-1:1);if(!w.length)return null;let v=w[0].v;w.forEach(x=>{if(x.d<=d)v=x.v});return v}
function ftpAt(rides,set,d,glob){if(set.ftp)return{w:set.ftp,src:'manuelle'};const a=addDays(d,-120);let b=0;rides.forEach(r=>{if(r.pc&&r.d>a&&r.d<=d&&r.pc[I(1200)]>b)b=r.pc[I(1200)]});
  if(b)return{w:Math.round(b*.95),src:'estimée'};return glob||null}
function ftpGlobal(rides,set){if(set.ftp)return{w:set.ftp,src:'manuelle'};const b=best(rides,I(1200));return b?{w:Math.round(b.pc[I(1200)]*.95),src:'estimée',r:b}:null}
function cpFit(rs){const ts=[180,300,720,1200],p=[];ts.forEach(t=>{const b=best(rs,I(t));if(b)p.push([t,b.pc[I(t)]*t])});if(p.length<3)return null;
  const n=p.length,sx=sum(p.map(a=>a[0])),sy=sum(p.map(a=>a[1])),sxy=sum(p.map(a=>a[0]*a[1])),sxx=sum(p.map(a=>a[0]**2)),k=(n*sxy-sx*sy)/(n*sxx-sx*sx),w=(sy-k*sx)/n;
  const my=sy/n,ssr=sum(p.map(a=>(a[1]-(k*a[0]+w))**2)),sst=sum(p.map(a=>(a[1]-my)**2));if(k<=0||w<=0)return null;return{cp:Math.round(k),w:Math.round(w),r2:sst?1-ssr/sst:1,n}}
const ZP=[['Z1 Récupération active',0,.55],['Z2 Endurance',.55,.75],['Z3 Tempo',.75,.9],['Z4 Seuil',.9,1.05],['Z5 VO2max',1.05,1.2],['Z6 Capacité anaérobie',1.2,1.5],['Z7 Neuromusculaire',1.5,9]];
const ZH=[['Z1 < 60 %',0,.6],['Z2 60-70 %',.6,.7],['Z3 70-80 %',.7,.8],['Z4 80-90 %',.8,.9],['Z5 ≥ 90 %',.9,9]];
function zonesTime(rs,ftp,hrmax){const zp=ZP.map(()=>0),zh=ZH.map(()=>0);let np=0,nh=0;
  rs.forEach(r=>{if(r.ph&&ftp){np++;r.ph.forEach((c,b)=>{const v=(b*10+5)/ftp,z=ZP.findIndex(x=>v>=x[1]&&v<x[2]);zp[z]+=c})}
    if(r.hh&&hrmax){nh++;r.hh.forEach((c,b)=>{const v=(30+b*5+2.5)/hrmax,z=ZH.findIndex(x=>v>=x[1]&&v<x[2]);zh[z]+=c})}});return{zp,zh,np,nh}}
function tss(r,ftp){const np=r.npc??r.np;if(np==null||!ftp||!r.min)return null;return r.min*60*np*np/(ftp*ftp*36)}
function loadSeries(rides,set){const g=ftpGlobal(rides,set);if(!rides.length)return{days:[],used:0,skipped:0};const m={};let used=0,skipped=0;
  rides.forEach(r=>{const f=ftpAt(rides,set,r.d,g),t=f?tss(r,f.w):null;if(t==null){skipped++;return}used++;(m[r.d]??=[0,0]);m[r.d][0]+=t;m[r.d][1]++});
  const days=[];let ctl=0,atl=0;const a=rides[0].d,b=rides[rides.length-1].d;
  for(let d=a;d<=b;d=addDays(d,1)){const t=m[d]?m[d][0]:0;ctl+=(t-ctl)/42;atl+=(t-atl)/7;days.push({d,tss:t,ctl,atl,tsb:ctl-atl})}return{days,used,skipped}}
function recordEvents(rides){const mx=D.map(()=>0),ev=[];rides.forEach(r=>{if(!r.pc)return;r.pc.forEach((w,i)=>{if(w!=null&&w>mx[i]){if(mx[i])ev.push({d:r.d,i,w,prev:mx[i],name:r.name});mx[i]=w}})});return ev}
G.Calc={best,weightAt,ftpAt,ftpGlobal,cpFit,ZP,ZH,zonesTime,tss,loadSeries,recordEvents,addDays,I,DL,D};if(typeof module!='undefined')module.exports=G.Calc;
})(typeof window!='undefined'?window:globalThis);
