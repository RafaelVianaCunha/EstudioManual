import {T,PI,sin,cos,V,box,ball,gem,ring,paint,group,mesh,cyl,rod,stick,pipe,milk,lemon,coral,mix,pop,clamp,ease} from './common.js'

// Dois cortes de contrafilé. Volume, capa, miolo e veios separados.
export function steak(p){
 const g=group(p)
 const pts=[[-1.02,.11],[-.81,.60],[-.37,.77],[.05,.67],[.45,.54],[.86,.50],[1.02,.22],[.84,-.23],[.45,-.47],[-.12,-.66],[-.62,-.63],[-.94,-.34]]
 const outline=new T.CatmullRomCurve3(pts.map(([x,y])=>V(x,y,0)),true)
 const shape=new T.Shape(outline.getPoints(48).map(v=>new T.Vector2(v.x,v.y)))
 function slab(k,z,d,b,sz){
   let m=mesh(g,paint(k,{roughness:.51}),new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:30}),0,0,z)
   m.scale.set(sz,sz,1)
 }
 slab(0xb82d34,-.198,.317,.065,1)
 slab(0xffd2a3,.105,.052,.063,1.004)
 slab(0xf44845,.182,.042,.037,.918)
 const fat=0xffb28d
 for(let [r,coords] of [[.034,[[-.47,.59],[-.245,.38],[-.20,.09],[-.078,-.156],[.265,-.26],[.42,-.375]]],[.021,[[-.23,.275],[-.416,.186],[-.524,.033]]],[.023,[[-.135,-.064],[.214,.12],[.496,.098],[.685,.251]]],[.017,[[.028,.006],[.139,.256],[.074,.434]]],[.016,[[-.65,-.387],[-.48,-.215],[-.19,-.224]]]]){
  pipe(g,fat,coords.map(([x,y])=>[x,y,.257]),r)
 }
 ball(g,0xffd5a1,-.237,.275,.256,.087,.048,.033).rotation.z=-.8
 for(let [x,y,a] of [[-.61,.29,.4],[-.703,.137,.71],[.547,-.103,.55],[.35,.282,.37],[-.363,-.399,.31]])ball(g,0xdc3534,x,y,.258,.111,.026,.013).rotation.z=a
 return g
}

