// A mesma cobertura de gomos alternados ilustra a melanina e volta na praia.
import {PI,sin,cos,mat,group,ball,tube,grid,cyl} from './kit.js'
import {perfil,tecido} from './materiais.js'
export function guardaSol(parent,poste=0){
 const g=group(parent),n=12,tau=2*PI
 const tecidos=[tecido(0xe0382d,2,.91),tecido(0xffeec2,2,.91)]
 const orla=mat(0xffcf93,.573,.078),metal=mat(0x9c693a,.364,.557),madeira=mat(0xbd7842,.71,.051)
 const xy=(i,u,v)=>{
  let a=(i+v)*tau/n
  const borda=sin(v*PI),r=u*(1+.011*borda)
  return [r*cos(a),.426-.444*u**1.747+.033*borda*u-.091*borda*u**9,r*sin(a)]
 }
 for(let i=0;i<n;i++){
  const c=tecidos[i%2]
  grid(g,c,18,14,(u,v)=>xy(i,u,v))
  tube(g,orla,perfil(14,q=>xy(i,1,q)),.0097,18,4)
  tube(g,c,perfil(12,u=>xy(i,u,.001)),.0065,16,4)
  if(poste>.1){
   tube(g,metal,[[0,-.11,0],xy(i,.65,0)],.009,6,6)
  }
  ball(g,orla,...xy(i,1,0),.014)
 }
 if(poste>.1){
  cyl(g,madeira,.021,poste+.42,0,.21-poste*.5,0)
  cyl(g,metal,.039,.119,0,-.102,0)
 }
 cyl(g,orla,.042,.041,0,.44,0)
 ball(g,orla,0,.464,0,.039,.017,.039)
 return g
}
