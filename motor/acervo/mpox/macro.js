import {T,V,PI,cos,sin,exp,min,max,sqrt,mix,E,cl,random,mesh,mat,basic,rb,group,ball,tube,grid,shader,screen} from './kit.js'
// As duas lesões ficam na mesma superfície curva do antebraço.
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
const epidermis=`
uniform float healed1,healed2,blister;
uniform vec2 x2;
void main(){
 vec2 uv=vec2(P.x,atan(P.y,P.z+4.)*4.);
 float speck=fbm(uv*6.), fine=noise(uv*129.), mid=noise(uv*54.);
 float pores=noise(uv*33.+2.*noise(uv*13.));
 float crack=cell(uv*16.+noise(uv*7.)*1.33);
 float l1=length(uv),l2=length(uv-x2)/.81;
 float w=min(l1,l2)+.052*(speck-.5);
 float healed=l1<l2?healed1:healed2;
 float inflammation=exp(-1.45*sq(w))*(1.-healed*.87);
 vec3 base=mix(vec3(.88,.579,.397),vec3(.924,.275,.24),inflammation*1.18);
 float scar=(1.-smoothstep(.47,.68,w))*healed;
 base=mix(base,vec3(1.,.724,.621),scar*.73);
 base=mix(base,vec3(.945,.272,.245),mode*.61*(1.-smoothstep(.31,.578,w)));base+=.149*(speck-.5)+.051*(fine-.5)+.042*(mid-.5);
 base+=.060*(fbm(uv*2.)-.5)*vec3(.6,1.,.93);
 base-=.07*(1.-smoothstep(.0,.054,crack))*(1.-scar*.89);
 base-=.138*pow(pores,6.)*(1.-scar);
 vec3 n=normalize(N+vec3((mid-.5)*.082,(fine-.5)*.088,.0));
 vec3 col=lightWrap(base,n,normalize(D),.62);
 float contact=(1.-smoothstep(.49,.706,w))*(1.-healed)*(1.-mode);
 col*=1.-.25*contact;
 float r=length((l1<l2?uv:(uv-x2)/.81)-vec2(.069,-.083)*(1.+blister));
 col*=1.-.094*(1.-smoothstep(.53,.74,r))*(1.-healed);
 gl_FragColor=vec4(col,1.);
}`
const blisterShader=`
void main(){
 vec3 d=normalize(D);vec2 p=P.xy;
 float grain=fbm(p*21.);
 float r=length(p)+.033*(grain-.5);
 vec3 n=normalize(N+vec3(.044*(grain-.5),.032*(noise(p*62.)-.5),0.));
 vec3 base=mix(vec3(1.,.824,.571),vec3(.93,.372,.297),smoothstep(.245,.584,r));
 base=mix(base,vec3(1.,.95,.793),.4*(1.-smoothstep(.22,.45,r)));
 base+=.058*(grain-.5);
 vec3 col=lightWrap(base,n,d,.96);
 float rim=1.-sat(dot(n,d));
 col+=vec3(.87,.95,1.)*.302*rim*rim;
 vec3 ref=reflect(-d,n);
 float window=pow(sat(dot(ref,normalize(vec3(-.603,.769,.345)))),35.);
 float dot2=pow(sat(dot(ref,normalize(vec3(-.201,.89,.578)))),128.);
 float stripe=pow(sat(dot(ref,normalize(vec3(.76,.604,-.356)))),8.);
 col+=vec3(.94,.97,1.)*(window*.72+dot2*.74+stripe*.33);
 col+=vec3(.1,.076,.043)*exp(-sq((r-.508)/.035));
 gl_FragColor=vec4(col,1.);
}`
export const dry=`
void main(){
 vec2 p=L.xy*1.4+L.z*.6;float n1=fbm(p*9.),n2=fbm(p*37.),n3=noise(p*132.);
 float edge=cell(p*3.73+.86*fbm(p*5.)+.084*n2);
 float dent=(1.-smoothstep(.001,.045,edge))+.27*(1.-smoothstep(.045,.093,edge));
 vec3 n=normalize(N+vec3((n1-.5)*.32,(n2-.5)*.51,(n3-.5)*.19));
 vec3 base=mix(vec3(.242,.039,.032),vec3(.807,.301,.119),sat(n1*1.17+.64*n2-.462));
 base+=.13*(n3-.5);
 base=mix(base,vec3(.864,.445,.170),.74*smoothstep(.482,.61,length(L.xy)));
 vec3 c=lightWrap(base,n,normalize(D),.83);
 c*=1.-.431*dent;
 c+=vec3(.99,.693,.441)*.179*exp(-sq((edge-.063)/.027))*sat(.4+n.y);
 c+=vec3(.85,.637,.275)*.183*pow(n3,7.);
 gl_FragColor=vec4(c,1.);
}`
const makeShader=(s,opt={})=>shader(s,{side:T.DoubleSide,pre:tex,...opt})
export function cap(g,isBubble=false){
 const root=group(g)
 let m=makeShader(isBubble?blisterShader:dry)
 // Perfil periférico contínuo, centro levemente deprimido e fundo fechado.
 const irregular=(a)=>1+(isBubble?.009:.038)*(sin(5*a)+.73*cos(11*a)+.52*sin(17*a)+.25*cos(29*a))
 const geo=grid(root,m,148,78,(u,v)=>{
   const a=u*2*PI,r=sin(PI*v),sr=r*irregular(a),x=.598*sr*cos(a),y=.572*sr*sin(a)
   let w=cos(PI*v),h=.09-.125*r*r*.39
   const grain=sin(32*x+1.8*cos(18*y))*cos(35*y-5*x+1.2*sin(10*x))+.342*cos(x*73)*sin(y*61)+.288*sin(97*x+6*y)*sin(71*y)
   if(isBubble)h+=w>0?.267*w-.044*exp(-r*r*16)+.002*grain*w:.126*w
   else h+=.075*w+.049*(1-r*r)-.067*exp(-r*r*7)+(.014*grain+.021*sin(6*x-2*y)+.015*cos(y*17))*(.41+.59*w)
   return [x,y,h]
 })
 return root
}
const x2=3.73,y2=.726
export function arm(s,bubble,progress=false){
 const hair=mat(0x743721,.71,0,{transparent:true,opacity:.58})
 const flag=bubble?91:x2,skin=makeShader(epidermis,{uniforms:{healed1:{value:0},healed2:{value:0},blister:{value:Number(bubble)},x2:{value:new T.Vector2(flag,y2)}}})
 const bg=screen(s,`void main(){
 float a=fbm(tex*vec2(5.,9.))*.35+.44*tex.y;
 gl_FragColor=vec4(mix(vec3(.022,.116,.201),vec3(.317,.878,.871),a),1.);
 }`)
 const surf=(x,y,h=0)=>[x,(4+h)*sin(y/4),(4+h)*cos(y/4)-4]
 // O relevo acompanha a curva de todo o braço até as bordas.
 let mound=`
 uniform float healed1,healed2;uniform vec2 x2;
 float relief(vec2 q,float h){
 float d=length(q);
 return (1.-mode)*((1.-smoothstep(.0,1.05,d))*(.066-.062*h)+exp(-87.*sq(d-.55))*.104*(1.-h));
 }
 vec3 wrap(vec2 st){
  float y=st.y*.25;
  float r=4.+relief(st,healed1)+relief((st-x2)/.81,healed2)*.81+.004*sin(11.*st.x+4.*st.y)*cos(14.*st.y);
  return vec3(st.x,r*sin(y),r*cos(y)-4.);
 }`
 skin.vertexShader=skin.vertexShader.replace('void main(){',mound+'\nvoid main(){').replace('L=p;',`
 vec2 q=position.xy;
 p=wrap(q);n=normalize(cross(wrap(q+vec2(.009,0.))-wrap(q-vec2(.009,0.)),wrap(q+vec2(0.,.009))-wrap(q-vec2(0.,.009))));
 L=p;`)
 const sheet=grid(s,skin,396,252,(u,v)=>[mix(-7.6,10.5,u),mix(-8.7,8.7,v),0])
 sheet.frustumCulled=false
 const r=random(251),tufts=group(s)
 for(let i=0;i<340;i++){
  let x=r()*12-4.8,y=r()*8-4
  if(Math.hypot(x,y)<.88||Math.hypot(x-x2,y-y2)<.69)continue
  let dx=.13+.24*r(),dy=.04+.106*r(),len=.052+.119*r()
  const m=tube(tufts,hair,[surf(x,y,-.013),surf(x-dx*.23,y+dy*.13,len*.64),surf(x-dx*.54,y+dy*.37,len),surf(x-dx,y+dy,len*.96)],.0027+.0027*r(),9,4)
  let p=m.geometry.attributes.position,pt=V()
  for(let j=0;j<10;j++){
   pt.set(0,0,0)
   for(let k=0;k<4;k++)pt.add(V().fromBufferAttribute(p,j*5+k))
   pt.multiplyScalar(.25)
   for(let k=0;k<=4;k++){let u=V().fromBufferAttribute(p,j*5+k).lerp(pt,(j/9)**1.57);p.setXYZ(j*5+k,...u.toArray())}
  }
 }
 const a=cap(s,bubble),b=cap(s)
 b.visible=!bubble
 const c=progress?cap(s,false):null
 const rose=progress?ball(s,mat(0xe96650,.559,0),0,0,0,.433,.411,.14):null
 const posA=V(...surf(0,0)),posB=V(...surf(x2,y2))
 b.scale.setScalar(.81)
 function release(o,pos,k,f,t){
  let v=E(t,f-.32,f+.052),q=max(t-f,0)
  o.position.copy(pos);o.position.z+=-.042*k+v*.184*k+q*1.76
  o.position.y-=q*q*12.68;o.position.x+=q*(k===1?-.813:1.232)
  o.rotation.set((k===1?0:-y2/4)-v*.199-q*3.72,q*1.128,(k===1?0:.81)-q*1.94)
  o.visible=q<1.15
 }
 return (t,shot,split)=>{
  if(progress){
   const preview=t<17,reverse=E(t,14.598,15.927),u=preview?.691+.273*E(t,12.585,14.09)-.966*reverse:t>=88?.635:cl((t-68.57)/7.613)
   const raise=E(u,.084,.24),fill=E(u,.239,.357),drying=E(u,.738,.944)
   skin.uniforms.mode.value=1-raise
   rose.visible=raise>.006&&fill<.998
   rose.scale.set(.473*raise,.457*raise,.179*raise*(1-fill*.81))
   rose.position.z=.021*raise
   a.visible=fill>.012&&drying<.966
   a.position.z=-.043-.06*drying
   a.scale.set(.25+.75*fill,.25+.75*fill,fill*(1-.77*drying))
   c.position.z=-.04
   c.scale.set(drying,drying,drying)
   c.visible=drying>.03
   let v=preview?E(t,11.45,15.943):E(t,67.01,76.729)
   let z=preview?2.526-.637*sin(PI*v)+.676*reverse:2.63-.596*raise+.464*drying
   shot(.568-.996*v+.081*cos(t*1.564),-.24-.674*raise+.379*drying-.135*sin(t*2.09),z,V(.046*sin(t*2.),-.104,.066),.096*sin(t*1.714))
   return {growth:true,u,reverse}
  }
  skin.uniforms.healed1.value=E(t,9.66,10.47)
  skin.uniforms.healed2.value=E(t,15.484,16.538)
  release(a,posA,1,10.224,t)
  if(!bubble)release(b,posB,.81,16.302,t)
  if(split){
   const focus=bubble?(E(t,3.177,3.46)-E(t,3.625,3.885)):(E(t,3.618,3.97)-E(t,4.51,4.92))
   const s=bubble?1:-1,z=E(t,0,1.084)
   shot(s*(-.345+.118*t),-.726+.153*cos(t*1.296)*s+.123*z,3.203-.296*z-.396*focus+.161*cos(2.3*t)-.186*E(t,4.96,5.207),V(-.092,0,bubble?.119:.063),s*.094*sin(t*.866+.7))
  }else if(t<9.22){
   let z=E(t,5.79,6.912),fast=E(t,6.89,7.51)
   shot(.56-.91*z,-.716+.367*z,2.812-.851*z-1.578*fast,V(0,0,.117+.07*fast),-.082+.204*z)
  }else{
   let p=E(t,11.823,13.343),far=E(t,11.779,12.767)-E(t,12.818,13.73),q=E(t,13.563,15.565),u=E(t,15.33,16.885)
   let v=V().lerpVectors(posA,posB,p)
   v.y-=.152-.102*far+.046*q;v.z+=.075
   shot(.251-.404*E(t,9.24,10.91)+.074*sin(2*t)+.217*u,
      -.55+.583*E(t,9.186,11.701)-.309*p-.39*q+.142*u,2.086+.697*E(t,9.273,11.348)+3.787*far-.727*q+.335*u,
      v,.076+.08*sin(t*2.33)-.157*far)
  }
  return {posA,posB}
 }
}
