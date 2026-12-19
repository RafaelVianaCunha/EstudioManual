import {T,PI,cos,sin,abs,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,rb,group,ball,tube,cyl,grid,shader} from './kit.js'
import {fundo,mate,inst,aro,ladrilho,torneado,etiqueta} from './materiais.js'
import {at} from './falas.js'

// Os mesmos quatro pontos controlam a malha da pele, a sombra, o relevo e o percurso do coletor.
const locais=[-1.45,-.61,.39,1.37]
const curva=x=>.366*sin(2.214*(x+.931))+.051*sin(3.6*x+.57)
const raio=x=>.876+.059*x+.043*sin(x*.82)-.059*exp(-((x+2.35)**2)*4)+.07*exp(-((x+3.056)**2)*6)
const pt=(x,a,r=0)=>[x,(raio(x)+r)*sin(a),(raio(x)+r)*cos(a)]
const pre=`
uniform float risco,aberto,traco,ponta;
uniform vec4 nos;
float cx(int i){return i==0?-1.45:i==1?-.61:i==2?.39:1.37;}
float cy(float x){return .366*sin(2.214*(x+.931))+.051*sin(3.6*x+.57);}
vec2 no(int j){float x=cx(j);return vec2(x,cy(x));}
float tamanho(int j){return (j==0?.224:j==1?.183:j==2?.165:.158);}
float altura(vec2 p){
 float r=0.;
 for(int i=0;i<4;i++){
   vec2 d=p-no(i);
   d.y*=.961;
   float R=tamanho(i),q=dot(d,d)/(R*R),h=exp(-1.23*q);
   r+=nos[i]*R*.758*h;
   if(i==0)r+=nos.x*mode*(.054*exp(-4.88*(q-.42)*(q-.42))-.187*exp(-5.8*q));
 }
 return r;
}
`
function pele(g){
 const m=shader(`
 void main(){
  vec2 p=vec2(L.x,atan(L.y,L.z));
  vec2 f=p*vec2(1.,.954);
  vec2 a=f+vec2(.015,.036)*fbm(f*11.);
  float dots=fbm(f*111.);
  float grain=noise(f*286.);
  float mottle=fbm(f*11.);
  vec2 q=a*23.;
  vec2 i=floor(q);vec2 v=fract(q)-.5;
  v-=.39*(vec2(h2(i),h2(i+11.7))-.5);
  float pores=(1.-smoothstep(.044,.194,length(v)))*(.18+.82*h2(i*17.));
  float shade=.115*(dots-.5)+.043*(grain-.5)+.096*(mottle-.46)-.081*pores;
  float veins=abs(sin(a.x*2.66+a.y*6.85+2.35*fbm(a*3.)));
  vec3 color=vec3(.878,.558,.371)+shade;
  color=mix(color,vec3(.49,.399,.369),.086*(1.-smoothstep(.008,.36,veins))*(1.-smoothstep(-.27,1.,a.y)));
  float distancia=abs(p.y-cy(p.x));
  float brilho=(1.-smoothstep(.021,.128,distancia))*.58;
  float line=(1.-smoothstep(.014,.029,distancia));
  float trecho=smoothstep(0.,.149,traco)*(1.-smoothstep(1.29,1.65,abs(p.x)))*(1.-smoothstep(traco*3.62-1.83,traco*3.62-1.47,p.x));
  color=mix(color,vec3(.047,.631,.643),trecho*brilho);
  color=mix(color,vec3(.205,.998,.889),trecho*line);
  float sheen=0.;
  for(int j=0;j<4;j++){
   vec2 d=p-no(j);
   float radius=tamanho(j);
   float w=nos[j],q=length(d*vec2(1.,.972))/radius+.224*(mottle-.5)+.093*(dots-.5);
   float heat=w*(1.-smoothstep(.57,2.22,q));
   color=mix(color,vec3(.853,.235,.235)+shade,heat*.85);
   color=mix(color,vec3(.683,.128,.145)+shade*1.78,w*(1.-smoothstep(.223,1.14,q))*.95);
   color+=vec3(.12,.067,.05)*w*(1.-smoothstep(.09,.51,q));
   sheen+=w*(1.-smoothstep(.32,1.29,q));
   if(j==0){
    float erosion=q+.046*sin(d.x*84.+34.*d.y)+.083*sin(52.*d.y+18.*d.x);
    float wound=mode*w;
    color=mix(color,vec3(.478,.095,.129)+shade*1.25,wound*(1.-smoothstep(.613,.813,erosion)));
    color=mix(color,vec3(.773,.219,.182)+shade*1.88,wound*(1.-smoothstep(.334,.561,erosion)));
    color=mix(color,vec3(.94,.582,.282)+shade*1.78,wound*(1.-smoothstep(.181,.39,erosion))*.91);
   }
  }
  vec2 d=p-no(0);
  float l=dot(d,vec2(.77,-.638));
  float k=dot(d,vec2(.638,.77))-.027*sin(l*9.)-.012*sin(22.*l+.12);
  float scratch=risco*(1.-smoothstep(ponta-.065,ponta,l))*(1.-smoothstep(.378,.54,abs(l)))*smoothstep(-.48,-.264,l);
  float ds=abs(k)+.009*(dots-.5);
  color=mix(color,vec3(.893,.249,.208)+shade,.67*scratch*(1.-smoothstep(.007,.154,ds)));
  color=mix(color,vec3(.542,.075,.073)+shade,scratch*(1.-smoothstep(.022,.043,ds)));
  color=mix(color,vec3(.982,.277,.151)+shade,.91*scratch*(1.-smoothstep(.003,.014,ds)));
  color+=scratch*.125*(1.-smoothstep(.001,.012,abs(k-.039)));
  vec3 n=normalize(N+.095*vec3((dots-.5)*1.34,grain-.5,0.));
  vec3 eye=normalize(D),lamp=normalize(vec3(-.56,.62,.706)),warm=normalize(vec3(.71,.38,-.45));
  float rim=pow(1.-sat(dot(n,eye)),2.7);
  float gloss=pow(sat(dot(normalize(lamp+eye),n)),29.)*(.068+.268*sheen);
  color=color*(.777+.334*dot(lamp,n))+.273*vec3(1.,.64,.41)*sat(dot(n,warm));
  color+=vec3(.284,.379,.406)*rim+vec3(1.,.875,.684)*gloss;
  float start=-3.15+aberto*6.62;
  float window=smoothstep(0.,.083,aberto)*(1.-smoothstep(start-.31,start+.18,p.x))*(1.-smoothstep(.525,.957,abs(p.y)));
  float alpha=1.-.967*window;
  gl_FragColor=vec4(color,alpha);
 }`,{
  uniforms:{risco:{value:1},aberto:{value:0},traco:{value:0},ponta:{value:1},nos:{value:new T.Vector4()}},
  transparent:true,depthWrite:false,pre,
  vert:`
   float theta=atan(position.y,position.z);
   vec2 q=vec2(position.x,theta);
   float h=altura(q);
   p.yz+=normalize(position.yz)*h;
   float ns=.0045;
   float dx=(altura(q+vec2(ns,0.))-altura(q-vec2(ns,0.)))/(2.*ns);
   float dy=(altura(q+vec2(0.,ns))-altura(q-vec2(0.,ns)))/(2.*ns*length(position.yz));
   n=normalize(n-vec3(dx,dy*cos(theta),-dy*sin(theta)));`
 })
 const skin=grid(g,m,352,156,(u,v)=>{
  const x=u*2-1,a=v*2-1
  return pt(3.22*x+5.1*x**11,1.64*a+(PI-1.64)*a**5)
 })
 skin.renderOrder=6
 const r=random(124622),hairs=group(g)
 const hair=mat(0x5f2e1a,.72,.01,{transparent:true,depthWrite:false,opacity:.39})
 let vp=[],ix=[]
 for(let i=0;i<434;i++){
  let x=r()*7-3.6,a=r()*3.52-1.741
  if(locais.some(q=>(x-q)**2+(a-curva(q))**2<.098))continue
  let len=.075+r()*.109,k=.04*(.1+r()),slope=r()*.094-.01
  for(let j=0;j<=7;j++){
   let u=j/7,h=k*(1-(1-u)**4),w=.0041*(1-u*u),b=a+slope*u+.031*sin(PI*u)
   let n=vp.length/3
   vp.push(...pt(x-len*u,b-w,h),...pt(x-len*u,b+w,h))
   if(j>0)ix.push(n-2,n-1,n,n+1,n,n-1)
  }
 }
 const hg=new T.BufferGeometry()
 hg.setAttribute('position',new T.Float32BufferAttribute(vp,3));hg.setIndex(ix);hg.computeVertexNormals()
 hair.side=T.DoubleSide
 mesh(hairs,hg,hair).renderOrder=7
 const manga=group(g,3.08)
 manga.rotation.z=-PI/2
 const pano=mate(0x245474,.045,.79),linha=mat(0x89b5b8,.78)
 torneado(manga,pano,[[.002,-.01],[1.096,-.01],[1.147,.02],[1.16,.13],[1.127,.179],[1.15,.23],[1.166,.34],[1.19,.49],[1.135,.53],[1.242,.79],[1.29,1.3],[1.43,4.5]])
 for(let y of [.066,.112,.398,.456])aro(manga,linha,0,y,0,y<.25?1.16:1.182,.011)
 return (nos,risco=0,ferida=0,abrir=0,traco=0,ponta=1)=>{
  const u=m.uniforms
  u.ponta.value=ponta;u.traco.value=traco;u.risco.value=risco;u.mode.value=ferida;u.aberto.value=abrir;u.nos.value.set(...nos)
  hair.opacity=.371*(1-E(abrir,.03,.44))
  hairs.visible=hair.opacity>.004
 }
}

