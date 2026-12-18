import { hardCases } from './hard.js';

// The victim is separate from the players and occupies one place at both times.
export const roomNames = {
  salon: ['Salon', 'Lounge'], study: ['Büro', 'Study'], hall: ['Diele', 'Hall'],
  kitchen: ['Küche', 'Kitchen'], dining: ['Esszimmer', 'Dining room'],
  library: ['Bibliothek', 'Library'], music: ['Musikzimmer', 'Music room'],
  bar: ['Bar', 'Bar'], garden: ['Garten', 'Garden'], bedroom: ['Schlafzimmer', 'Bedroom']
};

function inRoom(type) {
  const [de, en] = roomNames[type];
  const prep = ['hall', 'bar', 'library', 'kitchen'].includes(type) ? 'in der ' : 'im ';
  return [prep + de, 'in the ' + en.toLowerCase()];
}

export function violations(c, board, lang = 0) {
  const issues = [];
  const [before, after] = board;
  if (before.includes(c.target)) {
    issues.push(lang ? c.victim + ' was alone before the outage.'
      : c.victim + ' war vor dem Stromausfall allein.');
  }
  if (!after.includes(-1) && !after.includes(c.target)) {
    issues.push(lang ? 'One guest must end up with ' + c.victim + '.'
      : 'Nachher muss eine Person bei ' + c.victim + ' sein.');
  }
  board.forEach((phase, time) => {
    c.rooms.forEach((room, index) => {
      if (time === 0 && index === c.target) return;
      const capacity = index === c.target ? 1 : 2;
      if (phase.filter(r => r === index).length > capacity) {
        const [de, en] = inRoom(room);
        issues.push(lang
          ? 'Too many people ' + en + (time ? ' after the outage.' : ' before the outage.')
          : (time ? 'Nachher' : 'Vorher') + ' sind zu viele Personen ' + de + '.');
      }
    });
  });
  before.forEach((from, p) => {
    const to = after[p];
    if (from < 0 || to < 0 || from === to) return;
    if (!c.doors.some(pair => pair.includes(from) && pair.includes(to))) {
      if (c.stairs) {
        const floors = c.boxes[from][0] !== c.boxes[to][0];
        issues.push(c.names[p] + (floors
          ? (lang ? ' needs matching stairs in both rooms.' : ' braucht in beiden Räumen dieselbe Treppe.')
          : (lang ? ' needs a direct door between those rooms.' : ' braucht eine direkte Tür zwischen den Räumen.')));
        return;
      }
      issues.push(c.names[p] + (lang ? ' cannot get there through one door.'
        : ' kann diesen Weg nicht durch eine einzige Tür zurücklegen.'));
    }
  });
  return issues;
}

