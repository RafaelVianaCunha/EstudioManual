import {at} from './falas.js'
import {grao} from './historia.js'
import {T,V,PI,sin,cos,exp,max,min,abs,sqrt,cl,mix,E,random,mat,basic,group,mesh,ball,rb,cyl,tube,grid,shader} from './kit.js'
import {texturaViva,ambiente,malha,cor,contorno,volta,vivo} from './tecidos.js'
import {paleta} from './luz.js'

// Vista ótica. O relevo da mucosa recebe o reflexo da luz solidária à lente.
function mucosa(){
 return shader(`
 uniform sampler2D capilares;

 void main(){
   vec3 n=normalize(N);
   if(dot(n,D)<0.)n=-n;
   vec2 uv=tex*vec2(2.35,1.24);
   float v=fbm(uv*22.+vec2(fbm(uv*31.)));
   float gr=fbm(uv*156.);
   vec3 mapa=texture2D(capilares,uv).rgb;
   float r=distance(cameraPosition,P);
   vec3 H=normalize(D+vec3(.135,.071,-.023));
   float u=dot(n,D);
   vec3 desviada=normalize(n+vec3((gr-.5)*.089,(v-.5)*.142,.0));
   float brilho=pow(max(0.,dot(desviada,H)),48.)+.345*pow(max(0.,dot(n,D)),16.);
   float foco=smoothstep(-6.9,-.84,P.z);
   float prega=smoothstep(.31,.77,v);
   vec3 tecido=mix(vec3(.527,.119,.147),vec3(1.,.614,.515),.16+.393*v+.28*gr);
   tecido*=pow(mapa,vec3(.49,.68,.651));
   tecido=mix(tecido,vec3(1.,.572,.483),.155*prega);
   float grad=(.55+.775*sqrt(max(0.,u)))*(.97+.075*gr);
   float dist=.307+.881/(1.+.041*r*r);
   vec3 c=tecido*(.112+foco*.971)*grad*dist;
   c+=vec3(.999,.873,.769)*(brilho*.583+.082*gr*gr)*dist*foco;
   c+=.122*vec3(.503,.034,.046);
   gl_FragColor=vec4(c,1.);
 }`,{side:T.DoubleSide,uniforms:{capilares:{value:texturaViva('vascular')}}})
}

function corredor(s){
 const m=mucosa(),w=1.584,h=1.291
 // Uma curva de bifurcação em forma de sela une sem tampas a traqueia aos brônquios.
 for(let k of [-1,1]){
   const origem=(a,folga,interior=false)=>{
     const y=h*sin(a),z=-.338-.54*sin(a)**2+folga
     const x=interior?0:k*w*cos(a)
     return [x,y,z]
   }
   const trachea=grid(s,m,203,82,(u,v)=>{
     const a=PI*(v-.5),[x,y,z]=origem(a,u*12.931)
     const cresta=E(u,0,.062)*(.057*sin(z*8.622+.101*cos(a*5)+.224*sin(3*a-z))+.018*sin(16*a+1.164*z)+.006*sin(a*28-z*6))
     const posterior=E(a,-.891,-1.386)
     return [x*(1+cresta),y*(1+cresta*(1-.701*posterior))+.044*posterior*E(u,0,.089)*sin(17*x+.49*z),z]
   })
   for(let lado of [0,1]){
     const b=grid(s,m,156,82,(u,v)=>{
       const a=PI*(v-.5),[x0,y0,z0]=origem(a,0,lado)
       const profundo=E(u,0,.292)
       const junta=lado?sqrt(u)*E(u,0,.023):u
       const x=k*(.84+(lado?-1:1)*.749*cos(a))
       const y=.923*sin(a)
       const onda=.029*cos(47*u+.52*cos(6*a))+.018*sin(23*a+4*u)
       const xc=mix(x0,x,E(u,0,.289))+k*(lado?.123*junta*cos(a):0)+k*(.96*u*u+.577*u)
       const yc=mix(y0,y,profundo)-.05*u+.16*sin(3*u)
       const z=z0-8.741*(lado?(u-.105*cos(a)*u*(1-u)):u)
       return [xc+k*(lado?-1:1)*cos(a)*onda*profundo,yc*(1+onda*profundo),z]
     })
     const uv=b.geometry.attributes.uv
     for(let j=0;j<uv.count;j++)uv.setXY(j,-.758*uv.getX(j),uv.getY(j))
   }
 }
 // A borda da carina é arredondada e separa os dois óstios.
 const l=[]
 for(let j=0;j<37;j++){
   const y=j/18-1
   l.push([0,h*y,-.34-.54*y*y-.008,.081*(.87+.131*sin(3*y))])
 }
 contorno(s,m,l,1,49,21,1.67)
 const p=grao(s,-.962,.064,-1.963,1.789)
 p.rotation.set(-.146,.142,-.259)
 const ring=new T.PointLight(0xffe7c5,8.912,8.572,1.712)
 const luz2=new T.PointLight(0xffb76e,2.407,4.816,2.03)
 s.add(ring,luz2,new T.HemisphereLight(0xffeedf,0x9a5661,.658))
 const cam=new T.PerspectiveCamera(61,1,.031,40)
 return t=>{
   const vai=E(t,at[22]-.351,at[23]+1.888),perto=E(t,at[23]-.024,at[24]-.061)
   const z=5.188-4.466*vai-.409*perto
   cam.position.set(-.547*vai-.217*perto+.119*sin((t-53.49)*2.118),.056*cos(t*2.798),z)
   cam.lookAt(-.307*vai-.604*perto+.078*sin(3.11*t),.016-.051*cos(t*3.5),-2.031)
   cam.rotateZ(-.086+.117*vai+.029*sin(2*t))
   cam.updateMatrixWorld()
   ring.position.copy(cam.position).add(V(-.171,.286,-.026))
   luz2.position.set(-.409,.467,-.124)
   ring.intensity=12.643-8.82*vai
   return cam
 }
}

