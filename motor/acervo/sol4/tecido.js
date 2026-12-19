// Corte ampliado da epiderme. As paredes das células se encontram em
// fronteiras de Voronoi suavizadas. O estrato córneo não tem núcleos.
import {T,V,PI,cos,sin,abs,exp,min,max,sqrt,mix,E,random,mesh,mat,basic,group,ball,tube,grid,shader,motes} from './kit.js'
import {fundo,perfil,trama,pingos} from './materiais.js'
import {at} from './falas.js'
const cor=x=>new T.Color(x),tau=2*PI
const curva=x=>.092*sin(1.84*x-.416)+.031*sin(3.097*x+1.07)
export const teto=x=>1.593+curva(x)
export const base=x=>-1.536+curva(x)
const norm3=(x,y,z)=>sqrt(x*x+y*y+z*z)

export function microMat(color,opcao='celula',brilho=.509){
 const m=mat(color,brilho,.033,{bumpMap:trama(),bumpScale:opcao==='nucleo'?.019:.0087,side:T.DoubleSide})
 m.onBeforeCompile=q=>{
   q.vertexShader='varying vec3 ponto;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nponto=position;')
   q.fragmentShader='varying vec3 ponto;\n'+q.fragmentShader.replace('#include <color_fragment>',`
   vec2 uv2=ponto.xy+ponto.z*vec2(.26,.39);
   float h1=texture2D(bumpMap,uv2*.016).r;
   float h2=texture2D(bumpMap,uv2*.136).r;
   float h3=texture2D(bumpMap,uv2*.393).r;
   float cont=1.-abs(normalize(vNormal).z);
   float soma=(h1-.5)*.75+(h2-.5)*1.12+(h3-.5)*.89;
   diffuseColor.rgb*=vec3(1.+soma*.561,1.+soma*.914,1.+soma*.851);
   diffuseColor.rgb+=vec3(.302,.121,.081)*cont*cont;
   `).replace('#include <opaque_fragment>',`
   outgoingLight+=vec3(.154,.045,.011)*pow(max(0.,1.-abs(dot(normalize(normal),normalize(vViewPosition)))),2.3);
   #include <opaque_fragment>`)
 }
 return m
}
export function organela(g,m,x,y,z,r,a,b,seed=0,n=24){
 let geo=new T.SphereGeometry(1,n,Math.floor(2*n/3)),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i)
  let k=1+.062*sin(X*4.7+Y*3.2+seed)*cos(Z*4.1+seed*.7)+.027*sin(X*8.1+Z*6.8+Y*5.3+seed)
  p.setXYZ(i,r*X*k,a*Y*k,b*Z*k)
 }
 geo.computeVertexNormals()
 return mesh(g,geo,m,x,y,z)
}
export function granulos(g,n,m=mat(0x8e3924,.498),det=1){
 const ob=new T.InstancedMesh(new T.IcosahedronGeometry(1,det),m,n)
 ob.frustumCulled=false
 g.add(ob)
 const tmp=new T.Object3D()
 return {ob,add(i,x,y,z,r,h=r,d=r,a=0,col=null){
  tmp.position.set(x,y,z);tmp.scale.set(r,h,d);tmp.rotation.set(.18*sin(i),.322*cos(i*3),a)
  tmp.updateMatrix()
  ob.setMatrixAt(i,tmp.matrix)
  if(col)ob.setColorAt(i,col)
 },enviar(count=n){
  ob.count=count;ob.instanceMatrix.needsUpdate=true
  if(ob.instanceColor)ob.instanceColor.needsUpdate=true
 }}
}
export function ceuMicro(s,escuro=false){
 const bg=fundo(s,`void main(){
  vec2 v=(tex-vec2(.512,.608))*vec2(1.,1.8);
  vec3 a=mix(vec3(.042,.106,.263),vec3(.125,.747,.846),exp(-2.3*dot(v,v)));
  float k=fbm(tex*vec2(4.,7.)+vec2(.019,.014)*t);
  a+=vec3(.246,.248,.193)*k;
  vec3 deep=mix(vec3(.175,.034,.113),vec3(.806,.268,.233),exp(-3.*dot(v,v)))+vec3(.24,.091,.109)*k;
  a=mix(a,deep,mode);
  gl_FragColor=vec4(a,1.);
 }`)
 bg.uniforms.mode.value=escuro?1:0
 return bg
}
// Partição convexa por meias-planícies, com uma fileira externa de reserva.
function recorta(poly,x,y,w){
 const res=[]
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length]
  const u=a[0]*x+a[1]*y-w,v=b[0]*x+b[1]*y-w
  if(u<0)res.push(a)
  if((u<0)!==(v<0))res.push([mix(a[0],b[0],u/(u-v)),mix(a[1],b[1],u/(u-v))])
 }
 return res
}
function lamela(cell,g,m,plano){
 const {x,y,poly,seed}=cell
 const pts=[]
 for(let i=0;i<poly.length;i++){
  const a=poly[(i+poly.length-1)%poly.length],b=poly[i],c=poly[(i+1)%poly.length]
  const start=b.map((v,j)=>mix(v,a[j],.224)),end=b.map((v,j)=>mix(v,c[j],.224))
  for(let l=0;l<=4;l++){
   const t=l/4
   pts.push(b.map((v,j)=>start[j]*(1-t)*(1-t)+v*2*t*(1-t)+end[j]*t*t))
  }
 }
 // Centro abaulado na face de corte, membrana arredondada na periferia.
 const levels=plano?[[.0001,.118],[.57,.116],[.88,.095],[.985,.064],[1,-.033],[.985,-.72],[.8,-1.322],[.001,-1.337]]:
 [[.0001,.183],[.33,.174],[.58,.158],[.765,.133],[.89,.095],[.958,.055],[.987,-.014],[.999,-.204],[.971,-.684],[.845,-1.005],[.001,-1.015]]
 const pos=[],uv=[],ix=[]
 for(let k=0;k<levels.length;k++){
  const [f,z]=levels[k]
  for(let j=0;j<pts.length;j++){
   const X=mix(x,pts[j][0],f),Y=mix(y,pts[j][1],f)
   const dia=plano?.013:.021
   pos.push(X,Y+curva(X)+.013*sin(6.24*X+2*Y+z),z+dia*cos(7.34*X+3.32*Y+seed)*sin(5.13*Y+1.36*X))
   uv.push(X*.91,Y*.81+z*.35)
   if(k){
    const i=k*pts.length+j,l=k*pts.length+(j+1)%pts.length
    ix.push(i-pts.length,i,l,i-pts.length,l,l-pts.length)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals()
 return mesh(g,geo,m)
}
export function epiderme(s,{pigmento=false,nucleo=true}={}){
 const g=group(s),rnd=random(2532),centros=[],celulas=[],placas=[]
 const rows=[[-1.14,.8],[-.367,.93],[.423,.963],[1.007,1.147]]
 for(let j=0;j<4;j++)for(let i=-7;i<=7;i++){
  const [y,w]=rows[j]
  const x=i*w+(j%2?w*.467:0)+(rnd()-.5)*.134
  centros.push({i,j,x,y:y+(rnd()-.5)*(j===2?.128:.071),seed:rnd()*33})
 }
 const matNuc=microMat(0x842656,'nucleo',.359),capsula=microMat(0x522350,'nucleo',.33)
 const motas=granulos(g,5300,mat(0xf9e0cd,.586,0),0),speck=granulos(g,2100,mat(0xf4dcc4,.417,.021),1)
 let ct=0,nt=0
 for(const c of centros){
  const {x,y,j,i}=c
  if(abs(x)>5.013)continue
  let poly=[[-6,-1.545],[6,-1.545],[6,1.248],[-6,1.248]]
  for(const d of centros)if(c!==d){
   let dx=d.x-x,dy=d.y-y
   if(abs(dx)+abs(dy)>2.49)continue
   poly=recorta(poly,dx,dy,(dx*(x+d.x)+dy*(y+d.y))/2)
  }
  c.poly=poly
  const med=colorEtapa(j,rnd)
  const corpo=microMat(med)
  const ob=lamela(c,g,corpo,false)
  const cy=y+curva(x)-.012
  const raio=j===3?.172:j===0?.16:.193
  const ry=j===3?.082:j===0?.203:.151
  const foco=pigmento&&j===0&&i===0
  if(nucleo&&!foco){
   const core=organela(g,j===0?capsula:matNuc,x,cy,.153,raio,ry,.103,c.seed,30)
   for(let a=0;a<21;a++){
    let t=rnd()*tau,r=sqrt(rnd())*.861,v=a>1?.005+.008*rnd():.021+.014*rnd()
    speck.add(nt++,x+cos(t)*raio*r,cy+sin(t)*ry*r,.159+.099*sqrt(1-r*r),v,v*.85,v*.63,t,cor(a<2?0x53184b:a%3===0?0xf79e9e:0xae4b7e))
   }
  }
  for(let a=0;a<91;a++){
   let t=rnd()*tau,v=.23+rnd()*.698
   const dx=.431*cos(t)*v,dy=sin(t)*v*(j===3?.194:.348)
   if((dx/raio)**2+(dy/ry)**2<1.34)continue
   const r=.004+.014*rnd()
   motas.add(ct++,x+dx,cy+dy,.196-.089*v*v,r*(a%11?1:2.5),r,r*.562,t,cor(a%5?0xe09866:0xffcca8))
  }
  celulas.push({...c,cy,ob,corpo,inicial:corpo.color.clone()})
 }
 motas.enviar(ct);speck.enviar(nt)
 for(let j=0;j<3;j++)for(let i=-6;i<=6;i++){
  const width=.953+.037*sin(i+2*j),x=.956*i+j*.36-.36,y=1.312+j*.113
  if(abs(x)>5.48)continue
  const poly=[[x-.504,y-.067],[x+.463,y-.071],[x+.525,y+.028],[x+.44,y+.066],[x-.455,y+.061],[x-.516,y+.018]]
  const m=microMat([0xd68955,0xecaa73,0xf4bd87][j],'estrato',.688)
  let a=lamela({x,y,poly,seed:i*2.81},g,m,true)
  placas.push({a,m,x,y,inicial:m.color.clone()})
 }
 // Matriz atrás das faces de corte. Evita mostrar o céu entre as junções.
 grid(g,microMat(0x994137,'estroma',.64),98,10,(u,v)=>[12*u-6,-3.19+4.66*v+curva(12*u-6),-1.053])
 // Lâmina basal e as primeiras fibras da derme.
 const md=microMat(0xa33846,'derme',.725)
 grid(g,md,90,10,(u,v)=>{let x=u*14-7;return [x,base(x)-11+11*v,-.141+.034*sin(14*v+3.8*x)]})
 tube(g,mat(0xe28c78,.522),perfil(87,t=>[13*t-6.5,base(13*t-6.5)-.052,.038]),.052,127,8)
 for(let j=0;j<41;j++){
  const x=rnd()*10-5,y=-1.85-rnd()*3.883
  const m=mat([0xd76061,0xcf5260,0x932d45,0xe07869][j%4],.638)
  tube(g,m,perfil(22,t=>[x+7.61*t-3.82,y+.117*cos(6*t+j)+.039*sin(29*t+j)+.11*cos(j*2.677)*(t-.5),-.043+.053*sin(11*t)-.338*(1-E(t,0,.17)+E(t,.78,1))]),.013+rnd()*.023,30,5)
 }
 function colorEtapa(j,rnd){
  let m=cor([0xc75e56,0xd9755b,0xe88f69,0xf0a170][j])
  return m.multiplyScalar(.888+.206*rnd())
 }
 return {g,celulas,placas,md}
}
export function feixe(s,raio=1){
 const g=group(s),core=group(g),flama=pingos(g,0xff963b,.584*raio)
 const m=shader(`void main(){
  float u=abs(tex.x-.5)*2.,v=tex.y,dist=abs(u*.976);
  float l=pow(1.-min(1.,dist),4.)+1.24*exp(-pow(dist*10.,2.));
  float beam=.65+.27*cos(41.*v+11.*t);
  vec3 c=mix(vec3(.644,.272,1.),vec3(1.,.893,.659),1.-smoothstep(.019,.29,dist));
  gl_FragColor=vec4(c,min(1.,l)*(.72+.28*beam)*mode*smoothstep(1.,.61,v));
 }`.replace('smoothstep(1.,.61,v)','(1.-smoothstep(.61,1.,v))'),{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 grid(core,m,1,16,(u,v)=>[(u-.5)*(.335+v*.331)*raio,v*5.711*raio,0])
 const estrella=basic(0xfff3b5,{transparent:true,depthWrite:false})
 const punto=ball(g,estrella,0,0,0,.038*raio,.065*raio,.032*raio)
 return (x,y,z,angle,intensity,t,impact=0)=>{
  g.visible=intensity>.003
  if(!g.visible)return
  g.position.set(x,y,z);g.rotation.z=angle
  m.uniforms.t.value=t;m.uniforms.mode.value=intensity
  flama.material.opacity=intensity*(.68+impact)
  flama.scale.setScalar(raio*(.6+impact*.42));estrella.opacity=intensity
 }
}
export function camada(s){
 const bg=ceuMicro(s),{celulas,placas,md}=epiderme(s)
 const rays=Array.from({length:7},()=>feixe(s,1.269))
 const dust=motes(s,94,65,6.362)
 const fluido=group(s)
 const branco=mat(0xffedd3,.247,.048,{side:T.DoubleSide})
 const creme=grid(fluido,branco,90,25,(u,v)=>{
  const x=(u-.5)*6.683,a=(v*2-1)*PI,envolve=.034+.963*sin(PI*u)**.572
  return [x,teto(x)+(.11+.133*sin(a))*envolve,.016+cos(a)*.571*envolve]
 })
 const geom=creme.geometry,backup=geom.attributes.position.clone()
 const esferas=granulos(s,67,mat(0xffeac2,.347),1)
 return (t,shot)=>{
  const cosmetico=t>=at[23]-.144
  const dt=t-(cosmetico?at[23]:at[7]),k=E(dt,.09,cosmetico?2.083:1.564)
  const zoom=cosmetico?E(dt,.203,2.084)-.65*E(dt,2.35,4.35):E(dt,.106,1.251)
  const apos=cosmetico?E(dt,2.04,3.46):E(dt,1.586,2.741)
  bg.uniforms.t.value=dust.uniforms.t.value=t
  for(let j=0;j<rays.length;j++){
   let tempo=(dt+.49+(6-j)*.13)*.913,fr=tempo-Math.floor(tempo)
   let px=.749*(j-3),nivel=(j%3===1?.431:.923)+.072*cos(j*6.391)
   let altura=3.393*(1-E(fr,0,.799))
   const x=px+altura*.13
   const energia=cosmetico?0:(1-E(dt,1.696,2.496))*(1-E(fr,.825,.998))
   rays[j](x,altura+nivel,.378,-.125,energia,t+j,fr>.653?sin(PI*(fr-.653)/.347):0)
  }
  const alvo=cor(0xed4036)
  for(const {corpo,inicial,x,j} of celulas){
   const atinge=E(dt,.299+.184*(3-j)+.086*sin(13.4*x),1.817+.142*(3-j)+.053*x)
   corpo.color.copy(inicial).lerp(alvo,cosmetico?0:.451*atinge)
   corpo.emissive.setRGB(cosmetico?0:.123*atinge*(1-apos),0,0)
  }
  md.color.set(cosmetico?0xae4c46:0xa33846).lerp(cor(0xdf3538),cosmetico?0:.883*apos)
  for(const {x,y,m,inicial} of placas){
   const mudou=E(dt,.833+.315*abs(x)+.49*(1.53-y),2.19+.218*abs(x))
   m.color.copy(inicial).lerp(cosmetico?cor(0x905031):cor(0xf7795b),mudou*(cosmetico?.961:.589))
  }
  fluido.visible=esferas.ob.visible=cosmetico&&dt<2.37
  if(cosmetico&&dt<2.37){
   const expande=.094+.91*E(dt,-.362,1.074),funde=E(dt,.741,2.357)
   for(let i=0;i<backup.count;i++){
    const p=backup.getX(i),x=p*expande
    geom.attributes.position.setXYZ(i,x,teto(x)+(backup.getY(i)-teto(p))*(1.734-.834*expande)*(1-funde)-.043*funde,backup.getZ(i))
   }
   geom.attributes.position.needsUpdate=true;geom.computeVertexNormals()
   for(let i=0;i<67;i++){
    const x=(i-33)*.077*expande,r=.006+.011*abs(cos(i*3.1))
    esferas.add(i,x,teto(x)+.047-.232*E(dt,.17+.008*i,1.365+.006*i),.163,r*(1-funde))
   }
   esferas.enviar(67)
  }
  const ancho=cosmetico?4.852-2.63*zoom:5.53-1.602*zoom-.263*apos
  shot(cosmetico?-.189+.27*zoom:.137-.22*k,.154-.147*k+.053*apos,ancho,V(.226*sin(1.19*dt),cosmetico?1.091+.321*zoom:.98+.071*zoom-1.138*apos,.088),-.044+.066*k)
  return {titulo:cosmetico?dt<1.194?'COR NA SUPERFÍCIE':dt<2.651?'HORAS DEPOIS':'COR TEMPORÁRIA':dt<1.379?'RAIOS UV':'EPIDERME',sub:cosmetico&&dt>3.67?'SEM PROTEÇÃO':'',desfoque:1.36,exposicao:.901,oclusao:1.17}
 }
}
camada.sombras=true

// O corpo do melanócito está na fileira basal. Os trajetos dos grânulos
// representam a transferência, sem atribuir um único mecanismo de passagem.
export function melanocito(s){
 const bg=ceuMicro(s),{celulas,placas}=epiderme(s,{pigmento:true})
 const dust=motes(s,76,125,7.1)
 const corpo=microMat(0xa33d18,'celula',.4),nucleo=microMat(0x582f52,'nucleo',.337)
 const origem=celulas.find(q=>q.i===0&&q.j===0)
 let x0=origem.x,y0=origem.cy
 organela(s,corpo,x0,y0,.168,.51,.411,.204,3.55,48)
 organela(s,nucleo,x0-.023,y0-.053,.344,.206,.195,.12,1.5,36)
 const cromatina=granulos(s,24,mat(0x89384e,.38))
 let r=random(51521)
 for(let i=0;i<24;i++){
  const a=2.39996*i,b=.176*sqrt(r())
  cromatina.add(i,x0+.95*b*cos(a)-.023,y0-.053+b*sin(a),.349+.12*sqrt(1-(b/.187)**2),i?.008+r()*.015:.041)
 }
 cromatina.enviar()
 const ramos=[],destinos=[]
 for(let k of [-1,1])for(let j=0;j<3;j++){
  const end=celulas.find(q=>q.j===(j===2?1:2)&&q.i===(j===2?(k===1?1:-2):j===0?0:k))
  const path=[[x0+k*.091,y0+.034,.234],[x0+k*.304,y0+.121,.284]]
  if(j===0)path.push([k*.355,-.675,.231],[k*.148,-.397,.241],[k*.091,-.066,.224],[k*.379,.244,.259],[k*.332,.614,.229],[end.x+k*.171,end.cy+.18,.218])
  if(j===1)path.push([k*.523,-.758,.245],[k*.901,-.543,.226],[k*.972,-.175,.217],[k*1.334,.044,.234],[k*1.437,.417,.236],[end.x+k*.233,end.cy+.222,.225])
  if(j===2)path.push([k*.626,-.872,.243],[k*1.008,-.795,.23],[k*1.375,-.726,.256],[k*1.813,-.527,.247],[k*1.827,-.218,.222],[end.x+k*.21,end.cy+.173,.224])
  const pts=new T.CatmullRomCurve3(path.map(u=>V(...u)))
  const tangent=pts.computeFrenetFrames(52,false)
  grid(s,corpo,52,12,(u,v)=>{
   const q=pts.getPointAt(u),a=2*PI*v,j=Math.round(u*52)
   const rr=.042+.079*(1-u)**2+.008*cos(31*u)+.019*E(u,.84,1)
   return q.addScaledVector(tangent.normals[j],cos(a)*rr).addScaledVector(tangent.binormals[j],sin(a)*rr).toArray()
  })
  organela(s,corpo,...pts.getPoint(1).toArray(),.066,.072,.054,1.357)
  ramos.push(pts)
  for(let i=0;i<14;i++){
   let a=.318+i*.201+(.5-r())*.263,b=.216+r()*.075
   destinos.push({x:end.x+b*cos(a),y:end.cy+.87*b*sin(a),j,origen:pts.getPoint(1),t:r()})
  }
 }
 const capsulas=granulos(s,226,mat(0x3b180b,.363,.23),2)
 const sol=[feixe(s,.83),feixe(s,.86),feixe(s,1.14)]
 return (t,shot)=>{
  const a=t-at[12],move=E(a,.11,1.726),pula=E(t,at[13]-.035,at[14]-.16)
  bg.uniforms.t.value=dust.uniforms.t.value=t
  let n=0
  for(let i=0;i<3;i++)sol[i]((i-1)*1.216,2.921-2.478*E(a,-.26+i*.067,.459+i*.081),.415,-.174,1-E(a,.426,.991),t+i)
  for(let i=0;i<ramos.length;i++){
   const path=ramos[i]
   for(let j=0;j<9;j++){
    const f=(1+(j+i*.236)/9+a*.571)%1
    const p=path.getPointAt(f),rr=.034*(.3+.7*move)*E(f,.02,.123)
    capsulas.add(n++,p.x,p.y,p.z+.065+.049*(1-f),rr,.727*rr,rr,sin(i+j+t))
   }
  }
  for(let i=0;i<destinos.length;i++){
   const {x,y,j,origen:q,t:ph}=destinos[i],k=E(a,.901+ph*1.54,1.648+ph*1.74)
   let rr=.039*(.61+ph*.463)*k
   capsulas.add(n++,mix(q.x,x,k),mix(q.y,y,k),.276+.031*sin(i),rr,rr*.68,rr*.859,ph*4.822)
  }
  for(let i=0;i<43;i++){
   const p=i*2.4,h=.292+.077*abs(cos(i*1.013))
   capsulas.add(n++,x0+h*cos(p),y0+.81*h*sin(p),.325+.017*sin(i),.025+.007*sin(i*2+t),.021,.024,p)
  }
  capsulas.enviar(n)
  for(const {corpo,inicial,x} of celulas)corpo.color.copy(inicial).lerp(cor(0xa14523),.317*move)
  for(const {m,inicial} of placas)m.color.copy(inicial).lerp(cor(0xb67342),.411*move)
  shot(-.093+.21*move-.253*pula,.063-.032*move,5.443-1.806*move-1.736*pula,V(.034+.099*sin(a*1.7),.33-1.097*move+1.217*pula,.166+.087*move),.038*sin(a*1.9))
  return {titulo:a<1.281?'MELANÓCITO':a<2.687?'MELANINA':'PARA ONDE VAI?',desfoque:1.23,oclusao:1.546,exposicao:.888}
 }
}
melanocito.sombras=true
