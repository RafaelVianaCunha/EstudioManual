import {T,V,PI,abs,cos,sin,exp,min,max,sqrt,mix,E,cl,random,mesh,mat,basic,rb,group,ball,tube,grid,shader,screen,cyl,back,motes,rod} from './kit.js'
import {at} from './falas.js'
import {mar} from './cenas.js'
const cremeCor=0xfff0c9,blue=0x11365b,aqua=0x43dcc9,red=0xeb3942,orange=0xff9e2c
const off=mat(cremeCor,.55),goma=mat(blue,.47)
export function rotulo(g,palavra,x,y,z,w,h,color='#fffadc',depth=false){
 let can=document.createElement('canvas');can.width=700;can.height=Math.ceil(700*h/w)
 let c=can.getContext('2d')
 c.font='900 '+can.height*.91+'px "Avenir Next"';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(palavra,350,can.height*.539,686)
 let map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace
 return mesh(g,new T.PlaneGeometry(w,h),basic(0xffffff,{map,transparent:true,depthWrite:depth}),x,y,z)
}
function mostrador(g,raio,transp=false){
 const hub=group(g)
 const cor=c=>transp?mat(c,.3,.05,{transparent:true,depthWrite:false}):mat(c)
 const aro=cor(blue),face=cor(cremeCor),rubi=cor(red)
 cyl(hub,aro,.97,.208,0,0,0).rotation.x=PI/2
 cyl(hub,face,.853,.225,0,0,0).rotation.x=PI/2
 for(let i=0;i<12;i++){
  const a=i*PI/6
  rb(hub,aro,.045,i%3?.095:.163,.046,.012,.742*sin(a),.742*cos(a),.122).rotation.z=-a
 }
 let hour=group(hub),minute=group(hub)
 rb(hour,aro,.104,.521,.051,.021,0,.194,.196)
 rb(minute,rubi,.053,.71,.041,.018,0,.256,.243)
 ball(hub,aro,0,0,.277,.087)
 hour.rotation.z=-.637;minute.rotation.z=-2.1
 hub.scale.setScalar(raio)
 return {hub,hour,minute}
}
export function relogio(parent){
 const g=group(parent)
 const m=mat(0xf66328,.47,.1,{transparent:true,depthWrite:false,side:T.DoubleSide})
 grid(g,m,99,13,(u,v)=>[(v-.5)*.682,.604*sin(2*PI*u),.511*cos(2*PI*u)])
 const {hub}=mostrador(g,.422,true);hub.position.z=.499;hub.rotation.z=PI/2
 return g
}
export function turno(s){
 const bg=mar(s)
 const g=group(s)
 const alca=mat(0xbe5036,.78),lona=mat(0xe53542,.68)
 for(const k of [-1,1]) {
   tube(g,alca,[[k*.9,.31,-.06],[k*.98,.86,.13],[k*.73,1.35,.03],[k*.41,1.11,.07],[k*.38,.27,.064]],.075)
 }
 rb(g,lona,2.66,1.595,1.269,.256,0,-.208,0)
 for(let i=-1;i<=1;i++)rb(g,off,2.66,.183,1.291,.083,0,-.215+i*.367,0)
 const lentes=group(g,1.01,.62,.842)
 for(let k of [-1,1]){
  const a=ball(lentes,mat(0xffd239),k*.428,0,.002,.419,.375,.106)
  ball(lentes,mat(0x18395a,.12,.26),k*.428,.004,.06,.372,.333,.076)
  tube(lentes,mat(0x7789a0),[[k*.665,.125,.139],[k*.5,.178,.154],[k*.401,.195,.173]],.018,9,4)
  tube(lentes,mat(0xffd239),[[k*.82,.099,.018],[k*.855,.121,-.342],[k*.814,.117,-.595]],.044)
 }
 tube(lentes,mat(0xffd239),[[-.138,.092,.039],[0,.15,.057],[.138,.092,.039]],.056)
 lentes.rotation.z=-.314
 const {hub,minute,hour}=mostrador(s,.942)
 const sombra=mesh(s,new T.PlaneGeometry(20,30),basic(0x142040,{transparent:true,opacity:.09}),0,0,2)
 hub.position.set(-.777,.472,2.45)
 for(let i=0;i<66;i++){
   const v=random(632+i)
   ball(s,basic(0xfefacc),v()*9-4.5,v()*3+1.7,-3,.017+v()*.029)
 }
 return(t,shot)=>{
  let a=E(t,at[7]+.291,at[8]-.21)
  bg.uniforms.t.value=t
  g.rotation.set(.18+.068*sin(3*t),-.374+.68*a,.072+.053*sin(3*t))
  g.position.set(.07+.43*a,-.16+.18*sin(3*t),0)
  hub.position.x=-1.308+.41*a
  minute.rotation.z=-PI*(.11+12*a);hour.rotation.z=-PI*(1+.997*a)
  sombra.material.opacity=.06+.824*a
  shot(.014,.024,5.36-1.4*a,V(-.252*a,.29,.34+1.04*a))
  return {titulo:a>.72?'À NOITE':'SAINDO DA PRAIA'}
 }
}
export function tecidoNovo(s){
 const bg=back(s,0x7f5696,0x261c51),root=group(s)
 const skin=shader(`void main(){
 float n=fbm(L.xy*5.+L.z)+.2*noise(L.xy*156.);
 vec3 c=mix(vec3(.91,.52,.32),vec3(1.,.18,.10),smoothstep(.06,.96,.78-.116*L.x+.26*sin(3.*L.y)));
 float l=dot(normalize(N),normalize(vec3(-.3,.77,.76)));
 gl_FragColor=vec4((c+.193*(n-.62))*(.65+.45*l),1.);
 }`)
 ball(root,skin,0,-1.881,0,6.79,2.111,3.94)
 const cloth=group(root)
 const textil=shader(`void main(){
 float tile=smoothstep(.025,.041,abs(fract(L.x*.76+.223)-.311)-.127);
 vec3 a=mix(vec3(.996,.875,.632),vec3(.034,.68,.728),tile);
 float n=.83+.1*sin(L.x*94.)+.09*sin(L.z*71.);
 gl_FragColor=vec4(a*n*(.9+.3*dot(normalize(N),normalize(vec3(.5,.81,1.)))),1.);
 }`,{side:T.DoubleSide})
 const cr=mat(0xfde8ad)
 for(let j=0;j<2;j++){
  grid(cloth,textil,123,48,(u,v)=>{let x=u*8-4;return [x,.279*x*x+.027*sin(5*x)+.34*v*(j?1:.2),1.022-v*(j?.062:2.47)]})
 }
 for(let j=0;j<2;j++){
  const pts=Array.from({length:58},(_,i)=>{let x=(i-29)*.124;return [x,.28*x*x+.027*sin(5*x)+.045+j*.202,1.042]})
  tube(cloth,cr,pts,.029,100)
 }
 const pulse=[]
 for(let i=0;i<3;i++){
  let m=basic(0xffea52,{transparent:true,depthWrite:false})
  let a=mesh(root,new T.TorusGeometry(1,.034,10,58),m,0,.224,0);a.rotation.x=PI*.491;pulse.push(a)
 }
 return (t,shot)=>{
  const a=t-at[8],v=E(a,.084,1.486)
  root.rotation.z=.104*sin(1.23*a)-.064
  cloth.position.set(.15*cos(5*a),.294+1.58*(1-v)+.021*sin(5*a),.268*cos(3.6*a))
  bg.uniforms.t.value=t
  pulse.forEach((o,i)=>{let g=(a*.873+.33333*i+2)%1;o.scale.setScalar(.28+1.327*g);o.material.opacity=v*(1-g);o.position.y=.238-.12*g;o.visible=v>.52})
  shot(.294-.451*E(a,0,4.5),.315+.11*v,5.05-1.83*v+.67*sin(a*1.67),V(0,-.072,.51))
  return {titulo:t<at[9]?'ATÉ A CAMISETA':'O QUE MUDOU?',sub:t<at[9]?'INCOMODA':''}
 }
}
function brilho(s,x,y,z,r){
 let q=group(s,x,y,z)
 ;[.32,.66,1].forEach((a,i)=>ball(q,basic(i?0xff8d11:0xfffb91,{transparent:true,depthWrite:false,opacity:[.91,.33,.106][i],blending:T.AdditiveBlending}),0,0,0,a*r))
 return q
}
function raio(s,x,y,angle,h=3){
 const q=group(s,x,y,.973)
 ;[.037,.098,.17].forEach((r,i)=>cyl(q,basic(i?0xff930b:0xffee82,{transparent:true,depthWrite:false,opacity:[1,.34,.19][i]}),r,h,0,h/2,0))
 cyl(q,basic(0xffcc19),.14,.225,0,.027,0,0).rotation.y=.08
 q.rotation.z=angle
 return q
}
export function cutanea(s){
 let bg=back(s,0x7df4ff,0x0a5576),camadas=[],superficie=[],r=random(86)
 const c=mat(0xcf4c52),nuc=mat(0xa32855),p=mat(0xf5875b)
 rb(s,mat(0xd9624c,.74),17,9,1.37,.193,0,-4.72,-.374)
 for(let k=0;k<3;k++)for(let j=-5;j<=5;j++){
  let x=j*.891+(k%2?.44:0),y=.125-.771*k+.035*cos(x*2)
  let m=mat([0xffbb84,0xeb9165,0xd9654e][k],.564)
  rb(s,m,.907,.781,.94,.228,x,y,0)
  let core=ball(s,nuc,x,y,.446,.182,.159,.131)
  camadas.push({m,k,x,core})
 }
 for(let k=0;k<3;k++)for(let i=-6;i<=6;i++){
  let x=i*.749+(k%2?.37:0)
  let q=rb(s,mat(0xffcb90,.69),.876,.163,1.162,.077,x,.569+.143*k+.047*sin(2*x),0)
  superficie.push(q)
 }
 const rays=[]
 for(let j=-2;j<=2;j++)rays.push(raio(s,j*.88,1.51,-.184,3.2))
 let cremeBlob=group(s)
 for(let i=-18;i<=18;i++)ball(cremeBlob,off,i*.166,.97+.046*sin(i*.332),0,.167,.126+(1-abs(i/18))*.14,.522)
 const deep=new T.Color(0xb46d42),burn=new T.Color(0xf3473e)
 return (t,shot)=>{
   bg.uniforms.t.value=t
   const efeito=t>=at[36],age=efeito?t-at[38]:t-at[10],k=E(age,.21,2.481),react=E(age,2.473,4.442)
   cremeBlob.visible=efeito
   cremeBlob.scale.x=.031+1.14*E(age,-.37,1.513)
   cremeBlob.scale.y=1-.64*E(age,1.5,2.55)
   cremeBlob.position.y=1-cremeBlob.scale.y
   cremeBlob.visible=efeito&&age<2.56
   rays.forEach((q,i)=>{q.position.y=3.821-3.69*E(age,.16+i*.192,1.57+i*.164)+.145*sin(t*5+i);q.visible=!efeito;q.scale.setScalar(1-E(age,2.38,3.148))})
   for(const {m,x,k:row,core} of camadas){
    let e=E(age,1.07+.45*row+.138*x,3+.414*row+.127*x)
    m.color.set([0xffbb84,0xeb9165,0xd9654e][row]).lerp(burn,efeito?0:e*.856)
    core.scale.x=.182+(efeito?0:.018*sin(t*6)*e)
   }
   for(const q of superficie)q.material.color.set(0xffcb90).lerp(efeito?deep:burn,.95*E(age,1.15+.317*abs(q.position.x),3.51+.211*abs(q.position.x)))
   shot(.08*sin(age*1.1),.033+.024*cos(age),6.33-2.25*k+1.095*react,V(.361*sin(age*1.4),.29+.46*k-1.11*react+.281*sin(age*1.3),.072))
   return efeito?{titulo:age<3.71?'SÓ NA SUPERFÍCIE':'A COR NÃO PROTEGE',sub:age<3.71?'':'USE PROTETOR'}:{titulo:age<2.043?'RADIAÇÃO UV':'EPIDERME',sub:t>=at[11]?'REAÇÃO DA PELE':''}
 }
}
export function ardor(s){
 const bg=back(s,0xff715b,0x7b2036),main=group(s),gold=mat(0xffc513,.402),h=mat(0xff947a)
 for(let j=-4;j<=4;j++)rb(s,h,.935,.75,1,.26,j*.931,1.386+.08*sin(j),-.13)
 let dots=[]
 for(let i=0;i<6;i++){
   let x=(i-2.5)*.81
   const sp=[[x,1.134,0],[x-.087,.652,.111],[x*.69,.061,.272],[.06,-.383,.24],[0,-1.338,.191],[.34,-2.892,.052]]
   tube(main,gold,sp,.049,48)
   ball(main,gold,x,1.132,0,.074)
   let arc=new T.CatmullRomCurve3(sp.map(q=>V(...q)))
   dots.push([brilho(main,x,1,0,.337),arc])
 }
 const b=motes(s,86,812,5.6)
 return(t,shot)=>{
   const a=t-at[14]
   for(let [i,[o,c]] of dots.entries()){let f=(a*.82+.129*i+2)%1;o.position.copy(c.getPoint(f));o.position.z+=.074}
   bg.uniforms.t.value=t;b.uniforms.t.value=t
   shot(-.22+.357*E(a,0,2.481),.022,5.63-1.81*E(a,0,2.241),V(.04,.58-1.017*E(a,.492,2.619),.14))
   return {titulo:'ARDÊNCIA',sub:'SINAIS DE DOR'}
 }
}
export function pigmentos(s){
 const bg=back(s,0xff934d,0x863447),dust=motes(s,130,88,7)
 const rows=[],cells=[],skin=mat(0xf8b282,.44,.058,{transparent:true,opacity:.69,depthWrite:false})
 const u=mat(0x91366e,.414,.044,{transparent:true,opacity:.76,depthWrite:false}),brown=mat(0x653021),core=mat(0x31cfc8)
 const energia=mat(0xeba943,.41)
 let shade=mat(0xdf5357,.47),shade2=mat(0xfff8de,.51),beach=[],raios=[]
 const rand=random(2113)
 for(let j=-2;j<=2;j++){
  const a=group(s,2.25*j,.09*sin(j),-.11*abs(j))
  rb(a,skin,2.225,2.363,1.556,.55,0,0,-.47)
  let hub=group(a,0,-.167,.247)
  ball(hub,u,0,0,0,.552,.482,.433)
  for(let k=0;k<2;k++){
   let pts=[]
   for(let q=0;q<=38;q++){
    const a=q*.354+PI*k,h=q/38-.5
    const v=[.11*cos(a)+.53*h,.11*sin(a)*.219+.646*h,.11*sin(a)+.131]
    pts.push(v)
    if(q%3===0)tube(hub,off,[v,[.53*h,.646*h,.131]],.008,4,5)
   }
   tube(hub,k===1?core:energia,pts,.019,54,6)
  }
  cells.push([hub,a])
  for(let n=0;n<26;n++){
   const p=.238+2.665*(n%13)/12,rad=.68+.041*rand()+Math.floor(n/13)*.167
   let q=ball(a,brown,0,0,.45,.076)
   rows.push({q,p,rad,t:rand(),j})
  }
  let umbrella=group(a,0,.48,.86)
  for(let i=0;i<10;i++){
   let b=grid(umbrella,i%2?shade:shade2,10,12,(u,v)=>{
    let x=(i+v)*PI/5
    return [u*.91*cos(x),.45-.429*u*u-.06*(u**4)*sin(v*PI),u*.91*sin(x)]})
   b.material.side=T.DoubleSide
  }
  ball(umbrella,off,0,.46,0,.057)
  cyl(umbrella,off,.025,.785,0,.061,0)
  beach.push(umbrella)
  for(let k=0;k<3;k++)raios.push([raio(s,j*2.25+.289*(k-1),1.96,-.035,2),j,k])
 }
 return (t,shot)=>{
  const x=t-at[20]
  let para=E(t,at[22]-.072,at[22]+.645)-E(t,at[23]-.28,at[23]+.411)
  const v=E(t,at[23]-.262,at[23]+.671)-E(t,at[24]-.321,at[24]+.316)
  let sun=E(t,at[24]-.145,at[24]+.574)-E(t,at[25]-.46,at[25]+.114)
  const zoom=E(t,at[25]-.18,at[26]+.824)+.79*E(t,at[26]+1.3,at[27])
  bg.uniforms.t.value=t;dust.uniforms.t.value=t
  rows.forEach(({q,p,rad,t:dt,j})=>{
    let w=E(x,.07+dt*2.47,1.816+dt*2.773)
    q.position.x=rad*cos(p)+(.572+sin(24*dt))*(1-w)+.018*cos(x*3+9*dt)
    q.position.y=rad*sin(p)-.124-(1-w)*1.7+.016*sin(x*4+9*dt)
    q.scale.setScalar((.071+.012*sin(3*x+dt))*(1-.675*para))
  })
  beach.forEach((o,i)=>{o.scale.setScalar(max(.0001,para));o.rotation.set(.23,.412*x,.025*cos(x*4+i))})
  raios.forEach(([q,i,k])=>{
   let a=(x*1.03+.362*k+1)%1
   q.visible=sun>.01
   q.position.y=mix(2.521,k===2?.07:.823,E(a,0,.71))
   q.scale.setScalar(sun*(1-E(a,.61,.995)))
  })
  let scale=E(x,0,3.37)
  cells.forEach(([h,a],i)=>{h.rotation.y=.148*sin(t*2.13+i);h.position.z=.121+.181*v+.206*zoom})
  shot(.086*sin(t)-.097*zoom,.061*cos(t*1.53),6.37+.39*cos(x*1.7)-1.09*scale+1.66*para-2.759*v+.018*sun-2.341*zoom,V(.613*sin(x*.906)*(1-zoom*.47)*(1-.798*v),.16-.17*v-.18*zoom,.194+.27*zoom))
  return x<1.784?{titulo:'PARA ONDE VAI?'}:t<at[22]?{titulo:'SOBRE O NÚCLEO'}:t<at[23]?{titulo:'GUARDA-SÓIS?'}:t<at[24]?{titulo:'NÚCLEO',sub:'DNA'}:t<at[25]?{titulo:'PROTEÇÃO PARCIAL'}:{}
 }
}
export function helice(s){
 const bg=back(s,0x6c5898,0x29162e),dust=motes(s,110,939,6)
 const d=group(s)
 let bridge=[],strands=[]
 for(let side=0;side<2;side++){
   const m=mat(side?0x29c7d4:0xff9273,.39,.12)
   let ps=[]
   for(let i=-40;i<=40;i++){
    let y=i*.254,t=i*2*PI/10.43+PI*side
    const v=V(.976*cos(t),y,.976*sin(t))
    ps.push(v.toArray())
    let b=ball(d,m,...v.toArray(),.095)
    strands.push(b)
    const mid=V(.017*cos(t),y,.017*sin(t)),p=mat([0x6ee8db,0xffbe46,0xff8abc,0x9f9aff][(i+side+40)%4],.43)
    const q=cyl(d,p,.066,1,0,0,0)
    rod(q,v,mid)
    if(side===0&&(i===0||i===1||i===10||i===11||i===-9||i===-10))bridge.push([q,p,p.color.clone(),i,brilho(d,...v.toArray(),.637)])
   }
   tube(d,m,ps,.085,397,12)
 }
 const mark=new T.TorusGeometry(.482,.042,12,48)
 const hazard=mesh(s,mark,basic(0xffec84),.41,.072,1.55)
 let inj=raio(s,.451,2.81,-.19,3.58)
 return (t,shot)=>{
  let age=t-at[27],hit=E(t,at[28]+.141,at[28]+.921)
  let k=E(t,at[29]-.183,at[29]+2.3)
  bg.uniforms.t.value=t;dust.uniforms.t.value=t
  d.rotation.y=.68*sin(age*1.079)
  d.rotation.z=-.675+.31*sin(age*.719)
  const flash=E(t,at[28]+.782,at[28]+1.374)*(1-E(t,at[29]-.13,at[29]+.53))
  hazard.visible=flash>.001
  hazard.scale.setScalar(flash*(1+.146*sin(age*8)))
  const p=V(.965,0,.193).applyEuler(d.rotation)
  hazard.position.set(p.x,p.y,1.38)
  inj.position.set(p.x,p.y+2.781*(1-hit),1.21)
  inj.scale.setScalar(E(age,.678,1.534)*(1-E(t,at[28]+.989,at[28]+1.492)))
  bridge.forEach(([q,m,c,i,f])=>{
   let g=abs(i)<=1?hit:E(k,.22,.741)
   m.color.copy(c).lerp(new T.Color(0xff0d2c),g)
   m.emissive.setRGB(.21*g,0,0)
   f.scale.setScalar(g*(.67+.23*cos(t*9)))
  })
  shot(.142*cos(t),.026,4.78-1.835*hit+3.176*k,V(.53*flash,0,.881*flash),.09)
  return t<at[28]?{titulo:'DENTRO DO NÚCLEO'}:t<at[29]+1.923?{titulo:'DANO AO DNA'}:{titulo:'CÂNCER DE PELE',sub:'RISCO MAIOR'}
 }
}
function tubo(s,creme=false){
 const g=group(s),m=mat(creme?0xc45828:orange,.414),cor=mat(creme?0xffac54:0x117d9d)
 // Embalagem genérica
 rb(g,m,1.685,2.786,.826,.321,0,0,0)
 rb(g,cor,1.264,.444,.838,.138,0,-1.477,.014)
 rb(g,cor,1.149,.422,.083,.042,0,-.701,.419)
 rb(g,off,1.58,.096,.12,.045,0,1.245,0)
 for(let i=0;i<12;i++)rb(g,off,.061,.208,.053,.024,.416*sin(i*.524),.503+.416*cos(i*.524),.432).rotation.z=-i*.524
 ball(g,off,0,.51,.42,.261,.261,.061)
 rotulo(g,creme?'CREME':'FPS 30+',0,-.694,.474,1.031,.316,creme?'#541f16':'#fff9d0')
 rotulo(g,creme?'AUTOBRONZEADOR':'UVA + UVB',0,-.259,.466,1.394,.245,creme?'#fff9da':'#152741')
 return g
}
export function creme(s){
 const bg=back(s,0xfec061,0x592451)
 const bottle=tubo(s,true)
 const g=group(s)
 grid(g,mat(0xe49a68,.628),36,70,(u,v)=>[9*u-4.5,sin(2*PI*v)*.559,cos(v*2*PI)*.539])
 for(let i=0;i<2;i++){
  let a=cyl(g,mat(i?0xffbfd5:0xc93069),.61,.417,-2.27+i*.398,0,0);a.rotation.z=PI*.5
 }
 g.rotation.z=.285
 g.position.set(0,0,-.633)
 const line=group(g)
 for(let i=-16;i<=16;i++){
  let t=i*.087,r=.087+.055*sin(t*5)+.071*(1-t*t*.466)
  ball(line,off,t,.171*sin(t*3),.508,r,r,.101)
 }
 return(t,shot)=>{
  let a=t-at[36],rise=E(a,.748,1.736)
  bg.uniforms.t.value=t
  bottle.position.set(-.224+.39*rise,-6.12+6.326*rise,.327);bottle.rotation.set(.082,.29*sin(t*2),-.27+.17*cos(t*3))
  g.position.y=.357-1.263*rise
  line.scale.setScalar(.021+.928*E(a,.106,.89))
  shot(.111*cos(t),.03,4.204+.956*rise,V(.102,.02,.021))
  return {titulo:rise>.52?'AUTOBRONZEADOR':'O SEGREDO'}
 }
}
export function frascoSol(s){
 const bg=mar(s),q=tubo(s,false),m=mostrador(s,1.087)
 const drop=[]
 for(let i=0;i<34;i++){
  let j=i*2.409
  drop.push(ball(s,mat(0x29beed,.107,.47,{transparent:true,opacity:.833}),1.41*sin(j),1.41*cos(j),.89,.119))
 }
 return (t,shot)=>{
  let a=t-at[41],e=E(t,at[42]-.233,at[42]+.468)
  bg.uniforms.t.value=t
  q.rotation.set(.02,.254*sin(t*2.148),-.129+.097*cos(a*2.014))
  q.position.x=-1.29*e
  m.hub.position.set(1.179+.11*sin(2*t),-.08+.18*cos(t*2),0)
  m.hub.scale.setScalar(1.034*e)
  m.hour.rotation.z=-.452-1.046*E(t,at[42]+.16,at[42]+1.541);m.minute.rotation.z=-.085-4*PI*E(t,at[42]+.16,at[42]+1.52)
  for(let [i,o] of drop.entries()){
   let k=((t*1.02+i*.24)%1)
   o.position.set((i%17-8)*.418,2.85-k*5.21,-.67+.19*cos(i*3))
   o.scale.set(.067,.152,.066).multiplyScalar(E(t,at[42]+1.314,at[42]+2.103))
  }
  shot(.041*sin(t),.06,4.418-.34*E(a,1,2)+1.707*e+.09*sin(t*2),V(0,0,.2))
  return {titulo:e>.4?'REAPLIQUE':'AMPLO ESPECTRO',sub:e>.4?(t<at[42]+1.72?'A CADA 2 HORAS':'ÁGUA OU SUOR'):'FPS 30 OU MAIS'}
 }
}
