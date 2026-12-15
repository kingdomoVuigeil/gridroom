// Small original line drawings for the language cards.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const windows=(x,y,n,m,dx=14,dy=21)=>'<g fill="currentColor" stroke="none">'+repeat(m,j=>repeat(n,i=>
  '<rect x="'+(x+i*dx)+'" y="'+(y+j*dy)+'" width="6" height="11" rx="2"/>'))+'</g>';
const tower=(x,y,w=42)=>'<g transform="translate('+x+' '+y+')">'+
  '<rect width="'+w+'" height="160" fill="var(--stone)"/><path d="M-3 0H'+(w+3)+'L'+(w/2)+' -50Z" fill="var(--roof)"/>'+
  '<path d="M'+(w/2)+' -48v-10M-2 4h'+(w+4)+'M0 29h'+w+'"/>'+windows(9,11,2,4,w-24,28)+'</g>';
const houses=(x,y,n,w=42)=>repeat(n,i=>'<g transform="translate('+(x+i*w)+' '+(y+12*(i%3))+')">'+
 '<rect width="'+w+'" height="140" fill="'+(i%2?'var(--stone)':'var(--wash)')+'"/><path d="M0 0h'+w+'L'+(w/2)+' -24Z" fill="var(--roof)"/>'+windows(9,8,2,4,w-24,20)+'</g>');
const arches=(x,y,n,w,h)=>repeat(n,i=>'<path transform="translate('+(x+i*w)+' '+y+')" d="M0 '+h+'V9a9 9 0 0 1 18 0v'+(h-9)+'Z" fill="var(--roof)"/>');
const castle=(y)=>'<path fill="var(--stone)" d="M109 182V'+y+'h159v102Z"/>'+windows(130,y+12,9,3)+
  '<path fill="var(--roof)" d="M108 '+y+'l23-26h116l21 26Z"/>'+tower(91,y-7,37)+tower(246,y-7,37);

