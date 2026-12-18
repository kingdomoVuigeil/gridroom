// Suspect tokens. Keep the same palette for the board, the roster and the replay.
export const colors = ['#F5BB51','#78BEDD','#F28370','#72C6A9','#BEA5DF','#C6CF68'];

const ink = '#22212C', dark = '#424253', cream = '#FFF1CE', gold = '#FFCE57';
const red = '#B84234', rust = '#A63E2D', copper = '#EA7543', silver = '#B9C1C3';
const skin = [
  ['#FFCA90', '#DC8258', '#BB493B'], ['#B96343', '#783A33', '#812333'],
  ['#F9B47C', '#C46542', '#AB3432'], ['#ED9761', '#AF4A36', '#912432']
];
const path = (d, fill=ink) => '<path fill="'+fill+'" d="'+d+'"/>';
const dot = (cx,cy,r,fill=ink) => '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'"/>';
const line = (d, width, color=ink) => '<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" stroke-linecap="round"/>';
const group = (transform, art) => '<g transform="'+transform+'">'+art+'</g>';

function glasses(style) {
  if (style === 'round') return dot(45,49,12)+dot(73,48,10)+
    dot(45,49,9,cream)+dot(73,48,7.3,cream)+
    dot(48,49,3)+dot(75,48,2.4)+line('M55 47Q60 43 65 47M33 47 24 48',3);
  if (style === 'cat') return path('M24 44Q41 44 59 47Q63 45 67 45L85 41Q82 57 71 57Q64 57 63 50L60 50Q58 60 45 59Q36 58 33 49L24 47Z')+
    path('M37 48L42 48 39 52ZM43 53L46 48 49 48 45 55ZM72 47L76 46 73 52 69 53Z',silver);
  if (style === 'square') return path('M24 45L34 44 57 44 59 46 64 46 66 44 83 43Q84 58 74 59Q65 59 63 50H60Q57 61 46 61Q35 61 34 49L24 48Z')+
    path('M38 48L55 48Q55 57 46 57Q39 57 38 48M67 48L79 47Q79 55 73 55Q68 55 67 48',cream)+dot(48,50,3)+dot(75,49,2.6);
  if (style === 'shades') return path('M33 44L57 43 61 46 63 46 66 43 82 43Q83 58 74 59Q67 59 63 49H60Q56 60 45 60Q36 60 33 44')+
    line('M24 48L34 46M34 44L56 44M66 44L81 44M57 46L65 46',2.4,gold)+path('M40 47H46L42 54ZM49 47H53L46 55ZM73 47H78L72 53Z',dark);
  return '';
}

function face(index, female, tone, style) {
  const [light,shadow,lips] = tone;
  const outline = female ?
    'M24 41C25 12 70 8 77 30Q81 42 79 53Q77 68 60 78Q54 81 47 76L30 61C19 62 16 44 25 48Z' :
    'M24 41C25 12 72 8 78 30L79 55 74 72Q71 78 62 79L48 79Q41 79 37 74L28 62C17 63 15 44 24 48Z';
  const shadowEdge = female ?
    'M49 22C28 42 33 59 46 66L41 66Q44 73 55 77L48 76 30 60C21 62 19 46 26 49L25 37Z' :
    'M47 22C34 33 31 52 40 56L47 58 38 62 42 72 52 78 41 76 29 60C19 61 19 46 26 49L26 32Z';
  const eyebrows = female ? [
    'M35 42Q42 33 55 41L54 43Q44 39 35 42M65 41Q75 34 80 38L80 40Q73 39 66 43Z',
    'M35 39Q47 37 55 42L54 44 42 41ZM65 41Q74 35 80 36L79 39 66 44Z'
  ] : [
    'M35 41Q40 35 45 37L56 41 55 45 42 41ZM65 41L77 36 80 40 66 45Z',
    'M34 41Q45 33 56 39L55 43Q45 39 34 41M64 39Q76 34 80 39L80 41Q73 39 65 43Z'
  ];
  let art = path(outline,light)+path(shadowEdge,shadow)+
    path('M23 52Q28 49 29 57Q26 53 24 56Z',ink)+
    path('M57 44L55 57 51 59 61 62 68 59 63 57 62 45Z',shadow)+
    path('M62 46L69 59 61 62 60 60 66 58Z')+
    path('M58 62L55 60 58 60ZM54 71L64 71 60 74Z',shadow)+path(eyebrows[index%2]);
  if (style) art += glasses(style);
  else art += path('M38 49Q45 42 54 49Q47 55 38 49M66 48Q72 42 78 48Q72 54 66 48',cream)+
    dot(48,48.5,3.3)+dot(73.5,48,3)+
    path(female?'M34 44L40 46Q48 42 55 49Q48 46 41 49ZM65 49Q69 43 76 45L80 43 77 48Q73 46 65 49':'M37 49Q44 42 55 49L46 47ZM65 48Q73 42 79 48L73 46Z')+
    path('M38 52L46 54 41 55ZM70 53L77 51 74 54Z',shadow);
  if (female) art += path('M49 66L56 64 59 65 62 64 68 66Q59 76 49 66',lips)+path('M49 66L68 66 59 68Z');
  else art += path(index%2 ? 'M48 66Q58 69 68 65Q62 71 48 66' : 'M49 67L62 65 68 67 60 68Z');
  return art;
}

