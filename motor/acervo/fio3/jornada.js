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
 let dente=cyl(b,aço,.065,2,0,0,.23);dente.rotation.z=PI/2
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
function rosto(s,alt=0){
 const g=group(s),neck=group(g),head=group(neck,0,.24,0),rosto=mat(alt?0xaa5b3e:0xe39461,.57),caramelo=mat(alt?0x28171f:0x713524,.42),bc=mat(0x201424,.26),vest=alt?azul:mat(0xfc9f26)
 ball(head,rosto,0,0,0,.782,.872,.731)
 cyl(g,rosto,.284,.67,0,-.668,0)
 ball(g,vest,0,-1.364,0,.888,.713,.529)
 cyl(g,vest,.889,5.2,0,-3.967,0,.982).scale.z=.596
 let externo
 for(let d of [-1,1]){
  let manga=ball(g,vest,d*.766,-1.347,0,.314,.523,.372);manga.rotation.z=d*.303
  let braço=cyl(g,rosto,.232,5.2,d*1.05,-4.08,.018,.218)
  braço.rotation.z=d*.067
  if(d===(alt?1:-1))externo=braço
 }
 ball(g,gelo,0,-.688,0,.388,.129,.36)
 ball(head,rosto,0,-.233,.709,.113,.091,.082)
 tube(head,cobre,[[-.172,-.381,.651],[-.076,-.413,.66],[.062,-.41,.66],[.174,-.367,.661]],.019)
 let eyes=[]
 for(let i of [-1,1]){
  ball(head,rosto,.72*i,-.102,0,.165,.232,.143)
  ball(head,mat(alt?0x874338:0xc96849),.766*i,-.103,.082,.084,.135,.067)
  let e=group(head,.283*i,-.067,.665);e.rotation.y=i*.25
  eyes.push(e)
  ball(e,gelo,0,0,0,.145,.173,.086)
  ball(e,cobre,-.02*i,-.027,.051,.102,.134,.063)
  ball(e,bc,-.021*i,-.04,.085,.077,.109,.044)
  ball(e,gelo,-.024*i-.032,.016,.121,.026)
  tube(head,caramelo,[[.132*i,.177,.701],[.26*i,.241,.674],[.43*i,.193,.591]],.035)
 }
 ball(head,caramelo,0,.203,-.144,.851,.866,.765)
 for(let j=-4;j<=4;j++){
  let x=.171*j
  let lock=ball(head,caramelo,x,.612-.147*x-.485*x*x,.367-.422*x*x,.245,.387,.268)
  lock.rotation.z=-.641-.23*x
 }
 if(alt)for(let i=0;i<22;i++){
  let a=i*2.4
  ball(head,caramelo,.736*cos(a),.51+.309*sin(a*2),.504*sin(a)-.139,.22,.243,.237)
 }
 else{
  ball(head,caramelo,.28,.885,-.373,.457,.441,.467)
  ball(head,coral,.258,.788,-.28,.343,.167,.334)
 }
 return {g,neck,head,externo,olhar(k,ang){
   neck.rotation.x=ang+.038*sin(2.3*k)
   for(let o of eyes){o.scale.y=1-.964*Math.pow(abs(sin(k*1.15+alt)),80);o.children[0].visible=o.scale.y>.244}
 }}
}
function livro(g){
 const b=group(g,0,-.985,1.19)
 for(let i of [-1,1]){
  let leaf=group(b)
  leaf.rotation.set(.0,-.21*i, .17*i)
  let mãos=mat(i===-1?0xe39461:0xaa5b3e)
  ball(leaf,mãos,1.092*i,-.225,-.109,.172,.209,.192)
  for(let j=0;j<4;j++){
   ball(leaf,mãos,i*(1.061+.009*j),-.092-j*.083,.063,.14-.006*j,.047,.077).rotation.z=.088*i
  }
  tube(leaf,mãos,[[i*1.1,-.278,-.116],[i*1.349,-.509,-.339],[i*1.696,-.787,-.965],[i*1.8,-.782,-1.324]],.179)

  rb(leaf,coral,1.16,1.11,.098,.046,.561*i,0,0)
  rb(leaf,gelo,1.08,1.038,.123,.038,.558*i,0,-.061)
  if(i===1){
   ball(leaf,palha,.57,.04,.07,.292,.298,.044)
   ball(leaf,azul,.56,.08,.106,.175,.17,.034)
   for(let j=0;j<5;j++)ball(leaf,gelo,.568+.37*sin(j*1.22),.06+.36*cos(j*1.22),.054,.05)
  }else for(let j=0;j<3;j++)rb(leaf,palha,.648,.051,.025,.012,-.558,.204-.15*j,.067)
 }
 b.rotation.x=.168
 return b
}
export function criancas(s){
 const bg=back(s,0x2dcccf,0x13385c),kids=[rosto(s),rosto(s,1)],book=livro(s),limpa=group(s)
 const r=random(61),bubbles=Array.from({length:35},(_,i)=>[ball(limpa,i%3===0?mat(0x90f7fd,.27,.2,{transparent:true,opacity:.54}):gelo,0,0,0,.082+.067*r()),r(),r()])
 const semana=group(s),sem=[]
 for(let i=0;i<6;i++){
  let f=group(semana,.293*i-.75,0,0);sem.push(f)
  rb(f,gelo,.255,.306,.04,.02,0,0,0)
  rb(f,coral,.252,.082,.041,.02,0,.114,.011)
  for(let j of [-1,1])rb(f,aço,.025,.084,.04,.01,.062*j,.152,.016)
  tube(f,azul,[[-.068,-.041,.026],[-.018,-.082,.026],[.082,.027,.026]],.023)
 }
 let spot=group(kids[0].head,-.693,-.15,-.15)
 const aro=mesh(spot,new T.TorusGeometry(.277,.026,9,50),basic(0xffd334))
 const pontos=Array.from({length:3},(_,j)=>tube(kids[0].head,palha,[[.721+.093*j,.38,.494],[.878+.076*j,.54+.063*j,.482],[.811+.112*j,.751+.101*j,.424]],.027))
 return(t,shot)=>{
  const leitura=t<at[11],dupla=leitura||t>=at[27]-.068,lavar=t>=at[18]-.07&&t<at[19]-.02,busca=t>=at[24]-.07&&t<at[25],cal=t>=at[21]-.07&&t<at[23]
  let k=leitura?t-at[8]:lavar?t-at[18]:busca?t-at[24]:dupla?t-at[27]:t-at[21]
  const v=leitura?E(t,at[9]-.08,at[10]+.08):E(k,.04,busca?1.81:2.14),zoom=leitura?E(t,at[10]-.25,at[11]+.05):0
  bg.uniforms.t.value=t
  for(let [j,l] of kids.entries()){
   let side=j===0?-1:1
   l.g.visible=dupla||!j
   l.externo.visible=!leitura
   l.g.position.set(dupla?side*(leitura?1.097-.169*v:1.077):0,.028*sin(k*2+j),0)
   l.olhar(k,leitura?.251:busca?.22:.04)
   l.neck.rotation.z=side*(leitura?.047+.161*v:.057)+.02*sin(k*2.12+j)
   l.neck.rotation.y=dupla?-side*.269:busca?-1.81-1.22*v:.275*cos(k*1.74)
  }
  book.visible=leitura;book.position.y=-1.063+.056*sin(k*1.88)
  limpa.visible=lavar
  if(lavar)for(let [j,[o,u,w]] of bubbles.entries()){
   let a=u*PI*2,f=E(k,.52+.59*u,1.38+.64*u)
   o.position.set((.57+w*.25)*cos(a)*(1+f*1.45),.918+.26*sin(a*3)+w*.19+f*(1.5+.6*w),.43+.237*sin(a))
   o.visible=f<1
  }
  semana.visible=cal&&t>=at[22];semana.position.set(0,-.694,.665)
  if(cal)for(let [j,o] of sem.entries()){let m=E(t,at[22]+.053+j*.613,at[22]+.39+j*.613);o.scale.setScalar(.001+m);o.rotation.y=(1-m)*PI}
  spot.visible=busca
  spot.rotation.y=1.76+1.36*E(k,.63,1.644)
  spot.position.set(.872-.872*E(k,.63,1.644),-.157-.417*E(k,.63,1.644),-.182-.682*E(k,.63,1.644))
  aro.scale.setScalar(.82+.101*sin(k*7))
  for(let [j,o] of pontos.entries()){o.visible=cal&&k<2.1;o.scale.setScalar(.97+.048*sin(k*10+j))}
  shot(.124*sin(k*1.21),.127,leitura?4.27-.91*v-1.64*zoom:dupla?4.33-.45*v:busca?2.39-.46*v:2.93-.35*sin(k*1.7),V(0,busca?-.215:leitura?-.236+1.02*zoom:.07,0))
  return {titulo:cal?(t<at[22]?'SEM COCEIRA?':'NA PRIMEIRA VEZ'):leitura?(t<at[9]?'POR QUE CRIANÇAS?':t<at[10]?'OLHE BEM':'CABEÇA COM CABEÇA'):lavar?'ATÉ EM CABELO LIMPO':busca?(k<1.13?'ATRÁS DAS ORELHAS':'NA NUCA'):'QUEM MORA JUNTO',sub:cal&&t>=at[22]?'4 A 6 SEMANAS':'',pintar:leitura&&zoom>.014?(ctx,cam)=>{
    const a=V(0,.80,.36).project(cam)
    seta(ctx,540*(1+a.x)-28,960*(1-a.y)-52+.7*sin(k*11),.91)
  }:null}
 }
}
export function lente(s){
 let bg=campo(s),bug=bicho(s),aro=group(s)
 cabelo(s,0,0,0,.079,.13)
 mesh(aro,new T.TorusGeometry(1.39,.108,16,72),azul)
 mesh(aro,new T.TorusGeometry(1.293,.044,10,72),aço)
 rod(cyl(aro,mel,.147,1,0,0,0,.224),V(1.057,-1.025,0),V(2.112,-2.056,0))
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
 b.material=mat(0xc07232,.31)
 for(let h of [a,b]){
  h.geometry=new T.CylinderGeometry(.08,.08,7.39,36)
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
  tube(fios,i%2?fio:cobre,[[x*.93,2.56,-.081],[x,1,.006],[x*.945,-.41,-.114],[x+.104,-1.57,-.047],[x*.875,-1.91-.083*sin(i),0]],.038)
 }
 ball(fios,pele,0,3.87,-.13,3.31,1.91,.417)
 rb(comb,azul,3.44,.356,.161,.068,0,.341,.18)
 rb(comb,mat(0x03546a),3.21,.165,.167,.069,0,.337,.194)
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
  shot(.183*sin(k),.161,macro?1.54-.559*E(k,.26,2.91)+.083*sin(k*2):4.16-.53*sin(k*1.64),V(0,macro?0:1.29-2.424*v,.122))
  return {titulo:macro?(t<at[26]?'PIOLHO VIVO':'INFESTAÇÃO ATIVA'):t<at[23]?'COMO CONFERIR?':'PENTE FINO',sub:macro||t<at[23]?'':'DA RAIZ ÀS PONTAS'}
 }
}

