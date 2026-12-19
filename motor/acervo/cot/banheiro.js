import {extras} from './cenas.js'
import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid} from './kit.js'
import {cotonete} from './haste.js'
const skin=mat(0xf4a06b,.66,0),warm=mat(0xec8556,.65,0),lip=mat(0x6c2822,.61,0),hair=mat(0x391e20,.55,0),ink=mat(0x181427),shirt=mat(0xffb714,.69,0),teal=mat(0x08727b),white=mat(0xfff8ea,.6,0)
function decor(s){
 const wall=group(s,0,0,-4)
 const grout=mat(0x99dad4,.84),tiles=[0x44afb6,0x39a2b0,0x48b7bb,0x48b3ba,0x48aeb5].map(k=>mat(k,.44)),wood=mat(0xdb8f46),red=mat(0xf45834)
 rb(wall,grout,30,18,.14,0,0,0,0)
 let rand=random(42)
 for(let i=-10;i<=8;i++)for(let j=-5;j<7;j++){
   const b=mesh(wall,new T.BoxGeometry(1.18,1.18,.1),tiles[Math.floor(rand()*5)],1.2*i,1.2*j,.1)
   b.castShadow=false
 }
 const win=group(wall,-4.23,1.75,.22)
 rb(win,white,4.8,6.3,.28,.04,0,0,0)
 rb(win,basic(0x8dddff),4.51,6.02,.03,0,0,0,.151)
 for(let j=0;j<25;j++){
  let x=(rand()-.5)*4,r=.29+.22*rand()
  let geo=new T.IcosahedronGeometry(r,1)
  mesh(win,geo,mat(j%2?0xa1d244:0x47ac65,.58,0,{flatShading:true}),x,-2.59+rand()*1.67,.28)
 }
 for(let y of [-3,0,3])rb(win,white,4.8,.16,.23,.02,0,y,.55)
 for(let x of [0,-2.31,2.31])rb(win,white,.18,6,.26,.02,x,0,.55)
 rb(win,white,5.02,.18,.78,.02,0,-3.09,.36)
 const shelf=group(wall,1.89,-.94,.66)
 rb(shelf,wood,3.96,.15,.99,.04,0,-.08,0)
 for(let i of [-1,1])rb(shelf,teal,.15,.7,.63,.02,i*1.58,-.35,-.15)
 for(let j=0;j<3;j++){
  let b=group(shelf,-.41+.72*j,0,0),k=[red,white,teal][j],h=[.74,1.15,.87][j]
  cyl(b,k,.28,h,0,h/2,0)
  ball(b,k,0,h,0,.28,.12,.28)
  cyl(b,teal,.148,.2,0,h+.135,0)
  cyl(b,ink,.175,.156,0,h+.26,0)
  cyl(b,j==1?red:white,.284,h*.46,0,h*.5,0)
  cyl(b,j==1?teal:shirt,.285,.072,0,h*.39,0)
 }
 const plant=group(shelf,-1.365,.02,.05)
 cyl(plant,white,.383,.58,0,.29,0,.27)
 cyl(plant,teal,.365,.08,0,.46,0)
 for(let i=0;i<11;i++){
  let a=2.399*i,r=.23+.06*cos(i*3),k=mat(i%2?0x0a8242:0x76bd31,.5)
  const leaf=ball(plant,k,r*sin(a),.98+.24*cos(i*5),r*cos(a),.17,.57,.068)
  leaf.rotation.order='YXZ';leaf.rotation.set(.39+.64*rand(),a,0)
 }
}
function face(parent){
 const head=group(parent)
 const contour=[[0,-1.39,0,.249],[.403,-1.303,.348,.219],[.788,-1.068,.672,.186],[1.002,-.691,.871,.121],[1.101,-.237,.966,.051],[1.108,.149,.993,.007],[.998,.628,.884,0],[.774,.981,.742,0],[.46,1.231,.45,0],[0,1.361,0,0]]
 const track=new T.CatmullRomCurve3(contour.map(a=>V(...a)))
 const shift=new T.CatmullRomCurve3(contour.map(a=>V(a[3],a[1],a[2])))
 const skull=grid(head,mat(0xf49d68,.66,0,{side:T.DoubleSide}),102,136,(u,v)=>{
   const q=track.getPoint(u),a=2*PI*v
   return [sin(a)*q.x,q.y,cos(a)*q.z+shift.getPoint(u).x]
 })
 const features=[],brows=[],ears=[]
 for(let k of [-1,1]){
  const ear=group(head,1.1*k,-.164,.03)
  ear.rotation.y=k*.66
  ball(ear,skin,.034*k,0,0,.251,.406,.156)
  ball(ear,warm,.047*k,.023,.077,.203,.335,.103)
  ball(ear,mat(0xc75c40),.044*k,.026,.113,.169,.259,.079)
  tube(ear,skin,[[.05*k,-.25,.126],[.187*k,-.081,.155],[.207*k,.175,.143],[.105*k,.294,.137],[-.013*k,.278,.142],[-.052*k,.177,.165]],.047)
  tube(ear,warm,[[.041*k,-.115,.186],[.112*k,.044,.18],[.056*k,.155,.18],[-.025*k,.12,.18]],.037)
  ball(ear,lip,-.012*k,-.037,.184,.067,.103,.021)
  ball(ear,skin,-.081*k,-.07,.177,.045,.079,.037)
  ball(ear,skin,.01*k,-.273,.054,.159,.147,.099)
  ears.push(ear)
  const eye=group(head,k*.45,.003,.906)
  eye.rotation.y=k*.331
  ball(eye,white,0,0,0,.227,.274,.117)
  const pupil=group(eye,0,-.011,.107)
  ball(pupil,mat(0x703324),0,0,-.019,.137,.16,.061)
  ball(pupil,ink,0,0,.008,.099,.123,.051)
  ball(pupil,basic(0xfffaff),.036,.057,.055,.037)
  ball(pupil,basic(0xffe8c5),-.038,-.042,.056,.014)
  const brow=group(head,k*.455,.398,.861)
  brow.rotation.y=.37*k
  tube(brow,hair,[[-.2*k,-.022,0],[-.051*k,.03,.024],[.093*k,.05,0],[.209*k,.016,-.027]],.049,24)
  ball(brow,hair,k*-.2,-.022,0,.048)
  ball(brow,hair,k*.209,.016,-.027,.048)
  features.push({eye,pupil,brow,k})
 }
 ball(head,warm,0,-.281,1.024,.163,.125,.14)
 ball(head,skin,0,-.225,1.008,.146,.15,.151)
 for(let k of [-1,1])ball(head,mat(0xbb583d),k*.085,-.354,1.1,.034,.014,.028)
 const mouth=group(head,0,-.613,.996)
 const smile=tube(mouth,lip,[[-.257,.046,-.024],[-.152,-.035,.002],[.01,-.058,.012],[.142,-.035,.004],[.257,.059,-.021]],.031)
 for(let k of [-1,1])ball(smile,lip,k*.257,k<0?.046:.059,-.023,.031)
 const shock=ball(mouth,lip,0,-.047,0,.104,.127,.036)
 const frown=tube(mouth,lip,[[-.165,-.071,-.018],[-.021,-.01,.014],[.147,-.029,0]],.033)
 // Cabelo penteado para o lado
 ball(head,hair,0,.507,-.255,1.167,1.112,1.06)
 for(let k of [-1,1]){
  ball(head,hair,1.00*k,.434,.106,.149,.519,.338).rotation.z=k*.17
  ball(head,hair,.882*k,.782,.296,.254,.433,.306).rotation.z=k*.41
 }
 for(let i=0;i<4;i++){
  const lock=ball(head,i%2?hair:mat(0x452424,.54),-.404+i*.117,1.017+i*.12,.649-i*.136,.777,.345,.393)
  lock.rotation.z=.397-.042*i
 }
 ball(head,hair,.692,.94,.492,.433,.328,.354).rotation.z=-.582
 for(let i=0;i<4;i++){
  let x=i*.103,y=i*.098
  tube(head,mat(0x5a2e26),[[-1.035+x,.951+y,.769-i*.127],[-.705+x,.914+y,.997-i*.141],[-.25+x,1.041+y,1.039-i*.135],[.023+x,1.239+y,.972-i*.144]],.014)
 }
 return {skull,head,mouth,smile,shock,frown,features,ear:ears[1]}
}
function armature(body){
 const arm=cyl(body,skin,.222,1,0,0,0,.267),sleeve=cyl(body,shirt,.396,1,0,0,0,.433)
 const elbow=ball(body,skin,0,0,0,.265),upper=cyl(body,skin,.261,1,0,0,0,.295)
 const hand=group(body)
 ball(hand,skin,.092,-.31,-.124,.321,.352,.251)
 // Indicador por trás e polegar na frente da haste
 ball(hand,skin,.022,.028,-.127,.141,.134,.127)
 ball(hand,skin,.183,-.052,-.145,.259,.126,.139).rotation.z=-.497
 ball(hand,skin,.323,-.216,-.139,.131,.171,.139)
 for(let j=0;j<3;j++){
  let f=group(hand,.266-.045*j,-.21-.142*j,.028)
  ball(f,skin,0,0,0,.165,.114,.121)
  ball(f,skin,-.118,-.027,.025,.147,.103,.11)
  f.rotation.z=-.12
 }
 ball(hand,skin,-.124,-.217,.077,.144,.337,.142).rotation.z=-.068
 ball(hand,skin,-.069,-.063,.107,.129,.222,.127).rotation.z=-.571
 ball(hand,mat(0xffc8a6),-.053,-.026,.224,.069,.092,.019).rotation.z=-.41
 function move(){
  let a=V(1.342,-2.181,-.116),w=hand.localToWorld(V(.08,-.486,-.151))
  let b=V(1.942+w.x*.187,-1.552+w.y*.517,.33+w.z*.454)
  elbow.position.copy(b)
  rod(upper,a,b);rod(sleeve,a,a.clone().lerp(b,.556))
  rod(arm,b,w)
 }
 return {hand,move}
}
export function banheiro(s){
 const bath=group(s);decor(bath)
 const man=group(s)
 rb(man,shirt,3.41,3.28,1.58,.709,0,-3.39,-.206)
 ball(man,shirt,-1.61,-2.46,-.14,.56,.615,.692)
 ball(man,shirt,1.383,-2.151,-.204,.454,.432,.578)
 cyl(man,skin,.433,1.24,0,-1.463,-.103)
 cyl(man,teal,.601,.142,0,-1.743,-.123,.657);ball(man,shirt,0,-2.117,-.194,1.562,.447,.771);cyl(man,teal,.628,.072,0,-1.816,-.123,.605)
 const f=face(man),sw=cotonete(man),arm=armature(man)
 const logo=group(man,-.713,-2.395,.60)
 ball(logo,teal,0,0,0,.297,.297,.02)
 rb(logo,white,.311,.091,.029,.02,0,0,.024)
 rb(logo,white,.092,.311,.031,.02,0,0,.024)
 const more=extras(s,man,f,arm,sw,bath)
 function animate(t){
  more.reset()
  let end=t>=13.033, l=end?1.88+.066*sin(t*5):t>5.68?mix(4.77,0,E(t,5.68,6.413)):t
  let e=(a,b)=>E(l,a,b)
  let out=e(.065,.844),turn=e(.566,1.55),proud=e(1.71,2.61)-e(3.58,4.12),surprise=e(3.69,4.04),listen=e(4.21,5.2),drop=E(t,14.35,15.32)
  const pull=end?E(t,13.08,14.02):0
  f.head.rotation.set(.04+.035*sin(l*3)-.125*proud+.141*pull,-.221+.493*turn-.362*proud-.51*listen-.052*pull,.066-.17*turn+.128*proud-.19*listen+.141*pull+.106*drop*sin((t-15.25)*14))
  f.head.position.set(-.032*listen,-.05*pull+.034*cos(l*3),0)
  const hole=f.ear.localToWorld(V(-.012,-.037,.188))
  const tip=hole.clone().add(V(-.099+.559*out-.494*turn+.405*proud+.319*listen,.028+.145*out+.202*turn-.228*proud-1.848*surprise,0+.246*out+1.71*turn-.81*proud-.23*listen))
  if(end){tip.x+=.14-.052*pull;tip.y+=.792*pull-1.656*drop;tip.z-=.33*pull}
  sw.root.position.copy(tip)
  sw.root.rotation.order='YZX';sw.root.rotation.set(.46*sin(l*7)-.295*turn,-.424+.353*turn,-.162-1.137*turn+.052*sin(l*5)+.16*pull-.18*drop)
  sw.bit.scale.setScalar(1.14*E(l,.075,.348))
  arm.hand.position.copy(sw.root.localToWorld(V(.834,0,0)))
  arm.hand.rotation.set(.11,-.145,-.21+.292*turn)
  arm.move()
  let doubt=end||surprise>.4
  f.smile.visible=!doubt;f.shock.visible=!end&&doubt&&listen<.47;f.frown.visible=doubt&&!f.shock.visible
  f.mouth.position.y=-.598-.059*surprise;f.mouth.position.z=1.012-.017*surprise
  for(const {eye,pupil,brow,k} of f.features){
    const blink=min(...[.78,2.67,4.163,14.3,15.31].map(a=>abs((end?t:l)-a)))
    eye.scale.y=.058+.942*E(blink,0,.091)
    pupil.position.x=.045+.009*out-.003*turn-.05*proud+.022*listen-.043*drop
    pupil.position.y=-.017+.037*turn-.029*proud+.042*listen+.072*pull-.119*drop
    brow.position.y=.401+.056*out+.031*proud+.097*surprise*k+(end?.104*k:0)
    brow.rotation.z=k*(.062+.29*surprise-.2*pull-.28*drop)
  }
  return {tip,hole,bit:sw.bit.localToWorld(V(.091,0,0)),top:f.head.localToWorld(V(0,1.59,0))}
 }
 for(let h of [sw.root,arm.hand])h.traverse(m=>{if(m.isMesh)m.layers.set(1)})
 return {animate,extra:more.extra}
}