function jacket(index, female, tone) {
  const [light,shadow] = tone;
  const coat = [ink,'#314F57',ink,ink,'#6B3436',ink][index];
  let art = path('M8 104Q11 86 31 82L58 76Q84 80 92 103Z',coat)+
    path('M34 59L59 71 62 86 50 103 26 86 33 82Z',light)+
    path('M34 57L59 72 61 85 34 74Z',shadow);
  if (female && index === 3 || !female && index === 2)
    return art+path('M31 73Q47 82 63 79L64 87 76 102 27 103 19 86Z')+
      path('M32 79L53 86 29 84 39 91 23 85Z',dark);
  if (female && (index === 0 || index === 2))
    return art+path('M11 96L19 67 32 71 50 103 9 104ZM80 97L70 70 61 77 55 103Z')+
      path('M16 71L32 80 44 99 24 89 29 83ZM69 76L61 84 59 97 73 87 67 86Z',dark);
  if (female)
    return art + path('M16 96L28 78 51 99 63 81 75 94 76 104H15Z',coat)+
      [0,1,2,3,4,5,6].map(i=>dot(31+i*5,82+Math.sin(i*Math.PI/6)*7,2.3,index===1?gold:cream)).join('');
  return art+
    path('M29 79L53 89 61 81 71 86 58 103 40 102Z',cream)+
    path('M45 87L53 89 60 85 56 94 60 103H48L51 94Z',index===1?gold:red)+
    path('M12 101L28 75 47 103ZM61 77L87 98 62 104Z',coat)+
    path('M29 78L23 87 29 87 24 92 43 102ZM64 82L74 88 69 89 73 94 63 101Z',dark);
}

const women = [
  // Copper waves, earring and turned-up collar
  [0, '', path('M33 78Q4 86 11 54Q17 40 15 31Q19 11 41 10Q63 0 78 24L76 63 65 70 58 55Z',rust),
    path('M65 24C59 42 31 27 33 54Q26 43 22 51Q18 57 28 62Q27 75 14 67Q20 65 15 53Q10 35 23 26C32 5 69 2 73 18Q87 24 79 44Q76 30 65 24',rust)+
    path('M20 38C26 13 54 6 65 16Q40 13 32 32Q44 20 57 21Q34 25 20 38M73 22Q82 25 80 34Z',copper)+
    dot(28,60,3,gold)+line('M28 61Q17 73 27 74Q37 74 28 61',3,gold)],
  // High puff, gold band
  [1, '', dot(32,23,20)+dot(53,18,16)+dot(21,42,12)+dot(22,27,13)+dot(64,24,12),
    path('M32 51Q26 43 19 49Q14 22 45 13Q75 5 81 39L70 27Q52 39 36 34Z')+
    path('M18 45Q14 4 64 13C38 11 24 30 18 45',gold)+
    path('M16 27Q10 18 27 12L22 18Q35 6 43 8Q27 13 16 27M35 30Q48 21 65 23L53 26Z',dark)+
    dot(27,59,3,gold)+path('M27 61L32 70 26 78 21 70Z',gold)],
  // Blond hair, broad tilted hat
  [2, '', path('M35 76Q2 79 16 53L24 22Q75 3 82 55Q88 71 65 74Z',gold),
    path('M31 58Q27 43 22 53L17 69 18 28 58 27Q57 37 40 41Q35 55 31 58',gold)+
    path('M23 40L28 9 61 1 77 24Z')+path('M23 27L72 13 76 23 23 35Z',red)+
    path('M1 47Q8 31 69 21Q88 17 95 21Q88 33 9 47Z')+
    path('M26 16L29 10 54 5 35 11ZM10 41L48 28 28 37Z',dark)+dot(27,60,4,cream)],
  // Cropped bob, angular shades
  [0, 'cat', path('M14 69L18 29Q30 5 62 11Q87 18 82 41L87 67 67 71 54 56 36 79Z'),
    path('M35 30L31 50Q24 45 23 52Q23 58 31 61L35 78 12 69 19 30Q26 7 53 10Q81 11 81 36L54 36 51 28 49 37 35 37Z')+
    path('M21 44Q18 22 39 17Q30 22 27 43ZM36 28Q45 16 63 20L47 24 39 31Z',dark)+dot(28,60,3.8,red)],
  // Silver bun and round spectacles
  [2, 'round', dot(22,27,15,silver)+path('M26 63Q0 41 36 13Q67 0 79 36L34 42Z',silver),
    path('M65 23Q63 34 32 43L30 51Q23 44 19 51C9 31 32 10 51 10Q76 4 81 40Q74 29 65 23',silver)+
    path('M20 37Q22 19 51 14L34 22Q52 14 61 20Q35 21 20 37M14 26Q11 17 23 15Z',cream)+
    path('M33 56L42 60 34 59ZM70 58L78 55 77 57Z','#A24A32')+dot(27,60,4.4,cream)],
  // Finger waves and scarlet scarf
  [3, '', path('M17 53Q5 34 23 25Q40 1 72 23L35 65Q24 71 17 53Z'),
    path('M31 52Q24 44 19 50Q13 48 16 35Q19 10 47 14C70 4 80 18 73 28Q66 39 58 32Q74 31 64 22Q57 33 41 34Q29 36 36 46Z')+
    path('M12 28Q18 13 46 9L63 13Q30 14 23 39L18 39Z',red)+path('M24 22L5 20 15 31 6 43 26 37Z',red)+
    path('M33 30Q34 17 60 17L45 22 52 22ZM19 37L16 25 21 30Z',dark)+dot(27,59,3.5,cream)+dot(26,67,4.6,cream)]
];

