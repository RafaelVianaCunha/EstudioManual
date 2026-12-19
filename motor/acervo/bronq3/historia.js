import {at} from './falas.js'
import {T,V,PI,cos,sin,exp,min,max,abs,sqrt,mix,E,cl,random,mesh,mat,basic,rb,cyl,rod,group,ball,tube,grid,back,motes} from './kit.js'
const white=mat(0xfff2dc,.53,0),sunny=mat(0xffac27,.43,.08),blue=mat(0x106788,.56,0),teal=mat(0xca3032,.57,0),cream=mat(0xffecd5,.74,0)
import {milho,pot} from './cenas.js'
export function alcance(s){
 const skin=mat(0xc47a4a,.57,.02),flesh=mat(0xa4533b),dark=mat(0x2b1a1c,.6,.03),coffee=mat(0x482228,.59,0),mint=mat(0x0a949a),cream=mat(0xfff9f2)
 s.background=new T.Color(0x92dbcc)
 rb(s,mat(0x79b4a6),24,18,.2,.02,0,1,-4)
 const frame=mat(0xf3ead6)
 rb(s,basic(0xfff3b3),4,4,.2,.1,-2,1,-3.6)
 for(let j=0;j<3;j++){
   rb(s,frame,.129,4.18,.26,.042,-4+2*j,1,-3.49)
   rb(s,frame,4,.129,.26,.042,-2,-1+2*j,-3.49)
 }
 const wood=mat(0xc08552)
 rb(s,wood,17,.18,1,.04,0,-.65,-3)
 const flor=pot(s,1.92,-.56,-2.73,1.03)
 const body=group(s),h=group(body)
 ball(h,skin,0,.04,0,.954,.99,.911)
 ball(h,skin,0,-.287,.104,.879,.649,.825)
 ball(h,dark,0,.421,-.171,1.007,.813,.923)
 const prng=random(3822)
 for(let i=0;i<16;i++){
  let a=i*2.4
  ball(h,i%3?dark:coffee,.787*sin(a),.72+.104*sin(2*a)+prng()*.219,.652*cos(a),.328,.314,.32)
 }
 const eyes=[]
 for(let k of [-1,1]){
  ball(h,skin,k*.95,-.183,0,.18,.247,.116)
  ball(h,flesh,k*.993,-.181,.065,.105,.142,.087)
  const e=group(h,k*.381,-.097,.805)
  e.rotation.y=.42*k
  ball(e,cream,0,0,0,.212,.226,.097)
  const iris=group(e,0,0,.085)
  ball(iris,coffee,0,0,0,.139,.157,.052)
  ball(iris,dark,0,0,.035,.113,.121,.025)
  ball(iris,basic(0xffffff),-.039,.069,.064,.037)
  ball(iris,white,.045,-.044,.061,.018)
  const brow=group(h,.384*k,.213,.79)
  brow.rotation.y=.37*k
  tube(brow,dark,[[-.19*k,0,.032],[-.071*k,.04,.031],[.042*k,.03,.022],[.165*k,-.025,-.012]],.036)
  const lid=group(h,k*.381,-.097,.861)
  lid.rotation.y=.42*k
  tube(lid,dark,[[-.169,0,-.019],[0,.038,.024],[.172,-.004,-.018]],.021)
  eyes.push({e,k,iris,brow,lid})
  for(let i=0;i<6;i++){
   let x=prng()*.202+.403,y=-.32-.077*prng()
   ball(h,flesh,x*k,y,.106+.827*sqrt(1-(x/.874)**2-((y+.28)/.65)**2),.014)
  }
 }
 ball(h,skin,0,-.29,.916,.121,.099,.122)
 const mouth=ball(h,coffee,0,-.539,.863,.133,.092,.039)
 // Piso contínuo e ponto de vista rente ao chão.
 const planks=[0xc08459,0xb6754c,0xd09962].map(v=>mat(v,.73,.014))
 for(let j=-6;j<11;j++)rb(s,planks[(j+6)%3],18,.162,.919,.011,0,-2.079,j*.92)
 rb(s,cream,11,.261,.151,.02,0,-1.872,-3.721)
 const sea=mat(0x117676,.57,.01)
 const carpet=rb(s,sea,6.433,.04,4,.012,.253,-1.989,-.82)
 const red=mat(0xe04934,.43,.06),yellow=mat(0xffba21,.47,.02)
 for(let [x,z,c,rot] of [[-1.46,1.73,mint,.41],[-1.82,2.11,red,.12],[1.74,.61,yellow,1.17],[1.69,1.43,red,.4]]){
  const bloco=group(s,x,-1.732,z);bloco.rotation.y=rot
  rb(bloco,c,.523,.526,.525,.054,0,0,0)
  cyl(bloco,cream,.162,.026,0,0,.261).rotation.x=PI/2
  cyl(bloco,c,.108,.026,0,0,.27).rotation.x=PI/2
 }
 const bola=group(s,1.234,-1.681,2.084)
 ball(bola,mint,0,0,0,.311)
 for(const k of [-1,1])cyl(bola,cream,.303,.052,0,k*.099,0,.303,72)
 bola.rotation.z=-.74
 const alvo=milho(s,0,0,0,.084)
 const torso=group(body)
 ball(torso,mint,0,-1.166,-.612,.797,.618,1.068).rotation.x=.15
 ball(torso,skin,0,-.794,-.087,.336,.366,.39)
 ball(torso,cream,0,-.892,-.091,.416,.103,.41)
 for(let j=-1;j<=1;j++)ball(torso,j===0?sunny:cream,.136*j,-1.059,.411,.049,.05,.028)
 for(let k of [-1,1]){
  ball(torso,sea,k*.464,-1.386,-1.427,.493,.433,.522)
  ball(torso,skin,k*.563,-1.666,-1.269,.314,.314,.412)
 }
 const side=group(s)
 ball(side,skin,.708,-1.839,.627,.246,.118,.247)
 for(let k=0;k<4;k++){
  ball(side,skin,.739+(k-1.55)*.113,-1.894,.839-.027*abs(k-1),.064,.074,.159)
 }
 ball(side,skin,.498,-1.864,.712,.092,.073,.147).rotation.y=-.591
 function brazo(k){
  const parts=[]
  for(let j=0;j<2;j++)parts.push(ball(s,j?skin:mint,0,0,0,.2,.2,.2))
  const joint=ball(s,skin,0,0,0,.181)
  const sh=ball(s,mint,0,0,0,.27)
  return(a,b,c)=>{
   joint.position.copy(b);sh.position.copy(a)
   for(let [j,u,v] of [[0,a,b],[1,b,c]]){
    let o=parts[j],r=j?.165:.248
    o.position.copy(u).lerp(v,.5);o.quaternion.setFromUnitVectors(V(0,1,0),v.clone().sub(u).normalize())
    o.scale.set(r,.5*u.distanceTo(v)+.096,r*.992)
   }
  }
 }
 const apoio=brazo(1),braco=brazo(-1)
 const hand=group(s)
 ball(hand,skin,-.154,.159,-.291,.244,.141,.249).rotation.y=.358
 const ix=group(hand),pol=group(hand)
 const unha=mat(0xf2b88a,.5,.02)
 for(let [g,k] of [[ix,-1],[pol,1]]){
  tube(g,skin,[[-.123+.13*k,.168,-.256],[.142*k,.123,-.138],[.134*k,.025,-.007]],.077,24,19)
  ball(g,skin,.134*k,.023,.0,.081,.08,.093)
  ball(g,unha,.134*k,.038,.075,.046,.043,.024)
 }
 for(let j=0;j<3;j++){
  ball(hand,skin,-.254-.076*j,.093,-.115-.084*j,.069,.095,.146-.016*j).rotation.x=.48
 }
 const target=V(.026,-1.941,1.687)
 // Um adulto recolhe o milho antes que os dedos da criança cheguem a ele.
 const adulto=group(s),pele=mat(0x9d5435,.59,.014),nail=mat(0xd59472,.49,.012)
 const polegar=group(adulto),indicador=group(adulto)
 tube(polegar,pele,[[.782,.939,.219],[.487,.634,.203],[.299,.357,.132],[.217,.097,.034]],.146,28,16)
 ball(polegar,pele,.217,.098,.033,.155,.141,.149)
 ball(polegar,nail,.244,.154,.159,.087,.103,.031).rotation.z=-.35
 tube(indicador,pele,[[.689,.924,-.063],[.137,.844,-.057],[-.164,.526,-.024],[-.164,.086,0]],.118,41,21)
 ball(indicador,pele,-.164,.086,0,.125,.123,.129)
 ball(indicador,nail,-.17,.116,.109,.077,.094,.028)
 ball(adulto,pele,.824,1.108,.082,.584,.497,.353)
 for(let i=0;i<3;i++)ball(adulto,pele,.293+.221*i,.662,-.187-.067*i,.146,.263,.168).rotation.z=.34
 
 return(t,shot)=>{
  let inicio=t<at[1]-.05,volta=t>=at[29]-.06
  const aj=t-at[32],desce=E(aj,.065,.895),sobe=E(aj,1.226,2.285),pinça=E(aj,.856,1.168)
  adulto.visible=volta&&aj>0
  adulto.position.copy(target)
  adulto.position.x+=1.48*(1-desce)+.837*sobe
  adulto.position.y+=1.41*(1-desce)+.732*sobe
  adulto.position.z+=.072*sobe
  polegar.position.x=.116*(1-pinça)
  indicador.position.x=-.105*(1-pinça)
 
  let chega=volta?E(t,at[30]-.55,at[31]+.47):E(t,at[1]-.07,at[3]+.96)
  const pega=volta?0:E(t,at[3]+.972,at[3]+1.697),levanta=volta?0:E(t,at[3]+1.846,at[3]+3.19)
  const tenta=volta?E(t,at[31]-.063,at[32]+.55):E(t,at[3]-.813,at[3]+1.123)
  const blink=exp(-(((t-5.634)/.095)**2))+exp(-(((t-at[31]-.763)/.09)**2))
  const z=mix(-.678,.013,chega)
  body.position.set(.133-.098*chega,-.013-.088*chega+.017*sin(t*3),z)
  h.rotation.set(.192+.09*chega-.228*levanta+.023*sin(t*4),-.173+.078*chega,.033*sin(t*2.7))
  for(let {e,k,iris,brow,lid} of eyes){
    e.scale.y=1-.925*blink;e.visible=e.scale.y>.265;lid.visible=!e.visible
    iris.position.set(-.048*k-.016,-.032-.017*tenta+.038*levanta,.083)
    brow.rotation.z=k*(-.121+.132*levanta)
  }
  mouth.scale.y=.029+.027*chega+.072*levanta
  const mira=V(-.106,-.865,1.107)
  const gap=(1-tenta)*.541+(volta?.247+.15*desce:0)
  const base=target.clone().lerp(mira,levanta)
  base.y+=.045*(1-pega)+.049*sin(PI*tenta)+gap*.13
  base.z-=gap
  base.x-=gap*.853
  hand.position.copy(base)
  hand.rotation.set(-.51*levanta,.015*sin(2*t),.22*levanta)
  pol.position.x=.056*(1-pega);ix.position.x=-.048*(1-pega)
  side.position.z=.61*z
  const brazal=V(-.222,.159,-.41).applyQuaternion(hand.quaternion).add(base)
  apoio(V(.624,-1.137,z-.176),V(.833,-1.541,.177+.5*z),V(.71,-1.823,.593+side.position.z))
  braco(V(-.533,-1.19,z-.126),V(-.738-.185*levanta,-1.563+.166*levanta,.536+.33*z-.37*gap),brazal)
  flor(t)
  if(inicio){
    const a=max(0,t-.203),b=max(0,t-.469),d=max(0,t-.617)
    const fall=t<.203?.102*(1-(t/.203)**2):a<.266?.049*4*a/.266*(1-a/.266):b<.148?.016*4*b/.148*(1-b/.148):d<.088?.005*4*d/.088*(1-d/.088):0
    alvo.position.copy(target);alvo.position.y+=fall
    alvo.position.x+=.127*(1-E(t,0,.737));alvo.rotation.set(1.58+.661*(1-E(t,0,.682)),.198,.426+.991*(1-E(t,0,.639)))
    shot(-.491+.432*E(t,0,1.49),.386+.346*E(t,.317,1.43),.519-.168*E(t,0,1.36),alvo.position.clone().add(V(-.017,.003,0)))
    return {titulo:'UM GRÃO DE MILHO',sub:'Caso real'}
  }
  alvo.position.copy(target).lerp(mira,levanta)
  alvo.rotation.set(1.58-.336*levanta,.198,.426)
  if(volta){
   const zoom=E(t,at[29],at[31]+.724),alerta=E(t,at[31]+.791,at[32]+.82)
   if(aj>1.226)alvo.position.copy(adulto.position)
   const olho=V(.02,-1.936,1.681).lerp(V(.036,-.802,.731),zoom).lerp(V(-.034,-1.827,1.556),alerta)
   olho.x+=.815*sobe;olho.y+=.699*sobe;olho.z+=.073*sobe
   shot(.277-.493*zoom+.18*alerta,.351-.276*zoom+.241*alerta,mix(.364,3.582,zoom)-2.026*alerta-.702*sobe,olho)
   return {titulo:alerta>.44?'RETIRE DO CHÃO':zoom<.49?'NO CHÃO':'AO ALCANCE DA MÃO',sub:alerta>.44?'Objetos pequenos':''}
  }
  const prox=E(t,at[3]-.077,at[3]+1.356),toque=E(t,at[3]+1.788,at[3]+3.116)
  const center=V(.031,-.579+.11*sin(t*1.69),.231+z).lerp(V(-.061,-1.876,1.585),prox)
  center.lerp(V(-.047,-.663,.782),toque)
  shot(.132-.268*prox,.084+.547*prox-.487*toque,3.567+.201*chega-2.747*prox+1.261*toque,center)
  return {titulo:'RECONSTITUIÇÃO',sub:t<at[3]?'Cruzeiro do Sul • AC':prox<.54?'':'No chão de casa',legendaY:1510}
 }
}
alcance.sombras=true

