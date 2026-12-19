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
  const outro=t>=at[25]-.1, age=outro?t-at[25]:t
  const show=outro?1:E(t,at[2]-.06,at[2]+.31)
  const k=E(t,at[1]-.24,at[1])-E(t,at[1]+.5,at[1]+.8),q=E(t,at[1]+.5,at[1]+.8)-E(t,at[2]-.3,at[2])
  shot(.032*sin(t),.105,5.85+.162*cos(age*1.57),V(.005,-.166,0))
  a.rotation.set(.065,.258*cos(t*1.74),-.116+.062*sin(t*2))
  a.position.set(-1.437,.106+.067*cos(t*2),0);a.scale.setScalar(1+.132*k+.023*sin(t*6))
  b.rotation.set(.32,-.22+.31*sin(1.73*t),.079*cos(2*t))
  b.position.set(1.354,.176+.072*sin(t*2.36),0);b.scale.setScalar(.971+.149*q+.027*cos(3*t))
  wire.visible=show>.1
  pulses.forEach((p,j)=>{let u=(t*.67+j*.414)%1;p.position.copy(bezier.getPoint(j?1-u:u));p.scale.setScalar(.071*show)})
  return {titulo:outro?'SINAIS DO CORPO':show?'UMA CONVERSA':'QUEM AVISA?',pintar:ctx=>{
   if(!outro){
    tag(ctx,262,1198,show?'✓':'A',show?'#77f6db':k?'#ffbf20':'#fff6dd')
    tag(ctx,779,1198,show?'✓':'B',show?'#77f6db':q?'#ffbf20':'#fff6dd')
   }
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
  const warning=t>at[43]-.13,u=warning?t-at[43]:t-at[3]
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
 const spark=ball(s,glow,0,-1.5,0,.15)
 return (t,shot)=>{
  let inicio=t<at[5],age=t-at[inicio?4:27],first=inicio?0:E(t,at[31]-.4,at[31]+1.37)
  let zoom=inicio?0:E(t,at[28]-.15,at[28]+1.61)*(1-first),dentro=E(t,at[30]+.1,at[30]+2.4)*(1-first)
  anim(t);shot(.298*(1-first)+.24*sin(t*1.44)*(1-first),.25+.17*zoom-.41*dentro,2.94+3.03*first+.58*zoom+.16*dentro,V(0,.873*(1-first)-.69*zoom-.82*dentro,.042))
  cells.forEach(({m,prog,halo,g,x},i)=>{
   let j=i===1?at[29]+.42:at[31]+1.6+.274*i,jump=E(t,j-.19,j+.271)
   let lift=i===1?1:first
   prog.rotation.set(.132,.942*t,.44*cos(3.3*age)*(1-first)*(1-jump))
   prog.scale.setScalar((1+.251*(1-first)*(1-zoom))*lift)
   prog.position.set(x,.973-.725*jump+.071*cos(4*t+i)*(1-jump),.049)
   m.emissive.setHex(cores[i]);m.emissiveIntensity=jump*(.29+.16*sin(t*9))
   halo.visible=jump>.62;halo.scale.setScalar(.98+.18*cos(t*5))
  })
  spark.visible=dentro>.38;spark.position.y=-1.46-((t+1)%1)*.54;spark.scale.setScalar(.146+.06*cos(11*t))
  return {legendaY:1410+115*dentro,titulo:first>.92?'3 RECEPTORES':dentro>.4?'SINAL NA CÉLULA':zoom>.37?'RECEPTOR':'RETATRUTIDA',sub:first>.92||zoom>.37?'':'EM ESTUDO',pintar:c=>{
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
  let age=t-at[19],k=E(age,0,1.2)
  b.rotation.y=-.47+.342*sin(age*1.19)
  b.position.y=.054*sin(2*age)
  shot(0,.08,3.76-.29*k-.7*E(t,at[20],at[20]+1.4)+.98*E(t,at[20]+1.6,at[21]),V(0,-.043,0))
  return {titulo:t>=at[20]?'SINAIS COMBINADOS':'GLP-1',sub:age>.91&&t<at[20]?'SACIEDADE':'',pintar:(ctx,c)=>{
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
// Almoço e sobremesa no mesmo cenário. O prato volta cheio no recuo até a primeira garfada.
const passo=(t,i,a=0,b=.7)=>E(t,at[i]+a,at[i]+b)
function mesa(s){
 const p=group(s),doce=group(s,4.45,0,0),louca=mat(0xfff7de,.28),azul=mat(0x148f98),molho=mat(0xd23b17),massa=mat(0xffc441),choco=mat(0x612118,.35),creme=mat(0xf9c392)
 const sorte=random(567),fruta=mat(0xe11c23,.29),verde=mat(0x67ab33)
 rb(s,mat(0xe7ac71),36,.21,34,.07,0,-.126,0)
 for(let i=-8;i<=10;i++){
  rb(s,mat(i%2?0xc27b49:0xc18255),.014,.01,32,.003,i+.32,-.02,0)
 }
 rb(s,azul,10,.03,3.96,.014,2.28,0,0)
 for(let i=0;i<29;i++)rb(s,mat(0x368b8c),10,.01,.02,.002,2.28,.015,-1.89+.134*i)
 for(const a of [p,doce]){
  cyl(a,louca,1.651,.16,0,.108,0,1.24,90)
  for(let r of [1.65,1.53,1.48])mesh(a,new T.TorusGeometry(r,r>1.6?.044:.011,10,96),r>1.6?louca:azul,0,.18,0).rotation.x=PI/2
 }
 const pasta=[]
 for(let i=0;i<49;i++){
  const a=i*2.4,dist=1.19*sqrt((49-i)/49),x=dist*cos(a),z=dist*sin(a),u=group(p,x,.31+.081*sorte(),z)
  let mi=mesh(u,new T.CylinderGeometry(.102,.11,.33,17,1,true),i%2?massa:mat(0xff9952,.54,.03,{side:T.DoubleSide}))
  cyl(u,molho,.073,.27,0,0,0)
  u.rotation.set(1.57+sorte()*.39,0,a)
  pasta.push(u)
  if(i%5===2){
   ball(u,fruta,.13,.024,-.03,.155)
   ball(u,verde,.19,.16,.01,.058,.19,.098)
  }
 }
 // Camadas de pão de ló, recheio e ganache
 const fatia=group(doce)
 for(let [y,h,m] of [[.202,.27,choco],[.472,.065,creme],[.537,.28,choco],[.817,.08,creme],[.897,.255,choco],[1.152,.084,mat(0x3c1414,.28)]]){
  const sh=new T.Shape();sh.moveTo(-1.07,0);sh.lineTo(.69,.79);sh.quadraticCurveTo(1.14,0,.69,-.79);sh.closePath()
  mesh(fatia,new T.ExtrudeGeometry(sh,{depth:h-.018,bevelThickness:.014,bevelSize:.012,bevelSegments:3}),m,0,y+.009,0).rotation.x=-PI/2
 }
 for(let i=0;i<14;i++){
  let a=i*2.38
  ball(fatia,creme,.42+.203*cos(a),1.21,.215*sin(a),.113,.163,.114)
 }
 ball(fatia,fruta,.42,1.46,0,.21,.203,.201)
 tube(fatia,mat(0x51421e),[[.41,1.56,0],[.44,1.768,0],[.59,1.88,0]],.019)
 for(let i=0;i<5;i++)ball(fatia,choco,.69-i*.245,1.08,.8-i*.11,.064,.22-i*.017,.053)
 const gar=group(p),prata=mat(0xcbe4ec,.31,.57)
 rb(gar,prata,.207,.076,1.61,.033,0,0,1.24)
 rb(gar,prata,.391,.063,.32,.03,0,0,.31)
 for(let k=-1.5;k<2;k++)rb(gar,prata,.056,.055,.56,.023,k*.104,0,-.091)
 gar.rotation.set(-.15,.65,.05)
 return (t,shot)=>{
  let segunda=t>at[20],k=segunda?1-passo(t,22,0,.53)+passo(t,23,.01,.64):passo(t,7,-.13,.53)-passo(t,10,-.11,.41)
  let fim=segunda?passo(t,22,0,3.5):passo(t,5,1,5.04)-passo(t,10,.13,.86)
  let push=segunda?passo(t,24,.01,2.8):passo(t,8,-.09,2.67)
  shot(.10*sin(1.52*t)-.31*k+.48*k*push,1.09-.62*k+.041*sin(2*t),4.56-.79*push*k,V(4.45*k,.41+.3*k,0))
  pasta.forEach((a,i)=>a.scale.setScalar(1-E(fim,i/56,(i+3)/56)))
  gar.position.set(.42+.6*fim+.11*cos(5*t),.678+.19*sin(t*3)+.67*fim,.12+.25*cos(t*3))
  gar.rotation.z=.17*cos(3*t)
  fatia.rotation.y=.16*cos(t*1.54)+.24*k
  return {titulo:k>.5?segunda?'OUTRO SABOR':'E A SOBREMESA?':segunda?'MESMO SABOR':t>=at[10]?'PRIMEIRA GARFADA':'HORA DO ALMOÇO'}
 }
}
mesa.sombras=true
// Estiramento e condução de um impulso ao longo de uma via vagal simplificada
function digestao(s){
 const f=fundo(s),a=estomago(s),b=cerebro(s)
 b.position.set(-.13,4.76,0)
 const carne=mat(0xea6b5e,.46,0),nervo=group(s)
 const esof=group(s)
 carne.transparent=true
 cyl(esof,carne,.132,5.45,0,3.89,0)
 ball(esof,mat(0x98273b),0,6.6,0,.132,.017,.132)
 const brilho=basic(0xffea7c),bolo=ball(s,mat(0xfb8959),0,0,0,.17,.235,.165)
 const pontos=[[.6,-.42,.473],[.46,-.054,.532],[.211,.316,.443],[-.153,.668,.26],[-.292,1.03,.093],[-.252,1.85,.1],[-.481,2.52,.1],[-.461,3.26,.1],[.014,3.81,.11]]
 const trilho=new T.CatmullRomCurve3(pontos.map(v=>V(...v))),r=random(739)
 tube(nervo,gold,pontos,.029,80)
 const term=[]
 for(let j=0;j<13;j++){
  let u=(j+1)/15,v=trilho.getPoint(.01+u*.27),dir=j%2?1:-1,dx=dir*(.18+.155*r()),dy=.17-.43*r(),dest=V(min(.70,v.x+dx),v.y+dy,.536)
  tube(nervo,gold,[v.toArray(),[min(.66,v.x+.121*dir),v.y+.038,.567],dest.toArray()],.011,14)
  term.push(ball(nervo,brilho,...dest.toArray(),.025))
 }
 const pulse=ball(nervo,glow,0,0,0,.065)
 return(t,shot)=>{
  f(t)
  let desconforto=t>=at[39]-.1
  let chegada=passo(t,11,-.07,1.82),cheio=passo(t,12,-.6,2.35),detalhe=passo(t,13,-.26,.73)-passo(t,14,-.52,.29)
  const via=passo(t,14,-.29,2.36),volta=passo(t,15,.1,2.31),altura=4.58*(via-volta)
  bolo.position.y=mix(2.72,.84,chegada)
  bolo.visible=chegada<.996;bolo.scale.set(.155,.226,.144).multiplyScalar(1-E(chegada,.896,1))
  esof.visible=!desconforto&&t<at[14]+.41
  carne.opacity=1-passo(t,14,-.38,.38)
  esof.position.set(0,0,0)
  b.visible=t>at[13]&&t<at[16]
  esof.scale.x=esof.scale.z=.77+.23*cheio
  esof.scale.y=.88+.12*cheio
  esof.position.y=1.19*(.88+.12*cheio-esof.scale.y)
  a.rotation.set(0,0,0)
  a.scale.set(.77+.23*cheio,.88+.12*cheio,.79+.21*cheio)
  b.rotation.set(.2,.45*cos(1.4*t),.02)
  nervo.visible=t>=at[13]-.16&&!desconforto
  pulse.position.copy(trilho.getPointAt((via+.01)%1));pulse.visible=via<.99
  term.forEach((e,i)=>e.scale.setScalar(.032+.016*sin(7*t+i*.5)))
  if(desconforto){
   const k=passo(t,40,.05,2.84),onda=passo(t,41,-.19,.7)
   a.scale.set(1+.04*sin(6*t),1+.043*cos(6*t),1)
   a.rotation.set(.06*cos(t*5),-.28+.43*k,.06*sin(t*7))
   shot(.136*sin(t),.116,3.83-.91*k+.79*onda,V(.069,.085,0))
   return {titulo:k>.16?'EFEITOS DIGESTIVOS':'E OS RISCOS?',pintar:c=>{
    if(onda>.1)for(let j=0;j<3;j++){
      const u=(j/3+t*.66)%1
      c.lineWidth=11;c.lineCap='round';c.globalAlpha=sin(PI*u)*onda;c.strokeStyle='#ffcf54'
      c.beginPath();c.moveTo(260,926+185*u);c.bezierCurveTo(431,793+185*u,600,1052+185*u,819,912+185*u);c.stroke()
    }
   }}
  }
  shot(.141*cos(t*1.39),.075,2.44+.628*chegada-1.55*detalhe+.41*(via-volta),V(.31*detalhe,.08+2.42*(1-chegada)+altura,.29*detalhe))
  return {titulo:t<at[12]?'ESÔFAGO':t<at[13]?'ESTÔMAGO':t<at[14]?'ESTIRAMENTO':t<at[15]?'NERVO VAGO':'OUTRA VIA',pintar:(c,cam)=>{
    if(chegada<.91||via>0&&via<.99){
     const e=(via>0?pulse:bolo).getWorldPosition(V()).project(cam)
     pulso(c,(1+e.x)*540,(1-e.y)*960,(2*t)%1,'#ffde62',70)
    }
  }}
 }
}
// Parede intestinal vista do lado do lúmen. Sinal é liberado no lado oposto.
function intestino(s){
 const f=fundo(s,true),r=random(947),cel=mat(0xfc907b),m=mat(0xda6558),esp=mat(0x42c3b5),h=mat(0xaf5ddd),tecido=group(s),nut=[],ves=[]
 for(let j=0;j<5;j++)for(let i=-9;i<10;i++){
  const x=i*.381,y=.073*sin(i*.86)+j*.05,dest=i===0&&j===0
  let nodo=group(tecido,x,y,-j*.401)
  rb(nodo,dest?esp:j%2?m:cel,.38,1.32,.401,.149,0,0,0)
  ball(nodo,dest?mat(0x167e8d):mat(0xc75858),0,-.212,.118,.137,.196,.081)
  for(let k=-2;k<=2;k++)cyl(nodo,dest?esp:m,.028,.19+.074*r(),k*.069,.697,.04)
 }
 for(let i=0;i<44;i++){
  const e=mesh(s,new T.IcosahedronGeometry(.059+.079*r(),1),i%3?gold:mat(0xff6732))
  nut.push([e,7*(r()-.5),r(),r()])
 }
 for(let j=0;j<10;j++){
  let a=group(s)
  for(let i=0;i<7;i++)ball(a,i===6?glow:h,.068*cos(1.55*i),.05*i-.136,.066*sin(1.55*i),.083)
  ves.push(a)
 }
 return (t,shot)=>{
  f(t)
  const foco=passo(t,17,-.21,1.67),sair=passo(t,17,1.4,2.98),via=passo(t,18,.47,1.08)
  shot(.275*cos(t*1.29),.24-.367*sair,5.61-3.5*foco-.7*via,V(.53*(1-foco),.51-1.768*sair,.105))
  nut.forEach(([e,x,y,z],i)=>{
   e.position.set(x+.19*sin(t+z),.986+1.67*((y+t*.57)%1),.39-z*2)
   e.rotation.set(i+t,t*2,0)
  })
  esp.emissive.setHex(0x4cffcc);esp.emissiveIntensity=(.21+.21*cos(t*7))*foco
  ves.forEach((a,j)=>{
   let k=passo(t,17,1.58+j*.17,3.0+j*.21)
   a.position.set(j?.52*sin(j*4)*k:0,.327-1.62*k,.188+.13*sin(t*2+j))
   a.scale.setScalar(j?.37*(1-.5*k):.38+1.22*k);a.rotation.set(.1,t*3,.37*sin(t*2))
   a.visible=j===0||via<.04
  })
  return {titulo:t<at[17]?'INTESTINO':sair>.87?'GLP-1':foco>.66?'CÉLULA INTESTINAL':'NUTRIENTES',sub:sair>.94?'HORMÔNIO':''}
 }
}
// Representação qualitativa de participantes. Os bonecos não indicam o tamanho de cada grupo.
function estudo(s){
 const f=fundo(s),r=random(65),avatares=[],camisas=[mat(0x22aeba),mat(0xa75de2)],peles=[mat(0xb36946),mat(0x7c493b),mat(0xf8bf89),mat(0xdf8e69)]
 for(let i=0;i<10;i++){
  let a=group(s),m=camisas[i%2],cor=peles[i%4]
  const altura=.87+.14*r()
  ball(a,cor,0,.42,0,.218,.248,.223)
  ball(a,mat(i%3?0x543937:0x302229),.005,.518,-.077,.233,.191,.201)
  for(let lado of [-1,1]){
   ball(a,mat(0x311c19),lado*.083,.416,.208,.019,.028,.021)
   ball(a,cor,lado*.206,.408,0,.046,.058,.046)
   ball(a,m,lado*.239,-.152,0,.086,.283,.121).rotation.z=lado*.16
   ball(a,mat(0x273b55),lado*.117,-.61,0,.113,.283,.132)
  }
  rb(a,m,.47,.695,.335,.16,0,-.161,0)
  ball(a,mat(0xfef3cf),.103,-.054,.164,.047)
  avatares.push({a,altura})
 }
 const nota=group(s),papel=mat(0xfaf2d9)
 rb(nota,mat(0xe69024),1.21,1.5,.081,.064,0,0,0)
 rb(nota,papel,1.11,1.36,.023,.019,0,0,.054)
 rb(nota,mat(0xaec2d6),.58,.19,.055,.02,0,.657,.085)
 const checks=[]
 for(let i=0;i<4;i++){
  const y=.39-.248*i
  rb(nota,mat(0x338080),.571-.09*(i%2),.047,.014,.004,.119,y,.083)
  rb(nota,mat(0x84a9b3),.153,.149,.011,.013,-.327,y,.077)
  checks.push(tube(nota,basic(0x135454),[[-.417,y+.034,.104],[-.35,y-.043,.104],[-.247,y+.086,.104]],.024))
 }
 return(t,shot)=>{
  f(t)
  let q=passo(t,34,.36,1.34)-passo(t,35,-.39,.15),pla=passo(t,35,-.14,.75)-passo(t,36,-.33,.57),tempo=passo(t,36,.14,2.08),perto=passo(t,38,-.13,.81)
  const aberto=passo(t,36,-.33,1.25)-perto
  avatares.forEach(({a,altura},i)=>{
   const lado=i%2?-1:1
   const pos=V(lado*(.81+.637*(Math.floor(i/2)%2)),.093+.16*Math.floor(i/4),-.926*Math.floor(i/4))
   const u=E(t,at[34]+.93+i*.069,at[34]+1.36+i*.069)
   a.position.copy(pos);a.position.x+=lado*1.37*(lado<0?pla:perto);a.position.y+=.05*cos(t*3+i)
   if(i===0)a.position.x*=passo(t,34,.18,1.74)
   a.scale.setScalar(altura*(i===0?1:u))
   a.rotation.y=.245*sin(t*1.57+i)-.171*lado
  })
  const u=passo(t,34,-.04,.55)-passo(t,35,-.52,-.09)
  nota.scale.setScalar(u*.87)
  nota.position.set(-.41,.02,.563);nota.rotation.set(.05,.24*sin(1.6*t),.127*cos(3*t))
  checks.forEach((a,j)=>a.visible=t>at[34]+.76+j*.423)
  shot(.16*sin(t*1.62),.14+.32*(aberto+q),2.64+q*1.42+2*aberto,V(.21*q+.976*pla-.804*perto,-.09,-.225*aberto))
  return {titulo:t<at[34]?'E A FOME?':t<at[35]?'ESTUDO CLÍNICO':t<at[36]?'PLACEBO':t<at[37]?'FOME RELATADA':t<at[38]?'ENTRE GRUPOS':'RESPOSTA INDIVIDUAL',sub:t>=at[34]&&t<at[35]?'DIABETES TIPO 2':'',pintar:c=>{
   if(t>=at[36]&&t<at[37]){
    const sem=max(1,Math.round(24*tempo))
    tag(c,539,525,'SEMANA '+sem,'#ffe087',383,83)
   }
   if(t>at[36]+3.81&&t<at[37]+.6){
    let k=passo(t,36,3.81,4.11)
    tag(c,286,1170+26*k,'MAIOR QUEDA','#ffe694',384,65)
   }
   if(t>at[36]+2.46&&t<at[38]-.19){
    tag(c,286,1271,'RETATRUTIDA','#dcafff',398,72)
    tag(c,788,1271,'PLACEBO','#86ffdb',327,72)
   }
  }}
 }
}
function oferta(s){
 const f=fundo(s,true),tel=group(s),carc=mat(0x162030),pen=caneta(tel)
 rb(tel,carc,2.04,3.59,.235,.13,0,0,0)
 rb(tel,mat(0xb2eeea),1.89,3.412,.069,.041,0,0,.123)
 rb(tel,carc,.564,.105,.038,.018,0,1.551,.159)
 pen.scale.setScalar(.451);pen.position.set(.04,.131,.332)
 const cart=group(tel)
 rb(cart,mat(0xf6fcff),1.613,.422,.062,.04,0,0,.201)
 ball(cart,mat(0xd53c28),-.603,0,.239,.127,.122,.046)
 for(let i=0;i<2;i++)rb(cart,mat(0x396679),.98-.36*i,.047,.04,.012,.134-.18*i,.061-.118*i,.233)
 return (t,shot)=>{
  f(t)
  const fim=t>=at[45]-.1,age=t-at[fim?45:42],k=E(age,.019,.48)
  shot(.16*cos(2*t),.096,5.31-.69*E(age,.33,2.23),V(0,-.01,0))
  tel.rotation.z=-.109+.074*sin(t*2)+.064*cos(33*t)*(1-k)
  cart.position.y=-1.67+.59*k;cart.scale.setScalar(k);pen.rotation.z=-.79+.074*sin(4*t)
  return{titulo:fim?'RECEBEU UMA OFERTA?':'VENDA ONLINE?',pintar:c=>{
    tag(c,532,940,'!','#ff5e49',135,133)
  }}
 }
}
const mapa=[[0,duo],[3,injecao],[4,receptores],[5,mesa],[11,digestao],[16,intestino],[19,sinal],[21,mesa],[25,duo],[27,receptores],[33,estudo],[39,digestao],[42,oferta],[43,injecao],[45,oferta]]
export const cortes=mapa.map(([n,fn])=>[n?at[n]-.054:0,fn])