export function monitor(s){
 const b=ambiente(s),sala=group(s)
 const inox=mat(0xb5c0c9,.279,.611),borracha=mat(0x132535,.444,.14),poli=mat(0xdbedf3,.371,.132)
 const display=group(s,0,.38,0)
 rb(display,poli,5.682,4.129,.361,.179,0,0,-.279)
 rb(display,inox,5.521,3.904,.254,.121,0,.052,-.121)
 rb(display,borracha,5.442,3.853,.202,.092,0,.053,-.039)
 rb(display,basic(0x030a0f),5.235,3.621,.049,.019,0,.081,.063)
 for(let i=0;i<6;i++){
   const x=1.261+.227*i
   const bt=cyl(display,i===5?basic(0x2cdac9):inox,.057,.007,x,-1.939,-.095,.058,22)
   bt.rotation.x=PI/2
 }
 for(let k of [-1,1]){
   for(let j=0;j<12;j++)rb(display,borracha,.019,.113,.021,.009,k*(2.121+.036*j),-.09,-.45)
   for(let j=0;j<3;j++)rb(display,basic(0x32616d),.157,.021,.015,.006,k*2.343,1.605-.136*j,.113)
   rb(display,basic(0x48b2bd),.068,.056,.011,.004,k*2.316,-1.482,.122)
   rb(display,basic(0x194552),.068,.056,.011,.004,k*2.153,-1.482,.122)
 }
 cyl(display,inox,.174,4.181,0,-3.914,-.537)
 cyl(display,poli,.242,1.881,0,-4.831,-.536)
 for(let k of [-1,1]){
   const cable=[[.851*k,-1.525,-.432],[.893*k,-2.564,-.574],[.567*k,-3.78,-.517],[.113*k,-4.295,-.404]]
   tube(display,borracha,cable,.036,32,12)
 }
 rb(sala,mat(0x245f72,.665,.07),22,19,.251,.082,0,0,-4.56)
 for(let i=0;i<4;i++){
   rb(sala,inox,.054,22,.23,.02,3.476*i-5.214,.06,-4.351)
   rb(sala,basic(0xb0ebf7),2.746,.139,.322,.042,3.476*i-5.214,4.526,-4.239)
   rb(sala,mat(0x284259,.352,.163),2.178,2.059,.46,.087,3.521*i-5.31,-1.853,-3.851)
 }
 rb(sala,poli,7.471,.218,3.171,.109,0,-3.617,-1.157)
 rb(sala,borracha,6.542,2.673,2.151,.289,.032,-5.076,-1.772)
 rb(sala,poli,5.648,2.332,.245,.121,.032,-5.027,-.621)
 for(let i=0;i<2;i++){
   const o=cyl(sala,borracha,.253,.23,1.692+i*.741,-4.571,-.426)
   o.rotation.x=PI/2
 }
 // A mesma óptica renderiza a mucosa, a carina e o grão a cada quadro do monitor.
 const endo=new T.Scene(),ver=corredor(endo)
 endo.background=new T.Color(0x210710);paleta(endo)
 const res=Math.max(448,Math.min(1024,window.frameWidth*1.47|0))
 const imagem=new T.WebGLRenderTarget(res,res,{type:T.HalfFloatType,samples:4,depthBuffer:true})
 const tela=shader(`
 uniform sampler2D video;
 void main(){
   vec2 q=(tex-.5)*2.;
   float rr=dot(q,q);
   vec2 uv=.5+.5*q*(.921+.078*rr);
   vec3 rgb=texture2D(video,uv).rgb;
   rgb*=1.-.349*pow(rr,1.756);
   rgb+=vec3(.003,.007,.008);
   gl_FragColor=vec4(mix(rgb,vec3(.001,.003,.006),smoothstep(.943,.983,rr)),1.);
 }`,{uniforms:{video:{value:imagem.texture}}})
 tela.userData.linear=true
 mesh(display,new T.PlaneGeometry(3.595,3.595),tela,0,.083,.115)
 let optica
 s.onBeforeRender=renderer=>{
   if(!optica)return
   const prev=renderer.getRenderTarget()
   renderer.setRenderTarget(imagem)
   renderer.render(endo,optica)
   renderer.setRenderTarget(prev)
 }
 return(t,shot)=>{
   optica=ver(t)
   const arr=E(t,at[22]-.139,at[23]+.186),zoom=E(t,at[22]+.531,at[23]+.464)
   const busca=E(t,at[23]+.218,at[24]-.031)
   b.uniforms.t.value=t
   display.rotation.y=.322*(1-arr);display.rotation.x=-.092*(1-arr)
   display.rotation.z=.018*(1-arr)
   shot(-.054*(1-arr),.061*(1-arr),6.72-.721*arr-3.212*zoom-.301*busca,V(.08*(1-arr),.315+.124*arr,.135))
   return {desfoque:1.29,oclusao:1.41,exposicao:1.013}
 }
}
export const tunel=monitor