const art={
 fr:()=>houses(34,136,3,44)+houses(250,138,2)+
  '<path d="M190 13v13m-8 1h16v13h-16Z" fill="var(--roof)"/>'+
  '<path fill="var(--wash)" fill-rule="evenodd" d="M184 40h12c1 43 14 92 70 144h-33c-12-47-74-47-86 0h-33c56-52 69-101 70-144Zm6 40-17 49h34Z"/>'+
  '<path d="M178 78l18-14-12-13m18 27-21-14 14-13m-27 53 13-9-5-8m36 17-13-9 5-8m-50 37 19-9-12-8m65 17-19-9 12-8m-87 55 27-7-8-16m97 23-27-7 8-16"/>'+
  '<path d="M173 78h34v7h-34zm-12 27h58v7h-58zm-14 26h86v9h-86z" fill="var(--stone)"/>',
 it:()=>'<path d="M75 186V92l80-14 46-31 94 13v126Z" fill="var(--stone)"/>'+
  '<path d="M75 95c81 0 151-11 220-4M75 127q103-12 220 0M75 165q108-10 220 0M201 47v42" fill="none"/>'+
  windows(209,62,5,1,16)+arches(86,100,8,26,19)+arches(86,134,8,26,22)+arches(86,169,8,26,27),
 es:()=>'<path d="M70 185V142L188 81l120 66v37Z" fill="var(--stone)"/>'+
  repeat(4,i=>'<g transform="translate('+(100+i*47)+' '+(i===0||i===3?47:15)+')">'+
  '<path d="M0 170 6 46Q8 26 17 10q9 16 11 36l6 124" fill="var(--wash)"/>'+
  '<path d="M13 44 9 114m12-70 4 70M5 59h24M4 78h26M3 98h28"/>'+
  '<circle cx="17" cy="10" r="6" fill="var(--roof)"/></g>')+
  '<path d="M126 184l22-43 39-41 41 41 20 43Z" fill="var(--stone)"/>'+arches(153,154,3,25,32),
 pt:()=>'<path fill="var(--wash)" d="M68 184v-42h218v42Z"/><path d="M131 147V69h106v78Z" fill="var(--stone)"/>'+
  '<path d="M118 70V53h16v7h10v-7h14v7h12v-7h13v7h12v-7h13v7h12v-7h13v7h13V70Z" fill="var(--wash)"/>'+
  arches(140,80,4,23,26)+windows(146,118,5,1,18)+tower(88,124,39)+tower(241,124,39)+arches(145,154,3,31,34),
 nl:()=>houses(27,128,3)+houses(241,134,2)+
  '<path fill="var(--stone)" d="M123 183 148 80h64l25 103Z"/><path fill="var(--roof)" d="M136 81q43-68 88 0Z"/>'+
  '<path d="M130 136h101v10H130z" fill="var(--wash)"/>'+windows(158,99,3,2,19,55)+
  '<g transform="translate(181 87) rotate(34)">'+repeat(4,i=>'<path transform="rotate('+i*90+')" fill="var(--wash)" d="M0 0v-86h14v59H0m0-14h14M0-57h14M0-72h14"/>')+'</g><circle cx="181" cy="87" r="8" fill="var(--stone)"/>',
 pl:()=>houses(25,126,3)+houses(225,126,3)+
  '<rect x="122" y="107" width="117" height="80" fill="var(--stone)"/>'+windows(136,122,5,3,20)+tower(154,72,49)+
  '<circle cx="178" cy="99" r="15" fill="var(--stone)"/><path d="M177 88v11h8"/>',
 cs:()=>castle(130)+tower(150,75,36)+tower(194,75,36)+
  '<path d="M52 186v-25h265v25" fill="var(--wash)"/>'+arches(82,165,7,35,27),
 sk:()=>castle(100)+'<path fill="var(--wash)" d="M91 125h192v60H91z"/>'+windows(100,136,10,2,19)+tower(87,98,31)+tower(254,98,31),
 hr:()=>houses(81,100,5,43)+tower(155,74,45)+
  '<path fill="var(--stone)" d="M45 181v-42h223v42"/>'+windows(58,149,10,1,19)+
  '<path d="M218 188V109h-6V93h16v7h13v-7h14v7h13v-7h15v7h13v-7h14v16h-5v79" fill="var(--wash)"/>'+arches(230,126,3,23,26),
 ro:()=>'<path d="M37 183v-63h31V96h45V68h26V47h90v21h25v28h48v24h18v63Z" fill="var(--stone)"/>'+
  windows(148,52,5,1,16)+windows(121,76,9,1,15)+windows(81,103,14,1,15)+windows(52,134,17,2,15)+
  '<path d="M109 68h149M65 96h237M35 122h286M44 150h270M134 47h99"/>'+arches(140,125,4,24,58),
 sv:()=>'<path fill="var(--stone)" d="M48 185v-69h251v69Z"/><path d="M45 116l26-19h196l34 19Z" fill="var(--roof)"/>'+arches(61,131,8,27,51)+
  '<path fill="var(--wash)" d="M199 185V58h58v127"/><path d="M208 57V37q20-39 40 0v20M225 21V8m-13 7h30" fill="var(--roof)"/>'+
  arches(208,67,2,23,28)+windows(211,115,3,3,14),
 da:()=>houses(37,106,6,46)+'<path fill="var(--wash)" d="M35 162h287v25H35z"/>'+
  '<path d="M86 158l19 22h128l23-22ZM166 158V34L99 143h67m0-99 66 99h-66" fill="var(--stone)"/>'+
  '<path d="M166 35v-8l37 9-37 10Z" fill="var(--roof)"/>',
 no:()=>'<path d="M20 155 102 55l37 36 42-61 49 75 29-20 66 70Z" fill="var(--wash)" stroke="none"/>'+
  '<path d="M155 140V85h84v55Z" fill="var(--roof)"/>'+windows(165,94,5,2)+
  '<path d="M29 181 200 112l113 36v35Z" fill="var(--stone)"/>'+
  '<path d="M53 182l173-56 89-11v66H53Z" fill="var(--wash)"/>'+
  '<path d="M173 176l52-34 90-14v47Z" fill="var(--roof)"/>'+windows(231,148,5,1,16)
};
export function landmark(code) {
 return '<svg class="art drawing" viewBox="0 0 316 180" width="158" height="90" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+
   '<path stroke="none" fill="var(--stone)" d="M44 67q0-12 15-12 13-26 30-4 18-3 17 16Zm201-27q0-10 13-10 10-19 24-3 15-2 14 13Z"/>'+
   '<path d="M54 91h28m9 0h7m132-72q7-2 11 6 3-9 10-10M69 34q7-2 11 6 3-9 10-10" opacity=".6"/>'+
   art[code]()+'<path d="M6 185q0-19 18-19-3-19 19-16 9-21 26-6 15-3 17 16 21 3 21 25m159 0q1-17 18-19 0-23 23-17 10-19 25-2v38" fill="var(--roof)"/></svg>';
}
