import {plans} from './plans.js';

// Each clue's lowercase letters refer to guests a..f before the outage.
// Uppercase refers to those same guests afterward. Only decide a relation
// when all of the positions it compares are known.
function file(index, details, describe) {
  const plan = plans[index];
  const floor = i => plan.boxes[i][0];
  const kind = i => plan.items[i][0];
  const color = i => plan.items[i][1];
  const door = (x,y) => x !== y && floor(x) === floor(y) &&
    plan.doors.some(pair => pair.includes(x) && pair.includes(y));
  const links = x => plan.doors.filter(([a,b]) => floor(a) === floor(b) && (x === a || x === b)).length;
  const near = (x,n) => plan.stairs[n].includes(x);
  function fact(keys, test, de, en) {
    const cells = [...keys].map(k => [Number(k === k.toUpperCase()), k.toLowerCase().charCodeAt(0)-97]);
    return {text: [de,en], test(board) {
      const values = [];
      for (const [t,p] of cells) {
        const r = board[t][p];
        if (r < 0) return null;
        values.push(r);
      }
      return test(...values);
    }};
  }
  // Aggregate clues always count guests only, excluding the victim.
  function count(t, quantity, predicate, de, en) {
    return {text: [de,en], test(board) {
      let yes = 0, missing = 0;
      for (let p = 0; p < 6; p++) {
        const a = board[0][p], b = board[1][p];
        if ((t !== 1 && a < 0) || (t !== 0 && b < 0)) missing++;
        else if (t === 0 ? predicate(a) : t === 1 ? predicate(b) : predicate(a,b)) yes++;
      }
      return yes > quantity || yes + missing < quantity ? false : missing ? null : true;
    }};
  }
  return {
    ...plan, ...details, killer: details.solution[1].indexOf(details.target), difficulty: 4,
    clues: describe({fact,count,kind,color,floor,door,links,near})
  };
}

