import {at} from './falas.js'
import {T,V,PI,cos,sin,exp,min,max,abs,sqrt,mix,E,cl,random,mesh,mat,basic,rb,cyl,rod,group,ball,tube,grid,back,motes} from './kit.js'
import {milho,menino,bronquios,ajuda,upa,sign,pulmao} from './cenas.js'
const azul=0x03848e,mar=0x15325c,creme=mat(0xfff5d9,.54,0),coral=mat(0xe65348),gema=mat(0xfda71b,.48,.04)
const bg=s=>back(s,0x3c9ea4,0x112643)
const curva=pts=>new T.CatmullRomCurve3(pts.map(a=>V(...a)))
const magenta=mat(0xc34347,.39,.015)
function flecha(c,x,y,ang,esc=1){
 c.save();c.translate(x,y);c.rotate(ang);c.scale(esc,esc);c.beginPath()
 for(const [a,b] of [[0,0],[-66,-46],[-58,-17],[-142,-17],[-142,17],[-58,17],[-66,46]])c.lineTo(a,b)
 c.closePath();c.fillStyle='#ffcd1d';c.strokeStyle='#1e1432';c.lineWidth=8;c.lineJoin='round';c.stroke();c.fill();c.restore()
}
function local(o,c){let u=o.getWorldPosition(V()).project(c);return [540*(1+u.x),960*(1-u.y)]}
function ban(c,k,x=531,y=906,r=342){
 c.save();c.translate(x,y);c.scale(k,k)
 c.beginPath();c.arc(0,0,r,0,2*PI);c.moveTo(-.698*r,-.698*r);c.lineTo(.698*r,.698*r)
 c.strokeStyle='#301325';c.lineWidth=64;c.stroke();c.strokeStyle='#ff4034';c.lineWidth=44;c.stroke();c.restore()
}
export function colher(s){
 const b=bg(s),g=group(s),metal=mat(0xcadfd9,.245,.39,{side:T.DoubleSide})
 grid(g,metal,27,40,(u,v)=>[u*.9*cos(v*2*PI),.38*u*u,u*1.33*sin(v*2*PI)])
 rb(g,metal,.315,.094,1.93,.035,0,.367,1.954)
 rb(g,mat(azul),.356,.139,4,.062,0,.383,4.66)
 const a=[]
 for(let j=0;j<10;j++){
   let r=.214*sqrt(j),theta=j*2.4018
   const m=milho(g,r*cos(theta),.207+.43*r*r,r*1.41*sin(theta),.203)
   m.rotation.set(j*3.5,j+1.61,theta)
   a.push(m)
 }
 return (t,shot)=>{
  let p=E(t,at[10]-.05,at[11])
  g.rotation.set(.08+.143*p,-.882+.475*p,.028-.07*p);g.position.y=-.45+.645*p
  b.uniforms.t.value=t
  shot(-.05,.438,3.636-1.415*p,V(0,.312,.12))
  return {titulo:'UMA COLHERADA ANTES'}
 }
}
export function garganta(s){
 const b=bg(s),g=group(s),flesh=mat(0xf79074,.59,0),salmon=mat(0xe86e55,.5,0),pink=mat(0xbd4f45,.511,0),lary=mat(0xf3b689),ring=mat(0xf7ca9b),throat=mat(0x80312e,.692,0),nacre=mat(0xded8be)
 // Esôfago no lado posterior da garganta e laringe na frente.
 const cont=(pts,r,col,z)=>tube(g,col,pts.map(([x,y])=>[x,y,z]),r,72,22)
 const fundo=[[-2.73,.904],[-1.36,.87],[-.72,.83],[-.092,.612],[.345,.281],[.879,.405],[.852,1.27],[.835,2.37]]
 cont(fundo,.786,throat,-.756)
 const ar=[[-.411,-.067],[-.53,-.648],[-.59,-1.52],[-.61,-2.54],[-.61,-3.54],[-.6,-4.09]]
 const comida=[[.705,.604],[.688,-.157],[.712,-.53],[.674,-1.5],[.707,-2.53],[.705,-4.24],[.705,-4.42]]
 cont(ar,.518,throat,-.40)
 cont(comida,.566,throat,-.52)
 cont([[-3.17,1.54],[-2.2,1.78],[-1.1,1.788],[-.102,1.75],[.281,1.521]],.326,flesh,.023)
 cont([[-.251,1.717],[.139,1.64],[.235,1.301]],.111,salmon,.328)
 ball(g,magenta,.237,1.269,.337,.115,.148,.129)
 cont([[1.214,4.2],[1.311,1.998],[1.253,.869],[1.231,.139],[1.194,-1.807],[1.203,-4.54]],.241,flesh,.08)
 cont([[-3.02,-.068],[-1.95,-.093],[-1.347,-.318],[-1.212,-1.078],[-1.178,-2.485],[-1.19,-4.08]],.245,salmon,-.02)
 cont([[-.052,-.45],[-.046,-1.43],[-.024,-2.73],[-.015,-4.08]],.244,salmon,.039)
 const ling=ball(g,mat(0xe04d64,.43,.04),-1.98,.13,.116,1.238,.466,.306)
 ling.rotation.z=.015
 for(let j=0;j<2;j++){
  ball(g,magenta,-2.885,1.44-1.556*j,.155,.337,.194,.278)
  rb(g,creme,.212,.375,.38,.082,-2.664,1.312-.969*j,.203)
 }
 for(let j=0;j<10;j++){
  for(let k of [-1,1]){
   let p=ball(g,nacre,-.6+.446*k,-.692-j*.327,.194,.114,.079,.119)
   p.rotation.z=.083*cos(j)
  }
 }
 cont([[.092,-.261],[.143,-.885],[.126,-2.334],[.154,-4.43]],.116,flesh,.28)
 cont([[1.112,3.451],[1.116,1.023],[1.03,-.364],[1.067,-1.22],[1.024,-4.423]],.111,flesh,.26)
 const ep=group(g,-1.016,-.246,.329)
 const tampa=ball(ep,gema,.023,.471,.0,.139,.59,.194)
 ball(ep,gema,0,0,0,.127,.139,.155)
 const path=curva([[-3.44,.841,.37],[-1.628,1.015,.38],[-.663,.96,.379],[.312,.766,.379],[.561,.22,.382],[.599,-.793,.388],[.626,-2.417,.393],[.607,-4.211,.383]])
 const errado=curva([[-3.44,.831,.375],[-1.626,.989,.376],[-.545,.842,.353],[-.35,.371,.315],[-.492,-.369,.351],[-.597,-1.628,.364],[-.605,-3.674,.369]])
 const gota=milho(g,-2,0,.5,.226),flow=[],fresca=basic(0x69efff)
 const via=curva([[.63,3.812,.42],[.688,1.23,.411],[.314,.617,.389],[-.29,.258,.378],[-.585,-.628,.442],[-.599,-2.122,.477],[-.573,-4.269,.511]])
 for(let j=0;j<15;j++)flow.push(ball(g,fresca,0,0,0,.059,.087,.064))
 const fork=group(g)
 for(let k of [-1,1]){
   const m=mat(0xaa565a,.636,.017)
   const pts=[[-.59,-3.96,-.52],[-.68+k*.336,-4.345,-.72],[-.678+k*.814,-4.928,-1.053],[-.953+k*1.11,-5.143,-1.982]]
   tube(fork,m,pts,.249)
   const path=curva(pts)
   for(let i=0;i<6;i++){
    const u=(i+.35)/6
    const ring=mesh(fork,new T.TorusGeometry(.244,.042,8,20),nacre,...path.getPointAt(u).toArray())
    ring.quaternion.setFromUnitVectors(V(0,0,1),path.getTangentAt(u))
   }
 }
 const lobo=group(fork,-.927,-4.028,-2.056)
 lobo.scale.set(.74,.785,.62)
 for(let k of [-1,1])pulmao(lobo,k)
 ball(fork,pink,-.59,-4.046,-.114,.568,.197,.297)
 for(let i=0;i<3;i++)rb(fork,nacre,1.004,.062,.041,.023,-.584,-3.758-i*.123,.024)
 const est=group(g,.681,-4.585,.116)
 const stomach=mat(0xe66b6a,.426,.0)
 ball(est,stomach,-.281,-.589,.072,.835,1.248,.564).rotation.z=-.281
 ball(est,stomach,.087,-.185,.04,.687,.706,.473)
 tube(est,stomach,[[-.498,-1.357,.052],[-1.136,-1.437,.044],[-1.612,-1.145,.035],[-2.013,-1.364,.031],[-2.009,-2.067,.062]],.325)
 return (t,shot)=>{
  const swallow=E(t,at[12]+1.451,at[12]+3.087)*(1-E(t,at[13]+.581,at[13]+1.318))
  const zoom=E(t,at[12]-.13,at[12]+1.369)-E(t,at[13]-.056,at[13]+.992)
  const ok=E(t,at[13]+.189,at[14]-.324)
  const backUp=E(t,at[14]-.164,at[14]+.521)
  const f=ok*(1-backUp)
  const error=E(t,at[15]-.161,at[16]+.14)
  const cough=E(t,at[17]-.124,at[18]+.069)
  ep.rotation.z=-1.466*swallow+.043*cos(t*3.)
  ling.scale.y=.477+.139*swallow
  let w=t<at[14]-.1?path.getPointAt(.167+.137*E(t,at[11]-.19,at[12]+1.207)+.414*E(t,at[13]-.603,at[13]+1.297)+.282*E(t,at[13]+1.29,at[14]-.344)):errado.getPointAt(.104+.219*backUp+.583*error-.134*cough)
  gota.position.copy(w);gota.rotation.set(.179*sin(t*3.),1.032*cos(.623*t),.65*sin(3.427*t))
  gota.scale.setScalar(.217*(1-E(ok,.893,1)*(1-backUp)))
  b.uniforms.t.value=t
  for(let [i,o] of flow.entries()){
    const a=(i/flow.length+4+t*.419-2.127*cough)%1
    o.position.copy(via.getPointAt(a))
    o.visible=(t<at[12]+.546||t>=at[17]-.06)&&a<.975
    o.scale.y=(.092+.044*abs(sin(t*3.22)))*(1+.5*cough)
  }
  shot(-.09+.132*sin(t*.77),.075*cos(t*1.082),4.879-1.768*zoom-.677*f-1.813*error,V(-.685+.638*f+.161*error,.491-.39*zoom-5.803*f-2.804*error+.702*cough,.26),.034*sin(t))
  return {titulo:t<at[12]?'AR E COMIDA':t<at[13]?'EPIGLOTE':t<at[14]?f<.63?'ESÔFAGO':'ESTÔMAGO':t<at[15]?'E SE ENTRAR AQUI?':t<at[16]?'TRAQUEIA':t<at[17]?'BRONCOASPIRAÇÃO':'TOSSE',
  pintar(c,camera){
   if(zoom>.75){const [x,y]=local(tampa,camera);flecha(c,x+81,y+49,3.783,.83+.072*sin(8*t))}
  }}
 }
}
export function tosse(s){
 const act=menino(s)
 return (t,shot)=>{
  const calm=t>at[40]-.217, u=calm?2.459+.273*sin(t*2.451):.034+(t-at[18])*.577
  act(u,(a,h,w,v,r)=>shot(a+.087*sin(t*1.31),h,w+.322+.31*cos(t*.794),v,r))
  return {titulo:calm?'COMA SENTADO':'TOSSE FORTE?',sub:calm?'Sempre com um adulto':'Incentive a tossir',legendaY:1501}
 }
}
tosse.sombras=true
export function dedo(s){
 const b=bg(s),hand=group(s),pele=mat(0xc67548),nail=mat(0xf4b08a)
 ball(hand,pele,0,-.594,0,.895,.959,.31)
 for(let i=0;i<4;i++){
  const x=-.656+.424*i,y=i?.339:1.02
  const f=group(hand,x,y,0);f.rotation.z=.136-.074*i
  ball(f,pele,0,0,0,.237,i? .714:1.283,.23)
  ball(f,nail,0,i?.464:.979,.128,.156,.219,.079)
 }
 ball(hand,pele,-1.145,-.626,-.04,.381,.905,.295).rotation.z=.73
 cyl(hand,pele,.658,2.94,0,-2.613,-.045,.728)
 return (t,shot)=>{
  b.uniforms.t.value=t
  const p=E(t,at[19]-.084,at[19]+.63)
  hand.rotation.set(.113,-.155+.233*sin(t*1.922),-.276)
  hand.position.y=-.65+.464*p
  shot(.086*sin(t),.017,5.11+.362*cos(1.816*t),V(0,.21,0))
  return {titulo:'NÃO PROCURE',sub:'com o dedo',pintar:c=>ban(c,p,539,904,356)}
 }
}
export function socorro(s){
 const act=ajuda(s)
 return(t,shot)=>{
  act(t,(a,b,w,v,r)=>shot(a,b,w+.395-.344*E(t,at[20],at[21]+.744),v,r))
  return {titulo:t<at[21]?'EMERGÊNCIA':'SAMU 192',sub:t<at[21]?'Aja agora':'Ouça a equipe'}
 }
}
// Visão endoscópica do lúmen, com relevo dos anéis da parede.
export function tunel(s){
 s.background=new T.Color(0x370d18)
 const rnd=random(38),g=group(s)
 const ep=mat(0xffffff,.36,.01,{side:T.DoubleSide,vertexColors:true})
 const wall=grid(g,ep,166,68,(u,v)=>{
  const a=2*PI*v,z=14.2-u*23.46
  const radius=1.295+.058*sin(z*7.123+.13*sin(4*a)+.13*cos(7*a+z))
  return [radius*cos(a),radius*sin(a),z]
 })
 const cols=[]
 for(let j=0;j<=166;j++)for(let k=0;k<=68;k++){
   const u=j/166,a=k*PI/34,z=14.2-u*23.46
   const col=new T.Color(0x7e181e).lerp(new T.Color(0xd4654c),.533+.149*sin(z*7.12)+.056*sin(22*a+.23*z)+.247*rnd())
   cols.push(...col.multiplyScalar(.09+.91*E(z,-5,1)).toArray())
 }
 wall.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 const shade=mat(0xce4041,.41,.0),rim=[]
 for(let j=0;j<30;j++){
  const a=j*PI/15
  const o=ball(g,shade,cos(a)*1.413,sin(a)*1.413,.211,.462,.453,.601)
  rim.push([o,a])
 }
 const foco=new T.PointLight(0xffcbaa,9,5.94,2)
 g.add(foco)
 const grao=milho(g,0,0,.12,.916)
 const steel=mat(0xa6c1cb,.233,.718)
 const pincel=group(s)
 cyl(pincel,steel,.14,5.2,0,-2.58,.33)
 cyl(pincel,mat(0x407687,.29,.51),.2,.63,0,-.292,.328)
 const jaws=[]
 for(let k of [-1,1]){
   const j=group(pincel,0,0,.33)
   const path=[[0,0,0],[.534*k,.179,0],[.841*k,.577,-.042],[.837*k,.968,-.123],[.732*k,1.115,-.136]]
   tube(j,steel,path,.070,28,12)
   ball(j,steel,.732*k,1.115,-.136,.077,.108,.087)
   jaws.push([j,k])
 }
 cyl(pincel,steel,.17,.383,0,0,.33).rotation.x=PI*.5
 return(t,shot)=>{
  let exam=t>=at[36]-.13
  let u=exam?E(t,at[36]-.06,at[37]+.126):E(t,at[22]-.05,at[25])
  let swollen=exam?.52:E(t,at[23]-.155,at[24]+.742)
  let grasp=E(t,at[38]+.04,at[38]+1.621),close=E(t,at[38]+1.416,at[38]+2.135),out=E(t,at[38]+2.255,at[39]-.044)
  for(let [o,a] of rim){
   const r=1.73-.361*swollen+.037*sin(3*a+t*4.1)
   o.position.set(r*cos(a),r*sin(a),.171+.223*cos(a*4.1))
  }
  shade.color.set(0xdb6654).lerp(new T.Color(0xbc1324),swollen)
  const z=out*2.391
  grao.position.set(-.15*out,-4.338*out*out,.12+z)
  grao.rotation.set(.23+out*.17,.16+.46*out,.24)
  pincel.visible=exam&&grasp>.001
  pincel.position.set(-.15*out,-2.87+grasp*1.971-4.338*out*out,.145+z)
  for(let [j,k] of jaws)j.rotation.z=k*(-.259+.289*close)
  foco.position.set(.246*cos(t),.144*sin(t*2),1.877+1.296*(1-u)+z*.781)
  const d=exam?13.121-4.121*u:10.27-1.913*u
  shot(.068*sin(t*1.274),.067*sin(t*1.733),d*.319,V(-.09*cos(t*2),.084*sin(2.611*t),.167),.148*sin(t*1.443))
  let title=exam?(t<at[37]-.064?'VISTA INTERNA':t<at[38]-.05?'ACHOU?':'RETIRADA'):t<at[23]-.07?'E SE FICAR AQUI?':t<at[24]-.05?'INFLAMAÇÃO':'PODE DAR CHIADO'
  return {titulo:title}
 }
}
export function orgaos(s){
 const b=bg(s),g=group(s),m=mat(0xf08069)
 let p=[pulmao(g,-1),pulmao(g,1)]
 let traq=[[[0,2.984,0],[0,.742,.034],[0,.12,.079]],...[-1,1].map(k=>[[0,.352,.077],[k*.241,-.1,.18],[k*.768,-.628,.404],[k*1.422,-1.226,.285]])]
 for(let [i,v] of traq.entries()){
  let r=i===0?.309:.217
  tube(g,m,v,r)
  let c=curva(v)
  for(let j=0;j<(i?6:12);j++){
   const u=(j+.69)/(i?6:12),o=c.getPointAt(u),tan=c.getTangentAt(u)
   const anel=mesh(g,new T.TorusGeometry(r,.034,7,24),creme,...o.toArray())
   anel.quaternion.setFromUnitVectors(V(0,0,1),tan)
  }
 }
 const r=random(268),pontos=[]
 const ardor=basic(0xffb25a,{transparent:true,opacity:.342,depthWrite:false,blending:T.AdditiveBlending})
 for(let k=0;k<14;k++){
  const x=-1.671+(r()-.5)*.941,y=-1.39+(r()-.5)*.74
  pontos.push(ball(g,ardor,x,y,.158,.154))
 }
 return (t,shot)=>{
  const u=E(t,at[26]-.227,at[27]),k=t-at[25]
  for(let [j,o] of pontos.entries())o.scale.setScalar(.221*(1-.84*u)*(.883+.132*cos(k*4+j)))
  ardor.opacity=.34*(1-u)
  for(let [j,o] of p.entries())o.scale.setScalar(.981+.041*sin(k*3.12+j*.2))
  b.uniforms.t.value=t;g.rotation.y=.214*sin(k*.944)
  shot(.17*sin(.736*k),.104*cos(k),4.275+1.932*u+.282*sin(k*1.2),V(-1.293*(1-u),-.308+.564*u,.11),.06*cos(k))
  return {titulo:t<at[26]-.075?'RISCO DE PNEUMONIA':null}
 }
}
export function raio(s){
 const b=bg(s),g=group(s),edge=mat(0x18405f,.5,.22)
 rb(g,edge,5.35,5.888,.258,.126,0,0,-.199)
 rb(g,basic(0x235275),5.176,5.702,.107,.053,0,0,-.093)
 const bone=basic(0x8ac7e7,{transparent:true,opacity:.313,depthWrite:false,blending:T.AdditiveBlending})
 const lungs=[],color=0x071d37
 for(let k of [-1,1]){
  let L=ball(g,basic(color),1.088*k,.012,-.013,.904,2.27,.079)
  L.rotation.z=k*.111;lungs.push(L)
  for(let i=0;i<10;i++){
    let h=1.941-.422*i,r=1.697+.303*cos(.545*(i-5))
    tube(g,bone,[[.067*k,h,.222],[.943*k,h+.12,.224],[r*k,h-.249,.208],[(r-.182)*k,h-.514,.25],[(r-.676)*k,h-.661,.22]],.061,26,9)
  }
  tube(g,bone,[[1.631*k,2.249,.266],[1.26*k,2.281,.271],[.764*k,2.189,.272],[.221*k,1.909,.298]],.093)
  tube(g,bone,[[0,.751,.326],[k*.623,.183,.345],[k*.955,-.385,.271]],.139)
  for(let j=0;j<5;j++){
   let h=.553-j*.307
   tube(g,bone,[[k*.623,h,.337],[1.144*k,h+.058*cos(j),.348],[k*(1.421+.152*sin(j)),h-.321+.642*cos(j),.426]],.028)
  }
 }
 for(let j=0;j<17;j++)rb(g,bone,.388,.199,.059,.023,.014*cos(j),2.36-j*.302,.111)
 ball(g,bone,.341,-.911,.248,.788,1.171,.162).rotation.z=.37
 const overlay=basic(0x40bffe,{transparent:true,opacity:.567,blending:T.AdditiveBlending})
 const scan=rb(g,overlay,5.12,.044,.023,.005,0,2.6,.61)
 sign(g,.51,.333,-2.19,2.487,.28,'D','#cff7ff')
 
 return(t,shot)=>{
  b.uniforms.t.value=t
  const a=t-at[28],u=E(t,at[31]-.137,at[31]+.563)-E(t,at[32]-.225,at[32]+.203),back=E(t,at[32]-.1,at[33])
  const pulse=E(t,at[30]-.57,at[31]-.157)
  g.rotation.y=.231*sin(a*1.103)
  scan.position.y=2.66-5.32*E(a,.053,2.323)
  overlay.opacity=.709*(1-E(a,1.947,2.328))
  lungs[0].material.color.set(0x020e22).lerp(new T.Color(color),back)
  lungs[0].scale.x=.938+.137*(1-back)
  shot(.02*sin(2*a),.067*cos(a),7.357-.273*pulse-.151*u+.23*back,V(-.174*u,-.059,.026),.035*cos(a*.931))
  return {titulo:t<at[29]-.08?'CADÊ O MILHO?':t<at[30]-.067?'NÃO ACHOU?':t<at[31]-.051?'PODE NÃO APARECER':t<at[32]-.05?'AR PRESO':'PARECE NORMAL?',pintar:(c,cam)=>{
   if(u>.004){let [x,y]=local(lungs[0],cam);flecha(c,x+38,y-34,2.29,u*(1+.073*sin(6*t)))}
  }}
 }
}
export function hora(s){
 const b=bg(s),g=group(s)
 for(let [r,h,z,m] of [[1.399,.324,0,coral],[1.263,.117,.167,creme]]){
   const obj=cyl(g,m,r,h,0,0,z,r,72);obj.rotation.x=PI*.5
 }
 const dark=mat(mar)
 for(let j=0;j<12;j++)rb(g,dark,.079,.18,.082,.035,sin(j*PI/6)*1.066,cos(j*PI/6)*1.066,.237).rotation.z=-j*PI/6
 const needles=[]
 for(let i of [0,1]){
  const n=group(g,0,0,.317+.047*i);needles.push(n)
  rb(n,i?coral:dark,.095,.761+i*.32,.065,.021,0,.338+.16*i,0)
 }
 ball(g,coral,0,0,.477,.131)
 const grain=milho(s,0,0,.5,.962)
 return(t,shot)=>{
  const x=t-at[33],u=E(x,.036,1.371)
  b.uniforms.t.value=t
  needles[0].rotation.z=-1.966-.148*x;needles[1].rotation.z=-.929-2.649*x
  g.position.set(.655+.412*u,.218*u,-.21)
  g.rotation.set(.156*sin(t),-.32+.176*u,.072)
  grain.position.set(-1.14-.094*u,-.085*cos(3*x),.134)
  grain.rotation.set(.171,.28+x*2.041,.24-.38*u)
  shot(.024*sin(t),0,5.966-.592*u,V(0,.158,0))
  return {titulo:'CONTE À EQUIPE',sub:x<1.957?'O que comeu?':'Que horas foi?'}
 }
}
export function camera(s){
 const b=bg(s),g=group(s)
 const steel=mat(0xa0c6d8,.213,.54),preto=mat(0x111b2a,.331,.264)
 function disc(x,y,z,r,d,m){cyl(g,m,r,d,x,y,z,r,64).rotation.x=PI*.5}
 disc(0,0,-6,.994,12,steel)
 disc(0,0,.078,.972,.274,preto)
 disc(0,0,.179,.923,.139,steel)
 disc(-.091,.253,.257,.457,.08,preto)
 disc(-.091,.253,.283,.371,.062,mat(0x035979,.13,.472))
 ball(g,basic(0xa0edff),-.166,.372,.324,.083)
 disc(.117,-.459,.253,.286,.043,preto)
 for(let k of [-1,1])disc(.697*k,-.081,.254,.144,.052,basic(0xffedab))
 return (t,shot)=>{
  let a=t-at[34],x=E(a,.092,4.454)
  g.rotation.set(-.271-.07*sin(a),-.622+.566*x,.115*sin(a))
  b.uniforms.t.value=t
  shot(.029,-.02,4.813-3.104*x,V(.314-.434*x,.115,.112))
  return {titulo:a<1.42?'COMO TIRAR?':'BRONCOSCOPIA'}
 }
}
export function secos(s){
 const b=bg(s),rng=random(472),pop=group(s),nuts=group(s),roasted=mat(0xc67738,.627,0),creamy=mat(0xffebb2,.772,.005)
 const p=ball(pop,creamy,0,0,0,.636,.747,.593)
 for(let j=0;j<16;j++){
   let a=2.4*j,r=.29+.22*rng(),x=cos(a)*.53,y=(rng()-.5)*1.171,z=.42*sin(a)
   const b=ball(pop,j%4?creme:creamy,x,y,z,r,r*.79,r*1.34)
   let pos=b.geometry.attributes.position
   for(let k=0;k<pos.count;k++){
      let u=pos.getX(k),v=pos.getY(k),w=pos.getZ(k)
      let d=1+.063*cos(6*u)*sin(v*12+w*5)+.121*sin(8*w)*cos(6*v)
      pos.setXYZ(k,u*d,v*d,w*d)
   }
   b.geometry.computeVertexNormals()
 }
 ball(pop,roasted,0,-.35,.696,.412,.346,.337)
 for(let k of [-1,1]){
  const skin=ball(nuts,roasted,k*.274,0,0,.341,1.038,.386)
  skin.rotation.z=.083*k
  const pos=skin.geometry.attributes.position
  for(let j=0;j<pos.count;j++){
   let x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
   const d=1+.022*cos(z*14+x*11)*sin(y*8)
   pos.setXYZ(j,x*d,y,z*d)
  }
  skin.geometry.computeVertexNormals()
 }
 tube(nuts,creamy,[[.022,-.715,.208],[0,.03,.263],[.021,.814,.235]],.036)
 return(t,shot)=>{
  b.uniforms.t.value=t
  const age=t-at[41],p=E(age,.343,.988)
  pop.position.x=-.061-.986*p
  pop.rotation.set(-.19*sin(t*2),.601*age-.967,.628*sin(t))
  nuts.position.set(3.7-2.649*p,1-p,0)
  nuts.rotation.set(.122,cos(t*2.91)*.762,.355*sin(t))
  shot(.069*cos(t),.097*sin(t),3.664+1.702*p,V(.035,.082,0))
  return {titulo:'CRIANÇAS PEQUENAS',sub:'Evite oferecer',pintar:c=>ban(c,E(age,1.49,1.941),548,977,431)}
 }
}
export function uva(s){
 const b=bg(s),g=group(s),rox=mat(0x711c5e,.383,.079,{side:T.DoubleSide}),polpa=mat(0xf4b09b,.283,.001,{side:T.DoubleSide})
 const pieces=[]
 for(let j=0;j<4;j++){
  const piece=group(g)
  const a0=j*PI/2
  const surf=(a,v,k)=>[1.042*k*cos(a)*sin(PI*v),1.418*cos(PI*v),1.042*k*sin(a)*sin(PI*v)]
  grid(piece,rox,31,59,(u,v)=>surf(a0+u*PI/2,v,1))
  for(let a of [a0,a0+PI/2]){
    const cut=grid(piece,polpa,26,54,(u,v)=>surf(a,v,u)),cols=[]
    for(let x=0;x<=26;x++)for(let y=0;y<=54;y++){
      let c=new T.Color(0xffe7a4).lerp(new T.Color(0xf7b2af),x/26)
      c.multiplyScalar(.882+.104*sin(y*.43)*cos(.73*x)+.039*cos(y*2.3+x*8))
      cols.push(...c.toArray())
    }
    cut.material=mat(0xffffff,.419,.021,{side:T.DoubleSide,vertexColors:true})
    cut.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  }
  pieces.push([piece,a0])
 }
 return(t,shot)=>{
  b.uniforms.t.value=t
  const x=t-at[42],u=E(x,.807,1.482),v=E(x,1.384,2.586)
  for(let [p,a] of pieces){
    const fx=cos(a+PI/4),fy=sin(a+PI/4)
    p.position.set(fx*1.056*u,-.037*fy*v,fy*1.225*v)
    p.rotation.set(-fy*.019*v,-fx*fy*.153*v,-fx*.044*u)
  }
  g.rotation.set(-.201+1.52*v,.162+.114*v,-.11+.121*sin(t))
  shot(.121*sin(t*1.447),.045,3.428+2.372*u+.218*v,V(0,0,0))
  return {titulo:v<.12?'E A UVA?':'EM QUATRO',sub:u<.326?'':'No comprimento'}
 }
}
export function busca(s){
 const act=upa(s)
 return(t,shot)=>{
  act(13.423+2.382*cl((t-at[45])/(at[46]-at[45])),shot)
  return {titulo:'SUSPEITA DE ASPIRAÇÃO?',sub:'Procure ajuda agora'}
 }
}
busca.sombras=true
export function final(s){
 const act=menino(s)
 return(t,shot)=>{
  act(2.143+.181*sin(2*t),(a,b,w,v,r)=>shot(a,b,w+.131*cos(t*2.332),v,r))
  return {titulo:'QUEM CUIDA COM VOCÊ?',legendaY:1501}
 }
}
final.sombras=true
