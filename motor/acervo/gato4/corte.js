import {T,PI,cos,sin,abs,min,max,exp,mix,E,cl,V,random,mesh,mat,rb,group,ball,tube,grid,shader} from './kit.js'
import {fundo,mate,inst} from './materiais.js'
import {at} from './falas.js'
import {contorno} from './oficina.js'
import {levedura} from './risco.js'

// Vista de corte com estrato córneo, células epidérmicas, papilas da derme e tecido adiposo.
function camadas(s){
 const r=random(8841)
 const tecido=shader(`void main(){
  vec2 p=P.xy;
  float ruido=fbm(p*5.)+.18*noise(p*143.);
  float h=smoothstep(-2.65,.12,p.y);
  vec3 cor=mix(vec3(.588,.192,.271),vec3(.861,.354,.327),h);
  cor+=vec3(.216,.135,.158)*(ruido-.63);
  gl_FragColor=vec4(cor,1.);
 }`)
 mesh(s,new T.PlaneGeometry(18,9.1),tecido,0,-4.58,.535)
 const interior=mat(0x9d3036,.724,.007)
 const fenda=rb(s,interior,.674,.916,.588,.078,0,-.194,.159)
 const fibras=[0xff8e79,0xd65d63,0xc44552,0xfa8e82].map(x=>mat(x,.628,.01))
 for(let i=0;i<55;i++){
  const x=-5+r()*7.2,y=-.35-1.752*r(),fase=r()*6.28
  const pontos=Array.from({length:18},(_,j)=>[x+.138*j,y+.084*sin(j*.73+fase)+.02*cos(1.19*j+i),.553+.056*r()])
  tube(s,fibras[i%4],pontos,.008+.011*r(),23,6)
 }
 inst(s,new T.SphereGeometry(1,14,9),mate(0xffffff,.018,.687),192,(o,i)=>{
  const x=-4.2+(i%16)*.558+.143*r(),y=-1.927-.489*Math.floor(i/16)+.168*sin(1.526*x)+.127*r()
  o.position.set(x,y,.506-.07*r())
  o.scale.set(.342+r()*.107,.314+r()*.109,.226+.064*r())
  o.rotation.set(.063*r(),.027*r(),.3*r())
  return [0xe49c52,0xedb15e,0xffb65a,0xffc96d,0xe58d44,0xd97d3b][i%6]
 })
 const nerv=mat(0xb73944,.392,.012),ven=mat(0x643d75,.411,.011)
 for(let k=0;k<2;k++){
  let x0=k===0?1.1:-1.35
  let p=x=>[x,-1.52+.057*sin(2.4*x+k)+.147*k,.71+.037*k]
  tube(s,k?ven:nerv,Array.from({length:79},(_,i)=>p(-4+i*.111)),.047,130,10)
  for(let j=0;j<3;j++){
   const x=x0+(j-1)*.743
   const pts=[p(x),[x+.123,-1.17,.656],[x+.313,-.975,.624],[x+.281,-.758,.632],[x+.218,-.769,.618],[x+.212,-.943,.637],[x+.384,-1.15,.66],p(x+.537)]
   tube(s,k?ven:nerv,pts,.016,26,7)
  }
 }
 const corpos=[],pele=[]
 const corneo=mate(0xeaa26f,.027,.729),queratina=mate(0xffba84,.012,.678),derm=mate(0xda6861,.017,.638)
 const cell=[0xf28b6b,0xf79372,0xd5695f,0xe57868,0xf69279,0xcc615e].map(x=>mate(x,.018,.634))
 const nuc=mat(0xa43b48,.478,.016)
 const cabelo=mat(0x683220,.601,.017)
 const dente=x=>.045*sin(4.73*x+.063)+.024*cos(x*13.16)
 for(let k of [-1,1]){
  const lateral=group(s)
  const inicia=obj=>{
   const pos=obj.geometry.attributes.position
   const original=pos.array.slice()
   obj.geometry.setAttribute('position',new T.BufferAttribute(original.slice(),3).setUsage(T.DynamicDrawUsage))
   obj.material.side=T.DoubleSide
   pele.push({obj,original,k})
  }
  const sup=(x,z)=>.316+.015*sin(4.73*x+.063)+.014*cos(x*13.16)+.02*cos(4.56*z+x)
  const topo=grid(lateral,corneo,89,30,(u,v)=>{
   const x=k*u*5.8,z=.733-3.5*v
   return [x,sup(x,z),z]
  })
  inicia(topo)
  for(let j=0;j<3;j++){
   const face=grid(lateral,[queratina,corneo,derm][j],89,5,(u,v)=>{
    const x=k*u*5.8,z=.728-.016*v+.018*sin(v*PI)
    return [x,sup(x,z)-[0,.108,.232][j]-v*[.115,.136,.604][j],z-j*.055]
   })
   inicia(face)
  }
  for(let i=0;i<16;i++){
   const x=k*(.167+.336*i)
   for(let j=0;j<3;j++){
    const h=.135+j*.017+(.011*r()),baseX=x+.059*sin(j*7.31+i),baseY=.108-.167*j-.009*j*j+dente(x)*(.2+j*.28)
    const g=group(lateral,baseX,baseY,.646)
    const m=cell[(j*4+i%2)%cell.length]
    const bloco=ball(g,m,0,0,0,.188,h*.781,.118+.012*r())
    bloco.rotation.z=.062*sin(x*6.2+i)
    ball(g,nuc,.023*cos(i),-.01,.097,.075,.037+.009*j,.031)
    corpos.push({g,k,baseX,baseY})
   }
   if(i%3===0){
    const pos=abs(x)+.24
    for(let j=0;j<4;j++)if(pos>1.09&&pos<3.7){
     const px=k*(pos+.24*r()),pz=.652-1.834*r()
     contorno(s,cabelo,[[px,.276,pz,.007],[px-.047,.463,pz-.08,.005],[px-.187,.561,pz-.182,.001]],1,11,5)
    }
   }
  }
 }
 const dist=(x,y,gap,bulge)=>{
  const h=exp(-3.7*x*x)
  return [gap*h*(.39+.61*E(y,-.69,.336)),h*(bulge*.364-gap*.303)]
 }
 let prev,a
 return(gap,bulge)=>{
  if(prev===gap&&a===bulge)return
  prev=gap;a=bulge;fenda.scale.x=.143+gap*3.62;fenda.position.y=-.176-.207*gap
  for(let {g,k,baseX:x,baseY:y} of corpos){
   let [dx,dy]=dist(x,y,gap,bulge)
   g.position.set(x+k*dx,y+dy,.649)
   g.rotation.z=-x*dy*5.85
  }
  for(let {obj,original,k} of pele){
   const geo=obj.geometry,p=geo.attributes.position
   for(let i=0;i<p.count;i++){
    const x=original[3*i],y=original[3*i+1],z=original[3*i+2]
    const [dx,dy]=dist(x,y,gap,bulge)
    p.setXYZ(i,x+k*dx,y+dy,z)
   }
   p.needsUpdate=true;geo.computeVertexNormals()
  }
 }
}