export const hardCases = [
  file(0, {
    title: ['Die Spieluhr', 'The Music Box'],
    intro: ['Die Spieluhr lief weiter, als der Strom ausfiel. Erst als sie verstummte, hörte man Georg zu Boden fallen.',
      'The music box kept playing through the blackout. Only when it fell silent did they hear Georg hit the floor.'],
    names: ['Anja','Boris','Céline','Daniel','Eva','Franz'], female: [1,0,1,0,1,0], victim: 'Georg',
    target: 7, solution: [[1,4,6,2,3,5],[4,7,4,3,1,5]]
  }, ({fact,count,kind,color,near}) => [
    fact('ab', (x,y) => x !== y && near(x,0) && near(y,0),
      'Anja und Boris standen vorher an den beiden Enden der Treppe.',
      'Anja and Boris started at opposite ends of the stairs.'),
    fact('ce', (x,y) => x !== y && kind(x) === 'clock' && kind(y) === 'clock',
      'Céline und Eva standen vorher bei verschiedenen Uhren.',
      'Céline and Eva started by different clocks.'),
    fact('fF', (x,y) => x === y && kind(x) === 'vase',
      'Franz blieb im selben Raum bei einer Vase.', 'Franz stayed in a room with a vase.'),
    count(0, 1, r => kind(r) === 'lamp', 'Vorher stand genau ein Gast bei einer Lampe.',
      'Exactly one guest started by a lamp.'),
    fact('De', (x,y) => x === y, 'Daniel war nachher dort, wo Eva vorher war.',
      'Daniel ended up where Eva started.'),
    fact('AC', (x,y) => x === y, 'Anja und Céline waren nachher im selben Raum.',
      'Anja and Céline shared a room afterward.'),
    count(1, 3, r => color(r) === 'red', 'Nachher standen genau drei Gäste bei roten Exponaten.',
      'Exactly three guests ended up by red exhibits.')
  ]),

  file(1, {
    title: ['Die Randnotiz', 'In the Margin'],
    intro: ['Im aufgeschlagenen Buch vor Oskar stand ein Satz in frischer Tinte. Jemand hatte die letzte Zeile herausgerissen.',
      'A sentence in wet ink ran down the margin of Oskar’s open book. Someone had torn off the last line.'],
    names: ['Henri','Lisa','Stefan','Petra','Fred','Nora'], female: [0,1,0,1,0,1], victim: 'Oskar',
    target: 8, solution: [[0,5,4,3,6,7],[5,0,8,4,7,6]]
  }, ({fact,count,kind,color,floor,door}) => [
    fact('bd', (x,y) => x !== y && kind(x) === 'clock' && kind(y) === 'clock',
      'Lisa und Petra standen vorher bei verschiedenen Uhren.',
      'Lisa and Petra started by different clocks.'),
    fact('aAbB', (a,A,b,B) => a !== b && a === B && b === A, 'Henri und Lisa tauschten die Räume.',
      'Henri and Lisa swapped rooms.'),
    fact('BD', (x,y) => x !== y && kind(x) === 'lamp' && kind(y) === 'lamp',
      'Lisa und Petra standen nachher bei verschiedenen Lampen.',
      'Lisa and Petra ended up by different lamps.'),
    fact('cf', (x,y) => [kind(x),kind(y)].sort().join() === 'key,lamp',
      'Stefan und Nora standen vorher bei einer Lampe und einem Schlüssel. Wer wo stand, ist unklar.',
      'One of Stefan and Nora started by a lamp and the other by a key.'),
    fact('eF', (x,y) => x === y, 'Nora war nachher dort, wo Fred vorher war.',
      'Nora ended up where Fred started.'),
    fact('ef', door, 'Die Räume von Fred und Nora waren vorher direkt durch eine Tür verbunden.',
      'A door directly linked Fred’s and Nora’s starting rooms.'),
    fact('E', x => kind(x) === 'key', 'Fred stand nachher bei einem Schlüssel.', 'Fred ended up by a key.'),
    count(1, 2, x => color(x) === 'yellow', 'Nachher standen genau zwei Gäste bei gelben Exponaten.',
      'Exactly two guests ended up by yellow exhibits.'),
    count(null, 3, (x,y) => floor(x) !== floor(y), 'Genau drei Gäste nahmen eine Treppe.',
      'Exactly three guests took the stairs.')
  ]),

  file(2, {
    title: ['Die Abschrift', 'The Carbon Copy'],
    intro: ['Jemand hatte den Vertrag aus dem Büro gestohlen. Unter dem Schreibtisch fand man René mit einem Blatt Kohlepapier in der Hand.',
      'Someone had stolen the contract from the study. René lay under the desk, clutching a sheet of carbon paper.'],
    names: ['Jakob','Lea','Hugo','Ada','Monika','Paul'], female: [0,1,0,1,1,0], victim: 'René',
    target: 5, solution: [[4,7,3,8,1,2],[5,2,6,7,3,2]]
  }, ({fact,kind,color,floor,links}) => [
    fact('de', (x,y) => x !== y && links(x) === 3 && links(y) === 3,
      'Ada und Monika waren vorher in verschiedenen Räumen mit je drei Türen. Treppen zählen nicht.',
      'Ada and Monika started in different rooms with three doors each. Stairs do not count.'),
    fact('ac', (x,y) => x !== y && kind(x) === 'lamp' && kind(y) === 'lamp',
      'Jakob und Hugo standen vorher bei verschiedenen Lampen.',
      'Jakob and Hugo started by different lamps.'),
    fact('bBcC', (b,B,c,C) => floor(b) !== floor(B) && floor(c) !== floor(C) && b !== c && b !== C,
      'Lea und Hugo nahmen verschiedene Treppen.', 'Lea and Hugo used different staircases.'),
    fact('bc', (x,y) => floor(x) !== floor(y), 'Lea und Hugo waren vorher auf verschiedenen Etagen.',
      'Lea and Hugo started on different floors.'),
    fact('BF', (x,y) => x === y, 'Lea und Paul waren nachher im selben Raum.',
      'Lea and Paul shared a room afterward.'),
    fact('df', (x,y) => x !== y && kind(x) === 'key' && kind(y) === 'key',
      'Ada und Paul standen vorher bei zwei verschiedenen Schlüsseln.',
      'Ada and Paul started by two different keys.'),
    fact('E', x => links(x) === 1,
      'Monika war nachher in einem Raum mit nur einer Tür. Treppen zählen nicht.',
      'Monika ended up in a room with just one door, excluding stairs.'),
    fact('Db', (x,y) => color(x) === color(y),
      'Ada sah nachher ein Exponat in derselben Farbe wie Lea vorher.',
      'The exhibit Ada saw afterward was the same color as the one Lea saw before.')
  ]),

  file(3, {
    title: ['Das stumme Telefon', 'A Silent Line'],
    intro: ['Die Leitung blieb offen, als das Licht ausging. Am anderen Ende hörte Vera, wie jemand das Büro betrat. Dann fiel der Hörer zu Boden.',
      'The line stayed open when the lights went out. At the other end Vera heard someone enter the study. Then the receiver hit the floor.'],
    names: ['Patrik','Marina','Erwin','Lisa','Ulrich','Hanna'], female: [0,1,0,1,0,1], victim: 'Konrad',
    target: 9, solution: [[1,4,8,6,7,2],[9,5,5,7,6,1]]
  }, ({fact,count,kind,color,floor,door}) => [
    fact('ab', (x,y) => kind(x) === kind(y) && color(x) !== color(y),
      'Die Exponate bei Patrik und Marina waren vorher vom selben Typ, aber verschiedenfarbig.',
      'Patrik and Marina started by the same type of exhibit in different colors.'),
    fact('cd', (x,y) => x !== y && kind(x) === 'key' && kind(y) === 'key',
      'Erwin und Lisa standen vorher bei zwei verschiedenen Schlüsseln.',
      'Erwin and Lisa started by two different keys.'),
    fact('ef', (x,y) => color(x) === color(y), 'Was Ulrich und Hanna vorher sahen, hatte dieselbe Farbe.',
      'The exhibits Ulrich and Hanna saw before the outage matched in color.'),
    fact('BC', (x,y) => color(x) === color(y), 'Erwin und Marina nannten nachher dieselbe Farbe. Sie könnten auch dasselbe Exponat gesehen haben.',
      'Erwin and Marina reported the same color afterward. They may even have seen the same exhibit.'),
    fact('dDeE', (x,X,y,Y) => x === Y && y === X && door(x,y),
      'Lisa und Ulrich tauschten die Räume und trafen sich in der Tür.',
      'Lisa and Ulrich passed each other in a doorway as they swapped rooms.'),
    count(1, 1, x => floor(x) === 0, 'Nachher war nur ein Gast im Erdgeschoß.',
      'Only one guest was on the ground floor afterward.'),
    fact('Fa', (x,y) => x === y, 'Hanna war nachher dort, wo Patrik vorher war.',
      'Hanna ended up where Patrik started.'),
    count(0, 1, x => kind(x) === 'vase', 'Vorher stand genau ein Gast bei einer Vase.',
      'Exactly one guest started by a vase.'),
    count(null, 6, (x,y) => x !== y, 'Alle sechs Gäste wechselten den Raum.',
      'All six guests changed rooms.')
  ])
];
