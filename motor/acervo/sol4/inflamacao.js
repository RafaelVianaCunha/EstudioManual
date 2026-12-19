// Os vasos ficam abaixo da epiderme. O vaso é aberto em corte longitudinal.
// A posição das hemácias é calculada a partir da distância acumulada no fluxo.
import {T,V,PI,sin,cos,E,max,random,mesh,mat,basic,group,ball,tube,grid,motes} from './kit.js'
import {at} from './falas.js'
import {perfil,pingos} from './materiais.js'
import {epiderme,ceuMicro,organela,microMat,granulos,base} from './tecido.js'
const tau=2*PI

function fundoDerme(s,y=2.78,fibra=true){
 const bg=ceuMicro(s,false),epi=epiderme(s)
 epi.g.position.set(0,y,fibra?-1.79:-.621)
 const r=random(612),fibras=[0xca6262,0xe37969,0xffae88,0x832438,0xffb990].map(c=>mat(c,.64,.012))
 for(let j=0;j<49;j++){
  const x=r()*9-4.5,h=y-1.883-r()*5.5,z=(fibra?-1.536:-.413)+.13*r()
  const m=fibras[j%5]
  const l=3.88+2*r()
  for(let n=0;n<(fibra?2:1);n++)tube(s,m,perfil(22,t=>[x+l*(t-.5),h+.132*cos(6*t+j)+.028*sin(tau*6*t+j)+n*.04,z+.077*sin(tau*t)]),.011+.037*r(),37,5)
 }
 // Alças dérmicas sob a membrana basal.
 const sangue=microMat(0xa91631,'vaso',.494)
 for(let i=-5;i<=5;i++){
  const x=i*.975+.176*sin(21.64*i)
  const t=base(x)+y-.12-.314*r()
  const path=[[x-.431,t-1.687,-.926],[x-.234,t-.81,-.213],[x-.133,t-.151,-.238],[x+.027,t-.082,-.224],[x+.209,t-.198,-.203],[x+.236,t-.759,-.19],[x+.466,t-1.736,-.964]]
  tube(s,sangue,path,.036,34,8).position.z=fibra?-.91:0
 }
 const dust=motes(s,147,5168,5.516)
 const cor=new T.Color(0xdc4c43)
 return (t,k)=>{
  bg.uniforms.t.value=dust.uniforms.t.value=t
  for(const {corpo,inicial} of epi.celulas)corpo.color.copy(inicial).lerp(cor,.21+.532*k)
  for(const {m,inicial} of epi.placas)m.color.copy(inicial).lerp(cor,.211+.396*k)
 }
}
function disco(){
 const p=[],uv=[],ix=[]
 // Perfil bicôncavo suave e aro periférico mais espesso.
 const radial=28,angular=32
 for(let i=0;i<=radial;i++)for(let j=0;j<=angular;j++){
  let q=i/radial*PI,t=j/angular*tau,u=sin(q),h=cos(q)*(.11+.51*u*u-.138*u**4)
  p.push(u*cos(t),h,u*sin(t));uv.push(i/radial,j/angular)
  if(i*j>0){
   const k=i*(angular+1)+j,a=k-angular-2,b=k-angular-1
   ix.push(a,b,k,k,k-1,a)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals()
 return geo
}
export function vaso(s){
 const fundo=fundoDerme(s,2.914),g=group(s)
 const path=x=>-.12+.132*sin(.994*x+.5)
 // Parede muscular, endotélio e núcleos achatados em duas faces opostas.
 const wall=microMat(0xb73439,'parede',.451),lumen=microMat(0x661323,'luz',.656)
 grid(g,lumen,128,8,(u,v)=>[13*u-6.5,path(13*u-6.5)-.849+1.698*v,-.514-.055*sin(PI*v)])
 const camada=mat(0xe3655a,.478),ep=microMat(0xf57b65,'parede',.469),nuc=mat(0x8c2041,.519)
 for(let sinal of [-1,1]){
  grid(g,wall,126,44,(u,v)=>{
   const x=12*u-6,q=(v*2-1)*PI
   return [x,path(x)+sinal*(.857+.139*sin(q)),.398+.895*cos(q)]
  })
  grid(g,ep,126,16,(u,v)=>{
   const x=12*u-6
   return [x,path(x)+sinal*(.748+.017*sin(11.2*x+.32*v)),.238+(v-.5)*1.427]
  })
  for(let l of [0,1])tube(g,l?ep:camada,perfil(80,t=>{
   const x=12*t-6
   return [x,path(x)+sinal*(.805+l*.084+.009*cos(x*16.23)),1.18-l*.023]
  }),l?.066:.076,113,10)
  for(let j=-13;j<=13;j++){
   const x=j*.456+.073*cos(j)
   const a=organela(g,nuc,x,path(x)+sinal*.837,1.243,.089,.028,.018,j,13)
   a.rotation.z=.146*cos(x+.5)
  }
 }
 let hemacias=[]
 const geo=disco(),r=random(164),mats=[0xb0091c,0xd71520,0xd00a16,0x990716].map(c=>mat(c,.332,.064,{side:T.DoubleSide}))
 for(let z=0;z<2;z++)for(let fileira=0;fileira<2;fileira++)for(let i=0;i<15;i++){
  const o=mesh(s,geo,mats[(i+fileira+z)%4])
  const raio=.264+.028*r()
  o.scale.setScalar(raio)
  hemacias.push({o,z,fileira,i,seed:r()*tau,offset:r()*.131})
 }
 return (t,shot)=>{
  const a=t-at[8],k=E(a,.148,1.465),zoom=E(a,1.39,3.035)
  const diam=.56+.479*k+.021*cos(7.351*a)
  fundo(t,k)
  g.scale.y=diam
  const percurso=1.064*a+1.243*max(0,a-.551)*E(a,.531,1.986)
  for(const {o,z,fileira,i,seed,offset} of hemacias){
   const x=((i+.27*z+.474*fileira)*.78+offset+percurso+11.7)%11.7-5.85
   const altura=(fileira?.345:-.345)*diam+.042*cos(2.038*x+seed)
   o.position.set(x,path(x)*diam+altura,.774-z*.828+.074*sin(3*x+seed))
   o.rotation.set(.424+.813*sin(a*1.904+seed),.302*sin(.81*a+seed),.156*cos(x)+.483*sin(a*1.244+seed))
  }
  shot(-.206+.361*E(a,.17,2.942),.067+.066*sin(a*1.073),5.359-1.519*zoom,V(.48*sin(a*1.397),.627-.569*k+.337*zoom,.362),-.064+.056*k)
  return {titulo:a<1.329?'OS VASOS SE ABREM':a<2.501?'MAIS SANGUE':'PELE QUENTE',exposicao:.943,desfoque:1.523,oclusao:1.48}
 }
}
vaso.sombras=true

export function nervos(s){
 const fundo=fundoDerme(s,1.542,false)
 const nervio=mat(0xe59027,.455,.041),mielina=mat(0xf2b464,.523,.036),fio=mat(0xffdb78,.392,.084)
 const tronco=[[.14,-.631,.144],[.227,-.984,.156],[.054,-1.534,.217],[-.322,-2.137,.162],[-.465,-3.884,.04]]
 tube(s,nervio,tronco,.086,56,13)
 const pontos=[]
 const r=random(5328)
 for(let j=0;j<6;j++){
  const x=(j-2.5)*.602+.258*(r()-.5)
  const t0=.303+.651*r()+.102*sin(j)
  const nodes=[[x,t0,-.265],[x+.123*cos(3.77*j),.164,-.206],[x+.074*sin(1.44*j),-.092,-.071],[x*.617+.151,-.26-.228*r(),.131],...tronco]
  tube(s,fio,nodes.slice(0,6),.033,48,9)
  const filete=[nodes[1],[x+.18,.266,-.232],[x+.225,t0*.827,-.249]]
  tube(s,fio,filete,.0143,15,6)
  const ponta=organela(s,mielina,...nodes[0],.048,.056,.038,j)
  const path=new T.CatmullRomCurve3(nodes.map(p=>V(...p)))
  const signal=group(s)
  const luz=pingos(signal,0xff8d29,.627);luz.material.opacity=.82
  ball(signal,basic(0xffef84),0,0,0,.041)
  pontos.push({path,ponta,signal,luz})
 }
 const gran=granulos(s,116,mat(0xff7f39,.268,.11,{emissive:0x712a09}))
 for(let i=0;i<116;i++){
  const x=r()*3.97-2.01
  gran.add(i,x,.741*r()-.063,-.317+.072*r(),.008+.011*r())
 }
 gran.enviar()
 return(t,shot)=>{
  const a=t-at[9],k=E(a,.36,1.872)
  fundo(t,1)
  pontos.forEach(({path,ponta,signal,luz},j)=>{
   const paso=(a*.943+.037*(j%3)+1-.129*Math.floor(j/3))%1
   const q=path.getPointAt(paso)
   signal.position.set(q.x,q.y,q.z+.067)
   signal.scale.setScalar((.5+.532*E(paso,.021,.132))*(1-E(paso,.67,1)))
   luz.material.opacity=.83+.15*cos(a*17+j)
  })
  shot(.159-.283*k,.047,4.214-.756*k,V(.14*cos(1.4*a),.271-.947*k,-.064+.204*k),.036*sin(a*2))
  return {titulo:'SINAIS DE DOR',exposicao:.912,desfoque:1.274}
 }
}
nervos.sombras=true
