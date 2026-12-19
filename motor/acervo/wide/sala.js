import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid} from './kit.js'
const brass=mat(0xe8a039,.24,.53),cream=mat(0xfff1d6,.57,0),black=mat(0x1b1221,.43,0),pink=mat(0xd46350,.64),white=basic(0xfffff0)
function ring(p,m,x,y,z,r,d){return mesh(p,new T.TorusGeometry(r,d,9,52),m,x,y,z)}
function face(body,girl,skin,hair){
 const h=group(body),eyes=[],r=random(51)
 const lip=mat(girl?0xa3373b:0x703129),soft=mat(girl?0xc46743:0xad583c,.67,0),shade=mat(girl?0x7f362b:0x58241b)
 const line=[[0,-1.12,.15],[.36,-1.065,.438],[.655,-.874,.634],[.81,-.528,.754],[.881,-.163,.817],[.89,.161,.839],[.769,.71,.687],[.39,1.011,.392],[0,1.104,0]]
 const curve=new T.CatmullRomCurve3(line.map(p=>V(...p)))
 grid(h,skin,70,94,(u,v)=>{
  const q=curve.getPoint(u),a=2*PI*v
  return [sin(a)*q.x,q.y,cos(a)*q.z+.141*(1-u)**2]
 })
 for(let k of [-1,1]){
  ball(h,skin,k*.864,-.18,.00,.165,.276,.12)
  ball(h,soft,k*.914,-.16,.071,.102,.181,.071)
  if(girl){
   ring(h,brass,.948*k,-.492,.134,.159,.027).rotation.y=k*.56
   ball(h,brass,.93*k,-.345,.118,.061)
   for(let i=0;i<11;i++){
    let x=.276+.31*r(),y=-.29-.119*r()
    let z=.80*sqrt(1-(x/.867)**2)+.054+.06*(.33+y)
    ball(h,shade,x*k,y,z,.009+r()*.009,.011,.006)
   }
  }
  const e=group(h,.357*k,-.095,.77)
  e.rotation.y=.417*k
  ball(e,cream,0,0,0,.202,.183,.093)
  const pup=group(e,0,.001,.077)
  ball(pup,black,0,0,0,.108,.123,.034)
  ball(pup,mat(girl?0x683322:0x4f3227),0,0,.013,.095,.108,.04)
  ball(pup,black,0,.008,.043,.066,.082,.02)
  ball(pup,white,-.029,.056,.066,.029)
  ball(pup,white,.046,-.034,.061,.015)
  tube(e,hair,[[-.195*k,.028,0],[-.088*k,.16,.018],[.055*k,.187,.018],[.179*k,.089,.005],[.224*k,.05,.0]],girl?.019:.011,18)
  if(girl)for(let i=0;i<3;i++)tube(e,hair,[[k*(.104+i*.033),.155-i*.026,.025],[k*(.156+i*.041),.185-i*.025,.014]],.009,6)
  const brow=group(h,.352*k,.227,.766)
  brow.rotation.y=.41*k
  tube(brow,hair,[[-.162*k,-.016,.015],[-.035*k,.022,.039],[.095*k,.035,.019],[.177*k,.021,.0],[.226*k,-.014,-.016]],girl?.03:.042)
  ball(brow,hair,-.16*k,-.016,.015,girl?.03:.042)
  eyes.push({e,pup,brow,k})
 }
 ball(h,skin,0,-.242,.824,.087,.187,.113)
 ball(h,skin,0,-.342,.885,.132,.105,.124)
 for(let k of [-1,1]){
  ball(h,skin,.087*k,-.367,.872,.069,.06,.077)
  ball(h,shade,.071*k,-.407,.943,.032,.013,.019)
 }
 const mouth=group(h,0,-.612,.797)
 const smile=group(mouth),frown=group(mouth)
 tube(smile,lip,[[-.228,.046,-.02],[-.126,-.011,.008],[.0,-.038,.018],[.128,-.01,.009],[.224,.046,-.023]],.024)
 tube(frown,lip,[[-.177,-.056,-.018],[-.076,-.012,.011],[.063,.003,.019],[.164,-.03,-.002]],.023)
 if(girl)ball(frown,mat(0xde6b58),0,-.045,.01,.104,.025,.019)
 const oh=ball(mouth,shade,0,.001,.023,.094,.102,.031)
 const dark=mat(girl?0x27151e:0x24141b,.62,0),light=mat(girl?0x64312b:0x573128,.58,0)
 ball(h,hair,0,.324,-.208,.932,.986,.839)
 for(const k of [-1,1])ball(h,hair,k*.799,.247,.081,.134,.427,.361).rotation.z=.13*k
 if(!girl){
  for(let k of [-1,1]){
   const spec=group(h,.353*k,-.092,.923)
   ring(spec,black,0,0,0,.308,.026)
   tube(spec,black,[[k*.296,.04,.01],[.431*k,.045,-.066],[.599*k,.023,-.732],[.598*k,-.074,-.91]],.022)
   ball(spec,brass,.311*k,.04,.015,.025)
   tube(spec,mat(0x866763,.2,.37),[[-.24,.161,.015],[-.161,.245,.016],[-.091,.278,.016]],.009)
  }
  tube(h,black,[[-.065,-.071,.925],[0,-.043,.942],[.068,-.071,.925]],.026)
  for(let i=0;i<9;i++){
   const a=i/8,x=mix(-.74,.716,a),y=.748+.239*sin(a*3.3)
   ball(h,i%2?dark:hair,x,y,.47-.32*(x*x),.265,.298+.083*cos(5*a),.37).rotation.z=-.51
  }
  for(let j=0;j<6;j++)ball(h,j%2?hair:dark,-.569+.166*j,.741+.055*j+.022*cos(j*6),.598-.014*j,.256,.198,.26).rotation.z=.021
  for(let i=0;i<160;i++){
   const a=(r()-.5)*2.75,y=-.64-r()*.4+.44*(abs(a)/1.36)**2
   const u=(y+1.12)
   const q=curve.getPoint(mix(.133,.416,cl((u-.055)/.606)**.78))
   if(abs(a)>.358||y<-.779)ball(h,shade,sin(a)*q.x,q.y,cos(a)*q.z+.148*(1-mix(.133,.416,cl((u-.055)/.606)**.78))**2,.009,.014,.008)
  }
 }else{
  const bun=group(h,.236,1.423,-.267)
  ball(bun,hair,0,.171,0,.608,.577,.599)
  for(let j=0;j<13;j++){
   let a=2*PI*j/13
   ball(bun,j%3?hair:dark,.422*sin(a),.236,.423*cos(a),.232,.397,.222).rotation.z=.39
  }
  ring(bun,mat(0xb82538),0,-.082,0,.458,.071).rotation.x=PI/2
  for(let k of [-1,1]){
   ball(h,hair,.39*k,.746,.344,.527,.373,.42).rotation.z=.462*k
   for(let j=0;j<10;j++){
    let x=.071*j
    const points=[[.842*k,.214+.061*j,.348-.008*j],[k*(.722-.018*j),.411+.056*j,.566+.003*j],[k*(.456-.015*j),.56+.039*j,.736+.009*sin(j/2)],[k*(.178-.011*j),.702+.042*j,.798-.011*j],[.084*k,1.099,.533-.027*j],[.135,1.28,.299]]
    tube(h,j%4===1?light:hair,points,j%4===1?.014:.038,26,7)
   }
   tube(h,hair,[[.793*k,.473,.423],[.807*k,.143,.385],[.825*k,-.066,.35],[.846*k,-.162,.369]],.032)
  }
 }
 return {h,eyes,smile,frown,oh}
}
function person(s,girl){
 const p=group(s),hair=mat(girl?0x411c20:0x2b1823,.55,0),skin=mat(girl?0xe09060:0xb96541,.69,0,{side:T.DoubleSide}),shirt=mat(girl?0xffa413:0x168bbc,.72,0),pants=mat(girl?0x39465b:0x2a4059,.842,0)
 let f=face(p,girl,skin,hair)
 const body=group(p,0,-1.28,-.18)
 cyl(body,skin,.288,.777,0,.116,0,.377)
 const w=girl?.878:1.053
 rb(body,shirt,2*w,2.47,1.16,.493,0,-1.226,0)
 ball(body,shirt,0,-.257,0,w+.07,.404,.574)
 cyl(body,girl?skin:mat(0x0c6084),.406,.107,0,.113,0,.485)
 if(girl){
  tube(body,brass,[[-.34,.19,.162],[-.348,.047,.382],[-.19,-.132,.566],[0,-.243,.591],[.19,-.132,.566],[.348,.047,.382],[.34,.19,.162]],.012)
  ball(body,brass,0,-.266,.595,.061,.078,.017)
 }else{
  for(let i=0;i<3;i++)rb(body,mat(0xf6e1c8),1.76,.044,.084,.021,0,-.741-i*.151,.579)
 }
 const arm=group(p);rb(p,pants,1.774,.813,1.436,.302,0,-2.941,.13)
 for(let k of [-1,1]){
  const a=V(k*(w-.024),-1.527,-.134),b=V(k*(w+.233),-2.824,.247)
  const col=girl?skin:shirt
  ball(p,col,...a.toArray(),.358,.357,.389)
  rod(cyl(p,skin,.249,1,0,0,0,.343),a,b)
  if(!girl)rod(cyl(p,shirt,.364,1,0,0,0,.365),a,a.clone().lerp(b,.578))
  else{
   rb(body,shirt,.199,.468,.887,.092,k*.7,-.145,0).rotation.z=k*.212
  }
  ball(p,skin,...b.toArray(),.25)
  const joint=group(arm,...b.toArray())
  const hand=group(arm)
  ball(hand,skin,0,.149,0,.227,.31,.141)
  ball(hand,skin,-k*.17,.189,-.026,.109,.189,.086).rotation.z=.49*k
  for(let i=0;i<4;i++){
    let hh=[.202,.242,.224,.162][i],finger=group(hand,k*(i-1.49)*.105,.319,.003)
    finger.rotation.z=-k*(i-1.55)*.127
    ball(finger,skin,0,hh*.67,0,.059,hh,.062)
    if(girl)ball(finger,mat(0xc64c35),0,hh*1.327,.039,.038,.067,.02)
  }
  const fa=cyl(arm,skin,.167,1,0,0,0,.249)
  const wrist=ball(arm,skin,0,0,0,.163)
  joint.userData={hand,fa,b,wrist,k}
  const thigh=rb(p,pants,.937,.839,2.326,.357,.502*k,-2.936,.606)
  const leg=rb(p,pants,.825,2.497,.811,.317,.567*k,-3.787,1.379);leg.rotation.x=-.052;leg.name="perna"
  thigh.rotation.y=k*.078
 }
 if(girl){
   const cap=ball(f.h,hair,.0,.89,.395,.838,.439,.47)
   cap.rotation.z=.04
  }
 const joints=arm.children.filter(v=>v.userData.hand)
 function pose(t,side){
  const sw=E(t,5.97,6.33)-E(t,6.47,6.819),sway=.039*sin(2.67*t+(girl?1:0))
  p.position.set(side*(1.457+.051*sw),.56+.123*(!girl)+sway*.58+sw*.27,0)
  const watch=E(t,2.49,3.43)-E(t,5.06,5.85)+E(t,7.27,8.052)
  const flinch=E(t,3.877,4.15)-E(t,4.29,4.98)+E(t,8.236,8.56)-E(t,8.74,9.502)
  const doubt=E(t,8.8,9.57)
  const turn=E(t,4.97,5.76)-E(t,6.33,7.02)
  const look=girl?watch*(1-doubt):watch*.65
  const surprise=girl?(E(t,3.07,3.55)-E(t,4.23,4.45)+E(t,7.718,8.17)-E(t,8.63,9.01)):0
  f.h.position.set(girl?.091*flinch:0,.043*sin(t*2.98)+.079*flinch,0)
  f.h.rotation.set(.026+.039*sin(3*t)+look*(girl?.275:.064)-.137*flinch,-side*(.066+.477*turn+.35*look)+sway,(girl?-.176:.098)*flinch-.145*doubt*girl+side*.074*turn+.03*sin(3.31*t))
  f.oh.visible=surprise>.41;f.frown.visible=!f.oh.visible&&girl&&t>3.4;f.smile.visible=!(f.oh.visible||f.frown.visible)
  for(let {e,brow,k,pup} of f.eyes){
   let blink=min(...(girl?[1.88,4.07,5.53,6.414,8.496,9.737]:[.83,2.59,4.871,6.48,7.79,9.61]).map(a=>abs(t-a)))
   e.scale.y=.106+.894*E(blink,0,.113)*(1+.112*surprise-.45*flinch*girl)
   pup.position.x=-.023*k-side*(.048*turn+.046*look)+.012*sin(4*t)
   pup.position.y=-.009-.046*look*girl+.023*surprise+.058*turn*girl
   brow.rotation.z=k*(.04-.24*surprise+.34*flinch*girl)+.22*doubt*girl
   brow.position.y=.224+.066*surprise+.078*doubt*k*girl+.027*turn
  }
  const wave=E(t,4.01,4.414)-E(t,4.73,5.30)
  const wave2=E(t,8.481,8.871)-E(t,9.72,10.33)
  for(let q of joints){
   const {hand,fa,b,wrist,k}=q.userData
   const raise=girl?(k===1?wave:wave2):0
   const destination=V(k*.481,-2.355,1.279).lerp(V(-.075*k-.375*k*raise,-1.656+.123*cos(t*16),.813),raise)
   hand.position.copy(destination)
   wrist.position.copy(destination)
   hand.rotation.set(1.657*(1-raise),-.361*k*(1-raise),k*(.226*(1-raise)+.99*raise))
   rod(fa,b,destination)
  }
 }
 return {p,pose,f}
}
function decor(s){
 const env=group(s)
 const wall=mat(0x135163,.88),teal=mat(0x105264,.96),velvet=mat(0x196379,.93),wood=mat(0x874439),gold=mat(0xeb9332),green=mat(0x297055,.66)
 rb(env,wall,55,24,.29,0,0,2,-4.402)
 for(let x=-7;x<=7;x+=.28)if(x>2.77||x<-3.6)rb(env,wood,.181,18,.309,.021,x,1,-4.151)
 rb(env,wood,45,.22,30,.02,0,-4.36,0)
 const win=group(env,-1.34,2.38,-4.111)
 rb(win,brass,3.99,4.802,.111,.044,0,0,0)
 rb(win,cream,3.901,4.719,.144,.026,0,0,0)
 // Gravura de montanhas ao entardecer
 let a=document.createElement('canvas');a.width=512;a.height=640
 let ctx=a.getContext('2d'),g=ctx.createLinearGradient(0,0,0,640)
 g.addColorStop(0,'#26839b');g.addColorStop(.6,'#ffc998');g.addColorStop(1,'#fa855e');ctx.fillStyle=g;ctx.fillRect(0,0,512,640)
 ctx.fillStyle='#ffe3a3';ctx.beginPath();ctx.arc(303,245,109,0,2*PI);ctx.fill()
 for(let i=0;i<5;i++){
  ctx.fillStyle=['#e6835f','#b75041','#733245','#1b5566','#0a2d45'][i]
  ctx.beginPath();ctx.moveTo(0,640)
  for(let x=0;x<=512;x+=2)ctx.lineTo(x,306+i*64+64*sin(.008*x+i*5.37)+18*sin(.019*x+.71*i))
  ctx.lineTo(512,640);ctx.fill()
 }
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
 mesh(win,new T.PlaneGeometry(3.53,4.339),basic(0xffffff,{map}),0,0,.08)
 const lamp=group(env,3.261,0,-2.796)
 cyl(lamp,brass,.051,5.94,0,-.31,0)
 cyl(lamp,mat(0xffcd76,.8,0,{emissive:0xffb75d,emissiveIntensity:1.36}),.569,1.232,0,3.353,0,.951)
 for(let [y,r] of [[2.732,.943],[3.962,.574]])ring(lamp,brass,0,y,0,r,.026).rotation.x=PI*.5
 ball(lamp,basic(0xffebbd),0,2.835,0,.291)
 const pt=new T.PointLight(0xff994b,7.8,7,1.64)
 pt.position.set(3.25,3.09,-2.343);s.add(pt)
 let plant=group(env,-3.389,-1.375,-2.179),rand=random(913)
 for(let j=0;j<15;j++){
   let x=2.81*(rand()-.5),y=1.41+2.8*rand(),z=.749*rand()
   tube(plant,green,[[0,0,0],[.33*x,y*.75,.49*z],[x,y,z]],.024,11,6)
   ball(plant,j%2?mat(0x3c9162):green,x,y,z,.351,.813,.106).rotation.z=-x*.95
 }
 // Sofá de dois lugares e almofadas
 rb(env,teal,7.92,2.138,2.72,.257,0,-4.34,-.041)
 for(let k of [-1,1]){
  rb(env,velvet,3.33,.653,2.74,.272,1.683*k,-3.586,.202)
  rb(env,velvet,3.553,3.323,.951,.373,1.79*k,-.987,-1.035).rotation.x=-.094
  rb(env,teal,.827,1.824,3.405,.29,k*3.621,-2.177,-.232)
  let pillow=group(env,k*3.139,-1.596,-.131)
  pillow.rotation.z=-k*.37
  rb(pillow,k>0?mat(0xef693d):gold,1.49,1.591,.721,.32,0,0,0)
  for(let a of [-1,1])rb(pillow,cream,1.032,.049,.052,.019,0,.461*a,.357)
 }
 const table=group(env,0,-3.019,7.131);table.name="mesa"
 cyl(table,wood,4.62,.149,0,0,0,4.578)
 cyl(table,brass,4.625,.031,0,-.05,0)
 for(let k of [-1,1]){
  let mug=group(table,k*1.478,.096,-3.526)
  const m=k<0?cream:gold
  cyl(mug,m,.298,.694,0,.351,0,.246)
  cyl(mug,mat(0x4c251d),.286,.014,0,.692,0)
  ring(mug,m,0,.699,0,.289,.014).rotation.x=PI/2
  ring(mug,m,.293*k,.379,0,.178,.049)
 }
 return env
}
export function sala(s){
 const env=decor(s),man=person(s,false),woman=person(s,true)
 return {env,man,woman,pose(t){const side=t<6.431?1:-1;man.pose(t,-side);woman.pose(t,side)}}
}
