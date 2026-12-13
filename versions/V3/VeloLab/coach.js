(function(G){
const f=(x,d=0)=>x==null||isNaN(x)?'–':x.toLocaleString('fr-FR',{maximumFractionDigits:d,minimumFractionDigits:d});
const U={km:'km',dp:'m',min:'min',v:'km/h',vmax:'km/h',p:'W',np:'W',hr:'bpm',hrmax:'bpm',cad:'tr/min',kcal:'kcal',amax:'m'};
const N={km:'distance',dp:'dénivelé',min:'durée',v:'vitesse moyenne',vmax:'vitesse max',p:'puissance moyenne',np:'puissance pondérée',hr:'FC moyenne',hrmax:'FC max',cad:'cadence',kcal:'calories',amax:'altitude max'};
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length,sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))||1e-9};
function corr(x,y){const mx=mean(x),my=mean(y);let sxy=0,sx=0,sy=0;x.forEach((v,i)=>{sxy+=(v-mx)*(y[i]-my);sx+=(v-mx)**2;sy+=(y[i]-my)**2});return sxy/Math.sqrt(sx*sy||1)}
const KW=[[/course|race|crit[eé]rium|comp[eé]tition|cyclo|gran ?fondo/i,'comp'],[/club|groupe|collectif|peloton|copains/i,'group'],[/chrono|clm|contre.la.montre|\btt\b/i,'tt'],[/col |ventoux|alpe|montagne|stage|pyr[eé]n|vosges|alpes|ballon|mont /i,'mont'],[/endurance|zone ?2|\bz2\b|r[eé]cup|cool|balade|tranquille|footing/i,'endu'],[/interval|fraction|vo2|seuil|sweet|pyramide|tempo|test|sprint|[0-9]+ ?x ?[0-9]+/i,'int'],[/zwift|home.?trainer|virtuel|rouvy|trainerroad|rlv/i,'virt'],[/vent|tempête/i,'vent'],[/pluie|froid|neige|gel|chaud|canicule/i,'meteo']];
const tags=r=>{const s=new Set();KW.forEach(([re,t])=>{if(re.test(r.name||''))s.add(t)});if(r.virt)s.add('virt');return s};
const dpk=r=>r.km>0&&r.dp!=null?r.dp/r.km:null;
const desc=r=>`« ${r.name||'Sortie du '+r.d} » (${f(r.km,0)} km, ${f(r.dp)} m D+, ${f(r.min/60,1)} h)`;
function why(r,xk,yk,zx,zy){ // hypothèses selon le couple de variables
  const t=tags(r),s=[],k=dpk(r),has=a=>a.some(x=>t.has(x)),pair=[xk,yk].sort().join('|');
  const hiV=(xk=='v'?zx:yk=='v'?zy:0)>.5,loV=(xk=='v'?zx:yk=='v'?zy:0)<-.5,hiP=(xk=='p'||xk=='np'?zx:yk=='p'||yk=='np'?zy:0)>.5,loP=(xk=='p'||xk=='np'?zx:yk=='p'||yk=='np'?zy:0)<-.5;
  if(/np\|v|p\|v/.test(pair)){
    if(hiV&&!hiP){const w=[];if(has(['group','comp']))w.push('une sortie en groupe ou une course (aspiration)');if(k!=null&&k<6)w.push('un parcours plat et roulant');if(k!=null&&k>14)w.push('de longues descentes');if(has(['vent']))w.push('du vent favorable');
      return{m:'Vitesse élevée pour la puissance développée.',e:'Cela peut correspondre à '+(w.length?w.join(', ')+'.':'du vent favorable, une phase d’aspiration en groupe ou un profil descendant.')+(has(['virt'])?' Sur home-trainer, la vitesse dépend surtout du réglage de la plateforme.':''),h:1}}
    if(loV&&hiP){const w=[];if(k!=null&&k>14)w.push('un parcours montagneux ('+f(k,0)+' m/km)');if(has(['vent','meteo']))w.push('des conditions difficiles');if(has(['int']))w.push('des intervalles intenses');
      return{m:'Beaucoup de puissance pour peu de vitesse.',e:'Pistes possibles : '+(w.length?w.join(', ')+'.':'montées, vent de face ou terrain lourd (gravel, VTT).'),h:1}}
    if(has(['virt'])&&!hiV)return{m:'Sortie virtuelle.',e:'La vitesse affichée est simulée : compare plutôt la puissance.',h:0}}
  if(/hr\|p|hr\|np/.test(pair)){const zh=xk=='hr'?zx:zy,zp=xk=='hr'?zy:zx;
    if(zh>.8&&zp<.2)return{m:'FC élevée pour la puissance produite.',e:'Piste possible : fatigue, chaleur, hydratation insuffisante, stress ou début de saison'+(has(['mont'])?' (la montagne pousse aussi la FC)':'')+'.',h:1};
    if(zh<-.8&&zp>.2)return{m:'Puissance élevée avec une FC basse.',e:'Souvent le signe d’une bonne fraîcheur ou d’une bonne condition. Une FC écrasée par la fatigue ou un capteur décalé restent possibles.',h:1}}
  if(/dp\|km/.test(pair)){const z=k;if(z!=null&&z>20)return{m:'Sortie très montagneuse ('+f(z,0)+' m/km).',e:has(['mont'])?'Cohérent avec le nom de la sortie.':'Le nom ne l’indique pas, vérifie le profil.',h:0};if(z!=null&&z<4&&r.km>60)return{m:'Longue sortie très plate.',e:'Profil idéal pour travailler l’endurance ou la régularité.',h:0}}
  if(pair=='km|v'){const zk=xk=='km'?zx:zy,zv=xk=='v'?zx:zy;if(zk>.8&&zv<-.5)return{m:'Longue sortie à allure modérée.',e:'Normal : la vitesse moyenne baisse avec la distance (gestion d’effort, arrêts, ravitaillements).',h:1}}
  if(/min\|km/.test(pair)||/km\|v/.test(pair)){if(hiV)return{m:'Rythme soutenu sur la distance.',e:has(['group','comp'])?'Le groupe ou la course explique probablement ce rythme.':'Vérifie vent et profil pour comprendre ce rythme.',h:1}}
  const lab=(a,z)=>`${N[a]} ${z>0?'très haute':'très basse'}`,prof=k!=null&&k>14?' Parcours très vallonné ('+f(k,0)+' m/km).':k!=null&&k<4&&r.km>30?' Parcours très plat.':'';
  return{m:'Sortie atypique : '+lab(xk,zx)+(yk!=xk?' et '+lab(yk,zy):'')+'.',e:(has(['comp','int','mont','endu','tt','group'])?'Le nom évoque '+(t.has('comp')?'une compétition':t.has('int')?'un travail d’intensité':t.has('mont')?'de la montagne':t.has('endu')?'de l’endurance':t.has('tt')?'un contre-la-montre':'une sortie en groupe')+', ce qui peut l’expliquer.':'Rien dans le nom ne l’explique, c’est à vérifier.')+prof,h:1}}
