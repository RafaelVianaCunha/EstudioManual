import {T,PI,cos,sin,abs,max,sqrt,mix,random,mesh,mat,rb,group,tube,cyl,grid,screen} from './kit.js'

// Ateliê. Materiais e texturas reproduzíveis, sem imagens externas.
export function pintura(w,h,fn,wrap=false){
 const a=document.createElement('canvas')
 a.width=w;a.height=h
 const c=a.getContext('2d')
 fn(c,w,h)
 const tex=new T.CanvasTexture(a)
 tex.colorSpace=T.SRGBColorSpace
 if(wrap)tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=4
 return tex
}
export function etiqueta(g,x,y,z,w,h,fn){
 const p=pintura(Math.round(880*w/max(w,h)),Math.round(880*h/max(w,h)),fn)
 return mesh(g,new T.PlaneGeometry(w,h),mat(0xffffff,.67,0,{map:p,transparent:true,depthWrite:false}),x,y,z)
}
export function torneado(g,m,perfil,x=0,y=0,z=0,n=64){
 return mesh(g,new T.LatheGeometry(perfil.map(([r,h])=>new T.Vector2(r,h)),n),m,x,y,z)
}
export function aro(g,m,x,y,z,r,d){
 let ring=mesh(g,new T.TorusGeometry(r,d,9,56),m,x,y,z)
 ring.rotation.x=PI/2
 return ring
}
export function inst(g,geo,m,n,model){
 const inst=new T.InstancedMesh(geo,m,n),obj=new T.Object3D()
 for(let i=0;i<n;i++){
  const color=model(obj,i)
  obj.updateMatrix();inst.setMatrixAt(i,obj.matrix)
  if(color!==undefined)inst.setColorAt(i,new T.Color(color))
 }
 g.add(inst)
 return inst
}
const cache={}
function grano(){
 if(!cache.grano) cache.grano=pintura(512,512,(c,w,h)=>{
  const r=random(58673),im=c.createImageData(w,h)
  for(let i=0;i<w*h;i++){
   const v=170+79*r()-13*r()
   im.data.set([v,v,v,255],4*i)
  }
  c.putImageData(im,0,0)
 },true)
 return cache.grano
}
export function mate(color,bumpScale=.008,roughness=.63){
 return mat(color,roughness,.01,{bumpMap:grano(),bumpScale})
}
export function madeira(clara=false){
 if(!cache.madeira)cache.madeira=pintura(1536,768,(c,w,h)=>{
  const rnd=random(4233)
  c.fillStyle='#d49054';c.fillRect(0,0,w,h)
  for(let j=0;j<10;j++){
   let y=j*h/10
   c.fillStyle='rgba(255,224,171,'+(.11+rnd()*.2)+')';c.fillRect(0,y,w,h/10)
   for(let i=0;i<146;i++){
    c.beginPath()
    let y0=y+rnd()*h/10,k=rnd()*.005+.007
    for(let x=0;x<=w;x+=12)c.lineTo(x,y0+2.7*sin(x*k+j)+2.1*cos(x*.019+j*.7)+rnd()*.8+3.7*cos(x*.008+y0*.14))
    c.strokeStyle=i%3?'rgba(85,35,14,.098)':'rgba(255,246,191,.21)';c.lineWidth=.21+rnd()*1.4;c.stroke()
   }
   c.fillStyle='#7136234a';c.fillRect(0,y,w,1.8)
   c.fillStyle='#ffeab77b';c.fillRect(0,y+2,w,1.8)
  }
 },true)
 const tex=cache.madeira
 return mat(clara?0xffe2c7:0xeaaf99,.56,.004,{map:tex,bumpMap:tex,bumpScale:.023})
}
// Fundo com pontos de luz desfocados ao longe.
export function fundo(s,tipo=0){
 const cores=[
  ['102b50','15968b','b8f0cf'],['530f34','a13a53','ff8872'],
  ['2c765d','70b075','ffefd6'],['053450','337791','a8e4f2'],
  ['122d49','12757e','ffeab3']
 ][tipo]
 const rgb=h=>'vec3('+h.match(/../g).map(q=>(parseInt(q,16)/255).toFixed(4)).join(',')+')'
 const m=screen(s,`
 void main(){
   vec2 uv=vec2(tex.x,tex.y*1.7778);
   float w=1.-smoothstep(.05,1.19,length((uv-vec2(.35,1.15))*vec2(1.,.95)));
   float f=fbm(uv*3.2+vec2(.034*t,-.018*t));
   vec3 color=mix(${rgb(cores[0])},${rgb(cores[1])},clamp(w*.89+f*.54-.18,0.,1.));
   float b=0.;
   for(int i=0;i<3;i++){
    vec2 p=uv*(3.5+2.15*float(i))+.111*float(i)+vec2(.059*sin(.37*t+float(i)),.071*cos(t*.22+float(i)));
    vec2 k=floor(p);vec2 off=.31+.39*vec2(h2(k*1.35+7.62),h2(k+7.1));
    float q=h2(k*9.7+float(i));
    float d=length(fract(p)-off);
    float r=.095+.21*q;
    b+=smoothstep(.33,.99,q)*(1.-smoothstep(r*.42,r*1.38,d))*.138;
   }
   color=mix(color,${rgb(cores[2])},b+.11*f*f);
   gl_FragColor=vec4(color,1.);
 }`)
 return t=>{m.uniforms.t.value=t}
}
// A mesma parede e o mesmo tampo reaparecem nos planos de cuidados.
export function ladrilho(g,z,cor=0x70bfc0,larg=1.64,alt=.83){
 const p=pintura(640,640,(c,w,h)=>{
  c.fillStyle='#bad9d8';c.fillRect(0,0,w,h)
  let r=random(171)
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   let x=i*160,y=j*160,b=236+16*r()
   let gr=c.createLinearGradient(x,y,x,y+160)
   gr.addColorStop(0,'#eeffff');gr.addColorStop(.071,'rgb('+b+','+b+','+b+')')
   gr.addColorStop(.97,'rgb('+(b-8)+','+(b-8)+','+(b-8)+')');gr.addColorStop(1,'#a1b8b5')
   c.fillStyle=gr;c.beginPath();c.roundRect(x+2,y+2,156,156,6);c.fill()
  }
 },true)
 p.repeat.set(18/(4*larg),16/(4*alt))
 return mesh(g,new T.PlaneGeometry(18,16),mat(cor,.35,.04,{map:p,bumpMap:p,bumpScale:.078}),0,0,z)
}
export function mesa(s,y,prof=6,cor=0x1a6d70,chapa=madeira(true)){
 const g=group(s,0,y)
 rb(g,chapa,18,.253,prof,.078,0,-.1265,-.4)
 rb(g,mat(0xb58042,.31,.25),18,.044,prof-.075,.017,0,-.26,-.4)
 rb(g,mate(cor),18,7,prof-.22,.088,0,-3.77,-.4)
 const veio=mat(0xffffff,.52,.01)
 inst(g,new T.BoxGeometry(.091,6,.043),veio,71,(o,i)=>{
  o.position.set((i-35)*.24,-3.34,prof/2-.502)
  return cor
 })
 return g
}
// Pequenos ramos e nervuras, com o pecíolo embutido no caule.
export function foliage(g,seed=184,quant=11){
 const r=random(seed),folhas=[0x236b42,0x45a34b,0x2a8153,0x6ab648].map(c=>mat(c,.6,.012,{side:T.DoubleSide}))
 const veio=mat(0x96be59,.62,.015)
 for(let j=0;j<quant;j++){
  const p=group(g)
  p.rotation.y=j*2.39
  const h=.86+r()*.85,w=.145+r()*.132,s=.326+r()*.707
  const xy=v=>[s*v*v,h*(v-.47*v**3)]
  const f=(u,v)=>{
   const x=u*2-1,[z,y]=xy(v),a=sin(PI*v)
   return [x*w*a**.72,y+.083*a*abs(x)-.04*v*x,z+.035*x*a]
  }
  grid(p,folhas[j%4],6,19,f)
  tube(p,veio,Array.from({length:8},(_,i)=>f(.5,i*.137)),.009,14,5)
 }
}
// Vaso de cerâmica com borda, prato, substrato e cascalho.
export function vaso(g,cor=0xd46943,seed=765){
 let clay=mate(cor,.024,.58),rim=mat(0xffc678,.38,.02),soil=mate(0x482420,.138,.91)
 let v=torneado(g,clay,[[.001,.012],[.602,.012],[.649,.04],[.67,.17],[.799,.858],[.846,.87],[.864,.936],[.864,1.05],[.84,1.077],[.769,1.077],[.752,1.045],[.753,.951],[.71,.73],[.01,.73]])
 for(let y of [.205,.801,.854])aro(g,rim,0,y,0,.641+.18*y,.014)
 aro(g,clay,0,.042,0,.676,.04)
 aro(g,clay,0,.93,0,.862,.011)
 cyl(g,soil,.752,.178,0,.895,0)
 const r=random(seed)
 inst(g,new T.DodecahedronGeometry(1,0),mat(0xffffff,.84,.01),198,(o,i)=>{
  const a=2*PI*r(),q=.706*sqrt(r()),R=.032+.048*r()
  o.position.set(q*cos(a),.97+.022*r(),q*sin(a))
  o.rotation.set(r(),a,r()*2)
  o.scale.set(R*1.21,.82*R,.84*R)
  return [0x3e211d,0x693824,0x79442a,0x381818,0x41211d,0x51241b,0xab6742][i%7]
 })
 return v
}
export function vegetacao(s,baseY,seed=84){
 const a=group(s,0,baseY,-3.25),r=random(seed)
 for(let j=0;j<6;j++){
  let k=group(a,(j-2.5)*1.844,-.08-r()*.48,-r()*1.21)
  k.scale.setScalar(1.17+r()*1.28)
  foliage(k,seed+j,10)
 }
 return a
}
