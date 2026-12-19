import {T,PI,V,sin,cos,abs,mix,max,min,cl,random,group,mesh,rb,mat,ball,rod,cyl,tube,E,grid} from './kit.js'
const tau=PI*2
const branco=mat(0xfff5dc),jade=mat(0x068b8b),melon=mat(0xfc674b),ouro=mat(0xffb832),goma=mat(0xdba172),noite=mat(0x142943)
const peles=[mat(0xe9905e,.68,0),mat(0xa85b3e,.66,0)],unha=[mat(0xf8a87d),mat(0xd68263)],olho=mat(0x231725,.23),luz=mat(0xfffdfa),cilio=mat(0x361526,.72)
const cache=new Map()
function tecido(cor){
 if(cache.has(cor))return cache.get(cor)
 const r=random(cor),s=128,d=new Uint8Array(s*s*4)
 for(let y=0;y<s;y++)for(let x=0;x<s;x++){
  const c=201+sin(2*PI*(x+y)/4)*15+24*r()+12*sin(PI*.5*x)*cos(PI*.5*y)
  d.set([c,c,c,255],(y*s+x)*4)
 }
 const mapa=new T.DataTexture(d,s,s)
 mapa.wrapS=mapa.wrapT=T.RepeatWrapping;mapa.repeat.set(4,3);mapa.magFilter=T.LinearFilter;mapa.minFilter=T.LinearMipmapLinearFilter;mapa.generateMipmaps=true;mapa.needsUpdate=true
 const m=mat(cor,.79,0,{map:mapa,bumpMap:mapa,bumpScale:.009})
 cache.set(cor,m);return m
}
// Seções elípticas interpoladas, com deslocamento do eixo ao longo do corte.
function perfil(g,m,ys,det=40,warp=null){
 const curve=new T.CatmullRomCurve3(ys.map(([y,r,z])=>V(r,y,z)),false,'catmullrom',.37),dx=ys.map(a=>a[3]||0),dz=ys.map(a=>a[4]||0)
 let data=[],uv=[],tri=[],H=(ys.length-1)*3
 for(let j=0;j<=H;j++){
  const t=j/H,p=curve.getPoint(t),a=min(ys.length-2,Math.floor(j/3)),f=j/3-a
  const X=mix(dx[a],dx[a+1],f),Z=mix(dz[a],dz[a+1],f)
  for(let i=0;i<=det;i++){
   let u=i/det,b=tau*(u-.5),K=warp?warp(b,t,p.y):1
   data.push(X+p.x*K*sin(b),p.y,Z+p.z*K*cos(b));uv.push(u,t)
   let n=data.length/3-1
   if(i&&j)tri.push(n-det-2,n-det-1,n,n-det-2,n,n-1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(data,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(tri);geo.computeVertexNormals();return mesh(g,geo,m)
}
function anel(g,m,x,y,z,rx,rz,d){
 let o=mesh(g,new T.TorusGeometry(1,d/rx,8,48),m,x,y,z)
 o.rotation.x=PI/2;o.scale.set(rx,rz,rx);return o
}
function fis(g,m,pts,r,n=19){
 const a=new T.CatmullRomCurve3(pts.map(p=>V(...p))),b=new T.TubeGeometry(a,n,r,7)
 const pos=b.attributes.position,base=V(),pt=V()
 for(let i=0;i<=n;i++){
  let f=i/n;a.getPointAt(f,base)
  for(let k=0;k<8;k++){
   let j=i*8+k
   pt.fromBufferAttribute(pos,j).sub(base).multiplyScalar(.07+.93*Math.pow(sin(f*PI),.52)).add(base)
   pos.setXYZ(j,pt.x,pt.y,pt.z)
  }
 }
 return mesh(g,b,m)
}
function tampa(g,skin,top){
 const o=mesh(g,new T.SphereGeometry(.196,30,12),skin)
 const pos=o.geometry.attributes.position
 // A borda da pálpebra percorre uma esfera sem deformar a íris.
 function shape(f){
  const end=top?1.109+.559*f:1.071+.438*f
  for(let j=0;j<=12;j++)for(let i=0;i<=30;i++){
   const x=i/30*PI*1.095-.0475*PI,a=top?j/12*end:PI-(1-j/12)*end
   pos.setXYZ(j*31+i,-.196*cos(x)*sin(a),.196*cos(a),.196*sin(x)*sin(a))
  }
  pos.needsUpdate=true;o.geometry.computeVertexNormals()
 }
 shape(0);return shape
}
function olhos(g,q,sign){
 const skin=peles[q],n=group(g,sign*.286,-.076,.553)
 n.rotation.y=.358*sign;n.scale.set(1,.945,.997)
 ball(n,branco,0,0,0,.189)
 const iris=group(n)
 ball(iris,cilio,0,0,.16,.113,.119,.031)
 ball(iris,mat(q?0x67372b:0x8c4a22),0,0,.166,.099,.105,.027)
 ball(iris,olho,0,.008,.18,.073,.079,.016)
 ball(iris,luz,-.033,.042,.19,.022,.023,.007)
 ball(iris,luz,.041,-.021,.19,.009,.01,.005)
 let sup=tampa(n,skin,true),inf=tampa(n,skin,false)
 const lash=group(n)
 fis(lash,cilio,[[-.166,0,.074],[-.089,.025,.171],[0,.03,.191],[.091,.022,.171],[.175,0,.063]],.011)
 let brow=group(g,0,.128,0)
 fis(brow,q?olho:mat(0x5a2519),[[.12*sign,-.01,.718],[.202*sign,.038,.714],[.322*sign,.055,.654],[.456*sign,.028,.568]],.039)
 return (k,angle,x)=>{
  let b=1-E(abs(((k+q*.906+.9)%3.13)-1.61),.029,.124)
  sup(b);inf(b)
  iris.visible=b<.57
  iris.rotation.x=.049+.45*angle;iris.rotation.y=x-.105*sign
  lash.rotation.x=-.396+.597*b
  brow.position.y=.128+.021*sin(3*k+q)
 }
}
function penteado(g,q){
 const m=mat(q?0x281722:0x512114,.52,.01),hi=mat(q?0x462932:0x803922,.58,.01),low=mat(q?0x180d17:0x37161b,.54,.02)
 const rnd=random(83+q),hair=group(g)
 // Touca contínua com linha de implantação mais baixa junto à nuca.
 const cap=grid(hair,m,75,23,(u,v)=>{
  const a=(u-.5)*tau,b=.002+v*(1.02+1.389*E(abs(a),.79,2.3)+.04*cos(5*a))
  return [.817*sin(a)*sin(b),.923*cos(b)+.062,.813*cos(a)*sin(b)-.041]
 })
 m.side=T.DoubleSide
 if(q){
  // Cachos desenhados em espiral sobre mechas com direções diferentes.
  for(let j=0;j<4;j++)for(let i=0;i<13;i++){
   const a=(i+j*.44)*tau/13,b=.23+j*.331+.093*rnd(),r=.14+.074*rnd()
   const lock=group(hair,.794*sin(a)*sin(b),.866*cos(b)+.117,.757*cos(a)*sin(b)-.028)
   lock.rotation.set(rnd()*1.08,.29*cos(a),a*3)
   ball(lock,i%3===1?low:m,0,0,0,r,r*1.05,r*.935)
   let sw=[]
   for(let t=0;t<=15;t++){let k=t/15*PI*2.5;sw.push([r*.85*cos(k),r*.87*sin(k),r*(.405+t*.021)])}
   fis(lock,i%2?hi:m,sw,r*.13,17)
  }
  for(let side of [-1,1])fis(hair,m,[[side*.673,.449,.346],[side*.742,.221,.19],[side*.756,.025,.137]],.081)
 }else{
  // Franjas curvas afiladas com reflexos de mechas.
  for(let j=0;j<11;j++){
   let f=j/10,x=mix(-.645,.718,f),s=x*.56-.194
   const pts=[[s,.852,.234],[x-.113,.687,.443-.217*x*x],[x-.016,.522-.09*cos(f*4),.671-.624*x*x],[x+.12,.314+.083*sin(f*5),.681-.497*x*x]]
   fis(hair,j%4===1?hi:m,pts,.158-.035*f)
   for(let i=0;i<3;i++)fis(hair,i===1?low:hi,pts.map(([x,y,z],n)=>[x+.029*(i-1),y+.011*sin(i+n),z+(.123-.019*f)*sin(n*PI/3)]),.008)
  }
  for(let side of [-1,1]){
   fis(hair,m,[[side*.622,.588,.297],[side*.704,.358,.337],[side*.7,.021,.286],[side*.728,-.231,.207]],.093)
   fis(hair,hi,[[side*.645,.588,.35],[side*.704,.358,.386],[side*.7,.021,.361],[side*.728,-.213,.227]],.013)
  }
  const bun=group(hair,-.261,.917,-.399)
  bun.rotation.z=.183
  ball(bun,m,0,.036,0,.426,.37,.404)
  for(let i=0;i<13;i++){
   let a=tau*i/13,b=group(bun);b.rotation.y=a
   fis(b,i%4?m:hi,[[0,-.24,.18],[-.114,-.053,.363],[0,.181,.338],[.105,.332,.176],[.016,.312,-.055]],.116)
  }
  anel(bun,jade,0,-.164,0,.419,.41,.066)
  for(let sign of [-1,1]){
   let bow=ball(bun,jade,.138*sign,-.136,.447,.149,.1,.06);bow.rotation.z=.36*sign
   fis(bun,branco,[[.013*sign,-.147,.48],[.1*sign,-.135,.505],[.198*sign,-.117,.499]],.008)
  }
  ball(bun,ouro,0,-.143,.493,.06)
  for(let i=0;i<2;i++)fis(hair,i?ouro:melon,[[-.698,.363+i*.062,.403],[-.603,.384+i*.062,.552],[-.456,.397+i*.062,.714]],.026)
 }
 for(let j=0;j<42;j++){
  let a=1.696+2.889*j/41,sw=[]
  for(let i=0;i<8;i++){let b=.39+i*.231,t=a+.105*cos(b*1.71);sw.push([.824*sin(t)*sin(b),.935*cos(b)+.064,.818*cos(t)*sin(b)-.043])}
  fis(hair,j%4===1?hi:low,sw,.005+rnd()*.007)
 }
}
function cabeca(g,q){
 let head=group(g,0,.762,0),s=peles[q],m=mat(q?0x80402f:0xc36b48,.73,0)
 perfil(head,s,[[-.793,.035,.07,0,.223],[-.775,.18,.238,0,.18],[-.697,.384,.415,0,.126],[-.556,.566,.568,0,.068],[-.31,.726,.682,0,.031],[-.12,.767,.707,0,.006],[.24,.765,.706],[.52,.697,.653],[.719,.496,.477],[.835,.239,.215],[.86,.01,.01]],56)
 let anim=[]
 for(let i of [-1,1]){
  const ear=group(head,i*.736,-.157,-.008)
  ear.rotation.y=i*.741
  ball(ear,s,0,0,0,.144,.217,.105)
  ball(ear,m,0,0,.067,.099,.139,.057)
  fis(ear,s,[[-.046*i,-.086,.11],[.031*i,-.068,.125],[.069*i,.05,.107],[0,.122,.095],[-.06*i,.066,.102]],.022)
  if(!q)ball(ear,ouro,0,-.147,.084,.036)
  anim.push(olhos(head,q,i))
  for(let j=0;j<4;j++){
   const x=.343+j*.042,y=-.244-.044*sin(1.81*j)
   ball(head,m,i*x,y,.707*Math.sqrt(1-(x/.746)**2)+.01,.011+j*.001)
  }
 }
 ball(head,s,0,-.232,.696,.104,.079,.092)
 for(let i of [-1,1])ball(head,m,.045*i,-.264,.765,.018,.007,.008)
 const mouth=group(head,0,-.406,.683)
 fis(mouth,mat(q?0x491c23:0x7a3027),[[-.178,.048,-.02],[-.102,.008,-.003],[0,0,0],[.109,.012,-.004],[.177,.057,-.02]],.018)
 fis(mouth,m,[[-.088,-.008,-.002],[0,-.028,.002],[.101,0,-.004]],.017)
 penteado(head,q)
 return {head,anima(t,angle,x){for(let a of anim)a(t,angle,x);mouth.scale.x=1+.13*sin(2*t+q)}}
}
function tenis(g,q,i,x,z){
 const cal=group(g,x,-5.55,z);cal.rotation.y=.15*i
 const cor=tecido(q?0xffb227:0xeb5544)
 rb(cal,goma,.491,.106,.835,.05,0,.059,.118)
 rb(cal,branco,.512,.114,.863,.049,0,.123,.113)
 rb(cal,cor,.485,.281,.761,.105,0,.249,.076)
 ball(cal,branco,0,.208,.376,.241,.117,.179)
 rb(cal,branco,.301,.192,.246,.071,0,.33,.148)
 for(let k=0;k<3;k++)tube(cal,branco,[[-.164,.357,.29-.066*k],[0,.401,.281-.064*k],[.164,.357,.29-.066*k]],.021)
 for(let j=0;j<4;j++)rb(cal,branco,.029,.049,.012,.004,-.095+.063*j,.109,.545)
}
function roupa(g,q){
 const blusa=tecido(q?0x018e9b:0xffae33),jeans=tecido(q?0x274569:0x294b75),vivo=tecido(q?0x073e55:0xcf4827),linha=mat(0xc39b6b)
 const trama=(a,t,y)=>1+.009*cos(11*a-.94*y)+.014*sin(22*y+4*a)*E(-y,1.645,2.746)
 perfil(g,blusa,[[-2.843,.569,.349],[-2.788,.624,.371],[-2.717,.598,.368],[-2.605,.639,.366],[-2.372,.568,.334],[-1.872,.596,.344],[-1.475,.633,.367],[-1.115,.643,.351],[-.965,.567,.325],[-.85,.365,.286],[-.795,.191,.151]],54,trama)
 cyl(g,peles[q],.236,.537,0,-.708,0,.217)
 anel(g,branco,0,-.807,0,.303,.256,.062)
 anel(g,vivo,0,-.797,0,.361,.318,.019)
 if(q){
  for(let [y,h,m] of [[-1.357,.167,branco],[-1.552,.123,tecido(0xffbe45)],[-1.68,.048,branco]])perfil(g,m,[[y-h*.5,.651,.376],[y+h*.5,.659,.381]],44)
  rb(g,vivo,.124,.392,.058,.024,0,-1.051,.333)
  for(let j=0;j<2;j++)ball(g,branco,0,-.956-.15*j,.368,.032,.032,.013)
  const patch=group(g,.318,-1.414,.328);patch.rotation.y=.392
  ball(patch,noite,0,0,0,.116,.144,.031)
  ball(patch,ouro,0,.026,.022,.065,.066,.019)
  fis(patch,branco,[[-.1,-.024,.022],[-.046,-.039,.05],[.092,.055,.039]],.014)
 }else{
  rb(g,jeans,.796,.978,.121,.057,0,-1.992,.335)
  rb(g,jeans,.89,.442,.111,.049,0,-2.153,-.33)
  rb(g,tecido(0x476791),.512,.402,.053,.024,0,-1.966,.414)
  for(let side of [-1,1]){
   const costas=rb(g,jeans,.16,1.69,.105,.029,side*.023,-1.622,-.334)
   costas.rotation.z=side*.48;costas.rotation.x=.065
   tube(g,jeans,[[side*.319,-1.001,-.29],[side*.378,-.882,-.24],[side*.401,-.857,-.102],[side*.394,-.855,.103],[side*.352,-.888,.247],[side*.315,-1.009,.268]],.079)

   const fita=rb(g,jeans,.159,.781,.106,.036,.377*side,-1.215,.291)
   fita.rotation.z=.247*side;fita.rotation.x=-.116
   ball(g,ouro,.317*side,-1.579,.4,.056,.06,.022)
   tube(g,linha,[[.224*side,-1.785,.445],[.216*side,-2.098,.445],[.08*side,-2.129,.445]],.008)
  }
  ball(g,ouro,0,-1.949,.447,.061,.062,.019)
  for(let j=0;j<6;j++)ball(g,branco,.082*cos(j*PI/3),-.025+ .083*sin(j*PI/3)-1.924,.445,.042,.042,.017)
  perfil(g,jeans,[[-2.905,.623,.391],[-2.795,.657,.406],[-2.644,.67,.391],[-2.34,.612,.361],[-2.304,.613,.385],[-2.24,.592,.374]],52,trama)
 }
 const nivel=q?-2.747:-2.35
 anel(g,q?vivo:jeans,0,nivel,0,.62,.382,.047)
 perfil(g,jeans,[[-3.1,.416,.248],[-2.948,.593,.358],[-2.78,.633,.378],[-2.68,.582,.338]])
 for(let i of [-1,1]){
  const x=.376*i,z=(i===1?.09:-.09)*(q?-1:1)
  perfil(g,jeans,[[-4.962,.223,.227,x,z],[-4.866,.248,.243,x,z],[-4.796,.239,.242,x,z],[-4.664,.259,.255,x,z],[-4.239,.268,.277,x-.014*i,z*.74],[-4.165,.273,.291,x-.023*i,z*.72],[-4.062,.241,.269,x-.019*i,z*.8],[-3.95,.273,.279,x-.021*i,z*.88],[-3.55,.292,.332,.311*i,z*.456],[-2.966,.319,.351,.281*i,0],[-2.76,.241,.257,.28*i,0]],32,trama)
  cyl(g,branco,.176,.314,x,-5.008,z)
  cyl(g,tecido(q?0x42608a:0x52749a),.256,.153,x,-4.854,z)
  for(let j=0;j<2;j++)anel(g,linha,x,-4.815-j*.087,z,.254,.254,.006)
  tube(g,linha,[[.624*i,-2.843,.073],[.584*i,-3.59,.091],[.609*i,-4.229,z+.101],[.627*i,-4.777,z+.083]],.008)
  tenis(g,q,i,x,z)
 }
 return blusa
}
function braco(g,q,d,cor){
 let skin=peles[q],top=group(g),fore=group(g)
 const sleeve=perfil(top,cor,[[0,.121,.12],[.056,.188,.189],[.237,.233,.224],[.39,.228,.221],[.512,.219,.212],[.59,.183,.194],[.692,.123,.135],[.724,.012,.012]])
 sleeve.position.y=.473
 const wrist=perfil(fore,skin,[[0,.156,.154],[.239,.166,.161],[.66,.126,.131],[.88,.119,.126],[1,.123,.115]],23)
 anel(top,branco,0,.541,0,.192,.187,.024)
 anel(top,q?ouro:melon,0,.614,0,.221,.217,.014)
 cyl(top,skin,.172,.573,0,.303,0,.158)
 const joint=ball(g,skin,0,0,0,.157)
 const hand=group(g)
 ball(hand,skin,0,0,0,.142,.171,.107)
 for(let j=0;j<4;j++){
  let x=(j-1.5)*.063,y=-.277-.049*sin(j*1.338)
  ball(hand,skin,x,.5*y-.047,.015,.043,-.419*y,.059)
  ball(hand,unha[q],x,y+.052,.066,.026,.034,.009)
 }
 ball(hand,skin,-.141*d,-.023,.038,.062,.123,.075).rotation.z=-d*.39
 return (shoulder,elbow,target,free)=>{
  const point=target.clone()
  rod(top,elbow,shoulder);rod(fore,elbow,point)
  top.position.copy(elbow);fore.position.copy(elbow)
  joint.position.copy(elbow)
  hand.visible=free
  hand.position.copy(point).add(V(0,-.088,.02))
  hand.rotation.set(.083,d*.83,-d*.04)
 }
}
export function pessoa(s,q){
 const g=group(s),pivot=group(g,0,-.59,0),{head,anima}=cabeca(pivot,q),blusa=roupa(g,q)
 const sides=[braco(g,q,-1,blusa),braco(g,q,1,blusa)]
 return {g,head,pose(k,rx,ry,rz,look,links={}){
  pivot.rotation.set(rx,ry,rz,'ZXY')
  anima(k,look,-.216*(q?1:-1)*look)
  for(let i of [-1,1]){
   const s=V(i*.563,-1.044,.019),grip=links[i]
   let wrist=grip?g.worldToLocal(grip.getWorldPosition(V())):V(i*.792,-2.807,.124+.057*cos(k*2+q+i))
   const dir=wrist.clone().sub(s),d=dir.length();dir.normalize()
   let bend=grip?V(.705*i,-.916,-.081):V(i*.313,-.237,-.914)
   bend.addScaledVector(dir,-bend.dot(dir)).normalize()
   const elbow=s.clone().lerp(wrist,.496).addScaledVector(bend,grip?Math.sqrt(max(.022,.913*.913-d*d*.25)):.135)
   sides[i<0?0:1](s,elbow,wrist,!grip)
  }
 }}
}
export function segurar(g,q,sign,below=false){
 const p=group(g),m=peles[q]
 ball(p,m,.02*sign,0,-.092,.154,.146,.132)
 const contact=group(p,.121*sign,-.07,-.103)
 for(let j=0;j<4;j++){
  let y=.091-j*.069
  const a=group(p,0,y,.052)
  a.rotation.z=.103*sign
  ball(a,m,-.025*sign,0,0,.121+.022*sin(j),.043,.054)
  ball(a,unha[q],-.109*sign,0,.041,.036,.022,.009)
 }
 ball(p,m,-.076*sign,.079,-.217,.126,.064,.051).rotation.z=-.451*sign
 if(below)p.rotation.z=-sign*PI/2
 return {p,contact}
}