function scatter(pts,xk,yk){
  const p=pts.filter(r=>r[xk]!=null&&r[yk]!=null);if(p.length<8)return{main:`Seulement ${p.length} sorties avec ces deux données : trop peu pour une lecture fiable.`,extra:'Élargis la période ou les filtres.',hyp:0};
  const x=p.map(r=>r[xk]),y=p.map(r=>r[yk]),r=corr(x,y),ar=Math.abs(r),mx=mean(x),my=mean(y),sx=sd(x),sy=sd(y),b=r*sy/sx,a=my-b*mx;
  const res=p.map((q,i)=>y[i]-(a+b*x[i])),sr=sd(res);let bi=0;res.forEach((v,i)=>{if(Math.abs(v)>Math.abs(res[bi]))bi=i});
  const str=ar>=.7?'forte':ar>=.4?'nette':ar>=.2?'faible':'quasi nulle',sens=r>0?'positive':'négative';
  let main,extra='',hyp=0;
  const o=p[bi],zr=Math.abs(res[bi])/sr,zx=(x[bi]-mx)/sx,zy=(y[bi]-my)/sy;
  if(zr>2.3||Math.max(Math.abs(zx),Math.abs(zy))>2.8){const w=why(o,xk,yk,zx,zy);main=w.m;extra=w.e+' Point repéré : '+desc(o)+'.';hyp=w.h}
  else{main=ar<.2?`Aucun lien net entre ${N[xk]} et ${N[yk]} (r = ${f(r,2)}).`:`Relation ${str} ${sens} : ${N[yk]} ${r>0?'augmente':'diminue'} avec la ${N[xk]}.`;
    extra=ar>=.2?`En moyenne, +1 ${U[xk]} de ${N[xk]} ↔ ${b>0?'+':''}${f(b,Math.abs(b)<1?2:1)} ${U[yk]} de ${N[yk]} (${p.length} sorties).`:'Les sorties forment un nuage diffus : d’autres facteurs dominent (parcours, vent, intensité voulue).'}
  const v=p.filter(q=>q.virt),ex=p.filter(q=>!q.virt);if(v.length>=5&&ex.length>=5){const a1=mean(v.map(q=>q[yk])),a2=mean(ex.map(q=>q[yk]));if(Math.abs(a1-a2)/Math.abs(a2||1)>.15)extra+=` Pour ${N[yk]}, le virtuel fait en moyenne ${f(a1,0)} ${U[yk]} contre ${f(a2,0)} en extérieur.`}
  return{main,extra,hyp}}
