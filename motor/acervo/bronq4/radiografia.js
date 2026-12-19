import {at} from './falas.js'
import {T,V,PI,exp,sin,cos,mix,E,cl,random,mesh,basic,mat,rb,group,ball,cyl} from './kit.js'
import {ambiente,seta} from './tecidos.js'

// Duas projeções didáticas sintéticas. A direita anatômica fica à esquerda na película.
// Cada estrutura contribui para a densidade em vários planos com diferentes desfoques.
function pelicula(preso){
 const N=1024,can=document.createElement('canvas'),out=document.createElement('canvas')
 can.width=out.width=can.height=out.height=N
 const c=can.getContext('2d',{willReadFrequently:true}),final=out.getContext('2d',{willReadFrequently:true})
 const r=random(84906)
 c.lineJoin='round';c.lineCap='round'
 c.fillStyle='#161616';c.fillRect(0,0,N,N)
 function forma(p,col,blur=0,w=0){
   if(typeof p==='string')p=new Path2D(p)
   c.filter=blur?'blur('+blur+'px)':'none'
   if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
   else{c.fillStyle=col;c.fill(p)}
 }
 const luz=(p,alpha,blur=0,w=0)=>forma(p,'rgba(255,255,255,'+alpha+')',blur,w)
 const sombra=(p,alpha,blur=0,w=0)=>forma(p,'rgba(0,0,0,'+alpha+')',blur,w)
 function mancha(x,y,rx,ry,cor){
   c.save();c.translate(x,y);c.scale(rx,ry)
   const a=c.createRadialGradient(0,0,.01,0,0,1)
   a.addColorStop(0,cor);a.addColorStop(.725,cor.slice(0,-2)+'35');a.addColorStop(1,cor.slice(0,-2)+'00')
   c.filter='none';c.fillStyle=a;c.fillRect(-1,-1,2,2);c.restore()
 }
 const sil='M367 -50 C374 80 302 63 231 71 C141 88 94 32 -45 65 L-15 391 Q43 362 64 425 Q68 756 -30 1030 L1043 1034 Q964 642 969 413 Q1001 371 1040 389 L1060 56 C919 36 872 99 763 71 Q643 59 642 -50 Z'
 forma(sil,'#8e8e8e',16);luz(sil,.198,3)
 mancha(504,445,587,813,'#f8f8f889')
 for(const k of [-1,1]){
   c.save();c.translate(512,0);c.scale(k,1)
   mancha(473,477,109,498,'#272727a1')
   mancha(192,148,218,104,'#59595962')
   c.restore()
 }
 const shift=preso?24:0
 const contornos=[]
 for(const k of [-1,1]){
   const hiper=preso&&k<0
   const h=hiper?860:(k<0?755:786)
   c.save();c.translate(512+shift,0);c.scale(k*(hiper?1.075:preso?.967:1),1)
   const lung=new Path2D('M66 162 C100 78 203 107 275 181 C357 260 410 413 424 607 Q429 '+(h-46)+' 419 '+(h+35)+' C336 '+(h-64)+' 177 '+(h-109)+' 79 '+(h-38)+' Q24 460 66 162Z')
   sombra(lung,.347,26);sombra(lung,hiper?.535:.349,7)
   c.save();c.clip(lung)
   mancha(265,445,245,482,hiper?'#030303ab':'#08080876')
   mancha(157,467,145,276,'#d8d8d847')
   mancha(314,226,112,149,'#e1e1e12a')
   // Ramificação vascular radial a partir de cada hilo.
   function ramo(x,y,ang,len,w,n){
     const x1=x+len*cos(ang),y1=y+len*sin(ang)
     const a=ang+(r()-.5)*.59
     const p=new Path2D()
     p.moveTo(x,y);p.quadraticCurveTo(x+.534*len*cos(a),y+.534*len*sin(a),x1,y1)
     luz(p,(hiper?.029:.046)+.011*n,0,w*(hiper?.795:1))
     if(n===0)return
     ramo(x1,y1,ang+(r()-.5)*.89,len*(.75+.17*r()),w*.669,n-1)
     ramo(x1,y1,ang+(r()<.5?1:-1)*(.354+.811*r()),len*(.531+.31*r()),w*.546,n-1)
   }
   for(let i=0;i<21;i++)ramo(72+62*r(),429+107*r(),-1.876+3.656*i/20,.83*(61+54*r()),5.6+6*r(),4)
   c.restore()
   contornos.push(lung);c.restore()
 }
 const mediastino='M422 205 C410 309 411 398 386 461 C348 523 374 652 412 717 C457 750 719 780 798 706 Q836 653 765 574 Q684 493 651 416 C625 384 665 321 597 278 Q576 224 599 165 Z'
 c.save();c.translate(shift,0)
 luz(mediastino,.298,12);luz(mediastino,.184,4)
 mancha(568,571,211,184,'#c2c2c291')
 mancha(527,319,116,356,'#adadad6e')
 const ar='M503 17 Q512 202 507 307 Q503 360 438 425 M507 318 Q527 360 637 411'
 sombra(ar,.174,9,43);sombra(ar,.185,3,27)
 luz('M484 63 Q486 181 483 312 M529 58 Q525 178 529 311',.096,2,5)
 c.restore()
 for(let i=0;i<16;i++){
   const y=20+i*63,x=511+5*cos(i*.333)
   c.save();c.translate(x,y)
   const p=new Path2D('M-35 -21 Q-44 -13 -39 21 Q-8 26 39 21 Q41 3 35 -21 Z')
   luz(p,.097,4);luz(p,.099,2,5)
   for(const k of [-1,1]){
     c.save();c.scale(k,1)
     luz('M22 4 Q47 -12 72 6',.106,4,14)
     sombra('M12 13 Q23 2 28 15',.072,2,7);c.restore()
   }
   luz('M-5 -12 L-2 18',.086,4,12)
   c.restore()
 }
 for(const k of [-1,1]){
   c.save();c.translate(512,0);c.scale(k,1)
   const hiper=preso&&k<0
   for(let j=0;j<11;j++){
     const y=124+j*(hiper?65.6:61.2),w=(258+185*(1-exp(-.753*(j+.22)))-2.08*(j-5)**2)*(hiper?1.044:1)
     const h=1.63*j+16
     const p=new Path2D()
     p.moveTo(27,y+5)
     p.bezierCurveTo(w*.303,y-11,w*.642,y-32+h,w*.843,y+17)
     p.quadraticCurveTo(w*1.011,y+54,w*.969,y+115)
     p.bezierCurveTo(w*.949,y+164,w*.673,y+225,w*(.771-.048*j),y+246)
     const gradient=c.createLinearGradient(0,y-15,0,y+251)
     gradient.addColorStop(0,'#ffffff32');gradient.addColorStop(.462,'#ffffff29');gradient.addColorStop(.902,'#ffffff14');gradient.addColorStop(1,'#ffffff00')
     forma(p,gradient,2.5,21+1.3*sin(j));sombra(p,.048,1.75,14)
     const edge=new Path2D()
     edge.moveTo(38,y-3);edge.bezierCurveTo(w*.303,y-20,w*.642,y-43+h,w*.843,y+6)
     luz(edge,.113,1.57,3.2)
   }
   const clav='M57 213 Q53 232 104 218 C191 198 236 128 365 150'
   luz(clav,.285,4,31);sombra(clav,.086,2,18)
   luz('M58 223 C134 238 241 134 360 158',.133,1.4,6)
   const blade='M389 182 Q447 126 471 158 Q468 384 415 527 Q353 405 320 249 Z'
   luz(blade,.057,8);luz(blade,.119,3.24,9)
   luz('M498 228 Q458 92 415 169 Q423 219 495 213 L530 70',.217,7,21)
   c.restore()
 }
 mancha(701,852,134,63,'#171717b8')
 mancha(714,881,149,48,'#4343436f')
 mancha(247,969,104,84,'#88888879')
 // Rendimento da película, tecido trabecular fino e grão fotográfico.
 final.filter='blur(1.6px)';final.drawImage(can,0,0);final.filter='none'
 const im=final.getImageData(0,0,N,N),a=im.data
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const i=(y*N+x)*4,vign=1-.173*((x-512)**2+(y-484)**2)/512**2
   const f=cl((a[i]+(r()-.5)*18+3*sin(x*.073+cos(.084*y))*sin(y*.081)+1.97*cos(x*.14-y*.214)-9)/234)*vign
   a[i]=9+230*f;a[i+1]=19+232*f;a[i+2]=31+219*f
 }
 final.putImageData(im,0,0)
 final.fillStyle='#e8faff';final.font='bold 65px Helvetica';final.fillText('D',32,91)
 const tex=new T.CanvasTexture(out);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=5
 return tex
}

