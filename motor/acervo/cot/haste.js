import {T,PI,sin,cos,V,mat,mesh,group,ball,cyl,random,tube,grid} from './kit.js'
export const mel=mat(0xf5970c,.29,.04)
export function cotonete(parent){
 const root=group(parent)
 const stick=cyl(root,mat(0x03a7ed,.26),.029,1.35,.85,0,0)
 stick.rotation.z=PI/2
 const cotton=mat(0xfffefd,.86,0,{side:T.DoubleSide}),fio=mat(0xd8e8ee,.76,0)
 const rand=random(129)
 for(let h of [1,-1]){
  let cap=group(root,h==1?.124:1.576,0,0)
  cap.rotation.z=h==1?0:PI
  const profile=[[-.152,.0001],[-.145,.029],[-.111,.059],[-.065,.075],[.01,.08],[.088,.068],[.143,.049],[.189,.027],[.194,.0001]]
  const curve=new T.CatmullRomCurve3(profile.map(([x,r])=>V(x,r,0)))
  const pt=(u,v,p=0)=>{
    const q=curve.getPoint(u),a=2*PI*v,r=q.y*(1+.018*sin(56*u+2*a)+.013*sin(92*u+a)+.008*sin(3*a+23*u))+p
    return [q.x,r*cos(a),r*sin(a)]
  }
  grid(cap,cotton,86,42,(u,v)=>pt(u,v))
  for(let i=0;i<18;i++){
    let t=.035+rand()*.63,v=rand(),w=.05+.05*rand()
    tube(cap,i%3?cotton:fio,Array.from({length:11},(_,k)=>pt(t+k*w*.18,v+.047*k,.00075)),.00125,12,4)
  }
 }
 const bit=group(root,.045,-.031,.012)
 for(let i=0;i<18;i++){
  let r=rand()*.013+.021
  ball(bit,mel,.042+rand()*.096,-.023+rand()*.029,.007+rand()*.035,r*1.24,r,r)
 }
 ball(bit,mel,.084,-.012,.039,.074,.031,.034)
 ball(bit,mel,.053,-.021,.018,.047,.032,.034)
 return {root,bit}
}
