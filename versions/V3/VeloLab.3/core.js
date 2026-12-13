(function(G){
const MO={'janv':1,'févr':2,'fevr':2,'mars':3,'avr':4,'mai':5,'juin':6,'juil':7,'août':8,'aout':8,'sept':9,'oct':10,'nov':11,'déc':12,'dec':12,'jan':1,'feb':2,'mar':3,'apr':4,'may':5,'jun':6,'jul':7,'aug':8,'sep':9};
function parseCSV(t){
  t=t.replace(/^\uFEFF/,'');const head=t.slice(0,t.indexOf('\n'));
  const sep=(head.match(/;/g)||[]).length>(head.match(/,/g)||[]).length?';':',';
  const rows=[];let row=[],f='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
    else if(c=='"')q=true;else if(c==sep){row.push(f);f=''}
    else if(c=='\n'){row.push(f);rows.push(row);row=[];f=''}else if(c!='\r')f+=c}
  if(f||row.length){row.push(f);rows.push(row)}
  return rows.filter(r=>r.length>1||r[0]);
}
const num=s=>{if(s==null||s==='')return null;const v=parseFloat(String(s).replace(/\s/g,'').replace(',','.'));return isFinite(v)?v:null};
function date(s){
  s=(s||'').trim();let m=s.match(/^(\d{1,2}) ([^\s,.]+)\.? (\d{4}),? (\d{1,2}):(\d{2})/);
  if(m){const mo=MO[m[2].toLowerCase()];if(mo)return[+m[3],mo,+m[1],+m[4]]}
  m=s.match(/^([A-Za-z]+)\.? (\d{1,2}), (\d{4}),? (\d{1,2}):(\d{2}):?\d*\s?(AM|PM)?/i);
  if(m){const mo=MO[m[1].toLowerCase().slice(0,4)]||MO[m[1].toLowerCase().slice(0,3)];let h=+m[4];if(m[6]){h=h%12+(/pm/i.test(m[6])?12:0)}if(mo)return[+m[3],mo,+m[2],h]}
  m=s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2})/);if(m)return[+m[1],+m[2],+m[3],+m[4]];
  return null;
}
const A={id:["id de l'activité",'activity id'],date:["date de l'activité",'activity date'],name:["nom de l'activité",'activity name'],type:["type d'activité",'activity type'],
 dist:['distance'],mov:['durée de déplacement','moving time'],v:['vitesse moyenne','average speed'],vmax:['vitesse max.','max speed'],dp:['dénivelé positif','elevation gain'],
 amax:['altitude max.','elevation high'],amin:['altitude min.','elevation low'],f:['nom du fichier','filename'],p:['puissance moyenne','average watts'],np:['puissance moyenne pondérée','weighted average power'],
 hr:['fréquence cardiaque moyenne','average heart rate'],hrmax:['fréquence cardiaque max.','max heart rate'],cad:['cadence moyenne','average cadence'],kcal:['calories']};
function importCSV(text){
  const rows=parseCSV(text),out={rides:[],skipped:0,errors:[]};
  if(rows.length<2){out.errors.push('Fichier vide ou illisible.');return out}
  const h=rows[0].map(x=>x.trim().toLowerCase()),ix={};
  for(const k in A){ix[k]=[];h.forEach((x,i)=>{if(A[k].includes(x))ix[k].push(i)})}
  for(const k of['date','type','dist'])if(!ix[k].length){out.errors.push('Colonne introuvable : '+A[k][0]+'. Est-ce bien activities.csv de Strava ?');return out}
  const g=(r,k,n=0)=>{const i=ix[k][n];return i==null?null:r[i]};
  rows.slice(1).forEach((r,li)=>{
    const ty=(g(r,'type')||'').toLowerCase();
    if(!/v[ée]lo|ride|cycl/.test(ty)){out.skipped++;return}
    const d=date(g(r,'date'));if(!d){out.errors.push('Ligne '+(li+2)+' : date illisible « '+g(r,'date')+' »');return}
    let km=ix.dist.length>1?num(g(r,'dist',1))/1000:num(g(r,'dist'));
    if(km==null||km<=0){out.skipped++;return}
    const sec=num(g(r,'mov'));const vm=num(g(r,'v')),R=x=>x==null?null:Math.round(x*100)/100;
    const iso=d[0]+'-'+String(d[1]).padStart(2,'0')+'-'+String(d[2]).padStart(2,'0');
    out.rides.push({id:g(r,'id')||iso+'_'+km.toFixed(2),d:iso,h:d[3],name:(g(r,'name')||'').slice(0,70),virt:/virtu|virtual/.test(ty)?1:0,
      km:R(km),min:sec==null?null:Math.round(sec/60),v:vm==null?(sec?R(km/(sec/3600)):null):R(vm*3.6),vmax:num(g(r,'vmax'))==null?null:R(num(g(r,'vmax'))*3.6),
      dp:num(g(r,'dp')),amax:num(g(r,'amax')),amin:num(g(r,'amin')),p:num(g(r,'p')),np:num(g(r,'np')),hr:num(g(r,'hr')),hrmax:num(g(r,'hrmax')),cad:num(g(r,'cad')),kcal:num(g(r,'kcal')),f:(g(r,'f')||'').trim()});
  });
  out.rides.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.h-b.h);
  return out;
}
function merge(old,neu){const m=new Map(old.map(r=>[r.id,r]));let add=0;neu.forEach(r=>{const o=m.get(r.id);if(!o)add++;m.set(r.id,o?{...o,...r}:r)});
  return{rides:[...m.values()].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.h-b.h),added:add,dup:neu.length-add}}