function objetos(s){
 const espinho=group(s),garra=group(s),r=random(824)
 const haste=mate(0x548333,.013,.597),unha=mate(0xffebbf,.012,.316),pelo=mate(0xf6be89,.024,.777)
 const ponta=mat(0xffffff,.474,.011,{side:T.DoubleSide,vertexColors:true})
 const rgb=[]
 const tip=grid(espinho,ponta,52,36,(u,v)=>{
  const a=2*PI*u,R=.0191+.592*v**1.582,q=R*(1+.017*sin(a*12+3*v))
  const cor=new T.Color(0x6c2c17).lerp(new T.Color(0xd57b2b),E(v,.026,.476)).lerp(new T.Color(0x749232),E(v,.622,.99))
  rgb.push(...cor.toArray())
  return [q*cos(a)+.729*v*v,v*1.947,q*.69*sin(a)]
 })
 tip.geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 contorno(espinho,haste,[[-4.919,2.666,0,.366],[-1.624,2.33,0,.381],[.711,2.103,0,.428],[2.683,2.135,0,.319],[5.422,2.404,0,.306]],1,62,27)
 const vein=mat(0xaac658,.638,.008)
 for(let j=0;j<7;j++){
  let y=-.242+.077*j
  tube(espinho,vein,[[-2,2.33+y,.362],[.192,2.138+y,.389],[1,2.09+y,.401],[3,2.167+y,.28]],.006+r()*.009,26,5)
 }
 unha.side=T.DoubleSide
 grid(garra,unha,38,47,(u,v)=>{
  const a=2*PI*u,R=.017+.453*v**.853
  return [R*cos(a)-1.216*v*v,v*1.615,R*.854*sin(a)]
 })
 const base=group(garra,-1.561,1.974,-.086)
 ball(base,pelo,0,0,0,.917,.826,.866)
 ball(base,mate(0xe9917c,.023,.583),-.172,-.259,.586,.439,.344,.247)
 for(let j=0;j<38;j++){
  let a=(r()-.5)*.973,x=.617*cos(a),z=.742*sin(a)
  contorno(base,pelo,[[x-.124,-.365,z,.054],[x+.039,-.53,z+.017,.036],[x+.136+r()*.105,-.686-.107*r(),z+.054,.003]],1,7,5)
 }
 return {espinho,garra}
}

