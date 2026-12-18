// Top-down furniture is anchored to the room perimeter, leaving the rug for the pieces.
const r = (x,y,w,h,fill,rad=1,extra='') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${fill}" ${extra}/>`;
const dot = (x,y,d,fill) => `<circle cx="${x}" cy="${y}" r="${d}" fill="${fill}"/>`;
const line = (d,stroke,w=1) => `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="none"/>`;
const at = (item,x,y,a=0,s=1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${item}</g>`;
const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const edge = '#483131';
const brass = '#efb755', pale = '#ffe4a0';
const outline = 'stroke="#47312a" stroke-width="1.5"';
const base = (w,h,c,rad=2) => r(0,0,w,h,c,rad,outline)+line(`M3 ${h-2}h${w-6}`,'#421e2260',2)+line(`M3 2h${w-6}`,'#fff5b459',1.8);
const wood = (w,h) => base(w,h,'#975938')+r(3,3,w-6,h-6,'#bc7850',1,'stroke="#56372b"');
const books = wood(67,19)+repeat(14,i=>r(5+i*4.15,5,3.8,8+i%4,['#723b39','#e1b152','#556557','#273448','#c2694a'][i%5],.4,'stroke="#372930" stroke-width=".6"')+line(`M${5+i*4.15} 7h3`,pale,.7));
const lamp = dot(0,1,13,'#36282c65')+dot(0,0,12,edge)+dot(0,0,10.6,brass)+
  repeat(10,i=>at(line('M0 0v10','#ffe9b7',1.6),0,0,i*36))+dot(0,0,5,'#ba6e35')+dot(0,0,4,pale)+dot(0,0,2,'#fffdeb');
const pot = dot(0,2,12,'#57332b')+dot(0,0,10,'#ca7044')+dot(0,0,7,'#483128')+
  repeat(8,i=>at(`<path d="M0 1Q-11 -8 0 -18Q10 -8 0 1" stroke="#1b4337" fill="${['#41755a','#628d4d','#90a955'][i%3]}"/>`+line('M0 1V-13','#b4c667'),0,0,i*48,.73+(i%3)*.14))+dot(0,0,3,'#c7c75b');
function couch(cloth,light,n=3) {
  const w=n*22+13;
  return base(w,32,cloth,6)+repeat(n,i=>r(6+22*i,9,22,22,cloth,4,outline)+line(`M${9+22*i} 27v-13h16`,light,1.5))+
   r(1,1,w-2,11,cloth,4,outline)+line(`M5 4h${w-10}`,light,2)+[0,w-8].map(x=>r(x,5,8,26,cloth,3,outline)+line(`M${x+2} 8v17`,light,2)).join('')+
   at(r(0,0,12,12,brass,2,outline)+line('M2 2l8 8m-8 0l8-8','#c5763d'),12,11,14);
}
const arm = couch('#9e4833','#df7854',1), sofa = couch('#2e6664','#5ba592');
const desk = wood(55,28)+at(r(0,0,15,19,'#ffecb9',0)+line('M2 5h11M2 8h7M2 11h10M2 14h6','#987d5f'),17,3,8)+
  at(r(0,0,11,16,'#385051',.7,outline)+line('M2 1v14',brass),35,8,-14)+dot(8,7,3,edge)+line('M8 7l5 8','#313938',2);
const stove = base(45,28,'#a8b7ae')+[9,24].map(x=>dot(x,9,6,edge)+dot(x,9,4,'#58635e')+dot(x,21,5,edge)+dot(x,21,3,'#696964')).join('')+
  r(34,3,8,21,'#eee8c2')+dot(38,7,2,'#ad4337')+dot(38,12,2,edge);
const sink = base(52,22,'#ac6541')+r(5,3,28,16,'#d7d4be',4,outline)+r(8,5,22,12,'#749598',4)+dot(19,5,3,edge)+line('M19 4v7','#faf5db',3)+
  repeat(5,i=>line(`M${36+i*3} 5v12`,pale));
const piano = '<path d="M0 0h62v31C62 46 37 37 30 55S0 70 0 56Z" fill="#222633" stroke="#392c26" stroke-width="2"/><path d="M4 23h54v8C48 37 31 32 23 52S4 64 4 54Z" fill="#313748" stroke="#69616a"/>'+
  r(3,3,56,15,'#fff6d8',1)+repeat(14,i=>line(`M${3+i*4} 3v15`,edge,.8)+(i%7===2||i%7===5?'':r(2+i*4,9,2.4,9,'#171c27',0)))+line('M3 21h56',brass);
const clock = wood(28,37)+dot(14,14,10,edge)+dot(14,14,8,pale)+line('M9 10l5 4v-6',edge,1.8)+dot(14,28,3,brass);
const dinner = wood(44,76)+r(15,4,14,68,'#b0392f')+repeat(3,i=>[9,35].map(x=>dot(x,13+i*24,7,edge)+dot(x,13+i*24,6,'#ffefcc')+dot(x,13+i*24,4,'#e0c599')).join(''));
const bed = wood(50,65)+r(5,4,40,58,'#fbedd1',4,outline)+r(9,7,32,14,'#e4d4b8',4,outline)+r(4,23,42,38,'#5d8195',3,outline)+r(3,21,44,10,'#9bbbc2',3,outline)+line('M9 35v21h32v-21','#8ea8aa',2);
const drinks = wood(22,70)+repeat(5,i=>dot(10,9+i*13,5,edge)+dot(10,9+i*13,4,i%2?'#33725b':'#9e4941')+dot(10,9+i*13,2,pale));
const layouts = {
 salon:[0,'#ba694e',[[sofa,32,5,90],[pot,-20,21],[lamp,23,-22],[arm,-42,-26,-55]]],
 music:[1,'#768b81',[[piano,5,67,-90],[pot,-21,20],[lamp,21,-20],[books,-5,-4,180]]],
 hall:[2,'#c77d45',[[clock,8,3],[pot,-21,-21],[pot,-21,22],[desk,5,-4,-90]]],
 kitchen:[3,'#719797',[[stove,3,48,-90],[sink,-3,-5,180],[pot,-20,21],[wood(26,41),3,-46]]],
 dining:[0,'#a74840',[[dinner,3,4],[drinks,-3,-4,180],[lamp,-21,21],[pot,20,-21]]],
 library:[1,'#5a8b78',[[books,3,70,-90],[books,-3,-70,90],[arm,39,-6,203],[lamp,-22,23]]],
 study:[1,'#8e624e',[[desk,5,64,-90],[books,-5,-3,180],[lamp,-19,20],[pot,20,-21]]],
 garden:[4,'#aca360',[[pot,21,19],[pot,-20,26],[pot,-28,-18],[pot,22,-24],[pot,-52,-12],[pot,39,9]]],
 bar:[0,'#954441',[[drinks,5,5],[drinks,-5,-5,180],[lamp,-20,19],[arm,4,-42,10]]],
 bedroom:[1,'#b37067',[[bed,2,3],[lamp,-21,-21],[pot,-20,21],[desk,3,-4,-90]]]
};
function floor(k){
  if(k===0 || k===1) return repeat(5,i=>repeat(3,j=>r(j*48-i%2*22,i*12,48,12,['#be8457','#ce9766','#bd8151','#dc9e62'][(i+j*3)%4],0,'stroke="#815238" stroke-width=".7"')+line(`M${j*48+3-i%2*22} ${i*12+3}h40`,'#e2af7480')));
  return repeat(4,i=>repeat(4,j=>r(i*15,j*15,15,15,[,,['#e3bc87','#bd8350'],['#edf0cd','#8db1ab'],['#97ad6e','#88a366']][k][(i+j)%2],0,'stroke="#654e3966" stroke-width=".7"')));
}
export function roomArt(key,small,box){
  const [k,cloth,items]=layouts[key];
  const w=box?box[3]*4:small?166:240, h=box?box[4]*4:172;
  const rw=box?Math.min(w-25,184):w*.69, rh=box?Math.min(h-22,140):108;
  const x=box?(w-rw)/2:w*.155, y=box?(h-rh)/2:36;
  // Only the bright, outlined exhibit may depict a clock or lamp in the new cases.
  const decor=box?items.filter(([art])=>art!==clock && art!==lamp):items;
  const scale=box?(box[4]>40 || box[3]>48?.83:.52):small?.7:.94;
  const pattern=`planks-${key}`;
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" class="roomArt">
  <defs><pattern id="${pattern}" width="${k<2?96:60}" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(${[0,90,45,0,0][k]})">${floor(k)}</pattern></defs>
  ${r(0,0,w,h,'url(#'+pattern+')',0)}
  ${r(0,0,w,h,'none',0,'stroke="#421c1844" stroke-width="13"')}
  ${r(x,y,rw,rh,cloth,3,'stroke="#443326af" stroke-width="2"')}
  ${r(x+4,y+4,rw-8,rh-8,'none',2,'stroke="#ffe3a2aa" stroke-width="2"')}
  ${r(x+8,y+8,rw-16,rh-16,'none',2,'stroke="#fbe8af85" stroke-dasharray="2 3" stroke-width="3"')}
  ${decor.map(([art,x,y,a])=>at(art,x<0?w+x:x,y<0?h+y:y,a,scale)).join('')}
  </svg>`;
}
