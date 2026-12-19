import {praia} from './praia.js'
import {creme} from './produtos.js'
import {contato,cabine} from './detalhes.js'
import {cobertura,helice} from './nucleo.js'
import {vaso,nervos} from './inflamacao.js'
import {camada,melanocito} from './tecido.js'
import {V,PI,cos,sin,abs,max,mix,E,random,mat,basic,group,ball} from './kit.js'
import {at} from './falas.js'
import {mao} from './mao.js'
import {mar,conchas} from './paisagem.js'
import {relogio} from './relogio.js'
export const capa=['QUAL BRAÇO','O SOL MACHUCOU?',.781]
const end=at.at(-1)
export const cortes=[
 [0,bracos],[at[6]+1.447,contato],[at[7]-.071,camada],[at[8]-.074,vaso],[at[9]-.059,nervos],[at[10]-.076,bracos],[at[12]-.068,melanocito],[at[14]-.056,cobertura],[at[16]-.065,helice],[at[18]-.07,bracos],[at[19]-.058,bracos],[at[20]-.055,cabine],[at[22]-.066,creme],[at[23]-.061,camada],[at[25]-.077,creme],[at[26]-.062,praia],[at[27]-.06,praia],[at[28]-.059,bracos]
]
function sinal(ctx,cam,x,alvo,i,a,r=1){
 const p=V(x,0,.718).applyMatrix4(alvo.matrixWorld).project(cam)
 if(abs(p.y)>.844||p.x<-.94)return
 ctx.save();ctx.translate((p.x+1)*540,(1-p.y)*960)
 const k=r*(.951+.12*a)
 ctx.scale(k,k)
 ctx.beginPath();ctx.arc(0,0,64,0,PI*2);ctx.fillStyle=i===2?'#76ffe8':a>.1?'#ffd251':'#fff7e6';ctx.fill()
 ctx.lineWidth=9;ctx.strokeStyle='#131428';ctx.stroke()
 ctx.fillStyle='#131428';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 80px "Avenir Next",sans-serif'
 ctx.fillText('ABC'[i],0,7);ctx.restore()
}
function bracos(s){
 const bg=mar(s),mariscos=conchas(s),maos=[0,1,2].map(i=>mao(s,i))
 const watch=relogio(maos[1].a)
 const gotas=group(maos[1].a),rnd=random(363)
 const drops=mat(0x87bac4,.082,.446,{transparent:true,opacity:.718,depthWrite:false})
 const glint=basic(0xe6ffff,{transparent:true,opacity:.873})
 const banda=[]
 for(let i=0;i<27;i++){
  let x=i%2?-.586+.638*rnd():-1.683-.784*rnd()
  let ang=(rnd()-.5)*2.64,r=.022+.036*rnd()
  let rad=x<-.94?.657:.626,alt=x<-.94?.489:.354
  let o=group(gotas,x,sin(ang)*rad,cos(ang)*alt)
  o.rotation.x=-ang
  ball(o,drops,0,0,0,r,r*(1+.59*rnd()),.667*r)
  ball(o,glint,-r*.25,r*.37,r*.59,r*.242,r*.176,r*.151)
  banda.push(o)
 }
 return (time,shot)=>{
  const fim=time>=at[28]-.08
  const t=fim?time-end:time
  const fecho=fim?1-E(time,at[28]+1.614,end-.33):0
  const avanca=fim?E(time,at[28]+.175,at[28]+1.222):0
  gotas.visible=fim&&time>at[28]+1.15&&time<end-.286
  if(gotas.visible)banda.forEach((q,i)=>q.scale.setScalar(max(.001,E(time,at[28]+1.181+(i%5)*.059,at[28]+1.721+(i%5)*.052)*(1-E(time,end-.75,end-.316)))))
  const encerra=t<at[10]-.1&&t>=at[6]-.059
  const B=t>=at[10]-.1&&t<at[19]-.058
  const C=t>=at[19]-.058
  const apaga=B&&t>=at[18]-.1
  const entrada=B&&!apaga?E(t,at[10]-.155,at[11]-.238):0
  const detalhe=B?(apaga?1:entrada):0
  const puxa=encerra?0:E(t,at[4]+.16,at[5]+.134)*(1-E(t,at[6]-.06,at[6]-.059))
  const trio=!B&&!C&&!encerra?(E(t,at[3]-.292,at[3]+.514)-E(t,at[6]-.06,at[6]-.059)):0
  let zoom=E(t,at[6]-.016,at[6]+1.608)*(1-E(t,at[10]-.28,at[10]-.138))
  for(let i=0;i<3;i++){
   const {a,anim,controls}=maos[i]
   const k=i===0?E(t,at[1]-.1,at[1]+.185)-E(t,at[1]+.44,at[1]+.711):i===1?E(t,at[1]+.46,at[1]+.774)-E(t,at[2]-.34,at[2]+.166):E(t,at[3]-.09,at[3]+.491)-E(t,at[4],at[4]+.41)
   a.visible=(encerra?i===0:B?i===1:C?i===2:i!==2||trio>.001)
   if(!a.visible)continue
   anim(t,k)
   const inc=i===2?6.96*(1-trio):(.148+.086*i)*(1-E(t,-.227,.614))
   const y=mix([1.256,-1.251,-2.44][i],[2.48,.018,-2.415][i],trio)
   const close=apaga?E(t,at[18]+.312,at[18]+1.63):0
   controls.apaga.value=i===1?.996*close:0
   const shift=(!B&&!C?inc:0)+(i<2?6.71*puxa+7.32*zoom*i:0)
   a.position.set(.071*sin(t*2.1+i)+.078*k-shift-(i===0?6.73*E(fecho,0,.452):0),.033*sin(2.41*t+2.11*i)+(B||C||encerra?0:mix(y,0,i===2?puxa:zoom)),.028*i+.265*k)
   a.rotation.set(.081+.122*sin(t*2.27+i*3),-.044+.078*sin(1.7*t+i),.047+.026*sin(t*1.41+i*4.81)+.157*(B||C||encerra?1:puxa+zoom))
   if(B)a.rotation.x=.111*sin(t*2)+.288*(1-entrada)*(apaga?0:1)
  }
  const mostra=B&&!apaga?1-E(t,at[11]-.234,at[11]+.343):0
  watch(t,fim?1-E(time,end-1.018,end-.498):mostra,avanca)
  bg.hora(t,zoom*.91)
  mariscos.position.y=-4.922-.328*trio
  let width=6.194+.075*cos(1.543*t)+1.412*trio-1.762*puxa-1.571*zoom
  let px=-.118-.13*trio,py=-.013-.119*trio
  const endMark=E(t,at[11]+.418,at[12]-.038)
  if(encerra){width=6.32-2.46*zoom;px=-.131-.659*zoom;py=-.15*zoom}
  if(B){
   width=apaga?2.481+1.684*E(t,at[18]+.533,at[19]):6.05-3.339*detalhe-.92*endMark
   px=mix(-.124,-1.128,detalhe)+.294*endMark*(apaga?0:1)
   py=-.226*detalhe
  }
  if(C){width=6.23-1.531*E(t,at[19]-.047,at[20]);px=-.22-.6*E(t,at[19],at[20]);py=-.084}
  width=mix(width,2.614-.462*avanca,fecho);px=mix(px,-1.127,fecho);py=mix(py,-1.339,fecho)
  shot(.024*cos(t*1.6)+.17*zoom,.032*sin(t*1.39),width,V(px,py,.157+.179*detalhe+.222*fecho))
  const q=B?(apaga?'DIAS DEPOIS':t<at[11]-.097?'SEM ARDER?':'A MARCA DO RELÓGIO'):C?'O TERCEIRO BRAÇO':encerra?'HORAS DEPOIS':t<at[2]-.069?'QUAL BRAÇO?':t<at[3]-.107?'OS DOIS':t<at[4]-.051?'E O TERCEIRO?':'SEM SOL?'
  const pergunta=t>-.361&&t<at[2]-.069
  const nada=fim&&avanca>.996
  const titulo=fim&&t<=-.361?(nada?'NADOU OU SUOU?':'REAPLIQUE'):pergunta?'DANO SOLAR':q
  const sub=fim&&t<=-.361?(nada?'REAPLIQUE':'A CADA 2 HORAS'):pergunta?'EM QUAL BRAÇO?':''
  return {titulo,sub,tituloY:fim&&t<-.361?317:348,legendaY:1445+51*trio,exposicao:.927-.204*zoom,desfoque:.89,pintar:(ctx,c)=>{
   if(fim&&t<-.378)return
   maos.forEach(({a},i)=>{
    if(!a.visible||i===2&&trio<.643&&!C||detalhe>.3||zoom>.321)return
    const k=i===2?1:i===1?E(t,at[1]+.46,at[1]+.72):E(t,at[1]-.12,at[1]+.152)
    sinal(ctx,c,(C?-2.167:-2.042-.361*trio+.291*puxa+.506*detalhe+.492*zoom),a,i,k)
   })
  }}
 }
}
bracos.sombras=true
