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
function estomago(root,corte=false){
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
 if(corte){
   grid(m,mat(0xb84342,.64,.01,{side:T.DoubleSide}),180,34,(u,v)=>surf(u,.5+.5*v))
   for(const q of [0,.5])tube(m,mat(0xff9970),Array.from({length:81},(_,j)=>surf(j/80,q)),.037,96)
   for(let i=0;i<7;i++)tube(m,mat(0xe87254),Array.from({length:18},(_,j)=>surf(.186+j*.024,.53+i*.068+.012*sin(j*.55+i))),.017,28)
   return m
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
const passo=(t,i,a=0,b=.7)=>E(t,at[i]+a,at[i]+b)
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
 const anim=fundo(s,true),r=random(327),cores=[0x52d0dc,0xc28cf7,0x52d0dc],cells=[],lipids=[mat(0xd24d5b),mat(0xef6a68),mat(0xff8460)]
 for(let i=-13;i<14;i++)for(let j=0;j<4;j++) for(let k=0;k<2;k++){
  let x=i*.291,z=.145-.331*j,y=-.324+.051*cos(2*x-j)+.032*r()-k*.78
  ball(s,lipids[Math.floor(3*r())],x,y,z,.149,.179,.144)
  cyl(s,mat(0xbc494a),.05,.413,x,y+(k?1:-1)*.232,z)
 }
 for(let i=0;i<=1;i++){
  let x=i*1.86,g=group(s,x,-.65,.02),m=mat(cores[i+1],.37,.01),prog=helicoide(s)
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

 const sema=helicoide(s),glp=helicoide(s)
 glp.traverse(o=>{if(o.isMesh&&o.material!==glow)o.material=mat(0xaf5ddd)})
 return(t,shot)=>{
  anim(t)
  const m=passo(t,13,-.31,.39),n=passo(t,14,-.44,.34),k=passo(t,14,.46,1.84)
  const h=passo(t,12,.04,.61),a=passo(t,13,.37,1.22),z=passo(t,14,.26,1.1)
  const v=passo(t,14,2.21,2.76)
  let arr=[[glp,1-m,h,0],[sema,m-n,a,0],[cells[0].prog,n,z,0],[cells[1].prog,k,v,1.86]]
  shot(.23*sin(t*2)*(1-k),.31-.17*k,3.15+1.45*k,V(.93*k,.14,0))
  for(let [e,lift,ligado,x] of arr){
   e.position.set(x+.15*cos(4*t)*(1-ligado),1-.81*ligado,.051)
   e.rotation.set(.161*sin(t*4),t*1.71,.18*sin(7*t)*(1-ligado))
   e.scale.setScalar(lift)
  }
  cells.forEach(({m,halo,g},i)=>{
   let j=i?v:(h*(1-passo(t,13,-.3,0))+a*(1-passo(t,14,-.36,-.06))+z)
   if(i)g.scale.setScalar(k)
   m.emissive.setHex(cores[i+1]);m.emissiveIntensity=j*(.26+.15*sin(t*8))
   halo.visible=j>.64;halo.scale.setScalar(.93+.151*cos(t*4))
  })
  return {titulo:t<at[13]-.095?'GLP-1':t<at[14]-.095?'SEMAGLUTIDA':'TIRZEPATIDA',pintar:c=>{
   tag(c,540-218*k,1236,'GLP-1','#ddabff',257,82)
   if(k>.01){c.globalAlpha=k;tag(c,753,1236,'GIP','#7ef5ef',195,82)}
  }}
 }
}
function sinal(s){
 const f=fundo(s),b=cerebro(s)
 b.rotation.x=.34
 return(t,shot)=>{
  f(t)
  const sac=t<at[12],age=t-at[sac?11:16],k=E(age,0,1.2)
  b.rotation.y=-.47+.342*sin(age*1.19)
  b.position.y=.054*sin(2*age)
  shot(0,.08,3.76-.29*k-.24*E(age,1,2),V(0,-.043,0))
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
  const foco=passo(t,10,-.21,1.67),sair=passo(t,10,1.4,2.98),via=passo(t,10,3.1,3.94)
  shot(.275*cos(t*1.29),.24-.367*sair,5.61-3.5*foco-.7*via,V(.53*(1-foco),.51-1.768*sair,.105))
  nut.forEach(([e,x,y,z],i)=>{
   e.position.set(x+.19*sin(t+z),.986+1.67*((y+t*.57)%1),.39-z*2)
   e.rotation.set(i+t,t*2,0)
  })
  esp.emissive.setHex(0x4cffcc);esp.emissiveIntensity=(.21+.21*cos(t*7))*foco
  ves.forEach((a,j)=>{
   let k=passo(t,10,1.58+j*.17,3.0+j*.21)
   a.position.set(j?.52*sin(j*4)*k:0,.327-1.62*k,.188+.13*sin(t*2+j))
   a.scale.setScalar(j?.37*(1-.5*k):.38+1.22*k);a.rotation.set(.1,t*3,.37*sin(t*2))
   a.visible=j===0||via<.04
  })
  return {titulo:t<at[10]+.39?'INTESTINO':sair>.87?'GLP-1':foco>.66?'CÉLULA INTESTINAL':'NUTRIENTES',sub:sair>.94?'HORMÔNIO':''}
 }
}
// Representação qualitativa de participantes. Os bonecos não indicam o tamanho de cada grupo.
function mesa(s){
 const p=group(s),louca=mat(0xfff7de,.28),azul=mat(0x148f98),molho=mat(0xd23b17),massa=mat(0xffc441)
 const sorte=random(567),fruta=mat(0xe11c23,.29),verde=mat(0x67ab33)
 for(const a of [p]){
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
 const gar=group(p),prata=mat(0xcbe4ec,.31,.57)
 rb(gar,prata,.207,.076,1.61,.033,0,0,1.24)
 rb(gar,prata,.391,.063,.32,.03,0,0,.31)
 for(let k=-1.5;k<2;k++)rb(gar,prata,.056,.055,.56,.023,k*.104,0,-.091)

 const f=fundo(s),pen=caneta(s)
  return(t,shot)=>{
  f(t)
  const comeco=t<at[1],meio=t>at[15]-.09&&t<at[16]
  const idade=comeco?t:meio?t-at[15]:t-at[17]
  let k=comeco?E(t,1.41,2.67):1,u=comeco?E(t,1.83,3.56):meio?.24:E(idade,.071,1.65)
  let garfada=meio?.19:.31*u
  p.rotation.y=.151*cos(1.52*t)
  p.position.y=-1.27*(1-k)
  pen.visible=comeco
  pen.rotation.set(.043,t*1.36,PI-.53+.181*cos(t*3),'ZXY')
  pen.position.set(-.926-4.6*k,.737+.052*cos(t*4)+.83*k,.07)
  pen.scale.setScalar(.59)
  gar.rotation.set(1.45-1.316*u,.117+.638*u,.435*(1-u)+.071*cos(t*3),'ZYX')
  let sai=-V(0,0,1).applyQuaternion(gar.quaternion).y
  gar.position.set(.581+.061*cos(3*t)-.288*u,.647+1.901*max(0,sai-.15)+.556*(1-u)+.05*sin(t*7)*(1-u),.11-.32*u)
  gar.scale.setScalar(.94)
  pasta.forEach((a,i)=>a.scale.setScalar(1-E(garfada,.02+i/49,.11+i/49)))
  shot(.09*sin(t*2),.24+.787*k+.035*cos(2*t)-(comeco?0:.58*(1-u)),4.84+.18*cos(t*2)-.55*u,V(0,.04+.297*k+(comeco?0:.75*(1-u)),0))
  return {titulo:comeco?k<.6?'A CANETA':'E O GARFO?':meio?'E O GARFO?':'SACIEDADE',sub:comeco&&k<.6?'EMAGRECEDORA':''}
 }
}
function ritmo(s){
 const f=fundo(s),inteiro=estomago(s),corte=estomago(s,true),r=random(417),bolas=[],fluxo=[]
 const m=[mat(0xffae28),mat(0xffde73),mat(0xe67028)]
 for(let i=0;i<94;i++){
  const a=r()*tau,d=sqrt(r())
  bolas.push([ball(s,m[i%3],0,0,0,.07+.043*r()),.327+.353*d*cos(a)+.127*d*sin(a),-.163+.467*d*sin(a),r()*.12])
 }
 const rota=new T.CatmullRomCurve3([[.21,-.31,0],[.01,-.445,0],[-.265,-.419,0],[-.532,-.381,0],[-.754,-.471,0],[-.819,-.903,0]].map(v=>V(...v)))
 for(let j=0;j<8;j++)fluxo.push(ball(s,m[j%3],0,0,0,.066))
 return(t,shot)=>{
  f(t)
  const teste=t>=at[6]-.09,abrir=passo(t,2,.17,.89),zoom=teste?0:passo(t,4,-.3,1.1)
  inteiro.visible=abrir<1;inteiro.scale.set(1,1,1-abrir);inteiro.position.z=-.22*abrir
  corte.visible=abrir>.55
  bolas.forEach(([a,x,y,z],j)=>{
   a.visible=abrir>.58
   a.position.set(x+.037*cos(t*3+j),y+.036*sin(t*2+j*.51),z)
  })
  fluxo.forEach((a,i)=>{
   let u=(t*.193+i/8)%1
   a.position.copy(rota.getPointAt(u));a.scale.setScalar(.063*min(1,9*u,8*(1-u)));a.visible=abrir>.55
  })
  shot(.287*cos(t*1.54)*(1-abrir)+.11*zoom,.037,3.3-.45*abrir-.93*zoom,V(-.431*zoom,.067-.37*zoom,0))
  if(teste)return {titulo:'TESTE INDIRETO',sub:t>at[6]+1.9?'SEM ATRASO DETECTADO':'',pintar:c=>{
    tag(c,245,676,'SEMANA '+max(1,Math.round(20*passo(t,6,.03,1.4))),'#ffe087',355,78)
    let p=passo(t,6,1.72,2.51)
    c.strokeStyle='#92ffe3';c.lineWidth=11;c.lineCap='round';c.beginPath();c.arc(247,835,74,-PI/2,-PI/2+tau*p);c.stroke();c.translate(247,835);c.rotate(tau*p);c.fillStyle='#f8c14d';c.fillRect(-6,-52,12,59)
   }}
  return {titulo:t<at[2]?'ENCOLHE?':abrir<.99?'NÃO ENCOLHE':'ESVAZIAMENTO',sub:zoom>.21?'PODE DEMORAR':'',pintar:c=>{
   if(abrir<.98)return
   c.save();c.translate(248,733);c.fillStyle='#13253d';c.strokeStyle='#ffdf76';c.lineWidth=9;c.beginPath();c.arc(0,0,96,0,tau);c.fill();c.stroke()
   for(let j=0;j<12;j++){c.rotate(PI/6);c.fillStyle='#fcf0d4';c.fillRect(-3,-83,6,13)}
   for(let j of [1,2]){c.save();c.rotate(t*(j===1?.32:1.64));c.fillStyle=j===1?'#ffbb28':'#fff5df';c.fillRect(-6,-33*j,12,33*j+6);c.restore()}
   c.restore()
  }}
 }
}
function conversa(s){
 const f=fundo(s),b=cerebro(s),m=group(s),sinais=[]
 const gut=mat(0xe47866),pink=mat(0xff9980)
 tube(m,gut,[[-.801,-.863,0],[-.825,.22,0],[-.707,.694,0],[.114,.626,0],[.81,.67,0],[.94,.183,0],[.771,-.452,0],[.31,-.873,0],[.115,-1.026,0],[.117,-1.29,0]],.165,92)
 for(let j=0;j<3;j++){
  let y=.293-j*.29
  tube(m,pink,[[-.59,y,0],[-.14,y+.032,0],[.223,y-.027,0],[.511,y,0],[.556,y-.1,0],[.253,y-.116,0],[-.217,y-.152,0],[-.481,y-.19,0],[-.58,y-.27,0]],.106,48)
 }
 const caminho=[[-1.51,.012,.352],[-1.12,.027,.71],[-.512,.155,.82],[0,-.126,.83],[.61,.077,.897],[1.26,.034,.874]]
 const via=new T.CatmullRomCurve3(caminho.map(v=>V(...v)))
 tube(s,basic(0xe3a737),caminho,.016,72)
 for(let i=0;i<3;i++)sinais.push(ball(s,i===1?basic(0x71fff1):glow,0,0,0,.06))
 return(t,shot)=>{
  f(t);m.position.set(-1.47,.168+.053*cos(t*3),0);m.rotation.y=.28*cos(t*1.8)
  b.position.set(1.39,.069*cos(t*2),0);b.rotation.set(.254,.277*sin(2.14*t),.073*cos(1.8*t))
  sinais.forEach((a,i)=>{let k=(t*.62+i*.41)%1;a.position.copy(via.getPointAt(i===1?1-k:k))})
  shot(.086*cos(t*1.38),.118,5.98+.27*cos(t*2),V(0,.061,0))
  return {titulo:'INTESTINO E CÉREBRO',pintar:c=>{
   tag(c,268,1215,'INTESTINO','#89f0db',309,79)
   tag(c,779,1215,'CÉREBRO','#ffe678',277,79)
  }}
 }
}
function estudo(s){
 const pen=caneta(s),f=fundo(s),r=random(65),avatares=[],camisas=[mat(0x22aeba),mat(0xa75de2)],peles=[mat(0xb36946),mat(0x7c493b),mat(0xf8bf89),mat(0xdf8e69)]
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

  const fim=t>at[23]-.09,aberto=passo(t,5,.36,1.44),tempo=passo(t,6,-.04,1.49),dado=passo(t,7,.069,1.6)
  const u=passo(t,5,.09,.51)-passo(t,6,-.24,.43)
  avatares.forEach(({a,altura},i)=>{
   const lado=i%2?-1:1
   a.position.set(lado*(.81+.637*(Math.floor(i/2)%2)),.064+.14*Math.floor(i/4)+.034*sin(t*2+i),-.926*Math.floor(i/4))
   a.visible=!fim
   if(!i)a.position.x*=aberto
   a.scale.setScalar(altura*(i?passo(t,5,.6+i*.069,1.07+i*.069):1))
   a.rotation.y=.2*sin(t*1.78+i)-.193*lado
  })
  nota.scale.setScalar(fim?1.48:u*.9)
  nota.position.set(fim?-.56:-.41,.02,.563);nota.rotation.set(.07,.244*sin(t*1.6),.127*cos(3*t))
  checks.forEach((a,j)=>a.visible=t>at[fim?23:5]+.56+j*.51)
  pen.visible=fim
  pen.position.set(1.012,.07+.079*cos(t*2.61),.104)
  pen.scale.setScalar(.607);pen.rotation.set(.06,1.5*t,-.219+.072*sin(t*3),'ZXY')
  shot(.142*sin(t*1.42),.12+.34*aberto*(fim?0:1),fim?3.96+.24*sin(t*2):2.92+1.64*aberto+.65*tempo-.64*dado,V(0,-.051,-.26*aberto))
  if(fim)return {titulo:'RECEITA MÉDICA',sub:'E ACOMPANHAMENTO'}
  return {titulo:t>=at[8]?'COMO ASSIM?':tempo>.99?'FOME RELATADA':'ESTUDO CLÍNICO',sub:t<at[6]?'72 ADULTOS':'',pintar:c=>{
   if(t>=at[6]-.11&&t<at[7])tag(c,540,1211,'SEMANA '+max(1,Math.round(20*tempo)),'#ffe087',383,83)
   if(t>=at[7]-.06){
    tag(c,282,1250,'SEMAGLUTIDA','#dcafff',405,75)
    tag(c,777,1250,'PLACEBO','#86ffdb',327,75)
    if(dado>.87)tag(c,282,1161,'MENOS FOME','#ffe694',379,66)
   }
  }}
 }
}

function peso(s){
 const f=fundo(s),bal=group(s),azul=mat(0x178690),vidro=mat(0xe5f2f3)
 rb(bal,azul,3.11,3.26,.48,.189,0,0,0)
 rb(bal,vidro,3.02,3.16,.202,.091,0,0,.27)
 for(let side of [-1,1])rb(bal,mat(0x8ac2bd),.84,1.46,.08,.04,side*.688,-.621,.411)
 const visor=group(bal,0,.674,.434)
 cyl(visor,azul,.73,.145,0,0,0).rotation.x=PI/2
 cyl(visor,mat(0xfff8de),.665,.15,0,0,.009).rotation.x=PI/2
 for(let i=-7;i<=7;i++){
  let a=i*.198
  rb(visor,azul,.026,i%2?.091:.157,.021,.007,.534*sin(a),.534*cos(a),.103).rotation.z=-a
 }
 const ponteiro=group(visor)
 rb(ponteiro,mat(0xe94633),.059,.627,.03,.013,0,.21,.13)
 ball(ponteiro,azul,0,0,.149,.084)
 return(t,shot)=>{
  f(t)
  let k=passo(t,18,.41,3.51)
  ponteiro.rotation.z=-.86+1.122*k+.04*cos(t*22)
  bal.rotation.set(-.23+.17*k,.39*cos(t*1.398),-.13+.09*k)
  shot(.069,.158,4.89-1.57*k,V(0,.531*k,0))
  return {titulo:k>.5?'PESO CORPORAL':'AO LONGO DO TEMPO'}
 }
}
function cuidados(s){
 const f=fundo(s,true),a=estomago(s)
 return(t,shot)=>{
  f(t);const u=passo(t,21,-.35,1.79),alerta=passo(t,22,-.07,.23)
  shot(.116*cos(t*1.4),.118,3.97-.91*u+.56*alerta,V(.07,.04,.01))
  a.rotation.set(.097*cos(t*3),.357*sin(t*2),.047*sin(t*6))
  return {titulo:alerta?'DOR FORTE E PERSISTENTE':u>.4?'EFEITOS DIGESTIVOS':'SACIEDADE OU ENJOO?',sub:alerta?'ATENDIMENTO IMEDIATO':'',pintar:c=>{
   if(alerta){tag(c,532,925,'!','#ff7355',166+9*sin(6*t),165);return}
   for(let j=0;j<3;j++){
    const k=(j/3+t*.69)%1;c.save();c.lineWidth=11;c.lineCap='round';c.globalAlpha=sin(PI*k)*u;c.strokeStyle='#ffdc57'
    c.beginPath();c.moveTo(260,873+193*k);c.bezierCurveTo(431,746+193*k,600,1002+193*k,819,867+193*k);c.stroke();c.restore()
   }
  }}
 }
}
export const capa=['A CANETA','TIRA A FOME?',.94]
const mapa=[[0,mesa],[1,ritmo],[5,estudo],[6,ritmo],[7,estudo],[9,conversa],[10,intestino],[11,sinal],[12,receptores],[15,mesa],[16,sinal],[17,mesa],[18,peso],[19,conversa],[20,cuidados],[23,estudo]]
export const cortes=mapa.map(([n,fn])=>[n?at[n]-.054:0,fn])

