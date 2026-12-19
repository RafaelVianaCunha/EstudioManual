import { T,V,PI,cos,sin,exp,min,max,sqrt,mix,E,cl,random,mesh,mat,basic,rb,group,ball,tube,grid,shader,screen,cyl,back,motes } from './kit.js'
import {at} from './falas.js'
import {turno,cutanea,ardor,pigmentos,helice,frascoSol,creme,tecidoNovo,relogio,rotulo} from './detalhes.js'
export const capa=['QUAL BRAÇO','SOFREU DANO?',.86]
export const cortes=[[0,bracos],[at[7]-.09,turno],[at[8]-.06,tecidoNovo],[at[10]-.08,cutanea],[at[12]-.06,sangue],[at[14]-.06,ardor],[at[15]-.04,bracos],[at[17]-.06,pigmento],[at[20]-.07,pigmentos],[at[27]-.046,helice],[at[30]-.06,bracos],[at[33]-.05,cabine],[at[36]-.06,creme],[at[38]-.05,cutanea],[at[40]-.08,praia],[at[41]-.05,frascoSol],[at[43]-.05,bracos]]
export function mar(s){
 return screen(s,`void main(){
 vec2 p=tex*vec2(1.,1.78);
 float y=p.y, h=1.06;
 float m=fbm(vec2(p.x*2.+sin(9.*p.y)*.2,p.y*38.+.56*t)); 
 vec3 agua=mix(vec3(.06,.39,.56),vec3(.025,.92,.84),sat((h-y)*1.75+.6*m));
 agua+=vec3(.91,.99,.95)*(.3*smoothstep(.52,.92,m)+.42*smoothstep(.6,.82,m)*(1.-abs(.74-p.x)));
 vec3 sky=mix(vec3(.58,.96,.97),vec3(.08,.60,.85),sat(1.53*(y-h)));
 sky+=vec3(1.,.73,.41)*.8*exp(-23.*dot(p-vec2(.88,1.45),p-vec2(.88,1.45)));
 float cloud=fbm(vec2(p.x*4.+t*.043,p.y*12.));
 sky+=vec3(.53,.42,.34)*smoothstep(.38,.84,cloud);
 vec3 a=mix(agua,sky,smoothstep(h-.018,h+.05,y));
 float coast=.621+.041*cos(4.*p.x+t*1.17)+.035*m;
 vec3 areia=vec3(.99,.8,.57)+.12*(noise(p*145.)-.5)+.07*(noise(p*7.)-.5);
 a=mix(areia,a,smoothstep(coast-.044,coast+.044,y));
 a+=vec3(.49,.42,.36)*exp(-960.*(y-coast)*(y-coast));
 for(int i=0;i<19;i++){
 vec2 zd=vec2(h2(vec2(i,12)),.67+h2(vec2(i,5))*.375);
 float r=.02+.03*h2(vec2(i,3));
 float d=length(zd+vec2(.02*cos(t*1.49+float(i)),.02*sin(t*1.54+float(i)))-p);
 a+=vec3(.97,.94,.77)*(1.-smoothstep(.0,r,d))*.47;
 }
 gl_FragColor=vec4(a,1.);}`)
}
function bracos(s){
 const bg=mar(s),rnd=random(999)
 const membros=[]
 for(let i=0;i<=2;i++){
  let a=group(s),k=shader(`void main(){
    vec2 st=vec2(L.x,atan(L.y,L.z));
    float texel=fbm(st*11.);
    float detail=noise(194.*st);
    float border=abs(st.x-.96+.099*L.y+.009*texel);
    float cover=(1.-smoothstep(.293,.394,border))*(1.-step(1.5,mode));
    float f=fbm(st*vec2(2.3,4.5));
    vec3 on=mix(vec3(.965,.281,.206),vec3(.656,.338,.176),min(mode,1.));
    vec3 cor=mix(on,vec3(.996,.767,.59),max(cover,stage));
    cor+=.14*(f-.46)+.092*(texel-.5)+.063*(detail-.5)-.182*pow(noise(st*43.+texel),8.);
    float marca=smoothstep(.0,.06,abs(st.x-1.56+sin(st.y*5.)*.012));
    cor-=vec3(.073,.065,.053)*(1.-marca);
    vec3 n=normalize(N+vec3(.13*(texel-.5),.06*(detail-.5),0.));
    vec3 base=cor*(.8+.38*dot(n,normalize(vec3(-.27,.89,.76))));
    base+=vec3(1.,.79,.48)*pow(max(0.,n.y),6.)*.58;
    base+=vec3(.29,.74,.94)*.39*pow(max(0.,-n.y),6.);
    gl_FragColor=vec4(base,1.);}`,{side:T.DoubleSide})
  k.uniforms.mode.value=i; a.piel=k
  function pos(x,q,h=0){
   const rs=.54+.235*(1.-E(x,-2.62,1.7))+.138*E(x,1.72,2.65)+.034*exp(-((x-1.48)**2)/.027)
   return [x,(rs+h)*sin(q),(.826*rs+h)*cos(q)]
  }
  grid(a,k,132,84,(u,v)=>pos(11*u-5.5,(2*v-1)*PI))
  const hair=mat(0x683428,.61,0,{transparent:true,opacity:.44})
  for(let j=0;j<92;j++){
   const x=4*rnd()-2.6, q=(rnd()-.5)*3.2
   tube(a,hair,[pos(x,q,-.002),pos(x+.068,q+.021,.028),pos(x+.14*rnd()+.086,q+.095,.036)],.003,5,4)
  }
  let pulseira=mat(i===2?0xc93069:i?0x135e68:0x204367,.68,.1)
  for(let j=0;j<3;j++){
   grid(a,j===2?mat(i===2?0xffbfd5:i?0xb4e5c3:0x45ccc0):pulseira,19,64,(u,v)=>pos(-2.25-.43*j+u*.495+.021*sin(14*v),v*PI*2,.073+.066*sin(u*PI)))
  }
  membros.push(a)
 }
 const watch=relogio(membros[1])
 return (t,shot)=>{
  const replay=t>=at[43]-.1
  const extra=!replay&&t>=at[32]-.05
  const desbotou=t>at[30]-.1&&!extra&&!replay
  const solo=t>at[15]-.1&&!extra&&!replay
  const reveal=t>=at[2]-.073
  const primeiro=!solo&&!extra&&!replay
  const trio=primeiro?(E(t,at[3]-.2,at[3]+.86)-E(t,at[6]-.52,at[6]+.6)):extra?1:0
  const z=solo||replay?E(t,at[15]-.05,at[16]+.22)*(1-E(t,at[44]+.35,at[45]+.44)):0
  const focus=primeiro?E(t,at[6]-.35,at[6]+1.1):0
  const question=E(t,at[4]-.1,at[4]+.64)*(1-E(t,at[6]-.56,at[6]+.1))
  const leve=.06*sin(1.68*t)
  membros.forEach((a,i)=>{
   const y=[.927,-.747,-4.27][i], y1=[1.459,.052,-1.353][i]
   a.position.set(.12*sin(2.1*t+1.65*i)-.47*(1-E(t,-.28,.61))*(i?-1:1),mix(y,y1,trio)+.055*sin(t*2.67+i*3),0)
   a.rotation.set(-.12+.104*sin(t*3.17+i),-.09+.041*sin(t*1.9+i),.106+.033*cos(t*1.43+i))
   a.piel.uniforms.stage.value=desbotou&&i===1?.927*E(t,at[30]+.49,at[31]+1.32):0
   a.visible=i!==2||trio>.041
  })
  watch.visible=solo&&!desbotou&&t>at[16]-.23||replay
  let progress=replay?1-E(t,at[43]+.36,at[44]+.41):E(t,at[16]-.2,at[16]+.64)
  watch.position.set(.95,0,(1-progress)*1.31)
  watch.scale.setScalar((replay?.988:E(t,at[16]-.23,at[16]+.497))+.063*(1-progress))
  if(replay&&t>=at[44]+.4)watch.visible=false
  watch.traverse(m=>{if(m.isMesh)m.material.opacity=progress*.84})
  bg.uniforms.t.value=t
  const c=(extra?E(t,at[32]-.1,at[33]):question*.768)
  shot(.062+.058*sin(1.12*t),.033*cos(t*1.9),5.62+.212*cos(1.74*t)-z*2.38-focus*2.65-c*.741,V(.03+z*.76,leve-.74*z+focus*.82-c*.654,.24),.009*sin(t*2.45))
  const titulo=replay?(t<at[44]?'E O RELÓGIO?':t<at[45]?'A MARQUINHA':'OS DOIS'):desbotou?(t<at[31]?'A COR SAIU?':'A COR SUMIU'):solo?'A MARQUINHA':extra?'O TERCEIRO BRAÇO':focus>.42?'QUEIMADURA SOLAR':trio>.1?(t>at[4]?'SEM SOL?':'E ESSE AQUI?'):reveal?'OS DOIS':'QUAL BRAÇO?'
  return {titulo,sub:desbotou&&t>at[31]?'E O DANO?':'',pintar:(ctx,c)=>{
    if(z>.03||focus>.1||desbotou||solo)return
    for(let i=0;i<((trio>.73)?3:2);i++){
     const p=V(-1.58,0,.67).applyMatrix4(membros[i].matrixWorld).project(c)
     const k=i===2?trio:i?E(t,at[1]+.44,at[1]+.68)-E(t,at[2]-.5,at[2]-.12):E(t,at[1]-.23,at[1]) - E(t,at[1]+.38,at[1]+.67)
     ctx.save();ctx.translate((p.x+1)*540,(1-p.y)*960)
     ctx.scale(1+.22*k,1+.22*k)
     ctx.beginPath();ctx.arc(0,0,64,0,PI*2);ctx.fillStyle=i===2?'#76ffe8':reveal&&trio<.15?'#ffba19':k>.1?'#ffdc41':'#fff5e5';ctx.fill()
     ctx.lineWidth=10;ctx.strokeStyle='#131428';ctx.stroke()
     ctx.fillStyle='#131428';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 80px "Avenir Next",sans-serif'
     ctx.fillText('ABC'[i],0,7);ctx.restore()
    }
  }}
 }
}
function tecido(s){
 let bg=screen(s,`void main(){
  float l=fbm(tex*vec2(8.,16.)+.021*t);
  vec3 a=mix(vec3(.52,.137,.174),vec3(.994,.51,.32),.2+.93*l);
  a=mix(a,vec3(.12,.39,.53),smoothstep(.615,.648,tex.y+.019*sin(tex.x*6.+t*.15))*.97);
  gl_FragColor=vec4(a,1.);}`)
 const layer=group(s),mt=mat(0xffb17f,.76,.01)
 for(let j=0;j<3;j++){
  const e=j===2?mt:mat([0xf78063,0xec9972][j],.68,.06)
  grid(layer,e,94,9,(u,v)=>{let x=u*15-7.5;return [x,1.145+.106*sin(x*2)+.033*cos(4*x)+j*.155+.17*v,.09+.057*sin(v*PI)]})
 }
 return {bg,mt}
}
function sangue(s){
 const {bg,mt}=tecido(s),g=group(s)
 const mid=(x)=>.127*sin(1.24*x)-.078
 for(let j=0;j<2;j++){
  let k=j?1:-1
  grid(g,mat(0xc93930,.55),100,31,(u,v)=>{let x=14*u-7; return [x,mid(x)+k*(.681+.044*sin(v*PI)),(v-.7)*4.32]})
  const line=Array.from({length:51},(_,i)=>[i*.28-7,mid(i*.28-7)+k*.679,1.21])
  tube(g,mat(0xf4785c,.48),line,.096,138)
 }
 grid(g,basic(0x8e1e26),105,6,(u,v)=>[u*14-7,mid(u*14-7)+1.4*v-.7,-1.26])
 const reds=[],r=random(33)
 const geo=new T.SphereGeometry(.32,30,21),p=geo.getAttribute('position')
 for(let j=0;j<p.count;j++)p.setY(j,p.getY(j)*(.245+.68*(1-(p.getY(j)/.32)**2)))
 geo.computeVertexNormals()
 const red=mat(0xdc0c16,.38,.04)
 for(let i=0;i<31;i++){
   const b=mesh(g,geo,red);reds.push([b,r(),r(),r()])
 }
 const dust=motes(s,68,32,5.7)
 return (t,shot)=>{
  let a=E(t,at[12]+.2,at[13]-.17),k=t-at[12]
  g.scale.y=.5+.56*a+.024*sin(7*k)
  bg.uniforms.t.value=dust.uniforms.t.value=t
  mt.color.set(0xffbc90).lerp(new T.Color(0xea3831),a)
  reds.forEach(([b,r,j,v],i)=>{
   const x=((i%11)*.89+.2*r+.31*Math.floor(i/11)+k*1.23+1.2*max(0,k-.56))%9.79-4.89
   b.position.set(x,mid(x)+.234*sin(x*2+r*11),.74-Math.floor(i/11)*.738-.12*v)
   b.rotation.set(.82*sin(k*2.12+j*17),.84*sin(t*1.49+r*6.45),.57*cos(i*16-k))
  })
  shot(-.126+.22*a,.034+.04*cos(t),5.42-.78*a+.22*cos(t*2),V(.31*sin(k*2),.46+.099*cos(k*1.8),.07),-.071+.037*sin(k*1.26))
  return {titulo:'QUEIMADURA SOLAR',sub:a>.33?'MAIS SANGUE':''}
 }
}
function pigmento(s){
 const {bg,mt}=tecido(s),rnd=random(87)
 const body=mat(0xe9a778,.61),nuc=mat(0x983269,.38),brown=mat(0x5e230f,.52),cyt=mat(0xad451f,.51)
 const points=[]
 for(let j=0;j<3;j++)for(let i=-5;i<6;i++){
  let x=.94*i+(j%2?0:.44),y=.725-j*.779+.063*cos(x*2)
  if(j===2&&Math.abs(x)<.9)continue
  rb(s,body,.947,.832,.792,.29,x,y,-.14)
  ball(s,nuc,x,y-.05,.16,.211,.174,.148)
  if(j<2)for(let n=0;n<11;n++){
   let a=.32+2.5*n/10,r=.206+.082*rnd(),q=ball(s,brown,x+r*cos(a),y-.048+.98*r*sin(a),.303,.057)
   points.push([q,j,rnd()])
  }
 }
 ball(s,cyt,.03,-.835,.12,.663,.416,.481)
 ball(s,mat(0x5f213f,.37),-.03,-.89,.519,.288,.225,.107)
 let grains=[]
 for(let side of [-1,1]){
   for(let j=0;j<3;j++){
    let v=[[0,-.783,.36],[side*.385,-.54,.352],[side*(.48+j*.19),-.318,.359],[side*(.46+j*.575),j===0?.352:.223,.357]]
    if(j!==1)v.push([side*(.648+j*.483),.708,.339],[side*(.614+j*.583),.98,.321])
    let c=new T.CatmullRomCurve3(v.map(p=>V(...p)))
    tube(s,cyt,v,.082,30,10)
    for(let i=0;i<7;i++)grains.push([ball(s,brown,0,0,0,.046),c,(i+.22*j)/7])
   }
 }
 const shine=[]
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.758,z=.81
  const d=group(s,x,.11,z)
  d.rotation.z=-.25
  for(let j=0;j<3;j++){
   let p=basic(j?0xffb233:0xffec9d,{transparent:true,opacity:[.86,.25,.12][j],depthWrite:false})
   cyl(d,p,.029+.073*j,6,0,3,0)
  }
  let a=cyl(d,basic(0xffd45f),.155,.283,0,0,0,0);shine.push([d,i])
 }
 return (t,shot)=>{
  let a=t-at[17],rise=E(t,at[17]+1.38,at[18]+.02),shade=E(t,at[18]-.23,at[19]+.86)
  bg.uniforms.t.value=t
  shine.forEach(([d,i])=>{d.position.y=2.81-E(a,.05+.062*i,1.02+.051*i)*2.59+.202*sin(4*a+i);d.scale.setScalar(1-E(a,1.55,2.07))})
  grains.forEach(([b,c,ph])=>{b.position.copy(c.getPoint((1+.7*a+ph)%1));b.position.z+=.08;b.scale.setScalar(.052*E(a,1.55,2.27))})
  points.forEach(([q,j,k])=>q.scale.setScalar(.054*(.04+.96*E(rise, .06+.17*k+.23*(1-j),.64+.14*k+.17*(1-j)))))
  body.color.set(0xf1ab80).lerp(new T.Color(0xb8653a),.73*shade)
  mt.color.set(0xffbc90).lerp(new T.Color(0x96401f),shade)
  const z=E(a,1.15,2.81)-E(t,at[19]-.21,at[20]-.22)
  shot(.076*sin(a*1.2),.011,4.88-1.57*z,V(.018+.19*sin(1.44*a),.173-.28*z+.057*shade,.235),-.042*sin(a*1.6))
  return {titulo:a<1.8?'RAIOS UV':a<3.3?'MELANÓCITO':'MELANINA'}
 }
}
function cabine(s){
 const bg=back(s,0x9895eb,0x322268)
 const g=group(s),lid=group(g,0,.0,-.945)
 for(let a of [g,lid]){
  let y=a===g?-.12:.124
  rb(a,mat(0x454988,.32,.38),4.74,.498,1.95,.214,0,y*2.05,a===g?0:.945)
  rb(a,mat(0xcde8ff,.4),4.84,.19,1.96,.09,0,y*.7,a===g?0:.945)
  for(let i=0;i<9;i++){
    let p=cyl(a,basic(0xa4feff),.070,4.54,0,-.033*y*10,(i-4)*.201+(a===g?0:.945))
    p.rotation.z=PI/2
  }
 }
 rb(g,mat(0x3c4371,.42,.35),3.73,.68,1.53,.11,0,-.786,0)
 rb(g,mat(0x282c48,.36),3.92,.17,1.65,.068,0,-1.13,0)
 for(let i=0;i<3;i++)ball(g,basic(i?0x7afff6:0xffa23a),1.19+.153*i,-.27,.98,.045,.045,.013)
 return (t,shot)=>{
  const a=t-at[33],k=E(a,0,1.63),r=E(t,at[35]+.49,at[35]+.92)
  bg.uniforms.t.value=t
  lid.rotation.x=-.44-.72*k-.038*sin(2*t)
  shot(-.64+.353*E(a,0,5.99),.42-.146*E(a,0,5.58),6.21+.304*cos(a),V(0,.54,0),-.042*cos(a*1.28))
  return {titulo:a<1.98?'BRONZE ARTIFICIAL':'CÂMARAS UV',sub:a<1.98?'':r<.1?'EMITEM UV':'PROIBIDAS*',pintar:(ctx)=>{
   if(!r)return;ctx.save();ctx.globalAlpha=r;ctx.translate(534,901)
   for(let z of [0,1]){ctx.strokeStyle=z?'#eb3340':'#fff7e4';ctx.lineWidth=z?52:68;ctx.lineCap='round';ctx.beginPath();ctx.arc(0,0,314,0,2*PI);ctx.moveTo(-222,-222);ctx.lineTo(222,222);ctx.stroke()}
   ctx.font='900 48px "Avenir Next",sans-serif';ctx.fillStyle='#fff6d9';ctx.textAlign='center';ctx.fillText('*para fins estéticos',0,405);ctx.restore()
  }}
 }
}
function praia(s){
 const bg=mar(s),base=group(s,-1.06,.514,-.66),frasco=group(s,1.301,-.252,.304)
 cyl(base,mat(0xe9c076),.058,3.1,0,.03,0)
 const camisa=group(s,-.402,-.13,.314)
 const tecido=mat(0x0a7788,.62),gola=mat(0x043e55,.47)
 rb(camisa,tecido,1.26,1.62,.305,.134,0,0,0)
 for(let k of [-1,1]){
   const sleeve=rb(camisa,tecido,.432,1.47,.289,.13,k*.72,.019,0);sleeve.rotation.z=k*.373
   rb(camisa,gola,.398,.148,.293,.063,k*.945,-.594,0).rotation.z=k*.373
 }
 ball(camisa,gola,0,.792,.069,.308,.127,.142)
 for(let j=0;j<3;j++)rb(camisa,mat(0x58dcc5),1.21,.072,.029,.012,0,-.608+j*.161,.149)
 const m=[mat(0xeb4937,.72),mat(0xffedbd,.68)]
 for(let i=0;i<10;i++){
  grid(base,m[i%2],20,20,(u,v)=>{
   const a=(i+v)*PI/5, r=1.54*u
   return [r*cos(a),1.641-.64*u*u-.12*u**7*sin(v*PI),r*sin(a)]
  }).material.side=T.DoubleSide
 }
 ball(base,m[1],0,1.66,0,.089)
 const chapeu=group(s,1.43,-.22,.34),palha=mat(0xeca947,.76)
 ball(chapeu,palha,0,0,0,1.23,.076,1.13)
 cyl(chapeu,palha,.553,.48,0,.245,0,.686)
 cyl(chapeu,mat(0xb82236),.657,.14,0,.094,0,.692)
 ball(chapeu,palha,0,.471,0,.545,.08,.533)
 rb(frasco,mat(0xff9225,.41),1.03,1.87,.531,.211,0,0,0)
 rb(frasco,mat(0x145993,.4),.785,.25,.492,.073,0,-.926,0)
 ball(frasco,mat(0xfff7c4),0,.14,.259,.239,.239,.031)
 for(let i=0;i<12;i++){
  let a=i*PI/6
  let p=rb(frasco,m[1],.045,.13,.043,.02,.352*sin(a),.14+.352*cos(a),.265)
  p.rotation.z=-a
 }
 return (t,shot)=>{
  const a=t-at[40]
  bg.uniforms.t.value=t
  base.rotation.set(.14,a*.42,.268+.024*sin(t*1.8));frasco.rotation.set(.03,-.294+.223*sin(t*2.42),-.128)
  chapeu.position.y=.28+.135*sin(3*t)-6*(1-E(a,1.78,2.313))
  chapeu.scale.setScalar(.838)
  chapeu.rotation.set(.45+.086*sin(4*a),.07-.21*sin(a),-.23)
  frasco.visible=false
  frasco.position.y=-.318+.081*sin(t*2.4)-6*(1-E(a,1.67,2.23)); camisa.position.y=-.238+.041*cos(2.89*t)-6*(1-E(a,.82,1.52));camisa.rotation.y=.24*cos(t*2.5);camisa.rotation.z=.078+.07*cos(t)
  shot(.01,.017,5.79-.57*E(a,0,3),V(-.28+.28*E(a,1.26,2.28),.34,0))
  return {titulo:'PROTEJA A PELE'}
 }
}
