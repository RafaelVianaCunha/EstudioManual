// Luz de estúdio com duas janelas, um rebatedor e um recorte frio.
// A paisagem de reflexos é calculada uma só vez por filme, sem arquivos externos.
import {T,V,mix,PI,cos,sin,cl,max,min,exp} from './kit.js'
export function estudio(R){
 const w=256,h=128,a=new Float32Array(4*w*h)
 const windows=[[-.55,.65,.62,.29,.56,2.9,[1,.89,.75]],[.75,.35,.32,.114,.57,2.24,[.66,.89,1]],[-.3,.75,-.65,.845,.204,3.9,[.79,.87,1]],[.75,-.26,-.5,.428,.661,.82,[1,.49,.22]]]
 const panels=windows.map(([x,y,z,W,H,I,c])=>{const n=V(x,y,z).normalize(),u=V(0,1,0).cross(n).normalize(),v=n.clone().cross(u);return {n,u,v,W,H,I,c}})
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const theta=((i+.5)/w-.5)*2*PI,el=((j+.5)/h-.5)*PI
  const p=V(cos(theta)*cos(el),sin(el),sin(theta)*cos(el)),f=4*(w*j+i)
  let l=max(p.y,0)
  a[f]=.065+.191*l;a[f+1]=.046+.215*l;a[f+2]=.046+.263*l;a[f+3]=1
  for(const {n,u,v,W,H,I,c} of panels){
   let r=p.dot(n)
   if(r<.38)continue
   let x=p.dot(u)/(W*r),y=p.dot(v)/(H*r)
   let factor=cl(5.37-5*max(Math.abs(x),Math.abs(y)))*I
   for(let k=0;k<3;k++)a[f+k]+=factor*c[k]
  }
 }
 let tex=new T.DataTexture(a,w,h,T.RGBAFormat,T.FloatType)
 tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
 const pmrem=new T.PMREMGenerator(R),env=pmrem.fromEquirectangular(tex)
 tex.dispose();pmrem.dispose()
 return env.texture
}
// A paleta dos shaders de ilustração foi desenhada em sRGB. Luzes e mesclas em espaço linear.
export function paleta(s){
 s.traverse(o=>{
  if(!o.material)return
  for(let m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m.isShaderMaterial||m.isRawShaderMaterial||m.userData.paleta||m.userData.linear)continue
   if(!/void\s+main\s*\(/.test(m.fragmentShader)||!m.fragmentShader.includes('gl_FragColor'))continue
   m.fragmentShader=m.fragmentShader.replace(/void\s+main\s*\(/,'void corIlustrada(')+'\nvoid main(){corIlustrada();gl_FragColor=sRGBTransferEOTF(max(gl_FragColor,vec4(0.)));}\n'
   m.userData.paleta=true
  }
 })
}
export function acabamento(R,W,H,c){
 const vtx='varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const dest=new T.WebGLRenderTarget(W,H,{samples:4,type:T.HalfFloatType,depthTexture:new T.DepthTexture(W,H,T.UnsignedIntType),depthBuffer:true,stencilBuffer:false})
 const oclusao=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:false})
 const qs=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2))
 quad.frustumCulled=false;qs.add(quad)
 const un={rgb:{value:dest.texture},depths:{value:dest.depthTexture},occ:{value:oclusao.texture},px:{value:new T.Vector2(1/W,1/H)},planes:{value:new T.Vector2(c.near,c.far)},focus:{value:9},defocus:{value:0},strength:{value:1},gain:{value:1}}
 const common=`
 varying vec2 st;
 uniform vec2 px,planes;
 uniform sampler2D rgb,depths,occ;
 uniform float focus,defocus,strength,gain;
 float zCam(vec2 u){
  float z=texture2D(depths,u).x;
  return (planes.x*planes.y)/(planes.y-z*(planes.y-planes.x));
 }
 vec3 pointAt(vec2 u){
   return vec3((u-.5)*vec2(.3225886,.57349),-1.)*zCam(u);
 }
 float noise(vec2 p){return fract(52.98204*fract(dot(p,vec2(.06711056,.00583715))));}
 vec2 turn(vec2 v){return mat2(-.737369,.67549,-.67549,-.737369)*v;}
 `
 const material=src=>new T.ShaderMaterial({uniforms:un,vertexShader:vtx,fragmentShader:common+src,depthTest:false,depthWrite:false})
 const prox=material(`
 vec3 deriv(vec3 p,vec2 delta){
   vec3 a=pointAt(st+delta)-p,b=p-pointAt(st-delta);
   return abs(a.z)<abs(b.z)?a:b;
 }
 void main(){
   vec3 p=pointAt(st);float z=-p.z;
   if(z>planes.y*.978){gl_FragColor=vec4(0.,z,0.,1.);return;}
   float r=.0197*z;
   vec3 n=normalize(cross(deriv(p,vec2(px.x,0.)),deriv(p,vec2(0.,px.y))));
   float ph=6.283185*noise(gl_FragCoord.xy);
   vec2 dir=vec2(cos(ph),sin(ph));
   float ao=0.;
   for(int j=0;j<24;j++){
    float f=(float(j)+.62)/24.;
    float radius=.0012+.055*f*f;
    vec2 uv=st+dir*vec2(1.,.5625)*radius;
    vec3 diff=pointAt(uv)-p;
    float dist=length(diff);
    float depth=dot(diff,n)/max(.00001,dist);
    float v=max(depth-.084,0.)*(1.-smoothstep(r*.17,r*1.22,dist));
    ao+=v;
    dir=turn(dir);
   }
   gl_FragColor=vec4(min(ao/24.,.75),z,0.,1.);
 }`)
 const composite=material(`
 vec3 colorAt(vec2 u){return texture2D(rgb,u).rgb;}
 void main(){
  vec4 d=texture2D(occ,st);
  float z=d.g,ao=d.r*3.,norm=3.;
  for(int i=0;i<8;i++){
    vec2 offset=vec2(cos(6.28318*float(i)/8.),sin(6.28318*float(i)/8.))*px*1.38;
    vec2 adj=texture2D(occ,st+offset).rg;
    float wt=1.-smoothstep(.00065,.003,abs(adj.y-z)/z);
    ao+=wt*adj.x;norm+=wt;
  }
  ao=clamp(ao/norm,0.,.53);
  vec3 col=colorAt(st);
  float radius=defocus*min(.0098,.019*max(0.,(z-focus*1.113)/z));
  if(radius>.48*px.x&&z<planes.y*.96){
    vec2 turner=vec2(.67549,.737369);
    float count=1.;
    for(int j=0;j<22;j++){
     vec2 uv=st+radius*turner*vec2(1.,.5625)*sqrt((float(j)+1.)/22.);
     float a=smoothstep(.008,.12,(texture2D(occ,uv).g-focus)/focus);
     col+=a*colorAt(uv);count+=a;
     turner=turn(turner);
    }
    col/=count;
  }
  col=max(vec3(0.),col*gain*exp(-strength*vec3(1.503,1.927,2.108)*ao));
  vec3 hi=max(vec3(0.),col-.663);
  col=min(col,vec3(.663))+.347*(1.-exp(-hi/.347));
  col=sRGBTransferOETF(vec4(col,1.)).rgb;
  col+=.036*col*(1.-col)*(2.*col-1.);
  col+=vec3(.0115,-.002,-.0075)*smoothstep(.193,.866,col.r);
  float grain=(noise(gl_FragCoord.xy)-.5)*.012;
  gl_FragColor=vec4(clamp(col+grain,0.,1.),1.);
 }`)
 return(s,d,focus,real)=>{
  un.focus.value=d.foco??focus;un.defocus.value=d.desfoque??(real?.75:0)
  un.strength.value=d.oclusao??(real?1.70:1.29)
  un.gain.value=d.exposicao??1.023
  R.setRenderTarget(dest);R.render(s,c)
  quad.material=prox;R.setRenderTarget(oclusao);R.render(qs,cam)
  quad.material=composite;R.setRenderTarget(null);R.render(qs,cam)
 }
}
