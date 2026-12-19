// Curvas e materiais reutilizáveis das maquetes, dimensionados em unidades da cena.
import {T,PI,V,cos,sin,abs,min,max,exp,mix,cl,E,random,mesh,mat,basic,grid} from './kit.js'
const ta=PI*2
export function interpolar(points,u){
 const t=cl(u)*(points.length-1),i=min(points.length-2,Math.floor(t)),f=t-i
 return points[i].map((x,j)=>{
  const y=points[i+1][j],p=(y-points[max(i-1,0)][j])*.5,q=(points[min(i+2,points.length-1)][j]-x)*.5
  return x+f*(p+f*(3*(y-x)-2*p-q+f*(2*(x-y)+p+q)))
 })
}
export function polir(geo,nu,nv,fechar){
 geo.computeVertexNormals()
 const n=geo.attributes.normal,p=geo.attributes.position
 function une(indices){
  let a=V()
  for(let j of indices)a.x+=n.getX(j),a.y+=n.getY(j),a.z+=n.getZ(j)
  a.normalize();for(let j of indices)n.setXYZ(j,a.x,a.y,a.z)
 }
 if(fechar)for(let i=0;i<=nu;i++)une([i*(nv+1),i*(nv+1)+nv])
 n.needsUpdate=true;p.needsUpdate=true
}
export function textura(w,h,paint,rep=[1,1],color=true){
 const can=document.createElement('canvas');can.width=w;can.height=h
 paint(can.getContext('2d'),w,h)
 const a=new T.CanvasTexture(can)
 if(color)a.colorSpace=T.SRGBColorSpace
 a.anisotropy=6;a.wrapS=a.wrapT=T.RepeatWrapping;a.repeat.set(...rep);return a
}
export function lathe(g,m,profile,{nu=84,nv=72,edit=null,tint=null}={}){
 profile=profile.map(([y,w,d,x=0,z=0])=>[y,w,d,x,z]);const color=[]
 const a=grid(g,m,nu,nv,(u,v)=>{
  let [y,w,d,x=0,z=0]=interpolar(profile,u),q=ta*v
  let b=[x+max(.0001,w)*sin(q),y,z+max(.0001,d)*cos(q)]
  if(edit)b=edit(...b,u,v,q)
  if(tint)color.push(...tint(...b,u,v,q).toArray())
  return b
 })
 if(tint){m.vertexColors=true;a.geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))}
 // A orientação é v ao redor, u de baixo para cima. Normais exteriores unidas na costura.
 if(profile[0][0]<profile.at(-1)[0]){
   const ix=a.geometry.index.array
   for(let i=0;i<ix.length;i+=3){let h=ix[i];ix[i]=ix[i+1];ix[i+1]=h}
 }
 polir(a.geometry,nu,nv,true);return a
}
// Seções orgânicas ao longo de uma curva (largura variável em cada controle).
export function contorno(g,m,pts,r=1,ns=27,nv=12,aspect=1){
 const a=grid(g,m,ns,nv,()=>[0,0,0]),geo=a.geometry,attr=geo.attributes.position
 a.userData.atualizar=function(inPts){
  let n=V(),bi=V(),t=V(),p=V(),prev=V()
  const row=Array.from({length:ns+1},(_,i)=>interpolar(inPts,i/ns))
  for(let i=0;i<=ns;i++){
   const c=row[i];p.set(...c.slice(0,3))
   // Paralelismo mantido mesmo quando a curva passa pela vertical.
   const x=row[max(0,i-1)],y=row[min(ns,i+1)]
   t.set(y[0]-x[0],y[1]-x[1],y[2]-x[2]).normalize()
   if(!i){
    if(abs(t.z)<.92)n.set(0,0,1);else n.set(0,1,0)
   }
   bi.crossVectors(t,n).normalize();n.crossVectors(bi,t).normalize()
   for(let j=0;j<=nv;j++){
    const theta=ta*j/nv,d=max(.00004,r*(c[3]??1)),w=d*cos(theta)*aspect,h=d*sin(theta)
    attr.setXYZ(i*(nv+1)+j,p.x+w*n.x+h*bi.x,p.y+w*n.y+h*bi.y,p.z+w*n.z+h*bi.z)
   }
  }
  polir(geo,ns,nv,true);geo.computeBoundingSphere()
 }
 const ix=geo.index.array
 for(let i=0;i<ix.length;i+=3){let h=ix[i];ix[i]=ix[i+1];ix[i+1]=h}
 a.userData.atualizar(pts)
 return a
}
const mats=new Map()
export function pano(c,rep=[3,5],pitch=.00093){
 const key=rep.join('_')
 if(!mats.has(key)){
 const bump=textura(256,256,(ctx,w,h)=>{
  let r=random(722),im=ctx.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=(y*w+x)*4,rot=PI/4
   const u=127+32*sin(x*rot+.68*cos(y*.79))+38*cos(y*rot+.64*sin(x*.79))+34*sin((x+y)*.3927)+32*(r()-.5)
   im.data[k]=im.data[k+1]=im.data[k+2]=u;im.data[k+3]=255
  }
  ctx.putImageData(im,0,0)
 },rep,false)
 mats.set(key,bump)
 }
 const a=mat(c,.786,.005,{bumpMap:mats.get(key),bumpScale:pitch})
 return a
}
export function terracota(c,rough=.547,v=.00145){
 if(!mats.has('poros'))mats.set('poros',textura(256,256,(ctx,w,h)=>{
  let r=random(820),im=ctx.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=(y*w+x)*4,q=110+33*r()+18*sin(x*.262)*cos(y*.39)+10*cos((x+y)*.123)
   im.data[k]=im.data[k+1]=im.data[k+2]=q;im.data[k+3]=255
  }
  ctx.putImageData(im,0,0)
 },[2,2],false))
 const a=mat(c,rough,.003,{bumpMap:mats.get('poros'),bumpScale:v});return a
}
export function sombra(g,x,y,z,w,d,alpha=.3,hue=0x4e2123){
 if(!mats.has('sombra'))mats.set('sombra',textura(128,128,(c,w,h)=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#ffffffff');grad.addColorStop(.4,'#ffffffab');grad.addColorStop(.83,'#ffffff16');grad.addColorStop(1,'#ffffff00')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
 },[1,1],false))
 const m=basic(hue,{map:mats.get('sombra'),transparent:true,depthWrite:false,opacity:alpha})
 let o=mesh(g,new T.PlaneGeometry(2*w,2*d),m,x,y,z);o.rotation.x=-PI/2;o.renderOrder=-.22;return o
}
export function costura(g,m,path,r=.006,n=18){
 const c=new T.CatmullRomCurve3(path.map(v=>V(...v)))
 for(let j=0;j<n;j++){
  const p=c.getPointAt((j+.32)/n),dir=c.getTangentAt((j+.32)/n),d=c.getLength()/n*.322
  const a=mesh(g,new T.CylinderGeometry(r,r,d*2,7),m,p.x,p.y,p.z)
  a.quaternion.setFromUnitVectors(V(0,1,0),dir)
 }
}