export function raio(s){
 const b=ambiente(s),a=group(s),edge=mat(0x162c40,.343,.47),bezel=mat(0x7792a2,.264,.56),plate=mat(0xe0eff0,.398,.04)
 rb(a,edge,5.64,5.984,.206,.098,0,0,-.19)
 rb(a,bezel,5.567,5.878,.157,.073,0,0,-.098)
 rb(a,basic(0x0b1d2b),5.494,5.776,.128,.063,0,0,-.039)
 const box=mesh(a,new T.PlaneGeometry(5.293,5.36),basic(0xffffff,{map:pelicula(true)}),0,0,.039)
 const next=mesh(a,box.geometry,basic(0xffffff,{transparent:true,map:pelicula(false),depthWrite:false}),0,0,.042)
 for(let k of [-1,1]){
   rb(a,plate,.529,.156,.125,.042,k*1.951,2.853,.044)
   rb(a,edge,.316,.049,.048,.024,k*1.951,2.865,.103)
   for(let i=0;i<4;i++)rb(a,bezel,.017,.047,.017,.005,k*(2.42+i*.056),-2.774,.033)
 }
 ball(a,basic(0x51eece),-2.455,-2.749,.052,.035)
 for(let j=0;j<4;j++){
   rb(s,mat(0x1f5064,.51),.125,15,.29,.061,-6+4*j,.682,-3.111)
   rb(s,basic(0x438698),11,.043,.05,.017,0,5.125-j*3.017,-2.91)
 }
 return(t,shot)=>{
   const intro=E(t,at[15]-.163,at[15]+1.027),pergunta=E(t,at[15]+1.329,at[17]+.776)
   const detalhe=E(t,at[18]-.321,at[18]+1.205)*(1-E(t,at[19]-.415,at[19]+.241))
   const normal=E(t,at[19]-.039,at[19]+.186)
   next.material.opacity=normal;next.visible=normal>.001
   a.rotation.y=-.391+.425*intro+.066*cos((t-at[15])*.815)-.128*normal
   a.rotation.x=.043*cos(.74*t)
   b.uniforms.t.value=t
   shot(.038*cos(.852*t),.058-.082*pergunta,7.276-1.171*intro-.598*pergunta-.585*detalhe+.646*normal,V(-.394*detalhe,-.134+.149*pergunta-.082*normal,.016),-.049*(1-intro)+.013*sin(1.083*t))
   return {titulo:t<at[16]-.061?'CADÊ O MILHO?':t<at[18]-.054?null:t<at[19]-.065?'AR PRESO':null,oclusao:.892,desfoque:1.013,
     pintar(ctx,cam){
       const mostra=E(t,at[18]+.723,at[18]+1.141)-E(t,at[19]-.527,at[19]-.092)
       if(mostra>0){
         const p=a.localToWorld(V(-1.145,-.671,.076)).project(cam)
         seta(ctx,(1+p.x)*540,(1-p.y)*960,2.355,mostra*(1.02+.068*sin(7*t)))
       }
     }}
 }
}
