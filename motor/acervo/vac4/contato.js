import {T,V,PI,sin,cos,abs,sqrt,exp,mix,E,cl,min,max,mesh,grid,mat,basic,group,ball,cyl,rb,tube,random,motes,screen,shader} from './kit.js'
import {arm} from './macro.js'
export function touch(s){
 const animate=arm(s,true),g=group(s)
 const skin=shader(`
 void main(){
  float v=fbm(L.xy*10.+L.z*8.)*.56+noise(L.xy*96.)*.44;
  float prints=sin(length(vec2(1.27*L.x,L.z+.178))*129.+fbm(L.xz*17.)*1.89);
  vec3 n=normalize(N),d=normalize(D);
  if(dot(n,d)<0.)n=-n;float sun=dot(n,normalize(vec3(-.56,.72,.64)));
  vec3 col=vec3(.721,.365,.232)*(.88+.304*sun)+.082*(v-.5)+prints*.024*(1.-smoothstep(.1,.67,L.y));
  col+=vec3(.183,.116,.077)*pow(1.-sat(dot(n,d)),2.);
  gl_FragColor=vec4(col,1.);
 }`,{side:T.DoubleSide}),nail=mat(0xebad86,.38,.02),crease=mat(0x8b4731,.747)
 // Eixo local do dedo aponta para longe da polpa.
 const line=[[.046,.013],[.126,.33],[.48,.622],[.967,.731],[1.81,.694],[2.46,.617],[2.55,.649],[3.26,.704],[5.994,.652]]
 const cr=new T.CatmullRomCurve3(line.map(([y,r])=>V(r,y,0)))
 grid(g,skin,74,82,(u,v)=>{
  const {x:r,y}=cr.getPoint(v),a=6.283*u
  return [.924*r*cos(a),y,r*sin(a)]
 }).material.side=T.DoubleSide

 ball(g,nail,0,1.166,.615,.492,.673,.158)
 ball(g,mat(0xffcfac,.433,.012),0,1.535,.71,.273,.173,.034)
 tube(g,mat(0xf4cea4,.472),[[-.325,.726,.694],[-.174,.621,.704],[0,.591,.706],[.183,.618,.702],[.318,.716,.689]],.02,22,8)
 for(let z=0;z<2;z++){
  const line=Array.from({length:26},(_,j)=>{const v=j/25-.5;return [v*.86,2.376+z*.112+.309*v*v,.66*sqrt(1-(v*.86/.609)**2)]})
  tube(g,crease,line,.012,27)
 }
 return (t,shot)=>{
  const u=E(t,21.195,23.484),q=E(t,23.86,25.523)
  animate(.4,shot,true)
  g.rotation.order='YXZ'
  g.rotation.set(.493,-.345,-.621+.13*u)
  g.position.set(.46-.594*u+.416*q,-.28+.30*u-.108*q,1.672-1.381*u+.885*q)
  shot(-.419+.551*u,-1.085+.27*q,4.671-1.409*u+.261*q,V(.227,.066,.731),.118-.235*u)
  return {tag:'CONTATO COM A LESÃO',size:68}
 }
}
