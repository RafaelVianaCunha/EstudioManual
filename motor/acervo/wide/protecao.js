import {T,PI,V,cos,sin,E,mix,abs,cl,random,mat,basic,group,mesh,rb,ball,light,back,motes,tube,grid,shader,cyl} from './kit.js'
import {mosquito} from './mosquito.js'
import {wrist} from './amostra.js'
export function protect({wide,render,ctx:g,titles}){
 const {tag,text,cream,teal,point,ring,gold,mark}=titles
 const scene=new T.Scene(),table=new T.Scene(),sky=back(scene,0x3289a0,0x081d39),bg=back(table,0x1d8097,0x14223a),dust=motes(scene,114,61,7),rng=random(94)
 for(let s of [scene,table]){
  s.add(new T.HemisphereLight(0xffecd9,0xc9e6ff,1.36))
  light(s,0xffe2bf,2.23,-4,6,5);light(s,0x65dfff,2.851,1,4,-3)
 }
 const creamM=mat(0xfcf4d8),tealM=mat(0x139696,.4),navy=mat(0x102540,.38,.15),metal=mat(0xcebd99,.27,.54),goldM=mat(0xffb516)
 const bottle=group(table)
 rb(bottle,creamM,1.756,2.653,1.191,.272,0,-.139,0)
 rb(bottle,tealM,1.754,1.619,1.212,.153,0,-.182,0)
 rb(bottle,goldM,1.692,.112,1.214,.043,0,.532,0)
 cyl(bottle,navy,.552,.292,0,1.245,0)
 for(let i=0;i<49;i++){let a=PI*2*i/49;cyl(bottle,navy,.019,.214,.544*sin(a),1.248,.544*cos(a))}
 cyl(bottle,creamM,.229,.331,0,1.526,0)
 const cap=group(bottle,0,1.72,0)
 rb(cap,tealM,1.039,.537,.765,.157,.117,0,0)
 const mouth=cyl(cap,creamM,.163,.168,.649,-.023,0);mouth.rotation.z=-PI/2
 const hole=cyl(cap,navy,.063,.053,.73,-.023,0);hole.rotation.z=-PI/2
 const ink=document.createElement('canvas');ink.width=768;ink.height=675
 const b=ink.getContext('2d')
 b.textAlign='center';b.fillStyle='#fffbdd';b.font='900 82px "Avenir Next",sans-serif';b.fillText('REPELENTE',384,167)
 b.fillStyle='#15233a';b.beginPath();b.roundRect(63,222,642,272,50);b.fill()
 b.fillStyle='#ffc61c';b.font='900 207px "Avenir Next",sans-serif';b.fillText('DEET',384,435)
 b.font='800 49px "Avenir Next",sans-serif';b.fillStyle='#fffbdc';b.fillText('USO EXTERNO',384,594)
 const texture=new T.CanvasTexture(ink);texture.colorSpace=T.SRGBColorSpace
 mesh(bottle,new T.PlaneGeometry(1.456,1.283),basic(0xffffff,{transparent:true,map:texture}),0,-.191,.618)
 const limb=group(table),arm=wrist(limb)
 cyl(limb,mat(0xe89667,.62,.01),.778,4,0,-7.279,0,.991)
 const band=group(limb,0,.283,0)
 cyl(band,navy,.525,.496,0,0,0,.55)
 for(let s of [-1,1])cyl(band,metal,.542,.023,0,s*.211,0)
 const face=group(band,0,0,.559)
 face.rotation.x=PI*.5
 cyl(face,metal,.433,.163,0,0,0);cyl(face,navy,.394,.044,0,.099,0)
 const dial=group(face,0,.125,0)
 for(let j=0;j<12;j++){let a=j*PI/6;rb(dial,creamM,.021,.014,.049,.004,.316*sin(a),0,.316*cos(a)).rotation.y=a}
 for(let [w,l]of [[1.162,.216],[-.946,.276]])rb(dial,w>0?goldM:creamM,.037,.011,l,.004,l*.433*sin(w),.015,l*.433*cos(w)).rotation.y=w
 ball(dial,goldM,0,.028,0,.042)
 const gap=V(0,-.701,.538)
 const coat=shader(`void main(){
    float f=1.-smoothstep(.269,.311,length((L.xy-vec2(.0,-.701))*vec2(1.2,.784))+.018*noise(L.xy*29.));
    float v=(1.-f*(1.-stage))*smoothstep(-.24,.3,L.z)*smoothstep(-.18,.13,mode-L.y);
    gl_FragColor=vec4(vec3(.123,.925,.843),v*(.442+.189*noise(L.xy*32.)));
 }`,{side:T.DoubleSide,transparent:true,depthWrite:false})
 grid(limb,coat,96,38,(u,v)=>{
  const y=.01-9.265*v,r=.445+.333*(.902-y)/6.18+.011
  return [r*cos(u*PI*2),y,r*sin(u*PI*2)]
 })
 const hero=mosquito(scene),by=mosquito(table)
 const ground=shader(`void main(){
 float n=.71*fbm(P.xz*11.)+.19*noise(P.xz*83.)+.095*sin(29.*P.x+5.*sin(P.z*18.));
 vec3 skin=mix(vec3(.67,.254,.163),vec3(1.,.688,.396),n);
 skin=mix(skin,vec3(.217,.92,.848),(.271+.27*n)*smoothstep(-.3,.2,stage-P.x));
 skin*=.81+.174*clamp(1.+P.z*.49,0.,1.);
 gl_FragColor=vec4(skin,1.);
}`,{side:T.DoubleSide})
 grid(scene,ground,100,78,(u,v)=>[(u-.5)*33,0,(v-.5)*18])
 const bristle=mat(0x522920,.67)
 for(let j=0;j<135;j++){
  let x=(rng()-.5)*8,z=2.19-rng()*5
  if(abs(x)<1.47&&abs(z)<1.528)continue
  tube(scene,bristle,[[x,-.015,z],[x-.034,.09,z-.013],[x-.164*rng()-.069,.13+.17*rng(),z-.043]],.004,9)
 }
 let beads=[]
 const drop=mat(0x63ded4,.16,.082,{transparent:true,opacity:.728})
 for(let j=0;j<132;j++){
  let x=rng()*6-3,z=rng()*3.8-1.9,r=.017+rng()*.021
  let m=ball(scene,drop,x,.002,z,r,r*.427,r);beads.push({m,x})
 }
 const shadow=mesh(scene,new T.CircleGeometry(.61,42),basic(0x471b18,{transparent:true,opacity:.11}),0,.007,.029)
 shadow.rotation.x=-PI/2
 const legs=hero.thorax.children.filter(m=>m.isGroup&&m.position.y===-.119)
 const glints=[]
 for(let i=0;i<6;i++){
   const j=i%3,d=[.828,.286,-.975][j]
   const v=V(.126-.141*j+d,.008,(i<3?-1:1)*(.126+[.497,.802,.59][j]))
   const disc=mesh(scene,new T.TorusGeometry(1,.045,8,50),basic(0xffcf25,{transparent:true}),...v.toArray())
   disc.rotation.x=-PI/2;glints.push({v,disc})
 }
 return t=>{
  bg.uniforms.t.value=dust.uniforms.t.value=sky.uniforms.t.value=t
  const label=t<213.919||t>=226.877&&t<233.731||t>=264.421,armShot=t>=213.919&&t<217.05||t>=251.956&&t<264.421
  if(label||armShot){
   bottle.visible=label;limb.visible=armShot
   by.root.visible=t<213.919||t>=216.084&&t<217.05
   if(label){
    let enter=E(t,209.929,212.737)
    let m=t<214?0:t<264?E(t,227.246,232.524):.315-.31*E(t,264.4,268.15)
    let swing=t<214?1-enter:0
    bottle.rotation.set(.039*sin(t*2),.27*cos(t*1.52)+swing*1.274,-.09+.083*cos(2.03*t))
    bottle.position.set(t<214?1.922-.987*enter:0,.077*cos(t*3.7),0)
    let u=E(t,208.671,211.6)
    by.root.position.set(-.609-.863*u,1.114-.624*u+.117*sin(7*t),.762)
    by.root.scale.setScalar(.954-.394*u);by.root.rotation.set(.093,-.164,.096*sin(6*t));by.animate(t)
    wide(.117*sin(t*1.28),.071-.11*m,5.014-3.089*m+.12*swing,V(0,-.215,.252),.056*sin(1.381*t))
    render(table)
    if(t>209.717&&t<213.819)text('?',868,347,183+10*sin(t*10),gold)
    if(t>=230.312&&t<233.715)mark(bottle.localToWorld(V(.618,-.169,.627)),t,PI,.082*960,.883)
    if(t>=264.421)tag('CONFIRA O RÓTULO',956,123,gold,45)
   }else{
    let early=t<217.078
    const u=early?.48*E(t,214,217.096):E(t,252.8,257.184)-E(t,260.276,264.454)
    coat.uniforms.mode.value=early?-7.12+7.41*E(t,214.025,216.39):.328
    coat.uniforms.stage.value=early?1:E(t,259.65,261.70)
    limb.rotation.set(.042+.108*sin(t*1.935),.023+.105*cos(t),-1.477+.098*cos(t*.768))
    limb.position.set(.93,-.136,.132)
    by.root.position.set(-1.91+.86*E(t,216.078,217.175),1.303-.514*E(t,216.078,217.175),.511)
    by.root.scale.setScalar(.237);by.root.rotation.set(.157,-.324,.036);by.animate(t)
    wide(-.087+.229*u,.202-.159*u,4.55-2.282*u,V(.191*u,-.221,.328),-.04+.063*u)
    render(table)
    if(!early&&t<261.72)tag('Área com repelente',498,178,teal,39)
    if(t>257.172&&t<260.288){
      let v=limb.localToWorld(gap.clone()),[x,y]=point(v)
      ring(x,y,155+9*sin(t*8));mark(v,t,2.219,186)
    }
    if(t>261.92)tag('PELE EXPOSTA',954,199,gold)
   }
   return
  }
  const slow=t>=219.912&&t<226.877
  let land=t<219.912?E(t,217.122,218.451):slow?E(t,220.081,223.486)-E(t,224.994,226.678):E(t,235.203,237.644)-E(t,248.446,250.347)
  let zoom=slow?E(t,220.55,222.95)-E(t,224.16,225.64):E(t,238.778,243.871)-E(t,247.624,250.09)
  const q=1-land,fly=t>224.72&&t<227||t>248
  hero.root.rotation.order='YXZ';hero.root.rotation.set(.171*q,-.22*q,.119*sin(5*t)*q)
  hero.root.position.set((fly?-1.16:-.93)*q,.999+q*(.648+.093*cos(t*6)+.433*Number(fly)),0)
  hero.animate(slow?t*.19:t,land)
  for(let [j,leg]of legs.entries())leg.scale.y=mix(1,.874/[.709,.783,.894][j%3],land)
  ground.uniforms.stage.value=t<233.73?28:-8.751+24.254*E(t,234.8,237.667)
  for(let {m,x}of beads)m.visible=x<ground.uniforms.stage.value
  shadow.position.x=hero.root.position.x;shadow.material.opacity=.045+land*.115
  shadow.scale.set(1.42,.768,1)
  for(let [i,{disc}]of glints.entries()){
   let r=(t*1.467+i*.146)%1
   disc.scale.setScalar(.043+.133*r);disc.material.opacity=land*(1-r)*.946
  }
  let fall=E(t,217.03,218.361)
  let size=t<219.912?3.286-.774*fall:slow?3.18:3.194-.473*E(t,234.16,236.56)+.349*cos(t*1.549)
  const h=mix(size,.616+.075*sin(t*3.127),zoom)
  wide(.066+.275*cos(t*.91),.159+.196*zoom+.081*sin(t*1.217),h,V(hero.root.position.x*.862+.913*zoom,mix(.781+.306*q,.119,zoom),zoom*.589),.048*sin(t))
  render(scene)
  if(slow)tag('CÂMERA LENTA',1512,151,gold,42)
  if(t>218.776&&t<219.882)text('?',1440,376,174,gold)
  if(t>=222.43&&t<224.531||t>242.369&&t<247.777){
    mark(glints[3].v,t,2.314,67)
    if(!slow)tag('PONTA DA PATA',408,151,teal,43)
  }
 }
}