// Superfícies de corte entre pequena e grande curvaturas.
// Cada seção transversal inclui a parede em camadas e as pregas da mucosa.
function grid(parent,rows,cols,mat){
 const geo=new T.BufferGeometry(),idx=[]
 let pos=new T.BufferAttribute(new Float32Array((rows+1)*(cols+1)*3),3)
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  let a=y*(cols+1)+x,b=a+cols+1
  idx.push(a,b,a+1,b,b+1,a+1)
 }
 geo.setIndex(idx);geo.setAttribute('position',pos)
 const m=mesh(parent,mat,geo)
 m.frustumCulled=false
 return {m,pos,done(){pos.needsUpdate=true;geo.computeVertexNormals()}}
}
const curve=pts=>new T.CatmullRomCurve3(pts.map(([x,y])=>V(x,y,0)),false,'catmullrom',.46)
const L=curve([[-.84,3.12],[-.83,2.48],[-.736,1.77],[-.49,1.05],[-.372,.38],[-.451,-.128],[-.563,-.395],[-.733,-.559],[-.929,-.57],[-1.084,-.496],[-1.33,-.403],[-1.637,-.391],[-2.411,-.465],[-2.878,-1.261],[-2.946,-2.34]])
const R=curve([[-.21,3.12],[-.198,2.46],[.05,2.018],[.777,2.349],[1.60,2.25],[2.239,1.482],[2.38,.481],[2.137,-.762],[1.35,-1.864],[.002,-2.201],[-1.02,-1.647],[-1.604,-1.292],[-1.918,-1.233],[-2.042,-1.615],[-2.027,-2.34]])
const N=112,M=80,K=12
const rails=Array.from({length:N+1},(_,i)=>{
 const u=i/N,a=PI*(.14+.854*u)
 let width=1.855*sin(a),y=2.03*cos(a)
 if(i<6){width=.78;y+=.435*(1-i/6)}
 return {u,l:L.getPoint(u),r:R.getPoint(u),width,y}
})
const double=(color,extra={})=>paint(color,{side:T.DoubleSide,roughness:.478,...extra})
const innerPalette=[0xf99572,0xfac18e,0xf27a5d,0xe94844,0xf87b64,0xffb479,0xffc997,0xffd79d,0xffa171,0xf57852,0xdf5146,0xc03a3d,0xa02133]
function gradient(surf,c){
 const a=new T.BufferAttribute(new Float32Array(surf.pos.count*3),3)
 for(let i=0;i<a.count;i++){const color=c(i);a.setXYZ(i,color.r,color.g,color.b)}
 surf.m.geometry.setAttribute('color',a)
}
export function stomach(parent){
 const g=group(parent),back=grid(g,N,M,double(0xffffff,{vertexColors:true})),walls=[0,1].map(()=>grid(g,N,K,double(0xffffff,{vertexColors:true})))
 gradient(back,i=>{
   let x=i%(M+1)/M,y=Math.floor(i/(M+1))/N
   return new T.Color(0xab2434).lerp(new T.Color(0xff7658),.53+.34*cos(x*PI*16+.67*sin(18*y+x*16))+.09*sin(y*PI*6))
 })
 const band=innerPalette.map(c=>new T.Color(c))
 for(let v of walls)gradient(v,i=>band[i%(K+1)].clone().multiplyScalar(.95+.061*sin(.58*Math.floor(i/(K+1)))))
 const lining=walls.map(()=>grid(g,N,6,double(0x54dfc3,{roughness:.25})))
 const lip=walls.map(()=>grid(g,N,8,double(0xe93942)))
 const pool=grid(g,N,48,double(0xffad12,{transparent:true,opacity:.85,depthWrite:false,roughness:.24}))
 const levels={level:{value:0},seconds:{value:0},strength:{value:0}}
 pool.m.material=pool.m.material.clone()
 pool.m.material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,levels)
   shader.vertexShader='varying vec2 poolPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npoolPoint=position.xy;')
   shader.fragmentShader='varying vec2 poolPoint; uniform float level, seconds, strength;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float wave=level+.053*sin(2.999*poolPoint.x+4.641*seconds)+.026*sin(5.12*poolPoint.x-4.78*seconds)+strength*.092*sin(poolPoint.x*3.7+seconds*6.);
    float depth=wave-poolPoint.y;
    if (depth<0.) discard;
    diffuseColor.rgb=mix(diffuseColor.rgb, vec3(1.,.87,.24),1.-smoothstep(.018,.057,depth));
   `)
 }

 const drops=Array.from({length:12},(_,j)=>ball(g,paint(0xffbd17,{roughness:.21}),0,0,0,.1))
 const fizz=Array.from({length:39},(_,j)=>ball(g,paint(j%3?0xffe062:0xfff7bd,{roughness:.22}),0,0,0,.06))
 const bits=Array.from({length:27},(_,i)=>gem(g,paint([0xe83822,0xc44a29,0xff7447,0xffd883][i%4],{flatShading:true}),0,0,0,.16,1))
 const gate=[-1,1].map(()=>ball(g,0xf58262,0,0,0,.11,.22,.196))
 const food=steak(g)
 function update(t,feast=1,finished=false){
  let e=(a,b)=>ease(t,a,b),organ=finished?1:e(44.06,45.68),run=finished?0:e(45.14,45.68)*(1-e(50.77,51.44))
  let coat=finished?1:e(31.2,32.92),release=finished?0:e(47.88,48.29)
  const opening=release*Math.pow(.5+.5*cos((t-48.846)*6.52),1.65)
  const frame=[]
  for(let i=0;i<=N;i++){
   const {l,r,u,width,y}=rails[i]
   let ax=mix(-width,l.x,organ),ay=mix(y,l.y,organ),bx=mix(width,r.x,organ),by=mix(y,r.y,organ)
   let x=(ax+bx)*.5,h=(ay+by)*.5,dx=(bx-ax)*.5,dy=(by-ay)*.5,radius=Math.hypot(dx,dy)
   let nx=dx/radius,ny=dy/radius
   let squeeze=.281*run*Math.pow(.5+.5*cos(16*u-4.88*t),3)*ease(u,.272,.533)*(1-ease(u,.576,.743))
   let pinch=organ*.51*Math.exp(-(((u-.7857)*17)**2))*(1-.85*opening)
   radius*=1-squeeze-pinch
   let b=Math.min(1.39,radius*.83),thick=.239+organ*.052+run*.012*sin(u*107)+squeeze*.299
   frame.push({x,h,nx,ny,radius})
   for(let j=0;j<=M;j++){
    let a=j*PI/M,k=-cos(a),d=k*radius,pleat=cos(j/M*16*PI+.67*sin(18*u+j/M*16))
    let ripple=(.088+.047*sin(39*u+4*a)+.031*cos(21*u-18*a))*pleat+.041*cos(23*a+5*u)
    back.pos.setXYZ(i*(M+1)+j,x+d*nx,h+d*ny,-b*sin(a)*(1-ripple))
   }
   for(const side of [0,1]){
    let sign=side*2-1
    for(let j=0;j<=K;j++){
     let f=j/K,d=sign*(radius+(f<.846?f:.846)*thick)
     const z=j<10?.085*sin(f*3.61)+.01:j==10?-.033:j==11?-.18:-.32
     walls[side].pos.setXYZ(i*(K+1)+j,x+d*nx,h+d*ny,z)
    }
    for(let j=0;j<=8;j++){
     let f=j/8,d=sign*(radius+thick*.829)*cos(f*PI*.5)
     lip[side].pos.setXYZ(i*9+j,x+d*nx,h+d*ny,-.29-b*sin(f*PI*.5))
    }
    for(let j=0;j<=6;j++){
     let a=j*PI/6,d=sign*(radius-(.045+.012*sin(u*70))*(1-cos(a))*coat)
     lining[side].pos.setXYZ(i*7+j,x+d*nx,h+d*ny,.034+.055*sin(a))
    }
   }
  }
  for(let obj of [back,...walls,...lining,...lip])obj.done()
  for(let v of lining)v.m.visible=!!coat
  const hasJuice=!finished&&t>12.42
  pool.m.visible=hasJuice
  const flow=e(12.42,14.56),level=mix(-2.05,.057,flow)+.081*sin(5*t)-organ*.403

  // Interseca o líquido com as duas bordas reais do corte, inclusive durante a contração.
  const limits=(y)=>{
   let a=10,b=-10
   for(let side of [-1,1]){
    let x0,y0
    for(let i=0;i<=N*(1-.217*organ);i++){
     let {x,h,nx,ny,radius}=frame[i],xx=x+side*nx*radius,yy=h+side*ny*radius
     if(i&&((yy<=y&&y0>y)||(yy>=y&&y0<y))){
       let point=mix(x0,xx,(y-y0)/(yy-y0))
       a=Math.min(a,point);b=Math.max(b,point)
     }
     x0=xx;y0=yy
    }
   }
   if(b<a)return [0,0]
   return [a,b]
  }
  if(hasJuice){
   levels.level.value=level;levels.seconds.value=t;levels.strength.value=run
   for(let j=0;j<=N;j++){
    let {x,h,nx,ny,radius}=frame[j]
    for(let i=0;i<=48;i++){
      let d=radius*(2*i/48-1)
      pool.pos.setXYZ(j*49+i,x+d*nx,h+d*ny,-.037)
    }
   }
   pool.m.geometry.setDrawRange(0,6*48*Math.round(N*(1-.2143*organ)))
   pool.done()
  }
  for(let [i,p] of drops.entries()){
   let a=(t-12.38-i*.112)%1.32,d=clamp(a/1.16),side=i%2?1:-1,f=i%5/5
   p.visible=hasJuice&&t<16.5&&a>0
   let h=1.54-f*.89
   p.position.set(side*(1.87*Math.sqrt(1-(h/2.03)**2)-.037-.817*d),mix(h,level-.085,d*d),-.156)
   p.scale.set(.103,.118+d*.059,.103).multiplyScalar(sin(d*PI)**.6)
  }
  for(let [i,p] of fizz.entries()){
   let f=(i*.247+t*(.44+.077*cos(7*i)))%1,y=mix(-1.97,level,f),u=(i*.618)%1
   p.visible=hasJuice&&flow>.1&&y<level
   if(!p.visible)continue
   let [a,b]=limits(y)
   p.visible=b-a>.2&&(organ<.89||u>.38)
   p.position.set(mix(a,b,.095+.81*u),y,.042)
   p.scale.setScalar((.018+.043*sin(17*i)**2)*sin(f*PI)**.49)
  }
  let grind=e(44,46.64),into=e(47.88,50.85)
  food.visible=!finished&&feast>0&&grind<.998
  food.rotation.set(-.25+.062*sin(t*4),-.082*sin(t*3),-.22+.16*sin(t*4)+grind*2.4)
  food.position.set(.151*sin(3*t)+organ*.65,-.917+.138*sin(3*t)-.089*organ,.134)
  food.scale.setScalar(.903*feast*(1-grind))
  for(let [i,p] of bits.entries()){
   const tr=t-45,drift=tr*(1.84+i%3*.23)+i*4.71
   let x=.48+1.103*cos(drift)*(.74+.24*sin(81*i)),y=-1.008+.429*sin(drift)+.099*sin(t*6+i)
   let flight=i<15?(t-48.29-.962*Math.floor(i/5)-(i%5)*.039)/1.027:-1
   let z=.056+.11*cos(i*4)
   if(flight>=0){
    let j=clamp(flight),f=ease(j,0,.45),w=ease(j,.438,.817)
    x=mix(mix(x,-1.625,f),-2.482,w);y=mix(y,-.838,f)-1.43*ease(j,.646,1)+.07*sin(i*4)
    z=.122
   }
   p.position.set(x,y,z)
   p.scale.setScalar((.095+.129*(.51+.49*sin(i*21)))*(1-.422*grind)*ease(t,44.15+i*.035,45.93+i*.021)*(1-ease(flight,.92,1)))
   p.rotation.set(i+tr,1.775*tr,i*11+tr*4)
   p.visible=hasJuice&&t>44&&flight<1
  }
  for(let i=0;i<2;i++){
   const v=gate[i],q=frame[88],d=(i?1:-1)*q.radius
   v.position.set(q.x+d*q.nx,q.h+d*q.ny,.089)
   v.scale.set(.201,.14,.115).multiplyScalar(pop((t-47.64)/.49))
   v.visible=t>47.64&&!finished
  }
 }
 return {g,update,food}
}
