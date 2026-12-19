import {at} from './falas.js'
import {alcance,voo} from './historia.js'
import {ajuda,socorro} from './pronto.js'
import * as viagem from './viagem.js'
export const capa=['UM GRÃO DE MILHO','COMO FOI PARAR AQUI?',at[15]-.76]
export const cortes=[
 [0,alcance],[1.43,voo],[at[1]-.05,alcance],
 [at[5]-.055,viagem.garganta],[at[11]-.055,viagem.bronquios],[at[15]-.055,viagem.raio],
 [at[20]-.055,viagem.camera],[at[22]-.055,viagem.monitor],[at[23]-.055,viagem.tunel],[at[24]-.055,viagem.pinca],
 [at[25]-.055,alcance],[at[28]-.055,ajuda],[at[30]-.06,socorro]]
