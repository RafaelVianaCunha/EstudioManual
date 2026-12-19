import {autolimpeza} from './limpeza.js'
import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,shader} from './kit.js'
import {cotonete} from './haste.js'
// Ouvido em corte. O lado direito é a entrada do canal.
const eixo=x=>.14*sin(1.85*x+.076)+.042*x
const r=x=>mix(.27,.608+.043*sin(2.35*x+.21)+.016*sin(7*x)+.378*E(x,1.12,2.18),E(x,-3.09,-2.05))
const X0=-6.5,X1=2.16
const double={side:T.DoubleSide}
function tecido(s){
 const matTunel=shader(`void main(){
  float u=(L.x+2.25)/4.41,v=tex.y;
  float f=fbm(vec2(L.x,L.y)*11.);
  float a=(.58+.4*sin(v*3.14159))*(.72+.29*u);
  vec3 p=mix(vec3(.47,.157,.155),vec3(1.,.568,.376),v+.25*f);
  p=mix(p,vec3(.97,.523,.33),smoothstep(.725,1.,u)*.64);
  p+=.058*sin(u*126.+f*6.)*vec3(1.,.62,.57);
  p+=.07*noise(vec2(u*22.,v*32.))+.08*f-.058;
  p*=mix(.49,1.,smoothstep(-2.45,-1.59,L.x));
  p*=.88+.19*smoothstep(.03,.43,v);
  p+=.28*pow(max(0.,dot(normalize(N),normalize(vec3(-.2,.73,.65)))),17.);
  gl_FragColor=vec4(p*a,1.);
 }`,double)
 grid(s,matTunel,306,52,(u,v)=>{
  let x=mix(X0,X1,u),a=v*PI,k=r(x)+.006*sin(16*a+11*x)
  return [x,eixo(x)+k*cos(a),-.95*k*sin(a)]
 })
 const fill=shader(`void main(){
  vec2 p=L.xy;
  float f=fbm(p*6.);
  float t=tex.y*2.25+.034*f;
  vec3 a=mix(vec3(1.,.658,.46),vec3(.895,.325,.236),smoothstep(.04,.35,t));
  a=mix(a,vec3(.657,.191,.197),smoothstep(.25,.97,t));
  a+=vec3(.06,.18,.115)*(1.-smoothstep(.005,.023,abs(t-.097-f*.041)));
  a+=vec3(.223,.121,.072)*max(.0,(f-.6)*4.);
  a+=.068*f+.047*noise(p*101.)-.044;
  a*=.8+.2*cos(min(1.,tex.y)*2.32);
  gl_FragColor=vec4(a,1.);
 }`,double)
 for(let k of [1,-1]){
  grid(s,fill,308,32,(u,v)=>{
   let x=mix(X0,X1,u),z=v*5.94
   return [x+.07*sin(z*3.212)*E(x,1.03,2.19),eixo(x)+k*(r(x)+z),-.02-.133*z]
  })
  let rim=Array.from({length:232},(_,i)=>{let x=mix(X0,X1,i/231);return [x,eixo(x)+k*(r(x)+.016),.002]})
  tube(s,mat(0xff996d,.43,0),rim,.039,266)
  for(let j of [0,1,2]){
   const v=.318+.19*j
   const pts=Array.from({length:72},(_,i)=>{let x=mix(X0,X1,i/71),z=v+.035*sin(3*x+j)
    return [x,eixo(x)+k*(r(x)+z),-.018-.133*z]})
   tube(s,mat([0xe96348,0xee7a53,0xba4342][j],.54,0),pts,.008+j*.002)
  }
  let a=mat(0xfeab76,.62,0)
  tube(s,a,[[2.047,k*1.124,-.041],[2.19,k*1.30,-.04],[2.22,k*1.546,-.053],[2.28,k*1.88,-.10],[2.23,k*2.71,-.224],[2.18,k*3.6,-.315],[2.11,k*6.8,-.87]],.195)
  ball(s,a,2.084,k*1.118,-.019,.224,.255,.183)
 }
 const rand=random(875)
 for(let i=0;i<38;i++){
  let k=i%2?1:-1,x=1.068+.946*rand(),a=rand()*.744,y=eixo(x)+k*r(x)*cos(a),z=-r(x)*sin(a)
  let h=.043+rand()*.142
  const m=mat(i%3?0x9a4c32:0xb86743,.61,0)
  tube(s,m,[[x,y+.055*k,z],[x+.02,y-.01*k,z],[x+.045,y-k*h*.5,z+.012],[x+.083,y-k*h*.88,z+.042]],.007,10,5)
 }
 // Tímpano em perspectiva e a parte visível do cabo do martelo.
 const drum=group(s,-1.82,eixo(-1.82),.01)
 drum.rotation.z=-.246
 const tm=shader(`void main(){
 float r=tex.x,a=tex.y*6.283185;
 vec2 q=r*vec2(cos(a),sin(a));
 float n=fbm(7.*q);
 vec3 p=mix(vec3(.39,.315,.305),vec3(.79,.765,.717),.36+.31*q.y-.18*q.x+.28*n);
 p+=.046*sin(155.*a+4.*n)*smoothstep(.08,.65,r)*(.95-r);
 p+=.011*sin(164.*r+5.*n)+.08*(n-.5);
 float cone=abs(a-4.12);
 p+=vec3(.25,.249,.218)*exp(-cone*cone*42.)*smoothstep(.02,.37,r)*(1.-smoothstep(.44,.84,r));
 float t=clamp(dot(q,vec2(.63,.28))/.4753,0.,1.);
 float d=length(q-t*vec2(.63,.28));
 float w=.048+.038*smoothstep(.74,1.,t);
 p=mix(p,vec3(.43,.27,.19),.46*(1.-smoothstep(w,w+.095,d)));
 p=mix(p,vec3(.93,.799,.622),.86*(1.-smoothstep(.005,w+.025,d)));
 p+=.11*exp(-r*r*120.);
 p=mix(p,vec3(.63,.38,.29),smoothstep(.79,1.02,r));
 p+=.14*exp(-pow(abs(r-.941)*40.,2.));
 for(int i=0;i<4;i++){
 float b=float(i);
 float v=abs(a-(.14+.19*b+.24*(1.-r)+.028*sin(22.*r+b)));
 p=mix(p,vec3(.61,.22,.17),.46*(1.-smoothstep(.001,.015,v))*smoothstep(.54+.05*b,.89,r));
 }
 gl_FragColor=vec4(p,1.);
 }`,double)
 grid(drum,tm,64,180,(u,v)=>[.164*u**1.28,u*.679*cos(2*PI*v),.635*u*sin(2*PI*v)])
 grid(drum,mat(0xd68e71,.65,0,double),18,150,(u,v)=>{
   let a=2*PI*v,b=.019*cos(2*PI*u)
   return [.164+.017*sin(2*PI*u),(.654+b)*cos(a),(.617+b)*sin(a)]
 })
 // Cavidade do ouvido médio e martelo do lado interno da membrana
 const wall=shader(`void main(){
 float f=fbm(L.xy*7.);
 vec3 a=mix(vec3(.44,.196,.148),vec3(.94,.622,.46),.26+.55*f+.14*L.y);
 gl_FragColor=vec4(a*(.84+.11*sin(L.y*13.)),1.);
 }`,double)
 grid(s,wall,56,36,(u,v)=>{
  let y=1.8*u-.9
  const x=mix(-6.,-2.48+.043*sin(9.*(y-.35))+.66*(y-.35)**2,v)
  return [x,max(eixo(x)-r(x)-.012,min(eixo(x)+r(x)+.012,y)),-.036]
 })
 const bone=mat(0xe1b894,.58,0)
 tube(drum,bone,[[-.012,0,0],[.019,.18,.06],[.073,.401,.165],[-.075,.462,.129],[-.208,.445,.086]],.033)
 ball(drum,bone,-.208,.445,.086,.078,.089,.069)
 tube(drum,bone,[[-.229,.455,.058],[-.333,.426,.035],[-.39,.331,.017],[-.462,.172,.014],[-.526,.146,.018]],.028)
 ball(drum,bone,-.337,.413,.041,.067,.058,.053)
 tube(drum,bone,[[-.329,.428,.04],[-.405,.441,.034],[-.802,.495,-.198]],.031)
 for(const h of [-1,1])tube(drum,bone,[[-.514,.146,.018],[-.603,.148+h*.052,.01],[-.675,.154+h*.058,.009]],.014)
 ball(drum,bone,-.698,.154,-.021,.033,.082,.086)

}
function rolha(s){
 const material=shader(`void main(){
  vec3 n=normalize(N);if(dot(n,D)<0.)n=-n;
  vec2 p=vec2(L.x*.75,L.y)+L.z*vec2(.314,.522);
  float f=fbm(p*6.);
  float g=noise(p*108.);
  float k=.36*smoothstep(.16,.97,f)+.062*g+.158*L.y+.13;
  vec3 wax=mix(vec3(.78,.32,.016),vec3(1.21,.804,.116),k);
  float dif=dot(n,normalize(vec3(.53,.65,.52)));
  wax*=.805+.287*dif+.107*smoothstep(-.21,.33,L.z);
  float edge=pow(1.-abs(dot(n,D)),2.4);
  wax+=edge*vec3(.26,.13,.03);
  wax+=vec3(.97,.862,.521)*pow(max(0.,dot(n,normalize(vec3(.32,.58,1.)))),55.)*(.77+.23*g);
  wax+=.32*pow(max(0.,dot(n,normalize(vec3(-.6,.35,1.)))),45.);
  wax=mix(wax,wax*vec3(.887,.762,.52)+vec3(.041,.016,.009)*g,crumb.w*mode);
  gl_FragColor=vec4(wax,1.);
 }`,{side:T.DoubleSide,pre:'uniform vec4 crumb; uniform float drop;',uniforms:{crumb:{value:new T.Vector4()},drop:{value:0}},vert:`
   float a=uv.x*3.14159,b=uv.y*6.283;
   float q=cos(a),v=sin(a),d=v*cos(b),z=v*sin(b),f=stage;
   float k=.04*sin(7.*a+4.*sin(b))+.038*sin(16.*a+b*7.)+.026*sin(22.*b+3.*sin(5.*a))+.035*cos(10.*a-11.*b);
   k*=.64;float h=mix(.209,.565,f);
   p.x=mix(.75,-.575,f)+q*mix(.666,.367,f)+.28*k*v;
   p.y=.14*sin(1.85*p.x+.076)+.042*p.x-.61-.043*sin(2.35*p.x+.21)-.016*sin(7.*p.x)+h+d*h*(1.103+k)+.021*sin(11.*a)*v;
   float mid=.14*sin(1.85*p.x+.076)+.042*p.x; float rad=.608+.043*sin(2.35*p.x+.21)+.016*sin(7.*p.x); p.y=clamp(p.y,mid-rad-.006,mid+rad+.001);
   p.z=z*mix(.342,.537,f)*(1.+k)-.012;
   n=normalize(vec3(q*mix(.54,1.85,f),d,z*.79)-vec3(k*2.,k,k*.48));
   if(mode>.0){
    float dry=crumb.w,ct=cos(crumb.z),st=sin(crumb.z);
    mat2 spin=mat2(ct,st,-st,ct);
    float bump=k*(.72+dry*.98);
    float w=.399-.062*dry-.155*drop;
    float hh=.134-.028*dry-.046*drop;
    vec2 local=vec2(w*q+.28*bump*v,hh*d*(1.067+bump)+.008*sin(9.*a)*v);
    vec3 next=vec3(crumb.xy+spin*local,z*.186*(1.+bump)+.031);
    p=mix(p,next,mode);
    n=normalize(mix(n,vec3(spin*vec2(.414*q-bump*2.,d-bump),z*.68),mode));
   }
  `})
 grid(s,material,97,80,(u,v)=>[u,v,0])
 return material
}
export function ouvido(s){
 s.background=new T.Color(0x174758)
 tecido(s)
 const mass=rolha(s)
 const clean=autolimpeza(s,x=>eixo(x)-r(x),x=>eixo(x)+r(x))
 s.children.find(a=>a.material===mass).frustumCulled=false
 const sw=cotonete(s)
 sw.root.scale.setScalar(4.33)
 const bead=group(s)
 const blob=shader(`void main(){
   vec3 n=normalize(N); if(dot(n,D)<0.)n=-n;
   float r=abs(dot(n,D));
   vec3 a=mix(vec3(.029,.322,.72),vec3(.078,.836,.986),.55-.48*n.y);
   a+=vec3(.3,.168,.152)*pow(1.-r,1.2);
   a+=vec3(.791,.64,.62)*pow(max(dot(n,normalize(vec3(-.48,.68,.704))),.0),32.);
   a+=vec3(.392,.583,.72)*pow(max(dot(n,normalize(vec3(.29,.16,.47))),.0),54.);
   a+=.48*pow(1.-r,6.);
   gl_FragColor=vec4(a,1.);
 }`,double)
 grid(bead,blob,72,60,(u,v)=>{
  const r=.511*sin(u*PI)*(1.11+.342*cos(u*PI))
  return [r*cos(v*2*PI),-.515*cos(u*PI)+.24*u**5,r*sin(v*PI*2)]
 })
 function animate(t,shot){
  s.background.setHex(0x174758)
  const more=t>=13.033&&t<43.196
  clean.root.visible=more
  mass.uniforms.mode.value=0
  if(more){
   s.children.find(o=>o.material===mass).visible=t<37.64
   bead.visible=false
   return clean.animate(t,shot,mass,sw)
  }
  if(t>=45.6)t-=30.42
  let water=t>=15.18
  s.children.find(o=>o.material===mass).visible=!water
  sw.root.visible=!water
  bead.visible=water
  if(water){
   const b=E(t,15.24,15.79),q=max(0,t-15.76),ring=.09*sin(19*q)*exp(-4.07*q)
   const x=2.571-2.468*b-.065*sin(7*q)
   bead.position.set(x,eixo(x)-.056+ring*.6,.048)
   bead.scale.set(1.04+ring-.1*b,1-ring-.144*b,.84)
   bead.rotation.z=-1.341*(1-b)+.074*sin(7*q)
   shot(.18+.19*b,.08,3.811-.674*E(t,15.21,17.14),V(1.419-1.348*b,.012,.056),-.061)
   return {water:true,center:bead.localToWorld(V(0,0,.42))}
  }

  const e=(a,b)=>E(t,a,b)
  const replay=e(8.739,9.23),push=e(9.554,11.128),out=e(11.088,11.628)
  let x=.718+1.572*e(7.064,8.59)-1.043*replay-1.434*push+3.634*out
  let y=eixo(x)+.009+.194*e(7.295,8.717)-.273*replay+.015*sin(t*9)+.129*out
  sw.root.position.set(x,y,0)
  sw.root.rotation.set(.105+.186*sin(t*5),-.016,.034-.125*push+.167*out+.078*e(7,8.41))
  sw.bit.scale.setScalar(.955*(1-replay+push))
  mass.uniforms.stage.value=push
  const reveal=e(6.6,7.058),tilt=e(7.22,8.465),wide=e(8.762,9.572),focus=e(9.828,11.23),show=e(11.38,12.16)
  let target=V(.912+1.364*tilt-2.107*wide-.29*focus+.207*show,.023+.087*tilt-.203*focus+.136*show,.02)
  shot(.084+.141*wide-.079*focus+.167*show,.114-.151*wide+.118*show,1.811+.963*reveal-.33*tilt+2.243*wide-1.477*focus+1.913*show,target,.099-.201*wide+.123*show)
  return {bit:sw.bit.localToWorld(V(.082,-.061,.023)),mass:V(mix(.75,-.575,push),mix(-.263,-.166,push),.369),drum:V(-1.79,0,.44),x}
 }
 return {animate}
}