export function voo(s){
 const bg=back(s,0x6fd6ff,0x216cba),aviao=group(s)
 const ceu=mat(0xf1faff,.79,0),chapa=mat(0xdee8ee,.28,.23),vidro=mat(0x142d4a,.25,.36),lima=mat(0xfda800)
 ball(aviao,chapa,0,0,0,2.419,.383,.397)
 ball(aviao,blue,.004,-.166,.004,2.213,.248,.354)
 for(let k of [-1,1]){
  let side=group(aviao)
  side.scale.z=k
  const wing=rb(side,chapa,.776,.086,2.249,.039,-.401,-.062,1.099);wing.rotation.set(.101,-.418,0)
  rb(side,blue,.691,.25,.091,.034,-.842,-.171,2.126).rotation.x=.3
  rb(side,chapa,.448,.069,1.136,.03,-1.882,.083,.476).rotation.y=-.33
  const eng=group(side,.102,-.328,1.039)
  cyl(eng,blue,.209,.638,0,0,0,.164).rotation.z=-PI/2
  cyl(eng,lima,.209,.044,.299,0,0,.209).rotation.z=-PI/2
  cyl(eng,vidro,.162,.044,.319,0,0).rotation.z=-PI/2
  ball(eng,chapa,.352,0,0,.049)
  for(let j=0;j<9;j++){
   let x=-1.29+.304*j
   ball(side,vidro,x,.114,.384*sqrt(1-(x/2.407)**2),.067,.076,.021)
  }
  ball(side,vidro,1.808,.159,.133,.29,.083,.155).rotation.z=-.185
 }
 rb(aviao,blue,.743,.859,.108,.064,-1.994,.462,0).rotation.z=.496
 for(let j=0;j<2;j++)rb(aviao,white,.094,.444,.141,.014,-1.989,.535,0).rotation.z=j*PI/2
 const rnd=random(823),cloud=[]
 for(let i=0;i<27;i++){
  let p=group(s,0,5.21-10.65*rnd(),-4-5*rnd())
  cloud.push([p,rnd()])
  for(let j=0;j<5;j++)ball(p,ceu,(j-2)*.513,.293*sin(j*3.2+i),-.05,.536+.473*rnd(),.285+.44*rnd(),.559)
 }
 return (t,shot)=>{
  const retorno=t>at[4],a=t-(retorno?at[24]-.057:1.459),q=cl(a/(retorno?1.79:1.953))
  bg.uniforms.t.value=t
  for(let [c,i] of cloud)c.position.x=16*((i-.243*a+5)%1)-8
  aviao.rotation.set(.211+.54*q,-.364+.342*q,.161*cos(q*2.342))
  aviao.position.set(-1.16+1.922*q,.103+.309*sin(q*PI),.25)
  shot(.461-.312*q,.214+.24*q,6.656-1.577*sin(q*PI),V(.017,.037,.017))
  return {titulo:retorno?'FLORIANÓPOLIS':'ACRE → SANTA CATARINA',sub:retorno?'Hospital infantil':'Transferência aérea'}
 }
}
