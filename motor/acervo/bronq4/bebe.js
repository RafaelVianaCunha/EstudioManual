import {T,V,PI,cos,sin,exp,min,max,abs,sqrt,mix,E,cl,random,mesh,mat,basic,rb,cyl,rod,group,ball,tube,grid,back,motes} from './kit.js'
import {contorno,lathe,pano,sombra,costura,terracota,textura,interpolar} from './oficina.js'
const tau=PI*2,rnd=random(5266)
const corPele=0xc87b51,skin=terracota(corPele,.561),salm=terracota(0xad5440),fino=terracota(0x995035),clarear=terracota(0xf2ad84,.415),coffee=mat(0x2b1516,.613,.01),oro=mat(0xffcb57,.336,.186),white=mat(0xfff0d9,.399,.004)
const jeans=pano(0x0e7886,[2,3],.003),linha=pano(0xffc566),pesponto=mat(0xffda89,.77,0),gola=pano(0xede2c5),ocre=pano(0xf49c27,[1.5,1.5],.0021),fecho=mat(0x2d283e)
const blinkAt=(t,b)=>E(t,b-.087,b-.012)-E(t,b+.02,b+.124)
function olhos(p,k){
 // Córnea convexa. O recorte das pálpebras diminui a área exposta sem achatar a íris.
 const g=group(p,k*.356,-.089,.778)
 g.rotation.y=k*.364
 const iris=textura(512,512,(c,w,h)=>{
  let r=random(832),x=255,y=255
  c.fillStyle='#fff6e0';c.fillRect(0,0,w,h)
  let rad=c.createRadialGradient(x,y,12,x,y,127)
  rad.addColorStop(0,'#160c19');rad.addColorStop(.56,'#3e221f');rad.addColorStop(.71,'#995733')
  rad.addColorStop(.94,'#512624');rad.addColorStop(1,'#24141c')
  c.fillStyle=rad;c.beginPath();c.arc(x,y,127,0,tau);c.fill()
  for(let j=0;j<236;j++){
   const a=j*2.399963,d=87+18*r(),e=98+26*r()
   c.strokeStyle=j%3?'#4815246b':'#ffd98469';c.lineWidth=1.4*r()+.56
   c.beginPath();c.moveTo(x+d*sin(a),y+d*cos(a));c.lineTo(x+e*sin(a),y+e*cos(a));c.stroke()
  }
  c.fillStyle='#180f19';c.beginPath();c.arc(x,y,85,0,tau);c.fill()
  rad=c.createLinearGradient(0,108,0,260);rad.addColorStop(0,'#301025b2');rad.addColorStop(1,'#260e2a00')
  c.fillStyle=rad;c.beginPath();c.arc(x,y,128,0,tau);c.fill()
  rad=c.createRadialGradient(212,195,1,212,195,32)
  rad.addColorStop(0,'#ffffff');rad.addColorStop(.7,'#fffdf7');rad.addColorStop(1,'#f8fcff00')
  c.fillStyle=rad;c.beginPath();c.arc(212,195,36,0,tau);c.fill()
  c.fillStyle='#fffff9';c.beginPath();c.arc(304,296,13,0,tau);c.fill()
 })
 const eyeMat=mat(0xfffaff,.282,0,{map:iris,side:T.DoubleSide})
 const nu=36,nv=18
 const zone=grid(g,eyeMat,nu,nv,(u,v)=>[u,v,0])
 const edge=mat(0x462124,.545,.006),lid=mat(0xbc684a,.78,0)
 const eyeTop=contorno(g,edge,[[0,0,0,1],[.01,.01,0,1]],.014,36)
 const eyeLow=contorno(g,lid,[[0,0,0,1],[.01,.01,0,1]],.01,36)
 const eyelid=grid(g,mat(0xc57b53,.688,.003,{side:T.DoubleSide}),nu,6,(u,v)=>[u,v,0])
 const brow=group(g,0,.261,.037)
 contorno(brow,coffee,[[-.169*k,-.01,0,.15],[-.125*k,.021,.028,.82],[-.051*k,.037,.042,1.03],[.055*k,.026,.046,.86],[.119*k,.001,.037,.654],[.185*k,-.045,.007,.058]],.031,36)
 // O contorno do olho acompanha a bochecha quando a pálpebra fecha.
 function shape(b){
  const p=zone.geometry.attributes.position,uv=zone.geometry.attributes.uv,lidp=eyelid.geometry.attributes.position
  const up=[],dn=[]
  for(let i=0;i<=nu;i++){
   let u=i/nu,x=(u-.5)*.439,profile=sqrt(max(0,1-(u*2-1)**2))
   const low=-.143*profile-.004*x*k
   const high=mix(.164*profile,.006-.031*profile,b)
   const bottom=mix(low,-.016-.031*profile,b)
   const z=(x,y)=>.119-1.523*x*x-1.156*y*y
   for(let j=0;j<=nv;j++){
    const y=mix(bottom,high,j/nv),idx=i*(nv+1)+j
    p.setXYZ(idx,x,y,z(x,y));uv.setXY(idx,.5+x/.574,.5+y/.574)
   }
   for(let j=0;j<=6;j++){
    let w=j/6,y=mix(high,.233*profile,w)
    lidp.setXYZ(i*7+j,x,y,z(x,y)-w*.083+.008*sin(w*PI)-.002)
   }
   up.push([x,high,z(x,high)+.001,.04+profile])
   dn.push([x,bottom,z(x,bottom)-.001,.04+.871*profile])
  }
  p.needsUpdate=uv.needsUpdate=lidp.needsUpdate=true
  zone.geometry.computeVertexNormals();eyelid.geometry.computeVertexNormals()
  eyeTop.userData.atualizar(up);eyeLow.userData.atualizar(dn)
  zone.visible=b<.943
  eyeLow.visible=b<.68
 }
 shape(0)
 let last=0
 return (t,x,y,b,str)=>{
  if(last!==b){shape(b);last=b}
  // Milímetros de convergência, com a pupila acompanhando a mão.
  iris.offset.x=(.014*k-x)/.574
  iris.offset.y=-y/.574
  brow.rotation.z=k*(-.053-.083*str)
  brow.position.y=.258+.016*cos(t*4)+str*.083
 }
}
function cabelo(h){
 const g=group(h)
 const swatch=[0x251824,0x281821,0x341c21,0x361f24,0x392324,0x311b21,0x2b1720].map(c=>mat(c,.606,.031))
 // A touca envolve toda a cabeça, com a linha de implantação mais baixa na nuca.
 const shell=(a,p)=>{
  const c=cos(a),q=sin(a)
  const t=mix(-.504+.718*E(c,-.66,.54)+.102*E(c,.41,1)+.036*sin(7*a),PI/2,p)
  let y=.192+1.176*sin(t),w=1.059*cos(t),z=-.115+1.132*cos(t)*c
  return [w*q,y,z]
 }
 let scalp=grid(g,mat(0x291a22,.639,.004,{side:T.DoubleSide}),128,57,(u,v)=>shell(u*tau,v))
 const r=random(2184)
 for(let [n,p,d,th] of [[20,.038,.211,0],[18,.206,.225,.166],[16,.408,.223,.033],[12,.599,.21,.188],[7,.769,.204,.384],[3,.918,.179,.31]]){
  for(let j=0;j<n;j++){
   let a=j*tau/n+th+.049*r(),v=p+.046*r()-.022
   let q=V(...shell(a,v))
   let w=d*(.813+.351*r())
   const k=group(g,q.x*.967,q.y-.047,q.z-.027)
   k.rotation.order='YXZ';k.rotation.set(-v*PI*.46,a,-.4+.831*r())
   let c=(j+7*Math.floor(173*p))%7
   const lock=ball(k,swatch[c],0,0,-.036,w*(1.119+r()*.19),w*(1.097+.144*r()),w*.921)
   const pos=lock.geometry.attributes.position
   for(let l=0;l<pos.count;l++){
    let x=pos.getX(l),y=pos.getY(l),z=pos.getZ(l)
    let f=1+.023*sin(9*x+3*y+.64*cos(z*2.96))+.017*sin(9*y+5*z)
    pos.setXYZ(l,x*f,y*f,z*f)
   }
   lock.geometry.computeVertexNormals()
   if(q.z<-.441&&q.x>.421)continue
   // Mechas a sós e em pares, enroladas sobre um núcleo de cabelo.
   for(let l=0;l<(p<.25?7:4);l++){
    const t0=-.836+.079*l+.117*r(),span=3.972+.365*r()
    let z=w*(.615+.047*l),rad=w*(.935-.099*l)
    let points=Array.from({length:15},(_,ii)=>{
     let u=ii/14,t=u*span+t0,scale=.13+Math.pow(sin(PI*u),.354)
     return [rad*cos(t)*1.176-.012*l,rad*sin(t)*1.112-.016*l,z-.043+.025*cos(t)+.02*sin(t*3),scale]
    })
    contorno(k,swatch[(c+Math.floor(l/2))%7],points,.021+.009*r(),22,7)
   }
  }
 }
 const babyhair=swatch[1]
 for(let k of [-1,1]){
  let p=group(g,k*.953,.117,.166)
  p.rotation.y=1.45*k
  for(let j=0;j<6;j++)contorno(p,babyhair,[[-.035*k,.147,.041,.027],[-.052*k,.049*j/5,.041,.022],[(.011*j-.018)*k,-.074-.016*cos(j),.009,.001]],1,18,6)
 }
 return g
}
export function rosto(g){
 const h=group(g),base=terracota(0xffffff,.603,.001)
 const c=new T.Color(corPele),rosado=new T.Color(0xd36448),sombraOlho=new T.Color(0x96503a)
 lathe(h,base,[[-.919,.014,.014,0,.337],[-.861,.35,.366,0,.341],[-.724,.609,.61,0,.239],[-.493,.803,.786,0,.106],[-.227,.944,.906,0,-.007],[.062,.98,.975,0,-.092],[.351,.989,.996,0,-.127],[.667,.897,.913,0,-.16],[.929,.693,.769,0,-.159],[1.123,.395,.442,0,-.109],[1.21,.006,.009,0,-.107]],{
 nu:128,nv:128,
 edit:(x,y,z,u,v,a)=>{
  let f=E(cos(a),0,.49)
  z+=f*(.094*exp(-((abs(x)-.473)**2/.046+(y+.373)**2/.061))-.022*exp(-((abs(x)-.36)**2/.021+(y+.059)**2/.039))+.149*exp(-(x*x/.0144+(y+.31)**2/.0068))+.036*exp(-(x*x/.013+(y+.215)**2/.071))+.028*exp(-(x*x/.113+(y+.464)**2/.061)))
  return [x,y,z]
 },
 tint:(x,y,z,u,v,a)=>c.clone().lerp(rosado,E(z,.11,.63)*.822*exp(-((abs(x)-.514)**2/.048+(y+.356)**2/.023))).lerp(sombraOlho,.38*E(z,.11,.63)*exp(-((abs(x)-.376)**2/.045+(y+.039)**2/.028)))})
 let eyes=[]
 for(let k of [-1,1]){
  const o=group(h,.94*k,-.174,-.066)
  o.rotation.y=k*.447
  ball(o,skin,0,0,0,.206,.263,.136)
  ball(o,salm,k*.013,.01,.051,.154,.193,.104)
  ball(o,skin,-.047*k,-.073,.091,.094,.122,.088)
  contorno(o,skin,[[.021*k,.137,.097,.15],[.101*k,.091,.151,.91],[.114*k,-.012,.139,.83],[.051*k,-.08,.139,.23]],.026)
  eyes.push(olhos(h,k))
  for(let i=0;i<4;i++){
   let x=.408+.171*rnd(),y=-.321-.05*rnd()
   let mid=.898*sqrt(1-(x/.924)**2)+.08*exp(-((x-.473)**2/.046))+.045
   ball(h,mat(0xb35e40,.76,0),k*x,y,mid-.022,.007+rnd()*.005,.007,.007)
  }
  ball(h,fino,.062*k,-.344,1.029,.023,.011,.012).rotation.z=-.207*k
 }
 const lock=cabelo(h)
 const mouth=group(h,0,-.525,.904)
 mouth.rotation.x=-.274
 const lip=mat(0xb65e48,.644,.013),inside=mat(0x541f28,.814,0)
 ball(mouth,lip,0,-.006,-.01,.174,.106,.041)
 ball(mouth,inside,0,.009,-.006,.159,.088,.048)
 ball(mouth,salm,0,-.037,.035,.103,.02,.01)
 return(t,olharX,olharY,abre=0,blink=0)=>{
  lock.rotation.x=.009*cos(t*6)
  for(let anim of eyes)anim(t,olharX,olharY,blink,abre)
  mouth.scale.y=.388+.761*abre
  mouth.scale.x=1-.287*abre
  return V(0,-.53,.932)
 }
}
// Mão apoiada pelo punho, falanges com afilamento e unha curta de criança.
export function mao(g,lado,ativa=false,pessoa=false){
 const p=group(g)
 const ton=pessoa?terracota(0x995438):skin
 const palma=lathe(p,ton,[[-.104,.03,.036,0,-.058],[-.096,.18,.13,0,-.085],[-.054,.231,.224,0,-.086],[.02,.24,.228,0,-.091],[.078,.213,.193,0,-.1],[.123,.132,.109,0,-.109],[.136,.01,.01,0,-.109]],{nu:30,nv:38})
 const arr=[]
 for(let j=0;j<4;j++){
  const x=lado*(j-1.44)*.102
  const d=group(p,x,-.006,.054-.012*abs(j-1.21));arr.push(d)
  const w=1-.076*abs(j-1)
  d.scale.set(w,w,w)
  contorno(d,ton,[[0,.014,-.036,.058],[0,.003,.047,.071],[0,-.017,.118,.064],[0,-.031,.184,.063],[0,-.044,.245,.052],[0,-.049,.265,.024],[0,-.049,.272,.001]],1,27,17)
  ball(d,clarear,0,.021,.214,.031,.014,.035).rotation.x=.238
  contorno(d,ton,[[.04,.033,.127,.002],[0,.048,.13,.003],[-.04,.033,.127,.002]],1,8,6)
 }
 const polegar=group(p,-lado*.154,-.006,-.116)
 contorno(polegar,ton,[[.019*lado,.017,-.079,.052],[-.055*lado,.009,-.024,.086],[-.111*lado,-.033,.038,.074],[-.136*lado,-.039,.113,.072],[-.143*lado,-.049,.17,.063],[-.142*lado,-.048,.226,.033],[-.141*lado,-.049,.239,.002]],1,32,16)
 const nail=ball(polegar,clarear,-.15*lado,.017,.17,.037,.013,.038)
 nail.rotation.x=.22
 return {p,act(t,pegou){
   let q=ativa?pegou:0
   for(let j=0;j<arr.length;j++){
    const d=arr[j]
    d.rotation.y=(j-1.6)*.144*lado
    d.rotation.x=(j===0?.368:.461)*q
    if(ativa&&j===0){
      d.rotation.y=-lado*(.169+.126*q)
      d.position.y=-.003-.001*q
      d.position.z=.062-.012*q
    }
   }
   polegar.position.set(-lado*(.148+.061*q),-.006+.032*q,-.106+.153*q)
   polegar.rotation.set(.094+.369*q,lado*.119*q,0)
 }}
}
function cinta(g,p0,c,r){
 const curve=new T.CatmullRomCurve3(p0.map(p=>V(...p)))
 const l=mesh(g,new T.TubeGeometry(curve,39,r,25),c)
 l.scale.z=.42;return l
}
export function bebe(s){
 const move=group(s),front=group(move),h=group(front),visage=rosto(h)
 // Macacão com vira, bolso e botões.
 const camiseta=group(front,0,1.405,-.897)
 const costas=lathe(camiseta,ocre,[[-1.06,.09,.11],[-.873,.493,.48],[-.623,.672,.543],[.028,.692,.592],[.438,.739,.561],[.741,.727,.492],[.883,.545,.438],[.968,.28,.304],[.994,.151,.152]],{edit:(x,y,z,u,v,a)=>[x+.011*cos(11*a+u*14),y,z+.019*sin(9*a+4*u)*sin(PI*u)]})
 const coxa=lathe(camiseta,jeans,[[-1.218,.131,.139],[-1.156,.41,.415],[-.985,.681,.596],[-.724,.757,.636],[-.332,.737,.641],[-.14,.738,.644],[-.122,.749,.655],[-.085,.746,.655],[-.057,.737,.637],[-.056,.636,.524]],{nu:48,nv:65,edit:(x,y,z,u,v,a)=>[x+.019*sin(10*a+5*u),y,z+.022*sin(11*a+4*u)]})
 camiseta.rotation.x=1.17
 ball(front,skin,.0,1.892,-.117,.39,.42,.397)
 const bib=group(front,.0,1.59,.045)
 // Painel de brim com costura curva.
 const panoCorpo=lathe(bib,jeans,[[-.524,.194,.191,0,-.249],[-.275,.466,.34,0,-.167],[-.03,.565,.327,0,-.068],[.16,.487,.246,0,-.036],[.254,.33,.147,0,-.008]],{nu:36,nv:51})
 panoCorpo.rotation.x=.095
 for(let k of [-1,1]){
  const band=[[.393*k,-.011,.216],[.418*k,.153,.183],[.471*k,.256,-.024],[.524*k,.267,-.333],[.501*k,.067,-.717]]
  contorno(bib,jeans,band,.103,32,19,.474)
  const btn=cyl(bib,oro,.076,.041,k*.409,.017,.299,.083)
  btn.rotation.x=1.464
  ball(bib,fecho,k*.409,.016,.318,.026,.026,.01)
  const neck=mesh(bib,new T.TorusGeometry(.411,.058,16,59,PI),gola)
  neck.position.set(0,.202,-.046);neck.rotation.x=PI*.533;neck.rotation.z=.17
 }
 const pocket=group(bib,.008,-.113,.259)
 rb(pocket,pano(0x198790),.402,.253,.044,.069,0,0,0)
 rb(pocket,pano(0x0e6577),.419,.042,.046,.013,0,.079,.009)
 costura(pocket,pesponto,[[-.173,.042,.022],[-.146,-.084,.023],[0,-.102,.028],[.146,-.084,.022],[.173,.042,.022]],.0048,26)
 // Bordado de um sol no bolso.
 ball(pocket,linha,0,-.022,.043,.052,.052,.011)
 for(let i=0;i<8;i++)ball(pocket,linha,.075*sin(PI*i/4),-.022+.075*cos(PI*i/4),.046,.006,.013,.008).rotation.z=-i*PI/4
 const legs=[]
 for(let k of [-1,1]){
  const knee=group(move,.531*k,.322,-1.681),sock=group(knee,.113*k,-.001,-.693)
  ball(knee,jeans,.04*k,.403,-.14,.393,.659,.453).rotation.x=-.354
  ball(knee,skin,.018*k,.017,.066,.313,.315,.362)
  contorno(knee,skin,[[.018*k,.036,.031,.277],[.099*k,-.044,-.343,.233],[.107*k,-.017,-.716,.192],[.124*k,.081,-1,.141]],1,29,24)
  const meia=contorno(sock,gola,[[0,-.017,-.011,.233],[0,-.035,-.066,.237],[0,.031,-.189,.211],[0,.146,-.389,.237],[0,.267,-.473,.221],[0,.406,-.489,.166],[0,.472,-.49,.04]],1,32,19)
  for(let a=0;a<2;a++)cyl(sock,a?linha:jeans,.238,.037,0,-.024,-.036-a*.062).rotation.x=PI/2
  const hem=mesh(knee,new T.TorusGeometry(.331,.048,11,49),pano(0x238c95),.029*k,.216,-.012)
  hem.rotation.x=PI/2-.405
  // Bolso lateral preso à perna do macacão.
  const side=group(knee,k*.408,.435,-.124)
  side.rotation.order='XYZ';side.rotation.x=-.354;side.rotation.y=k*PI/2
  const cloth=pano(0x177e89,[1.11,1.08])
  rb(side,cloth,.389,.298,.076,.034,0,0,0)
  rb(side,pano(0x0b6576),.405,.08,.058,.017,0,.102,.017)
  rb(side,pano(0xd33b25),.073,.053,.023,.01,-.193,.069,.007)
  costura(side,pesponto,[[-.166,.056,.039],[-.154,-.11,.039],[0,-.13,.039],[.154,-.11,.039],[.166,.056,.039]],.006,22)
  ball(side,oro,0,.088,.043,.029,.028,.011)
  const contacto=sombra(move,k*.56,.041,-1.718,.641,1.051,.446);legs.push({k,knee,sock,contacto})
 }
 function braco(k){
  const m=mao(s,k,k===-1)
  const ombro=ball(s,ocre,0,0,0,.302,.348,.302)
  const sleeve=contorno(s,ocre,[[0,0,0,1],[0,0,1,1]],1,30,30)
  const bainha=contorno(s,gola,[[0,0,0,1],[0,0,1,1]],1,9,21)
  const faixa=contorno(s,linha,[[0,0,0,1],[0,0,1,1]],1,9,21)
  const ante=contorno(s,skin,[[0,0,0,1],[0,0,1,1]],1,52,30)
  const sh=sombra(s,0,.012,.775,.416,.499,.47,0x48221a)
  return (base,elbow,hand,ang,pick,t)=>{
    m.p.position.copy(hand)
    m.p.rotation.set(...ang)
    m.act(t,pick)
    const w=V(0,.012,-.215).applyQuaternion(m.p.quaternion).add(hand)
    ombro.position.copy(base)
    sh.position.y=.011+.03*(1-E(hand.z,-.289,.036));sh.position.x=hand.x;sh.position.z=hand.z+.016
    sh.material.opacity=.53*(1-E(hand.y,.13,.711))
    let step=(a,b,t,r)=>[...a.clone().lerp(b,t).toArray(),r]
    sleeve.userData.atualizar([step(base,elbow,-.088,.204),step(base,elbow,.156,.306),step(base,elbow,.442,.291),step(base,elbow,.654,.262),step(base,elbow,.726,.272),step(base,elbow,.764,.198)])
    bainha.userData.atualizar([step(base,elbow,.635,.273),step(base,elbow,.682,.275),step(base,elbow,.748,.272)])
    faixa.userData.atualizar([step(base,elbow,.587,.278),step(base,elbow,.608,.278)])
    ante.userData.atualizar([step(base,elbow,.473,.196),step(base,elbow,.829,.214),step(base,elbow,.983,.209),step(elbow,w,.218,.215),step(elbow,w,.538,.203),step(elbow,w,.796,.161),step(elbow,w,.866,.166),step(elbow,w,.926,.159),step(elbow,w,1.04,.136),step(elbow,w,1.141,.094),step(elbow,w,1.183,.004)])
  }
 }
 const a=braco(-1),b=braco(1)
 const sh=sombra(move,0,.039,-1.265,1.419,2.149,.469)
 return (t,{chega,pega,sobe,avanca,volta,target})=>{
  const solta=E(t,10.391,10.966)*(1-E(t,12.08,12.56)),tosse=solta*(.21+.79*sin((t-10.48)*6)**2)
  const z=-1.096*(1-chega)
  move.position.set(0,0,z)
  let walk=sin(PI*chega*2),balance=.109*walk
  front.position.set(balance,.112*abs(walk)-.083*avanca+.057*sobe,.106*avanca)
  let turn=-.081-.166*(1-avanca)-.056*volta
  h.position.set(.003-.052*avanca,2.462-.084*tosse+.015*cos(4*t)-.178*avanca+.165*sobe,.086+.132*avanca)
  h.rotation.set(.278+.147*avanca-.339*sobe+.192*tosse+.039*sin(t*2.79),turn+.068*sobe-.059*solta,.023*cos(t*3.3)-.055*avanca)
  const tempo=chega+.034*avanca
  let blink=blinkAt(t,5.263)+blinkAt(t,7.346)+blinkAt(t,63.23)+blinkAt(t,10.756)+blinkAt(t,11.271)
  if(chega===0)blink=0
  const local=visage(t,-.018+.016*sobe,-.044-.013*avanca+.015*sobe,.116+.293*pega+.432*sobe+.165*tosse,cl(blink))
  for(let {k,knee,sock,contacto} of legs){
    knee.position.z=-1.667+.279*k*walk
    knee.position.y=.331+.116*max(0,k*walk)-.014*avanca
    knee.rotation.y=-.147*k-.141*walk
    contacto.position.z=knee.position.z-.23
    sock.rotation.x=-.22+.113*sin(6*t)
  }
  h.updateWorldMatrix(true,false)
  const labio=h.localToWorld(local)
  const ombro=(k)=>V(k*.619+balance,1.592+front.position.y,-.346+z+.101*avanca)
  let support=V(.746,.161,.552+z-.134*walk),cot=V(.875+balance,.842,.034+z-.15*walk)
  support.y+=.223*max(0,-walk)
  b(ombro(1),cot,support,[.077,-.116-.089*walk,0],0,t)
  let base=target.clone()
  let rest=V(-.737,.149+.24*max(0,walk),.542+z+.203*walk)
  let ang=[.061+.077*avanca+.09*pega-.75*sobe,.145-.159*avanca,.059*avanca+.418*sobe]
  // Levar o centro da pinça digital ao alvo, translado conjunto após o contato.
  let rot=new T.Quaternion().setFromEuler(new T.Euler(...ang))
  const center=V(.268,-.057-.053*pega,.251-.022*pega)
  base.lerp(labio.clone().add(V(-.017,.016,.095)),sobe)
  base.y+=pega*.009
  let hand=base.clone().sub(center.applyQuaternion(rot))
  hand.y+=.015+.054*(1-pega)
  hand.z-=volta*.344+.078*(1-pega)
  hand.lerp(rest,1-avanca)
  hand.lerp(V(-.711,.929,.885),solta)
  ang[0]+=.435*solta;ang[1]+=.594*solta;ang[2]-=.501*solta
  let elbow=V(-.926+balance-.17*sobe,.772+.328*sobe-.31*solta-.011*avanca+.16*max(walk,0),.146+z+.437*avanca-.047*sobe)
  a(ombro(-1),elbow,hand,ang,pega*(1-.818*solta),t)
  return {alvo:base,labio,hand}
 }
}