// A clue only becomes true/false once the available evidence settles it.
function buildCase(info, describe) {
  const { names, rooms, solution, target } = info;
  const place = i => inRoom(rooms[i]);
  const time = ['vorher', 'nachher'], when = ['before', 'afterward'];
  const clue = (de, en, test) => ({ text: [de, en], test });
  const known = (a, b, test) => a < 0 || b < 0 ? null : test(a, b);
  const same = (a, b) => a === b;
  const path = (p, de, en, check) => clue(names[p] + de, names[p] + en,
    b => known(b[0][p], b[1][p], check));

  const facts = {
    at(t, p, r) {
      const [de, en] = place(r);
      return clue(`${names[p]} war ${time[t]} ${de}.`, `${names[p]} was ${en} ${when[t]}.`,
        b => known(b[t][p], r, same));
    },
    stayedIn(p, r) {
      const [de, en] = place(r);
      return clue(`${names[p]} blieb ${de}.`, `${names[p]} stayed ${en}.`, b => {
        if (b.some(side => side[p] >= 0 && side[p] !== r)) return false;
        return b.every(side => side[p] === r) ? true : null;
      });
    },
    stayed: p => path(p, ' blieb im selben Raum.', ' stayed in the same room.', same),
    across: p => path(p, ' ging nach links oder rechts.', ' moved left or right.',
      (a, b) => Math.abs(a - b) === 1 && Math.floor(a / (rooms.length / 2)) === Math.floor(b / (rooms.length / 2))),
    vertical: p => path(p, ' ging auf dem Plan nach oben oder unten.', ' moved up or down on the map.',
      (a, b) => Math.abs(a - b) === rooms.length / 2),
    seen(p, r) {
      const [de, en] = place(r);
      return clue(`${names[p]} war mindestens einmal ${de}.`, `${names[p]} was ${en} at least once.`,
        b => b.some(side => side[p] === r) ? true : b.some(side => side[p] < 0) ? null : false);
    },
    together(t, p, q) {
      const pair = names[p] + ' und ' + names[q];
      return clue(`${pair} waren ${time[t]} im selben Raum.`,
        `${names[p]} and ${names[q]} shared a room ${when[t]}.`,
        b => known(b[t][p], b[t][q], same));
    },
    alone(t, p) {
      return clue(`${names[p]} war ${time[t]} allein im Raum.`,
        `${names[p]} was alone ${when[t]}.`, b => {
          const room = b[t][p];
          if (room < 0) return null;
          if (room === target || b[t].some((r, i) => i !== p && r === room)) return false;
          return b[t].includes(-1) ? null : true;
        });
    },
    trace(p, q) {
      return clue(`${names[p]} war nachher dort, wo ${names[q]} vorher war.`,
        `${names[p]} ended up where ${names[q]} started.`,
        b => known(b[1][p], b[0][q], same));
    },
    swap(p, q) {
      return clue(`${names[p]} und ${names[q]} tauschten die Räume.`,
        `${names[p]} and ${names[q]} swapped rooms.`, ([a,b]) => {
          if (known(a[p], b[q], same) === false || known(a[q], b[p], same) === false) return false;
          if ([a[p], b[q]].some(x => x >= 0 && (x === a[q] || x === b[p]))) return false;
          return [a[p], a[q], b[p], b[q]].includes(-1) ? null : true;
        });
    },
    people(t, r, n) {
      const [de, en] = place(r);
      const start = de[0].toUpperCase() + de.slice(1);
      const number = n === 1 ? 'eine Person' : 'zwei Personen';
      return clue(`${start} ${n === 1 ? 'war' : 'waren'} ${time[t]} genau ${number}.`,
        `Exactly ${n === 1 ? 'one person was' : 'two people were'} ${en} ${when[t]}.`, b => {
          const here = b[t].filter(x => x === r).length + Number(target === r);
          const missing = b[t].filter(x => x < 0).length;
          if (here > n || here + missing < n) return false;
          return !missing || here === 2 ? true : null;
        });
    },
    moves(n) {
      return clue('Genau ' + n + ' Gäste wechselten den Raum.',
        `Exactly ${n} guests changed rooms.`, ([a, b]) => {
          let count = 0, missing = 0;
          a.forEach((r, p) => {
            if (r < 0 || b[p] < 0) missing++;
            else if (r !== b[p]) count++;
          });
          return count > n || count + missing < n ? false : missing ? null : true;
        });
    }
  };
  return { ...info, killer: solution[1].indexOf(target), clues: describe(facts) };
}

// Rooms are in reading order. Doors are undirected. A–F index the guest list.
const [A,B,C,D,E,F] = [0,1,2,3,4,5];
const pre = 0, post = 1;
const square = [[0,1],[0,2],[1,3],[2,3]];
const grid = [[0,1],[1,2],[0,3],[1,4],[2,5],[3,4],[4,5]];