// O vaso acompanha o mesmo arco usado no shader. As ramificações menores drenam em direção ao coletor.
function sistema(g){
 const a=group(g),r=random(1349)
 const path=x=>pt(x,curva(x),-.279)
 const bg=shader(`void main(){
  vec2 q=vec2(L.x,atan(L.y,L.z));
  float n=fbm(q*9.);
  gl_FragColor=vec4(vec3(.447,.098,.181)+vec3(.22,.105,.069)*n,1.);
 }`)
 grid(a,bg,98,29,(u,v)=>pt(10*u-5,(v-.5)*PI,-.428))
 const branch=mat(0x19bcad,.42,.012,{transparent:true,opacity:.74,depthWrite:false})
 const wall=mat(0x17cebd,.29,.013,{transparent:true,opacity:.34,depthWrite:false})
 const agua=mat(0x19a9b7,.22,.03,{transparent:true,opacity:.34,depthWrite:false})
 const flow=[],ori=mat(0xe3fadc,.24,.02,{emissive:0x6bffff,emissiveIntensity:.52})
 const pathpts=Array.from({length:107},(_,j)=>path(-4.56+j*9.12/106))
 tube(a,agua,pathpts,.124,238,18).renderOrder=1
 tube(a,wall,pathpts,.142,238,18).renderOrder=3
 const linha=mat(0x9afce0,.35,.03,{transparent:true,opacity:.63,depthWrite:false})
 for(let k of [-1,1]){
  tube(a,linha,pathpts.map(([x,y,z])=>[x,y+.119*k,z+.058]),.0113,208,6).renderOrder=4
 }
 for(let j=-7;j<=7;j++){
  const x=.495*j,k=j%2===0?-1:1,u=curva(x)
  const p=[path(x),pt(x-.134,u+.19*k,-.26),pt(x-.362,u+.408*k,-.235),pt(x-.664,u+.69*k,-.203),pt(x-.79,u+.909*k,-.241)]
  tube(a,branch,p,.045,26,12).renderOrder=2
  for(let h of [2,3]){
   const dir=h===2?1:-1
   tube(a,branch,[p[h],pt(x-.458+dir*.194,u+.586*k,-.238),pt(x-.532+dir*.293,u+.73*k,-.179)],.021,16,7).renderOrder=2
  }
  for(let l=0;l<2;l++)flow.push([new T.CatmullRomCurve3(p.map(q=>V(...q))),ball(a,ori,0,0,0,.025),l*.5])
 }
 // Estroma e fibras em profundidade.
 inst(a,new T.IcosahedronGeometry(1,1),mat(0xffc2b8,.55,.01),356,(o,i)=>{
  const x=-4.8+r()*9.6,ang=(i%11-5)*.21+r()*.119,h=.081+.031*r()
  o.position.set(...pt(x,ang,-.446))
  o.scale.set(.126+r()*.149,h,.082)
  o.rotation.set(-ang,.11*sin(x+ang),-.21+.42*r())
  return [0x983545,0xc55056,0xaa3949,0x9c4651][i%4]
 })
 const fibra=mat(0xf2866c,.62,.005)
 for(let k=0;k<21;k++){
  const x=-4+r()*7.3,a0=r()*2-1
  tube(a,fibra,Array.from({length:12},(_,i)=>pt(x+i*.192,a0+.115*sin(i*.84+k),-.373)),.012,23,5)
 }
 const stream=[],white=mat(0xc1fdff,.35,.05),azul=mat(0x35e6fa,.28,.02)
 for(let j=0;j<39;j++)stream.push(ball(a,j%3?azul:white,0,0,0,.046))
 const fungos=[],ouro=mat(0xffad0c,.35,.012,{emissive:0xf06609,emissiveIntensity:.79}),gema=mat(0xffdd44,.33,.01)
 for(let i=0;i<4;i++){
  const k=group(a)
  for(let j=0;j<3;j++){
   let body=group(k,.061*cos(2.33*j),.045*sin(2.33*j),.025*cos(j*1.332))
   body.rotation.z=.861*j+.2*i
   ball(body,ouro,0,0,0,.052,.084,.05)
   ball(body,gema,.015,.085,0,.027,.042,.026)
  }
  fungos.push(k)
 }
 return (t,aberto,track)=>{
  a.visible=aberto>.004
  if(!a.visible)return
  flow.forEach(([line,o,off],j)=>{
   let u=(t*.672+j*.172+off)%1
   o.position.copy(line.getPoint(1-u));o.scale.setScalar(.039*sin(u*PI))
  })
  stream.forEach((o,j)=>{
   let x=-4+8*((t*.129+j*.221)%1),s=.54+.5*sin(2.43*j)**2
   o.position.set(...path(x));o.position.y+=.059*sin(t*3.1+j*12.43)
   o.scale.set(.042*s,.03*s,.03*s);o.rotation.z=.44*cos(2.135*(x+.994))
  })
  fungos.forEach((o,j)=>{
   const u=j===0?1:E(track,(j-1)*.302,.384+(j-1)*.302)
   const x=j===0?locais[0]:mix(locais[j-1],locais[j],u)
   o.position.set(...path(x));o.position.z+=.069
   o.scale.setScalar(j>0?max(.0001,E(u,0,.22)):.93)
   o.rotation.z=t*.748+j
  })
 }
}