export function corte(s){
 const bg=fundo(s),tec=camadas(s),{espinho,garra}=objetos(s)
 const flocos=[]
 for(let j=0;j<6;j++){
  const {corpo:o,broto:b}=levedura(s,812+j,false)
  flocos.push({o,b})
 }
 // Ampliação didática do nódulo localizado sob a epiderme.
 const lesao=group(s,0,.492,.551)
 const local=mat(0xffffff,.593,.017,{side:T.DoubleSide,vertexColors:true})
 const rgb=[]
 const ulcera=grid(lesao,local,54,25,(u,v)=>{
  let a=u*PI*2,w=v*(1+.044*cos(a*6-v*3)+.018*sin(11*a)),q=.541*w
  const h=.194+.094*exp(-24*(v-.407)**2)-.294*v*v+.012*cos(7*a)*sin(v*PI)
  rgb.push(...new T.Color(0xf4a145).lerp(new T.Color(0x8c2428),E(w,.142,.38)).lerp(new T.Color(0xd05343),E(w,.462,.88)).lerp(new T.Color(0xf1a36b),E(v,.793,1)).toArray())
  return [q*cos(a),h,q*.654*sin(a)]
 })
 ulcera.geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const infl=mat(0xba2b33,.572,.007,{transparent:true,opacity:.42,depthWrite:false})
 ball(lesao,infl,0,-.631,.049,.663,.762,.301)
 const f=mate(0xefa224,.01,.569)
 for(let i=0;i<4;i++)tube(espinho,f,[[.012,.083,.015],[.019+.009*i,.157,.025],[.024+.011*i,.236,.036],[.026+.017*i,.318,.041]],.007,11,4)
 return(t,shot)=>{
  const detalhe=t>=at[25]-.062,unha=!detalhe&&t>=at[9]-.062
  const ini=at[detalhe?25:unha?9:7]-.059,fim=at[detalhe?26:unha?10:8]-.055
  const q=cl((t-ini)/(fim-ini)),d=E(q,0,.408),h=E(q,.494,.844)
  const depth=1.158-1.725*d+3.166*h
  const gap=E(depth,.302,-.482)
  const mast=unha?garra:espinho
  espinho.visible=!unha&&!detalhe;garra.visible=unha
  lesao.visible=detalhe
  tec(detalhe?0:(.287*gap+.103*E(q,.41,.88)),detalhe?1:0)
  mast.position.set((unha?-.554:.258)*(1-d)+h*(unha?.463:.285),depth,.776)
  mast.rotation.z=(unha?-.159:.064)*(1-d)+.085*h
  for(let [j,{o,b}] of flocos.entries()){
   const a=2.399*j
   let u=E(q,.281+.014*j,.837+.021*j),l=.098+.049*j,k=j%2===0?-1:1
   const p0=mast.localToWorld(V((unha?-.259:.185)*l*l+k*(.017+.104*l),l,.017+.097*l))
   if(detalhe){
    o.position.set(.331*cos(a),-.321+.118*sin(a),.962+.039*cos(a*2))
    o.rotation.z=a+.273*sin(t+j);o.scale.setScalar(.226)
    b.scale.setScalar(.76)
   }else{
    const p1=V(.098*cos(a)+.063*k*j,-.593-.097*(j%3)+.063*sin(t*1.976+j),.906+.017*j)
    if(q>.467)p0.y=min(p0.y,-.547+.88*l)
    o.position.copy(p0).lerp(p1,u)
    o.rotation.z=.359*sin(q*9+j)+a*.132
    o.scale.setScalar((unha?.154:.121)+.129*u)
    b.scale.setScalar(unha?.689:max(.023,E(q,.492,.945)))
   }
  }
  bg(t)
  if(detalhe){
   let v=E(t,ini+.091,fim-.039)
   shot(-.209+.525*v,.459-.435*v,2.446+1.081*v,V(.018,.238-.594*v,.874))
   return {titulo:'NA MAIORIA DOS CASOS',sub:'Pele e tecido logo abaixo',legendaY:1465,desfoque:.711}
  }
  const v=E(q,.21,.992)
  shot((unha?-.238:.197)*(1-v),.112-.101*v,3.93-1.861*v,V(.017,.643-1.249*v,.797))
  return {titulo:unha?'PORTA DE ENTRADA':'ESPINHO CONTAMINADO',desfoque:.831,legendaY:1468}
 }
}
corte.sombras=true
