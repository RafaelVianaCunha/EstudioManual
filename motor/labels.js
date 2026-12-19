export function labels(g,c){
 const empty=()=>{}
 return {point:v=>{const p=v.clone().project(c);return [(p.x+1)*960,(1-p.y)*540]},draw:empty,tag:empty,text:empty,ring:empty,mark:empty,arrow:empty,g,navy:'#172436',cream:'#fff9e4',gold:'#ffbe13',teal:'#61efdf'}
}
