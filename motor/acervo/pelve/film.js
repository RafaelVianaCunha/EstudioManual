import {overlay} from './texto.js'
import {T,V,PI,E,cl,mix,cos,sin,screen,mesh,group,light} from './kit.js'
import {setupBaby} from './movimento.js'
import {baby,bacia,skin} from './modelo.js'
const W=window.frameWidth,H=W*16/9
const R=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"})
R.setSize(W,H)
const rt=new T.WebGLRenderTarget(W,H,{samples:4})
const post=new T.Scene(),cam=new T.Camera()
const s=new T.Scene(),c=new T.PerspectiveCamera(31,9/16,.08,216)
const bones=await bacia(s),f=baby(s)
const birth=setupBaby(f,s,skin)
screen(s,`void main(){
 vec2 p=tex-vec2(.49,.68);
 float a=length(p*vec2(1.,1.22));
 vec3 color=mix(vec3(.004,.019,.039),vec3(.043,.195,.217),exp(-4.8*a*a));
 color+=vec3(.061,.128,.15)*exp(-37.*pow(abs(tex.y-.732-.31*tex.x),2.));
 color*=.934+.123*noise(tex*6.);
 gl_FragColor=vec4(color,1.);
 }`)
const fx=screen(post,`
uniform sampler2D src;
void main(){
 vec3 v=texture2D(src,tex).rgb;
 v=pow(max(v,vec3(0.)),vec3(.455));
 float fall=smoothstep(.08,.63,length((tex-.5)*vec2(.76,1.)));
 v=mix(v,vec3(.014,.065,.116),fall*.18+.51*smoothstep(.64,.92,1.-tex.y)+.99*smoothstep(.694,.952,tex.y));
 v=max(v,vec3(.012,.06,.08));v+=.017*(h2(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(v,1.);
}`)
fx.uniforms.src={value:rt.texture}
const can=document.createElement('canvas')
can.width=W;can.height=H
const ctx=can.getContext('2d',{alpha:false,willReadFrequently:true});ctx.scale(W/1080,W/1080)
function opening(t){
 const bend=E(t,3.64,5.69),turn=E(t,6.4,8.37),drop=E(t,5.32,8.75),close=E(t,2.43,3.37)-E(t,5.32,6.6)
 let h=8.67-1.18*E(t,0,2.7)-.97*bend-7.41*drop
 const z=1.66-.27*drop-.11*turn
 const yaw=-1.45+1.47*turn
 f.animate(0,h,z,yaw,.07+.5*bend,-1.46+.46*turn)
 bones.center.value.copy(f.root.position)
 bones.stage.value=.79*E(t,4.75,6.61)
 const az=.94-.42*E(t,0,2.6)-.32*close+.03*turn-.24*E(t,8.14,10.4)
 const el=.238+.212*E(t,0,2.7)-.515*close-.295*drop
 const width=27.-3.3*E(t,0,2.1)-8.42*close-1.72*drop+1.88*E(t,8.13,10.48)
 const aim=V(1.09*close,4.39+close*3.48-drop*3.71+1.75*E(t,8.35,10.46),1.31)
 return [az,el,width,aim]
}
function draw(time,kind){
 const replay=time>=39.89
 let t=time,detail={},angle=0
 if(replay){
   if(time<43.18)t=mix(2.18,8.88,(time-39.89)/3.29)
   else t=mix(25.73,37.89,cl((time-43.18)/2.28))
 }
 let pos
 f.root.visible=true;birth.show(false)
 bones.mover(t)
 if(t<11.15){
  pos=opening(t)
  if(time>9.74&&!replay){
   let k=E(time,9.74,11.17)
   pos[0]+=.456*k;pos[2]-=4.12*k;pos[3].y+=1.06*k
  }
 }else if(t<19.55){
  f.root.visible=false
  let turn=E(t,15.89,16.97),wide=E(t,11.15,13.26)
  pos=[.015,1.32+.16*wide-2.978*turn,27.9-5.74*wide+3.3*sin(PI*turn),V(0,1.83-6.01*turn,1.34+1.05*turn)]
  bones.stage.value=0
  bones.center.value.set(0,58,0)
 }else{
  // Volta breve para ver a rotação de dentro, com a cabeça já do lado de fora.
  let moment=!replay&&t>=29.134&&t<31.57?mix(26.71,31.57,cl((t-29.134)/2.436)):t
  detail=birth.pose(moment)
  const h=detail.head
  let neck=E(t,19.55,23.5),showFace=E(t,25.76,28.8),r=E(t,31.57,36.35)
  bones.center.value.copy(h)
  bones.mover(t,true)
  bones.stage.value=.21
  if(t<26.26){
   pos=[1.644+.29*E(t,22,26.36),-.024-.14*neck,25.1-3.66*neck+1.57*E(t,24.18,26.31),V(0,h.y+1.45+2.4*neck,1.97+.63*neck)]
  }else if(t<29.134){
   pos=[2.48-.94*showFace,-.341+.15*showFace,17.49+1.74*showFace,V(0,h.y+1.82,h.z-.5)]
   bones.stage.value=.47
  }else if(t<31.57){
   pos=[.878+.59*E(t,29.134,31.57),-.63+.45*E(t,29.134,31.57),23.7,V(0,-5.62,3.15)]
   bones.stage.value=.68
  }else if(t<38.0){
   pos=[1.78-.31*r,-.085-.137*r,23.5+4.5*r,V(0,-5.11-4.33*E(t,33.77,37.9),3.31+2.695*E(t,34.35,37.9))]
   bones.stage.value=.23
  }else{
   let exit=E(t,38,39.87)
   pos=[1.19-.41*exit,-.11-.11*exit,30.63+11.38*exit,V(0,h.y+6.85+2.22*exit,h.z-5.75-6.65*exit)]
   bones.mover(t,false);bones.stage.value=.55
  }
  if(replay){
   pos=[1.49-.41*E(t,26.2,37.98),-.22,28.6,V(0,-5.26-4.98*E(t,33.8,37.9),4.8)]
   bones.stage.value=.27
  }
 }
 const [az,el,width,aim]=pos
 let d=width*.5*16/9/Math.tan(c.fov*PI/360)
 c.position.copy(aim).add(V(d*sin(az)*cos(el),d*sin(el),d*cos(az)*cos(el)))
 c.lookAt(aim);c.updateProjectionMatrix();c.projectionMatrix.elements[9]=-.087;c.updateMatrixWorld()
 R.setRenderTarget(rt);R.render(s,c);R.setRenderTarget(null);R.render(post,cam)
 ctx.drawImage(R.domElement,0,0,1080,1920)
 if(kind!=='raw')overlay(ctx,time,c,f,kind==='cover',detail,t)
 return can
}
window.draw=draw;window.ready=true
