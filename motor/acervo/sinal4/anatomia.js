import {T,PI,sin,cos,exp,sqrt,cl,abs,max,min,V,E,mix,rb,rod,group,grid,tube,cyl,mat,basic,mesh,ball,motes,back,random} from './kit.js'
import {at} from './falas.js'
import {tau,passo,pintar,tex,metal,acero,bronze,reflexos,aro,torno,sombra,fundo} from './materiais.js'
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
 const f=tex(0xffa58d,'carne',.41,.012,3,2);f.vertexColors=true
 for(const side of [-1,1]){
  for(let i=0;i<10;i++)ball(m,bits,.546-.012*i,-.369-.04*i,side*.228,.53-.012*(i-4)**2,.052,.35-.009*(i-4)**2)
  const colors=[]
  const fn=(u,v)=>{
   const b=u*tau,l=PI*(v-.5)
   let x=cos(b)*cos(l),y=sin(l),z=sin(b)*cos(l)
   const lobe=x*.59+.47*y
   const q=sin(10*x+2.7*sin(4*y+3*z)+1.1*cos(7*z)+.77*sin(5*z-9*y))+.42*sin(y*9+z*10+.1)
   const h=sin(9*y+2*sin(x*6-z*6)+1.4*sin(5*z-3*y))+.38*cos(x*6+z*4)
   let sulcus=exp(-15*q*q)+.79*exp(-13*h*h)*(.5+.5*cos(6*z+8*y))+.96*exp(-350*(y-.26*x+.125+.1*cos(x*5))**2)*cl(6*(x+.62))
   const r=1-.092*sulcus+.017*sin(8*x+7*y+11*z)+.008*cos(23*x+16*z+12*y)
   let c=1-.53*cl(sulcus);colors.push(c,c,c)
   return [x*r*1.137,y*r*.82+.162+.019*cos(3*x)-.105*x*x+.095*x,side*(.405+.40*z*r)]
  }
  const a=grid(m,f,216,130,fn)
  a.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const art=mat(0xb43b45,.451,.042),vein=mat(0x8d566b,.47,.01)
  const r=random(599)
  for(let j=0;j<8;j++){
   let xx=.033+.051*j,yy=.424+.08*r(),sg=j<4?1:-1
   const para=(u,v)=>fn(u,v).map((k,i)=>i===2?k+.002*side:k)
   let pts=[]
   for(let k=0;k<45;k++){
    let u=k/44
    const x=xx+sg*.068*u+.014*sin(7*u+j),y=yy+.36*u
    pts.push(para(x,y))
    if(k%8===4){
     const lon=.044*(k%3===1?-1:1)
     tube(m,j%2?art:vein,Array.from({length:16},(_,l)=>para(x+lon*l/15,y+.037*l/15+.006*sin(l*.412))),.0021,17,5)
    }
   }
   tube(m,j%2?art:vein,pts,.0044,67,6)
  }
 }
 return m
}
// Tubo de raio variável, do esôfago ao intestino
function estomago(root,corte=false){
 const m=group(root), base=tex(0xfa886a,'carne',.351,.011,2,2),edge=tex(0xf77857,'carne',.34,.008)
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

 if(corte){
  // Pregas gástricas de altura variável. As bandas do corte se adaptam à largura ao longo do órgão.
  const rugas=(u,v)=>{
   let a=surf(u,.5+.5*v),b=surf(u,.75)
   let h=sin(v*26*PI+.91*sin(u*21+v*12)+.7*cos(v*42-u*15))
   let relevo=.14*(.52+.48*h)*sin(v*PI)
   a[2]*=1-relevo;a[0]=mix(a[0],b[0],.55*relevo);a[1]=mix(a[1],b[1],.55*relevo)
   return a
  }
  grid(m,tex(0xdf5648,'carne',.287,.024,2,2),192,150,rugas)
  for(let q of [0,.5]){
   const coords=(u,k)=>{let [a,b]=ring(u),p=q?a:b,l=q?b:a;return p.clone().addScaledVector(p.clone().sub(l).normalize(),k).toArray()}
   for(let [n,r,mt] of [[.041,.037,base],[.022,.023,tex(0xffbe81,'carne',.447,.009)],[-.003,.013,mat(0xff936c,.322)]]){
    const pts=Array.from({length:121},(_,j)=>{let [x,y]=coords(j/120,n);return [x,y,.025+(n<.025?.029:0)]})
    tube(m,mt,pts,r,160)
   }
  }
  return m
 }
 grid(m,base,192,84,surf)
 for(let u of [0,1]){
  let [a,b]=ring(u),x=(a.x+b.x)*.5,y=(a.y+b.y)*.5,r=a.distanceTo(b)*.5
  const hoop=aro(m,edge,x,y,0,r,.015);hoop.scale.z=.89
  ball(m,mat(0x772339),x,y,0,r,.008,r*.877)
 }
 const art=mat(0xa42e39,.36,.032),v=mat(0x834d65,.42,.029),hilite=mat(0xfca078,.36,.015)
 // As ramificações seguem o relevo da parede, inclusive durante a órbita.
 let r=random(26464)
 for(let lado of [-1,1])for(let j=0;j<2;j++){
  const matz=j?art:v
  const traj=(t,u=0)=>[.151+.64*t,.25+lado*(.167+.016*cos(7*t)+.01*j)+u]
  const pts=Array.from({length:86},(_,i)=>surf(...traj(i/85)))
  tube(m,matz,pts,j?.009:.0069,128,7)
  for(let i=0;i<12;i++){
   const k=.044+.898*i/12+.014*r(),l=.045+.081*r()
   const ramo=(u,dx=0,dy=0)=>surf(...traj(k+.092*u+.014*sin(5*u)+dx,-lado*(l*u+.008*sin(6*u))+dy))
   tube(m,matz,Array.from({length:42},(_,k)=>ramo(k/41)),.0049,48,6)
   for(let h=1;h<5;h++){
    const d=.061*(h%2?1:-1)
    tube(m,h===2?hilite:matz,Array.from({length:16},(_,k)=>ramo(h/5,d*k/15,lado*.014*sin(.22*k))),.0021,19,5)
   }
  }
 }
 return m
}
export function sinal(s){
 const f=fundo(s),b=cerebro(s)
 b.rotation.x=.34
 return(t,shot)=>{
  f(t)
  const sac=t<at[8],age=t-at[sac?6:13],k=E(age,0,1.2)
  b.rotation.y=-.32+.51*sin(age*1.22)
  b.position.y=.054*sin(2*age)
  shot(0,.08,3.35-.224*k+.21*E(age,1,2),V(0,-.043,0))
  return {titulo:sac?'SACIEDADE':'APETITE',pintar:(ctx,c)=>{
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

export function digestao(s){
 const f=fundo(s),inteiro=estomago(s),corte=estomago(s,true),r=random(417)
 const mistura=group(s),partes=[],bolhas=[],fluxo=[]
 const conteudo=tex(0xf19e46,'carne',.227,.017,2,2)
 const curva=new T.Shape()
 curva.moveTo(-.901,-.966);curva.lineTo(-.913,-.603)
 curva.bezierCurveTo(-.899,-.226,-.633,-.26,-.287,-.313)
 curva.bezierCurveTo(-.059,-.308,-.13,.019,-.067,.028)
 curva.bezierCurveTo(.311,.039,.408,.003,.841,.083)
 curva.bezierCurveTo(.912,-.323,.585,-.712,.158,-.786)
 curva.bezierCurveTo(-.178,-.868,-.275,-.466,-.534,-.487)
 curva.quadraticCurveTo(-.716,-.418,-.747,-.966);curva.closePath()
 mesh(mistura,new T.ExtrudeGeometry(curva,{depth:.062,bevelSegments:3,bevelThickness:.021,bevelSize:.014}),conteudo,0,0,-.169)
 const cremas=[tex(0xffcb75,'grano',.33,.006),tex(0xe37732,'grano',.359,.006),tex(0xad4231,'grano',.313,.003)]
 for(let i=0;i<116;i++){
  let a=tau*r(),d=sqrt(r()),x=.353+.344*d*cos(a),y=-.283+.249*d*sin(a),z=-.092-.011*r()
  let q=mesh(mistura,new T.DodecahedronGeometry(.011+.029*r(),1),cremas[i%3])
  q.scale.set(1+r()*.53,.39+r()*.58,.86)
  partes.push([q,x,y,z])
 }
 const mel=mat(0xffda86,.15,.11,{transparent:true,opacity:.743})
 for(let i=0;i<61;i++){
  let x=-.069+.903*r(),a=ball(mistura,mel,x,0,-.094,.02)
  bolhas.push([a,x,.009+.018*r()])
 }
 const rota=new T.CatmullRomCurve3([[.24,-.299,0],[.032,-.393,0],[-.313,-.407,0],[-.569,-.385,0],[-.794,-.49,0],[-.839,-.89,0]].map(v=>V(...v)))
 for(let j=0;j<26;j++){
  let a=mesh(mistura,new T.DodecahedronGeometry(.011+.032*r(),0),cremas[j%3])
  fluxo.push(a)
 }
 return(t,shot)=>{
  f(t)
  const aviso=t>=at[18]-.092,abriu=aviso?0:passo(t,2,.18,.813),zoom=aviso?passo(t,19,-.29,.47):passo(t,3,.155,2.28)
  inteiro.visible=abriu<.863;inteiro.scale.set(1,1,1-abriu);inteiro.position.z=-.22*abriu;inteiro.rotation.y=.41*sin(t*1.726)*(1-abriu)
  corte.visible=mistura.visible=abriu>.72
  partes.forEach(([a,x,y,z],i)=>{
    a.position.set(x+.063*sin(t*1.46+i),y+.03*cos(t*1.8+i),z)
    a.rotation.set(sin(i+t),cos(2*t+i),i+t)
  })
  bolhas.forEach(([a,x,d],i)=>{
   const k=(i*.113+t*.526)%1
   a.position.y=.047+.029*sin(x*7+1.06*t)-.117*(1-k)
   a.scale.setScalar(d*sin(k*PI))
  })
  fluxo.forEach((a,i)=>{
   let u=(t*.215+i/26)%1
   a.position.copy(rota.getPointAt(u));a.position.y+=.043*sin(3*t+i);a.position.z=-.067
   a.scale.setScalar(min(1,9*u,8*(1-u)));a.rotation.set(i*t*.056,i,3*t)
  })
  const alerta=aviso&&t>=at[20]-.035
  if(aviso){
   shot(.15*cos(t*1.93),.109,3.39-.713*zoom+.533*passo(t,20,-.09,.451),V(.051,.04,0))
   return {titulo:alerta?'DOR FORTE E PERSISTENTE':zoom>.4?'EFEITOS DIGESTIVOS':'SACIEDADE OU ENJOO?',sub:alerta?'ATENDIMENTO IMEDIATO':'',pintar:c=>{
    if(alerta){tag(c,534,926,'!','#ff7253',151+.02*5*sin(t*5),156);return}
    for(let i=0;i<3;i++){
      const u=(i/3+t*.52)%1
      c.save();c.globalAlpha=sin(PI*u)*zoom;c.strokeStyle='#ffdf53';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(240,905+u*211);c.bezierCurveTo(386,690+u*211,594,1108+u*211,809,878+u*211);c.stroke();c.restore()
    }
   }}
  }
  shot(.081*sin(t*1.4),.043,3.261-.439*abriu-.996*zoom,V(-.522*zoom,.061-.415*zoom,0))
  return {titulo:t<at[2]?'ENCOLHE?':t<at[3]?'NÃO ENCOLHE':'ESVAZIAMENTO',sub:zoom>.04?'PODE DEMORAR':''}
 }
}
export function eixo(s){
 const f=fundo(s),b=cerebro(s),a=estomago(s)
 const pts=[[-1.16,.14,.553],[-.62,-.094,.633],[.072,.16,.868],[.685,-.065,.891],[1.389,.029,.891]]
 const path=new T.CatmullRomCurve3(pts.map(v=>V(...v)))
 tube(s,mat(0xffbd35),pts,.018,80,7)
 const dots=[ball(s,basic(0xffeb88),0,0,0,.072),ball(s,basic(0x8bffeb),0,0,0,.064)]
 return(t,shot)=>{
  f(t)
  a.position.set(-1.444,.107+.043*sin(t*3),0);b.position.set(1.26,.044-.048*sin(t*3),0)
  a.rotation.y=.28*cos(2*t);b.rotation.set(.22,.421*sin(t*2.07),.092*cos(t*2))
  dots[0].position.copy(path.getPointAt((t*.766)%1));dots[1].position.copy(path.getPointAt(1-(t*.61)%1))
  shot(.052*cos(t*2),.073,5.833-.251*passo(t,17,.21,2.73),V(-.068,.053,0))
  return {titulo:'SINAIS DO CORPO'}
 }
}
