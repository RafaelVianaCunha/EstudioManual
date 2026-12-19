import {T,V,PI,cos,sin,max,abs,sqrt,mix,E,random,mesh,mat,group,ball,tube,grid,motes,shader} from './kit.js'
import {fundo,mate,inst} from './materiais.js'
import {at} from './falas.js'

// Leveduras em escala ampliada. A parede tem granulação própria e um halo fino.
export function levedura(g,seed=8,detalhe=true){
 const r=random(seed),corpo=group(g)
 const parede=shader(`
 void main(){
   vec3 n=normalize(N),e=normalize(D),l=normalize(vec3(-.51,.76,.52));
   vec2 p=tex*vec2(13.,12.);
   float f=fbm(3.*p),t=fbm(1.1*p);
   float luz=sat(dot(n,l));
   float grao=(f-.43)*.158+max(0.,t-.44)*.341;
   vec3 cor=mix(vec3(.946,.359,.055),vec3(1.,.809,.115),sat(.33+.417*dot(l,n)+.531*t));
   float halo=pow(1.-sat(dot(e,n)),2.21);
   float reflexo=pow(sat(dot(normalize(l+e),n)),39.);
   cor*=.86+.206*luz;
   cor+=vec3(grao*.62,grao,grao*.5)+vec3(.35,.51,.34)*halo+vec3(1.,.93,.69)*reflexo*.84;
   gl_FragColor=vec4(cor,1.);
 }`,{side:T.DoubleSide})
 const corpoOval=(parent,x,y,z,w,h)=>{
  const o=group(parent,x,y,z)
  grid(o,parede,detalhe?35:19,detalhe?30:15,(u,v)=>{
   const a=u*2*PI,t=(v-.5)*PI,q=cos(t)**.861*(1+.044*sin(t*3+.51)+.016*cos(4*a+t))
   return [w*(q*sin(a)+.096*cos(t*1.75)),h*sin(t),w*q*cos(a)]
  })
  return o
 }
 corpoOval(corpo,0,0,0,.231,.421)
 const broto=group(corpo,.041,.379,.02)
 broto.rotation.z=-.503
 corpoOval(broto,.0,.179,0,.144,.234)
 if(detalhe){
  const casca=mat(0xffd35a,.29,.006,{transparent:true,opacity:.137,depthWrite:false})
  ball(corpo,casca,.011,0,0,.264,.454,.26)
  ball(broto,casca,0,.174,0,.162,.262,.174)
  inst(corpo,new T.IcosahedronGeometry(1,1),mat(0xffe977,.39,.002),43,(o,i)=>{
   const a=r()*2*PI,t=.54*PI*(r()-.5)*1.68,z=.232*cos(t)**.91
   o.position.set(.018+z*sin(a),.415*sin(t),z*cos(a))
   o.scale.setScalar(.006+.013*r())
   return [0xf3a938,0xffdf8a,0xfff8a4][i%3]
  })
 }
 return {corpo,broto}
}
function matriz(s,r){
 const g=group(s,0,0,-2.33)
 const geo=new T.SphereGeometry(1,24,16),attr=geo.getAttribute('position')
 for(let i=0;i<attr.count;i++){
  const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i)
  const h=1+.044*sin(5*x+3*y)*sin(8*z+3*x)+.077*cos(3*x-4*y)
  attr.setXYZ(i,x*h,y*h,z*h)
 }
 geo.computeVertexNormals()
 inst(g,geo,mate(0xffffff,.046,.64),120,(o,i)=>{
  const x=i%12-5.5,y=Math.floor(i/12)-4.5,fac=.83+.33*r()
  o.position.set(.856*x,.64*y+.095*r(),-.134+.352*r())
  o.scale.set(.57*fac,.373*fac,.34*fac)
  o.rotation.set(.21*r(),.24*r(),.17*cos(x+y))
  return [0x9b3749,0xbb4457,0x983247,0xad4652,0x8d3442][i%5]
 })
 const crista=mate(0xbc5458,.025,.48),linha=mat(0xff9783,.55,.01)
 for(let k=0;k<17;k++){
  let a=k*2.4,r=.67+2.09*k/16
  let pts=Array.from({length:23},(_,i)=>{
   const h=(i/22-.5)*9
   return [h*cos(a)-r*sin(a),h*sin(a)+r*cos(a),.286+.097*cos(i*.731+k)]
  })
  tube(g,k%5?crista:linha,pts,.013+.0042*(k%7),28,7)
 }
}
export function colonia(s){
 const bg=fundo(s,1),dust=motes(s,264,853,7),r=random(2275),items=[]
 matriz(s,r)
 for(let j=0;j<15;j++){
  const {corpo:g,broto:b}=levedura(s,117+j,j<6)
  const a=2.399*j+.22,rad=.706*sqrt(j)
  const x=cos(a)*rad,y=sin(a)*rad,z=.056-.074*j
  g.position.set(x,y,z)
  items.push({g,b,j,a,x,y,z})
 }
 return(t,shot)=>{
  const intro=t<at[2],a=t-(intro?at[1]+2.018:at[10]),d=E(a,-.243,intro?1.744:2.563)
  for(let {g,b,j,a:angle,x,y,z} of items){
   let u=E(a,-.052+.068*j,.962+.089*j)
   g.rotation.set(.23*sin(1.16*t+angle),.32*sin(j+1.44*t),angle+.287*sin(.87*t+j))
   g.position.set(x+.048*cos(.947*t+angle),y+.044*sin(1.65*t+angle),z+.073*cos(1.372*t+j))
   g.scale.setScalar(j>0?.78+.137*sin(angle*3):1.011)
   b.scale.setScalar(intro?.58+.182*cos(t*2.179+j):.096+.922*u)
  }
  bg(t);dust.uniforms.t.value=a
  const dist=intro?2.68-.995*d:1.16+2.79*d
  shot(-.218+.44*d,.083*sin(2.16*a),dist,V(.083*sin(a),.113,.066),.117*cos(t*1.21))
  return {titulo:intro?'ESPOROTRICOSE':'SOB A PELE',sub:intro?'O fungo':'Multiplicação',desfoque:1.16,oclusao:1.31}
 }
}
// Defesa em tecido, sem atribuir a uma célula isolada o controle da doença.
export function imunidade(s){
 const bg=fundo(s,1),dust=motes(s,219,319,7),r=random(287),def=[],fungos=[]
 matriz(s,r)
 const white=mat(0xb4e3ed,.316,.012,{transparent:true,opacity:.53,depthWrite:false})
 const crosta=mat(0xc2eaea,.479,.009,{transparent:true,opacity:.621,depthWrite:false})
 const lobulo=mate(0x73568e,.024,.466)
 const base=mat(0xa8dce3,.52,.019)
 for(let j=0;j<5;j++){
  const o=group(s)
  let geo=new T.SphereGeometry(1,43,28),p=geo.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.054*sin(x*8+y*3)*cos(z*9+x*4)+.027*cos(z*24+y*6)*sin(x*23-y*12)
   p.setXYZ(i,f*x,y*f,z*f)
  }
  geo.computeVertexNormals()
  mesh(o,geo,white).renderOrder=2
  ball(o,base,0,0,-.071,.89,.89,.89)
  const nucleo=group(o,0,.038,.719)
  nucleo.rotation.z=.693*j
  for(let k=-1;k<=1;k++){
   const l=ball(nucleo,lobulo,.334*k,-.288+.404*abs(k),-.143*abs(k),.228,.327,.153)
   l.rotation.z=k*.27+(1-abs(k))*1.213
  }
  inst(o,new T.IcosahedronGeometry(1,1),crosta,135,(obj,i)=>{
   const ang=i*2.4,q=1-(2*i+1)/135,u=sqrt(1-q*q)
   obj.position.set(u*sin(ang),q,u*cos(ang))
   obj.scale.set(.071+.054*r(),.082+.041*r(),.03+.018*r())
   obj.lookAt(0,0,0)
  })
  def.push(o)
 }
 for(let i=0;i<8;i++)fungos.push(levedura(s,i+320,i<3))
 return (t,shot)=>{
  let age=t-at[28],p=E(t,at[28]-.08,at[29]-.03)
  def.forEach((o,j)=>{
   const a=1.26*j+.34,d=1.06+.544*(j%2)+p*.698
   o.position.set(cos(a)*d+.21*sin(1.35*age+j),sin(a)*d,-.25+.373*sin(1.41*age+3.32*j)-.662*p)
   o.rotation.set(.151*sin(.89*age+j),.205*cos(age+j),.191*sin(age+j));o.scale.setScalar(.414+.096*(j%3))
  })
  fungos.forEach(({corpo:g,broto},j)=>{
   let a=2.4*j,d=.41*sqrt(j),z=.17*sin(j)
   g.rotation.set(.17*sin(j*age),.28*cos(age-j),a+.37*age)
   g.position.set(d*cos(a)+.081*sin(age+j),d*sin(a),z+.078*cos(1.28*age+j));g.scale.setScalar(.572+.041*cos(j))
   broto.scale.setScalar(.114+.908*E(age,.013+.093*j,1.414+.181*j))
  })
  bg(t);dust.uniforms.t.value=age
  shot(-.184+.442*p,.098,4.253-1.403*p,V(.008,.044,.054),.043*cos(age))
  return {titulo:'IMUNIDADE BAIXA',sub:'Risco maior',desfoque:.838}
 }
}