// O brinquedo aproxima os olhares. A câmera volta ao ponto de contato dos cabelos.
export function brincadeira(s){
 const bg=back(s,0x67d5c9,0x1d4273),kids=[rosto(s),rosto(s,1)],toy=group(s),hand=group(toy,0,-.3,0)
 const red=mat(0xe94328),body=mat(0xffe2a3),window=mat(0x107aa5,.18,.41),armMat=mat(0xe39461),wood=mat(0xc88848)
 const pts=[new T.Vector2(0,-.44),new T.Vector2(.197,-.43),new T.Vector2(.243,-.235),new T.Vector2(.26,.002),new T.Vector2(.236,.186),new T.Vector2(.168,.342),new T.Vector2(.01,.577)]
 mesh(toy,new T.LatheGeometry(pts,48),body)
 cyl(toy,red,.033,.29,0,.445,0,.205);ball(toy,red,0,.574,0,.036)
 cyl(toy,aço,.164,.043,0,.024,.247).rotation.x=PI*.5
 ball(toy,window,0,.024,.263,.127,.127,.048)
 ball(toy,gelo,-.034,.069,.309,.032,.024,.013)
 for(let j of [-1,1])ball(toy,red,.237*j,-.281,-.07,.105,.229,.119).rotation.z=j*.394
 cyl(toy,aço,.159,.145,0,-.468,0,.193)
 ball(hand,armMat,-.212,-.106,.071,.188,.205,.157)
 for(let n=0;n<4;n++)ball(hand,armMat,-.126+.022*sin(n),.04-.069*n,.209,.158-.011*n,.043,.071).rotation.z=.163
 let arm=cyl(s,armMat,.162,1,0,0,0,.19),upper=cyl(s,armMat,.197,1,0,0,0,.187),elbow=ball(s,armMat,0,0,0,.2)
 for(let i of [-1,1]){
  rb(s,wood,2.85,.124,.47,.046,2.7*i,.16,-2.8)
  for(let k=0;k<6;k++)rb(s,[azul,coral,palha][k%3],.315,.47,.27,.02,i*(1.54+.393*k),.451,-2.79).rotation.z=.061*cos(k)
  for(let k=0;k<5;k++)ball(s,gelo,(1.34+k*.67)*i,2+.529*sin(k),-3,.04+.04*abs(cos(k)))
 }
 return(t,shot)=>{
  const k=t-at[15],u=E(k,.4,2.56),v=E(k,2.024,4.61)
  bg.uniforms.t.value=t
  for(let [j,l] of kids.entries()){
   let side=2*j-1
   l.g.position.set(side*(1.235-.291*u),.039*sin(k*3.51+j),0)
   l.externo.visible=j===1
   l.olhar(k,.157+.122*u)
   l.neck.rotation.z=side*(.031+.188*u)+.013*sin(k*2.76+j)
   l.neck.rotation.y=-side*(.342+.06*cos(k*3.22))
  }
  toy.position.set(-.267+.364*sin(k*1.43),-1.039+.29*sin(k*2.21),1.101)
  toy.rotation.set(-.126+.131*sin(k*3.24),.326*sin(k*2.48),-.382*cos(k*1.99))
  const a=V(kids[0].g.position.x-.831,-1.597,.083)
  const b=V(a.x+.308,-1.824+.166*sin(k*2.21),.747)
  const c=hand.getWorldPosition(V()).add(V(-.206,-.075,.097))
  elbow.position.copy(b);rod(upper,a,b);rod(arm,b,c)
  shot(-.298+.492*u+.086*sin(k*1.4),.129+.211*v,4.56-.71*u-2.01*v,V(0,-.312+1.102*v,.214))
  return {titulo:t<at[16]?'E NA BRINCADEIRA?':'MAIS CONTATO',pintar:(ctx,cam)=>{
   if(v<.061)return
   let p=V(0,.802,.336).project(cam),x=540*(1+p.x),y=960*(1-p.y)
   ctx.globalAlpha=E(k,2.35,2.74)
   ctx.beginPath();ctx.arc(x,y,102+11*sin(k*5.96),0,2*PI)
   for(let [w,col] of [[18,'#141628'],[10,'#ffca24']]){ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()}
  }}
 }
}
