import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {bone,ink,mint,salmon,amber,sky,ring,label,skin} from './materia.js'
function parkedCar(root){
 const red=mat(0xe03029,.279,.16),window=mat(0x17354c,.224,.2),edge=mat(0x9c211b),chrome=mat(0xe7eaed,.34,.27),tire=mat(0x151929,.642),a=group(root,0,-4.736,-2.21)
 rb(a,red,6.582,1.357,2.242,.367,0,1.227,0)
 rb(a,red,4.377,1.903,2.107,.563,-.234,2.179,0)
 rb(a,window,4.008,1.191,2.16,.381,-.223,2.394,0)
 rb(a,red,.141,1.183,2.203,.069,-.224,2.39,0)
 rb(a,edge,.022,1.218,.052,.01,-.219,1.243,1.124)
 rb(a,chrome,6.113,.088,.077,.041,0,.781,1.122)
 for(let k of [-1,1]){
  rb(a,chrome,.321,.085,.126,.038,k-.864,1.62,1.126)
  rb(a,k>0?bone:amber,.478,.329,.363,.112,k*2.948,1.412,.97)
  rb(a,ink,.546,.188,1.86,.092,k*3.096,.867,0)
  const wheel=group(a,k*2.066,.716,1.064)
  cyl(wheel,tire,.705,.381,0,0,0).rotation.x=PI/2
  ring(wheel,tire,0,0,.116,.565,.163)
  cyl(wheel,chrome,.441,.21,0,0,.147).rotation.x=PI/2
  cyl(wheel,ink,.329,.031,0,0,.252).rotation.x=PI/2
  cyl(wheel,chrome,.163,.042,0,0,.298).rotation.x=PI/2
  for(let j=0;j<5;j++){
   const u=j*2*PI/5
   rb(wheel,chrome,.093,.271,.045,.02,.245*sin(u),.245*cos(u),.291).rotation.z=-u
  }
 }
 rb(a,red,.486,.282,.342,.108,1.567,1.972,1.179)
 return a
}
function walkingShoe(p){
 const foot=group(p)
 rb(foot,ink,.536,.123,1.073,.061,0,.084,.165)
 rb(foot,bone,.558,.104,1.092,.05,0,.168,.165)
 rb(foot,salmon,.531,.246,1.061,.119,0,.29,.169)
 rb(foot,salmon,.505,.304,.612,.144,0,.389,-.044)
 for(let j=0;j<3;j++){
   let z=.176+.102*j,h=.531-.046*j
   tube(foot,bone,[[-.159,h-.026,z],[0,h+.006,z],[.159,h-.026,z]],.016,9)
 }
 cyl(foot,bone,.176,.279,0,.609,-.029)
 cyl(foot,mint,.182,.048,0,.675,-.029)
 return foot
}
export function street(s,{p,body,f,legs,arms,number,wet,droplets,exh,sprites,move}){
 const street=group(s),gear=group(body),legwear=group(p),palm=group(p)
 street.visible=gear.visible=legwear.visible=palm.visible=false
 const path=group(street),car=parkedCar(street)
 const rock=mat(0xdda77c,.81),concrete=mat(0xffc391,.746)
 for(let i=-8;i<=8;i++){
  rb(path,i%2?rock:concrete,1.813,.166,3.974,.021,i*1.821,-4.701,1.511)
 }
 rb(path,mat(0x485561),38,.059,3.08,.019,0,-4.759,-2.011)
 rb(path,bone,38,.055,.121,.021,0,-4.715,-.739)
 const pack=mat(0x76427a,.561)
 rb(gear,pack,1.633,2.317,.962,.361,0,-1.228,-.706)
 for(let k of [-1,1]){
  tube(gear,pack,[[k*.572,-.577,-.745],[k*.644,.088,-.297],[k*.628,.056,.312],[k*.596,-.622,.543],[k*.575,-1.361,.563],[k*.728,-2.114,.364],[k*.764,-2.019,-.565]],.085,32)
  rb(gear,amber,.207,.142,.145,.04,k*.611,-.692,.569)
 }
 for(let l of legs){
  l.thigh=cyl(legwear,ink,.391,1,0,0,0,.256)
  l.shin=cyl(legwear,ink,.256,1,0,0,0,.165)
  l.knee=ball(legwear,ink,0,0,0,.256)
  l.foot=walkingShoe(legwear)
 }
 ball(palm,skin,0,.15,0,.202,.249,.133)
 for(let i=0;i<4;i++){
  let m=ball(palm,skin,(i-1.5)*.113,.437-.034*abs(i-1.24),0,.054,[.177,.22,.209,.161][i],.068)
  m.rotation.z=-(i-1.5)*.128
 }
 ball(palm,skin,-.192,.202,.042,.084,.177,.091).rotation.z=.649
 return (t,shot)=>{
  const outro=t>=117.6,u=outro?t-117.6:t-109.731
  const stepDuration=.55,stride=1.856,sc=.724
  let travel=u*stride/stepDuration*sc,cyc=u/stepDuration
  street.visible=gear.visible=legwear.visible=true;number.obj.visible=wet.visible=exh.root.visible=false
  sprites.forEach(o=>o.visible=false);droplets.forEach(({root})=>root.visible=false)
  let turn=outro?E(u,.138,.873):0
  let x=outro?0:-4.048+2.334*u-.975*E(u,1.321,2.483)
  let heading=outro?.409-.331*turn:1.242
  let shift=x-sin(heading)*travel
  path.position.x=shift
  car.position.x=outro?-9:shift+4.031
  move(shift*.68)
  p.scale.setScalar(sc)
  const height=7.661-.045*cos(cyc*2*PI),bob=sin(cyc*PI)
  p.position.set(x,-4.618+height*sc,1.011)
  p.rotation.set(0,heading,0)
  body.rotation.y=.087*cos(cyc*PI)
  f.h.rotation.set(.015+.023*sin(cyc*2*PI),-.13+.077*cos(cyc*PI)-.12*turn,.061*turn+.03*bob)
  f.smile.visible=true;f.oh.visible=f.frown.visible=false
  for(let {e,brow,k,pup} of f.eyes){
   const blink=abs(u-(outro?.739:1.573))
   e.scale.y=.116+.884*E(blink,.016,.121)
   brow.rotation.z=k*(.088+.096*turn)
   brow.position.y=.221+.057*turn
   pup.position.x=-.032*k+.014*(1-turn);pup.position.y=-.017+.011*cos(2.13*u)
  }
  for(let {k,leg,thigh,shin,knee,foot} of legs){
   leg.visible=false
   const phase=(cyc+(k===1?1:0))%2,b=cl(phase-1)
   let z=stride*(.5-phase+2*E(b,0,1))
   const lift=.451*sin(PI*b)**2,rot=.214*sin(PI*2*b)
   foot.position.set(.429*k,-height+lift+.103*abs(sin(PI*2*b)),z-.143)
   foot.rotation.x=rot
   let hip=V(.43*k,-4.093,-.145),ankle=foot.position.clone().add(V(0,.718,-.031).applyEuler(foot.rotation))
   let delta=ankle.clone().sub(hip),axis=V(0,delta.z,-delta.y).normalize()
   let joint=hip.clone().lerp(ankle,.508).addScaledVector(axis,sqrt(max(0,1.576**2-delta.lengthSq()*.25)))
   rod(thigh,joint,hip);rod(shin,ankle,joint);knee.position.copy(joint)
  }
  for(let {k,shoulder,arm,sleeve,trim,fore,fist,elbow} of arms){
   let sw=k*cos(cyc*PI),angle=.329*sw-.12
   const raise=outro&&k===1?E(u,.441,1.028):0
   let el=V(k*1.107,shoulder.y-1.323*cos(angle),shoulder.z+1.312*sin(angle)).lerp(V(1.856,-2.141,.282),raise)
   elbow.position.copy(el);rod(arm,shoulder,el)
   rod(sleeve,shoulder,shoulder.clone().lerp(el,.458));rod(trim,shoulder.clone().lerp(el,.434),shoulder.clone().lerp(el,.482))
   let a=.373+.361*sw
   let direction=V(-.012*k,-cos(a),sin(a))
   let wave=.119+.215*sin(11.822*u)
   if(raise)direction.lerp(V(sin(wave),cos(wave),.176),raise).normalize()
   const dest=el.clone().addScaledVector(direction,1.154)
   rod(fore,el,dest)
   fist.position.copy(dest);fist.rotation.set(PI-a,.523*k,k*.122)
   fist.visible=raise<.519
   if(k===1){
    palm.visible=!fist.visible;palm.position.copy(dest);palm.rotation.set(.034,-.155,-wave*1.646)
   }
  }
  if(outro)shot(.018,.037,3.914-.545*turn,V(.206+.252*turn,.284,1.024),-.033+.033*turn)
  else{
   let near=E(u,.44,1.167),push=E(u,1.349,2.419)
   shot(.006,.054,6.598-.769*near-.216*push,V(.071,-1.443+.547*near+.19*push,.351),.016*sin(4*u))
  }
  return {}
 }
}
