import {T,PI,cos,sin,min,max,exp,sqrt,abs,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {at} from './falas.js'
import {agente} from './virus.js'
import {bust} from './contato.js'
import {pot,sign} from './posto.js'
const navy=mat(0x142744,.36,.18),white=mat(0xfff9e5),red=mat(0xed3d37),mint=mat(0x00a696),gold=mat(0xffb02e,.33,.23),steel=mat(0xb3d5e4,.26,.57)
function ambient(s,c=0x46ced6,d=0x102e52){
 const bg=back(s,c,d),dust=motes(s,85,118,7)
 return t=>{bg.uniforms.t.value=dust.uniforms.t.value=t}
}
export function mensagem(s){
 const tick=ambient(s),g=group(s)
 rb(g,navy,2.54,4.64,.335,.163,0,0,0)
 rb(g,steel,2.57,4.64,.151,.072,0,0,-.042)
 rb(g,mat(0x277589),2.34,4.397,.104,.052,0,0,.143)
 rb(g,navy,.692,.131,.039,.02,0,2.049,.223)
 ball(g,steel,.208,2.05,.239,.048)
 rb(g,white,.694,.04,.023,.011,0,-2.084,.218)
 for(let k=0;k<2;k++)rb(g,steel,.076,.413,.118,.035,-1.288,.98-.52*k,-.035)
 const a=group(g,-.144,.792,.32),b=group(g,.137,-.583,.32)
 for(let [i,q] of [a,b].entries()){
  const color=i?gold:white,text=i?'#2e2540':'#097479'
  rb(q,color,2.426,1.109,.149,.074,0,0,0)
  rb(q,color,.288,.29,.087,.04,i?.934:-.939,-.487,0).rotation.z=.78
  sign(q,2.25,.33,0,.253,.086,i?'NOSSO ENCONTRO':'HOJE',text)
  sign(q,2.15,.412,0,-.192,.086,i?'Há 5 dias':'Tô com mpox.','#142744')
 }
 const send=group(g,0,-1.606,.321)
 for(let i=0;i<3;i++)ball(send,white,(i-1)*.235,0,0,.059)
 const plane=group(s)
 for(let k of [-1,1]){
  const pts=[[1.03,.61,.09],[-1.087,.213+.309*k,.096],[-.565,-.29,.483],[-.761,-.953,.152]]
  const geo=new T.BufferGeometry().setFromPoints(pts.map(p=>V(...p)))
  geo.setIndex(k<0?[0,2,3]:[0,1,2]);geo.computeVertexNormals()
  mesh(plane,geo,mat(k<0?0xffb10c:0xffe664,.57,.01,{side:T.DoubleSide}))
 }
 return (t,shot)=>{
  tick(t)
  const tail=t>at[42],x=t-at[tail?43:4],u=E(x,0,.59),v=E(x,tail?.76:2.21,tail?1.52:2.96),w=E(t,at[45]-.2,at[45]+1.29),z=E(t,at[45]+1.87,at[46]+.25)
  const h=tail?E(x,1.37,2.9):E(x,4.71,5.88)
  a.scale.setScalar((.47+.53*u+.13*sin(PI*u))*(1-.192*h))
  b.scale.setScalar(.002+v+.157*sin(PI*v)+.086*h)
  b.position.z=.32+.39*h
  send.children.forEach((o,i)=>o.position.y=.064*cos(t*7.8-i))
  g.rotation.set(.078*cos(1.9*x),-.32+.47*u-.381*v+.099*sin(x),-.077+.14*v+.066*cos(1.4*x))
  g.position.set(-1.21*w,-.51*w,-4.12*w)
  plane.visible=w>0
  plane.position.set(-2.68+3.15*w+2.2*z,-1.54+1.446*w+.173*sin(x*3)+2.39*z,1+w*.678+z*2)
  plane.rotation.set(-.24+.49*sin(2*x),-.244+.37*cos(x*3),.113*sin(x*3))
  shot(.071*sin(x),-.062,5.34-.78*u-.95*h+1.33*w,V(0,.46-.63*v-.16*h+.37*w,.236),.031*cos(x*2))
  return w>.41?{titulo:'MANDE PRA QUEM',sub:'Tem dúvida'}:tail?{titulo:'AVISE A EQUIPE',sub:'Hoje'}:h>.24?{titulo:'CONTE A PARTIR',sub:'Do contato'}:{titulo:'QUAL DATA',sub:'Conta?'}
 }
}
function animar({f},t,k,look=.21){
 f.h.rotation.set(.084*sin(2.87*t),k*look+.054*cos(2.51*t),.059*sin(2.42*t))
 for(let {pup,e} of f.eyes){pup.position.x=.055*k;pup.position.y=.012*cos(t*4.31);e.scale.y=1-.94*exp(-154*(sin(t*1.232))**2)}
}
export function rua(s){
 s.background=new T.Color(0x86dcf2)
 const duo=[bust(s,true),bust(s,false)]
 const grass=mat(0x63a342),walls=[mat(0xffebc5),mat(0x79bcb4),mat(0xe69769)],glass=mat(0x23577d,.25,.28)
 for(let i=-2;i<=2;i++){
  let x=i*4.2,h=5.7+1.39*sin(i+1.24)
  rb(s,walls[i+2>2?i:i+2],4.17,h,3,.079,x,-3.38+h*.5,-7.8)
  for(let u of [-1,1])for(let j=0;j<2;j++){
   rb(s,glass,1.18,1.43,.144,.025,x+u,-2.246+j*1.989,-6.275)
   rb(s,white,1.321,.122,.21,.059,x+u,-2.96+j*1.989,-6.205)
  }
  cyl(s,mat(0x904c37),.144,4.32,x-1.79,-1.221,-4.161)
  for(let k=-1;k<2;k++)ball(s,grass,x-1.79+k*.789,.877+.484*cos(k*3),-4.09,1.09,1.332,.97)
 }
 rb(s,mat(0xa9b9cb),36,.11,7.7,.03,0,-3.38,-6.38)
 rb(s,mat(0x738596),36,.185,20,.08,0,-3.57,-12.38)
 rb(s,mat(0x53617a),36,9,.164,.08,0,-7.947,-2.747)
 for(let j=-4;j<=4;j++)rb(s,white,1.414,.191,.072,.026,j*3.3,-4.71,-2.621)
 duo.forEach(({g})=>{
  for(let o of g.children){
   if(o.position.y<-3){o.scale.y=1.648;o.position.y-=1.735}
  }
 })
 return(t,shot)=>{
  const end=t>at[40],x=t-at[end?41:8],u=E(x,-.39,3.52)
  for(let [i,p] of duo.entries()){
   let k=2*i-1
   p.g.position.set(end?k*(1.28+.49*u):k*(1.98-3.96*u),.066*sin(x*9+k)+(i?.092:0),1.249*k)
   p.g.rotation.set(.023*sin(7*x), (end?.27:-1.02)*k, .043*cos(x*6+k))
   animar(p,x+i,end?k:-k)
  }
  shot(-.31+.53*u,.106,5.56+.244*sin(PI*u),V(0,-.617,-.45),.018*cos(2*x))
  return end?{titulo:'EVITE',sub:'Contato próximo'}:{titulo:'NA RUA',sub:'Só de passagem?'}
 }
}
export function consulta(s){
 const a=bust(s,false,true),b=bust(s,true)
 rb(s,mat(0x5fbdb5),23,27,.214,.104,0,0,-4)
 const plant=pot(s,2.49,-2.537,-2.278,1.55)
 rb(s,white,14,.166,1.7,.039,0,-2.61,-2.553)
 const signboard=group(s,-.55,.86,-3.71)
 rb(signboard,white,1.122,1.127,.195,.089,0,0,0)
 rb(signboard,mint,.791,.271,.149,.035,0,0,.122)
 rb(signboard,mint,.271,.791,.149,.035,0,0,.122)
 tube(a.g,navy,[[-.41,-1.336,.232],[-.57,-1.763,.524],[-.237,-2.217,.628],[.388,-2.265,.624],[.54,-1.857,.551],[.41,-1.337,.222]],.058)
 cyl(a.g,navy,.057,.568,-.114,-2.51,.622)
 ball(a.g,steel,-.112,-2.823,.624,.23,.23,.101)
 ball(a.g,navy,-.112,-2.823,.696,.165,.165,.079)
 a.g.position.set(.945,-.157,-.29)
 b.g.position.set(-1.899,-.233,1.193);b.g.rotation.y=1.875
 return(t,shot)=>{
  plant(t)
  const late=t>at[32],mid=!late&&t>at[19],x=t-at[late?33:mid?20:15],k=E(x,.213,late?4.44:mid?2.1:4.638)
  a.g.rotation.y=-.57+.374*k
  animar(a,x,-1,.112-.15*k);animar(b,x+1,1)
  let speaking=late||mid||t>at[16]
  for(let [i,p] of [a,b].entries()){
   const talk=i?!speaking:speaking
   p.f.oh.visible=talk&&sin(21*x)>.09;p.f.smile.visible=!p.f.oh.visible
   p.f.oh.scale.y=.484+.297*cos(21*x)
  }
  shot(late?.147-.398*k:mid?-.157:-.294+.464*k,.053,late?4.54+.937*k:mid?3.494+.58*k:5.61-1.871*k,V(late?.837-.696*k:mid?.887:.033+.738*k,-.513-.276*k,0))
  return late?{titulo:'FORA DA FAIXA?',sub:'Peça orientação'}:mid?{titulo:'CADA CASO',sub:'É avaliado'}:{titulo:'CONTE À EQUIPE',sub:'Quando e como'}
 }
}
export function interior(s){
 const tick=ambient(s,0xe57059,0x520d3c),r=random(412),cells=[]
 for(let i=0;i<67;i++){
  const c=group(s),phi=2.4*i,a=1.14+r()*3.3
  c.position.set(a*cos(phi),a*sin(phi),-1)
  const seq=[]
  for(let j=0;j<=32;j++){
   const w=PI*j/16
   seq.push(new T.Vector2(.34*sin(w*.5),.114*cos(w*.5)*(.37+sin(w*.5)**2*1.69)))
  }
  mesh(c,new T.LatheGeometry(seq,24),mat(0xcf2531,.499,.04,{side:T.DoubleSide}))
  cells.push([c,phi,r()*13])
 }
 const cell=group(s)
 const m=mat(0xd7aecf,.46,.03)
 ball(cell,m,0,0,0,.686)
 for(let i=0;i<96;i++){
  const a=i*2.4,y=(i-48)/48,b=sqrt(1-y*y)
  let o=ball(cell,m,.64*cos(a)*b,.64*y,.64*sin(a)*b,.113+r()*.043)
  o.geometry=new T.SphereGeometry(1,12,8)
 }
 return(t,shot)=>{
  tick(t)
  const x=t-at[25],k=E(x,-.04,at[26]-at[25])
  for(let [c,p,z] of cells){c.position.z=(z+x*3)%13-9;c.rotation.set(x*.78+p,x*.87,z+.46*x)}
  cell.rotation.set(x*.458,x*.651,x*.18);cell.position.set(.332-.313*k,.142*cos(2*x),-2.37+3.14*k)
  shot(.109-.16*k,-.107,3.787-1.56*k,V(0,0,0),.144*sin(x))
  return {titulo:'DENTRO DO CORPO',sub:'Suas defesas'}
 }
}
export function parentes(s){
 const tick=ambient(s,0xe57466,0x4c173c),all=group(s),p=agente(all),q=p.clone()
 all.add(q)
 const violet=mat(0xbb8bed,.41,.08)
 p.traverse(m=>{if(m.material?.color)m.material=violet})
 const hl=[p,q].map(g=>{
  const ring=mesh(g,new T.TorusGeometry(.148,.015,9,52),basic(0xffd22c),.195,.077,.433)
  return ring
 })
 return (t,shot)=>{
  tick(t)
  const x=t-at[26],k=E(t,at[27]-.531,at[27]+.773),v=E(t,at[28]-.259,at[28]+.375)
  for(let [i,g] of [p,q].entries()){
   let r=i?-1:1
   g.position.set(.109*r*sin(x*1.77),i?-2.77+2.27*k:.515*k,.043)
   g.rotation.set(-.085+.137*cos(x),(.06+x*.57)*(1-k)+.086*cos(2*x),-.174+.184*sin(x))
   hl[i].visible=v>.02
   hl[i].scale.setScalar(v*(1+.147*sin(x*8)))
  }
  shot(.063*sin(x),.065,2.128+.423*k-.296*v,V(.109*v,.02,0),.042*cos(x))
  return k<.5?{titulo:'NA VACINA',sub:'Vírus modificado'}:{titulo:'VACÍNIA E MPOX',sub:v>.32?'Partes parecidas':'Vírus parentes'}
 }
}
export function areia(s){
 const tick=ambient(s),g=group(s),sand=mat(0xffb02e,.71,.0)
 for(let k of [-1,1]){
  cyl(g,navy,1.29,.212,0,1.695*k,0)
  cyl(g,gold,1.258,.054,0,1.586*k,0)
  const shape=[[.102,0],[.177,.224],[.71,.677],[.897,1.152],[.782,1.425],[.596,1.594]]
  const glass=mat(0x80e0ff,.164,.17,{transparent:true,opacity:.247,side:T.DoubleSide,depthWrite:false})
  mesh(g,new T.LatheGeometry(shape.map(([r,y])=>new T.Vector2(r,k*y)),68),glass)
  for(let a of [-1,1])cyl(g,steel,.063,3.245,k*.915,0,.627*a)
 }
 const pile=cyl(g,sand,.024,.94,0,-1,0,.656)
 const top=cyl(g,sand,.69,1.005,0,.742,0,.051)
 const drops=Array.from({length:36},(_,i)=>ball(g,sand,.036*sin(i*2),0,.041*cos(i*5),.023))
 return(t,shot)=>{
  tick(t)
  let x=t-at[31],u=E(x,-.481,4.466),h=.949-.466*u
  top.scale.setScalar(h);top.position.y=.524*h+.046
  pile.scale.y=.271+.59*u;pile.position.y=-1.544+.469*pile.scale.y
  drops.forEach((a,i)=>a.position.y=.094-((i/36+x*2.746)%1)**1.44*(1.596-pile.scale.y*.875))
  g.rotation.set(.169-.274*u,.459*sin(x),.212-.367*u)
  shot(.082*sin(x),.099,4.18+.41*u,V(0,-.014,0))
  return {titulo:'A PROTEÇÃO',sub:'Leva tempo'}
 }
}
export function observar(s){
 const tick=ambient(s),g=group(s),days=[]
 rb(g,navy,5.461,3.172,.292,.144,0,0,-.135)
 rb(g,red,5.441,.806,.231,.112,0,1.124,.023)
 sign(g,4.9,.434,0,1.094,.166,'APÓS O ÚLTIMO CONTATO','#fff8ed')
 for(let k of [-1,1]){
  const a=mesh(g,new T.TorusGeometry(.227,.062,12,44),steel,1.635*k,1.517,.021);a.rotation.y=PI/2
 }
 for(let i=0;i<21;i++){
  const q=group(g,((i%7)-3)*.736,.286-.691*Math.floor(i/7),.062)
  const m=white.clone()
  rb(q,m,.675,.627,.194,.069,0,0,0)
  sign(q,.563,.429,0,0,.106,String(i+1),'#122744')
  days.push([q,m])
 }
 return(t,shot)=>{
  tick(t)
  let x=t-at[35],u=E(x,.019,4.119),v=E(x,4.554,5.872),w=E(x,6.022,7.947)
  for(let [i,[q,m]] of days.entries()){
   let k=E(u*22,i,i+1)
   q.position.z=.062+.154*sin(PI*k)+(i===20?.54*v:0)
   if(i===20){
    q.position.x=2.208-.41*v
    q.position.y=-1.096+.38*v
    q.scale.setScalar(1+1.46*v+.125*sin(5*x)*v)
   }
   m.color.copy(white.color).lerp(i===20?gold.color:new T.Color(0x67ddd2),k)
  }
  g.rotation.set(-.036+.108*cos(x),.271*cos(x),.062*sin(x))
  shot(.05,.081,6.852-.81*(v-w),V(.083*(v-w),-.195*(v-w),0))
  return {titulo:'OBSERVE SINTOMAS',sub:u>.56?'Por 21 dias':'Outro prazo'}
 }
}
