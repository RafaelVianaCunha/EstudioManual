import {at} from './falas.js'
import {T,V,PI,cos,sin,exp,min,max,abs,sqrt,mix,E,cl,random,mesh,mat,basic,rb,cyl,rod,group,ball,tube,grid,back,motes} from './kit.js'
const white=mat(0xfff2dc,.53,0),sunny=mat(0xffac27,.43,.08),blue=mat(0x106788,.56,0),teal=mat(0xca3032,.57,0),cream=mat(0xffecd5,.74,0)
export const sign=(p,w,h,x,y,z,txt,col)=>{
 let sheet=document.createElement('canvas');sheet.width=856;sheet.height=Math.round(856*h/w)
 let ctx=sheet.getContext('2d')
 ctx.fillStyle=col;ctx.font='900 '+sheet.height*.894+'px "Avenir Next",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillText(txt,428,sheet.height*.568,830)
 let map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return mesh(p,new T.PlaneGeometry(w,h),basic(0xffffff,{map,transparent:true}),x,y,z)
}
export function pot(s,x,y,z,k){
 const p=group(s,x,y,z);p.scale.setScalar(k)
 const terracotta=mat(0xdb623b,.6,.03)
 cyl(p,terracotta,.385,.664,0,.345,0,.257)
 cyl(p,mat(0x723d32),.342,.012,0,.687,0)
 cyl(p,mat(0xffb256),.397,.084,0,.627,0,.392)
 const r=random(127),sprouts=[]
 for(let j=0;j<12;j++){
  let a=j*2.4,len=.702+r()*.67,w=.121+.084*r(),v=.37+.68*r()
  const stalk=group(p,.066*sin(a),.655,.066*cos(a))
  const green=mat([0x20764c,0x57ba6e,0x07846b,0x459663][j%4],.67,.0,{side:T.DoubleSide})
  grid(stalk,green,7,17,(q,t)=>[(2*q-1)*w*sin(PI*t)**.77,len*t,((q-.5)**2)*.138*sin(PI*t)+.415*t*t])
  tube(stalk,mat(0xbace56),[[0,0,.003],[0,len*.366,.062],[0,len*.785,.263]],.009)
  stalk.rotation.order='YXZ';stalk.rotation.set(v*.68,a,0)
  sprouts.push([stalk,a,v])
 }
 return t=>{for(let [stalk,a,v] of sprouts)stalk.rotation.x=.68*v+.062*sin(a+t*3.2)}
}
export function upa(s){
 s.background=new T.Color(0x7cdcff)
 const blueGlass=mat(0x1f869e,.18,.31),dark=mat(0x15415a,.81,0)
 const grass=mat(0x82bc6b,.83,0),concrete=mat(0xe7caaf,.81,.02)
 const clouds=[]
 for(let i=0;i<6;i++){
  let c=group(s,-8+i*3.21,3.65+1.42*cos(i*1.89),-7.5)
  for(let j=-1;j<=1;j++)ball(c,white,.823*j,-abs(j)*.24,0,.97,.662-.336*abs(j),.516)
  clouds.push(c)
 }
 rb(s,grass,38,.24,36,.01,0,-2.137,0)
 rb(s,concrete,3.91,.286,28,.061,0,-2.055,6.51)
 rb(s,white,11.93,3.35,3.32,.156,0,-.322,-2.274)
 for(let k of [-1,1]){
  for(let i=0;i<3;i++){
   rb(s,blueGlass,.952,1.885,.2,.053,(2.779+i*1.08)*k,-.491,-.54)
   rb(s,white,1.04,.092,.278,.013,(2.779+i*1.08)*k,-.395,-.455)
  }
  rb(s,teal,5.14,.279,4.13,.093,3.68*k,1.241,-2.142)
  rb(s,sunny,.134,2.647,.22,.037,2.07*k,-.491,.432)
 }
 rb(s,white,4.45,4.19,1.48,.159,0,.041,-.33)
 rb(s,teal,4.655,.318,1.89,.118,0,2.069,-.336)
 rb(s,teal,4.247,.958,.326,.147,0,1.325,.414)
 sign(s,2.36,.856,.398,1.301,.591,'UPA','#fffcec')
 rb(s,white,.743,.266,.114,.036,-1.128,1.334,.609)
 rb(s,white,.266,.743,.114,.036,-1.128,1.334,.609)
 rb(s,blue,4.744,.147,2.023,.043,0,.719,.876)
 rb(s,dark,2.591,2.68,.148,.021,0,-.679,.411)
 for(let j=0;j<4;j++)rb(s,mat([0x227682,0x3c9395,0x5caca5,0x92d5c1][j]),1.191-j*.146,2.431-j*.328,.014,.002,0,-.721,.5+.018*j)
 rb(s,cream,.68,.314,.041,.018,0,-1.157,.583)
 rb(s,blue,.733,.051,.052,.011,0,-.994,.601)
 const doors=[],bushes=[]
 for(let k of [-1,1]){
  const door=group(s,0,-.695,.638);doors.push({door,k})
  rb(door,blueGlass,1.124,2.419,.102,.039,0,0,0)
  for(let l of [-1,1])rb(door,white,.052,2.461,.11,.017,.553*l,0,.022)
  rb(door,white,1.106,.083,.082,.01,0,.047,.036)
  rb(door,white,.058,.416,.111,.023,-.426*k,-.253,.081)
  for(let j=0;j<2;j++)rb(door,mat(0x5fc5db),.095,.905,.024,.011,j*.186-.185,.546,.053).rotation.z=-.436
  bushes.push(pot(s,k*1.894,-1.945,1.105,.689))
  for(let j=0;j<3;j++){
   cyl(s,mat(0x7a412b),.105,3.42,k*(3.255+j),-.274,-1.613)
   ball(s,mat(j%2?0x379758:0x62b669),k*(3.255+j),1.936,-1.613,.897,.943+.49*sin(j),.872)
  }
 }
 return (t,shot)=>{

  const a=E(t,13.5,15.89),q=E(t,14.29,15.39)
  for(let {door,k} of doors)door.position.x=k*(.561+.582*q)
  for(let b of bushes)b(t)
  clouds.forEach((m,i)=>m.position.x=-8+i*3.21+.16*(t-13))
  shot(-.264+.281*a,.076-.106*a,7.43-2.329*a,V(0,-.41+.512*a,.389),-.041+.046*a)
  return {}
 }
}

