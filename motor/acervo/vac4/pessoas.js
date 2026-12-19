// Personagens de corpo inteiro. A origem de cada ator é o piso sob o quadril.
import {T,V,PI,sin,cos,mix,E,cl,min,max,abs,sqrt,exp,mesh,mat,basic,rb,group,ball,grid,tube,cyl,random} from './kit.js'
import {cabeca} from './retrato.js'
const ivory=mat(0xfff6e2,.63,0),ink=mat(0x182038,.45,.18),metal=mat(0xc1d5dd,.23,.64),coral=mat(0xe5553a),gold=mat(0xe3a445,.27,.5)
const mini=new T.SphereGeometry(1,18,11)
export function dot(g,m,x,y,z,rx,ry=rx,rz=rx){
 const a=mesh(g,mini,m,x,y,z);a.scale.set(rx,ry,rz);return a
}
// Perfis irregulares de tecido e anatomia, com dobras longitudinais discretas.
export function perfil(g,m,p,onda=0,n=36){
 const cr=new T.CatmullRomCurve3(p.map(([y,x,z])=>V(y,x,z)))
 const dz=new T.CatmullRomCurve3(p.map(([y,x,z,w=0],i)=>V(w,i,0)))
 return grid(g,m,n,p.length*4,(v,u)=>{
  const {x:y,y:rx,z:rz}=cr.getPoint(u),a=PI*2*v
  let d=1+onda*(.72*sin(9*a+1.3*u)+.28*cos(22*a-2*u))*sin(PI*u)
  return [d*rx*sin(a),y,d*rz*cos(a)+dz.getPoint(u).x]
 })
}
const ring=(g,m,x,y,z,w,d,h)=>tube(g,m,Array.from({length:49},(_,i)=>[x+w*sin(i*PI/24),y,z+d*cos(i*PI/24)]),h,48,7)
let trama
function pano(c){
 if(!trama){
  const r=random(51),data=new Uint8Array(256*256*4)
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
   let k=(i+j*256)*4,v=230+14*r()+6*sin(i*PI/2)*cos(j*PI/2)+3*sin((i+j)*PI/4)
   data[k]=data[k+1]=data[k+2]=v;data[k+3]=255
  }
  trama=new T.DataTexture(data,256,256)
  trama.wrapS=trama.wrapT=T.RepeatWrapping;trama.repeat.set(2,1.6);trama.magFilter=T.LinearFilter;trama.minFilter=T.LinearMipMapLinearFilter;trama.generateMipmaps=true;trama.needsUpdate=true
 }
 return mat(c,.775,.017,{map:trama,bumpMap:trama,bumpScale:.002})
}
function tenis(s,cor,k){
 const g=group(s),couro=mat(0xfff9e9,.511,.07),sola=mat(0xc9baa3)
 const sap=(m,p)=>grid(g,m,32,52,(v,u)=>{
  const cr=new T.CatmullRomCurve3(p.map(([y,rx,x])=>V(y,rx,x)))
  let {x:y,y:rx,z:rz}=cr.getPoint(u),a=PI*2*v
  return [rx*sin(a)*(1+.103*cos(a)),y,.111+rz*cos(a)]
 })
 sap(sola,[[-.203,.001,.001],[-.201,.148,.325],[-.178,.165,.351],[-.134,.164,.341]])
 sap(couro,[[-.178,.156,.337],[-.124,.171,.356],[-.072,.156,.345],[.014,.139,.242],[.063,.117,.146],[.086,.085,.107]])
 ring(g,cor,0,-.122,.111,.168,.351,.016)
 for(let i=0;i<3;i++){
  const z=.125+i*.052,y=.065-i*.024
  tube(g,couro,[[-.086,y-.015,z],[0,y+.011,z+.007],[.086,y-.015,z]],.016,9,7)
 }
 tube(g,cor,[[k*.122,-.063,-.108],[k*.158,-.078,-.041],[k*.169,-.032,.121]],.028,11,8)
 return g
}
function perna(s,k,calca,cor){
 const hip=group(s,k*.212,0,0),joelho=group(hip,0,-.958,0)
 const pe=group(joelho,0,-.94,0)
 const solo=s.parent.parent
 const folha=document.createElement('canvas');folha.width=folha.height=128
 const ctx=folha.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#301725f7');grad.addColorStop(.381,'#371d32cd');grad.addColorStop(.672,'#2c1b3a69');grad.addColorStop(1,'#2c123000')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const escuro=basic(0xffffff,{map:new T.CanvasTexture(folha),transparent:true,depthWrite:false})
 const sombrear=mesh(solo,new T.PlaneGeometry(.604,1.271),escuro)
 sombrear.rotation.order='YXZ';sombrear.rotation.x=-PI/2
 perfil(hip,calca,[[-1.06,.026,.015],[-.993,.133,.139],[-.906,.167,.175],[-.57,.191,.184],[-.229,.222,.218],[-.041,.226,.213],[.097,.166,.158],[.126,.005,.004]],.021)
 perfil(joelho,calca,[[-.884,.119,.129],[-.837,.131,.13],[-.507,.153,.17,-.016],[-.295,.182,.186,-.019],[-.119,.162,.165],[.017,.159,.16],[.117,.084,.081],[.139,.001,.001]],.022)
 ring(joelho,calca,0,-.84,0,.121,.121,.021)
 cyl(joelho,ivory,.109,.225,0,-.86,0)
 const linha=mat(0x6f829d,.82)
 tube(hip,linha,[[k*.223,-.167,-.038],[k*.21,-.42,-.019],[k*.17,-.76,.032],[k*.164,-.931,.013]],.005,13,6)
 tube(joelho,linha,[[k*.157,-.057,.002],[k*.179,-.283,.015],[k*.131,-.809,.016]],.005,16,6)
 tenis(pe,cor,k)
 return (phase,step,altura)=>{
  // No apoio a velocidade do pé anula o avanço do corpo. A fase aérea
  // acompanha um arco contínuo e o joelho é calculado por cinemática inversa.
  const p=((phase+(k>0?.5:0))%1+1)%1,apoio=.568
  let u=cl((p-apoio)/(1-apoio)),swing=sin(PI*u)**2
  let z=step*(.5*apoio-p+E(u,0,1)),h=.203+.22*swing*min(1,step)
  const d=min(1.897,Math.hypot(altura-h,z))
  let angle=Math.atan2(z,altura-h)
  let fem=Math.acos(cl((d*d+.958**2-.94**2)/(2*d*.958)))
  let tib=Math.acos(cl((d*d+.94**2-.958**2)/(2*d*.94)))
  hip.rotation.x=-(angle+fem)
  joelho.rotation.x=fem+tib
  pe.rotation.set(angle-tib+.216*sin(PI*2*u)*swing,.048*k,0)
  const ponto=pe.localToWorld(V(0,-.2,.101))
  const ab=cl(ponto.y/.281)
  sombrear.position.set(ponto.x,.012,ponto.z)
  sombrear.rotation.y=s.parent.rotation.y+.046*k
  sombrear.scale.setScalar(1+.451*ab)
  escuro.opacity=.992-.765*ab
 }
}
function mao(s,k,skin,nail){
 const h=group(s)
 ball(h,skin,0,-.114,0,.087,.175,.122)
 for(let i=0;i<4;i++){
  const z=.081-i*.057,r=.031-i*.0011,d=[.17,.188,.169,.127][i]
  const line=[[-k*.004,-.174,z],[-k*.008,-.187-d*.419,z*1.118],[-k*.031,-.198-d*.817,z*1.168],[-k*.061,-.197-d,z*1.163]]
  tube(h,skin,line,r,9,8)
  dot(h,skin,...line[3],r)
  dot(h,nail,-k*.017,-.187-d*.877,z*1.156,.014,.027,.021).rotation.z=-.53*k
 }
 tube(h,skin,[[0,-.055,.066],[-.056*k,-.103,.106],[-.101*k,-.169,.139],[-.125*k,-.217,.134]],.042,11,8)
 dot(h,skin,-.126*k,-.219,.135,.041)
 return h
}
function braco(s,k,shirt,trim,skin,nail,med,ela){
 const a=group(s,k*(ela?.438:.491),1.126,0),e=group(a,0,-.617,0),w=group(e,0,-.556,0)
 let short=ela
 const b=short?skin:shirt
 perfil(a,shirt,[[short?-.406:-.695,short?.153:.079,short?.159:.077],[-.358,.158,.167],[-.153,ela?.173:.181,ela?.178:.191],[-.032,.171,.166],[.089,.138,.135],[.153,.071,.066],[.166,.001,.001]],.022)
 if(short){
  ring(a,trim,0,-.397,0,.16,.165,.018)
  perfil(a,skin,[[-.715,.031,.031],[-.638,.11,.107],[-.538,.126,.13],[-.32,.141,.145]])
 }else ball(a,shirt,0,-.597,0,.142,.15,.153)
 perfil(e,b,[[-.627,.041,.036],[-.553,short?.075:.098,short?.08:.109],[-.427,short?.088:.116,short?.092:.125],[-.225,short?.116:.152,short?.116:.16],[-.114,short?.116:.151,short?.113:.153],[.018,short?.103:.144,short?.106:.141],[.096,.065,.069],[.123,.001,.001]],short?0:.021)
 if(!short){
  for(let j=0;j<3;j++)ring(e,j===1?trim:shirt,0,-.48-.029*j,0,.11,.116,.02)
  tube(a,trim,[[.047*k,.139,.058],[k*.161,.055,.048],[k*.183,-.169,.041],[k*.162,-.336,.02],[k*.146,-.594,.011]],.007,15,6)
 }
 if((ela&&k<0)||(!ela&&k>0)){
  cyl(e,med?ink:gold,ela?.095:.133,.081,0,-.455,0)
  ball(e,metal,k*(ela?.083:.126),-.458,0,.041,.071,.068)
  ball(e,ink,k*(ela?.103:.143),-.458,.004,.026,.056,.057)
 }
 const h=mao(w,k,skin,nail)
 return (phase,gest,t,walk)=>{
  let sw=cos(PI*2*(phase+.046))*k*walk
  const opening=(med?k<0:k>0)?gest:0
  a.rotation.order='YXZ'
  a.rotation.set(-.034-.353*sw-.468*opening,-.066*k-.322*k*opening,k*(.115+.049*walk+.192*opening))
  e.rotation.x=-.203-.179*max(0,sw)-1.093*opening
  h.rotation.set(.083-.111*opening,-.153*k+1.269*k*opening,k*.057)
 }
}
function top(s,med,ela,shirt,trim,skin){
 const throat=group(s)
 const rib=med?.532:ela?.438:.49
 perfil(throat,shirt,[
  [med?-.423:-.073,.462,.304],[med?-.393:-.032,med?.598:ela?.51:.523,med?.385:.351],
  [.11,med?.56:ela?.471:.498,.311],[.485,rib*.91,.265],[.783,rib,.315,.033],
  [.978,rib,.313,.035],[1.156,rib*.956,.255],[1.242,rib*.796,.193],
  [1.298,.205,.152],[1.29,.084,.084]
 ],.019,48)
 cyl(s,skin,.147,.607,0,1.414,0,.188)
 ring(s,trim,0,1.284,0,.222,.171,.035)
 if(!med){
  for(let j=0;j<2;j++)ring(s,j?trim:shirt,0,.002+j*.035,0,ela?.503:.518,.349-.011*j,.013)
  if(ela){
   const couro=mat(0x663726,.47,.08)
   const path=[[-.423,1.126,-.136],[-.398,1.208,-.034],[-.361,1.244,.091],[-.274,1.117,.268],[-.073,.875,.366],[.112,.669,.323],[.296,.443,.216],[.405,.313,.143],[.46,.092,.082]]
   tube(s,couro,path,.036,27,8)
   tube(s,gold,path.map(([x,y,z])=>[x+.017,y,z+.025]),.009,22,6)
   const purse=group(s,.347,.183,.25)
   purse.rotation.set(-.112,.524,.043)
   rb(purse,couro,.411,.383,.174,.063,0,0,0)
   rb(purse,mat(0xb36332),.407,.211,.087,.041,0,.074,.073)
   dot(purse,gold,0,.009,.121,.041,.041,.021)
  }else{
   tube(s,trim,[[0,1.244,.192],[0,1.086,.319],[0,.911,.351],[0,.745,.346],[0,.41,.28],[0,.043,.36]],.015,25,7)
   for(let j=0;j<5;j++)dot(s,ivory,0,1.025-.199*j,[.353,.372,.289,.292,.314][j],.031,.032,.016)
   const patch=group(s,.261,.942,.302);patch.rotation.y=.458
   ball(patch,trim,0,0,.012,.084,.089,.012)
   ball(patch,gold,0,0,.029,.061,.066,.01)
  }
 }else{
  const scrub=pano(0x007d85)
  grid(s,scrub,25,19,(u,v)=>{
   let x=(u-.5)*(.512*v+.063),y=.574+v*.701
   return [x,y,.326+.053*sin(PI*v)-.123*v**6-.28*x*x]
  }).material.side=T.DoubleSide
  for(let k of [-1,1]){
   const path=[[k*.16,1.294,.141],[k*.273,1.134,.284],[k*.188,1.061,.341],[k*.222,.994,.34],[k*.072,.698,.342],[k*.011,.529,.301]]
   tube(s,ivory,path,.044,19,8)
   const half=group(s,k*.313,.084,.253);half.rotation.y=.547*k
   rb(half,shirt,.274,.382,.053,.024,0,0,0)
   rb(half,trim,.287,.038,.054,.014,0,.181,.011)
  }
  tube(s,ink,[[-.167,1.332,.012],[-.322,1.141,.259],[-.337,.867,.34],[-.254,.615,.372],[-.03,.584,.403],[.22,.768,.376],[.237,1.152,.331],[.174,1.316,.027]],.024,42,9)
  tube(s,ink,[[.018,.618,.402],[.006,.49,.404],[-.065,.381,.368]],.028,13,9)
  dot(s,metal,-.066,.361,.359,.084,.084,.048)
  dot(s,ink,-.066,.361,.387,.065,.065,.029)
  const tag=group(s,.346,.735,.289);tag.rotation.set(.072,.481,-.113)
  rb(tag,metal,.225,.289,.028,.011,0,0,0)
  rb(tag,ivory,.208,.236,.019,.009,0,.013,.018)
  rb(tag,mar,.102,.046,.019,.007,0,.145,.024)
  dot(tag,mar,0,.063,.028,.028,.032,.017)
  for(let i=0;i<3;i++)rb(tag,mar,.148-i*.022,.012,.012,.005,0,.003-i*.03,.029)
 }
}
const mar=mat(0x009b93,.52)
export function pessoa(s,tipo){
 const ela=tipo==='lia',med=tipo==='medico'
 const g=group(s),pelve=group(g),torax=group(pelve)
 const skin=mat(ela?0xe89d65:med?0xc97c50:0xa95736,.622,.015)
 const nail=mat(ela?0xf6be88:0xd29473,.486)
 const camisa=pano(ela?0x038e90:med?0xfffdf5:0xe44a2b),calca=pano(ela?0x244765:med?0x20455b:0x30415a)
 const trim=ela?ivory:med?mar:ivory
 const legs=[-1,1].map(k=>perna(pelve,k,calca,ela?mar:med?ink:coral))
 ball(pelve,calca,0,.005,-.019,.461,.249,.294)
 top(torax,med,ela,camisa,trim,skin)
 const arms=[-1,1].map(k=>braco(torax,k,camisa,trim,skin,nail,med,ela))
 const rosto=cabeca(torax,skin,ela,med)
 return {g,agir(t,p,distancia,olhar,gest=0,falar=0){
  let w=cl(distancia),omega=2*PI*p
  let altura=2.092-.1*w+.041*w*cos(2*omega-.47)+.004*(1-w)*sin(3*t)
  pelve.position.set(.042*w*sin(omega),altura,0)
  torax.rotation.set(.044*w+.012*sin(3.654*t),-.122*w*cos(omega)-.08*olhar,.043*w*sin(omega)+.021*sin(t*2))
  for(let f of legs)f(p,distancia,altura)
  for(let f of arms)f(p,gest,t,w)
  rosto(t,olhar,w*cos(omega),falar,gest)
 }}
}