// Joelho em corte. A fíbula fica no lado lateral. O tendão acompanha a tíbia ao flexionar.
export function junta(s){
 const bg=fundo(s,3),dust=motes(s,64,386,9)
 const g=group(s),femur=group(g),tibia=group(g,0,.464,0)
 const osso=mate(0xf7d2a0,.021,.61),ivory=mate(0xffdeb3,.022,.57),cart=mat(0xaeebe6,.328,.024),fibra=mat(0xffe7bd,.52,.017)
 osso.side=ivory.side=cart.side=T.DoubleSide
 const perfil=(parent,material,pts,dx=0,dz=0)=>{
  const crv=new T.CatmullRomCurve3(pts.map(([y,x,z])=>V(x,y,z)))
  grid(parent,material,63,72,(u,v)=>{
   const {x,y,z}=crv.getPoint(v),a=2*PI*u
   return [dx+x*cos(a)*(1+.046*sin(3*a+.54*y)),y,dz+z*sin(a)*(1+.078*cos(2*a+.4*y))]
  })
 }
 perfil(femur,ivory,[[.149,.178,.422],[.38,.67,.539],[.76,.842,.577],[1.21,.663,.536],[1.72,.458,.441],[2.517,.361,.377],[4.2,.334,.302],[8.54,.418,.39]])
 perfil(tibia,ivory,[[-.775,.578,.433],[-.85,.816,.556],[-1.055,.871,.59],[-1.291,.762,.53],[-1.68,.531,.451],[-2.364,.416,.389],[-3.711,.339,.366],[-8.69,.292,.32]])
 perfil(tibia,osso,[[-1.088,.063,.072],[-1.237,.215,.173],[-1.416,.202,.149],[-1.708,.119,.108],[-2.532,.124,.121],[-5.644,.103,.119],[-8.69,.115,.108]],.883,-.199)
 const men=mat(0x5291a7,.421,.012,{side:T.DoubleSide})
 for(let k of [-1,1]){
  const cond=group(femur,.421*k,.496,-.02)
  ball(cond,ivory,0,0,0,.454,.639,.683).rotation.x=.255
  grid(cond,cart,58,30,(u,v)=>{
   const a=PI*2*u,p=.002+v*.547*PI,rad=sin(p)*(.948+.067*sin(v*PI))
   return [.466*rad*sin(a),-.681*cos(p)-.043-.119*rad*cos(a),.695*rad*cos(a)-.027]
  })
  ball(tibia,cart,k*.409,-.864,-.017,.451,.124,.565)
  grid(tibia,men,52,15,(u,v)=>{
   const a=(u-.5)*PI*1.39,b=v*PI*2,h=.763+.226*cos(b)
   return [k*(.333+.488*h*cos(a)),-.726+.028*cos(b)+.084*sin(b)*(.47+.54*cos((u-.5)*PI)),.554*h*sin(a)-.039]
  })
 }
 const patela=group(femur,0,.605,.758)
 perfil(patela,osso,[[-.451,.036,.024],[-.324,.236,.153],[-.142,.341,.196],[.198,.39,.215],[.358,.333,.185],[.434,.035,.024]],0,.01)
 ball(patela,cart,0,.02,-.123,.326,.33,.104)
 // Conjunto de fibras do quadríceps, feixe patelar, colaterais e ligamentos cruzados.
 const ext=mate(0xe9bea3,.026,.56),liso=mat(0xffebbf,.56,.017)
 const ligaments=[]
 function faixa(p,q,r,w,n=6){
  for(let j=0;j<n;j++){
   const u=(j/(n-1)-.5)*w,v=w/n
   const points=p.map(a=>V(...a).add(V(u,0,0)))
   const b=tube(g,j%2?ext:liso,points.map(a=>a.toArray()),v*.66,16,5)
   ligaments.push({b,points,q,r,u,v})
  }
 }
 for(let k of [-1,1]){
  faixa([[.749*k,.671,.089],[.874*k,.259,.069],[.893*k,-.143,.048],[.807*k,-.691,.089]],tibia,[k*.821,-1.299,k===1?-.138:.083],.119,5)
  faixa([[.256*k,.272,-k*.134],[.113*k,.1,-k*.067],[-.06*k,-.033,k*.042],[-.173*k,-.208,k*.139]],tibia,[-.178*k,-.798,k*.191],.151,5)
 }
 faixa([[0,.364,.836],[0,.045,.801],[0,-.352,.706],[0,-.774,.456]],tibia,[0,-1.455,.482],.412,13)
 for(let j=-6;j<=6;j++){
  const x=.037*j
  tube(femur,j%3===1?ext:fibra,[[x,.953,.813],[x,1.234,.646],[x*1.18,1.631,.427],[x*1.42,2.384,.255],[x*1.37,3.12,.174]],.024,16,6)
 }
 const syn=shader(`
 void main(){
   vec3 n=normalize(N),e=normalize(D);
   float f=pow(1.-abs(dot(n,e)),1.534);
   float nse=fbm(tex*9.);
   vec3 col=mix(vec3(1.,.124,.084),vec3(1.,.618,.152),f);
   gl_FragColor=vec4(col,stage*(.242+.638*f+.11*nse));
 }`,{transparent:true,depthWrite:false})
 const capsule=ball(g,syn,0,.071,.013,1.019,.912,.941)
 const flares=[]
 for(let k of [-1,1]){
  const m=mat(0xe2332f,.413,.036,{transparent:true,opacity:0,depthWrite:false})
  const b=ball(g,m,.672*k,.122,.161,.365,.543,.596)
  b.rotation.z=-.073*k
  flares.push(b)
 }
 return(t,shot)=>{
  const age=t-at[26],p=E(t,at[26]-.08,at[27]+.31),q=E(t,at[27]-.461,at[27]+.601)
  const fim=E(t,at[27]+.524,at[28]-.079),pulso=.5-.5*cos(age*6.97)
  const ang=.118+.318*(.5+.5*cos(age*2.39))+.297*E(t,at[27]+.513,at[27]+1.236)-.151*fim
  tibia.rotation.x=ang
  patela.position.set(.024,.639-.28*ang,.743-.041*ang)
  patela.rotation.x=.39*ang-.04
  g.rotation.set(.036+.07*sin(1.02*age),.436-.839*p-.397*fim,.079-.125*p)
  ligaments.forEach(({b,points,q,r,u,v})=>{
   const end=V(...r).add(V(u,0,0)).applyQuaternion(q.quaternion).add(q.position)
   const pts=points.map((p,i)=>p.clone().lerp(end,.05*i*i))
   pts[3].copy(end)
   // Tubos com comprimento e curvatura atualizados, sem deslocar os pontos de inserção.
   const novo=new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,v*.66,5)
   b.geometry.dispose();b.geometry=novo
  })
  capsule.scale.set(.983+.213*q+.022*pulso,.612+.481*q,.946+.202*q)
  syn.uniforms.stage.value=(.235+.57*q+.184*pulso)*p
  flares.forEach(b=>{b.material.opacity=p*(.113+.154*q+.146*pulso)})
  bg(t);dust.uniforms.t.value=age
  shot(-.294+.616*p+.163*fim,.129-.249*p,4.74-1.719*p+.351*fim,V(0,-.046,.143))
  return {titulo:'EM CASOS RAROS',sub:t<at[27]-.059?'Ossos e articulações':'Inchaço e dor',oclusao:1.589,desfoque:.64}
 }
}
junta.sombras=true
