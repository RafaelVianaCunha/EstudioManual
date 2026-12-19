import {at} from './falas.js'
import {T,V,PI,cos,sin,exp,min,max,abs,sqrt,mix,E,cl,random,mesh,mat,basic,rb,cyl,rod,group,ball,tube,grid,back,motes} from './kit.js'
import {lathe,contorno,textura,terracota,pano,costura,sombra} from './oficina.js'
import {bebe} from './bebe.js'
const tau=PI*2,white=mat(0xfff2dc,.53,0),sunny=mat(0xffac27,.42,.035),blue=mat(0x106788,.56,0),teal=mat(0x139495,.56,0),red=mat(0xdd3a2d,.447,.01),cream=mat(0xffecd5,.74,0)
const C=c=>new T.Color(c)
let prototipo
export function grao(g,x,y,z,k){
 // Pericarpo pregueado, embrião claro e a cicatriz do pedicelo.
 if(!prototipo){
  const a=new T.Group()
  const m=terracota(0xffffff,.339,.00064)
  const perfil=[[-.499,.006,.004,-.024,0],[-.468,.115,.084,-.023],[-.392,.188,.141,-.018],[-.241,.246,.196,-.01],[-.04,.336,.273],[.159,.399,.319],[.315,.412,.33,.003],[.422,.35,.264,.015],[.477,.213,.133,.016],[.491,.021,.007,.032]]
  const achata=(w,r)=>Math.sign(w)*Math.pow(abs(w),r)
  lathe(a,m,perfil,{nu:72,nv:88,edit:(x,y,z,u,v,q)=>{
   const vinco=E(y,-.53,-.39)*(1-E(y,-.092,.246))*exp(-((x+.011)**2)/.016)*E(z,.0,.129)
   let b=E(y,.156,.48),r=.012*sin(q*12+4*u)+.021*cos(q*6+u*5)+.007*cos(q*16)
   return [x*(1+.027*b+r),y-.027*b*exp(-x*x/.017)+r*abs(z),z*(1+.039*sin(2*q-2*u)+r)-.033*vinco]
  },tint:(x,y,z,u,v,q)=>{
   const grad=C(0xf47c00).lerp(C(0xffbf12),.88*E(y,-.352,.374))
   const centro=(1-E(abs(x+.015),.075+.039*y,.158+.05*y))*(1-E(y,-.044,.26))*E(z,0,.129)
   return grad.lerp(C(0xffe694),centro*.83).lerp(C(0xfff0bf),.916*(1-E(y,-.416,-.203))).lerp(C(0xf7da34),.385*E(y,.29,.47)).multiplyScalar(.984+.027*cos(18*q-5*y))
  }})
  ball(a,terracota(0xdb9953,.65),-.022,-.472,.003,.109,.037,.089)
  for(let j=0;j<5;j++)contorno(a,terracota(j%2?0xf2bc5a:0xffdf80),[[-.116+.041*j,-.468,.005,.009],[-.082+.031*j,-.492,.019,.013],[-.078+.043*j,-.49,.064,.002]],1,11,6)
  prototipo=a
 }
 const gr=prototipo.clone(true)
 g.add(gr);gr.position.set(x,y,z);gr.scale.setScalar(k);return gr
}
function piso(s){
 const wood=textura(1024,1024,(c,w,h)=>{
  let r=random(1888)
  for(let j=0;j<4;j++){
   let y=j*256
   c.fillStyle=['#cb844e','#d18e58','#d8935c','#cc8651'][j]
   c.fillRect(0,y,w,256)
   c.strokeStyle='#94533b98';c.lineWidth=4;c.beginPath();c.moveTo(0,y+2);c.lineTo(w,y+2);c.stroke()
   c.strokeStyle='#ffdda2a1';c.lineWidth=1;c.beginPath();c.moveTo(0,y+5);c.lineTo(w,y+5);c.stroke()
   for(let i=0;i<346;i++){
    let x=r()*w-126,v=y+r()*232+13,dx=(.16+.9*r())*w
    c.strokeStyle=i%5?'#8134231a':'#fff7bd4b';c.lineWidth=r()**2*1.78+.23
    c.beginPath();c.moveTo(x,v)
    c.bezierCurveTo(x+.26*dx,v+12*r(),x+.63*dx,v-14*r(),x+dx,v+2*sin(i));c.stroke()
   }
  }
 },[5,5])
 let obj=mesh(s,new T.PlaneGeometry(27,26),mat(0xffffff,.658,.023,{map:wood,bumpMap:wood,bumpScale:.002}))
 obj.rotation.x=-.5*PI
 // Tapete com barra de cor dupla e trama no plano de apoio.
 const rug=group(s,.236,.0,-2.62)
 rb(rug,pano(0xb04339,[10,10]),6.8,.023,5.013,.011,0,.011,0)
 rb(rug,pano(0xffe7b9,[9,6]),6.664,.021,4.902,.009,0,.015,0)
 rb(rug,pano(0x197174,[9,6]),6.411,.027,4.677,.013,0,.019,0)
 const linha=mat(0xf4c286,.86,.01)
 for(let k=-1;k<=1;k+=2)for(let i=0;i<49;i++){
  const m=rb(rug,linha,.048,.007,.109,.003,(i-24)*.128,.036,2.208)
  m.rotation.y=k*.58
  m.position.x+=k*.028
 }
}
function janela(s){
 const sky=mat(0xffedba,.794,.032),trim=mat(0xfff2cf,.66,0),burnt=mat(0xbc794c,.67,.021),bkg=mat(0x58a9a9,.744,.004)
 rb(s,bkg,30,17,.26,.034,0,6.877,-6.65)
 rb(s,mat(0x2d8181),.18,16,19,.025,7.84,6.64,1.778)
 rb(s,trim,27,.41,.14,.029,0,.208,-6.397)
 rb(s,trim,.15,.41,19,.016,7.656,.208,1.778)
 let r=random(8165)
 for(let i=0;i<2;i++){
  const w=group(s,i?7.44:-2.907,3.774,i?.072:-6.352)
  if(i)w.rotation.y=-PI/2
  rb(w,basic(0xffefbd),4.69,4.357,.17,.032,0,.067,0)
  let grad=textura(512,512,(c,v,h)=>{
   let p=c.createLinearGradient(0,0,0,h)
   p.addColorStop(0,'#87ceec');p.addColorStop(.65,'#fff6c7');p.addColorStop(1,'#e7db81')
   c.fillStyle=p;c.fillRect(0,0,v,h)
   for(let k=0;k<100;k++){
    let x=r()*v,y=.58*h+r()*h*.578
    c.fillStyle=['#89c56f','#569a61','#8cc378','#51886b'][k%4]
    c.beginPath();c.arc(x,y,13+61*r(),0,tau);c.fill()
   }
  })
  mesh(w,new T.PlaneGeometry(4.675,4.324),basic(0xffffff,{map:grad}),0,.067,.089)
  for(let j=-1;j<=1;j++){
    rb(w,trim,.117,4.497,.223,.019,2.321*j,.071,.167)
    rb(w,trim,4.732,.109,.207,.019,0,2.133*j+.071,.161)
  }
  rb(w,burnt,5.022,.148,.541,.03,0,-2.201,.213)
  const cort=pano(0xf7ca75,[2,6],.0015);cort.side=T.DoubleSide
  for(let k of [-1,1])grid(w,cort,47,47,(u,v)=>{
    const f=.31+.63*(v-.41)**2
    return [k*(1.988+(u*2-1)*f+.227*sin(v*3.48)),v*5.708-2.973+.053*cos(u*23)*(1-v),.336+.081*sin(26*u)]
  })
 }
 // Estante rebaixada, livros, cachepô e pequenos objetos em madeira.
 const mob=group(s,2.217,0,-5.732)
 rb(mob,burnt,4.764,.134,1.319,.04,0,1.947,0)
 for(let x of [-2.201,-.833,1.079,2.201]){
  rb(mob,trim,.113,1.812,1.236,.021,x,1.022,0)
  rb(mob,burnt,.094,.247,.201,.014,x,.118,.379)
 }
 rb(mob,trim,4.632,.146,1.261,.039,0,.221,0)
 rb(mob,trim,4.638,.14,1.178,.033,0,1.036,0)
 const desc=[red,teal,sunny,blue,white]
 for(let j=0;j<11;j++){
   let h=.416+.303*r(),x=-2.05+j*.246
   rb(mob,desc[j%5],.212,h,.458,.019,x,1.11+h/2,.271)
   for(let v of [-1,1])rb(mob,cream,.197,.024,.016,.005,x,1.11+h/2+v*h*.343,.504)
 }
 for(let j=-1;j<=1;j++){
   let x=[-1.497,.094,1.66][j+1]
   rb(mob,[blue,sunny,red][j+1],j?.951:1.603,.559,.749,.073,x,.58,.113)
   rb(mob,trim,.323,.078,.082,.038,x,.698,.477)
 }
 const jar=group(mob,.819,2.004,0)
 lathe(jar,mat(0xeb6f46,.512),[[0,.281,.281],[.497,.399,.399],[.517,.439,.439],[.581,.439,.439],[.599,.376,.376]],{nu:24,nv:37})
 cyl(jar,mat(0x593d27),.371,.042,0,.569,0)
 for(let i=0;i<20;i++){
   const a=i*2.4,h=.476+.919*r(),v=.331+.409*r(),w=.124+.111*r()
   let leaf=group(jar,0,.569,0);leaf.rotation.y=a
   grid(leaf,mat([0x268853,0x328052,0x92be49,0x68aa6c][i%4],.64,0,{side:T.DoubleSide}),13,19,(u,f)=>[(2*u-1)*w*Math.pow(sin(PI*f),.69),f*h-.663*v*f*f,v*f+.117*sin(f*PI)*(u-.5)**2])
 }
 // Duas gravuras emolduradas.
 for(let j=0;j<2;j++){
  let p=group(s,1.064+1.972*j,4.263+.444*j,-6.382)
  rb(p,burnt,1.537,1.92,.153,.027,0,0,0)
  rb(p,trim,1.419,1.81,.081,.022,0,0,.076)
  rb(p,[teal,sunny][j],1.168,1.511,.035,.021,0,0,.117)
  cyl(p,white,.293,.031,.209,.293,.142).rotation.x=PI/2
  for(let k of [-1,1])ball(p,k<0?blue:red,.194*k,-.456,.158,.39,.271,.013)
 }
}
function brincar(s){
 // Carrinho, faróis, eixos e pneus encostam no piso.
 const car=group(s,2.408,0,.56)
 car.rotation.y=-1.07
 const tire=terracota(0x283340,.75),glass=mat(0x4db5cc,.233,.18),wood=mat(0xd4934d,.48,.013)
 rb(car,red,.933,.448,1.461,.144,0,.437,0)
 rb(car,red,.76,.507,.861,.187,0,.752,-.119)
 rb(car,glass,.662,.294,.846,.137,0,.764,-.093)
 for(let k of [-1,1]){
   rb(car,glass,.778,.254,.586,.116,0,.774,-.089)
   rb(car,red,.784,.257,.054,.022,0,.776,-.061)
   for(let j of [-1,1]){
     let w=group(car,.447*k,.223,.41*j);w.rotation.z=PI/2
     cyl(w,tire,.214,.188,0,0,0)
     cyl(w,cream,.127,.19,0,0,0)
     cyl(w,blue,.077,.194,0,0,0)
   }
   ball(car,white,.243*k,.491,.713,.09,.09,.035)
 }
 rb(car,cream,.839,.081,.095,.029,0,.293,.703)
 sombra(car,0,.014,.01,.77,1.118,.494)
 const stack=group(s,-2.526,.015,-3.849)
 cyl(stack,wood,.535,.156,0,.088,0)
 cyl(stack,wood,.1,1.323,0,.744,0)
 for(let i=0;i<5;i++){
  let k=mesh(stack,new T.TorusGeometry(.386-.048*i,.118,17,45),[red,sunny,teal,cream,blue][i])
  k.rotation.x=PI/2;k.position.y=.248+.226*i
 }
 ball(stack,sunny,0,1.398,0,.187)
 for(let [x,z,angle,m] of [[-2.421,1.67,.121,teal],[-2.865,1.003,.34,sunny],[1.367,2.137,.139,red],[2.458,-2.43,.527,cream]]){
  const b=group(s,x,z<0?.034:0,z);b.rotation.y=angle
  rb(b,m,.518,.518,.518,.061,0,.26,0)
  for(let k=0;k<4;k++){
    const f=group(b,0,.261,0)
    f.rotation.y=k*PI/2
    if(k%2)cyl(f,cream,.154,.018,0,0,.258).rotation.x=PI/2
    else mesh(f,new T.TorusGeometry(.121,.031,10,29),cream,0,0,.262)
  }
  sombra(b,0,.009,0,.523,.519,.41)
 }
}
function recolhe(s){
 const adulto=group(s),pele=terracota(0xa35a3e,.561),nail=terracota(0xd99777,.424)
 const polegar=group(adulto),indicador=group(adulto)
 contorno(polegar,pele,[[.822,.971,.222,.182],[.53,.699,.196,.177],[.345,.432,.137,.151],[.289,.356,.104,.142],[.214,.204,.053,.149],[.194,.101,.025,.147],[.191,.038,.024,.129],[.191,-.037,.026,.066],[.195,-.049,.028,.016]],1,48,19)
 ball(polegar,nail,.229,.109,.176,.089,.089,.034).rotation.set(.254,.169,-.3)
 contorno(indicador,pele,[[.741,.959,-.099,.178],[.316,.819,-.117,.156],[.063,.763,-.075,.125],[-.14,.541,-.019,.123],[-.181,.298,-.008,.114],[-.164,.177,.004,.125],[-.16,.079,.0,.119],[-.161,-.007,0,.094],[-.157,-.035,.01,.047],[-.154,-.038,.013,.004]],1,54,19)
 ball(indicador,nail,-.163,.098,.117,.076,.091,.022).rotation.set(.16,-.068,.067)
 ball(adulto,pele,.886,1.132,.089,.613,.524,.378)
 contorno(adulto,pele,[[.89,1.182,.107,.38],[1.241,1.496,.143,.31],[1.941,2.216,.182,.381],[2.764,2.987,.213,.487]])
 for(let j=0;j<3;j++){
  const y=.126*j,x=.309*j
  contorno(adulto,pele,[[.646+x*.49,1.017,-.143-.111*j,.171],[.347+x*.6,.875-y*.06,-.241-.089*j,.156],[.269+x*.69,.65+y*.27,-.242-.101*j,.145],[.374+x*.62,.448+y*.39,-.161-.091*j,.126],[.554+x*.61,.481+y*.44,-.087-.068*j,.116],[.642+x*.54,.532+y*.43,-.048-.086*j,.056]])
 }
 const sh=sombra(s,0,.01,0,.836,.579,.341)
 return (aj,target)=>{
  const desce=E(aj,.016,1.082),sobe=E(aj,1.369,2.562),pinça=E(aj,.895,1.302)
  adulto.visible=aj>0
  adulto.position.copy(target)
  adulto.position.x+=1.093*(1-desce)+.607*sobe
  adulto.position.y+=1.428*(1-desce)+.966*sobe
  adulto.position.z+=.074*sobe
  polegar.position.x=.126*(1-pinça)-.028*pinça
  indicador.position.x=-.139*(1-pinça)+.017*pinça
  sh.visible=adulto.visible;sh.position.x=adulto.position.x+.08;sh.position.z=adulto.position.z
  sh.material.opacity=.36*desce-.349*sobe
  return [adulto.position,sobe]
 }
}
export function alcance(s){
 s.background=C(0x5eb1ac)
 piso(s);janela(s);brincar(s)
 const acting=bebe(s)
 const self=recolhe(s)
 const target=V(-.248,.039,1.427)
 const obj=grao(s,0,0,0,.111)
 const oc=sombra(s,target.x,.002,target.z,.087,.092,.59)
 return (t,shot)=>{
  const inicio=t<at[1]-.05,volta=t>=at[25]-.065
  const chega=volta?E(t,at[25]+.121,at[26]+1.226):E(t,at[1]-.064,at[3]+.476)
  const avanca=volta?E(t,at[26]+.48,at[27]-.481):E(t,at[3]-.4,at[3]+1.16)
  const pega=volta?0:E(t,at[3]+1.076,at[3]+1.731)
  const sobe=volta?0:E(t,at[3]+1.781,at[4]-.255)
  const {alvo,hand,labio}=acting(t,{chega,pega,sobe,avanca,volta:volta?1:0,target})
  const aj=t-at[27]-.011,[adult,leva]=self(aj,target)
  obj.position.copy(alvo)
  obj.rotation.set(1.579-.373*sobe,.298,.347+.35*sobe)
  if(inicio){
    const a=max(0,t-.204),b=max(0,t-.457),d=max(0,t-.61)
    const fall=t<.204?.094*(1-(t/.204)**2):a<.253?.043*4*a/.253*(1-a/.253):b<.153?.016*4*b/.153*(1-b/.153):d<.093?.005*4*d/.093*(1-d/.093):0
    obj.position.y+=fall
    obj.position.x+=.153*(1-E(t,0,.711))
    obj.rotation.set(1.579+.447*(1-E(t,0,.667)),.298,.347+.944*(1-E(t,0,.673)))
  }
  if(volta&&aj>1.369)obj.position.copy(adult)
  const ingeriu=E(t,10.241,10.479)
  obj.visible=volta||t<10.467
  if(!volta)obj.position.addScaledVector(V(.019,.026,-.189),ingeriu)
  oc.position.x=obj.position.x;oc.position.z=obj.position.z;oc.material.opacity=.62*(1-E(obj.position.y,.041,.133))
  if(inicio){
    let u=E(t,0,1.438)
    shot(-.762+.95*u,.194+.554*E(t,0,1.638),.427-.176*u,obj.position.clone().add(V(-.01,.011,0)))
    return {titulo:'UM GRÃO DE MILHO',sub:'Caso real',desfoque:1.05}
  }
  if(volta){
   const zoom=E(t,at[25]+.008,at[26]+.548)
   if(t<at[26]+2.297){
    const center=target.clone().lerp(V(.047,1.722,-.221),zoom)
    shot(-.57+.329*zoom,.316-.156*zoom,mix(.349,4.189,zoom),center)
    return {titulo:zoom<.655?'NO CHÃO':'AO ALCANCE DA MÃO',tituloY:301,tituloTam:63,legendaY:1511,desfoque:1.11}
   }
   const mx=E(t,at[26]+2.272,at[27]+.936)
   let center=V(-.197,.203,1.308)
   center.x+=.585*leva;center.y+=.974*leva;center.z+=.083*leva
   shot(-.174+.231*mx,.387+.146*mx-.167*leva,1.628-.481*mx-.166*leva,center)
   return {titulo:'RETIRE DO CHÃO',sub:'Objetos pequenos',tituloY:366,tituloTam:66,legendaY:1519,desfoque:1.17}
  }
  if(t<at[3]+.178){
    let c=E(t,3.337,7.38),center=V(-.071,1.841,-1.766+1.403*chega)
    shot(-1.125+.744*c,.189-.053*c+.018*sin(2*t),5.27-1.234*chega,center)
    return {titulo:'RECONSTITUIÇÃO',sub:'Cruzeiro do Sul • AC',tituloY:298,tituloTam:57,subTam:62,legendaY:1498,desfoque:1.179}
  }
  const pinça=E(t,at[3]+.176,at[3]+1.67),sai=E(t,at[3]+1.742,at[4]-.189)
  let center=alvo.clone().add(V(-.058,.109,-.11))
  center.lerp(labio.clone().add(V(-.032,.281,-.244)),sai)
  const fim=E(t,at[4]-.152,at[5]-.068)
  shot(-.185+.473*pinça-.415*sai-.181*fim,.438+.116*pinça-.479*sai,1.179-.391*pinça+1.793*sai+.474*fim,center)
  return {titulo:t>at[4]-.48?'RECONSTITUIÇÃO':'',tituloY:298,tituloTam:61,legendaY:1514,desfoque:1.18-.358*sai}
 }
}
alcance.sombras=true
// Aeronave de transferência fictícia, sem matrícula, logotipos ou operador atribuído.
export function voo(s){
 const aviao=group(s)
 const ceu=mat(0xe3f6ff,.824,0),chapa=mat(0xf8fcff,.324,.155),vidro=mat(0x124266,.166,.37),satin=mat(0x8cabb4,.413,.344),escuro=mat(0x0e304b,.441,.07),turquesa=mat(0x17859d,.326,.19),lima=mat(0xf3a81a,.415,.125)
 const fundo=textura(32,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#285797');g.addColorStop(.22,'#3f8ac5');g.addColorStop(.5,'#82dafa');g.addColorStop(.71,'#cde9ff');g.addColorStop(1,'#80c8ed');c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 let pano=mesh(s,new T.PlaneGeometry(70,43),basic(0xffffff,{map:fundo}),0,1.884,-13.4)
 s.background=C(0x7ac4e7)
 const corpo=group(aviao)
 corpo.rotation.z=-PI/2
 // Do cone da cauda ao radome, o eixo local +Y aponta para a frente.
 lathe(corpo,mat(0xffffff,.276,.097),[[-2.956,.009,.009,-.252],[-2.79,.088,.072,-.223],[-2.136,.19,.165,-.146],[-1.273,.343,.318,-.038],[-.971,.384,.367,-.012],[-.468,.392,.38],[.494,.392,.38],[1.055,.392,.377],[1.472,.36,.361,.017],[1.768,.29,.334,.074],[2.018,.231,.254,.121],[2.441,.138,.163,.131],[2.617,.018,.017,.117]],{
   nu:143,nv:112,tint:(a,x,z,t,v,q)=>{
    let mark=a-.167+.526*E(x,-.427,-2.802)
    const body=C(0xeaf5ff).lerp(C(0x137a94),E(mark,.018,.044))
    return body.lerp(C(0xffb524),E(mark,-.092,-.082)-E(mark,-.041,-.031))
   }
 })
 function asa(g,ancho,span,pos,sweepX,ang,m){
  let a=group(g,...pos);a.rotation.x=ang
  let wing=grid(a,m,40,21,(u,v)=>{
   let theta=u*tau,d=ancho*(1-.679*v)
   return [-sweepX*v+.507*d*cos(theta),.091*d*sin(theta)*(1+.45*cos(theta)),span*v]
  });m.side=T.DoubleSide
  for(let f of [.427,.762]){
   let p=Array.from({length:11},(_,i)=>{
     let v=.04+i*.087,d=ancho*(1-.679*v)
     return [-sweepX*v-.507*d*f,.0915*d*sqrt(1-f*f)*(1-.45*f),span*v]
   })
   tube(a,satin,p,.005,17,5)
  }
  return a
 }
 let fans=[],beacons=[]
 for(let k of [-1,1]){
  const lado=group(aviao);lado.scale.z=k
  const primary=asa(lado,1.201,2.692,[-.061,-.215,.142],1.213,-.062,chapa)
  const fin=group(primary,-1.204,0,2.686)
  fin.rotation.x=-1.193
  asa(fin,.398,.446,[0,0,-.008],.22,.04,turquesa)
  ball(primary,mat(k<0?0x0ddc7c:0xc83626,.29,.09),-1.069,0,2.688,.051,.038,.033)
  const tail=asa(lado,.801,1.217,[-2.261,.908,.0],.538,.0,chapa)
  const mount=asa(lado,.618,.531,[-1.292,.079,.084],.156,-.063,satin)
  const eng=group(lado,-1.376,.146,.745)
  let fan=group(eng,.424,0,0);fans.push(fan)
  for(let [m,r,d,x,rx] of [[satin,.171,.169,-.479,.149],[escuro,.144,.167,-.534,.117],[turquesa,.235,.874,-.037,.203],[lima,.234,.086,.371,.236],[satin,.238,.038,.425,.24],[escuro,.204,.045,.432,.206]]){
   cyl(eng,m,r,d,x,0,0,rx,46).rotation.z=-PI/2
  }
  for(let j=0;j<14;j++){
   const o=group(fan);o.rotation.x=j*tau/14
   rb(o,satin,.024,.159,.022,.007,.035,.113,0).rotation.x=.202
  }
  ball(eng,satin,.468,0,0,.064,.052,.052)
  for(let j=0;j<7;j++){
   let x=-.735+j*.29
   ball(lado,satin,x,.101,.361,.072,.088,.026)
   ball(lado,vidro,x,.102,.368,.059,.075,.028)
  }
  contorno(lado,satin,[[.874,-.179,.341],[.871,.176,.338],[.931,.247,.292],[1.168,.247,.287],[1.239,.156,.34],[1.239,-.182,.338],[1.19,-.261,.297],[.927,-.262,.296],[.874,-.179,.341]],.009,43,6)
  rb(lado,satin,.073,.019,.018,.005,1.16,-.075,.372)
  const wind=(u,v)=>{
   let f=u*(1-.312*v)
   let a=.13+.489*v+.092*u+u**3*(1.35-.486*v)
   return [1.421+.628*f,-.012-.113*f+(.384-.145*f)*sin(a),(.392-.083*f)*cos(a)]
  }
  let gl=grid(lado,vidro,18,8,wind);vidro.side=T.DoubleSide
  for(let j of [0,.579,1])tube(lado,chapa,[wind(j,0),wind(j,.41),wind(j,1)],.014,11,6)
  for(let j of [0,1])tube(lado,chapa,[wind(0,j),wind(.61,j),wind(1,j)],.011,11,6)
 }
 // Deriva trapezoidal e estabilizador alto.
 const fin=group(aviao,-2.219,.054,0)
 const ta=asa(fin,.951,.913,[.092,0,0],.391,-PI/2,turquesa)
 for(let k of [-1,1]){
  const logo=group(fin,-.146,.476,.091*k)
  rb(logo,white,.296,.079,.012,.006,0,0,0)
  rb(logo,white,.079,.294,.012,.006,0,0,0)
 }
 const r=random(27),cloud=[]
 for(let i=0;i<26;i++){
  const p=group(s,0,(i%2?1:-1)*(1.6+6.471*r()),-11.075+8.628*r())
  const scale=.561+1.12*r()
  p.scale.setScalar(scale);cloud.push([p,r(),scale])
  for(let j=0;j<6;j++){
   let q=ball(p,ceu,(j-2)*.492,r()*.368-.048*(j-2)**2,r()*.389,.591+.394*r(),.18+.406*r(),.476+.153*r())
   q.rotation.set(-.12*r(),.11*r(),.129*r())
  }
 }
 return (t,shot)=>{
  let a=t-1.43,q=cl(a/1.91),u=E(q,.03,1)
  for(let [p,i,z] of cloud)p.position.x=21*((i-.133*a*z+5)%1)-10.5
  for(let p of fans)p.rotation.x=t*41
  aviao.rotation.set(-.092+.562*q,-.349+.387*q,.214-.03*sin(q*3))
  aviao.position.set(.112+.198*q+.221*(1-u),-.213+.53*q,.178)
  shot(.421-.444*u,.214+.06*u,7.535-1.105*sin(q*PI)+.223*q,V(.019,.008,.119),.005-.052*q)
  return {titulo:'ACRE → SANTA CATARINA',sub:'Transferência aérea',desfoque:1.196}
 }
}
