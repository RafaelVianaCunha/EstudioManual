import {T,V,PI,sin,cos,mat,group,ball,cyl,tube,rod,mesh,random,E,cl} from './kit.js'
const cera=mat(0xd49a57,.39,.08),sombra=mat(0x7e3a1f,.41),escuro=mat(0x48251d,.475),ponto=mat(0x221119,.215),ambar=mat(0xae5e2d,.41),claro=mat(0xf2c579,.33,.06),nervo=mat(0x67321e,.32)
function segmento(g,m,a,b,r1,r2){
 let p=cyl(g,m,r2,1,0,0,0,r1,12)
 rod(p,V(...a),V(...b));return p
}
export function bicho(g){
 const body=group(g),p=group(body),head=group(p,0,.819,.015),abd=group(p,0,.053,0),ants=[],legs=[]
 // Cabeça estreita ligada ao tórax por um curto colar. Placas laterais contornam o abdome comprimido.
 ball(p,cera,0,.374,0,.342,.382,.151)
 ball(p,ambar,0,.456,.059,.269,.176,.103)
 ball(p,sombra,0,.622,.026,.203,.076,.10)
 ball(head,cera,0,.018,.005,.238,.263,.14)
 ball(head,ambar,0,.205,.019,.157,.151,.097)
 ball(head,escuro,0,.336,.014,.099,.053,.043)
 ball(head,claro,0,.352,.023,.076,.036,.047)
 const larg=[.341,.411,.461,.464,.438,.382,.279,.149]
 for(let i=0;i<larg.length;i++){
  let a=larg[i],y=-.163*i-.071
  ball(abd,i%2?cera:claro,0,y,0,a,.155,a*.407)
  ball(abd,i<5?nervo:sombra,0,y,.332*a,a*(.409+.067*sin(i*3)),.125,.114*a)
  for(let j of [-1,1]){
   ball(abd,ambar,j*a*.85,y,.205*a,.134*a,.094,.057)
   ball(abd,escuro,j*a*.854,y+.018,.209*a+.056,.019,.026,.01)
   tube(abd,sombra,[[.076*a*j,y+.059,.463*a],[.489*a*j,y+.079,.358*a],[.852*a*j,y+.057,.255*a]],.009,9,6)
   tube(abd,claro,[[.116*a*j,y-.07,.451*a],[.529*a*j,y-.088,.34*a],[.772*a*j,y-.073,.273*a]],.008,9,6)
   for(let k=0;k<3;k++){
    const x=a*j*(.846+.048*k)
    segmento(abd,escuro,[x,y-.035*k,.085],[x+j*(.106-.018*k),y-.056-.059*k,.095],.008,.0004)
   }
  }
 }
 for(let side of [-1,1]){
  ball(head,ponto,.215*side,.05,.05,.049,.059,.046)
  ball(head,claro,.222*side,.072,.094,.009,.01,.007)
  tube(head,sombra,[[side*.03,.304,.079],[side*.11,.173,.107],[side*.15,.089,.109],[side*.111,-.085,.119],[side*.074,-.168,.102]],.012)
  for(let j=0;j<3;j++){
   let x=.046+j*.045
   segmento(head,nervo,[side*x,.219-j*.016,.101],[side*(x+.026),.328-.023*j,.117],.006,.0008)
   ball(p,ambar,.217*side,.537-.185*j,.045,.123,.112,.095)
   tube(p,sombra,[[.05*side,.583-.172*j,.137],[.157*side,.544-.172*j,.133],[.287*side,.539-.172*j,.118]],.012)
  }
  const a=group(head,.166*side,.109,.006);ants.push([a,side])
  for(let j=0;j<5;j++){
   let x=(.067*j+.036*sin(j*.88))*side,y=.078*j+.033*(1-cos(j*.736))
   let dx=(.067*(j+1)+.036*sin((j+1)*.88))*side,dy=.078*(j+1)+.033*(1-cos((j+1)*.736))
   segmento(a,j%2?ambar:cera,[x,y,0],[dx,dy,.008],.045-.005*j,.038-.0036*j)
   ball(a,sombra,dx,dy,.009,.034-.002*j,.025,.027)
  }
  for(let j=0;j<3;j++){
   const xa=.324+.064*j,ya=.361-.285*j,xb=.545+.048*j,yb=.289-.348*j
   const leg=group(p,.197*side,.51-.216*j,-.009)
   // A tíbia se volta para o fio, com as garras na extremidade.
   const A=[0,0,0],B=[xa*side,ya,.013],C=[xb*side,yb,-.057],D=[(xb-.148)*side,yb-.146,-.112]
   for(let [P,Q,r1,r2,m] of [[A,B,.081,.106,cera],[B,C,.087,.078,ambar],[C,D,.089,.062,cera]]){
    segmento(leg,m,P,Q,r1,r2);ball(leg,m,...Q,r2)
   }
   segmento(leg,claro,[A[0],A[1],A[2]+.059],[B[0],B[1],B[2]+.091],.013,.023)
   for(let n=0;n<3;n++)segmento(leg,nervo,[B[0]*.91,B[1],.077],[B[0]+(.066*n)*side,B[1]+.133,.05-.021*n],.008,.001)
   tube(leg,escuro,[D,[D[0]-.065*side,D[1]-.077,-.148],[D[0]-.141*side,D[1]-.083,-.179],[D[0]-.213*side,D[1]-.016,-.197],[D[0]-.21*side,D[1]+.047,-.211]],.027,14,7)
   tube(leg,sombra,[D,[D[0]-.073*side,D[1]+.065,-.146],[D[0]-.131*side,D[1]+.073,-.157]],.026,11,7)
   legs.push([leg,j,side])
  }
 }
 return{body,move(k,walk=1,fold=0){
  head.rotation.z=.057*sin(12.7*k)
  abd.rotation.z=.031*sin(k*10.7)*walk
  for(let [a,d] of ants)a.rotation.z=d*(.237*sin(9*k+d)-.08)
  for(let [l,j,d] of legs){
   const phase=11.7*k+j*PI+(d<0?PI:0)
   l.rotation.z=d*(.042*sin(3.2*k)+.19*walk*sin(phase))
   l.rotation.y=d*(.234+.081*walk*cos(phase)+1.12*fold)
   l.rotation.x=.039*cos(phase)
  }
 }}
}
