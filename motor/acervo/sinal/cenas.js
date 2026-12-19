import {T,PI,sin,cos,exp,sqrt,cl,abs,max,min,V,E,mix,rb,rod,group,grid,tube,cyl,mat,basic,mesh,ball,motes,back,random} from './kit.js'
import {at} from './falas.js'
const tau=2*PI,gold=mat(0xffbc11,.35,.12),glow=basic(0xfff396)
function fundo(s,warm=false){
 const f=back(s,warm?0xb26382:0x1ca6b3,warm?0x441647:0x082346),p=motes(s,200,124,8)
 return t=>{p.uniforms.t.value=f.uniforms.t.value=t}
}
function tag(ctx,x,y,str,col='#ffeaa6',w=102,h=100){
 ctx.save();ctx.translate(x,y);ctx.fillStyle=col;ctx.strokeStyle='#17162b';ctx.lineWidth=10
 ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,h/2);ctx.fill();ctx.stroke()
 ctx.fillStyle='#17162b';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='900 '+h*.66+'px "Avenir Next", sans-serif'; ctx.fillText(str,0,h*.064,w*.89);ctx.restore()
}
function pulso(ctx,x,y,t,cor='#ffdd50',r=80){
 const u=ctx.createRadialGradient(x,y,0,x,y,r);u.addColorStop(0,'#fff9be');u.addColorStop(.19,cor);u.addColorStop(1,cor+'00')
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=u;ctx.fillRect(x-r,y-r,r*2,r*2)
 ctx.strokeStyle=cor;ctx.globalAlpha=1-t;ctx.lineWidth=8;ctx.beginPath();ctx.arc(x,y,r*(.21+.73*t),0,tau);ctx.stroke();ctx.restore()
}
// Dois hemisférios com giros e sulcos simplificados e cerebelo estriado
function cerebro(root){
 const m=group(root)
 const bits=mat(0xce6765,.51,.01),p=mat(0xffb290,.67,.01)
 tube(m,p,[[.14,-.97,-.05],[.14,-.73,-.01],[.065,-.54,0],[0,.03,0]],.148)
 ball(m,p,.052,-.522,0,.233,.2,.31)
 const f=mat(0xff887c,.54,.004,{vertexColors:true,side:T.DoubleSide})
 for(const side of [-1,1]){
  for(let i=0;i<10;i++)ball(m,bits,.546-.012*i,-.369-.04*i,side*.228,.53-.012*(i-4)**2,.052,.35-.009*(i-4)**2)
  const colors=[]
  let a=grid(m,f,196,102,(u,v)=>{
   const b=u*tau,l=PI*(v-.5)
   let x=cos(b)*cos(l),y=sin(l),z=sin(b)*cos(l)
   const lobe=x*.59+.47*y
   const q=sin(10*x+2.7*sin(4*y+3*z)+1.1*cos(7*z)+.77*sin(5*z-9*y))+.42*sin(y*9+z*10+.1)
   const h=sin(9*y+2*sin(x*6-z*6)+1.4*sin(5*z-3*y))+.38*cos(x*6+z*4)
   let sulcus=exp(-15*q*q)+.79*exp(-13*h*h)*(.5+.5*cos(6*z+8*y))+.96*exp(-350*(y-.26*x+.125+.1*cos(x*5))**2)*cl(6*(x+.62))
   const r=1-.072*sulcus+.016*sin(8*x+7*y+11*z)
   let c=1-.53*cl(sulcus);colors.push(c,c,c)
   return [x*r*1.137,y*r*.82+.162+.019*cos(3*x)-.105*x*x+.095*x,side*(.405+.40*z*r)]
  })
  a.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 }
 return m
}
// Tubo de raio variável, do esôfago ao intestino
function estomago(root){
 const m=group(root), base=mat(0xf76854,.47,.02,{side:T.DoubleSide}),edge=mat(0xe9544c,.55,0)
 const inner=[[ -.135,1.22],[-.135,.83],[-.151,.561],[-.157,.246],[-.138,-.002],[-.196,-.197],[-.355,-.248],[-.5,-.216],[-.739,-.27],[-.943,-.528],[-.983,-.967]]
 const outer=[[.135,1.22],[.135,.873],[.247,.708],[.598,.781],[.896,.537],[.97,.134],[.815,-.438],[.514,-.752],[.063,-.883],[-.239,-.759],[-.477,-.561],[-.621,-.555],[-.687,-.722],[-.663,-.971]]
 const L=new T.CatmullRomCurve3(inner.map(v=>V(...v)),false,'catmullrom',.36)
 const R=new T.CatmullRomCurve3(outer.map(v=>V(...v)),false,'catmullrom',.36)
 function ring(u){
   const k=u*10, i=Math.min(Math.floor(k),9),times=[0,1,2.8,4.23,5.2,6.4,8,10,11,12,13]
   const left=L.getPoint(u),right=R.getPoint(mix(times[i],times[i+1],k-i)/13)
   return [left,right]
 }
 function surf(u,v){
  let [a,b]=ring(u),r=a.distanceTo(b)*.5,theta=v*tau,t=.5+.5*cos(theta)
  return [mix(a.x,b.x,t),mix(a.y,b.y,t),sin(theta)*r*.88]
 }
 grid(m,base,180,68,surf)
 for(let u of [0,.7,1]){
  let [a,b]=ring(u),x=(a.x+b.x)*.5,y=(a.y+b.y)*.5,r=a.distanceTo(b)*.5
  let hoop=mesh(m,new T.TorusGeometry(r,.024,9,48),mat(0xff916a),x,y,0)
  hoop.quaternion.setFromUnitVectors(V(0,0,1),V(a.y-b.y,b.x-a.x,0).normalize())
  if (u!==.7) ball(m,mat(0x9a273c),x,y,0,r,.021,r*.872)
 }
 for(let i=0;i<4;i++){
  let pts=Array.from({length:13},(_,j)=>surf(.355+j*.022,.095+i*.014+.023*sin(j*.27+i)))
  tube(m,edge,pts,.011)
 }
 return m
}
function duo(s){
 const animate=fundo(s),a=estomago(s),b=cerebro(s),pulses=[]
 const path=[V(-1.32,-.07,.776),V(-.52,-.15,.782),V(-.04,.24,.799),V(.615,-.054,.92),V(1.45,.039,.952)]
 let bezier=new T.CatmullRomCurve3(path)
 const wire=tube(s,basic(0xffca2e,{transparent:true,opacity:.6}),path.map(v=>v.toArray()),.016,80,8)
 for(let j=0;j<2;j++)pulses.push(ball(s,j?basic(0x8bffeb):glow,0,0,0,.066))
 return (t,shot)=>{
  animate(t)
  const outro=t>=at[7]-.1, age=outro?t-at[7]:t
  const show=outro?1:E(t,3.36,3.95)
  const k=E(t,1.95,2.31)-E(t,2.71,2.98),q=E(t,2.71,2.98)-E(t,3.46,3.78)
  shot(.032*sin(t),.105,5.85+.162*cos(age*1.57),V(.005,-.166,0))
  a.rotation.set(.065,.258*cos(t*1.74),-.116+.062*sin(t*2))
  a.position.set(-1.437,.106+.067*cos(t*2),0);a.scale.setScalar(1+.132*k+.023*sin(t*6))
  b.rotation.set(.32,-.22+.31*sin(1.73*t),.079*cos(2*t))
  b.position.set(1.354,.176+.072*sin(t*2.36),0);b.scale.setScalar(.971+.149*q+.027*cos(3*t))
  wire.visible=show>.1
  pulses.forEach((p,j)=>{let u=(t*.67+j*.414)%1;p.position.copy(bezier.getPoint(j?1-u:u));p.scale.setScalar(.071*show)})
  return {titulo:outro?'ESTUDO CLÍNICO':show?'UMA CONVERSA':'QUEM AVISA?',pintar:ctx=>{
   if(!outro){
    tag(ctx,262,1198,show?'✓':'A',show?'#77f6db':k?'#ffbf20':'#fff6dd')
    tag(ctx,779,1198,show?'✓':'B',show?'#77f6db':q?'#ffbf20':'#fff6dd')
   }else tag(ctx,516,1218,'EM PESQUISA','#ffcd47',470,88)
  }}
 }
}
function caneta(s){
 const a=group(s),blue=mat(0x158f9e),cream=mat(0xeee9dd,.317,.08),metal=mat(0x8798a6,.28,.45),ink=mat(0x134c5a)
 cyl(a,cream,.298,1.82,0,.455,0)
 for(let i=0;i<4;i++)cyl(a,blue,.302,.03,0,1.307-i*.044,0)
 cyl(a,blue,.315,.519,0,1.665,0)
 cyl(a,ink,.277,.138,0,2,0)
 for(let j=0;j<24;j++)cyl(a,blue,.017,.397,.315*cos(j*tau/24),1.662,.315*sin(j*tau/24))
 cyl(a,ink,.302,.068,0,-.427,0)
 cyl(a,mat(0x74cbd1,.22),.217,.834,0,-.864,0)
 for(let i=0;i<9;i++)rb(a,ink,.032,.01,i%2?.064:.151,0,.202,-.558-i*.075,.004).rotation.y=-.2
 cyl(a,cream,.25,.109,0,-1.288,0)
 cyl(a,blue,.211,.288,0,-1.483,0,.081)
 cyl(a,metal,.017,.322,0,-1.777,0)
 ball(a,mat(0x8ae7f6,.25),0,-1.961,0,.06,.077,.06)
 return a
}
function injecao(s){
 const f=fundo(s),pen=caneta(s)
 return(t,shot)=>{
  const warning=t>at[8]-.13,u=warning?t-at[8]:t-at[3]
  f(t);shot(.23+.218*sin(t*2),.156,5.397-.277*E(u,.1,1.55),V(0,-.2,0))
  pen.scale.setScalar(warning?.704:1);pen.rotation.order='ZXY';pen.rotation.z=-.856+.067*cos(3*u)
  pen.rotation.y=t*.61
  pen.position.y=warning?.052+.022*cos(2*t):.019+.056*cos(2*t)
  return {titulo:warning?'RETATRUTIDA':'UMA INJEÇÃO',sub:warning?'VENDA IRREGULAR':'E A FOME?',pintar:c=>{
   if(!warning)return
   const k=.935*E(u,0,.34)
   c.translate(536,905); c.scale(k,k)
   c.strokeStyle='#9c1425';c.lineWidth=64;c.lineCap='round'
   for(let w of [64,42]){
    if(w===42)c.strokeStyle='#ff483e'
    c.lineWidth=w;c.beginPath();c.arc(0,0,359,0,tau);c.stroke()
    c.beginPath();c.moveTo(-252,-252);c.lineTo(252,252);c.stroke()
   }
  }}
 }
}
function helicoide(g){
 const a=group(g),poly=[]
 for(let i=0;i<17;i++){
  let angle=i*1.117
  let x=.177*sin(angle), y=.062*i-.498,z=.173*cos(angle)
  poly.push([x,y,z]);ball(a,gold,x,y,z,.111)
 }
 tube(a,mat(0xff8c01),poly,.092,105)
 ball(a,glow,0,-.584,0,.117)
 return a
}
function receptores(s){
 const anim=fundo(s,true),r=random(327),cores=[0x52d0dc,0xc28cf7,0x56d8a9],cells=[],lipids=[mat(0xd24d5b),mat(0xef6a68),mat(0xff8460)]
 for(let i=-13;i<14;i++)for(let j=0;j<4;j++) for(let k=0;k<2;k++){
  let x=i*.291,z=.145-.331*j,y=-.324+.051*cos(2*x-j)+.032*r()-k*.78
  ball(s,lipids[Math.floor(3*r())],x,y,z,.149,.179,.144)
  cyl(s,mat(0xbc494a),.05,.413,x,y+(k?1:-1)*.232,z)
 }
 for(let i=-1;i<=1;i++){
  let x=i*1.728,g=group(s,x,-.65,.02),m=mat(cores[i+1],.37,.01),prog=helicoide(s)
  for(let j=0;j<7;j++){
   let b=j*tau/7
   const p=Array.from({length:11},(_,k)=>{
    let u=k/10,rad=.251+.126*u*u,th=b-.33+.47*u
    return [rad*cos(th),-.719+1.237*u+.09*cos(b)*u,rad*sin(th)]
   })
   tube(g,m,p,.118,18)
   ball(g,m,...p[0],.117);ball(g,m,...p[10],.117)
  }
  let halo=mesh(g,new T.TorusGeometry(.51,.04,8,49),glow,0,.57,0);halo.rotation.x=PI/2
  cells.push({m,prog,halo,g,x})
 }
 return (t,shot)=>{
  let age=t-at[4],first=E(age,.91,2.12)
  anim(t);shot(.298*(1-first)+.03*cos(t*2),.25,2.59+3.38*first,V(0,.873-.873*first,.042))
  cells.forEach(({m,prog,halo,g,x},i)=>{
   let jump=E(t,at[5]+.345*i-.08,at[5]+.345*i+.415)
   let lift=i===1?1:first
   prog.rotation.set(.132,.942*t,.44*cos(3.3*age)*(1-first))
   prog.scale.setScalar((1+.251*(1-first))*lift)
   prog.position.set(x,.973-.725*jump+.071*cos(4*t+i)*(1-jump),.049)
   m.emissive.setHex(cores[i]);m.emissiveIntensity=jump*(.29+.16*sin(t*9))
   halo.visible=jump>.62;halo.scale.setScalar(.98+.18*cos(t*5))
  })
  return {titulo:first>.92?'3 RECEPTORES':'RETATRUTIDA',sub:first>.92?'':'EM ESTUDO',pintar:c=>{
   if(first<.45)return
   c.globalAlpha=first
   ;['GIP','GLP-1','Glucagon'].forEach((txt,j)=>tag(c,230+j*306,1195,txt,['#67eee5','#dfaaff','#82ffb6'][j],j===2?265:202,83))
  }}
 }
}
function sinal(s){
 const f=fundo(s),b=cerebro(s)
 b.rotation.x=.34
 return(t,shot)=>{
  f(t)
  let age=t-at[6],k=E(age,0,1.2)
  b.rotation.y=-.47+.342*sin(age*1.19)
  b.position.y=.054*sin(2*age)
  shot(0,.08,3.76-.29*k,V(0,-.043,0))
  return {titulo:'GLP-1',sub:age>.91?'SACIEDADE':'',pintar:(ctx,c)=>{
   let pts=[[-.051,-.21,.628],[-.56,.111,.651],[-.207,.401,.711],[.449,.359,.716],[.19,-.295,.665]]
   let pos=pts.map(v=>{let p=b.localToWorld(V(...v)).project(c);return [(1+p.x)*540,(1-p.y)*960]})
   let k=E(age,0,.89)
   ctx.save();ctx.lineWidth=5;ctx.strokeStyle='#ffe483';ctx.lineCap='round'
   for(let i=0;i<4;i++){
    let phase=E(k,i*.25,(i+1)*.25),[x,y]=pos[i],[x1,y1]=pos[i+1]
    if(phase>0){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(mix(x,x1,phase),mix(y,y1,phase));ctx.stroke()}
   }
   ctx.restore()
   pos.forEach(([x,y],i)=>{let step=i?E(k,(i-1)*.25,i*.25):1;if(step>.01)pulso(ctx,x,y,(max(0,age)*1.27+i*.23)%1,'#ffd328',step*(43+11*cos(t*8+i)))})
  }}
 }
}
export const capa=['RETATRUTIDA','E A FOME?',1.35]
export const cortes=[[0,duo],[at[3]-.053,injecao],[at[4]-.051,receptores],[at[6]-.062,sinal],[at[7]-.051,duo],[at[8]-.064,injecao]]
