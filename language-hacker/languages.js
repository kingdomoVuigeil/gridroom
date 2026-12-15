import {languages} from './engine.js?v=3';

// The card label is the language of the word, not the language of its definition.
export function labelFor(primary,code) {
  try {
    return new Intl.DisplayNames([primary], {type:'language'}).of(code);
  } catch {
    return languages[code];
  }
}

export const question = {
  en:'What’s the word?',de:'Welches Wort?',hu:'Mi a szó?',fr:'Quel est le mot ?',
  es:'¿Qué palabra es?',it:'Qual è la parola?',pt:'Qual é a palavra?',nl:'Welk woord?',
  pl:'Jakie to słowo?',cs:'Jaké je to slovo?',sk:'Aké je to slovo?',hr:'Koja je riječ?',
  ro:'Ce cuvânt este?',sv:'Vilket ord?',da:'Hvilket ord?',no:'Hvilket ord?'
};
export const prompt = {
  en:'Find the spelling that fits both clues.',
  de:'Finde ein Wort, das zu beiden Hinweisen passt.',
  hu:'Melyik szó illik mindkét meghatározásra?',
  fr:'Trouve le mot qui correspond aux deux indices.',
  es:'Busca la palabra que encaja con ambas pistas.',
  it:'Trova la parola che corrisponde a entrambi gli indizi.',
  pt:'Encontra a palavra que corresponde às duas pistas.',
  nl:'Zoek het woord dat bij beide hints past.',
  pl:'Znajdź słowo pasujące do obu wskazówek.',
  cs:'Najdi slovo, které odpovídá oběma nápovědám.',
  sk:'Nájdi slovo, ktoré zodpovedá obom nápovedám.',
  hr:'Pronađi riječ koja odgovara objema natuknicama.',
  ro:'Găsește cuvântul care se potrivește ambelor indicii.',
  sv:'Hitta ordet som passar båda ledtrådarna.',
  da:'Find det ord, der passer til begge ledetråde.',
  no:'Finn ordet som passer til begge ledetrådene.'
};
export const triplePrompt={
  en:'Find the spelling that fits all three clues.',
  de:'Finde ein Wort, das zu allen drei Hinweisen passt.',
  hu:'Melyik szó illik mindhárom meghatározásra?'
};

const red='#d5213b',blue='#164896',white='#fff',gold='#ffd046',green='#138457';
const rect=(color,x=0,y=0,w=30,h=20)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'"/>';
const vertical=(a,b,c)=>rect(a)+rect(b,10,0,10)+rect(c,20,0,10);
const horizontal=(a,b,c)=>rect(b)+rect(a,0,0,30,6.67)+rect(c,0,13.33,30,6.67);
const cross=(a,b)=>rect(a)+rect(b,9,0,4)+rect(b,0,8,30,4);
const flags = {
 en:rect('#243f8d')+'<path d="M0 0 30 20M0 20 30 0" stroke="#fff" stroke-width="5"/><path d="M0 0 30 20M0 20 30 0" stroke="#d42840" stroke-width="2"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="8"/><path d="M15 0V20M0 10H30" stroke="#d42840" stroke-width="4"/>',
 de:horizontal('#171722',red,gold),hu:horizontal(red,white,green),
 fr:vertical('#17377b',white,red),it:vertical(green,white,red),ro:vertical('#123993',gold,red),
 nl:horizontal('#b42736',white,'#22468b'),pl:rect(white)+rect(red,0,10,30,10),
 cs:rect(white)+rect(red,0,10,30,10)+'<path d="M0 0 15 10 0 20Z" fill="#184683"/>',
 da:cross(red,white),sv:cross('#006aa7',gold),
 no:cross(red,white)+rect('#102854',10,0,2)+rect('#102854',0,9,30,2),
 es:rect('#c61030')+rect(gold,0,5,30,10)+'<path d="M7 8h5v3q-2.5 4-5 0z" fill="#dc3841" stroke="#976c13" stroke-width=".6"/>'+rect(white,9,8,1,4)+rect('#926025',7,6,5,1),
 pt:rect('#e32237')+rect('#087547',0,0,12)+'<circle cx="12" cy="10" r="4.7" fill="#ffd342"/><path d="M9 7h6v4q-3 5-6 0z" fill="#fff" stroke="#ba172c" stroke-width="1.2"/>'+rect(blue,11,8,2,3),
 sk:horizontal(white,blue,red)+'<path d="M5 5h9v5q0 4-4.5 6Q5 14 5 10z" fill="#d32240" stroke="white" stroke-width=".7"/><path d="M9.5 6v7M7.5 8h4m-5 2h6" stroke="white" stroke-width="1.25"/><path d="M6 13Q9.5 10 13 13L9.5 15.5Z" fill="#164896"/>',
 hr:horizontal(red,white,blue)+'<path d="M10 6h10v5q-5 8-10 0z" fill="#fff" stroke="#ca273d" stroke-width=".7"/>'+Array.from({length:20},(_,i)=>
   (i%2 || (i===16||i===18))?'':rect(red,10+i%5*2,6+Math.floor(i/5)*2,2,2)).join('')+'<path d="M10 6 9 3 12 4 13 2 15 3 17 2 18 4 21 3 20 6Z" fill="#3576b4"/>'
};
export function flag(code) {
  return '<svg class="flag" aria-hidden="true" viewBox="0 0 30 20" preserveAspectRatio="none">'+flags[code]+'</svg>';
}
