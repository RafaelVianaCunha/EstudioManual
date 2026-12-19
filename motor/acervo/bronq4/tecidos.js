// Materiais biológicos em escala macro. UV contínuas, micro-relevo e arborização capilar.
import {T,V,PI,sin,cos,exp,sqrt,min,max,abs,mix,E,cl,random,mat,basic,mesh,group,grid,back} from './kit.js'
import {textura,interpolar,contorno,polir} from './oficina.js'
export {interpolar,contorno,polir}
export const volta=2*PI
export const curva=pts=>new T.CatmullRomCurve3(pts.map(a=>V(...a)))
export const cor=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),cl(f))
export const ambiente=s=>back(s,0x3493a4,0x112440)
export function malha(g,m,n,h,fn,fecha=false){
 const colors=[]
 const a=grid(g,m,n,h,(u,v)=>{
   const [x,y,z,c]=fn(u,v)
   if(c)colors.push(c.r,c.g,c.b)
   return [x,y,z]
 })
 if(colors.length){
   a.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   m.vertexColors=true
 }
 if(fecha)polir(a.geometry,n,h,true)
 return a
}
const mapas=new Map()
function rede(ctx,w,h,seed,densidade=1){
 const rand=random(seed)
 ctx.lineCap='round';ctx.lineJoin='round'
 function ramo(x,y,ang,compr,gross,n,escuro){
   const x1=x+compr*cos(ang),y1=y+compr*sin(ang)
   const a=ang+(rand()-.5)*1.25,l=ang+(rand()-.5)*1.17
   ctx.beginPath()
   ctx.moveTo(x,y)
   ctx.bezierCurveTo(x+.42*compr*cos(a),y+.42*compr*sin(a),x1-.29*compr*cos(l),y1-.29*compr*sin(l),x1,y1)
   ctx.strokeStyle=escuro?'#702553':'#bc2140'
   ctx.globalAlpha=.036+.038*n;ctx.lineWidth=gross*3.5;ctx.stroke()
   ctx.globalAlpha=.125+.080*n;ctx.lineWidth=gross;ctx.stroke()
   if(n===0)return
   ramo(x1,y1,ang+(rand()-.5)*.95,compr*(.68+.20*rand()),gross*.778,n-1,escuro)
   ramo(x1,y1,ang+(rand()>.5?1:-1)*(.43+.83*rand()),compr*(.45+.25*rand()),gross*.614,n-1,escuro)
 }
 for(let i=0;i<44*densidade;i++){
   ramo(w*rand(),h*rand(),volta*rand(),32+rand()*86,1+rand()*1.62,4,i%4===1)
 }
 ctx.globalAlpha=1
}
export function texturaViva(tipo='vascular'){
 if(mapas.has(tipo))return mapas.get(tipo)
 const relevo=tipo==='relevo',alveolo=tipo==='acinos',musculo=tipo==='fibra'
 const size=relevo?384:896
 const mapa=textura(size,size,(ctx,w,h)=>{
   const rand=random(4381),im=ctx.createImageData(w,h)
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const k=(w*j+i)*4
     const x=volta*i/w,y=volta*j/h
     const b=sin(3*x+2*sin(y*3))+cos(8*y+4*sin(x*6))+sin(9*x+cos(7*y))*cos(16*y+cos(x))
       +.54*sin(28*x+5*cos(y*9))*cos(14*y+sin(x*12))
     const n=(rand()-.5)*14
     const q=musculo?7*sin(y*102+3*sin(x+2*cos(y)))+6*cos(y*76+3*sin(2*x)+2*cos(y*36)):0
     const v=relevo?130+3*n+7*b+8*sin(x*39+3*sin(y*12))*cos(y*36+4*cos(x*8)):240+7.5*b+n+q
     im.data[k]=v+(relevo?0:5);im.data[k+1]=v;im.data[k+2]=v;im.data[k+3]=255
   }
   ctx.putImageData(im,0,0)
   if(alveolo){
     // Lóbulos secundários de tamanhos variados sob a pleura.
     const seeds=[],cols=29
     for(let j=-1;j<=cols+1;j++)for(let i=-1;i<=cols+1;i++){
       const r=w/cols
       seeds.push([(i+rand()*.7)*r,(j+rand()*.7)*r,r])
     }
     ctx.lineWidth=1.5
     for(let [x,y,r] of seeds){
       ctx.beginPath()
       for(let k=0;k<=6;k++){
         const a=k*PI/3,s=r*(.5+.17*rand())
         ctx.lineTo(x+s*cos(a),y+s*sin(a))
       }
       ctx.closePath();ctx.fillStyle=rand()>.5?'#be356b16':'#ffede036'
       ctx.fill();ctx.strokeStyle='#8b163226';ctx.stroke()
     }
   }
   if(!relevo&&!musculo)rede(ctx,w,h,564,alveolo?1.34:1)
 },[1,1],!relevo)
 mapas.set(tipo,mapa)
 return mapa
}
export function vivo(c,rough=.39,esc=1,tipo='vascular',bum=.0012){
 const map=texturaViva(tipo).clone(),bumpMap=texturaViva('relevo').clone()
 const [a,b]=Array.isArray(esc)?esc:[esc,esc]
 map.repeat.set(a,b);bumpMap.repeat.set(a*1.75,b*1.75)
 return mat(c,rough,.005,{side:T.DoubleSide,map,bumpMap,bumpScale:bum})
}
export function corte(g,m,points,z,prof=.42,r=.054){
 // Tecido seccionado em planos escalonados com bordas chanfradas.
 const a=new T.Shape()
 a.moveTo(...points[0])
 for(let p of points.slice(1)){
   if(p.length===6)a.bezierCurveTo(...p)
   else if(p.length===4)a.quadraticCurveTo(...p)
   else a.lineTo(...p)
 }
 a.closePath()
 const geo=new T.ExtrudeGeometry(a,{depth:prof,bevelSegments:5,steps:1,curveSegments:24,bevelSize:r,bevelThickness:r})
 const uv=geo.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*.29,uv.getY(j)*.29)
 return mesh(g,geo,m,0,0,z-prof-r)
}
export function vaso(g,m,pts,r=.014,n=24){
 return contorno(g,m,pts.map((p,i)=>[...p.slice(0,3),p[3]??mix(1,.08,i/(pts.length-1))]),r,n,7,.64)
}
export function fluxo(g,path,quant,fim=.98){
 const col=basic(0x69f6ff,{transparent:true,opacity:.84,depthWrite:false}),halo=basic(0x3bdfff,{transparent:true,opacity:.16,depthWrite:false,blending:T.AdditiveBlending})
 const list=[]
 for(let i=0;i<quant;i++){
   const a=group(g),s=new T.Shape()
   s.moveTo(0,-.136);s.quadraticCurveTo(.02,-.087,.071,-.01)
   s.lineTo(.027,-.022);s.quadraticCurveTo(.023,.107,0,.202)
   s.quadraticCurveTo(-.023,.107,-.027,-.022);s.lineTo(-.071,-.01)
   s.quadraticCurveTo(-.02,-.087,0,-.136)
   const b=mesh(a,new T.ExtrudeGeometry(s,{depth:.008,bevelThickness:.004,bevelSize:.004,bevelSegments:2}),col)
   mesh(a,b.geometry,halo,0,0,-.005).scale.set(1.8,1.15,1)
   list.push(a)
 }
 return (tempo,amt,esc=1)=>{
   col.opacity=amt*.88;halo.opacity=.19*amt
   list.forEach((o,i)=>{
     const q=((tempo+i/list.length)%1+1)%1
     o.visible=amt>.006&&q<fim
     if(!o.visible)return
     const tangent=path.getTangentAt(q)
     o.position.copy(path.getPointAt(q))
     o.rotation.z=Math.atan2(tangent.x,-tangent.y)
     o.scale.setScalar(esc*(.76+.24*sin(PI*q))*E(q,0,.047)*(1-E(q,fim-.13,fim)))
   })
 }
}
export function seta(ctx,x,y,a,k=1,cor='#ffd535'){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k);ctx.beginPath()
 for(const [i,j] of [[0,0],[-61,-43],[-55,-15],[-130,-15],[-130,15],[-55,15],[-61,43]])ctx.lineTo(i,j)
 ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=9;ctx.strokeStyle='#31162a';ctx.stroke();ctx.fillStyle=cor;ctx.fill();ctx.restore()
}
