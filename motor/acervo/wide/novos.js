import {protect} from './protecao.js'
import {thermal} from './termica.js'
import {night} from './noite.js'
export function extras(o){
 const a=night(o),b=thermal(o),c=protect(o)
 return (t,k)=>{if(k=='escuro'||k=='dupla')a(t);else if(k==='calor')b(t);else c(t)}
}