const avg=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((s,x)=>s+x,0)/a.length:null};
const sum=a=>a.reduce((s,x)=>s+(x||0),0);
const LAB={km:['Distance','km'],dp:['Dénivelé +','m'],min:['Durée','min'],v:['Vitesse moy.','km/h'],vmax:['Vitesse max','km/h'],p:['Puissance moy.','W'],np:['Puissance pond.','W'],hr:['FC moy.','bpm'],hrmax:['FC max','bpm'],cad:['Cadence','tr/min'],kcal:['Calories','kcal'],amax:['Altitude max','m']};
function stat(rs,k){const v=rs.map(r=>r[k]).filter(x=>x!=null);return{n:v.length,avg:avg(v),max:v.length?Math.max(...v):null,min:v.length?Math.min(...v):null}}
function anomalies(rs){const o=[];['km','v','dp'].forEach(k=>{const v=rs.map(r=>r[k]).filter(x=>x!=null);if(v.length<30)return;const m=avg(v),sd=Math.sqrt(avg(v.map(x=>(x-m)**2)));
  rs.forEach(r=>{if(r[k]!=null&&Math.abs(r[k]-m)>3*sd)o.push({r,k,z:(r[k]-m)/sd})})});return o.sort((a,b)=>Math.abs(b.z)-Math.abs(a.z))}
function window_(rs,days,end){const e=new Date(end),s=new Date(e-days*864e5),p=new Date(e-2*days*864e5),f=x=>x.toISOString().slice(0,10);
  return{cur:rs.filter(r=>r.d>f(s)&&r.d<=f(e)),prev:rs.filter(r=>r.d>f(p)&&r.d<=f(s))}}
function compare(rs,days,end,label){
  const{cur,prev}=window_(rs,days,end);if(!cur.length)return'Aucune sortie sur '+label+'.';
  const L=[`Sur ${label} : ${cur.length} sorties, ${Math.round(sum(cur.map(r=>r.km)))} km, ${Math.round(sum(cur.map(r=>r.dp)))} m de D+.`];
  ['v','p','hr'].forEach(k=>{const a=stat(cur,k).avg,b=stat(prev,k).avg;if(a==null){L.push(LAB[k][0]+' : pas de donnée sur cette période.');return}
    L.push(LAB[k][0]+' : '+a.toFixed(1)+' '+LAB[k][1]+(b==null?' (pas de période précédente comparable).':' contre '+b.toFixed(1)+' sur la période précédente ('+(a>=b?'+':'')+((a-b)/b*100).toFixed(1)+' %).'))});
  if(!prev.length)L.push('Pas de sortie sur la période précédente pour comparer.');return L.join('\n')}
function ask(rs,q,end){
  q=q.toLowerCase();const km={puissance:'p',watt:'p',vitesse:'v',cardiaque:'hr',fc:'hr',cadence:'cad',distance:'km',dénivelé:'dp',denivele:'dp',calorie:'kcal',altitude:'amax'};
  let k=null;for(const w in km)if(q.includes(w)){k=km[w];break}
  let days=30,label='les 30 derniers jours';const m=q.match(/(\d+)\s*(dernier|derniers)?\s*(jour|semaine|mois|an)/);
  if(m){const n=+m[1],u=m[3];days=u=='jour'?n:u=='semaine'?7*n:u=='mois'?30*n:365*n;label='les '+n+' derniers '+(u=='an'?'ans':u=='mois'?'mois':u+'s')}
  else if(/semaine/.test(q)){days=7;label='les 7 derniers jours'}else if(/année|an\b/.test(q)){days=365;label='les 12 derniers mois'}else if(/mois/.test(q)){days=30;label='les 30 derniers jours'}
  if(!k)return compare(rs,days,end,label);
  const{cur,prev}=window_(rs,days,end),a=stat(cur,k),b=stat(prev,k),n=LAB[k];
  if(!a.n)return'Je n’ai aucune donnée de '+n[0].toLowerCase()+' sur '+label+', je ne peux donc pas répondre.';
  let s=`${n[0]} sur ${label} (${a.n} sorties avec donnée) : moyenne ${a.avg.toFixed(1)} ${n[1]}, max ${a.max.toFixed(0)}, min ${a.min.toFixed(0)}.`;
  s+=b.n?` Période précédente : ${b.avg.toFixed(1)} ${n[1]} (${a.avg>=b.avg?'+':''}${((a.avg-b.avg)/b.avg*100).toFixed(1)} %).`:' Aucune donnée sur la période précédente pour comparer.';
  if(k=='p'||k=='hr')s+=` Attention : seules ${a.n} sorties sur ${cur.length} contiennent cette donnée.`;return s}
G.Core={parseCSV,importCSV,merge,avg,sum,stat,LAB,anomalies,compare,ask};
if(typeof module!='undefined')module.exports=G.Core;
})(typeof window!='undefined'?window:globalThis);
