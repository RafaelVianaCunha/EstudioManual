import {at} from './falas.js'
import {escolha,sinais} from './jardim.js'
import {corte} from './corte.js'
import {tratamento,veterinario,unidade,consulta} from './cuidados.js'
import {braco,lavar} from './pele.js'
import {colonia,junta,imunidade} from './risco.js'

// O quadro de capa precede as alternativas e preserva o gato inteiro.
export const capa=['GATO E ROSA','O QUE TÊM EM COMUM?',at[2]+1.042]
export const cortes=[
 [0,braco],
 [at[1]+1.983,colonia],
 [at[2]-.059,escolha],
 [at[7]-.059,corte],
 [at[8]-.059,sinais],
 [at[9]-.059,corte],
 [at[10]-.059,colonia],
 [at[11]-.059,braco],
 [at[25]-.059,corte],
 [at[26]-.059,junta],
 [at[28]-.059,imunidade],
 [at[29]-.059,braco],
 [at[30]-.059,tratamento],
 [at[31]-.059,veterinario],
 [at[33]-.059,braco],
 [at[34]-.059,lavar],
 [at[35]-.059,unidade],
 [at[36]-.059,braco],
 [at[37]-.059,consulta],
 [at[37]+.806,escolha],
 [at[38]-.059,consulta],
 [at[39]-1.003,braco]
]
