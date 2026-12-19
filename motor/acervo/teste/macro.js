import {T,PI,sin,cos,V,box,ball,gem,ring,paint,group,mesh,cyl,rod,stick,pipe,textPlane,milk,ink,lemon,wood,blue,sea,coral,mix,pop,clamp,ease,pink,aqua} from './common.js'
const dot=paint(pink,{roughness:.19}),signal=paint(0xfb1665,{roughness:.34}),navy=0x263865
const unit=0x068799,chrome=0x5650ae
let seed=79
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function hormone(parent){
 let o=group(parent)
 const light=paint(0x38eac0,{roughness:.4,flatShading:true}),dark=paint(0x02959d,{roughness:.3,flatShading:true})
 for(let side of [-1,1]){
   gem(o,side===1?light:dark,side*.065,.027*side,0,.122)
   gem(o,side===1?dark:light,side*.144,-.012,.051,.078)
   gem(o,side===1?light:dark,side*.052,-.04,.088,.091)
   ball(o,side===1?dark:light,side*.187,.064*side,-.035,.051)
 }
 return o
}
function antibody(parent,fixed=false,control=false){
 const root=group(parent),base=group(root)
 const k=control?0x087e69:fixed?blue:chrome
 if(fixed){
   ball(base,navy,0,0,-.076,.187,.122,.089)
   rod(base,k,[0,0,-.084],[0,0,.031],.085)
 }else{
   ball(base,dot,0,-.106,.013,.248)
   ball(base,0xffadb9,-.081,-.003,.218,.044,.029,.027)
 }
 rod(base,k,[0,.021,0],[0,.288,0],.072)
 ball(base,k,0,.263,0,.078)
 let arms=[-1,1].map(i=>{
   let a=group(base,0,.26,0)
   rod(a,k,[0,0,0],[0,.244,0],.066)
   rod(a,control?0x29dcb5:0xffaa34,[0,.213,0],[0,.288,0],.068)
   ball(a,control?0x29dcb5:0xffaa34,0,.282,0,.067)
   return a
 })
 if(fixed)base.rotation.z=PI
 return {root,grip(f){arms[0].rotation.z=.877-.51*f;arms[1].rotation.z=-.877+.51*f}}
}
function membrane(){
 let a=document.createElement('canvas');a.width=512;a.height=1024;let c=a.getContext('2d')
 c.fillStyle='#faf8f6';c.fillRect(0,0,512,1024)
 for(let i=0;i<16400;i++){
  let x=random()*512,y=random()*1024
  c.strokeStyle=i%2?'rgba(176,156,132,.11)':'rgba(255,255,255,.78)';c.lineWidth=.7+random()*1.5
  c.beginPath();c.moveTo(x,y);c.lineTo(x+(random()-.5)*24,y+random()*18);c.stroke()
 }
 const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,2.85)
 return new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.018})
}
function shell(p){
 const shell=group(p),lid=group(shell),tray=group(shell),cap=group(shell),rasp=0xea2757
 box(tray,0xbdd5dd,0,1.95,-.76,7.52,27,1.17,.564)
 box(tray,0xfffcf3,0,1.95,-.33,7.65,27.09,.68,.326)
 // Uma janela vazada sobre a membrana
 let body=new T.Shape()
 function rounded(path,x,y,w,h,r){
   path.moveTo(x+r,y);path.lineTo(x+w-r,y);path.quadraticCurveTo(x+w,y,x+w,y+r)
   path.lineTo(x+w,y+h-r);path.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
   path.lineTo(x+r,y+h);path.quadraticCurveTo(x,y+h,x,y+h-r)
   path.lineTo(x,y+r);path.quadraticCurveTo(x,y,x+r,y)
 }
 rounded(body,-3.59,-11.368,7.18,26.605,1.33)
 let window=new T.Path();rounded(window,-1.727,-2.65,3.45,10.27,.727);body.holes.push(window)
 mesh(lid,0xfffafa,new T.ExtrudeGeometry(body,{depth:.899,bevelThickness:.21,bevelSize:.193,bevelSegments:4}),0,0,.594)
 for(let [txt,y] of [['C',5.456],['T',-.56]])textPlane(lid,txt,'#3a305e',2.54,y,1.735,2.92,1.61)
 box(lid,rasp,0,11.708,1.61,5.85,5.656,.377,.19)
 for(let i=0;i<5;i++)box(lid,0xff8e9f,0,10.032+i*.831,1.875,3.49,.179,.129,.058)
 box(cap,rasp,0,-12.202,.172,7.783,6.3,3.322,.94)
 box(cap,0xff8595,0,-9.591,.172,7.84,.28,3.343,.129)
 for(let i=-3;i<=3;i++)box(cap,0xfa4064,i*.798,-12.248,1.802,.172,3.18,.129,.061)
 return {shell,lid,tray,cap}
}
export function detail(stage){
 const fluid=group(stage),slide=group(stage),moving=group(slide),Tline=group(slide),Cline=group(slide)
 const protein=hormone(fluid)
 const floaters=Array.from({length:64},(_,i)=>{
   let a=group(fluid),r=.04+random()*.116
   if(i%4===1){ring(a,0xffed99,0,0,0,r,.018);ball(a,0xfff9dd,-.54*r,.56*r,0,.026)}
   else gem(a,i%4?0xf79a17:0xffeea9,0,0,0,r,0)
   return [a,(random()-.5)*8,random(),-.53-random()*2.4,.29+random()*.6]
 })
 // Membrana, base de suporte, almofada de entrada e pavio absorvente
 const paper=membrane(),strip=group(slide)
 const backing=box(strip,0x55aaaf,0,.78,-.453,4.615,25.61,.433,.12)
 box(strip,paper,0,.78,-.095,4.416,25.54,.298,.04)
 const base=box(strip,0xffebc7,0,-10.75,.054,4.412,3.13,.235,.067)
 const pad=box(strip,0xf7daba,0,-7.64,.05,4.426,3.42,.242,.05)
 const wick=box(strip,0xfff7ee,0,11.12,.045,4.437,4.897,.236,.074)
 const stain=box(strip,new T.MeshStandardMaterial({color:0xffdc6a,transparent:true,opacity:.31,depthWrite:false}),0,0,.196,4.4,1,.022,.006)
 const old=group(slide)
 box(old,0xf9f6ef,0,.307,-.063,4.98,23.442,.104,.04)
 box(old,0xfbd77b,0,-6.86,.006,4.99,9.262,.029,.013)
 const lanes=[0,-1,1,-2,2].map((lane,i)=>{
  let x=lane*.836,a=antibody(moving),b=antibody(Tline,true),c=antibody(Cline,true,true),d=antibody(Cline)
  b.root.position.set(x,.7,.325);c.root.position.set(x,6.14,.325)
  return {x,i,a,b,c,d,h:hormone(moving)}
 })
 const bands=[Tline,Cline].map((o,i)=>{
  let mesh=box(o,signal,0,i?5.456:-.567,.251,4.393,.635,.043,.018)
  return mesh
 })
 const bubbles=Array.from({length:34},(_,i)=>{
  let a=gem(slide,i%2?0xfac950:0xffefa2,0,0,0,.029+random()*.044,0)
  return [a,(random()-.5)*4.27,random()]
 })
 const product=shell(slide)
 function update(t,camera){
  const e=(a,b)=>ease(t,a,b)
  fluid.visible=t>=11.55&&t<17.84;slide.visible=t>=17.84
  if(fluid.visible){
   let scale=.03+5.1*pop((t-11.58)/1.51)+.299*sin(t*2)
   protein.scale.setScalar(scale);protein.rotation.set(.34*sin(t*3),t*1.49,t*.569);protein.position.set(.2*cos(t*2),.53+.17*sin(t*1.82),0)
   for(let [o,x,ph,z,v] of floaters){o.position.set(x+.167*sin(t*2+x),((ph+t*v*.139)%1)*12-6,z);o.rotation.y=t+x}
   camera(0,0,0,1+.35*e(13.46,14.74)-1.29*e(16.44,17.86),0,.15*sin(t))
  }
  if(!slide.visible)return
  let switchIn=e(18.072,19.135)
  old.visible=switchIn<.996;old.position.x=-16*switchIn;old.rotation.z=.208+.83*switchIn
  strip.position.x=17*(1-switchIn);strip.rotation.z=-.56*(1-switchIn)
  for(let [j,o] of [backing,base,pad,wick].entries()){
    let v=1-e(18.82+.111*j,19.532+.128*j)
    o.position.z=[-.453,.054,.05,.045][j]+(j===0?-1:1)*v*3.911
  }
  let wetY=-12.19+8.25*e(24.4,25.63)+7.28*e(26.09,30.74)+5.99*e(47.5,50.29)
  stain.scale.y=.01+wetY+12.21;stain.position.y=(wetY-12.21)*.5
  for(let [a,x,p] of bubbles){
   let y=-11.68+((p+t*.204)%1)*21
   a.visible=t>=24.7&&y<wetY&&t<53.6;a.position.set(x+.049*sin(3*t+p*12),y,.235)
  }
  let restart=t>=30.99,merged=e(40.2,41.57),cmerge=e(52.16,53.35),wash=e(43.16,43.76)
  bands[0].scale.y=.001+merged*(1-wash)+e(56.33,56.847)
  bands[1].scale.y=.001+cmerge-e(54.784,55.21)+e(56.262,56.655)
  for(let band of bands)band.visible=band.scale.y>.015
  moving.visible=t>20&&t<41.56;Tline.visible=t>=31;Cline.visible=t>47.5
  for(let {x,i,a,b,c,d,h} of lanes){
   let off=i*.098,focus=e(22.5,23.42)-e(24.36,25.15)
   let g=pop((t-20.28-off*2.39)/.666)
   let grip=e(28.452+off,29.072+off)
   let size=g*(1+(!i?.336:-.211)*focus)*(i===0?1:1-.48*(e(26.98,27.45)-e(30.62,31.14)))
   let y=-7.39+2.592*e(24.748+off,26.737+off)+2.203*e(26.37+off,28.785+off)+7.4*e(29.86-off,30.972-off)
   let hx=x+(i%2?1:-1)*(.138+.051*sin(2*t))*(1-grip)
   if(restart){
    let when=i===0?33.614:35.762+i*.609,locked=e(when,when+1.568)
    y=mix(-5.769,-.607,locked);size=locked>0?1-merged:0
    hx=x;grip=1
   }
   a.root.position.set(x+.066*sin(5*t+i)*(1-grip),y,.389)
   a.root.scale.setScalar(size);a.grip(grip+.467*focus*(1+sin(t*10)))
   a.root.rotation.z=(1-grip)*.168*sin(t*4.1+i*6)
   h.position.set(hx,y+.607+1.13*(1-grip),.38)
   h.scale.setScalar((restart?size:i===0?e(26.9,27.52):0)*1.13)
   h.rotation.set(.115,t*.75,.124)
   b.root.scale.setScalar(pop((t-31.298-off*3.3)/.53)*(1-merged));b.grip(e(i?36.824+i*.609:34.867,i?37.29+i*.609:35.218))
   let catchC=e(49.69+off*2.3,51.647+off*2.3)
   c.root.scale.setScalar(pop((t-47.93-off*2.898)/.491)*(1-cmerge));c.grip(catchC)
   d.root.position.set(x,1.674+3.452*catchC,.38);d.root.scale.setScalar((1-cmerge)*e(49.38+off,49.9+off))
   d.grip(.17);d.root.rotation.z=(1-catchC)*.243*sin(3*t+i)
  }
  product.shell.visible=t>=56.536
  let case1=1-e(56.544,57.264),case2=1-e(56.952,57.975),case3=1-e(57.984,58.747)
  product.tray.position.set(-case1*22,0,-case1*4)
  product.lid.position.set(case2*22,case2*5,case2*4);product.lid.rotation.z=-case2*.4
  product.cap.position.y=-case3*19
  let near=e(19.68,20.864),hero=e(22.463,23.36)-e(24.228,24.822),track=e(26.542,27.677)-e(30.313,31.291)
  let focus=e(33.363,34.684)-e(36.843,37.89),out=e(40.274,42.133),control=e(47.135,48.363)-e(52.244,53.662),all=e(56.416,58.73)
  let doubt=e(43.18,44.73)-e(46.2,47.763)
  let y=.12-7.088*near+2.61*e(24.821,26.838)+2.301*e(26.461,28.92)+2.36*e(30.188,31.441)-.43*focus+.18*track-.497*track*e(27.96,28.91)+.06*hero-.27*control+1.594*out+3.924*control-.649*all-1.815*doubt
  let zoom=.288+.897*near+.819*hero+.98*track+0.865*focus-.91*out+1.014*control-.045*all+.224*doubt
  let yaw=.121*sin(t*1.76)+.39*(e(18.63,19.22)-e(19.35,20.27))-.11*track+.129*focus-.16*control+.32*e(57.3,59.05)
  let roll=.193*sin(t*1.44)*(1-near)+.104*sin(t*1.225)*(near-out)+.271*all+.057*doubt*sin(3.96*t)
  camera(.007,y,.181,zoom,.105*sin(t*1.85)+.129*focus,yaw,roll)
 }
 return {update,slide,fluid,product,bands,strip}
}
