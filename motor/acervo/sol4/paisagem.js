// Praia original do episódio, do fim da manhã ao entardecer.
import {T,PI,cos,sin,abs,exp,sqrt,mix,random,mesh,mat,basic,group,tube,grid} from './kit.js'
import {fundo,perfil,tela} from './materiais.js'
function palmeira(s,x,y,z,tam,lado,seed){
 const q=group(s,x,y,z),rnd=random(seed)
 q.scale.set(lado*tam,tam,tam)
 const n=31,folhas=[0x09463e,0x13684a,0x1d6640,0x388441].map(c=>mat(c,.66,0,{side:T.DoubleSide}))
 const centro=t=>[3.95*t,.49*t-1.61*t*t,.22*sin(t*PI)]
 tube(q,folhas[0],perfil(28,centro),.023,32,6)
 for(let j=0;j<n;j++)for(let s of [-1,1]){
  let u=(j+.19*rnd())/n,v=1-u
  let [X,Y,Z]=centro(u),W=(.087+.032*rnd())*(.61+.39*v)
  const l=(.42+1.04*v+.17*rnd()),dy=(.397+.76*v)*s
  grid(q,folhas[Math.floor(rnd()*4)],10,3,(a,b)=>{
   let edge=(b-.5)*W*sin(a*PI)**.5
   return [X+a*l+edge,Y+a*dy-.68*a**2-.44*a*u+edge*.94,Z+.26*sqrt(a)*s+.33*a*a-.77*abs(edge)]
  })
 }
 return q
}
export function mar(s){
 const bg=fundo(s,`uniform sampler2D sombraP;void main(){
  vec2 p=tex*vec2(1.,16./9.);
  float h=1.174,y=p.y,x=p.x;
  vec2 centro=vec2(.763,1.506);
  float d=length(p-centro);
  vec3 c=mix(vec3(1.,.915,.736),vec3(.029,.51,.782),smoothstep(h-.06,1.844,y));
  float n=fbm(vec2(3.25*x+t*.013,8.5*y)+.3*fbm(8.*p));
  c=mix(c,vec3(1.,.992,.919),.845*smoothstep(.482,.82,n));
  c+=vec3(1.,.678,.34)*exp(-16.*d)*1.44;
  c=mix(c,vec3(1.,.995,.92),1.-smoothstep(.061,.068,d));
  float slope=.208*exp(-6.*x)+.134*exp(-6.*(1.-x));
  float hill=h-.039+slope+.025*sin(21.*x)+.064*fbm(vec2(x*31.,.83));
  c=mix(c,vec3(.168,.518,.611)+.124*n,1.-smoothstep(hill-.007,hill+.008,y));
  hill=h-.045+.734*slope+.029*sin(34.*x)+.043*fbm(vec2(x*16.,.49));
  c=mix(c,mix(vec3(.089,.309,.321),vec3(.17,.58,.423),smoothstep(.24,.91,fbm(55.*p))),1.-smoothstep(hill-.007,hill+.006,y));
  float dist=h-y,coast=.527+(.063*sin(x*4.+1.6)+.037*sin(t*1.81+2.*x)+.033*fbm(10.*p));
  float rip=fbm(vec2(x*11.+.36*sin(y*74.),(y+.028*sin(8.*x))*44.+t*.89));
  vec3 agua=mix(vec3(.024,.354,.561),vec3(.065,.819,.772),smoothstep(.0,.6,dist+.14*(rip-.44)));
  agua=mix(agua,vec3(.582,.933,.829),smoothstep(.367,.651,dist));
  float foam=smoothstep(.633,.85,rip);
  agua+=vec3(.95,.97,.949)*foam*(.322+.97*exp(-7.7*abs(x-.757)));
  for(int i=0;i<3;i++){
   float r=fract(1.3*dist-.058*t+.333*float(i));
   float b=smoothstep(.15,.45,r)*(1.-smoothstep(.69,.96,r));
   float len=abs(r-.54+.033*sin(x*6.+.53*t)+.084*(rip-.5));
   agua=mix(agua,vec3(.955,.993,.99),.68*b*exp(-len*53.));
  }
  vec3 sand=mix(vec3(.947,.741,.546),vec3(1.,.88,.665),1.-smoothstep(.21,.595,y));
  sand+=.079*(noise(p*164.)-.49)+.147*(fbm(p*7.)-.5);
  float sombra=texture2D(sombraP,vec2(tex.x+.019*sin(t*1.514+tex.x*3.),tex.y*3.178+.022*sin(t*1.023+tex.x*2.))).a;
  sand*=1.-vec3(.26,.237,.163)*sombra*(1.-smoothstep(.271,.496,y));
  sand+=.021*cos(131.*y+cos(6.*x)+11.*x);
  float w=y-coast+.037*(rip-.57);
  sand*=1.-.126*exp(-abs(w+.02)*11.);
  vec3 sea=mix(sand,agua,smoothstep(-.024,.026,w));
  sea=mix(sea,vec3(.989,.989,.964),.956*exp(-abs(w)*41.)+.318*exp(-abs(w-.044)*81.));
  c=mix(c,sea,1.-smoothstep(h-.006,h+.005,y));
  vec3 eve=mix(vec3(.336,.123,.267),vec3(.989,.574,.321),exp(-1.83*abs(p.y-h)));
  c=mix(c,vec3(.44,.38,.62)*c+.224*eve,smoothstep(.0,.5,stage));
  c=mix(c,c*.341+vec3(.027,.031,.102),smoothstep(.45,1.,stage));
  vec2 ps=p-vec2(.786,1.54);
  float moon=1.-smoothstep(.052,.056,length(ps));
  moon*=smoothstep(.046,.054,length(ps-vec2(.021,.021)));
  c+=moon*vec3(1.,.93,.79)*smoothstep(.7,1.,stage);
  gl_FragColor=vec4(c,1.);
 }`)
 bg.uniforms.sombraP={value:projecaoPalma()}
 const l=palmeira(s,-4.78,6.96,-3.77,1.01,1,23),r=palmeira(s,4.78,6.81,-4.35,.837,-1,24)
 bg.hora=(t,fase=0)=>{
  bg.uniforms.t.value=t;bg.uniforms.stage.value=fase
  l.rotation.z=.076+.034*sin(1.6*t)
  r.rotation.z=-.023-.036*cos(1.1*t+.8)
 }
 return bg
}

