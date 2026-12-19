// Cenário de praia. Cadeira dobrável de lona, camisa UV, palha trançada,
// óculos, conchas e o tubo sobre a areia compartilham luz e sombras.
import {T,V,PI,sin,cos,mix,E,abs,exp,random,mesh,mat,basic,rb,group,ball,tube,grid,cyl,rod} from './kit.js'
import {perfil,tecido,anel,lathe,tela} from './materiais.js'
import {guardaSol} from './guarda.js'
import {mar} from './paisagem.js'
import {bisnaga} from './produtos.js'
import {at} from './falas.js'
const tau=2*PI
function areia(s){
 const rnd=random(335),map=tela(768,768,(ctx,w,h)=>{
  const p=ctx.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=4*(w*y+x),j=(rnd()-.5)*38+5*cos(.016*x+.053*y+.78*sin(.024*x))
   p.data[i]=221+j;p.data[i+1]=177+j;p.data[i+2]=124+j;p.data[i+3]=255
  }
  ctx.putImageData(p,0,0)
  for(let i=0;i<870;i++){
   const x=rnd()*w,y=rnd()*h
   ctx.fillStyle=rnd()>.3?'#9f654435':'#fdf3ca9b'
   ctx.beginPath();ctx.ellipse(x,y,rnd()*1.743+1.1,.972,rnd()*PI,0,tau);ctx.fill()
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(4,3)
 const m=mat(0xfbf0d6,.883,.014,{map,bumpMap:map,bumpScale:.018,side:T.DoubleSide})
 grid(s,m,90,58,(u,v)=>{
  const x=19*u-9.5,z=8.92-11.863*v+.163*sin(2.623*x)+.317*sin(.814*x)
  return [x,-1.73+.018*sin(4.83*x+2.743*z)+.012*sin(7.563*x)*cos(z*3.476),z]
 })
 const tonos=[0xeca75a,0x955546,0xffefbf,0xeab375].map(c=>mat(c,.688,.012))
 for(let j=0;j<117;j++){
  const r=rnd()**2*.021+.01
  const q=mesh(s,new T.DodecahedronGeometry(r,0),tonos[j%4],(rnd()-.5)*7,-1.72+r*.258,(rnd()-.5)*5.543)
  q.scale.y=.537;q.rotation.y=rnd()*tau
 }
}
function concha(g,x,y,z,r,cor,a){
 const m=mat(cor,.358,.076,{side:T.DoubleSide}),o=group(g,x,y,z)
 grid(o,m,37,71,(u,v)=>{
  const p=(v-.5)*1.94,w=(.12+.88*u)*(1+.022*cos(v*57))
  return [r*w*sin(p),r*(.262*sin(u*PI)*cos(p)+.071*u+.021*cos(v*57)),r*w*cos(p)]
 })
 o.rotation.y=a;return o
}
function cadeira(s){
 const q=group(s),madeira=mat(0xb47038,.534,.022),aresta=mat(0x764328,.592,.124),metal=mat(0x969794,.353,.788)
 const fmt=(p,f)=>[f*.748,p[0],p[1]]
 const tarja=[tecido(0xffedd6,.63,1.3),tecido(0x14878e,.74,1.3)]
 const curva=new T.CatmullRomCurve3([[0,1.863,-.651],[0,1.359,-.462],[0,.733,-.133],[0,.446,.268],[0,.524,.688]].map(p=>V(...p)))
 for(let n=0;n<11;n++)grid(q,tarja[n%2],3,48,(u,v)=>{
  const x=1.364*((n+u)/11-.5),p=curva.getPoint(v)
  return [x,p.y-.062*(1-abs(x*1.46))*sin(PI*v)-.018*sin(PI*u)*sin(PI*v),p.z]
 })
 for(let k of [-1,1]){
  for(const [p,r] of [[[-.037,.659],[1.926,-.673]],[[-.041,-.642],[.951,.483]]]){
   const t=rb(q,madeira,.098,1,.113,.025,0,0,0)
   rod(t,V(...fmt(p,k)),V(...fmt(r,k)))
  }
  for(const [y,z] of [[1.818,-.618],[.556,.224],[.905,.435],[.068,.596]]){
   cyl(q,metal,.036,.113,.761*k,y,z).rotation.z=PI/2
  }
  rb(q,madeira,.178,.099,1.022,.041,.759*k,.967,.134)
  tube(q,aresta,[[.721*k,.542,.67],[.721*k,.489,.329],[.721*k,.746,-.126],[.721*k,1.898,-.653]],.016)
 }
 for(const [y,z] of [[.531,.679],[1.842,-.621],[.103,-.489]]){
  cyl(q,madeira,.051,1.521,0,y,z).rotation.z=PI/2
 }
 return q
}
function camisa(parent){
 const q=group(parent,-.086,1.869,-.608),m=tecido(0x0c5b7c,.993,1.316),f=tecido(0x117991,.744,.954),btn=mat(0xffebc8,.277,.257),fio=mat(0x76d9d6,.559)
 // Dobras se acomodam na barra superior e descem acompanhando o encosto.
 function pano(x,t){
  const u=t*t*(3-2*t),w=.443+.103*exp(-((t-.09)**2)*54)-.03*sin(3.11*t)
  return [x*w+sin(3.27*t)*.077,-1.272*t-.057*(1-x*x)*t+.031*sin(x*7.212+1.01)*t,.154+.639*t+.059*t*sin(x*10+1.71*t)-.073*x*x]
 }
 grid(q,m,44,47,(u,v)=>pano(2*u-1,v))
 grid(q,f,38,17,(u,v)=>{
  const [x,y,z]=pano(2*u-1,0)
  return [x,y+.059*sin(v*PI),z-.261*v]
 })
 for(let k of [-1,1]){
  grid(q,f,24,54,(u,v)=>{
   const a=u*tau,t=v
   const w=.179-.053*v
   return [k*(.45+.39*E(t,-.12,.46)+.041*sin(t*4))+w*cos(a),-.072-t*1.293+.051*cos(a)*k,.086+.442*t+w*sin(a)+.026*sin(t*34)]
  })
  grid(q,m,20,4,(u,v)=>[.812*k+.135*cos(tau*u),-1.289-.136*v+.036*cos(tau*u)*k,.542+.128*sin(tau*u)])
  for(let j=0;j<2;j++)tube(q,fio,perfil(25,t=>[.812*k+.136*cos(tau*t),-1.308-.081*j+.036*cos(tau*t)*k,.542+.135*sin(tau*t)]),.009,37,4)
  grid(q,tecido(0x124d68,.31,.28),14,10,(u,v)=>[k*(.257*u+.059+.096*v*(1-u)),-.002-.308*v*(1-u*.432)+.063*u,.205+.096*v+.064*sin(PI*v)])
 }
 tube(q,fio,perfil(24,u=>pano(0,u)),.019,44,7)
 for(let j=0;j<5;j++){
  let [x,y,z]=pano(0,.21+j*.168)
  ball(q,btn,x,y,z+.018,.031,.033,.016)
 }
 tube(q,fio,perfil(26,t=>pano(2*t-1,.964)),.011,38,5)
 grid(q,f,13,9,(u,v)=>{
  const [x,y,z]=pano(.317+.476*u,.249+.208*v)
  return [x,y-.023*sin(PI*u)*v,z+.028+.017*sin(u*PI)]
 })
 const cuello=tube(q,m,perfil(24,t=>[.28*cos(PI*t),.032+.083*sin(t*PI),.136-.125*sin(t*PI)]),.046,29,7)
 return q
}
function chapeu(s){
 const g=group(s),palha=tecido(0xd99e54,1.31,1,'tranca',.671),clara=tecido(0xf4c475,2,1,'tranca'),azul=tecido(0x133b55,1,.376),fio=mat(0xd2954f,.791,.042)
 const perfilAba=(r,a,h=0)=>[r*cos(a),.046+.081*r*r*sin(2*a+.81)+.083*r*r+h,.927*r*sin(a)]
 grid(g,clara,35,114,(u,v)=>perfilAba(.384+.702*u,tau*v))
 for(let i=0;i<33;i++){
  const r=.471+i*.019
  tube(g,i%4===0?palha:fio,perfil(89,v=>perfilAba(r,v*tau,.0037*sin(91*v))),.0061,91,5)
 }
 tube(g,palha,perfil(104,v=>perfilAba(1.088,v*tau)),.027,128,8)
 const top=lathe(g,palha,[[.01,.071],[.526,.072],[.527,.173],[.481,.501],[.461,.563],[.429,.611],[.366,.622],[.227,.571],[.01,.557]])
 top.scale.z=.93
 const band=lathe(g,azul,[[.526,.157],[.527,.171],[.511,.31],[.502,.325]])
 band.scale.z=.93
 for(let j of [0,1]){
  const a=anel(g,clara,0,.183+j*.106,0,.531-j*.019,.008)
  a.rotation.x=PI/2;a.scale.y=.93
 }
 for(let j=0;j<7;j++){
  const a=tau*j/7
  ball(g,mat(0xffe9c5),.215+.064*sin(a),.249+.064*cos(a),.461,.031,.059,.021).rotation.z=-a
 }
 ball(g,mat(0xe48d27),.215,.249,.481,.038)
 return g
}
function oculos(s){
 const g=group(s),cor=mat(0xc6531f,.241,.233),lente=mat(0x123650,.133,.751),alma=mat(0xfad581,.257,.811)
 for(let k of [-1,1]){
  const borda=t=>[k*.312+.279*cos(t)*(1+.132*sin(t)),.229*sin(t)+.032*cos(t)*k,.073+.019*cos(2*t)]
  tube(g,cor,perfil(70,t=>borda(t*tau)),.033,74,9)
  grid(g,lente,14,52,(u,v)=>{
   const [x,y,z]=borda(v*tau)
   return [mix(k*.312,x,u),y*u,z+.046*(1-u*u)]
  }).material.side=T.DoubleSide
  tube(g,cor,[[.575*k,.053,.089],[.599*k,.079,-.187],[.556*k,.025,-.593],[.493*k,-.053,-.795]],.027)
  ball(g,alma,.574*k,.092,.089,.022)
 }
 tube(g,cor,[[-.062,.096,.087],[0,.124,.093],[.062,.096,.087]],.027)
 return g
}
export function praia(s){
 const bg=mar(s)
 areia(s)
 const textura=tela(128,128,c=>{
   const grad=c.createRadialGradient(64,64,0,64,64,64)
   for(let [f,a] of [[0,.856],[.39,.68],[.724,.31],[1,0]])grad.addColorStop(f,'rgba(48,28,48,'+a+')')
   c.fillStyle=grad;c.fillRect(0,0,128,128)
 })
 function sombra(x,y,z,w,h,d){
  const q=mesh(s,new T.PlaneGeometry(w,h),basic(0xffffff,{map:textura,transparent:true,opacity:d,depthWrite:false}),x,y,z)
  q.rotation.x=-PI/2
 }
 sombra(-1.043,-1.682,-.881,5.732,3.121,.671)
 sombra(.097,-1.628,1.093,2.621,2.263,.719)
 sombra(1.407,-1.641,.725,1.586,1.058,.756)
 sombra(-1.647,-1.619,1.495,1.337,1.192,.543)
 sombra(-1.987,-1.691,.116,1.159,.671,.551)
 const sombrinha=guardaSol(s,1.513)
 sombrinha.position.set(-1.595,1.984,-1.645)
 sombrinha.scale.setScalar(2.576)
 sombrinha.rotation.set(.108,.127,.074)
 const q=cadeira(s);q.position.set(-.861,-1.738,-.531);q.scale.setScalar(1.339);q.rotation.y=.241
 const roupa=camisa(q)
 const hat=chapeu(s)
 hat.position.set(.062,-1.659,1.131);hat.rotation.set(.081,-.218,-.113);hat.scale.setScalar(1.166)
 const glasses=oculos(s);glasses.position.set(-1.63,-1.451,1.731);glasses.rotation.set(-.258,.499,-.009)
 const protetor=bisnaga(s)
 protetor.position.set(1.394,-.608,.718);protetor.rotation.set(.037,-.271,-.107);protetor.scale.setScalar(.845)
 const toalha=tecido(0xe54a3c,1,1)
 const toal=group(s,-.063,-1.701,1.237);toal.rotation.y=-.241
 const listras=[tecido(0xffeabc,.211,1),toalha]
 for(let j=0;j<17;j++)grid(toal,listras[j%2],28,6,(u,v)=>{
  const x=(u-.5)*3.515,z=((j+v)/17-.5)*1.961
  return [x,.014+.017*cos(7*x+5*z)+.004*sin(18*z+3*x),z]
 })
 const borda=mat(0xffdfae,.691)
 for(let i=0;i<29;i++)for(let k of [-1,1]){
  const z=i*.063-.852
  tube(toal,borda,[[1.751*k,0,z],[1.825*k,.008,z+.009],[1.92*k,.012,z+.025*sin(8*i)]],.009,5,4)
 }
 concha(s,1.916,-1.701,1.855,.356,0xf9ac82,.673);concha(s,1.72,-1.703,2.123,.267,0xfeebbd,-.934)
 concha(s,-2.344,-1.706,1.277,.391,0xfac38c,.324)
 return(t,shot)=>{
  const a=t-at[26],produto=t>=at[27]-.061
  const v=E(a,.19,2.811),mais=E(t,at[27]-.047,at[28]-.066)
  bg.hora(t)
  sombrinha.rotation.y=.171+.034*sin(2.1*a)
  roupa.rotation.z=-.062+.014*cos(2.1*a)
  if(!produto){
   shot(-.354+.626*v,.122+.244*v,5.467+.389*v,V(-.468+.491*v,.433-1.025*v,-.167+.383*v),-.018*cos(a))
  }else{
   shot(-.382+.368*mais,.245-.172*mais,3.428-.641*mais,V(1.386,-.546,.725),.051-.074*mais)
  }
  return {titulo:produto?'AMPLO ESPECTRO':a<1.698?'SOMBRA':a<2.361?'ROUPA':'CHAPÉU DE ABA LARGA',sub:produto?'FPS 30 OU MAIS':'',tituloTam:82,legendaY:1461,desfoque:produto?2.273:1.043,exposicao:.891,oclusao:1.517}
 }
}
praia.sombras=true