export function braco(s){
 const bg=fundo(s),root=group(s),derme=pele(root),vasos=sistema(root)
 const incl=.393
 const row=v=>[1,E(v,.012,.39),.947*E(v,.255,.704),.938*E(v,.591,1)]
 return(t,shot)=>{
  const loop=t>=at[39]-1.008
  const inicio=t<at[2]-.05||loop,progresso=t>=at[11]-.1&&t<at[17]-.055
  const seguir=t>=at[33]-.061&&t<at[34]-.057,final=t>=at[36]-.063
  let center=-1.45,wid=2.41,rot=incl,el=.04,az=.02,peel=0,track=0
  let pontos=[0,0,0,0],ferida=0,risco=0
  let data={},traco=0,ponta=1
  if(inicio){
   if(loop)t=t-at[39]
   const tempo=E(t,.41,2.59),abre=E(t,.614,2.35),aproxima=E(t,3.35,5.551)
   risco=1-E(t,.589,1.427);ponta=.173+.427*E(t,-.474,.461)
   pontos=row(tempo);pontos[0]=E(t,.396,1.147)
   ferida=.82*E(t,1.03,2.65)
   center=-1.45+1.442*abre-1.442*aproxima
   rot=.327+.253*abre-.331*aproxima
   wid=2.23-.236*E(t,0,.63)+2.343*abre-3.693*aproxima+.912*(1-E(t,-1.086,0))
   az=-.189+.302*E(t,0,3.51)-.203*aproxima-.25*(1-E(t,-1.06,0))
   el=-.136+.435*abre-.433*aproxima
   data=loop?{}:t<at[1]-.06?{titulo:'UM ARRANHÃO',sub:t<.824?'':'Semanas depois',tituloTam:76,subTam:71}:{titulo:'ESPOROTRICOSE'}
  }else if(progresso){
   const a=E(t,at[11]-.06,at[12]+.331),b=E(t,at[12]-.083,at[13]+.19)
   const c=E(t,at[13],at[15]+.067),d=E(t,at[15]-.12,at[16]-.354),e=E(t,at[16]-.259,at[17]-.21)
   pontos=row(0);pontos[0]=.677*b+.323*d
   risco=(1-E(a,.09,.81))*.68;ferida=E(d,.273,.993)
   center=-.68-.77*a+1.408*e
   wid=3.669-1.617*a-.701*b+.295*c-.426*d+3.141*e
   az=.18-.58*a+.75*c-.443*e
   el=-.21+.457*b-.593*c+.348*e
   rot=.448-.233*a+.196*c-.029*d+.119*e
   data={titulo:t<at[12]-.059?'SEMANAS DEPOIS':t<at[13]-.059?'UM CAROÇO':t<at[14]-.059?'PODE NEM DOER':t<at[15]-.059?'PARECE PICADA?':t<at[16]-.059?'FERIDA PERSISTENTE':'POR QUE EM FILA?'}
  }else if(seguir){
   const q=E(t,at[33]-.055,at[34]-.052)
   center=-1.45+2.792*q
   rot=.562-.427*q
   wid=3.28-1.543*sin(q*PI)
   el=.063+.17*sin(q*PI);az=-.173+.326*q
   peel=E(q,.018,.461)-E(q,.788,1.11)
   track=E(q,.137,.94);pontos=row(1);ferida=.83
  }else if(final){
   const q=E(t,at[36]-.06,at[37]-.056)
   ferida=E(q,.187,.631);pontos[0]=.648+.352*E(q,.018,.471)
   az=-.39+.742*q;el=.311-.421*q
   rot=.513-.21*q;wid=2.632-1.2*sin(PI*q)
   data={titulo:q<.69?'NÃO MELHOROU?':'VOLTE À UNIDADE'}
  }else if(t>=at[29]-.068&&t<at[30]){
   const q=E(t,at[29]-.063,at[30]-.035)
   pontos=row(1).map((x,i)=>x*(1-E(q,.044*i,.853+.042*i)))
   ferida=1-E(q,.01,.682)
   rot=.47-.162*q;az=.125-.242*q;el=-.03+.19*q
   center=-.213+.3*q;wid=4.094+.381*q
   data={titulo:'TEM CURA',sub:'Com tratamento'}
  }else{
   const a=E(t,at[17]-.12,at[18]+.16),b=E(t,at[18]-.379,at[19]+.537)
   const c=E(t,at[20]-.16,at[21]+.32),d=E(t,at[21]-.041,at[22]+.129)
   const e=E(t,at[22],at[23]+.519)-E(t,at[23]+.826,at[24]-.04)
   const so=E(t,at[24]-.095,at[25]-.243)
   peel=cl(a-d);traco=E(t,at[22]-.12,at[23]+.39)*(1-E(t,at[24]-.301,at[24]-.06))
   track=c
   rot=.501-.42*b+.484*c-.07*d
   el=.037-.204*b+.29*c-.139*d
   az=-.107+.269*b-.257*c+.142*d
   wid=4.361-2.721*b+1.734*c+1.059*d-.255*e-2.055*so
   center=-.042-1.029*b+1.952*c-.878*d-1.454*so
   pontos=row(cl(.201*c+.8*d));ferida=1
   if(t>=at[24]-.057){
    pontos=[1,0,0,0];ferida=.12;traco=0
    center=-1.45;rot=.374+.13*so;az=-.126+.312*so;el=-.312+.324*so
    wid=2.664-1.004*so
   }
   data={titulo:t<at[18]-.064?'POR BAIXO DA PELE':t<at[19]-.059?'VASOS LINFÁTICOS':t<at[20]-.059?'LÍQUIDO DOS TECIDOS':t<at[21]-.059?'A INFECÇÃO PODE AVANÇAR':t<at[22]-.059?'DE VOLTA À PELE':t<at[24]-.057?'A MESMA CURVA':'OU UM SÓ CAROÇO'}
  }
  bg(t)
  root.rotation.z=rot
  derme(pontos,risco,ferida,peel,traco,ponta)
  vasos(t,peel,track)
  const alvo=V(...pt(center,curva(center)*(1-.917*E(wid,2.09,4.08)),-.092*peel)).applyAxisAngle(V(0,0,1),rot)
  alvo.y+=.016*sin(2*t)
  shot(az+.02*cos(t*1.83),el+.034*sin(t*.972),wid+.043*sin(2.48*t),alvo)
  return {...data,oclusao:1.1,desfoque:.84}
 }
}

