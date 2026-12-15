export const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const names={
 animal:'Animal',colour:'Colour',fruit:'Fruit',body:'Body part',food:'Food',drink:'Drink',
 vegetable:'Vegetable',spice:'Herb or spice',dessert:'Dessert',tree:'Tree',flower:'Flower',
 bird:'Bird',fish:'Fish',bug:'Bug',clothing:'Clothing',job:'Job',instrument:'Instrument',
 sport:'Sport',tool:'Tool',kitchen:'Kitchen item',vehicle:'Vehicle',furniture:'Furniture',
 shape:'Shape',weather:'Weather',city:'City',country:'Country',capital:'Capital city',river:'River'
};
export const bit=c=>1<<(c.charCodeAt(0)-65);
export function mask(word){
 let used=0;
 for(const c of word){
  const b=bit(c);
  if(c<'A'||c>'Z'||(used&b))return -1;
  used|=b;
 }
 return used;
}
export function normalize(text){
 return String(text).toUpperCase().normalize('NFD').replace(/[^A-Z]/g,'');
}
export function dictionary(raw){
 const map={};
 for(const [id,list] of Object.entries(raw)){
  const valid=new Set(list.map(normalize).filter(w=>w.length>=2&&mask(w)>0));
  const options=[];
  const shapes=new Set();
  for(const word of valid){
   const bits=mask(word);
   if(shapes.has(bits))continue;
   shapes.add(bits);options.push({word,bits});
  }
  options.sort((a,b)=>a.word.length-b.word.length);
  map[id]={valid,options};
 }
 return map;
}
export function remaining(words){return 26-words.join('').length}
export function evaluate(dict,ids,words){
 const owners=new Map(),valid=[];
 words.forEach((word,index)=>{
  valid[index]=dict[ids[index]].valid.has(word);
  for(const c of word){
   if(owners.has(c)){valid[index]=false;valid[owners.get(c)]=false}
   else owners.set(c,index);
  }
 });
 // Each accepted category earns one point. The balance only tracks available keys.
 const count=valid.filter(Boolean).length;
 return {owners,valid,count,points:count,left:alphabet.length-owners.size};
}
// Find the cheapest disjoint set. A row with few compatible options branches first.
// A lower bound on the cost of the other rows cuts off non-improving branches.
export function solve(dict,ids,fixed=[]){
 const result=ids.map((_,i)=>fixed[i]||'');
 let bits=0,unfilled=[],best=null,cost=27;
 for(let i=0;i<ids.length;i++){
  const group=dict[ids[i]],w=result[i];
  if(!w){unfilled.push({index:i,options:group.options});continue}
  const b=mask(w);
  if(!group.valid.has(w)||(b&bits))return null;
  bits|=b;
 }
 function search(rows,spent,size){
  if(size>=cost)return;
  if(!rows.length){cost=size;best=result.slice();return}
  let choice,low=size;
  for(const row of rows){
   let count=0,min=0;
   for(const option of row.options){
    if(spent&option.bits)continue;
    if(!min)min=option.word.length;
    count++;
    if(choice&&count>=choice.count)break;
   }
   if(!count)return;
   low+=min;
   if(low>=cost)return;
   if(!choice||count<choice.count)choice={...row,count,min};
  }
  const next=rows.filter(r=>r.index!==choice.index);
  for(const option of choice.options){
   if(low-choice.min+option.word.length>=cost)break;
   if(spent&option.bits)continue;
   result[choice.index]=option.word;
   search(next,spent|option.bits,size+option.word.length);
  }
  result[choice.index]='';
 }
 search(unfilled,bits,result.join('').length);return best;
}
// Keep as many accepted entries as possible when the player has painted themselves into a corner.
export function suggest(dict,ids,words,active){
 const {valid}=evaluate(dict,ids,words);
 if(valid.every(Boolean))return words.slice();
 const keep=valid.map((ok,i)=>ok?words[i]:'');
 const populated=keep.map((x,i)=>x?i:-1).filter(i=>i>=0);
 const choices=[];
 for(let n=0;n<1<<populated.length;n++){
  const pinned=keep.slice();let removed=0;
  populated.forEach((i,j)=>{if(n&(1<<j)){pinned[i]='';removed++}});
  choices.push({pinned,removed});
 }
 choices.sort((a,b)=>a.removed-b.removed || Number(!!a.pinned[active])-Number(!!b.pinned[active]));
 for(const {pinned} of choices){
  const answer=solve(dict,ids,pinned);
  if(answer)return answer;
 }
 return null;
}

// A completed board always earns at least one star. Points are scored separately.
export function starsFor({hints=0,lists=0,legacyHelp=false}) {
 return Math.max(1,3-hints-lists-Number(legacyHelp));
}