function projecaoPalma(){
 return tela(512,256,(c,w,h)=>{
  function sombra(x,y,a,r){
   c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
   c.shadowColor='rgba(16,15,24,.75)';c.shadowBlur=22;c.shadowOffsetX=760
   c.translate(-760*cos(a)/r,760*sin(a)/r)
   c.fillStyle='#000'
   for(let k of [-1,1])for(let j=0;j<13;j++){
    const t=j/13,u=225*t,v=36*t-91*t*t,L=138-92*t
    c.beginPath();c.moveTo(u,v)
    c.quadraticCurveTo(u+52,v+68*k,u+L,v+L*.923*k-43*t)
    c.quadraticCurveTo(u+46,v+39*k,u,v)
    c.fill()
   }
   c.restore()
  }
  sombra(526,163,3.361,1.087)
  sombra(483,251,3.942,1.268)
  sombra(-27,262,-.341,.883)
 })
}
export function conchas(s){
 const g=group(s,-2.104,-4.83,-.467)
 const externo=mat(0xd9885c,.574,.025,{side:T.DoubleSide}),banda=mat(0xffdeb3,.587,.027)
 const halo=tela(128,128,c=>{
  const f=c.createRadialGradient(64,64,0,64,64,64)
  f.addColorStop(0,'#3f1b24af');f.addColorStop(.57,'#40162676');f.addColorStop(1,'#33132300')
  c.fillStyle=f;c.fillRect(0,0,128,128)
 })
 function vieira(x,y,ang,tam){
  const q=group(g,x,y,0);q.rotation.z=ang;q.scale.setScalar(tam)
  const pos=(u,v)=>{
   const a=(v-.5)*2.157
   const r=(.111+.889*u)*(1-.039*cos(16*PI*v))
   return [r*sin(a),r*cos(a),(.239+.046*cos(16*PI*v))*sin(u*PI)+.027*cos(a)]
  }
  grid(q,externo,24,102,pos)
  for(let i=0;i<=8;i++)tube(q,banda,perfil(14,u=>pos(u,i/8)),.012,15,5)
  tube(q,banda,perfil(95,t=>pos(.963,t)),.011,99,5)
  const shadow=mesh(q,new T.PlaneGeometry(2.284,1.671),basic(0xffffff,{transparent:true,map:halo,opacity:.648,depthWrite:false}),.05,.362,-.038)
 }
 vieira(.074,.014,.447,.639)
 vieira(.558,.026,-.929,.385)
 return g
}
