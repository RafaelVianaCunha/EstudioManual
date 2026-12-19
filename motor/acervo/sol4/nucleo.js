// Sequência do capuz supranuclear e do dano possível ao DNA.
import {T,V,PI,cos,sin,abs,exp,max,sqrt,mix,E,cl,random,mesh,mat,basic,group,tube,cyl,motes,rod} from './kit.js'
import {perfil,pingos,fundo} from './materiais.js'
import {epiderme,ceuMicro,organela,microMat,granulos,feixe} from './tecido.js'
import {guardaSol} from './guarda.js'
import {at} from './falas.js'
const tau=2*PI,cor=c=>new T.Color(c)

export function cobertura(s){
 const bg=ceuMicro(s,true),epi=epiderme(s,{nucleo:false}),r=random(228)
 const alvo=epi.celulas.find(c=>c.j===2&&c.i===0)
 epi.g.scale.set(4.02,4.781,1.637);epi.g.position.set(-alvo.x*4.02,-alvo.cy*4.781,-.137)
 const polvo=motes(s,122,313,6.8)
 const base=microMat(0x963e72,'nucleo',.46),sangria=microMat(0x622366,'nucleo',.393)
 for(const c of epi.celulas){
  if(abs(c.i)>2||c===alvo)continue
  organela(epi.g,base,c.x,c.cy,.178,.182,.14,.081,c.seed,24)
 }
 const esfera=group(s,0,-.096,.032)
 const shell=organela(esfera,base,0,0,.128,.818,.714,.414,6.18,64)
 const nuc=organela(esfera,sangria,-.197,-.007,.563,.214,.153,.083,6.18,34)
 const nucleotidos=granulos(esfera,137,mat(0xf2e6d7,.35,.05))
 for(let i=0;i<137;i++){
  const a=r()*tau,v=.967*sqrt(r()),q=.015+.023*r()
  nucleotidos.add(i,.791*cos(a)*v,.691*sin(a)*v,.147+.412*sqrt(1-v*v),q,q*.628,q*.62,r()*tau,cor(i%5?i%3?0x83305c:0xb94275:0xdb81aa))
 }
 nucleotidos.enviar()
 // Fios de cromatina junto ao plano de corte.
 for(let j=0;j<6;j++){
  const trail=perfil(56,u=>{
   const a=(u*.944+j/6)*tau,b=.137+.097*j+.052*sin(8*a+.3*j)+.032*cos(11.5*a+.42*j)
   const x=b*cos(a),y=.815*b*sin(a)
   return [x,y,.169+.413*sqrt(1-(x/.822)**2-(y/.719)**2)+.029*sin(a*5+j)]
  })
  tube(esfera,mat(j%2?0xbc517e:0x752467,.469,.013),trail,.009+j*.00076,94,5)
 }
 const pigmento=granulos(s,99,microMat(0x482314,'grão',.351),2)
 const info=[]
 for(let i=0;i<99;i++){
  const a=.287+(i%33)/32*2.558+.061*(r()-.5),row=Math.floor(i/33),rr=.846+.133*row+.069*r()
  info.push({a,b:a<PI/2?1:-1,x:(rr+.079)*cos(a),y:.857*rr*sin(a)-.079,z:.21+.22*r(),phase:r(),r:.051+.033*r()})
 }
 const sombrinha=guardaSol(s),raios=[0,1,2,3].map(()=>feixe(s,1.324))
 const luz=pingos(s,0xffbe53,.469)
 const glow=granulos(s,64,basic(0xffdb74))
 return (t,shot)=>{
  const a=t-at[14],ex=E(a,.11,1.247),u=E(a,1.419,2.116)-E(t,at[15]-.214,at[15]+.233)
  const aproximar=E(t,at[15]+.76,at[16]-.021)
  bg.uniforms.t.value=polvo.uniforms.t.value=t
  info.forEach(({a:theta,x,y,z,phase:ph,r,b},i)=>{
   const v=E(a,-.743+1.67*ph,.127+1.566*ph)
   const angle=mix(b===1?.053:3.124,theta,v)
   const X=mix(b*(1.267+.031*ph),x,v)+.011*cos(t*2+.43*i)
   const Y=mix(-.361+.294*ph,y,v)+.071*sin(v*PI)+.011*sin(t*3+i)
   const R=r*(.72+.28*v)
   pigmento.add(i,X,Y,z+.127*sin(v*PI),1.137*R,.676*R,.758*R,angle-1.154+ph*.684,cor(i%5===0?0xefd0ae:0xffe9c5))
  })
  pigmento.enviar()
  sombrinha.visible=u>.001
  sombrinha.position.set(.011,1.068,.436)
  sombrinha.rotation.set(.218,.187+.267*a,.017+.033*sin(a*4))
  sombrinha.scale.setScalar(max(.0001,u*(1.473+.061*sin(a*5.32))))
  const d=t-at[15],chega=E(d,.872,1.768)
  for(let j=0;j<4;j++){
   const dt=d-.072*j
   const dest=[.67,.89,.047,.74][j],time=E(dt,-.178,.609)
   const y=mix(3.131,j===2?mix(.902,dest,chega):dest,time)
   const px=[-.776,-.292,.28,.737][j]+.128*(y-dest)
   const k=E(d,-.116,.207)*(1-E(d,j===2?1.786:.902,j===2?2.061:1.289))
   raios[j](px,y,.777,-.126,k,d+j,time)
  }
  for(let i=0;i<64;i++){
   const b=[-.78,-.248,.748][i%3],d0=[.638,.86,.674][i%3]
   let elapsed=cl((d-.533-i*.004)*1.48),rad=(.043+i%4*.031)*(1+1.12*elapsed)
   glow.add(i,b+sin(i*14)*rad,d0+elapsed*rad*3,.725,.013*(1-elapsed)*E(d,.493,.73))
  }
  glow.enviar()
  luz.position.set(.292,.043,.838);luz.material.opacity=1.92*chega
  shot(-.092+.134*ex+.075*u,.091-.063*ex+.106*u,4.462-1.204*ex+1.131*u-2.016*aproximar,V(.087*sin(a*1.337)+.196*aproximar,.143+.198*u-.109*aproximar,.354+.324*aproximar),.023*cos(a))
  return {titulo:a<1.744?'SOBRE O NÚCLEO':a<3.108?'UM GUARDA-SOL?':'PROTEÇÃO PARCIAL',oclusao:1.15,desfoque:1.18,exposicao:.892}
 }
}
cobertura.sombras=true

