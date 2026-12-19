import {T,PI,sin,cos,V,mix,E,cl,abs,exp,random,group,mesh,mat,basic,rb,ball,cyl,grid,tube,back,motes} from './kit.js'
export function nylon(color='#f5c28e',transparent=false){
 const a=document.createElement('canvas');a.width=a.height=256
 const g=a.getContext('2d')
 g.globalAlpha=transparent?.28:1;g.fillStyle=color;g.fillRect(0,0,256,256);g.globalAlpha=1
 for(let x=0;x<=256;x+=16)for(let y=-16;y<=256;y+=16){
  g.strokeStyle='#ac7c5f';g.lineWidth=3;g.beginPath()
  g.moveTo(x-4,y+16);g.bezierCurveTo(x-19,y-4,x+19,y-4,x+4,y+16);g.stroke()
  g.strokeStyle=color;g.lineWidth=2;g.stroke()
  g.strokeStyle='#fff9dd';g.beginPath();g.moveTo(x-5,y+14);g.lineTo(x+1,y+1);g.stroke()
 }
 const tex=new T.CanvasTexture(a);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2,2);tex.anisotropy=8;tex.colorSpace=T.SRGBColorSpace
 return mat(0xffffff,.92,0,{map:tex,bumpMap:tex,bumpScale:.023,side:T.DoubleSide,transparent,depthWrite:!transparent})
}
const metal=mat(0xc4d9e3,.18,.57),edge=mat(0xe7f3fb,.22,.2),ink=mat(0x153549),grip=mat(0xf35735,.45),gold=mat(0xffb422,.26,.34)
function scissors(g){
 const pair=group(g),arms=[]
 for(let k of [-1,1]){
  const a=group(pair,0,0,.029*k)
  const shape=new T.Shape()
  shape.moveTo(-.044,-.514);shape.lineTo(.063,-.506);shape.lineTo(.063,.491);shape.quadraticCurveTo(.052,1.03,-.044,1.156);shape.closePath()
  const blade=mesh(a,new T.ExtrudeGeometry(shape,{depthTest:true,depth:.026,bevelEnabled:true,bevelSize:.015,bevelThickness:.013,bevelSegments:3}),metal)
  blade.scale.x=-k
  rb(a,edge,.021,.849,.022,.01,k*.042,.493,.032)
  tube(a,grip,[[0,-.377,0],[-k*.043,-.513,0],[-k*.14,-.549,0],[-k*.228,-.648,0]],.067)
  let loop=mesh(a,new T.TorusGeometry(.215,.069,14,46),grip,-k*.253,-.847,0);loop.scale.y=1.39
  arms.push([a,k])
 }
 ball(pair,ink,0,0,.083,.106,.106,.03);ball(pair,metal,0,0,.109,.076,.076,.026)
 rb(pair,ink,.105,.015,.014,.005,0,0,.133).rotation.z=-.64
 function cut(u,w=1){
  for(let [a,k] of arms)a.rotation.z=-k*(.018+.219*(.5+.5*cos(u*6*PI))**1.25)
  pair.scale.setScalar(w)
 }
 return {pair,cut}
}
export function wrist(s){
 const g=group(s)
 const skin=mat(0xe89667,.62,.01),nail=mat(0xf6b499,.53)
 cyl(g,skin,.445,6.18,0,-2.189,0,.778)
 ball(g,skin,0,.92,0,.449,.376,.437)
 ball(g,skin,0,1.46,0,.628,.817,.394)
 for(let i=0;i<4;i++){
  let f=group(g,(i-1.5)*.289,1.805,0)
  f.rotation.z=(1.5-i)*.076
  let h=[1.052,1.241,1.129,.863][i]
  ball(f,skin,0,h*.414,.0,.155,h*.662,.168)
  ball(f,nail,0,h*.876,.104,.089,.121,.025)
 }
 ball(g,skin,-.591,1.273,-.02,.224,.559,.214).rotation.z=.517
 ball(g,skin,-.889,1.739,-.021,.162,.381,.177).rotation.z=.622
 ball(g,nail,-1.004,1.882,.096,.086,.117,.032).rotation.z=.61
 return g
}
export function textiles(s){
 const sky=back(s,0x4c9ba8,0x062535),dust=motes(s,113,79,8)
 const arm=wrist(s)
 const sock=group(s);sock.rotation.order='ZXY'
 const cloth=nylon('#f7d3aa',true),rim=mat(0xe2ad89,.83)
 const tubeSock=grid(sock,cloth,72,56,(u,v)=>{
  const y=.638-2.832*v,a=u*2*PI
  const r=.485+.175*v+.012*sin(39*v+a*3)+.015*cos(71*v+a)
  return [r*cos(a),y,r*sin(a)]
 })
 const cuffs=[];for(let j=0;j<2;j++){
  let cuff=group(sock);cuffs.push(cuff);let y=.638-2.832*j
  cyl(cuff,rim,.497+.172*j,.145,0,y,0,.505+.172*j)
  for(let k of [-1,1])mesh(cuff,new T.TorusGeometry(.494+.175*j,.018,8,48),mat(0xffe4c2),0,y+k*.065,0).rotation.x=PI/2
 }
 const watch=group(s)
 cyl(watch,ink,.537,.114,0,0,0).rotation.x=PI/2
 cyl(watch,mat(0xffefd6),.483,.041,0,0,.067).rotation.x=PI/2
 for(let i=0;i<12;i++){
  let a=i*PI/6
  rb(watch,ink,.023,.073,.017,.01,.411*sin(a),.411*cos(a),.095).rotation.z=-a
 }
 const hour=group(watch,0,0,.123),minute=group(watch,0,0,.143)
 rb(hour,ink,.049,.332,.039,.017,0,.109,0)
 rb(minute,grip,.034,.411,.036,.016,0,.157,0)
 ball(watch,grip,0,0,.18,.051)
 const foot=group(sock,0,-2.189,0)
 const endcap=grid(foot,cloth,54,66,(u,v)=>{
  const k=PI*.5*E(v,0,.68),r=(.654-.191*v)*Math.sqrt(1-v**8),a=u*2*PI
  return [r*cos(a)*cos(k)-1.369*v*v,-.479*sin(PI*.5*v)-r*cos(a)*sin(k),r*sin(a)]
 })
 const original=tubeSock.geometry.attributes.position.array.slice();const cutTable=group(s)
 rb(cutTable,mat(0x114d64,.82),18,18,.211,.01,0,0,-.263)
 for(let i=-18;i<19;i++){
  rb(cutTable,mat(0x266079),18,.009,.021,0,0,.398*i,-.15)
  rb(cutTable,mat(0x266079),.009,18,.021,0,.398*i,0,-.15)
 }
 const used=nylon(),clean=nylon('#f6fcff')
 let sc=scissors(cutTable),parts=[]
 const collection=group(cutTable,0,.22,0)
 function swatch(j,material){
  let p=group(collection)
  grid(p,material,36,40,(u,v)=>[(u-.5)*1.067,(v-.5)*1.798,.048+.031*sin(u*14+v*2+j)+.022*sin(17*v+u*6)])
  return p
 }
 for(let k of [-1,1])parts.push(swatch(k,used))
 const fresh=swatch(1,clean)
 const glow=group(collection)
 for(let i=0;i<10;i++)rb(glow,ink,.018,.09,.008,.004,0,i*.176-.802,.129)
 return function(t,shot){
  sky.uniforms.t.value=dust.uniforms.t.value=t
  let slicing=t>33.98&&t<73
  cutTable.visible=slicing;arm.visible=!slicing;sock.visible=!slicing&&t<37;watch.visible=t>32.132&&t<33.98
  if(!slicing){
    const q=E(t,29.924,31.971),twist=E(t,27.819,30.17),zoom=E(t,31.92,33.735)
    if(t<37){
     sock.position.set(-.15,.619-.731*q,0);sock.rotation.z=.37-.63*twist+.29*q
     const snip=E(t,29.644,30.167)
     foot.visible=t<30.171
     foot.position.y=-2.189-4.281*snip
     foot.rotation.z=.889*snip
     sock.rotation.y=.471*cos(t*2.82)*(1-E(t,29.59,30.39))
     sock.position.x=.172-.323*snip
     arm.visible=t>29.93;arm.scale.x=.736+.264*E(t,31.69,31.956)
     
     arm.position.set(-.15,-7.61*(1-q)-.112,0)
     arm.rotation.z=sock.rotation.z;arm.position.x=sock.position.x-(arm.position.y-sock.position.y)*Math.tan(sock.rotation.z)
     for(let i=0;i<2;i++){
      let y=.638-2.832*i+sock.position.y-arm.position.y
      let f=1+.798*E(y,.692,1.342)*(1-E(y,1.793,3.476))
      cuffs[i].scale.set(f,1,1+.22*(f-1))
     }
     const pts=tubeSock.geometry.attributes.position;for(let n=0;n<pts.count;n++){let y=original[3*n+1]+sock.position.y-arm.position.y;let f=1+.798*E(y,.692,1.342)*(1-E(y,1.793,3.476));pts.setXYZ(n,f*original[3*n],original[3*n+1],(1+.22*(f-1))*original[3*n+2])};pts.needsUpdate=true
     watch.position.set(1.016,-.39,1.012)
     watch.scale.setScalar(E(t,32.132,32.461)*.989)
     const ticks=E(t,32.24,33.819)
     hour.rotation.z=-PI*ticks;minute.rotation.z=-PI*12*ticks
     shot(-.21+.31*twist,.108+.113*twist-.038*q,3.397+.739*q-.259*zoom,V(0,-.566+.841*q-.584*zoom,.031),-.036+.045*q)
    }else{
     arm.scale.x=1;arm.position.set(0,-.039,0);arm.rotation.z=.535
     let a=E(t,73.674,75.35)
     shot(.161-.144*a,.069,3.259-2.902*a,V(.097,-.127,.437),-.118+.122*a)
    }
    return {clock:watch.visible?watch.position:null}
  }
  const rep=t>53,a=rep?55.043:34.038,b=rep?57.077:35.686,q=E(t,a,b),out=E(t,b-.294,b+.563),replace=rep?E(t,57.33,58.624):0
  parts[0].position.x=-.536+(rep?0:.536*out)
  parts[1].position.set(.536+3.838*out,.72*out,.712*out)
  parts[1].rotation.z=-out*.875
  fresh.visible=rep&&t>57.316
  fresh.position.set(.536+.517*(1-replace),3.926*(1-replace),.913*(1-replace))
  fresh.rotation.z=.493*(1-replace)
  sc.pair.position.set(0,-1.783+2.457*q+4.87*E(t,b-.067,b+.422),.232)
  sc.cut(q,.883)
  glow.visible=q<.87
  collection.rotation.z=.034*sin(t*2.53)
  shot(-.106+.188*q,.048+.16*q,3.784-.479*q+.441*out,V(0,-.146,.116),-.067+.116*q)
  return {cut:q}
 }
}
