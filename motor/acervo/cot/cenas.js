import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,tube,grid,cyl,shader} from './kit.js'
function maca(g){
 const fruit=group(g)
 const stem=mat(0x5e3321),leaf=mat(0x57b730,.51)
 const apple=mat(0xffffff,.375,0,{side:T.DoubleSide,vertexColors:true})
 const geo=grid(fruit,apple,110,118,(u,v)=>{
  let a=u*PI,l=v*PI*2,r=sin(a)*(.435+.076*cos(a))*(1+.022*sin(l*5))
  return [r*cos(l),.441*cos(a)-.148*exp(-a*a*10)+.052*exp(-18*(PI-a)**2),r*sin(l)]
 }).geometry
 const pos=geo.attributes.position,orig=pos.array.slice(),colors=new T.BufferAttribute(new Float32Array(pos.count*3),3)
 geo.setAttribute('color',colors)
 const cuts=[V(-.405,.172,.011),V(-.401,.139,.236),V(-.325,.273,.194)]
 const rnd=random(840),red=new T.Color(0xdc1014),gold=new T.Color(0xff5c0a),flesh=new T.Color(0xffefac),skin=[]
 for(let i=0;i<pos.count;i++)skin.push(red.clone().lerp(gold,.15+.14*sin(orig[i*3]*26)*cos(orig[3*i+2]*27)+.14*rnd()))
 const last={bite:null}
 function bitten(bite){
  if(bite===last.bite)return
  last.bite=bite
  for(let i=0;i<pos.count;i++){
   let q=V(orig[i*3],orig[3*i+1],orig[3*i+2]),c=skin[i],inside=false
   if(bite)for(let h=0;h<cuts.length;h++){
    let a=cuts[h],R=[.223,.178,.203][h],d=q.distanceTo(a)
    if(d<R){
     const n=q.clone().normalize(),m=n.dot(a)
     const h=m-sqrt(max(0,m*m-a.lengthSq()+R*R))
     q.copy(n).multiplyScalar(h)
     inside=true
    }
   }
   if(inside)c=flesh
   pos.setXYZ(i,q.x,q.y,q.z);colors.setXYZ(i,c.r,c.g,c.b)
  }
  geo.computeVertexNormals();pos.needsUpdate=true;colors.needsUpdate=true
 }
 tube(fruit,stem,[[0,.255,0],[.034,.461,0],[.116,.558,-.055]],.022)
 ball(fruit,leaf,.212,.505,-.043,.168,.071,.086).rotation.z=.417
 tube(fruit,mat(0x89c542),[[.063,.441,.004],[.216,.505,.04],[.367,.56,-.045]],.007)
 return {fruit,bitten}
}
function toalha(g){
 const cloth=group(g),m=shader(`void main(){
  vec2 p=tex;
  float n=noise(p*vec2(350.,700.))+.4*noise(p*vec2(180.,245.));
  vec3 N1=normalize(N);
  if(dot(N1,D)<0.)N1=-N1;
  float light=.798+.128*N1.y+.134*N1.z-.161*N1.x;
  vec3 base=vec3(1.,.984,.896);
  if(abs(p.y-.154)<.025||abs(p.y-.197)<.008||abs(p.y-.1)<.007||abs(p.y-.9)<.008||abs(p.y-.854)<.024)base=vec3(.036,.624,.619);
  gl_FragColor=vec4(base*(light+.183*(n-.65)),1.);
 }`,{side:T.DoubleSide})
 for(let j=0;j<2;j++){
  let edge=grid(cloth,m,74,112,(u,v)=>{
   let x=(u-.5)*.743, y=(v-.5)*1.524, h=E(.83-v,.02,.84)
   let z=.113*cos(x*17+v*1.07)+.036*sin(x*27-2*v)+.066*h
   return [x*(.867+.363*h)+h*.099+j*.038+.028*sin(v*7),y+.041*cos(x*15+v*4)-.069*j,z+.038*sin(v*6.1)-j*.102]
  })
 }
 const braid=mat(0xf8f3dc,.87)
 tube(cloth,braid,[[-.321,.588,.006],[-.335,.702,.008],[-.278,.76,.012],[-.103,.789,.006],[.032,.748,.062],[.173,.775,-.028],[.292,.778,.027],[.314,.696,.056],[.32,.562,.074]],.041)
 return cloth
}
function cozinha(s){
 const back=group(s),white=mat(0xfff2da,.74),wood=mat(0xad6c3d),dark=mat(0x314b5e)
 rb(back,mat(0xf1bc78),26,13,.132,0,0,1,-4)
 let win=group(back,-3.19,1.539,-3.794)
 rb(win,white,5.71,5.96,.22,.061,0,0,.03)
 rb(win,basic(0x94dafc),5.467,5.72,.04,.02,0,0,.172)
 let rnd=random(583)
 for(let j=0;j<21;j++){
   mesh(win,new T.IcosahedronGeometry(.42+rnd()*.371,1),mat(j%2?0x67b641:0x9ace55,.72,0,{flatShading:true}),4.566*(rnd()-.5),-2.351+1.454*rnd(),.33)
 }
 for(let x of [-2.768,0,2.768])rb(win,white,.166,5.95,.17,.021,x,0,.829)
 for(let y of [-2.896,.612,2.896])rb(win,white,5.708,.16,.17,.021,0,y,.829)
 rb(win,wood,5.932,.21,1.37,.038,0,-2.955,.53)
 rb(back,wood,7.26,.194,.641,.037,3.835,-.078,-3.531)
 for(let j=0;j<5;j++){
   let jar=group(back,.917+j*.851,.03,-3.492),k=j%2?mat(0x1a948b):white
   let h=1.073-.237*(j%3)
   cyl(jar,k,.341,h,0,h*.5,0)
   cyl(jar,dark,.356,.1,0,h+.05,0)
   cyl(jar,wood,.271,.091,0,h+.133,0)
   cyl(jar,j%2?white:dark,.347,.195,0,h*.47,0)
 }
 return back
}
export function extras(s,man,f,arm,sw,bath){
 const kitchen=cozinha(s)
 const {fruit,bitten}=maca(man),towel=toalha(man)
 const jaw=f.skull.geometry.attributes.position,rest=jaw.array.slice()
 function reset(){
   kitchen.visible=fruit.visible=towel.visible=false;bath.visible=true;sw.root.visible=true
   jaw.array.set(rest);jaw.needsUpdate=true;f.mouth.scale.setScalar(1)
 }
 reset()
 function extra(t,shot){
  const eat=t<32,e=(a,b)=>E(t,a,b)
  bath.visible=towel.visible=!eat;kitchen.visible=fruit.visible=eat;sw.root.visible=false
  let lift=e(28.174,28.874),down=e(29.029,29.661),approach=lift-down,nod=e(30.78,31.516)
  let bite=e(28.58,28.877)-e(28.937,29.064)
  let chew=(.48-.48*cos(12.36*(t-29.07)))*(1-nod)*down**.36
  let touch=e(40.36,41.181)-e(42.48,43.201)
  let pat=sin((t-41.204)*9)*touch
  if(!eat)chew=bite=0
  let chin=.14*bite+.124*chew
  for(let i=0;i<jaw.count;i++){
    let w=E(-rest[3*i+1],.319,1.15)
    jaw.setXYZ(i,rest[3*i]+w*.08*chew,rest[3*i+1]-w*chin,rest[3*i+2]-.023*w*chew)
  }
  jaw.needsUpdate=true
  f.mouth.scale.set(1.014-chew*.32,1+.272*chew,1)
  f.mouth.position.set(chew*.025,-.598-chin*.424,1.009)
  f.shock.visible=eat&&bite>.323
  f.smile.visible=!f.shock.visible
  f.frown.visible=false
  f.head.position.set(0,.041*sin(t*2)-chin*.228,0)
  f.head.rotation.set(eat?.081+.14*approach-.096*nod+.055*chew:.072-.058*pat,eat?.185+.227*approach-.374*down:-.277-.076*pat,eat?-.044+.048*chew-.123*nod:.08+.085*touch)
  for(const {eye,pupil,brow,k} of f.features){
   let blink=min(...[28.988,30.79,41.51,42.399].map(a=>abs(t-a)))
   eye.scale.y=.06+.94*E(blink,.001,.126)
   brow.position.y=.427+.083*bite+.045*chew+.091*nod*k
   brow.rotation.z=.095*k
   pupil.position.set(eat?.046-.083*down:.019,eat?-.072+.076*down:.003, .107)
  }
  const hole=f.ear.localToWorld(V(-.012,-.037,.188))
  if(eat){
   const mouth=f.mouth.getWorldPosition(V())
   bitten(t>=28.977)
   const home=V(1.334,-1.09,.994)
   fruit.position.copy(home.lerp(mouth.clone().add(V(.271,.003,.233)),approach))
   fruit.position.y-=.607*down+.722*nod;fruit.position.x+=.421*down
   fruit.rotation.set(.03,.061+.308*down,.149+.31*approach-.247*down)
   arm.hand.position.copy(fruit.localToWorld(V(.275,-.195,.172)))
   arm.hand.rotation.set(-.013,-.267,-.667+.131*chew)
   shot(.084+.425*down+.352*nod,.072-.109*down,3.728-.382*lift-.429*down-.858*nod,V(.496,-.444,.461).lerp(V(.117,-.416,.332),down).lerp(hole,nod),.016)
  }else{
   const away=V(2.004,-1.32,.57)
   towel.position.copy(away.lerp(hole.clone().add(V(.163+.023*pat,.012+.121*pat,.214+.031*pat)),touch))
   towel.rotation.set(-.073,.488,.141*pat-.216)
   arm.hand.position.copy(towel.localToWorld(V(.282,-.057,.211)))
   arm.hand.rotation.set(.18,.193,-.241)
   shot(.18+.431*touch,.061,3.893-1.244*touch,V(.698,-.192,.313).lerp(hole.clone().add(V(-.175,0,0)),touch),-.019)
  }
  arm.move()
  return {eat,external:true,hole,jaw:f.head.localToWorld(V(.69,-.786,.639)),chew,towel:towel.localToWorld(V(-.185,.182,.23))}
 }
 return {reset,extra}
}
