import {T,PI,sin,cos,exp,sqrt,cl,abs,max,min,V,E,mix,rb,rod,group,grid,tube,cyl,mat,basic,mesh,ball,motes,back,random} from './kit.js'
import {at} from './falas.js'

export const tau=PI*2,passo=(t,i,a=0,b=.7)=>E(t,at[i]+a,at[i]+b)
export function pintar(w,h,fn){
 let a=document.createElement('canvas');a.width=w;a.height=h;const c=a.getContext('2d')
 fn(c,w,h);let tx=new T.CanvasTexture(a);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=4;return tx
}
const r=random(17436)
export function ruido(n,ax=1,ay=1){
 const valores=Float32Array.from({length:n*n},()=>r()-.5),idx=(i,j)=>valores[(i%n)+(j%n)*n]
 return(x,y)=>{
  x*=n*ax;y*=n*ay;let ix=Math.floor(x),iy=Math.floor(y);x-=ix;y-=iy
  let fx=x*x*(3-2*x),fy=y*y*(3-2*y)
  return mix(mix(idx(ix,iy),idx(ix+1,iy),fx),mix(idx(ix,iy+1),idx(ix+1,iy+1),fx),fy)
 }
}
const tejido=new Map()
function pano(tipo){
 if(tejido.has(tipo))return tejido.get(tipo)
 const tap=pintar(512,512,(c,w,h)=>{
  const g=c.createImageData(w,h),p=g.data,n1=ruido(8),n2=ruido(20),n3=ruido(39),n4=ruido(122)
  for(let i=0;i<w*h;i++){
   const x=(i%w)/w,y=Math.floor(i/w)/h
   const a=n1(x,y),b=n2(x,y),d=n3(x,y),e=n4(x,y),f=r()-.5
   let k=218+35*a+33*b+29*d+29*e+22*f
   if(tipo==='linho')k=202+22*sin(x*116*tau)+21*sin(y*112*tau)+15*sin(58*x*tau+56*y*tau)+26*a+15*e+26*f
   if(tipo==='madeira')k=214+29*a+16*n2(2*x,y)+16*b+13*d+14*e+15*f+14*sin((34*x+.65*a+1.65*n2(x,y)*.43)*tau)
   if(tipo==='carne')k=213+51*a+37*b+23*d+20*e+21*f-21*exp(-330*(a+.31*b+.09*d)**2)
   if(tipo==='grano')k=215+81*e+45*f+17*d+19*b
   p[4*i]=k;p[4*i+1]=tipo==='carne'?k*(.95+.17*a):k;p[4*i+2]=k;p[4*i+3]=255
  }
  c.putImageData(g,0,0)
 })
 tejido.set(tipo,tap);return tap
}
export function tex(cor,tipo='carne',rug=.49,esc=.025,x=1,y=1){
 const m=pano(tipo).clone();m.repeat.set(x,y);m.needsUpdate=true
 return mat(cor,rug,.018,{map:m,bumpMap:m,bumpScale:esc,side:T.DoubleSide})
}
export const metal=mat(0xdde4e6,.18,.89),acero=mat(0xc5b8ac,.315,.672),bronze=mat(0xe4ac53,.27,.631)
let sala
export function reflexos(s,intensidade=.59){
 if(!sala){
  sala=pintar(1024,512,(c,w,h)=>{
   const gr=c.createLinearGradient(0,0,0,h)
   ;[[0,'#53606d'],[.21,'#ffe9c2'],[.48,'#645e57'],[.53,'#10283b'],[.72,'#e4f2fc'],[1,'#22303a']].forEach(([u,t])=>gr.addColorStop(u,t));c.fillStyle=gr;c.fillRect(0,0,w,h)
   for(let i=0;i<10;i++){c.fillStyle=i%2?'#0b2233':'#f8fbff';c.fillRect(i*101+24,96,i%2?34:54,i%2?274:188)}
  })
  sala.mapping=T.EquirectangularReflectionMapping
 }
 s.environment=sala;s.environmentIntensity=intensidade
}
export function aro(g,m,x,y,z,raio,gross=.015){
 const t=mesh(g,new T.TorusGeometry(raio,gross,10,72),m,x,y,z)
 t.rotation.x=PI/2;return t
}
export function torno(g,m,pts,n=64){
 return mesh(g,new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),n),m)
}
export function sombra(g,x,y,z,a,b,opacity=.42){
 let sombra=pintar(128,128,c=>{
  let u=c.createRadialGradient(64,64,6,64,64,64)
  u.addColorStop(0,'#241411');u.addColorStop(.6,'#22122a77');u.addColorStop(1,'#07091c00')
  c.fillStyle=u;c.fillRect(0,0,128,128)
 })
 const d=mesh(g,new T.PlaneGeometry(a,b),basic(0xffffff,{map:sombra,transparent:true,opacity,depthWrite:false}),x,y,z)
 d.rotation.x=-PI/2;return d
}
export function fundo(s,warm=false){
 const f=back(s,warm?0xae4562:0x198b9a,warm?0x391123:0x061933),p=motes(s,230,124,8)
 const halo=pintar(128,128,(c,w,h)=>{let u=c.createRadialGradient(64,64,0,64,64,64);u.addColorStop(0,'#fff8e0');u.addColorStop(.67,'#ffffff8f');u.addColorStop(.8,'#ffffffab');u.addColorStop(1,'#ffffff00');c.fillStyle=u;c.fillRect(0,0,128,128)})
 const cores=[0xffdad5,0x96e5da,0xffffae]
 for(let i=0;i<33;i++){
  let a=new T.Sprite(new T.SpriteMaterial({color:cores[i%3],map:halo,transparent:true,opacity:.038+.051*r(),blending:T.AdditiveBlending,depthWrite:false}))
  s.add(a);a.position.set((r()-.5)*10,(r()-.5)*13,-3-r()*2);a.scale.setScalar(.17+.47*r())
 }
 return t=>{p.uniforms.t.value=f.uniforms.t.value=t}
}
