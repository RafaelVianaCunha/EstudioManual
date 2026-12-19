import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
export const bone=mat(0xfff4d9,.47),ink=mat(0x12243b),mint=mat(0x0ebaac,.31),salmon=mat(0xfe493c),skin=mat(0xe79261,.68,0,{side:T.DoubleSide}),amber=mat(0xffae12,.3,.14),sky=mat(0x25c2f0,.18,.15,{emissive:0x005588}),ruby=mat(0xed2331,.23,.19),coal=mat(0x34455f,.25,.32)
export const ring=(p,m,x,y,z,r,d)=>mesh(p,new T.TorusGeometry(r,d,12,68),m,x,y,z)
export function halo(p,r,col='#ffcf30'){
 let img=document.createElement('canvas');img.width=img.height=128
 const c=img.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fff7b7');g.addColorStop(.27,col+'da');g.addColorStop(.53,col+'68');g.addColorStop(1,col+'00')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 let map=new T.CanvasTexture(img);map.colorSpace=T.SRGBColorSpace
 let s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 s.scale.setScalar(r);p.add(s);return s
}
export function drop(p,m=sky){
 let d=group(p),prof=[[0,-.96],[.4,-.84],[.68,-.52],[.7,-.19],[.585,.149],[.286,.612],[.091,1.024],[0,1.365]]
 let curve=new T.SplineCurve(prof.map(v=>new T.Vector2(...v)))
 mesh(d,new T.LatheGeometry(curve.getPoints(35),40),m)
 ball(d,basic(0xc5fdff),-.371,.075,.462,.076,.202,.035).rotation.z=-.416
 ball(d,basic(0xdbffff),-.481,-.214,.512,.05)
 return d
}
export function label(p,w,h,x,y,z,bg,fg,font='Avenir Next'){
 let can=document.createElement('canvas');can.width=768;can.height=Math.round(768*h/w)
 let ctx=can.getContext('2d'),map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 let obj=mesh(p,new T.PlaneGeometry(w,h),basic(0xffffff,{map,transparent:true}),x,y,z)
 let prev=''
 function write(txt){
  if(prev===txt)return
  prev=txt
  ctx.clearRect(0,0,can.width,can.height)
  ctx.fillStyle=bg;ctx.fillRect(0,0,can.width,can.height)
  ctx.fillStyle=fg;ctx.font='900 '+can.height*.91+'px "'+font+'", sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(txt,can.width*.5,can.height*.56,can.width*.956)
  map.needsUpdate=true
 }
 return {obj,write}
}
export function molecule(p){
 const root=group(p)
 const gold=mat(0xffb413,.22,.32,{emissive:0x994000,emissiveIntensity:.74})
 const center=ball(root,gold,0,0,0,.423)
 const shine=halo(root,1.98)
 const sides=[-1,1].map(k=>{
  const atom=ball(root,ruby,k*.86,0,0,.394)
  let rods=[-1,1].map(y=>cyl(root,bone,.047,1,0,0,0))
  return {k,atom,rods}
 })
 function pose(t,bind=1){
  shine.material.opacity=.83+.17*sin(8*t)
  for(let {k,atom,rods} of sides){
   let v=E(bind,k<0?0:.21,k<0?.69:1)
   atom.position.set(k*(.889+3.31*(1-v)),k*1.422*(1-v),.28*cos(t*6)*(1-v))
   for(let i=0;i<2;i++){
    let y=i===0?-.085:.085
    let q=rods[i];q.visible=v>.65
    rod(q,V(0,y,0),atom.position.clone().add(V(0,y,0)).multiplyScalar(E(v,.65,1)))
   }
  }
 }
 return {root,center,shine,pose}
}
export function lungs(p){
 const lung=group(p),bronch=mat(0xf4c79c,.53),lungMat=mat(0xff7067,.53,0,{side:T.DoubleSide}),deep=mat(0xaf3444,.63)
 const sides=[]
 cyl(lung,bronch,.156,1.13,0,1.333,.13)
 for(let i=0;i<10;i++)ring(lung,bone,0,.84+i*.108,.13,.156,.016).rotation.x=PI/2
 for(let k of [-1,1]){
  let l=group(lung)
  sides.push(l)
  const line=[[.52,1.437,0,0],[.64,1.32,.283,.308],[.739,.98,.462,.516],[.814,.43,.608,.608],[.877,-.12,.712,.674],[k<0?.89:1.013,-.69,k<0?.783:.625,.665],[k<0?.912:1.05,-1.25,k<0?.797:.652,.601],[1.06,-1.51,.61,.43],[1.41,-1.682,0,0]]
  const profile=new T.CatmullRomCurve3(line.map(([x,y,r])=>V(x,y,r)))
  const zval=new T.CatmullRomCurve3(line.map(([x,y,r,d])=>V(d,y,0)))
  function pt(u,v,off=0){
   let q=profile.getPoint(u),a=v*2*PI
   return [k*(q.x+q.z*sin(a)),q.y-.14*sin(a)*E(u,.48,.87),cos(a)*zval.getPoint(u).x+off]
  }
  grid(l,lungMat,60,58,pt)
  for(let j of (k<0?[.41,.63]:[.59])){
   tube(l,deep,Array.from({length:42},(_,i)=>{let f=i/41;return pt(j+(f-.5)*(j>.5?-.213:.017),-.253+.53*f,.006)}),.015,43)
  }
  tube(l,bronch,[[0,.841,.13],[.029*k,.67,.15],[.37*k,.406,.42],[.654*k,.121,.659]],.128)
  for(let j=0;j<5;j++){
   let a=(j-2)*.69
   let end=[k*(.696+.464*cos(a)),.107+.825*sin(a),.637-.121*abs(a)]
   let mid=[k*(.614+.274*cos(a)),.113+.377*sin(a),.696-.048*abs(a)]
   tube(l,bronch,[[.527*k,.242,.593],mid,end],.055)
   tube(l,bronch,[mid,[(mid[0]+end[0])/2+.071*k,mid[1]+.133,.663], [end[0]-.128*k,end[1]+.159,end[2]]],.024,14)
  }
 }
 function pose(t){
  let breath=(1+sin(2.39*t))*.5
  for(let l of sides)l.scale.set(.949+.063*breath,.926+.078*breath,.913+.142*breath)
 }
 return {lung,pose}
}
