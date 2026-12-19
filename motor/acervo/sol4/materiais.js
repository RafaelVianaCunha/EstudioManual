// Materiais e malhas compartilhados pelos planos. Nenhum mapa externo.
import {T,PI,cos,sin,random,mesh,mat,screen,cyl} from './kit.js'

const texturas=new Map()
export function tela(w,h,desenho) {
 const c=document.createElement('canvas');c.width=w;c.height=h
 desenho(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
export function trama(tipo='pele'){
 if(texturas.has(tipo))return texturas.get(tipo)
 const N=512, rnd=random(122)
 const m=tela(N,N,(ctx,w,h)=>{
  let a=ctx.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,knit=cos(PI*(x+sin(PI*y/9))/4),s=sin(PI*y/4)
   let k=tipo==='lona'?119+42*knit+36*s+43*knit*s:
    tipo==='tranca'?126+49*sin((x+y)*PI/4)+29*sin((x-y)*PI/16):134
   k+=(rnd()-.5)*(tipo==='pele'?39:52)
   a.data[i]=a.data[i+1]=a.data[i+2]=k;a.data[i+3]=255
  }
  ctx.putImageData(a,0,0)
  if(tipo==='pele'){
   for(let i=0;i<2600;i++){
    const x=rnd()*w,y=rnd()*h
    ctx.fillStyle='rgba(35,26,19,.68)';ctx.beginPath();ctx.ellipse(x,y,1.28+rnd(),1.14,.45,0,2*PI);ctx.fill()
    ctx.fillStyle='rgba(252,225,198,.44)';ctx.fillRect(x-1.4,y+1.21,3,.8)
   }
   for(let j=0;j<900;j++){
    const x=rnd()*w,y=rnd()*h
    ctx.strokeStyle='rgba(63,24,31,.21)';ctx.lineWidth=.83;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+11,y-2,x+16*rnd()+17,y+10*(rnd()-.4));ctx.stroke()
   }
  }
 })
 m.colorSpace=T.NoColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping
 texturas.set(tipo,m);return m
}
export function tecido(c,rx=3,ry=2,tipo='lona',rug=.79){
 const bumpMap=trama(tipo).clone();bumpMap.repeat.set(rx,ry);bumpMap.needsUpdate=true
 return mat(c,rug,.005,{bumpMap,bumpScale:.016,side:T.DoubleSide})
}
export function anel(g,m,x,y,z,r,t=.03,ry=1,rz=1){
 const a=mesh(g,new T.TorusGeometry(r,t,12,72),m,x,y,z)
 a.scale.set(ry,rz,1);return a
}
export function fundo(s,body){
 const a=screen(s,body,-10)
 s.children.at(-1).position.z=-62
 return a
}
export const sola=(g,m,x,y,z,r,h,top=r)=>{
 const b=cyl(g,m,r,h,x,y,z,top,72);b.rotation.x=PI/2
 return b
}
export function pingos(g,cor,r=1.2){
 // Halo em espaço de objeto, aditivo e sem escrita de profundidade.
 const tex=tela(96,96,c=>{
  let a=c.createRadialGradient(48,48,1,48,48,48)
  for(const [x,alpha] of [[0,1],[.15,.72],[.42,.21],[1,0]])a.addColorStop(x,'rgba(255,255,255,'+alpha+')')
  c.fillStyle=a;c.fillRect(0,0,96,96)
 })
 const a=new T.Sprite(new T.SpriteMaterial({map:tex,color:cor,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 g.add(a);a.scale.set(r,r,1)
 return a
}
export function lathe(g,m,perfil,x=0,y=0,z=0,n=72){
 return mesh(g,new T.LatheGeometry(perfil.map(([r,y])=>new T.Vector2(r,y)),n),m,x,y,z)
}
export const perfil=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