export const cases = [
  buildCase({
    title: ['Die letzte Zugabe', 'One Last Encore'],
    intro: ['Beim Schlussakkord ging das Licht aus. Eine Minute später lag Paul tot am Flügel.',
      'The lights went out on the final chord. A minute later, Paul lay dead at the piano.'],
    names: ['Anna','Ben','Clara','David'], female: [1,0,1,0], victim: 'Paul',
    rooms: ['salon','music','hall','kitchen'], doors: square, target: 1, difficulty: 1,
    solution: [[0,0,2,3],[2,1,2,3]]
  }, ({at,together,stayedIn}) => [
    at(pre,A,0), together(pre,A,B), stayedIn(C,2), stayedIn(D,3), together(post,A,C)
  ]),

  buildCase({
    title: ['Die offene Tür', 'The Open Door'],
    intro: ['Im Büro steckte der Schlüssel von innen. Emil lag direkt vor der offenen Tür zur Bar.',
      'A key was still in the lock inside the study. Emil lay by the open door to the bar.'],
    names: ['Milan','Nora','Otto','Greta'], female: [0,1,0,1], victim: 'Emil',
    rooms: ['dining','kitchen','bar','study'], doors: [[0,1],[0,2],[2,3]], target: 3, difficulty: 1,
    solution: [[1,1,0,2],[1,1,2,3]]
  }, ({at,together,stayed,trace}) => [
    at(pre,C,0), together(pre,A,B), at(post,B,1), stayed(A), trace(C,D)
  ]),

  buildCase({
    title: ['Nacht im Lesesaal', 'After Hours'],
    intro: ['Die Bibliothek war schon geschlossen. Ida lag zwischen zwei umgestürzten Regalen.',
      'The library had closed for the night. Ida lay between two toppled bookshelves.'],
    names: ['Rosa','Felix','Theo','Eva'], female: [1,0,0,1], victim: 'Ida',
    rooms: ['study','salon','library','hall'], doors: square, target: 2, difficulty: 1,
    solution: [[0,1,0,1],[1,0,2,1]]
  }, ({at,together,stayed}) => [
    at(pre,A,0), together(pre,A,C), stayed(D), together(post,A,D), at(post,B,0)
  ]),

  buildCase({
    title: ['Tisch für fünf', 'Table for Five'],
    intro: ['Als die Kerzen endlich brannten, fand die Wirtin Karl tot neben dem Herd.',
      'By the time the candles were lit, the innkeeper had found Karl dead beside the stove.'],
    names: ['Emil','Julia','Nina','Simon','Lea'], female: [0,1,1,0,1], victim: 'Karl',
    rooms: ['kitchen','dining','hall','garden'], doors: square, target: 0, difficulty: 1,
    solution: [[2,1,1,3,3],[3,1,0,1,2]]
  }, ({at,together,stayed,swap,trace}) => [
    together(pre,B,C), at(post,D,1), trace(D,B), stayed(B), at(post,A,3), swap(A,E)
  ]),

  buildCase({
    title: ['Frost im Garten', 'First Frost'],
    intro: ['Über Nacht hatte es gefroren. Neben Iris zeichnete sich eine einzelne Schuhspur im Gras ab.',
      'Frost covered the lawn. A single trail of footprints led to Iris.'],
    names: ['Lina','Erik','Mira','Josef'], female: [1,0,1,0], victim: 'Iris',
    rooms: ['bedroom','study','salon','kitchen','hall','garden'],
    doors: [[0,1],[1,2],[1,4],[2,5],[3,4],[4,5]], target: 5, difficulty: 2,
    solution: [[2,2,4,3],[1,5,4,4]]
  }, ({at,together,stayed,seen,across}) => [
    at(post,C,4), stayed(C), together(post,C,D), across(D), seen(A,1), together(pre,A,B)
  ]),

  buildCase({
    title: ['Die Probe', 'The Rehearsal'],
    intro: ['Der Applaus übertönte den Schrei. Erst nach der Generalprobe entdeckte man Vera am Klavier.',
      'Applause drowned out the scream. Nobody found Vera at the piano until after the rehearsal.'],
    names: ['Kurt','Sara','Lukas','Emma','Jonas'], female: [0,1,0,1,0], victim: 'Vera',
    rooms: ['hall','salon','kitchen','music','bar','dining'],
    doors: [[0,1],[0,3],[1,4],[2,5],[3,4],[4,5]], target: 3, difficulty: 2,
    solution: [[0,1,4,1,4],[1,4,3,0,5]]
  }, ({at,together,people,swap,trace,seen}) => [
    people(pre,1,2), at(post,D,0), swap(A,D), together(pre,C,E), seen(E,5), trace(B,E)
  ]),

  buildCase({
    title: ['Das versiegelte Kuvert', 'The Sealed Envelope'],
    intro: ['Kurz vor der Testamentseröffnung starb Anton. Das Siegel auf dem Kuvert war unversehrt.',
      'Anton died just before the reading of the will. The seal on the envelope was intact.'],
    names: ['Ines','Jakob','Greta','Luis','Marie'], female: [1,0,1,0,1], victim: 'Anton',
    rooms: ['library','study','hall','salon','dining','bedroom'],
    doors: [[0,1],[1,2],[0,3],[1,4],[2,5],[3,4]], target: 1, difficulty: 2,
    solution: [[2,0,4,4,2],[2,0,3,3,1]]
  }, ({at,together,people,moves}) => [
    together(pre,A,E), together(pre,C,D), at(post,A,2), at(post,B,0), people(post,3,2), moves(3)
  ]),

  buildCase({
    title: ['Zimmer 14', 'Room 14'],
    intro: ['Der Wecker klingelte um Mitternacht. Auf dem Bett lag Max, noch im Anzug.',
      'The alarm rang at midnight. Max lay on the bed, still in his dinner suit.'],
    names: ['Oskar','Pia','Leo','Klara','Sven'], female: [0,1,0,1,0], victim: 'Max',
    rooms: ['bar','hall','library','kitchen','bedroom','salon'], doors: grid, target: 4, difficulty: 2,
    solution: [[1,0,2,2,1],[4,3,1,2,0]]
  }, ({at,together,people,moves,seen,trace}) => [
    at(pre,B,0), seen(E,0), together(pre,A,E), together(pre,C,D),
    trace(C,E), trace(D,C), people(post,1,1), moves(4)
  ]),

  buildCase({
    title: ['Der verschwundene Ring', 'The Stolen Ring'],
    intro: ['Als die Lampen wieder angingen, saß Ruth reglos am Tisch. Ihr Ehering fehlte.',
      'When the lights came back on, Ruth sat motionless at the table. Her wedding ring was gone.'],
    names: ['Hanna','Moritz','Bruno','Tina','Otto','Luise'], female: [1,0,0,1,0,1], victim: 'Ruth',
    rooms: ['dining','salon','library','kitchen','bar','hall'],
    doors: [[0,1],[1,2],[0,3],[1,4],[2,5],[4,5]], target: 0, difficulty: 3,
    solution: [[5,5,4,3,1,1],[2,5,1,3,1,0]]
  }, ({at,together,stayed,people,vertical,seen}) => [
    people(pre,5,2), seen(A,5), at(post,A,2), stayed(B), together(pre,E,F), vertical(C),
    together(post,C,E), people(post,3,1), seen(D,3)
  ]),

  buildCase({
    title: ['Die rote Nelke', 'The Red Carnation'],
    intro: ['Im Rosenbeet lag eine frisch geschnittene Nelke. Das war die einzige Spur neben Hugo.',
      'A freshly cut carnation lay among the roses. It was the only trace beside Hugo.'],
    names: ['Paula','Theo','Lena','Gerd','Franz','Nora'], female: [1,0,1,0,0,1], victim: 'Hugo',
    rooms: ['dining','kitchen','garden','music','salon','hall'],
    doors: [[0,1],[1,2],[0,3],[2,5],[3,4],[4,5]], target: 2, difficulty: 3,
    solution: [[5,3,4,3,5,1],[2,3,5,0,4,1]]
  }, ({at,together,people,moves,swap,alone,seen,trace}) => [
    at(post,F,1), people(pre,3,2), seen(D,3), people(post,0,1), together(pre,A,E),
    swap(C,E), alone(post,C), trace(B,D), moves(4)
  ]),

  buildCase({
    title: ['Hinter dem Tresen', 'Behind the Counter'],
    intro: ['Eigentlich suchte man nur eine Flasche Portwein. Hinter dem Tresen lag Otto.',
      'All they wanted was a bottle of port. Behind the counter they found Otto’s body.'],
    names: ['Peter','Ella','Simon','Frida','Albert','Maja'], female: [0,1,0,1,0,1], victim: 'Otto',
    rooms: ['study','library','bedroom','hall','bar','kitchen'],
    doors: [[0,1],[1,2],[0,3],[1,4],[3,4],[4,5]], target: 4, difficulty: 3,
    solution: [[3,0,3,0,1,5],[0,3,4,0,1,5]]
  }, ({at,together,people,moves,swap,seen,trace}) => [
    at(post,F,5), seen(E,1), swap(A,B), trace(B,C), together(post,A,D), people(post,3,1), moves(3)
  ]),

  buildCase({
    title: ['Das letzte Gebot', 'The Final Bid'],
    intro: ['Der Hammer fiel, dann wurde es dunkel. Neben Dora lag das versteigerte Bild mit einem Riss in der Leinwand.',
      'The hammer fell and the lights went out. Beside Dora lay the auctioned painting, its canvas torn.'],
    names: ['Laura','Martin','Ida','Julius','René','Silvia'], female: [1,0,1,0,0,1], victim: 'Dora',
    rooms: ['dining','salon','bar','study','hall','library'], doors: grid, target: 1, difficulty: 3,
    solution: [[5,0,3,0,4,4],[5,1,4,3,4,3]]
  }, ({at,people,moves,seen,trace,together}) => [
    people(pre,3,1), together(pre,B,D), at(post,D,3), seen(A,5), seen(E,4), together(post,C,E), trace(F,C), moves(4)
  ]),
  ...hardCases
];