function series(lab,val,name,unit){
  const i=val.map((v,k)=>[v,k]).filter(a=>a[0]!=null);if(i.length<4)return{main:'Pas assez de périodes avec données pour dégager une tendance.',extra:'',hyp:0};
  const v=i.map(a=>a[0]),t=Math.max(1,Math.floor(v.length/3)),a=mean(v.slice(0,t)),z=mean(v.slice(-t)),ch=a?(z-a)/Math.abs(a)*100:0;
  const mxI=v.indexOf(Math.max(...v)),mnI=v.indexOf(Math.min(...v)),last=v[v.length-1],prev=v[v.length-2];
  let main=Math.abs(ch)<3?`${name} stable sur la période (${ch>0?'+':''}${f(ch,1)} %).`:`${name} en ${ch>0?'hausse':'baisse'} : ${ch>0?'+':''}${f(ch,0)} % entre le début et la fin.`;
  let extra=`Meilleur : ${f(v[mxI],1)} ${unit} (${lab[i[mxI][1]]}). Dernier point : ${f(last,1)} ${unit}${prev?` (${last>=prev?'+':''}${f((last-prev)/Math.abs(prev)*100,0)} % vs précédent)`:''}.`;
  const rec=v.slice(-3);if(rec.length==3&&(Math.max(...rec)-Math.min(...rec))/Math.abs(mean(rec)||1)<.03)extra+=' Stagnation sur les 3 derniers points.';
  return{main,extra,hyp:0}}
function hist(vals,name,unit){const v=vals.filter(x=>x!=null).sort((a,b)=>a-b);if(v.length<5)return{main:'Trop peu de données.',extra:'',hyp:0};const m=v[v.length>>1],q1=v[v.length>>2],q3=v[(v.length*3)>>2];
  return{main:`${name} typique : ${f(m,0)} ${unit} (la moitié des sorties entre ${f(q1,0)} et ${f(q3,0)}).`,extra:`Extrêmes : ${f(v[0],0)} à ${f(v[v.length-1],0)} ${unit}. ${(q3-q1)/m<.35?'Tu es très régulier.':'Tes sorties sont très variées.'}`,hyp:0}}
