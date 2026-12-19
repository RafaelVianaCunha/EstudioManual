import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {at} from './falas.js'
export const capa=['ESPOROTRICOSE','Qual transmite?',.54]
const teal=0x1bdcce,deep=0x063453
function gato(g){
 const fur=mat(0xe48036,.74,0),leite=mat(0xffe6b2,.72,0),escuro=mat(0x983913,.68,0),cafe=mat(0x34202b,.67),rosa=mat(0xfd887c),black=mat(0x120e16,.26),brilho=basic(0xffffff),iris=mat(0x36c194,.4)
 ball(g,fur,0,-1.45,-.23,1.01,1.34,.92)
 ball(g,leite,0,-1.46,.35,.67,1.17,.4)
 const head=group(g,0,.14),eyes=[]
 ball(head,fur,0,0,0,1.23,1.023,.974)
 ball(head,leite,0,-.51,.386,.91,.489,.58)
 for(let k of [-1,1]){
  const ear=group(head,.784*k,.786,-.1)
  ear.rotation.z=-.44*k
  function earshape(m,r,h,z){
   grid(ear,m,50,16,(u,v)=>{
    let a=u*PI*2,p=r*Math.pow(1-v,.65)
    return [p*cos(a),h*v-.33,z+p*sin(a)*.55-.06*v]
   });m.side=T.DoubleSide
  }
  earshape(fur,.64,1.23,0);earshape(rosa,.424,.91,.154)
  const e=group(head,.493*k,.035,.87)
  e.rotation.y=k*.292
  eyes.push(e)
  ball(e,cafe,0,.029,0,.311,.334,.117)
  ball(e,iris,0,.005,.012,.282,.305,.128)
  ball(e,black,-.022*k,.043,.053,.226,.239,.13)
  ball(e,brilho,-.079,.123,.176,.058,.058,.024)
  ball(e,brilho,.083,.001,.179,.022)
  ball(head,leite,k*.211,-.362,.896,.313,.235,.161)
  tube(head,cafe,[[0,-.33,1.031],[.06*k,-.483,1.035],[.19*k,-.521,1.023],[.29*k,-.475,1.034]],.016)
  for(let j=0;j<3;j++){
   tube(head,leite,[[.433*k,-.372-j*.05,.973],[.86*k,-.31-j*.149,1.01],[1.38*k,-.291-j*.215,.77]],.012,15,5)
   ball(head,escuro,k*1.043,.018-j*.148,.428,.228,.056,.049).rotation.y=k*.88
  }
 }
 for(let k=-1;k<=1;k++){
  const stripe=group(head)
  stripe.rotation.z=k*.294
  tube(stripe,escuro,[[0,1.012,-.212],[0,1.009,.121],[0,.898,.446],[0,.74,.656],[0,.599+.05*abs(k),.788]],.064)
 }
 ball(head,mat(0x8c393e),0,-.248,1.051,.146,.092,.077)
 ball(head,rosa,0,-.229,1.081,.106,.05,.057)
 const paw=group(g,.89,-.941,.76)
 ball(paw,fur,-.115,-.339,-.314,.398,.803,.391).rotation.z=-.32
 ball(paw,leite,0,0,0,.434,.418,.31)
 ball(paw,rosa,0,-.067,.294,.198,.155,.046)
 for(let j=-1;j<=1;j++){
  const toe=group(paw,j*.254,.293-.09*abs(j),.051)
  ball(toe,leite,0,0,0,.172,.211,.23)
  ball(toe,rosa,0,.019,.218,.083,.092,.04)
 }
 return (t,wave=0)=>{
  head.rotation.set(.028*sin(t*3),.081+.106*cos(t*2),.116*sin(2.11*t)-.08)
  paw.rotation.z=.065+.18*sin(t*4)+wave*.198
  paw.position.y=-.97+.061*sin(t*4)+.293*wave
  const blink=(t+1.52)%3.27
  for(let e of eyes)e.scale.y=1-.96*exp(-(((blink-2.66)/.069)**2))
 }
}
function rose(g){
 const stem=mat(0x438135),green=mat(0x64aa34,.6,.0,{side:T.DoubleSide}),thorn=mat(0xff932a,.48,.02,{side:T.DoubleSide}),r=group(g,0,1.08)
 tube(g,stem,[[.11,-4.8,0],[-.14,-2,0],[.041,-.6,0],[0,.55,.0],[0,1.3,0]],.119)
 r.rotation.x=.69
 for(let [n,d,h,col] of [[4,.35,.82,0x921035],[5,.56,.72,0xd01245],[6,.85,.58,0xef2550],[7,1.069,.36,0xfc3c60]]){
  const petal=mat(col,.61,.02,{side:T.DoubleSide})
  for(let i=0;i<n;i++){
   const p=group(r)
   p.rotation.y=2*PI*i/n+1.84*n
   grid(p,petal,20,11,(u,v)=>{
    const w=u*2-1,a=w*4.68/n+.22*v,R=d*(.127+.872*sin(v*1.8)+.191*w*v+.122*v**6)
    return [R*sin(a),-.53+v*(h+.53)-.32*w*w*v+.064*sin(i)*v,R*cos(a)]
   })
  }
 }
 for(let k of [-1,1]){
  const leaf=group(g,.025,k<0?-1.13:-.56,.044)
  leaf.rotation.z=-k*1.1
  grid(leaf,green,18,30,(u,v)=>{
   const w=u*2-1;return [.447*w*sin(v*PI)*(1+.047*cos(v*21*PI)),v*1.34,.19*w*w*sin(v*PI)+.22*v*v]
  })
  tube(leaf,mat(0xb3cd4c),[[0,0,.012],[0,.62,.065],[0,1.29,.214]],.016)
 }
 for(let k of [-1]){
  const p=group(g,0,k<0?.031:-1.59,.04)
  grid(p,thorn,17,40,(u,v)=>{
   let a=u*PI*2,R=.248*(1-v)**1.6
   return [v*.687*k,.04*v-.274*v*v+R*cos(a),R*sin(a)]
  })
 }
}
function badge(c,x,label,type){
 c.save();c.translate(x,1187)
 c.fillStyle=type===2?'#6ffcd4':type===1?'#ffbd24':'#fff7e8'
 c.strokeStyle='#18152a';c.lineWidth=10;c.beginPath();c.arc(0,0,type?76:66,0,2*PI);c.fill();c.stroke()
 c.font='900 85px "Avenir Next",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#18152a';c.fillText(label,0,5)
 c.restore()
}
function escolha(s){
 const bg=back(s,teal,deep),dots=motes(s,72,93,8)
 const a=group(s,-1.43,.38),b=group(s,1.58,.15)
 const move=gato(a);rose(b)
 const table=group(s,0,-1.916,1.151)
 rb(table,mat(0xe7a660),23,.28,3,.119,0,0,0)
 rb(table,mat(0x176562),23,9,2.9,.119,0,-4.619,0)
 let vase=mat(0x397594,.23,.18)
 cyl(s,vase,.41,.67,1.59,-1.584,.061,.53)
 return (t,shot)=>{
  let u=E(t,at[1]-.33,at[1]+.11)-E(t,at[2]-.37,at[2]+.06)
  let v=E(t,at[2]-.34,at[2]+.08)-E(t,at[3]-.36,at[3]+.04)
  move(t,u)
  a.scale.setScalar(.92+.088*u+.017*sin(t*3))
  a.rotation.y=.137+.109*sin(t*1.7)
  b.position.y=.15-.352*v;b.position.x=1.64-.119*v;b.rotation.z=.034+.023*sin(t*2.14);b.rotation.y=.25*sin(t*1.6)
  b.scale.setScalar(.981+.201*v)
  bg.uniforms.t.value=dots.uniforms.t.value=t
  shot(.037*sin(t*2),.02,6.38-.35*u-.55*v-.197*sin(1.061*t),V(-.174*u+.211*v,-.23,.16))
  return {titulo:t<at[3]-.06?'ESPOROTRICOSE':'OS DOIS PODEM',pintar:c=>{
   let ok=t>=at[3]-.06
   badge(c,266,ok?'✓':'A',ok?2:u>.48?1:0)
   badge(c,791,ok?'✓':'B',ok?2:v>.48?1:0)
  }}
 }
}
escolha.sombras=true
function corte(s){
 const bg=back(s,0x37c8b2,0x081e47),rnd=random(453)
 const tissue=mat(0xbb535c,.82,0),skin=mat(0xe28c61,.65,0)
 rb(s,tissue,14,9,3,.13,0,-4.93,-.97)
 for(let k of [-1,1]){
  rb(s,skin,6.9,.46,3.21,.09,3.74*k,-.22,-1)
  rb(s,mat(0xffbb78),6.92,.109,3.24,.045,3.74*k,.034,-1)
  for(let j=0;j<5;j++){
   for(let i=0;i<9;i++){
    const x=k*(i*.473+.437+.04*rnd()-.058*j)
    const y=-.174-.252*j+.039*rnd()
    let m=mat(j?0xe36e62:0xffa172,.54,0)
    ball(s,m,x,y,.594,.255,.149,.133)
    ball(s,mat(0xa9334a),x+.03,y,.718,.071,.039,.028)
   }
  }
 }
 const motesF=[]
 for(let i=0;i<6;i++){
  const a=group(s)
  ball(a,mat(0xffbb10,.39),0,0,0,.113,.162,.116)
  ball(a,mat(0xffff91),-.046,.092,.061,.036)
  motesF.push(a)
 }
 return (t,shot)=>{
  let u=E(t,at[4]-.05,at[5])
  bg.uniforms.t.value=t
  for(let [i,a] of motesF.entries()){
   const q=cl(1.635*u-.148*i),k=i%2===0?-1:1
   a.rotation.z=.48*cos(t*3+i)
   a.position.set(k*(.49+.44*i)*(1-E(q,0,.44))+.033*cos(i+t)+k*.358*E(q,.74,1),1.284+.13*cos(t*5+i)-(1.91+.159*i)*q,.74+.047*sin(t*2))
  }
  shot(-.135+.26*u,.255-.228*u,5.4-2.26*u,V(0,-.112-.446*u,.38))
  return {titulo:'Porta de entrada'}
 }
}
function braco(s){
 const bg=back(s,teal,deep),root=group(s,0,.296,0),rnd=random(432)
 root.rotation.z=.319
 const tissue=shader(`
 void main(){
 vec2 p=vec2(L.x,atan(L.y,L.z));
 float f=fbm(p*13.)+.32*noise(p*204.);
 vec3 sc=vec3(.815,.451,.293)+.093*(f-.64);
 for(int i=0;i<4;i++){
 float tS=float(i),k=smoothstep(.228*tS,.228*tS+.253,stage);
 float d=length(p-vec2(-1.47+.983*tS,.155*sin(5.*tS)));
 sc=mix(sc,vec3(.646,.103,.125),(1.-smoothstep(.018,.424,d))*k*.85);
 }
 vec3 n=normalize(N),l=normalize(vec3(-.5,.82,.7));float up=dot(l,n);
 gl_FragColor=vec4(sc*(.81+.344*up)+vec3(.12,.191,.27)*pow(1.-max(0.,dot(n,normalize(D))),3.),1.);
 }`,{side:T.DoubleSide,vert:`
 float theta=atan(position.y,position.z);
 for(int i=0;i<4;i++){
 float tS=float(i),k=smoothstep(.228*tS,.228*tS+.253,stage);
 vec2 delta=vec2(position.x,theta)-vec2(-1.47+.983*tS,.155*sin(5.*tS));
 float d2=dot(delta,delta);
 float bump=.176*k*exp(-32.*d2);
 p.yz+=normalize(position.yz)*bump;
 n=normalize(n+vec3(delta.xy,0.)*(bump*64.));
 }`})
 function pt(x,a,q=0){const r=.842+.053*x+q;return [x,r*sin(a),r*cos(a)]}
 grid(root,tissue,234,175,(u,v)=>pt(16*u-8,PI*(2*v-1)))
 const hair=mat(0x622506,.5,0,{transparent:true,opacity:.396})
 for(let i=0;i<115;i++){
  let x=rnd()*8-4,a=rnd()*2.97-1.48
  tube(root,hair,[pt(x,a),pt(x-.07,a+.055,.036),pt(x-.17,a+.005,.048)],.003,5,4)
 }
 let cut=group(root),soap=group(root),bub=[],stream=[]
 for(let k of [-1,1]){
  let pts=Array.from({length:30},(_,j)=>pt(-.813+j*.058+k*.038,.48-.032*j+k*.119+.086*sin(j*.16+k),.002))
  tube(cut,mat(0xa53321),pts,.023,37,7)
 }
 const foam=mat(0xd4f8ff,.13,.057,{transparent:true,opacity:.84}),bubble=mat(0xc5ecff,.08,.12,{transparent:true,opacity:.38}),wash=mat(0x70d6ff,.12,.065,{transparent:true,opacity:.43})
 for(let i=0;i<96;i++)bub.push({m:ball(soap,i%4?foam:bubble,0,0,0,.1),x:rnd(),y:rnd(),r:.042+rnd()*.151})
 const agua=group(s)
 wash.depthWrite=false;wash.opacity=.29
 for(let i=0;i<4;i++){
  let dx=(i-1.5)*.099
  stream.push(tube(agua,wash,[[dx-.04,6,.43],[dx-.024,2.2,.16],[dx,.83,.072],[dx*1.18,0,0]],.068,19))
 }
 const gotas=[]
 const gotaMat=mat(0x90d9ff,.04,.045,{transparent:true,opacity:.74,depthWrite:false})
 for(let i=0;i<68;i++)gotas.push({o:ball(s,gotaMat,0,0,0,.05),dx:(rnd()-.5)*2.5,dy:.07+rnd()*.45,f:rnd(),r:.019+rnd()*.042})
 return (t,shot)=>{
  const u=E(t,at[5],at[6]),w=E(t,at[6]+1,at[6]+1.67)
  tissue.uniforms.stage.value=t<at[6]-.059?cl((t-at[5]-.18)/1.98):0
  cut.visible=t>=at[6]-.059
  const xw=.58*sin(5.6*t)
  agua.visible=w>.015
  agua.position.set(xw,.48+.33*xw+(1-w)*6,.88+.048*xw)
  for(let [i,a] of stream.entries())a.position.x=.022*sin(i+16*t)
  for(const {o,dx,dy,f,r} of gotas){
   const a=(t*1.46+f)%1
   o.visible=w>.917
   const dx0=.58*sin(5.6*(t-a*.677))
   o.position.set(dx0+dx*a,.51+.33*dx0+dy*3*a-4.45*a*a,1.00+.44*a)
   let k=r*E(w,.92,1)
   o.scale.set(k,k*(1+3*a*a),k)
   o.rotation.z=.18*dx
  }
  for(let [i,{m,x,y,r}] of bub.entries()){
   let v=E(w,.06+x*.67,1)
   m.position.set((x-.5)*2.43+.285*cos(6*t+y),y-.5+.129*cos(x*4+t*6),.982+.077*sin(i+2*t))
   m.scale.setScalar(max(.0001,v*r));m.visible=v>.004
  }
  bg.uniforms.t.value=t
  let washScene=cut.visible
  shot(.08*sin(t*2),.08*cos(t),washScene?4.42+.61*w:3.417+1.888*u,V(washScene?0:-1.392+1.399*u,washScene?.092:-.524+.60*u,.46))
  return {titulo:washScene?'Arranhão':'Uma forma possível',sub:washScene?'Lave na hora':'Evolução acelerada'}
 }
}
function clinica(s){
 const bg=back(s,0x44e6de,0x005179)
 const cross=group(s,0,.73);let white=mat(0xfff8e4),verde=mat(0x048775),wall=mat(0x84dedd),glass=mat(0x125275,.15,.35)
 rb(cross,verde,2.35,2.35,.388,.328,0,0,0)
 rb(cross,white,1.693,.539,.218,.073,0,0,.19)
 rb(cross,white,.539,1.694,.214,.073,0,0,.189)
 const casa=group(s,0,-1.94,-1.95)
 rb(casa,white,12,4.55,1.06,.11,0,0,0)
 rb(casa,verde,12.25,.37,1.335,.071,0,2.296,0)
 rb(casa,wall,4,3.395,1.56,.09,0,-.524,.21)
 rb(casa,glass,3.62,3.195,1.61,.04,0,-.62,.208)
 rb(casa,wall,12,.21,18,.04,0,-2.28,0)
 const portas=[]
 for(let k of [-1,1]){
  let p=group(casa,.903*k,-.628,1.062)
  rb(p,wall,1.8,3.143,.08,.018,0,0,0)
  rb(p,mat(0x257b99,.18,.27),1.65,2.971,.08,.018,0,0,.01)
  rb(p,white,1.676,.158,.07,.015,0,-.048,.034)
  portas.push(p)
 }
 const pet=group(s,.15,.0,1.41),move=gato(pet)
 const balc=rb(s,verde,17,8,2,.181,0,-5.278,2.678)
 const base=rb(s,white,17,.236,1.92,.096,0,-1.242,2.745)
 return (t,shot)=>{
  let vet=t>=at[8]-.056,v=E(t,at[7],at[8]),u=E(t,at[8],at[10])
  pet.visible=base.visible=balc.visible=vet
  pet.scale.setScalar(.91);pet.position.y=-.062;move(t,.53+.51*sin(t*4))
  cross.rotation.y=.195*sin(3*t);cross.position.y=(vet?.99:.509)+.051*cos(4*t)
  cross.position.x=vet?1.462:0
  cross.scale.setScalar(vet?.514:.792)
  pet.position.x=-.297+.217*sin(2*t)
  portas[0].position.x=-.903-1.719*v;portas[1].position.x=.903+1.719*v
  shot(.098*cos(t*2),vet?.038:.112,vet?4.27-.319*u:6.96-.892*v,V(0,vet?-.152:-.85-.14*v,vet?1.75:-.61))
  bg.uniforms.t.value=t
  return {titulo:vet?t<at[9]?'Cuidado veterinário':'Tem tratamento':'Unidade de saúde'}
 }
}
clinica.sombras=true
export const cortes=[[0,escolha],[at[4]-.055,corte],[at[5]-.055,braco],[at[7]-.055,clinica]]
