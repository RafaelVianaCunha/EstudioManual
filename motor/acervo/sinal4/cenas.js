import {at} from './falas.js'
import {consultorio,jantar} from './refeicao.js'
import {digestao,sinal,eixo} from './anatomia.js'
import {parede,duracao,receptores,peso} from './celular.js'
export const capa=['A CANETA','TIRA A FOME?',.93]
const mapa=[[0,consultorio],[1,digestao],[4,jantar],[5,parede],[6,sinal],[7,duracao],[10,consultorio],[11,receptores],[13,sinal],[14,jantar],[16,peso],[17,eixo],[18,digestao],[21,consultorio]]
export const cortes=mapa.map(([i,fn])=>[i?at[i]-.054:0,fn])
cortes.splice(1,0,[1.731,jantar])