function activity(i){ // i: {r, ftp, zone, sel:{partial,dur,p,np,h}, half:{p1,p2,h1,h2}}
  const out=[],r=i.r;let main='',hyp=0;
  if(i.sel&&i.sel.partial&&i.sel.p!=null&&i.ftp){const pc=i.sel.p/i.ftp*100;main=`Sélection de ${i.sel.durTxt} à ${f(i.sel.p,0)} W (${f(pc,0)} % de la FTP, ${i.zone(i.sel.p)}).`;
    const tt=i.sel.dur;out.push(tt>=1200?'Effort soutenu proche de la zone seuil.':tt>=180?'Effort de type VO2max / seuil court.':tt<=30?'Effort court, plutôt neuromusculaire.':'Effort intense de 1 à 3 min.')}
  else if(i.sel&&i.sel.partial&&i.sel.h!=null){main=`Sélection de ${i.sel.durTxt} : FC moyenne ${f(i.sel.h,0)} bpm.`}
  else{const np=r.npc??r.np,vi=np&&r.p?np/r.p:null;
    main=r.p!=null?`${f(r.p,0)} W de moyenne${np?` (${f(np,0)} W pondérés)`:''} sur ${f(r.km,0)} km.`:`${f(r.km,0)} km à ${f(r.v,1)} km/h, sans donnée de puissance.`;
    if(vi&&vi>1.15){out.push(`Effort très irrégulier (indice ${f(vi,2)}) : relances ou sprints fréquents.`)}else if(vi&&vi<1.06)out.push('Effort très régulier, typique d’une sortie d’endurance ou d’un contre-la-montre.')}
  if(i.half&&i.half.p1&&i.half.h1&&i.half.p2&&i.half.h2){const e1=i.half.p1/i.half.h1,e2=i.half.p2/i.half.h2,d=(e2-e1)/e1*100;
    if(d<-5){out.push(`Dérive : en 2e moitié, ${f(Math.abs(d),0)} % de watts en moins par battement.`);hyp=1}else if(d>3)out.push('Tu es plus efficace en 2e moitié (échauffement terminé, bonne gestion).')}
  const k=dpk(r);if(k!=null&&!out.length)out.push(k>15?'Parcours montagneux ('+f(k,0)+' m/km).':k<5?'Parcours plat.':'Parcours vallonné.');
  return{main,extra:out.slice(0,2).join(' '),hyp:hyp||(out.some(x=>/Dérive/.test(x))?1:0)}}
function pcurve(cs,DL,unit){ // cs: [{label,v:[...]}]
  const A=cs[0];if(!A||!A.v.some(x=>x!=null))return{main:'Aucun record de puissance sur ces filtres.',extra:'Importe ton export.zip pour les records par durée.',hyp:0};
  const g=l=>A.v[DL.indexOf(l)];const p5=g('5 s'),p20=g('20 min'),p1=g('1 min'),p5m=g('5 min');let main='',extra='',hyp=0;
  if(cs.length>1&&cs[1].v.some(x=>x!=null)){const B=cs[1],d=A.v.map((x,i)=>x!=null&&B.v[i]!=null?(x-B.v[i])/B.v[i]*100:null),ix=d.map((x,i)=>[x,i]).filter(a=>a[0]!=null);
    if(ix.length){const best=ix.reduce((a,b)=>b[0]>a[0]?b:a),worst=ix.reduce((a,b)=>b[0]<a[0]?b:a);main=`« ${A.label} » vs « ${B.label} » : plus forte progression sur ${DL[best[1]]} (${best[0]>0?'+':''}${f(best[0],0)} %).`;extra=worst[0]<-2?`Recul sur ${DL[worst[1]]} (${f(worst[0],0)} %).`:'Aucun recul notable sur les durées comparées.'}}
  else if(p5&&p20){const r=p5/p20;main=r>4.3?'Profil de sprinteur / puncheur : le pic 5 s est très haut par rapport au 20 min.':r<3.2?'Profil de rouleur / grimpeur : endurance de puissance très solide.':'Profil polyvalent, sans point faible net.';
    extra=`Pic 5 s = ${f(r,1)}× ta puissance 20 min`+(p1&&p5m?` ; 1 min = ${f(p1/p20,1)}×, 5 min = ${f(p5m/p20,1)}×.`:'.');hyp=1}
  return{main,extra,hyp}}
G.Coach={scatter,series,hist,activity,pcurve,tags,f,N};if(typeof module!='undefined')module.exports=G.Coach;
})(typeof window!='undefined'?window:globalThis);
