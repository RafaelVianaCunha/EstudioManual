import {T,V,PI,sin,cos,exp,pow,abs,min,max,sqrt,E,cl,mix,random,mesh,ball,rb,grid,light,mat,basic,tube,rod,cyl,group,back,motes,shader} from './kit.js'
// Lâminas córneas, sebo e bactérias. As esferas pequenas distinguem as misturas.
function sheen(s,color,core=0xffffff){
 const a=group(s)
 ball(a,mat(color,.228,.175),0,0,0,1)
 ball(a,basic(core,{transparent:true,opacity:.65}),-.321,.514,.757,.116,.075,.073)
 return a
}
function acid(g,colors){
 const a=group(g)
 for(let j=0;j<5;j++){
  const x=(j-2)*.078,y=(j%2)*.052
  ball(a,j===4?colors[1]:colors[0],x,y,0,j===4?.061:.049)
 }
 return a
}
export function microflora(s){
 s.fog=new T.FogExp2(0x944132,.043);const rng=random(162),sky=back(s,0x217382,0x081936),dust=motes(s,138,479,12)
 const terrain=group(s),a=group(terrain)
 const skin=[0xda704c,0xec9064,0xea7b51,0xf5986f,0xd97559].map(c=>mat(c,.63,0))
 const h=(x,z)=>.042*sin(x*4-z*1.03)+.023*sin(3*z)
 const shape=new T.Shape()
 for(let j=0;j<=6;j++)shape.lineTo(.359*cos(j*PI/3),.359*sin(j*PI/3))
 const disk=new T.ExtrudeGeometry(shape,{depth:.078,bevelThickness:.051,bevelSize:.047,bevelSegments:3})
 rb(terrain,mat(0xb2513d),18,.57,18,.06,0,-.33,0)
 for(let j=-9;j<=9;j++){
  for(let k=-11;k<=11;k++){
   let x=j*.61,z=k*.706+(j%2)*.353
   let l=mesh(a,disk,skin[Math.floor(rng()*skin.length)],x,h(x,z),z)
   l.rotation.set(-PI*.5,.061*rng(),.045*rng())
   l.scale.set(.955+.066*rng(),.95+.074*rng(),1)
  }
 }
 // Fine couche lipidique et reflets ponctuels
 const oil=group(terrain)
 const fluid=mat(0xffb119,.24,.113,{side:T.DoubleSide,transparent:true,opacity:.446,depthWrite:false})
 const pool=grid(oil,fluid,100,74,(u,v)=>{
    let x=(u-.5)*12,z=(v-.5)*10
    return [x,.171+h(x,z)+.014*sin(x*12+z*6),z]
 })
 const bubbles=[]
 for(let j=0;j<55;j++){
   let x=(rng()-.5)*8,z=(rng()-.5)*4.12
   if(abs(x)<1.3&&z>-.69)continue
   let b=sheen(oil,0xffab1c)
   b.position.set(x,h(x,z)+.18,z)
   let r=.041+.096*rng()
   b.scale.set(1.121*r,.54*r,r)
   bubbles.push(b)
 }
 const hero=sheen(oil,0xff9b10)
 hero.position.set(.177,.261,.156)
 const germs=[]
 for(let j=0;j<9;j++){
   const body=group(terrain)
   const m=mat(j%2?0x2199aa:0x1da3a3,.387,.154)
   mesh(body,new T.CapsuleGeometry(.173,.411,10,20),m).rotation.z=PI/2
   for(let k=0;k<21;k++){
    const q=rng()*2*PI,x=(rng()-.5)*.541
    ball(body,mat(k%2?0x4fc5b9:0x0d778c,.42),x,.149*sin(q),.149*cos(q),.031,.037,.032)
   }
   for(let k=0;k<14;k++){
    let q=rng()*2*PI,x=(rng()-.5)*.457
    tube(body,mat(0x5acab4),[[x,.146*sin(q),.146*cos(q)],[x+.012,.213*sin(q),.213*cos(q)],[x+.049,.23*sin(q),.23*cos(q)]],.006,5,4)
   }
   germs.push({body,x:j===0?-.547:1.68*sin(j*3.728),z:j===0?.034:.819*cos(j*1.981)-1.067,j})
 }
 const objects=[],matA=mat(0xffcf4a,.22,.28),matB=mat(0xdf4234,.243,.12),matC=mat(0x53d9ff,.31,.092)
 for(let j=0;j<9;j++){
   const chain=acid(terrain,[j%3===1?matC:matA,matB])
   objects.push({chain,j})
 }
 const samples=group(s)
 let drops=[]
 for(let k of [-1,1]){
   const side=group(samples,k*1.014,.159,0)
   const plate=mat(0xfff2cf,.247,.085)
   cyl(side,mat(k<0?0x27cce8:0xffad1a),.944,.206,0,0,-.032,.944).rotation.x=PI/2
   cyl(side,plate,.868,.119,0,0,.118).rotation.x=PI/2
   mesh(side,new T.TorusGeometry(.883,.042,10,80),mat(0xe8fdff,.162,.429),0,0,.207)
   for(let i=0;i<14;i++){
     const q=i*2.394,r=sqrt((i+.5)/14)*.686,x=cos(q)*r,y=sin(q)*r
     const highlighted=k===1?(i%4!==0):(i===0||i===5||i===9)
     const chain=acid(side,[highlighted?matA:matC,matB]);chain.scale.setScalar(.625)
     drops.push({chain,x,y,i,q,k,highlighted})
   }
 }
 return function(t,shot){
   sky.uniforms.t.value=dust.uniforms.t.value=t
   const spread=E(t,76.221,78.295),zoom=E(t,78.501,80.621),split=E(t,80.962,82.824),pull=E(t,83.213,85.912),pop=E(t,86.246,88.352)
   terrain.visible=t<83.164;samples.visible=!terrain.visible
   fluid.opacity=spread*.518
   hero.scale.set(.004+.418*spread-.314*split,.004+.176*spread-.13*split,.004+.342*spread-.231*split)
   for(let [j,b] of bubbles.entries())b.visible=spread>j/58
   for(let {body,x,z,j} of germs){
    let drift=E(t,78.114+.064*j,79.998+.084*j);body.visible=drift>.015
    body.position.set(x-(1-drift)*5.82+.124*sin(t*2.3+j),.362+h(x,z),z+.066*cos(j+t*3.64))
    body.rotation.set(.275*sin(j+t*2),.343*cos(j*1.908+t*2),.151*sin(j*1.763+t*4))
   }
   for(let {chain,j} of objects){
    let q=E(t,80.801+j*.153,81.883+j*.153)
    chain.position.set(.176+(.806*sin(j*2.39)+.084*cos(j+t*6))*q,.302+q*(.523+j*.096),.152+.192*cos(j)*q)
    chain.rotation.set(.03,t*.687+j*.612,sin(j+t*3.03))
    chain.scale.setScalar(q*.847)
   }
   for(let {chain,x,y,i,q,k,highlighted} of drops){
    let a=E(t,83.176+i*.073+.246*k,83.792+i*.081+.246*k)
    chain.position.set(x+.033*sin(q+t*3),y+.028*cos(q+t*3),.252+.052*sin(t*2+q)+1.139*(1-a))
    chain.rotation.set(.108*cos(q+t*2),.342*sin(q+t*4),q+.38*t)
    chain.scale.setScalar(a*(.642+(highlighted?.059+.148*pop:-.272*pop)))
   }
   samples.rotation.x=.443*(1-pull)+.046*cos(t)
   if(terrain.visible){
     let w=4.423-1.106*spread-.756*zoom+.593*split
     shot(.515-.645*spread-.264*zoom+.563*split,1.189-.595*spread-.233*zoom-.108*split,w,V(-.687+.632*spread,.103+.275*spread+.093*zoom+.262*split,.208-.156*zoom),-.101+.097*zoom)
   }else{
    const slide=E(t,85.332,87.277)
    const emphasis=E(t,88.157,89.916)
    shot(.108-.232*pull+.12*slide,-.17+.216*pull,2.487+1.68*pull+.177*slide-1.652*emphasis,V(-.987+.999*pull+1.031*emphasis,.038-.087*pull,.145),.069*(1-pull))
   }
   return {compare:samples.visible,first:hero.position}
 }
}
export function sting(s){
 const sky=back(s,0x4394ad,0x0c2548),dust=motes(s,92,425,7),rng=random(181)
 const tissue=group(s),compare=group(s)
 const peak=x=>.047*sin(x*3.817)+.019*sin(12*x)
 const skin=shader(`void main(){
  float n=fbm(P.xy*11.)+.26*noise(P.xy*110.);
  float y=P.y-.047*sin(3.817*P.x)-.019*sin(12.*P.x);
  vec3 col=mix(vec3(.56,.151,.114),vec3(1.,.558,.312),.69*n);
  col+=smoothstep(-.191,-.136,y)*vec3(.128,.176,.16);
  col=mix(col,vec3(.92,.152,.099),stage*.741*exp(-3.77*dot(P.xy,P.xy)));
  gl_FragColor=vec4(col,1.);}`,{side:T.DoubleSide})
 grid(tissue,skin,187,8,(u,v)=>[(u-.5)*12,peak((u-.5)*12)-6.3*v,0])
 for(let [y,c] of [[0,0xffbf8c],[-.181,0xcb623b],[-.268,0xee9261]]){
  tube(tissue,mat(c),Array.from({length:101},(_,i)=>[(i-50)*.098,peak((i-50)*.098)+y,.011]),.028,148,9)
 }
 for(let j=0;j<25;j++){
  let x=6*(rng()-.5);if(abs(x)<.47)continue
  let y=peak(x),p=.138+rng()*.247
  tube(tissue,mat(0x391e24),[[x,y,-.028],[x-.082,y+p*.75,-.061],[x-.146,y+p,-.152]],.007,9,5)
 }
 const cap=mat(0xc12622,.36)
 tube(tissue,cap,[[-5,-.904,.057],[-1,-.792,.057],[.424,-.883,.057],[3,-.724,.057],[5,-.652,.057]],.145,80)
 const blood=[]
 for(let i=0;i<28;i++)blood.push(ball(tissue,mat(0xee362d,.32),0,0,.169,.082,.065,.049))
 const stylet=cyl(tissue,mat(0x291626),.014,1,0,0,.043,.006)
 const pearls=[]
 for(let i=0;i<33;i++){
   let drop=sheen(tissue,0x4bd0ff)
   pearls.push({drop,q:i*2.401,i})
 }
 const rings=[]
 for(let i=0;i<3;i++)rings.push(mesh(tissue,new T.TorusGeometry(1,.013,8,70),basic(0xffde79,{transparent:true}),0,-.338,.273))
 const arms=[]
 for(let k of [-1,1]){
   const limb=group(compare,k*.96,-.155,0)
   const col=k<0?0xe09060:0xb96541
   const skin=mat(col,.73,0,{side:T.DoubleSide,vertexColors:true})
   const geo=new T.CylinderGeometry(.716,.659,8,96,147,true)
   const arm=mesh(limb,geo,skin)
   const base=geo.attributes.position.array.slice()
   const colors=new T.BufferAttribute(new Float32Array(base.length),3)
   geo.setAttribute('color',colors)
   const cuff=cyl(limb,mat(k<0?0xffb209:0x168bbc,.62),.819,2.38,0,2.696,0,.793)
   cyl(limb,mat(k<0?0xee8109:0x0e7097),.8,.126,0,1.528,0,.816)
   for(let j=0;j<2;j++)if(k>0)cyl(limb,mat(0xffedce),.814,.055,0,1.765+.129*j,0)
   limb.rotation.z=-k*.076
   arms.push({limb,geo,base,colors,k})
 }
 return function(t,shot,bug){
  const land=E(t,101.091,101.957),pierce=E(t,101.99,102.623),zoom=E(t,102.166,103.03),off=E(t,104.356,105.093),itch=E(t,104.713,107.245)
  sky.uniforms.t.value=dust.uniforms.t.value=t
  tissue.visible=t<107.89;compare.visible=!tissue.visible
  if(tissue.visible){
   for(let [j,a] of blood.entries()){
    let x=7.14*((t*.134+j/28)%1)-3.57
    a.position.set(x,-.837-.046*sin(2.191*x+.29),.179)
    a.rotation.z=t*2+j
   }
   bug.root.scale.setScalar(1.05)
   bug.animate(t,land*(1-off))
   bug.root.rotation.set(.161*(1-land),-.085,-.193-.062*land)
   bug.root.position.set(0,0,0)
   bug.root.position.sub(bug.tip()).add(V(-.316*(1-land)-off*.687,.636*(1-land)+.027+off*1.456,.054))
   const tip=bug.tip()
   const length=pierce*(1-E(t,104.03,104.36))
   stylet.visible=length>.001
   rod(stylet,tip,V(.146*length,-.777*length,.074))
   skin.uniforms.stage.value=itch
   for(let {drop,i,q} of pearls){
    let a=E(t,102.519+i*.047,103.137+i*.047)
    drop.position.set(.088+cos(q)*a*(.108+.053*(i%5)), -.429+.249*sin(q)*a,.116+.044*cos(i))
    drop.scale.setScalar((.014+.013*(i%3))*a*(1-.922*itch))
   }
   for(let [j,r] of rings.entries()){
    let u=E(t,104.884+.453*j,106.853+.438*j)
    r.scale.setScalar(.213+.694*u);r.material.opacity=.85*sin(PI*u)
   }
   const w=3.614-2.169*zoom+.802*itch
   shot(-.041+.041*zoom,.023*(1-zoom),w,V(-1.018*(1-zoom),.501-.748*zoom-.066*itch,.034),-.068+.065*zoom)
   return {bite:true}
  }
  const turn=E(t,109.734,111.127),both=E(t,111.701,113.549)
  for(let {limb,geo,base,colors,k} of arms){
    const q=k<0?E(t,108.139,109.922):E(t,110.25,111.61)
    const pos=geo.attributes.position
    for(let j=0;j<pos.count;j++){
      const x=base[j*3],y=base[j*3+1],z=base[j*3+2]
      const r=x*x+(.087-y)**2
      const h=z>.2?exp(-(k>0?69:12.46)*r)*q:0
      const v=h*(k>0?.239:1)
      pos.setZ(j,z+h*(k>0?.026:.245))
      colors.setXYZ(j,1+v*.274,1-v*.717,1-v*.722)
    }
    colors.needsUpdate=pos.needsUpdate=true;geo.computeVertexNormals()
  }
  shot(-.21+.418*turn-.205*both,.206-.243*turn+.039*both,2.132+.252*turn+1.914*both,V(-.934+1.914*turn-.98*both,-.193,.262),-.008)
  return {arms:true}
 }
}