const men = [
  // Felt fedora and pencil moustache
  [2, '', '',
    path('M21 53Q10 27 29 24L35 33 31 53 26 48Z')+
    path('M20 34L29 10Q35 6 48 10L63 8Q70 7 75 36Z')+
    path('M22 24L72 26 74 36 18 34Z',red)+
    path('M3 32Q36 28 96 37Q77 45 26 39Q10 38 3 32')+
    path('M31 14L37 12 62 13 41 16 28 22ZM14 34L44 33 36 36Z',dark)+
    path('M42 67Q51 57 60 63Q66 60 74 65L63 65 59 64Z')],
  // Blond waves
  [0, '', '',
    path('M20 50Q9 30 23 25Q24 3 57 13Q63 15 73 6Q87 21 77 31L79 42 71 27Q62 34 37 32L31 51 27 47Z',gold)+
    path('M18 37Q23 30 32 30L30 44 25 41 20 47ZM34 33Q66 26 75 17Q74 31 48 35Z','#D67533')+
    path('M24 28Q26 9 51 17L34 18 43 21Q61 19 69 13Q57 26 31 24Z',cream)+
    path('M42 52L44 52 40 65Z',red)],
  // Shaved head, aviators and goatee
  [1, 'shades', '',
    path('M25 46Q19 18 45 12Q76 6 78 32Q65 13 41 25L31 45Z',skin[1][0])+
    path('M30 32Q38 15 60 17L45 21Z','#E58D57')+
    path('M43 62L57 61 60 63 68 61 74 62 71 76 65 81 49 81Q42 74 43 62M49 65L51 71 57 69 61 72 68 71 70 64 60 65Z')+dot(25,60,2.5,gold)],
  // Silver quiff and handlebar moustache
  [0, 'square', '',
    path('M21 48Q10 38 18 25L26 22Q18 18 20 11L43 14Q77 1 76 22L80 35Q75 27 69 25Q57 35 36 30L31 53 26 47Z',silver)+
    path('M25 14Q39 19 57 13L38 20Q60 14 68 19Q52 18 40 26ZM20 36L25 30 25 42Z',cream)+
    path('M36 60Q39 68 50 62L60 62Q67 60 72 63Q78 66 83 59Q82 75 60 66Q38 80 36 60',silver)+
    path('M41 84L53 89 64 83 65 96 53 93 41 98Z',red)],
  // Black pompadour with side part
  [3, '', '',
    path('M22 49Q8 30 21 21Q37 17 50 8Q79 3 82 28L75 24 79 39 71 28Q56 34 33 26L35 36 31 53 26 48Z')+
    path('M19 31L30 26 25 41ZM29 22Q64 2 74 18L60 14 68 20 44 20 36 24Z',dark)+
    path('M33 29L40 33 68 31 57 35 36 34Z',skin[3][1])],
  // Flat cap and ginger beard
  [2, '', '',
    path('M20 48Q8 24 36 23L34 54Q35 61 43 63L56 60 61 62 69 60 75 62 79 53 76 72 67 84 47 84 35 75 28 59Q31 42 20 48M49 66Q56 72 68 66Q61 63 49 66',rust)+
    path('M38 64L45 73 41 72 53 82 43 77ZM63 78L73 67 69 76Z',copper)+
    path('M10 40Q8 15 39 10Q71 5 91 28L79 32 95 36Q73 43 46 35L17 45Z')+
    path('M18 37Q19 14 42 13L32 17Q52 8 79 26L45 23 62 25ZM51 33L77 31 88 36Z',dark)]
];

export function portrait(index, female) {
  const [shade,style,back,front] = (female ? women : men)[index];
  const tone = skin[shade];
  const figure = back + jacket(index,female,tone) + face(index,female,tone,style) + front;
  const direction = index%2 ? 'translate(100 0) scale(-1 1)' : 'translate(0 0)';
  return '<svg class="portrait" viewBox="0 0 100 100" aria-hidden="true" style="clip-path:circle(50%)">'+
    dot(50,50,50,colors[index])+group(direction,figure)+'</svg>';
}
