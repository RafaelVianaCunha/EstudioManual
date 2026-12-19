import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,tube,grid,shader} from './kit.js'

// Um grão com fiapos azul-acinzentados permite seguir a mesma partícula em todos os planos.
function poeira(root){
 const rnd=random(8991),blob=group(root)
 const p=[0x384467,0x6182ad,0x9ec7de,0x484d75,0x274264,0x708fae].map(c=>mat(c,.85,0,{flatShading:true}))
 mesh(blob,new T.IcosahedronGeometry(.072,1),p[4])
 for(let j=0;j<47;j++){
  let z=rnd()*2-1,a=PI*2*rnd(),w=sqrt(1-z*z),dir=V(w*cos(a),w*sin(a),z),l=.045+rnd()*.039
  let f=mesh(blob,new T.IcosahedronGeometry(.016+.018*rnd(),0),p[j%p.length])
  f.position.copy(dir).multiplyScalar(l)
  f.rotation.set(4*rnd(),3*rnd(),3*rnd())
  if(j<24){
   let q=V(-dir.y,dir.x,0)
   const bend=(rnd()-.5)*.148
   const at=(l,o)=>dir.clone().multiplyScalar(l).addScaledVector(q,o).toArray()
   tube(blob,p[(j+1)%p.length],[at(.042,0),at(.087,bend*.48),at(.115,bend),at(.115+.055*rnd(),bend*.46)],.003+.0025*rnd(),14,5)
  }
 }
 tube(blob,p[2],[[-.11,.074,0],[-.106,.037,.058],[-.036,.001,.084],[.044,.047,.084],[.12,.035,.046]],.006)
 tube(blob,p[1],[[-.135,-.07,.015],[-.12,0,.017],[.01,.013,.083],[.076,.107,.02],[.106,.117,.021]],.006)
 return blob
}
export function autolimpeza(s,piso,topo){
 const root=group(s),flake=group(root)
 const grain=poeira(flake),rnd=random(21888)
 const wisps=[],chips=[],skin=[],skinRed=mat(0xe97761,.75,0),skinGold=mat(0xffbe82,.71,0),skinLight=mat(0xffdd93,.67,0)
 const orange=mat(0xf09920,.55,.02,{flatShading:true}),caramel=mat(0xcc6619,.55,0,{flatShading:true})
 for(let j=0;j<26;j++){
  let dot=mesh(root,new T.IcosahedronGeometry(.007+.012*rnd(),1),mat(j%2?0x779bb7:0xb0d4dc,.69,0))
  wisps.push([dot,rnd(),rnd(),rnd()])
 }
 // Pequenas escamas da cera antiga que se desprendem na abertura.
 for(let i=0;i<17;i++){
  let q=mesh(root,new T.DodecahedronGeometry(.043+.034*rnd(),0),i%3?orange:caramel)
  q.scale.set(1.13,.42+.16*rnd(),.77)
  chips.push([q,rnd(),rnd(),rnd()])
 }
 for(let k of [-1,1]){
  const w=.174
  for(let j=0;j<26;j++){
   const unit=group(root)
   const cell=rb(unit,j%2?skinGold:skinRed,w*.99,.084,.071,.034,0,0,0)
   let nucleus=ball(unit,j%2?skinRed:skinLight,0,0,.034,.037,.014,.009)
   skin.push({unit,k,j,w})
  }
 }
 // Depósitos finos continuam presentes mesmo após a saída do fragmento.
 const residue=[]
 for(let j=0;j<7;j++){
  const x=1.075+j*.126
  const a=ball(root,mat(0xffa137,.39),x,piso(x)+.022,-.065,.127,.036+rnd()*.017,.094)
  a.rotation.z=Math.atan((piso(x+.01)-piso(x-.01))/.02)
  residue.push({a,x})
 }
 function animate(t,shot,mass,sw){
  root.visible=true
  const e=(a,b)=>E(t,a,b)
  s.background.setHex(0x174758).lerp(new T.Color(0x70b8c1),.683*(e(15.422,15.81)-e(18.203,19.68)+e(32.31,35.26)-e(37.21,37.64)))
  let back=e(13.035,13.88),away=e(13.88,14.69),soft=e(14.02,14.96),leave=e(34.75,35.96)
  const shift=.688*e(23.31,27.99)+.185*e(27.95,31.67)+.316*e(31.72,34.94)
  const particleX=1.076+shift,turn=1.18*leave
  const tilt=Math.atan((piso(particleX+.04)-piso(particleX-.04))/.08)
  let fall=max(0,t-35.956)
  const center=V(particleX+.226*leave+.784*fall,piso(min(2.064,particleX))+.113-.164*leave-1.858*fall*fall,.031+.019*leave)
  const rot=tilt*(1-leave)-turn-.91*fall
  const dry=e(32.72,35.18)
  mass.uniforms.stage.value=1-back
  mass.uniforms.mode.value=soft
  mass.uniforms.crumb.value.set(center.x,center.y,rot,dry)
  mass.uniforms.drop.value=leave
  sw.root.position.set(3.447-3.634*e(13.05,13.25)+1.434*back+2.635*away,.076-.23*e(13.03,13.37)+.259*e(13.37,14.03)+.177*away,.0)
  sw.root.rotation.set(.127,-.016,.016+.087*away)
  sw.bit.scale.setScalar(1-back)
  sw.root.visible=t<14.75
  let loose=e(15.54,16),land=e(16.93,18.707)
  flake.visible=loose>.001&&t<37.69
  const yoff=.256-.038*dry-.06*leave+.016*exp(-12*max(0,t-18.695))*sin(27*max(0,t-18.695))
  const stick=center.clone().add(V(-sin(rot)*yoff,cos(rot)*yoff,.038))
  let dot=V(3.406-.561*loose+.081*sin(5*t),.251+.082*sin(5*t),.092)
  dot.lerp(stick,land)
  dot.y+=sin(PI*land)*(.146+.083*sin(t*7))
  flake.position.copy(dot)
  flake.rotation.set(.17*sin(6*t)*(1-land),.33+2.76*land,5*(1-land)+rot)
  grain.scale.setScalar(.94+.12*(1-land))
  for(const [f,a,b,c] of wisps){
   let u=(a+.27*(t-15))%1
   f.visible=t>=15.5&&t<19.15&&u>=0
   if(!f.visible)continue
   const x=3.86-u*2.682
   f.position.set(x,mix(-.273,.28,b)+.104*sin(t*4+a*8)+.145,.249*c)
   f.scale.setScalar(.92*e(15.5,16.1)*(1-e(18.1,19.145))*E(u,.0,.088)*(1-E(u,.801,1)))
  }
  const light=e(21.24,22.23)-e(33.76,34.61)
  for(const {unit,k,j,w} of skin){
    const x=-1.814+((j*w+shift)%4.524)
    const fn=k<0?piso:topo
    const a=light*E(x,-1.696,-1.485)*(1-E(x,1.966,2.12))
    unit.visible=a>.001
    if(!unit.visible)continue
    unit.position.set(x,fn(x)+.025*k,.043)
    unit.rotation.z=Math.atan((fn(x+.019)-fn(x-.019))/.038)
    unit.scale.set(1.04,a,a)
  }
  for(let {a,x} of residue)a.visible=t>27.92&&x<particleX-.29
  for(let [q,a,b,c] of chips){
   const age=t-(35.32+.78*a)
   q.visible=age>0&&age<1.69
   if(!q.visible)continue
   q.position.set(2.164+.288*b+(.366+1.08*c)*age,-.81+.118*c-.334*a-(.85+1.73*b)*age*age,b*.355)
   q.rotation.set(4*age,a*8+age*5,3*c+age*6)
   q.scale.y=.54*E(age,0,.117)
  }
  let az=.313,el=.081,width=5.123,aim=V(.086,.043,.02),roll=.021
  if(t<15.47){
    let a=e(14.414,15.47)
    width-=2.708*a
    az+=.076*back-.42*a
    aim.lerp(V(1.75,.005,.026),a)
  }else if(t<19.67){
    let follow=e(16.718,18.76)
    width=1.531-.315*e(15.52,16.814)+1.11*follow-.766*e(18.732,19.689)
    az=-.213+.486*e(16.35,19.46)
    el=.176-.167*follow
    aim=V(2.87-1.739*follow,.25-.463*follow,.092)
    roll=.03+.121*sin(PI*follow)
  }else if(t<23.768){
    let toWide=e(19.67,20.739),toSkin=e(21.12,22.704)
    aim=V(1.131,-.213,.092).lerp(V(.038,.06,.02),toWide).lerp(V(.527,piso(.133)+.061,.017),toSkin)
    width=1.56+3.58*toWide-3.03*toSkin
    az=.273+.117*toWide-.607*toSkin
    el=.009+.094*toSkin
    roll=.03-.081*toWide+.062*toSkin
  }else if(t<28.072){
    const move=e(23.816,25.713),push=e(25.427,28.18)
    az=-.217+.52*move
    el=.103+.145*push
    width=2.11+1.497*move-1.635*push
    roll=.011-.087*move-.066*push
    aim=V(.527,piso(.133)+.061,.017).lerp(V(.665,-.123,0),move).lerp(V(particleX-.081,center.y+.097,.02),push)
  }else if(t<37.64){
    const out=e(31.712,33.446),drying=e(33.521,35.35),drop=e(35.34,36.812)
    const track=min(1.184,fall)
    width=1.256+1.172*out-.344*drying+.364*drop
    az=.217-.542*out+.255*drying+.026*drop
    el=.097+.134*drying-.26*drop
    aim=V(particleX-.058,center.y+.16,.03)
    aim.x+=.094*out+.164*drying+.57*track
    aim.y= max(-.951,aim.y)-.19*drying-1.524*track**2
    roll=-.171+.145*out+.08*drop
  }else{
    let a=e(37.64,39.96)
    az=.313+.269*a
    width=5.123-.511*a
    aim.x-=.235*a
  }
  shot(az,el,width,aim,roll)
  return {clean:true,dot,center,shift,skin:V(.133,piso(.133),.091),piso,topo}
 }
 return {root,animate}
}