const amarelo=mat(0xffa309,.31,.07), palha=mat(0xffdf77,.42,.01)
function milho(g,x,y,z,k){
 const a=group(g,x,y,z)
 const m=ball(a,amarelo,0,0,0,1)
 const p=m.geometry.attributes.position
 for(let i=0;i<p.count;i++){
  let u=p.getX(i),v=p.getY(i),w=p.getZ(i)
  const b=r=>Math.sign(r)*Math.pow(abs(r),.72)
  p.setXYZ(i,b(u)*(.83+.24*v),b(v)-.079*cos(PI*u)*max(v,0),.68*b(w)-.156*v*v)
 }
 m.geometry.computeVertexNormals()
 ball(a,palha,0,-.914,-.153,.367,.146,.311)
 ball(a,palha,0,-.62,.322,.248,.35,.098).rotation.x=.4
 a.scale.setScalar(k)
 return a
}
function menino(s){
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
 rb(s,sunny,2.68,2.43,.467,.195,0,-1.32,-.92)
 const body=group(s),h=group(body)
 ball(body,mint,0,-1.69,0,1.075,1.004,.65)
 cyl(body,skin,.354,.786,0,-.908,0)
 ball(body,white,0,-.849,.035,.492,.116,.398)
 for(let i=-1;i<=1;i++)ball(body,i===0?sunny:cream,i*.26,-1.272,.565,.092,.104,.056)
 ball(h,skin,0,.04,0,.954,.99,.911)
 ball(h,skin,0,-.287,.104,.879,.649,.825)
 ball(h,dark,0,.421,-.171,1.007,.813,.923)
 for(let k of [-1,1]){
   const shoulder=group(s,0,0,0)
   // Os antebraços sobem ligeiramente até a borda posterior. O tampo começa em z=1.014.
   tube(shoulder,mint,[[.718*k,-1.22,.048],[1.01*k,-1.35,.149],[1.146*k,-1.51,.492]],.273,22,24)
   ball(shoulder,mint,1.14*k,-1.50,.493,.274,.264,.25)
   tube(shoulder,skin,[[1.14*k,-1.502,.46],[1.16*k,-1.56,.785],[1.084*k,-1.597,1.178]],.174,32,24)
   ball(shoulder,skin,1.093*k,-1.609,1.151,.177,.162,.168)
   const hand=group(shoulder,1.075*k,-1.63,1.235)
   hand.rotation.y=-k*.22
   ball(hand,skin,0,0,0,.202,.142,.224)
   ball(hand,skin,-.166*k,-.021,.069,.083,.085,.147).rotation.y=-k*.382
   for(let j=0;j<4;j++){
    const h=.123-.011*Math.abs(j-1),x=(j-1.42)*.09
    const digit=ball(hand,skin,x*k,-.04,.177-.013*Math.abs(j-1),.056,.079,h)
    digit.rotation.x=.167
   }

 }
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
 rb(s,wood,10,.261,5.3,.06,0,-1.916,3.664)
 rb(s,mat(0xfac383),10,.066,5.307,.022,0,-1.884,3.662)
 rb(s,mat(0xd7b99c),14,.15,14,.02,0,-3.56,0)
 const runner=mat(0xf1b367,.88,.02)
 cyl(s,runner,1.084,.026,-.027,-1.772,2.256)
 for(let i=0;i<2;i++){
  let ring=mesh(s,new T.TorusGeometry(1.006+.039*i,.009,8,90),cream,-.027,-1.754,2.256)
  ring.rotation.x=PI/2
 }
 const prato=group(s,-.027,-1.754,2.256)
 cyl(prato,cream,.933,.136,0,.089,0,.741)
 cyl(prato,mint,.946,.043,0,.089,0,.876)
 for(let i=0;i<34;i++){
  const a=i*2.39996,r=.116*sqrt(i)
  milho(prato,r*cos(a),.246-.055*r,r*sin(a),.104).rotation.set(prng()*3,prng()*3,prng()*3)
 }
 const copo=group(s,1.42,-1.782,2.07)
 cyl(copo,sunny,.322,.826,0,.413,0,.247)
 cyl(copo,mat(0xe17c1e),.311,.048,0,.819,0)
 const spoon=group(s,-1.19,-1.734,2.238)
 ball(spoon,cream,0,0,0,.174,.049,.236)
 rb(spoon,mint,.14,.092,.797,.04,0,-.004,.572)
 spoon.rotation.y=-.211
 return(t,shot)=>{
   const close=t>at[3]-.13, q=E(t,at[3]-.1,at[4])
   const cough=exp(-((t-.151)**2)/.016)+.76*exp(-((t-.468)**2)/.016)
   const steady=E(t,.6,1.54),down=E(t,at[1]-.46,at[1]+.31)
   body.rotation.x=-.068+.13*cough+.035*sin(t*3)
   h.rotation.set(.092+.137*cough-.15*steady+.186*down,-.196+.262*steady-.14*down,.052*sin(t*3))
   h.position.y=-.108*cough+.016*sin(t*4)
   for(const {e,k,iris,brow,lid} of eyes){
    e.scale.y=.193+.807*(1-cough)*(1-exp(-((t-1.415)**2)/.003))
    e.visible=e.scale.y>.53;lid.visible=!e.visible
    iris.position.y= .006-.031*down
    iris.position.x=-.046*k-.023*down
    brow.rotation.z=k*(-.409+.317*steady-.195*down)
   }
   mouth.scale.y=.018+.091*cough+.031*down
   flor(t)
   if(close)shot(.47-.18*q,.78-.17*q,3.996-.67*q,V(-.055,-1.194,1.759))
   else shot(-.209+.221*steady,.257+.109*down,4.282+.15*steady+.194*down,V(0,-.705-.07*steady-.085*down,.925))
   return close?{}:{titulo:'O MILHO SAIU?',legendaY:1501}
 }
}
menino.sombras=true
function ajuda(s){
 back(s,0x75c9cf,0x234572)
 const a=group(s),gloss=mat(0x12253b,.26,.16),frame=mat(0x86afbf,.23,.41)
 rb(a,frame,1.72,3.314,.245,.121,0,0,0)
 rb(a,gloss,1.688,3.28,.209,.101,0,0,.059)
 rb(a,mat(0x055760),1.545,3.095,.123,.06,0,0,.122)
 rb(a,gloss,.473,.094,.086,.038,0,1.471,.168)
 rb(a,white,.195,.595,.041,.014,0,1.003,.19)
 rb(a,white,.595,.195,.041,.014,0,1.003,.19)
 sign(a,1.231,.386,0,.375,.212,'SAMU','#fffced')
 sign(a,1.43,.63,0,-.114,.216,'192','#ffe448')
 const dial=group(a,0,-.859,.195)
 ball(dial,mat(0x09be77),0,0,0,.284,.284,.046)
 tube(dial,white,[[-.135,.147,.051],[-.137,.023,.051],[-.026,-.112,.051],[.128,-.129,.051]],.04)
 for(let k of [-1,1])ball(dial,white,.113*k,-.113*k,.053,.076,.049,.046).rotation.z=-.64
 const waves=[]
 for(let k of [-1,1])for(let i=0;i<3;i++){
  const a=group(s,k*1.082,0,0)
  tube(a,mat(0xffc800),[[0,-.35,0],[k*.14,0,0],[0,.35,0]],.041)
  waves.push({k,i,a})
 }
 return (t,shot)=>{
   const r=E(t,at[2]-.1,at[2]+1.54)
   a.rotation.set(-.121+.066*cos(t*3),.651-.624*r+.096*cos(t*2),.116-.151*r+.03*sin(3*t))
   dial.scale.setScalar(1+.106*sin(t*10))
   for(const {k,i,a} of waves){
    a.position.x=k*(.98+.192*i)
    a.scale.setScalar((1+i*.366)*(.85+.15*sin(t*9-i)))
   }
   shot(.079*sin(t*2),0,3.75-.426*r,V(0,-.154,0))
   return {titulo:'ENGASGO?',sub:'Ligue agora'}
 }
}
function posto(s){
 const fn=upa(s)
 return(t,shot)=>{
  fn(13.34+(t-at[4])*.842,shot)
  return {titulo:'SUSPEITA DE',sub:'ASPIRAÇÃO?'}
 }
}
posto.sombras=true
function pulmao(g,k){
 const h=group(g,.318*k,-.128,-.8)
 const r=random(k<0?387:814)
 const right=k<0
 const profile=right?
 [[.6,2.0,0,0],[.64,1.916,.28,.308],[.754,1.529,.613,.653],[.93,.912,.886,.904],[1.056,.027,1.084,1.079],[1.169,-.788,1.1,1.047],[1.261,-1.421,1.024,.917],[1.31,-1.992,.843,.681],[1.336,-2.099,.491,.379],[1.391,-2.09,0,0]]:
 [[.599,2.09,0,0],[.632,1.966,.303,.362],[.752,1.517,.625,.663],[.938,.92,.834,.924],[1.146,.029,.937,.997],[1.493,-.8,.726,.887],[1.461,-1.474,.798,.784],[1.315,-1.941,.741,.569],[1.311,-2.017,.433,.357],[1.29,-2.029,0,0]]
 const surface=(u,v)=>{
  const t=min(8.99999,u*9),i=Math.floor(t),a=PI*2*v
  const [x,y,w,d]=profile[i].map((b,j)=>{
    const c=profile[i+1][j],d=.5*(c-profile[max(0,i-1)][j]),e=.5*(profile[min(i+2,9)][j]-b)
    let f=t-i
    return b+f*(d+f*(3*(c-b)-2*d-e+f*(2*(b-c)+d+e)))
  })
  return [(x+sin(a)*w)*k,y-.194*sin(a)*u*u,d*cos(a)]
 }
 const lung=grid(h,mat(0xffffff,.613,0,{side:T.DoubleSide,vertexColors:true}),100,120,surface)
 const colors=[]
 for(let i=0;i<=100;i++)for(let j=0;j<=120;j++){
  const [x,y,z]=surface(i/100,j/120),q=abs(x)
  const groove=Math.exp(-((y+(q-.95)*.64+.695)**2)/.0017)+(right?Math.exp(-((y-.109-.013*cos(q*8))**2)/.0017)*E(q,.903,1.176):0)
  const m=.538+.24*cos(x*8)*sin(y*7)+.13*cos(x*19)*sin(y*23)+.064*r()
  const col=new T.Color(0xcc3549).lerp(new T.Color(0xf29381),m)
  col.multiplyScalar((1-.539*groove)*(.42+.58*E(q,0,1.286)))
  colors.push(...col.toArray())
 }
 lung.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return h
}
function bronquios(s){
 const bg=back(s,0x26889f,0x132545),dust=motes(s,0,287,8),g=group(s)
 const lobos=[pulmao(g,-1),pulmao(g,1)]
 const parede=mat(0xd4665a,.482,0,{side:T.DoubleSide}),mucosa=mat(0x8d292c,.548,.01,{side:T.DoubleSide}),borda=mat(0xffbc88,.394,0)
 const anel=mat(0xcce0ce,.394,.01),corte=mat(0xffb99a)
 const canais=[],externos=group(g)
 function ramo(pts,r0,r1,n,aberto=true){
  let cur=new T.CatmullRomCurve3(pts.map(q=>V(...q)))
  const sample=(u,a,b=1)=>{
    const dir=cur.getTangent(u),p=cur.getPoint(u),r=mix(r0,r1,u)*b
    return [p.x-dir.y*cos(a)*r,p.y+dir.x*cos(a)*r,p.z-sin(a)*r]
  }
  if(aberto){
    canais.push([cur,r0,r1])
  }else{
    grid(externos,parede,24,20,(u,v)=>sample(u,v*2*PI))
  }
  for(let i=0;i<n;i++){
    let u=cur.getUtoTmapping((i+.5)/n)
    if(aberto&&(r0<.478&&u<.284||r0>.478&&u>.948))continue
    const r=mix(r0,r1,u),nn=aberto?10:20
    const a=Array.from({length:nn+1},(_,j)=>sample(u,PI*j/10,1.031))
    const d=min(.055,r*.128)
    if(!aberto)tube(externos,anel,a,d,nn*2,8)
    if(aberto){for(let k of [0,nn]){
      let [x,y,z]=a[k]
      const ac=ball(g,anel,x,y,z-.05,d*1.31,d*.852,d*1.652)
      const dir=cur.getTangent(u)
      ac.rotation.z=Math.atan2(dir.x,-dir.y)
    }}
  }
  return cur
 }
 for(let k of [-1,1]){
   const d=k>0?.33:0
   ramo([[.859*k,-1.076+d,.436],[1.05*k,-1.486+d,.412],[1.163*k,-1.881+d*.52,.309],[1.314*k,-2.024,.06]],.133,.052,5,false)
   ramo([[1.301*k,-1.41+d,.356],[1.614*k,-1.669+d*.49,.326],[1.824*k,-1.916,.119]],.142,.032,6,false)
   ramo([[1.351*k,-1.458+d,.368],[1.767*k,-1.206+d*.35,.384],[2.079*k,-1.127,.294],[2.287*k,-.88,.022]],.144,.051,6,false)
   ramo([[1.819*k,-1.192+d*.35,.338],[1.971*k,-.829,.343],[2.069*k,-.556,.088]],.082,.022,5,false)
   ramo([[k*.68,-.81+d*.48,.384],[k*.91,-.628+d*.25,.353],[1.287*k,-.396,.433],[1.654*k,-.201,.34],[1.92*k,.355,.087]],.17,.054,8,false)
   ramo([[1.282*k,-.409,.392],[1.313*k,.123,.331],[1.25*k,.394,.237],[1.17*k,.772,.031]],.115,.035,6,false)
   ramo([[1.334*k,.122,.319],[1.587*k,.443,.321],[1.688*k,.789,.035]],.058,.021,5,false)
 }
 const z=.714
 const traq=ramo([[0,8,z],[0,5,z],[0,2,z],[0,.09,z]],.503,.487,29)
 const right=ramo([[-.102,.114,z],[-.31,-.329,z],[-.648,-.836,z],[-1.014,-1.23,.641],[-1.43,-1.496,.566]],.427,.182,10)
 const left=ramo([[.096,.114,z],[.471,-.27,z],[1.028,-.657,z],[1.531,-.98,.633],[1.685,-1.348,.578]],.376,.17,10)
 const kernel=milho(g,0,1,.75,.274)
 const air=[],tone=basic(0x88ffff)
 for(let i=0;i<15;i++){
   const chevron=group(g)
   for(let k of [-1,1]){
    const q=ball(chevron,tone,.049*k,.041,0,.028,.089,.024)
    q.rotation.z=-k*.956
   }
   air.push(chevron)
 }
  // Lúmen contínuo com união suave dos três tubos da bifurcação.
  const segs=canais.map(([cur,r,r1])=>{
   let a=cur.getPoint(0)
   return Array.from({length:28},(_,i)=>{
    let b=cur.getPoint((i+1)/28),x=a.x,y=a.y,dx=b.x-x,dy=b.y-y,zz=a.z,dz=b.z-zz
    a=b
    return [x,y,dx,dy,1/(dx*dx+dy*dy),mix(r,r1,i/28),(r1-r)/28,zz,dz]
   })
  })
  function df(x,y){
    let best=100,depth=.714
    for(let j=0;j<3;j++){
      let d=100,zc=.714
      if(j>0&&y>1)continue
      for(const [ax,ay,dx,dy,f,r,dr,zz,dz] of segs[j]){
       let x0=x-ax,y0=y-ay,t=cl((x0*dx+y0*dy)*f),w=r+dr*t
       let c=sqrt((x0-t*dx)**2+(y0-t*dy)**2)-w
       if(c<d){d=c;zc=zz+t*dz}
      }
      let h=cl(.5+.5*(d-best)/.249)
      best=mix(d,best,h)-.249*h*(1-h)
      depth=mix(zc,depth,h)
    }
    return [best,depth]
  }
  function build(){
    const ps=[],ix=[],colors=[],cdn=new T.Color(0x762129),lip=new T.Color(0xfab18d),lemon=new T.Color(0xffddac),inside=new T.Color(0xa43635)
    const N=248,M=563
    for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
      const x=mix(-2.1,2.1,i/N),y=mix(-2,7.98,j/M),[d,depth]=df(x,y)
      const w=mix(.15,.381,E(y,-1.53,.27))
      const cavity=sqrt(max(0,1-(cl((d+w)/(w-.054)))**2))
      const edge=E(d,-.093,-.059),u=E(d,-.074,-.011)
      const z=depth-.8*w*cavity-.166*E(d,-.013,.036)+.036*sin(u*PI)
      ps.push(x,y,z)
      const col=cdn.clone().lerp(inside,1-cavity).lerp(lip,edge).lerp(lemon,.266*sin(u*PI)).multiplyScalar(1-.64*E(d,-.019,.012))
      colors.push(col.r,col.g,col.b)
      if(i*j>0&&d<.011){
        const k=ps.length/3-1
        ix.push(k-M-2,k-1,k,k,k-M-1,k-M-2)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(ps,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.setIndex(ix);geo.computeVertexNormals()
    mesh(g,geo,mat(0xffffff,.62,.01,{vertexColors:true,side:T.DoubleSide}))
  }
  build()
  for(const a of externos.children){
    const pos=a.geometry.attributes.position
    for(let j=0;j<pos.count;j++){
      const [d,depth]=df(pos.getX(j),pos.getY(j))
      pos.setZ(j,pos.getZ(j)-.429*(1-E(d,-.057,.011)))
    }
    a.geometry.computeVertexNormals()
  }
  const route=new T.CatmullRomCurve3([V(0,3.6,z),V(0,1.57,z),V(0,.44,z),V(-.078,.029,z),right.getPoint(.23),right.getPoint(.45)])
 return (t,shot)=>{
  const livre=t>=at[39]-.08&&t<at[40],fim=t>=at[44]-.08; if(livre)t=at[7]+.33+(t-at[39])*.47; if(fim)t=at[8]+.066+.53*(t-at[44]);kernel.visible=!livre;
  const elapsed=t-at[5],progress=cl((t-at[6]+.202)/2.416),close=E(t,at[8]-.104,at[9]+.381),pull=E(t,at[6]+1.846,at[7]+.362)
  const point=route.getPointAt(progress*progress*(2-progress))
  point.z+=.081
  kernel.position.copy(point)
  kernel.rotation.set(.24+.332*sin(progress*5),.034+1.172*cos(progress*5.51),.667-1.529*progress)
  const swell=.011*(1+sin(3.37*t))
  lobos[0].scale.setScalar(1+.33*swell)
  lobos[1].scale.setScalar(1+swell)
  bg.uniforms.t.value=t;dust.uniforms.t.value=t
  air.forEach((q,i)=>{
   const u=(i/air.length+.536*t)%1
   const lado=livre&&i%2===0
   let p=u<.643?V(0,.14+(1-u/.643)*4.357,z):(lado?right:left).getPointAt((u-.643)/.357)
   q.position.copy(p);q.position.z+=.031
   q.rotation.z=u<.643?0:(lado?-.84:1.062)*sin(PI*(u-.643)/.357*.831+.145)
   q.scale.setScalar(E(t,at[7]-.369,at[7]+.052)*(1-E(u,.875,1))*(1-close))
  })
  const reveal=E(elapsed,0,.736)
  shot(.084-.162*E(elapsed,1,6)+.133*close,.032,5.773-2.38*reveal+2.589*pull-3.976*close,V(-.118*progress-.497*close,.68+(point.y-1.39)*.696*reveal+.401*pull-.613*close+.88*(1-progress)*reveal,.643),.042*(1-pull))
  return {titulo:livre?'AR DOS DOIS LADOS':fim?'E O MILHO?':elapsed<.671?null:progress<.63?'TRAQUEIA':t<at[7]-.096?'BRÔNQUIOS':t<at[8]-.074?'O AR PASSA':null,
   pintar(ctx,cam){
    if(progress<.88||livre)return
    let skip=E(t,at[7]-.1,at[7]+.22)-E(t,at[8]-.22,at[8])
    const tip=point.clone().project(cam),x=(1+tip.x)*540,y=(1-tip.y)*960
    ctx.save();ctx.translate(x,y)
    ctx.rotate(.549);ctx.scale(1+.135*close,1+.135*close)
    ctx.translate(-127-71*close-11*sin(t*10),0)
    ctx.globalAlpha=E(progress,.88,1)*(1-skip)
    ctx.beginPath();for(let [a,b] of [[0,0],[-71,-48],[-61,-17],[-158,-17],[-158,17],[-61,17],[-71,48]])ctx.lineTo(a,b)
    ctx.closePath();ctx.fillStyle='#ffca1c';ctx.strokeStyle='#291828';ctx.lineWidth=7;ctx.lineJoin='round';ctx.fill();ctx.stroke();ctx.restore()
   }}
 }
}
export {milho,menino,bronquios,ajuda,pulmao}
import * as viagem from './viagem.js'
export const capa=['A TOSSE PAROU.','E O MILHO?',at[9]-.039]
export const cortes=[[0,menino],[at[2]-.062,ajuda],[at[3]-.061,menino],[at[4]-.06,posto],[at[5]-.06,bronquios],
 [at[10]-.05,viagem.colher],[at[11]-.05,viagem.garganta],[at[18]-.05,viagem.tosse],[at[19]-.05,viagem.dedo],[at[20]-.05,viagem.socorro],
 [at[22]-.05,viagem.tunel],[at[25]-.05,viagem.orgaos],[at[28]-.05,viagem.raio],[at[33]-.05,viagem.hora],[at[34]-.05,viagem.camera],[at[36]-.05,viagem.tunel],[at[39]-.05,bronquios],[at[40]-.05,viagem.tosse],
 [at[41]-.05,viagem.secos],[at[42]-.05,viagem.uva],[at[44]-.05,bronquios],[at[45]-.05,viagem.busca],[at[46]-.05,viagem.final]]
