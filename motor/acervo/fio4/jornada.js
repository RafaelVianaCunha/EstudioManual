import {pessoa} from './personagem.js'
import {T,V,PI,cos,sin,abs,min,max,mix,E,cl,random,group,ball,mat,light,tube,rod,mesh,rb,basic,cyl,grid,back,screen,shader,motes} from './kit.js'
import {at} from './falas.js'
import {campo,cabelo,bicho,seta} from './cenas.js'
const mel=mat(0xd98942), cobre=mat(0x864022), palha=mat(0xffda8a), gelo=mat(0xfff3d9),azul=mat(0x009fac),aço=mat(0xddfaff,.23,.55),pele=mat(0xe79462),fio=mat(0x411e20),coral=mat(0xf46c47)
const ani=(t,i,j=i+1)=>E(t,at[i],at[j])
function ovo(g,x,y){
 let p=group(g,x,y,.036)
 ball(p,palha,.045,-.074,.01,.085,.205,.084)
 ball(p,mat(0xe0a662,.35),.192,0,0,.147,.335,.148).rotation.z=-.21
 ball(p,palha,.252,.283,0,.115,.046,.11).rotation.z=-.21
 for(let i=0;i<6;i++)ball(p,cobre,.252+.08*cos(PI*i/3),.309,.08*sin(PI*i/3),.018)
 return p
}
export function comparar(s){
 const bg=campo(s),b=group(s),nit=ovo(b,0,0),adulto=bicho(b)
 cabelo(b,0,0,0,.062,0)
 adulto.body.scale.setScalar(.386)
 let dente=group(b)
 for(let j=0;j<5;j++)cyl(dente,aço,.066,3,0,0,.23-.211*j).rotation.z=PI/2
 return(t,shot)=>{
  bg.uniforms.t.value=t
  const k=t-at[6]
  b.position.x=.32;b.rotation.z=-.12+.057*cos(k*4)
  dente.position.y=-.68+E(k,.28,1.83)*3.6
  nit.position.y=max(0,dente.position.y+.33)
  adulto.move(k)
  adulto.body.position.set(0,2.6-2.68*E(t,at[7]-.86,at[7]+.49),.15);adulto.body.rotation.z=PI+.09*sin(k)
  shot(.28*sin(k*1.43),.14,1.47+.31*sin(k),V(.43,0,.02))
  return {titulo:t<at[7]?'SAIU TUDO?':'MAS DE ONDE?'}
 }
}
export function patinha(s){
 let bg=campo(s),b=bicho(s),tronco=group(s),p=group(s)
 cabelo(tronco,0,0,0,.082,0)
 for(let i of [-1,1])cabelo(tronco,.431*i,0,-.024,.058,i*.058)
 for(let j of [-1,1])cabelo(s,1.4*j,0,-.72,.106,j*.27)
 // Ampliação de perfil da articulação distal contra a projeção da pata.
 const m=group(p,.39,.11,0),garra=group(m,-.17,.16,.11)
 cabelo(m,-.40,0,-.073,.125,0)
 tube(m,mel,[[1.7,-.95,0],[.63,-.56,0],[.18,-.16,0],[0,0,0]],.132)
 ball(m,cobre,0,0,0,.225,.232,.208)
 tube(m,mel,[[0,0,0],[-.13,-.14,0],[-.36,-.12,.045],[-.45,-.10,.061]],.073)
 ball(m,palha,-.159,.128,.118,.137)
 tube(garra,cobre,[[0,0,0],[-.18,.078,.008],[-.355,.039,.002],[-.42,-.091,-.022]],.065)
 rod(cyl(garra,cobre,.004,1,0,0,0,.065),V(-.42,-.091,-.022),V(-.382,-.294,-.049))
 return(t,shot)=>{
  const k=t-at[13],close=t>=at[14]-.45,v=E(t,at[14]-.09,at[14]+1.42)
  bg.uniforms.t.value=t
  p.visible=close;tronco.visible=b.body.visible=!close
  b.body.position.set(.02*sin(k*5),.32-.23*k+.17*sin(k*2),.235);b.move(k);b.body.rotation.z=PI+.075*sin(k*2)
  garra.rotation.z=-1.12*(1-v)-.063*sin(k*3);p.rotation.z=-.2+.081*sin(k*2)
  if(!close)shot(.36*sin(k*1.2),.08,3.34-.49*ani(t,13)+.1*cos(k*3),V(0,b.body.position.y+.023,.18))
  else shot(-.37+.53*v,.16+.12*sin(k*2),2.06-.72*v,V(.05,.15,0))
  return {titulo:close?'COMO UMA PINÇA':'SEIS PATAS'}
 }
}
export function lente(s){
 let bg=campo(s),bug=bicho(s),aro=group(s)
 cabelo(s,0,0,0,.079,.13)
 mesh(aro,new T.TorusGeometry(1.39,.108,16,72),azul)
 mesh(aro,new T.TorusGeometry(1.293,.044,10,72),aço)
 ball(aro,mat(0x9adced,.129,.24,{transparent:true,opacity:.096,depthWrite:false}),0,0,-.016,1.276,1.276,.116)
 tube(aro,gelo,[[-1.154,.247,.046],[-1.052,.516,.051],[-.86,.775,.059],[-.595,.994,.064]],.009)
 rod(cyl(aro,aço,.18,1,0,0,0,.168),V(1.061,-1.034,0),V(1.311,-1.266,0))
 rod(cyl(aro,mel,.147,1,0,0,0,.224),V(1.057,-1.025,0),V(4.211,-4.087,0))
 return (t,shot)=>{
  let k=t-at[19],zoom=E(k,.65,3.73)
  bg.uniforms.t.value=t
  aro.position.set(-.673*(1-E(k,0,1)),.178*cos(k),.983)
  aro.rotation.y=.21*sin(k*2)
  bug.move(k);bug.body.position.set(.012,-.221+.082*k,.259)
  shot(.33*cos(k),.057,4.92-2.64*zoom+.241*cos(2*k),V(.075,.064+.489*zoom,.28))
  return {titulo:t>=at[20]?'COMO DESCOBRIR?':''}
 }
}
export function ponte(s){
 const bg=campo(s),r=group(s),piolho=bicho(r)
 piolho.body.scale.setScalar(.76)
 let a=cabelo(r,-1.52,-.406,0,.073,-1.309),b=cabelo(r,1.478,.403,-.151,.083,-1.307)
 b.material.fragmentShader=b.material.fragmentShader.replace('vec3(.56,.257,.127)','vec3(.94,.613,.286)').replace('vec3(.14,.075,.084)','vec3(.33,.14,.06)')
 b.material.needsUpdate=true
 for(let h of [a,b]){
  h.geometry=new T.CylinderGeometry(.08,.08,7.39,36,25)
  let pos=h.geometry.attributes.position
  for(let ix=0;ix<pos.count;++ix){
   let y=pos.getY(ix)*(h===a?1:-1)
   let f=1-.974*E(y,3.016,3.685)
   pos.setXYZ(ix,pos.getX(ix)*f,pos.getY(ix),pos.getZ(ix)*f)
  }
  h.geometry.computeVertexNormals()
  h.material.fragmentShader=h.material.fragmentShader.replace('tex.y*454.','tex.y*91.')
  let c=h===a?-1:1
  h.position.x=3.06*c
  h.rotation.z=-1.31
 }
 // Fios paralelos de duas cabeças em contato.
 for(let i of [-1,1])cabelo(s,.9*i,1.84*i,-1.26,.064,-1.36+.17*i)
 return(t,shot)=>{
  let volta=t>=at[17]-.05,k=t-at[volta?17:11],j=volta?1:E(k,.025,1.28),x=-1.67+3.48*E(k,volta?-.19:.17,volta?3.04:3.49)
  bg.uniforms.t.value=t
  a.position.y=-.818-.49*(1-j);b.position.y=.818+.49*(1-j)
  b.position.z=-.151+.114*j
  a.position.y-=.069*j;b.position.y+=.069*j
  piolho.body.position.set(x,.266*x-.55*(1-j)+.067*sin(x*1.3),.226)
  piolho.move(k)
  piolho.body.rotation.z=-1.322+.046*sin(k*7.5)
  r.rotation.z=(volta?2.73:0)+.066*sin(k*1.47)
  shot(.154*sin(k*1.2),volta?-.281:.133,4.81-1.48*j+.397*sin(k*1.42),V(x*.93,.245*x,.14).applyQuaternion(r.quaternion))
  return {titulo:volta?'OUTRA TRAVESSIA':t<at[12]?'NÃO PULA NEM VOA':'ELE ANDA'}
 }
}
export function inspecao(s){
 const bg=back(s,0x4edadd,0x164273),fios=group(s),comb=group(s),piolho=bicho(comb)
 for(let i=-12;i<=12;i++){
  let x=.114*i
  tube(fios,i%2?fio:cobre,[[x*.93,2.56,-.081],[x,1,.006],[x*.945,-.41,-.114],[x+.104,-1.57,-.047],[x*.875,-1.96-.113*sin(i),0]],.031)
  for(let j=0;j<2;j++)tube(fios,(i+j)%3===0?mel:mat(0x6d3821),[[x*.93+j*.034,2.77,-.072],[x+j*.04,1,.014],[x*.945-.069*j,-.41,-.083],[x+.123,-1.575,-.036],[x*.875+.054*j,-1.928-.111*sin(i+j),.01]],.011)

 }
 // Nuca em vista posterior e camada de cabelo sob a mecha que o pente percorre.
 ball(fios,pele,0,1.147,-1.728,1.671,1.978,1.313)
 const menina=pessoa(fios,0)
 menina.head.visible=false
 menina.g.rotation.y=PI
 menina.g.scale.setScalar(2.108)
 menina.g.position.set(0,.508,-1.777)
 menina.pose(0,0,0,0,0)
 for(let side of [-1,1]){

  ball(fios,pele,side*1.598,1.186,-1.258,.262,.465,.229)
  ball(fios,mat(0xd3754b),side*1.647,1.187,-1.049,.118,.246,.075)
  ball(fios,mat(0xffbb38),side*1.632,.908,-1.049,.075)
 }
 ball(fios,fio,0,1.641,-1.664,1.754,1.708,1.526)
 for(let j=-17;j<=17;j++){
  let x=.092*j
  let a=tube(fios,j%4?mat(0x56271d):mat(0x683324),[[x*.17,3.271,-1.563],[x*.596,3.139,-.911-.117*x*x],[x*.854,2.762,-.751-.168*x*x],[x,2.16,-.171-.238*x*x],[x,.643,-.293-.162*x*x],[x+.062,-.461,-.427-.074*x*x],[x*.938,-1.761+.29*cos(j*.672),-.443]],.093)
  a.scale.z=.945
 }
 for(let j=-14;j<=14;j++){
  let x=j*.099
  tube(fios,j%4?fio:cobre,[[x*.84,2.949,-.811],[x*.933,2.544,-.341],[x*.963,2.075,-.013],[x,1.448,-.019]],.037)
 }

 rb(comb,azul,3.44,.356,.161,.068,0,.341,.18)
 rb(comb,mat(0x03546a),3.21,.165,.167,.069,0,.337,.194)
 for(let i=-15;i<=15;i++)rb(comb,azul,.021,.083,.023,.009,i*.098,.339,.278)
 for(let i of [-1,1])for(let j=0;j<2;j++)ball(comb,aço,i*1.637,.321+.049*j,.247,.027)
 // Mão guiando o cabo do pente.
 let hand=group(comb,1.317,.474,.199)
 tube(hand,pele,[[1.7,.626,-.319],[.981,.359,-.133],[.522,.082,-.045],[.082,.106,0]],.252)
 ball(hand,pele,.142,.119,.013,.259,.241,.228)
 for(let j=0;j<3;j++)ball(hand,pele,.234*j-.217,.033,-.158,.136,.295,.155).rotation.z=-.284
 ball(hand,pele,.036,-.051,.173,.359,.179,.187).rotation.z=.297
 ball(hand,mat(0xf5ad84),-.133,-.086,.331,.128,.115,.041).rotation.z=.276

 for(let j=-17;j<=17;j++){
  let x=j*.09
  cyl(comb,aço,.021,1.08,x,-.36,.14,.016,15)
  ball(comb,aço,x,-.898,.14,.016)
 }
 piolho.body.scale.setScalar(.251)
 return(t,shot)=>{
  const macro=t>=at[25]-.069
  const k=t-at[macro?25:23],v=E(t,at[23]-.1,at[24]-.22)
  bg.uniforms.t.value=t
  fios.visible=!macro;piolho.body.visible=macro;piolho.move(k)
  piolho.body.position.set(.11*sin(k*2),-.288,.233);piolho.body.rotation.z=.941+.282*k
  comb.position.set(.034*sin(k),macro?.35:2.36-4.536*v,0)
  comb.rotation.set(.024,.09*sin(k*2),macro?-.289+.14*sin(k):-.062)
  shot(.183*sin(k),.161,macro?1.54-.559*E(k,.26,2.91)+.083*sin(k*2):4.871-.38*sin(k*1.64),V(0,macro?0:.675-1.216*v,.061))
  return {titulo:macro?(t<at[26]?'PIOLHO VIVO':'INFESTAÇÃO ATIVA'):t<at[23]?'COMO CONFERIR?':'PENTE FINO',sub:macro||t<at[23]?'':'DA RAIZ ÀS PONTAS'}
 }
}