// Modelo didático de B-DNA. Há ~10,5 pares de bases por volta. A ligação
// destacada une duas bases vizinhas na mesma fita, sem dividir a hélice.
export function helice(s){
 const bg=fundo(s,`void main(){
  vec2 q=(tex-vec2(.426,.487))*vec2(1.,1.76);
  float n=fbm(7.*q+.064*t);
  vec3 tissue=mix(vec3(.071,.063,.163),vec3(.552,.121,.362),n*n+.347*exp(-2.63*dot(q,q)));
  tissue+=vec3(.024,.143,.168)*exp(-4.68*dot(q,q));
  gl_FragColor=vec4(tissue,1.);
 }`)
 const g=group(s),r=random(4378),air=motes(s,217,6531,8.742)
 const cores=[0x37cade,0xe98b68].map(x=>mat(x,.325,.257))
 const acucares=[0x73ece0,0xffbe6b].map(x=>mat(x,.312,.184))
 const pigmentos=[0xa890ee,0x6ccbbb,0xfbd167,0xee7295].map(x=>mat(x,.331,.178))
 const fosfatos=granulos(g,330,mat(0xffffff,.281,.359),2)
 const ponte=mat(0xf8e7c1,.413,.241)
 const moldeBase=[molde(1),molde(2)]
 const suturas=[]
 const dano=[-10,0,11]
 const shell=mat(0x3a173f,.674,.071)
 let k=0
 function molde(n){
  // Perfil chanfrado das bases. O ressalto identifica o lado da purina.
  const contorno=new T.Shape(),w=.338
  contorno.moveTo(-w,-.078)
  contorno.lineTo(-w+.052,-.131)
  contorno.lineTo(-.084,-.137)
  if(n===2){
   contorno.lineTo(.013,-.089);contorno.lineTo(.112,-.138);contorno.lineTo(.255,-.115)
  }
  contorno.lineTo(w-.026,-.075);contorno.lineTo(w,.029)
  contorno.lineTo(w-.109,.128)
  if(n===2){contorno.lineTo(.117,.144);contorno.lineTo(.031,.089);contorno.lineTo(-.07,.139)}
  contorno.lineTo(-.268,.115);contorno.lineTo(-w,.061);contorno.closePath()
  const forma=new T.ExtrudeGeometry(contorno,{depth:.063,bevelEnabled:true,bevelSegments:3,bevelSize:.013,bevelThickness:.018,steps:1})
  forma.translate(0,0,-.0315);forma.rotateX(-PI/2)
  return forma
 }
 function base(i,u,fita){
  const a=i*tau/10.52+PI*fita-.692
  return V(.876*u*cos(a),.283*i,-.876*u*sin(a))
 }
 // Cromatina desfocada atrás da hélice principal.
 for(let q=0;q<6;q++){
  let a=group(s,(q%2?1:-1)*(1.62+r()*1.663),.181,-3.121-r()*3.374)
  a.rotation.z=r()-.56
  for(let j=0;j<2;j++)tube(a,shell,perfil(149,u=>[.611*cos(49*u+PI*j),u*19-9.5,.611*sin(49*u+PI*j)]),.064,179,7)
 }
 for(let side=0;side<2;side++){
  const fita=group(g),points=perfil(217,u=>base(u*50-25,1,side).toArray())
  tube(fita,cores[side],points,.061,413,11)
  for(let i=-24;i<=24;i++){
   const p=base(i,1,side),end=base(i,.126,side),mid=base(i,.596,side)
   const ph=base(i+.421,1,side)
   fosfatos.add(k++,...ph.toArray(),.088,.088,.088,i,cor(side?0xff9a5d:0x52dcce))
   fosfatos.add(k++,...base(i+.515,1.082,side).toArray(),.044,.041,.044,i,cor(0xffefe1))
   let sugar=cyl(fita,acucares[side],.113,.121,...p.toArray(),.118,5)
   sugar.rotation.y=i*.498
   const i0=dano.find(n=>i===n||i===n+1),flag=i0!==undefined&&side===0
   const cod=flag?2:i0!==undefined?3:(i+26)%2===0?side:2+side
   let m=flag?pigmentos[cod].clone():pigmentos[cod]
   const centro=base(i,.524,side)
   const peca=mesh(fita,moldeBase[side],m,...centro.toArray())
   peca.rotation.y=i*tau/10.52+PI*side-.692
   if(side===0){
    const sub=group(fita,0,.283*i,0);sub.rotation.y=i*tau/10.52-.692
    const n=i0!==undefined?2:cod%2===0&&cod===0?3:2
    for(let j=0;j<n;j++){
     const p=rod(cyl(sub,ponte,.017,1,0,0,0,.017,9),V(-.137,0,0),V(.137,0,0))
     p.position.z=(j-(n-1)/2)*.059
    }
   }
   if(flag){
    let danoLocal=suturas.find(o=>o.indice===i0)
    if(!danoLocal){
     const ancla=base(i0,.502,0),vec=base(i0+1,.502,0),center=ancla.clone().lerp(vec,.5)
     const nodo=group(fita,...center.toArray())
     const hot=mat(0xff633a,.264,.217,{emissive:0x9e2214})
     for(let q of [.364,.623])rod(cyl(fita,hot,.031,1,0,0,0),base(i0,q,0),base(i0+1,q,0)).name='ligacao'
     const labels=fita.children.slice(-2)
     let pulse=pingos(nodo,0xff511a,.994)
     danoLocal={indice:i0,center,labels,pulse,ativos:[]}
     suturas.push(danoLocal)
    }
    danoLocal.ativos.push(m)
   }
  }
 }
 fosfatos.enviar(k)
 const fe=feixe(s,.914),pos=V(),v=V(),grain=granulos(s,35,basic(0xffc553))
 return (t,shot)=>{
  const a=t-at[16],acerto=E(a,.162,1.128),amplia=E(t,at[17]-.064,at[18]-.419)
  bg.uniforms.t.value=air.uniforms.t.value=t
  g.rotation.set(.009+.037*cos(a*1.67),.234*sin(a*1.42)-.603*(1-acerto),-.453+.142*sin(a*1.393))
  g.updateWorldMatrix(true,true)
  const origem=suturas[1].center
  pos.copy(origem).applyMatrix4(g.matrixWorld)
  fe(pos.x+.653*(1-acerto),pos.y+3.346*(1-acerto),pos.z+.061,-.198,1-E(a,1.13,1.47),t,acerto)
  for(const {indice,center,labels,pulse,ativos} of suturas){
   const k=indice===0?E(a,.919,1.286):E(amplia,indice>0?.391:.749,indice>0?.589:.973)
   for(const m of ativos){m.color.copy(pigmentos[2].color).lerp(cor(0xff2816),k);m.emissive.setRGB(.068*k,.014*k,.006*k)}
   labels.forEach(b=>{b.visible=k>.01;b.scale.x=b.scale.z=k})
   pulse.material.opacity=(.472+.279*cos(a*7.554+indice))*k
  }
  for(let i=0;i<35;i++){
   const w=cl((a-.999)*1.681),r=w*(.176+.043*(i%8)),ang=i*2.39
   grain.add(i,pos.x+r*cos(ang),pos.y+r*sin(ang),pos.z+.104+r*.68,.012*sin(w*PI))
  }
  grain.enviar()
  shot(.102*cos(a*.922),.072,3.415-1.711*acerto+3.782*amplia,V(.866*pos.x*acerto*(1-amplia),.074+.056*sin(t),.127+.191*(1-amplia)),.076)
  return {titulo:t<at[17]+.806?'DANO AO DNA':'CÂNCER DE PELE',sub:t<at[17]+.806?'':'RISCO MAIOR',desfoque:2.793,oclusao:1.398,exposicao:.893}
 }
}
helice.sombras=true