// Pia, bica e saboneteira. A espuma se assenta na curva do braço e escorre no sentido da gravidade.
function pia(s){
 const white=mat(0xecfff9,.246,.033),metal=mat(0xcddde2,.169,.765),borracha=mat(0x24313c,.472,.022)
 ladrilho(s,-2.711,0x59a8ac,1.195,.708)
 rb(s,white,12,.251,1.616,.097,0,-.238,-1.921)
 rb(s,white,12,.135,1.006,.049,0,-1.048,2.188)
 rb(s,mate(0x198076,.036,.441),12,6,.761,.036,0,-4.06,2.14)
 const louca=group(s,0,-2.286,.092)
 louca.scale.set(1.51,1,1)
 torneado(louca,white,[[.001,0],[.464,0],[.842,.043],[1.188,.185],[1.483,.578],[1.686,.993],[1.738,1.264],[1.802,1.324],[1.921,1.309],[1.931,1.175],[1.732,.412],[1.22,-.041],[.14,-.113]]).material.side=T.DoubleSide
 cyl(louca,metal,.178,.033,0,.012,0)
 cyl(louca,borracha,.124,.042,0,.023,0)
 // Coluna e pescoço em aço escovado.
 const base=group(s,0,-.112,-1.649)
 cyl(base,metal,.297,.098,0,.049,0)
 cyl(base,metal,.221,.926,0,.524,0)
 aro(base,borracha,0,.92,0,.208,.012)
 tube(base,metal,[[0,.828,0],[.003,1.769,.055],[.01,2.548,.336],[0,2.836,1.112],[0,2.755,1.699],[0,2.431,1.991],[0,2.188,2.012]],.133,53,26)
 cyl(base,metal,.172,.282,0,2.166,2.009,.159)
 aro(base,borracha,0,2.064,2.009,.158,.011)
 cyl(base,metal,.17,.113,0,2.009,2.009)
 cyl(base,borracha,.134,.073,0,1.974,2.009)
 rb(base,metal,.733,.101,.201,.042,-.337,1.034,.078).rotation.z=-.104
 rb(s,white,1.083,.103,1.375,.032,1.318,.263,-2.007)
 rb(s,white,.185,.382,1.239,.026,1.318,.056,-2.034)
 const dispenser=group(s,1.319,.317,-1.759)
 const sabao=mat(0x168274,.294,.077)
 torneado(dispenser,sabao,[[.01,0],[.321,0],[.369,.044],[.398,.114],[.395,1.069],[.366,1.174],[.222,1.231],[.162,1.289],[.161,1.37],[0,1.372]])
 cyl(dispenser,white,.191,.184,0,1.338,0)
 cyl(dispenser,metal,.083,.218,0,1.486,0)
 rb(dispenser,white,.62,.114,.214,.048,-.153,1.618,0)
 cyl(dispenser,white,.054,.11,-.388,1.548,.019)
 rb(dispenser,white,.566,.485,.086,.041,0,.782,.359)
 etiqueta(dispenser,0,.762,.405,.525,.348,(c,w,h)=>{
  c.fillStyle='#096975';c.font='900 '+Math.round(.31*h)+'px "Avenir Next",sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillText('SABÃO',w/2,h/2,w*.951)
 })
 dispenser.rotation.y=-.188
 const r=random(199)
 const espuma=mat(0xe2f3f7,.244,.034,{transparent:true,depthWrite:false,opacity:.924})
 const reflexo=mat(0xc5effc,.137,.123,{transparent:true,depthWrite:false,opacity:.417})
 const gotas=mat(0x8cdcec,.134,.14,{transparent:true,depthWrite:false,opacity:.631})
 const bolhas=[],splash=[]
 const sphere=new T.SphereGeometry(1,14,10)
 for(let j=0;j<188;j++){
  const b=mesh(s,sphere,j%4?espuma:reflexo);b.renderOrder=9+(j%4===0?1:0)
  const a=r()*PI*2,R=sqrt(r())
  bolhas.push({b,u:R*cos(a),v:R*sin(a),r:.029+r()*.082,f:r()})
 }
 for(let j=0;j<61;j++){
  const b=mesh(s,sphere,gotas);b.renderOrder=10
  splash.push({b,v:(r()-.5)*3.53,d:.16+r()*.611,f:r(),r:.013+r()*.023})
 }
 const corrente=shader(`
 void main(){
  vec3 n=normalize(N),e=normalize(D);
  float a=.5+.5*sin(tex.x*65.+1.3*sin(tex.y*4.61+t*9.));
  float edge=pow(1.-abs(dot(n,e)),.86);
  float fio=smoothstep(.684,1.,noise(vec2(tex.x*53.,tex.y*7.+t*4.)));
  vec3 water=mix(vec3(.426,.831,.948),vec3(.893,.979,1.),sat(a*.532+fio*.652+edge*.897));
  gl_FragColor=vec4(water,.47+.281*edge+.18*fio);
 }`,{vert:`
  float v=1.-uv.y;
  float a=uv.x*6.283185;
  float h=.019*sin(17.*uv.y+t*18.+cos(a*7.));
  p.xz*=1.+.072*sin(a*8.+t*7.)+.067*cos(a*12.+t*11.+v*4.)-.046*uv.y;
  p.xz+=h*vec2(sin(a),cos(a))*(1.-uv.y);
 `,transparent:true,depthWrite:false,side:T.DoubleSide})
 const jato=mesh(s,new T.CylinderGeometry(.123,.092,1,34,24,true),corrente,0,0,.361)
 jato.renderOrder=8
 return (t,w,root)=>{
  corrente.uniforms.t.value=t
  const alvo=V(...pt(-1.45,curva(-1.45),.018)).applyEuler(root.rotation).add(root.position)
  const y0=1.812,y1=alvo.y+.001,h=(y0-y1)*w
  jato.position.y=y0-h*.5;jato.scale.y=max(.001,h);jato.visible=w>.004
  for(let {b,u,v,r,f} of bolhas){
   const a=E(w,.544+.41*f,1)
   b.visible=a>.008
   if(!b.visible)continue
   const x=-1.45+.827*u+.061*sin(t*4.513+f)
   const ang=curva(-1.45)+.76*v-.403*E(t,at[34]+2.879,at[35])*(.26+.891*f)
   const p=V(...pt(x,ang,.043+.044*f)).applyEuler(root.rotation).add(root.position)
   b.position.copy(p);b.scale.setScalar(a*r*(1+.114*sin(t*7+f*27)))
  }
  for(let {b,v,d,f,r} of splash){
   const q=(t*1.814+f)%1
   b.visible=w>.921
   b.position.set(.061*cos(f*12)+v*q,y1+.053+2.079*d*q-4.1*q*q,.419+q*(1.243+.264*d))
   const f0=E(w,.921,1);b.scale.set(r*f0,r*f0*(1+5*q*q),r*f0)
   b.rotation.z=.209*v
  }
 }
}
export function lavar(s){
 const bg=fundo(s,3),root=group(s),derme=pele(root),agua=pia(s)
 return (t,shot)=>{
  const a=t-at[34],q=E(a,.107,2.014),w=E(a,1.391,2.061),u=E(a,2.426,4.073)
  root.rotation.set(-.522-.776*q,.015,.183-.096*q)
  root.position.set(1.46+.194*w*sin(5.141*a),.043,.033)
  derme([0,0,0,0],1)
  agua(t,w,root)
  bg(t)
  shot(-.134+.322*q-.164*u,.032+.205*q,2.046+2.224*q-.609*u,V(.076*q,.021+.545*q,.638-.276*q))
  return {titulo:q<.9?'MORDEU OU ARRANHOU?':'ÁGUA E SABÃO',legendaY:1494,desfoque:.762}
 }
}
