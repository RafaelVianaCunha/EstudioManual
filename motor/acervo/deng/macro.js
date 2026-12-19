import {T,V,PI,cos,sin,exp,min,max,sqrt,mix,E,cl,random,mesh,mat,basic,rb,group,ball,tube,grid,shader,screen} from './kit.js'

const tex=`
float cell(vec2 p) {
 vec2 q=floor(p),u=fract(p);float a=10.,b=10.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec2 k=vec2(float(i),float(j));vec2 d=k+.12+.76*vec2(h2(q+k),h2(q+k+18.44))-u;
  float dd=dot(d,d);
  b=min(b,max(a,dd));a=min(a,dd);
 }
 return sqrt(b)-sqrt(a);
}
float sq(float a){return a*a;}
vec3 lightWrap(vec3 base,vec3 n,vec3 d,float gloss){
 float nd=clamp(dot(n,d),0.,1.);
 vec3 l=normalize(vec3(-.65,.91,.69));
 float sun=dot(l,n);
 float spec=pow(max(0.,dot(n,normalize(d+l))),23.);
 vec3 lit=base*(.72+.405*sun+.123*nd)+vec3(.042,.012,.0);
 lit+=vec3(.98,.89,.92)*(.14*gloss*spec);
 lit+=vec3(.94,.52,.26)*.57*pow(1.-nd,3.)*max(.0,n.y+.25);
 lit+=vec3(.26,.5,.65)*pow(sat(n.x*.89+.26),4.)*.51;
 return lit;
}`
import {mosquito} from './mosquito.js'
// Exantema plano e difuso. A textura acompanha a pele nas mudanças de ângulo.
export function pele(s,bite=false){
 const bg=screen(s,`void main(){
 vec2 p=tex*vec2(1.,1.77);
 float j=fbm(4.*p+.039*t);
 float k=.29+ .41*sin(tex.y*3.2)+.57*(j-.42);
 vec3 base=mix(vec3(.007,.075,.165),vec3(.041,.797,.787),k);
 for(int i=0;i<22;i++){
  vec2 h=vec2(h2(vec2(i,8)),h2(vec2(i,1)));
  vec2 a=vec2(.036*sin(t+h.y*32.),.044*cos(.56*t+h.x*44.));
  float b=length(p-(h*vec2(1.,1.77)+a));
  base+=vec3(.5,.59,.34)*.17*(1.-smoothstep(.018,.109*h.y+.04,b));
 }
 gl_FragColor=vec4(base,1.);
 }`)
 const skin=shader(`
 float manchas(vec2 st) {
  vec2 f=floor(st);float m=0.;
  for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
   vec2 k=f+vec2(i,j);float u=h2(k+7.25);
   vec2 pv=k+vec2(.15)+.7*vec2(h2(k),h2(k+9.8));
   float a=length((st-pv)*vec2(.9,1.1))/(.14+u*.28);
   m+= (1.-smoothstep(.17,1.34,a))*(.36+.64*u);
  }
  return sat(m);
 }
 void main(){
  vec2 q=vec2(L.x,atan(L.y,L.z)*1.45);
  float mi=fbm(11.*q),s=noise(q*182.),c=cell(23.*q+mi*.9);
  vec2 offset=vec2(fbm(7.*q),fbm(4.*q+17.));
  float r=manchas(q*1.98+.32*offset)+.32*manchas(4.11*q+.47*offset);
  float red=smoothstep(.185,1.04,r+.18*(mi-.5));
  if(mode>.5)red=.97*stage*exp(-9.1*dot(q,q));
  vec3 base=mix(vec3(.879,.543,.342),vec3(.842,.18,.154),.814*red);
  base+=.112*(mi-.5)+.087*(s-.5)+.092*(fbm(q*3.)-.44);
  base-=.054*(1.-smoothstep(.01,.083,c))+.105*pow(noise(q*54.+mi),6.);
  vec3 n=normalize(N+.111*vec3((mi-.5),(s-.5),.0));
  gl_FragColor=vec4(lightWrap(base,n,normalize(D),.32),1.);
 }`,{pre:tex,side:T.DoubleSide})
 const g=group(s),rnd=random(363),fur=mat(0x642716,.67,0,{transparent:true,opacity:.47})
 const surf=(x,y,h=0)=>{let r=1.45+x*.046+h;return [x,r*sin(y/1.45),r*cos(y/1.45)]}
 if(bite){
  skin.uniforms.mode.value=1
  skin.vertexShader=skin.vertexShader.replace('L=p;', 'float rise=exp(-15.*dot(p.xy,p.xy))*step(0.,p.z)*stage; p.z+=.16*rise; n=normalize(n+vec3(p.xy*4.8*rise,0.));L=p;')
 }
 grid(g,skin,bite?246:46,bite?248:168,(u,v)=>surf(14*u-7,1.45*PI*(2*v-1)))
 for(let j=0;j<207;j++){
  const x=rnd()*7.4-3.7,y=rnd()*5.4-2.7,dx=.08+.115*rnd(),dy=.017+.082*rnd()
  tube(g,fur,[surf(x,y,-.003),surf(x-dx*.36,y+dy*.66,.038),surf(x-dx,y+dy,.043)],.0018+rnd()*.0018,6,4)
 }
 let m=mosquito(s)
 return (t,shot)=>{
  if(bite){
    m.root.visible=false
    let v=E(t,60.671,63.973)
    bg.uniforms.t.value=t;skin.uniforms.stage.value=.216+.784*v
    shot(.269-.441*v,.331-.286*v,2.781-1.016*v+.175*cos(2*t),V(.084*cos(t*2),-.066,1.416),.16*cos(t*1.42))
    return {bite:true}
  }
  let end=t>37,zz=t>20&&t<25,back=t>=29&&t<35
  if(end)t=t-38
  const u=E(t,.94,2.9),q=E(t,3.39,4.71),z=zz?E(t,21.91,24.91):0
  let X=zz?-.36+.87*z:back?.41-.48*E(t,29.2,31.7):.13*sin(1.54*t)+.45*u
  let W=zz?3.987-.88*z:back?3.45+.76*E(t,29.3,31.7):4.59-1.36*u+.87*q
  shot(.056*sin(1.58*t),.044*cos(1.8*t),W,V(X,(zz||back)?.028:.62-.447*u+.177*q,1.12),.189+.043*sin(1.627*t))
  g.rotation.x=.019*sin(2.41*t)
  bg.uniforms.t.value=t
  let leave=E(t,1.32,1.913)
  m.root.position.set(-.31+.343*sin(3.12*t)+3.58*leave,2.347+.074*sin(5.21*t)+1.76*leave,1.28+.14*cos(3*t))
  m.root.rotation.set(.346,.1+.27*sin(t*3),.062+.097*cos(3.2*t)+.491*leave)
  m.root.scale.setScalar(.758+.053*sin(t*2.3));m.animate(t)
  m.root.visible=t<1.97
  return {}
 }
}
