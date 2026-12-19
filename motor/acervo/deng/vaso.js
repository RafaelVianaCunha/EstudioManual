import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader,screen} from './kit.js'
export function vaso(s){
 const rnd=random(135),g=group(s),cells=[],fluid=[]
 const outer=screen(s,`void main(){
 vec2 p=tex*vec2(1.,1.8);
 float a=fbm(p*7.+.029*t),b=fbm(24.*p+a),c=fbm(p*111.);
 vec3 q=mix(vec3(.318,.064,.167),vec3(.992,.483,.34),.71*a+.36*b+.08*c);
 q*=.741+.45*sin(3.14*tex.y);
 gl_FragColor=vec4(q,1.);}`)
 const dust=motes(s,228,73,8)
 const blood=shader(`void main(){
 vec2 q=L.xy; q.x-=t*.69;
 float a=fbm(q*3.),b=fbm(q*9.);
 vec3 col=mix(vec3(.34,.015,.061),vec3(.987,.374,.121),.31+.59*a+.16*b-.426*pow(abs(L.y),2.));
 gl_FragColor=vec4(col,1.);
 }`)
 grid(g,blood,64,64,(u,v)=>[24*u-12,2.01*v-1.005,-.817+.745*(2*v-1)**2]).material.side=T.DoubleSide
 let rim=mat(0xec785f,.464,.014),peach=mat(0xffac79,.381,.047),line=mat(0x962942,.48,.001)
 const wall=[]
 for(let k of [-1,1]){
  const row=[]
  for(let j=-6;j<7;j++){
   const piece=group(g,j*1.132,k*1.063,0)
   rb(piece,rim,1.14,.346,1.1,.144,0,0,0)
   ball(piece,peach,0,-.079*k,.501,.56,.113,.148)
   ball(piece,line,0,.029*k,.547,.25,.074,.073)
   row.push({piece,j,k})
  }
  wall.push(...row)
 }
 const red=shader(`void main(){
  vec3 n=normalize(N),d=normalize(D);
  float a=sat(.16+dot(n,normalize(vec3(-.61,.74,.59))));
  float b=pow(sat(1.-abs(dot(n,d))),2.);
  float h=pow(sat(dot(n,normalize(vec3(-.76,.87,.55)+d))),16.);
  vec3 q=mix(vec3(.392,.017,.06),vec3(1.,.185,.11),a);
  q+=vec3(.69,.23,.14)*b+.329*h*vec3(1.,.76,.41)+.056*noise(L.xy*134.);
  gl_FragColor=vec4(q,1.);
 }`,{side:T.DoubleSide})
 const plate=grid(g,red,61,38,(u,v)=>{
  const a=u*2*PI,r=sin(PI*v),b=cos(PI*v)
  return [r*cos(a),r*sin(a),b*(.136+.988*r*r-.461*r**4)]
 })
 plate.visible=false
 for(let j=0;j<3;j++)for(let i=0;i<17;i++){
  const o=mesh(g,plate.geometry,red)
  o.scale.setScalar((j===2?.29:.337)*(.83+.17*rnd()))
  cells.push({o,phase:1.773*i+1.142*j+rnd()*.44,j,w:rnd()*PI*2})
 }
 const gold=mat(0xffc554,.23,.12,{emissive:0xa74b00}),sun=basic(0xffeb91)
 for(let j=0;j<118;j++){
  const r=.014+.018*rnd()
  let o=ball(g,j%3?gold:sun,0,0,0,r,r,.913*r)
  fluid.push({o,y:(rnd()-.5)*1.54,phase:22*rnd(),w:rnd()*PI*2})
 }
 // Traços curvos indicam a saída de plasma com as hemácias dentro do vaso.
 const flows=[]
 for(let side of [-1,1])for(let j=0;j<2;j++){
  const m=side>0?j-.5:j-1.5
  const x=m*1.132
  let dev=j===1?.44:-.29
  const path=new T.CatmullRomCurve3([[x-.55,side*.217,.375],[x-.141,side*.54,.361],[x,side*.996,.302],[x+.034,side*1.361,.305],[x+dev,side*1.942,.488],[x+dev*2.2,side*2.481,.536]].map(v=>V(...v)))
  const liquid=basic(0xffc850,{transparent:true,opacity:.575,depthWrite:false,blending:T.AdditiveBlending})
  const traceGeo=new T.TubeGeometry(path,96,.054,12),pos=traceGeo.attributes.position
  for(let l=0;l<97;l++){
   let w=l/96,c=path.getPointAt(w),rad=sin(PI*w)**.67
   for(let j=0;j<13;j++){
    const h=l*13+j,v=V().fromBufferAttribute(pos,h).lerp(c,1-rad)
    pos.setXYZ(h,...v.toArray())
   }
  }
  const tracer=mesh(g,traceGeo,liquid)
  let beads=[]
  for(let i=0;i<36;i++){
   let r=rnd()*.038+.017
   let o=ball(g,i%4===0?gold:sun,0,0,0,r)
   beads.push({o,w:rnd()*PI*2,i,r})
  }
  flows.push({path,tracer,beads,j,side})
 }
 return (t,shot)=>{
  const v=E(t,15.6,18.56),u=E(t,18.82,19.58)
  outer.uniforms.t.value=blood.uniforms.t.value=dust.uniforms.t.value=t
  for(let {piece,j,k} of wall){
   const gap=(k===1?abs(j)<2:j<=0&&j>=-2)?u:0
   piece.scale.x=1-.109*gap;piece.position.y=k*(1.063+.021*sin(5.94*t))
  }
  for(let {o,phase,j,w} of cells){
   let x=(phase+(j===0?1.349:j===1?1.16:1.56)*t)%28.91-14.455
   o.position.set(x,j===2?.06*sin(t*2.28+w):(j?1:-1)*(.483+.053*cos(2*t+w)),j===2?-.343:.023+.078*sin(w+t*2.21))
   o.rotation.set(.54*sin(w+2.14*t),.967*cos(.63*t+w)+.234,t*.462+w)
  }
  for(let {o,phase,w,y} of fluid)o.position.set((phase+t*1.277)%19-9.5,y+.051*cos(w+t*3.11),.41+.045*cos(t+w))
  for(let {path,tracer,beads,j,side} of flows){
   let a=t-18.967-.09*j-.145*(side<0)
   tracer.geometry.setDrawRange(0,72*Math.floor(96*cl(a*1.18)))
   tracer.material.opacity= (.24+.08*sin(t*6))*E(a,0,.297)
   for(let {o,w,i,r} of beads){
    let b=a*1.08-i*.038,p=cl(b)
    o.visible=p>0&&p<1
    if(!o.visible)continue
    o.position.copy(path.getPoint(p));o.position.x+=.318*abs(p-.37)*sin(w+p*7.5)
    o.scale.set(r,r*1.72,r).multiplyScalar((1-E(p,.661,1))*E(p,0,.12))
   }
  }
  shot(-.216+.327*v,.151-.292*E(t,17.4,20.96),6.39-2.09*v+.614*u,V(-.712+.876*v,.16+.076*sin(2*t),0),-.328+.181*v-.103*u)
  return {plasma:flows[3].path.getPoint(.576)}
 }
}
