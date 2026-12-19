import {T,PI,cos,sin,min,max,exp,sqrt,abs,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {at} from './falas.js'
import {agente} from './virus.js'
export {rua,consulta} from './espacos.js'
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
 sign(g,.509,.176,-.756,1.973,.241,'10:32','#ffffe2')
 for(let j=0;j<4;j++)rb(g,white,.038,.046+j*.024,.023,.011,.513+j*.056,1.954+j*.012,.231)
 rb(g,white,.23,.112,.028,.014,.913,1.972,.23)
 rb(g,mint,.173,.066,.012,.006,.913,1.972,.249)
 const bandeira=group(g,.831,-1.584,.304)
 ball(bandeira,mint,0,0,0,.19,.19,.041)
 tube(bandeira,white,[[-.095,.02,.049],[-.024,-.063,.053],[.109,.089,.046]],.019,13,8)
 rb(g,white,.364,.029,.029,.013,-.734,-1.536,.264)
 rb(g,white,.249,.022,.023,.011,-.792,-1.644,.263)
 const sons=[]
 for(let k of [-1,1])for(let j=0;j<2;j++){
  const v=group(g,1.41*k,.681,0)
  tube(v,gold,Array.from({length:17},(_,i)=>[(.21+.18*j)*k*cos((i-8)*.138),.381*sin((i-8)*.138),0]),.029,18,8)
  sons.push([v,j])
 }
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
  const tail=t>at[31],x=t-at[tail?32:7],u=E(x,0,.59),v=E(x,tail?.76:2.936,tail?1.52:3.649),w=E(t,at[34]-.2,at[34]+1.29),z=E(t,at[34]+1.87,at[35]+.25)
  const h=tail?E(x,1.37,2.9):E(x,6.46,7.099)
  for(let [q,j] of sons){
   let w=(x*1.66+j*.19)%1
   q.visible=x>0&&x<1.22&&w<.852;q.scale.setScalar(.46+.641*w)
  }
  bandeira.scale.setScalar(.007+.993*v+.207*sin(PI*v))
  a.scale.setScalar((.47+.53*u+.13*sin(PI*u))*(1-.192*h))
  b.scale.setScalar(.002+v+.157*sin(PI*v)+.086*h)
  b.position.z=.32+.39*h
  send.children.forEach((o,i)=>o.position.y=.064*cos(t*7.8-i))
  g.rotation.set(.078*cos(1.9*x),-.32+.47*u-.381*v+.099*sin(x),-.077+.14*v+.066*cos(1.4*x)+.084*sin(49*x)*exp(-x*2.7))
  g.position.set(-1.21*w,-.51*w,-4.12*w)
  plane.visible=w>0
  plane.position.set(-2.68+3.15*w+2.2*z,-1.54+1.446*w+.173*sin(x*3)+2.39*z,1+w*.678+z*2)
  plane.rotation.set(-.24+.49*sin(2*x),-.244+.37*cos(x*3),.113*sin(x*3))
  shot(.071*sin(x),-.062,5.47-.67*u-.534*h+1.024*w,V(0,.46-.63*v-.16*h+.37*w,.236),.031*cos(x*2))
  return w>.41?{titulo:'MANDE PRA QUEM',sub:'Tem dúvida'}:tail?{titulo:'AVISE A EQUIPE',sub:'Hoje',legendaY:1492}:h>.24?{titulo:'CONTE A PARTIR',sub:'Do contato',legendaY:1492}:{titulo:'QUAL DATA',sub:'Conta?',legendaY:1492}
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
 const membrana=shader(`
 void main(){
   vec3 n=normalize(N),d=normalize(D);
   float rnd=fbm(L.xy*5.+22.*L.z);
   float cell=fbm(L.yz*11.+L.x*34.);
   float rim=pow(1.-sat(dot(n,d)),2.);
   float lum=sat(dot(n,normalize(vec3(-.36,.55,.68))));
   vec3 tint=mix(vec3(.451,.237,.538),vec3(.937,.754,.877),rnd*.655+cell*.547);
   vec3 col=tint*(.747+.38*lum)+vec3(.282,.352,.465)*rim+lum*.079*pow(cell,2.);
   gl_FragColor=vec4(col,1.);
 }`)
 const m=membrana
 const esfera=mesh(cell,new T.IcosahedronGeometry(.677,29),m)
 let coords=esfera.geometry.attributes.position
 for(let i=0;i<coords.count;i++){
  let p=V().fromBufferAttribute(coords,i)
  p.multiplyScalar(1+.036*sin(17*p.x)*sin(19*p.y)*cos(11*p.z)+.014*cos(p.dot(V(17,-39,28))))
  coords.setXYZ(i,p.x,p.y,p.z)
 }
 esfera.geometry.computeVertexNormals()
 for(let i=0;i<255;i++){
  const a=i*2.4,y=(i-127.5)/127.5,b=sqrt(1-y*y)
  const d=V(cos(a)*b,y,sin(a)*b),pt=d.clone().multiplyScalar(.614+.047*r())
  const o=mesh(cell,new T.IcosahedronGeometry(1,2),m,...pt.toArray())
  const len=.071+.094*r()
  o.scale.set(.064+.046*r(),len,.041+.063*r())
  o.quaternion.setFromUnitVectors(V(0,1,0),d)
  o.rotateX((r()-.5)*.981)
 }
 return(t,shot)=>{
  tick(t)
  const x=t-at[21],k=E(x,-.04,at[22]-at[21])
  for(let [c,p,z] of cells){c.position.z=(z+x*3)%13-9;c.rotation.set(x*.78+p,x*.87,z+.46*x)}
  cell.rotation.set(x*.458,x*.651,x*.18);cell.position.set(.332-.313*k,.142*cos(2*x),-2.37+3.14*k)
  shot(.109-.16*k,-.107,3.787-1.56*k,V(0,0,0),.144*sin(x))
  return {titulo:'DENTRO DO CORPO',sub:'Suas defesas'}
 }
}
export function parentes(s){
 const tick=ambient(s,0xe57466,0x4c173c),all=group(s),p=agente(all),q=p.clone()
 all.add(q)
 const violet=mat(0xc089eb,.372,.091)
 p.traverse(m=>{if(m.material?.color)m.material=violet})
 const hl=[p,q].map(g=>{
  const ring=mesh(g,new T.TorusGeometry(.148,.015,9,52),basic(0xffd22c),.195,.077,.433)
  return ring
 })
 return (t,shot)=>{
  tick(t)
  const x=t-at[22],k=E(t,at[23]-.531,at[23]+.773),v=E(t,at[23]+.842,at[23]+1.578)
  for(let [i,g] of [p,q].entries()){
   let r=i?-1:1
   g.position.set(.109*r*sin(x*1.77),i?-2.77+2.27*k:.515*k,.043)
   g.rotation.set(-.085+.137*cos(x),(.06+x*.49)*(1-k)+.086*cos(2*x),-.174+.184*sin(x))
   hl[i].visible=v>.02
   hl[i].scale.setScalar(v*(1+.147*sin(x*8)))
  }
  shot(.063*sin(x),.065,2.128+.476*k-.16*v,V(.109*v,.02,0),.042*cos(x))
  return k<.5?{titulo:'NA VACINA',sub:'Vírus modificado'}:{titulo:'VACÍNIA E MPOX',sub:v>.32?'Partes parecidas':'Vírus parentes',legendaY:1526}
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
  let x=t-at[26],u=E(x,-.128,1.51),h=.949-.466*u
  top.scale.setScalar(h);top.position.y=.524*h+.046
  pile.scale.y=.271+.59*u;pile.position.y=-1.544+.469*pile.scale.y
  drops.forEach((a,i)=>a.position.y=.094-((i/36+x*2.746)%1)**1.44*(1.596-pile.scale.y*.875))
  g.rotation.set(.169-.274*u,.459*sin(x),.212-.367*u)
  shot(.082*sin(x),.099,4.397+.35*u,V(0,-.014,0))
  return {titulo:'A PROTEÇÃO',sub:'Leva tempo',legendaY:1501}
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
  let x=t-at[27],u=E(x,.019,2.37),v=E(x,2.847,3.659),w=E(x,4.949,6.712)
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
