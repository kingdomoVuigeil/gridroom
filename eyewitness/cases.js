// Fixed arrows are occupied even before a name is attached to each one.
const step = { N: [0,-1], E: [1,0], S: [0,1], W: [-1,0] };

export function trace(c, spotIndex) {
  let [x, y, dir] = c.spots[spotIndex];
  let [dx, dy] = step[dir];
  const path = [[x,y]];
  const visited = new Set();
  while (true) {
    const key = [x,y,dx,dy].join(',');
    if (visited.has(key)) break;
    visited.add(key);
    x += dx;
    y += dy;
    const tile = c.tiles[y]?.[x];
    if (!tile) break;
    path.push([x,y]);
    if (tile === '#') break;
    if (x === c.target[0] && y === c.target[1]) return {path, sees: -2};
    const other = c.spots.findIndex(([a,b]) => a === x && b === y);
    if (other !== -1) return {path, sees: other};
    if (tile === '/') [dx,dy] = [-dy,-dx];
    if (tile === '\\') [dx,dy] = [dy,dx];
  }
  return {path, sees: -1};
}

const oneMirror = (a,b) => a.mirror !== b.mirror;
const oneSeen = (a,b) => (a.watchers > 0) !== (b.watchers > 0);
const oneVictim = (a,b) => (a.sees === -2) !== (b.sees === -2);
const bothUnseen = (a,b) => !a.watchers && !b.watchers;
const sameColumn = (a,b) => a.x === b.x;
const above = (a,b) => a.y < b.y;
const left = (a,b) => a.x < b.x;
const sameDirection = (a,b) => a.dir === b.dir;
const saw = (a,b) => a.sees === b.id;
const samePerson = (a,b) => a.sees !== -1 && a.sees === b.sees;
const sawNobody = a => a.sees === -1;
const mutual = (a,b) => saw(a,b) && saw(b,a);

// Layouts are read in row order. X marks the victim. The initials in 'order'
// assign names to the arrows in that same order. Each clue cites its subjects
// by initial so its text and predicate remain close together.
function scene({title, intro, names, female, victim, difficulty, layout, order, notes}) {
  const size = layout.length;
  const spots = [];
  let target;
  const tiles = layout.map((row,y) => row.replace(/[NESWX]/g, (tile,x) => {
    if (tile === 'X') target = [x,y];
    else spots.push([x,y,tile]);
    return '.';
  }));
  const c = {title, intro, names, female, victim, difficulty, size, tiles, spots, target};
  const points = spots.map(([x,y,dir],id) => {
    const {path,sees} = trace(c,id);
    const cells = path.map(([i,j]) => tiles[j][i]);
    return {x, y, dir, id, sees,
      glass: cells.includes('w'),
      mirror: cells.includes('/') || cells.includes('\\')
    };
  });
  for (const p of points) p.watchers = points.filter(o => saw(o,p)).length;
  const placements = names.map(name => order.indexOf(name[0]));
  const killer = placements.findIndex(i => points[i].sees === -2 && !points[i].watchers);
  const clues = notes.map(([initials, de, en, test]) => {
    const ids = [...initials].map(letter => names.findIndex(n => n[0] === letter));
    return {text: [de,en], test: ([board]) => {
      const subjects = ids.map(i => points[board[i]]);
      return subjects.every(Boolean) ? test(...subjects) : null;
    }};
  });
  return {...c, solution: [placements], killer, clues};
}

export const cases = [
  scene({
    title: ['Letzter Walzer', 'The Last Waltz'],
    intro: ['Als die Musik verstummte, lag Oskar auf dem Parkett. Zwei Gäste hatten ihn im Blick.',
      'When the music stopped, Oskar lay on the dance floor. Two guests had him in sight.'],
    names: ['Anna','Leo','Mara','Ben'], female: [1,0,1,0], victim: 'Oskar', difficulty: 1,
    layout: [
      '.S.#.',
      '...#.',
      '.E..X',
      '#.#..',
      '.E.#N'
    ], order: 'MALB',
    notes: [
      ['A','Anna blickte nach rechts.', 'Anna faced right.', a => a.dir === 'E'],
      ['L','Leo blickte auf eine Wand.', 'Leo faced a wall.', sawNobody],
      ['LM','Leo stand in derselben Spalte wie Mara.', 'Leo was in the same column as Mara.', sameColumn]
    ]
  }),
  scene({
    title: ['Im Lesesaal', 'The Reading Room'],
    intro: ['Zwischen zwei Bücherregalen brach Rosa zusammen. Ein Gast sah nur die Wand.',
      'Rosa collapsed between two bookshelves. One guest saw only a wall.'],
    names: ['Felix','Nora','Theo','Ida'], female: [0,1,0,1], victim: 'Rosa', difficulty: 1,
    layout: [
      'E..S.',
      '.##..',
      '.#..#',
      'E..X.',
      '..N..'
    ], order: 'INTF',
    notes: [
      ['F','Felix sah niemanden.', 'Felix saw nobody.', sawNobody],
      ['IN','Ida und Nora standen in derselben Reihe.', 'Ida and Nora stood in the same row.', (a,b) => a.y === b.y],
      ['N','Nora konnte Rosa sehen.', 'Nora could see Rosa.', a => a.sees === -2]
    ]
  }),
  scene({
    title: ['Unter Glas', 'Under Glass'],
    intro: ['Im Wintergarten wurde Emil ermordet. Die Glaswand war vollkommen durchsichtig.',
      'Emil was killed in the conservatory. The glass partition was perfectly clear.'],
    names: ['Rita','Anton','Lina','David'], female: [1,0,1,0], victim: 'Emil', difficulty: 1,
    layout: [
      '..S..',
      '..w.S',
      '#..#.',
      '..X.W',
      'E..#.'
    ], order: 'ADRL',
    notes: [
      ['AR','Anton und Rita sahen dieselbe Person.', 'Anton and Rita saw the same person.', samePerson],
      ['R','Rita schaute nicht durch Glas.', 'Rita did not look through glass.', a => !a.glass],
      ['LD','Lina stand weiter links als David.', 'Lina was farther left than David.', left]
    ]
  }),
  scene({
    title: ['Abendkasse', 'Box Office'],
    intro: ['Die Premiere war ausverkauft. Drei Gäste sahen, wie Otto an der Kasse zu Boden ging.',
      'It was a sold-out opening night. Three guests saw Otto fall at the ticket counter.'],
    names: ['Mona','Kurt','Paula','Jonas','Elif'], female: [1,0,1,0,1], victim: 'Otto', difficulty: 1,
    layout: [
      'E.w.S',
      '#..#.',
      '.E..X',
      '#...w',
      '.E..N'
    ], order: 'KJPEM',
    notes: [
      ['EP','Elif und Paula blickten in dieselbe Richtung.', 'Elif and Paula faced the same way.', sameDirection],
      ['EM','Elif sah Mona.', 'Elif could see Mona.', saw],
      ['MK','Mona und Kurt blickten beide durch Glas.', 'Mona and Kurt both looked through glass.', (a,b) => a.glass && b.glass],
    ]
  }),
  scene({
    title: ['Hinter der Bühne', 'Backstage'],
    intro: ['Kurz vor dem Auftritt starb Lotte in der Garderobe. In der Ecke hing ein großer Spiegel.',
      'Lotte died in the dressing room just before the show. A large mirror hung in the corner.'],
    names: ['Edith','Simon','Dana','Viktor','Iris'], female: [1,0,1,0,1], victim: 'Lotte', difficulty: 2,
    layout: [
      'E..\\.',
      '.#..S',
      '.E.X.',
      '.w#..',
      '.N.#N'
    ], order: 'DSEVI',
    notes: [
      ['ED','Edith und Dana sahen dieselbe Person.', 'Edith and Dana saw the same person.', samePerson],
      ['SI','Simon und Iris sahen einander.', 'Simon and Iris could see each other.', mutual],
      ['E','Edith wurde gesehen.', 'Someone could see Edith.', a => a.watchers > 0],
      ['SI','Simon stand weiter oben als Iris.', 'Simon was higher on the map than Iris.', above]
    ]
  }),
  scene({
    title: ['Die Auktion', 'The Auction'],
    intro: ['Der Hammer fiel zum letzten Mal. Bruno lag neben einem der beiden antiken Spiegel.',
      'The gavel fell for the last time. Bruno lay beside one of the two antique mirrors.'],
    names: ['Amira','Linus','Greta','Nico','Oskar'], female: [1,0,1,0,0], victim: 'Bruno', difficulty: 2,
    layout: [
      'E..S.#',
      '..#w..',
      'E...\\.',
      '.#....',
      'E..X/.',
      'N..#..'
    ], order: 'LGOAN',
    notes: [
      ['AG','Amira und Greta wurden beide gesehen.', 'Amira and Greta were both seen.', (a,b) => a.watchers > 0 && b.watchers > 0],
      ['LO','Linus und Oskar blickten in dieselbe Richtung.', 'Linus and Oskar faced the same way.', sameDirection],
      ['NA','Nico sah Amira.', 'Nico could see Amira.', saw],
      ['LO','Linus stand weiter oben als Oskar.', 'Linus was higher on the map than Oskar.', above]
    ]
  }),
  scene({
    title: ['Nachtwache', 'Night Watch'],
    intro: ['Bei der Nachtführung im Museum starb Arno. Ein Wandspiegel zeigte den Saal von der Seite.',
      'Arno died on a night tour of the museum. A wall mirror gave a side view of the hall.'],
    names: ['Noah','Britta','Tobias','Alina','Henry','Clara'], female: [0,1,0,1,0,1], victim: 'Arno', difficulty: 2,
    layout: [
      '..S.WS',
      '....#w',
      'E.X../',
      '..#...',
      '.E..#.',
      'N.....'
    ], order: 'ATHBNC',
    notes: [
      ['AB','Alina und Britta wurden beide gesehen.', 'Alina and Britta were both seen.', (a,b) => a.watchers > 0 && b.watchers > 0],
      ['BN','Britta und Noah blickten in dieselbe Richtung.', 'Britta and Noah faced the same way.', sameDirection],
      ['TH','Tobias und Henry standen in derselben Reihe.', 'Tobias and Henry stood in the same row.', (a,b) => a.y === b.y],
      ['TA','Tobias sah Alina.', 'Tobias could see Alina.', saw]
    ]
  }),
  scene({
    title: ['Die Vitrine', 'The Display Case'],
    intro: ['Kurz bevor Ines starb, sprang das Glas der Vitrine. Durch den Riss konnte man noch sehen.',
      'The display case cracked just before Ines died. The glass was still clear.'],
    names: ['Finn','Julia','Levin','Elsa','Simon','Marit'], female: [0,1,0,1,0,1], victim: 'Ines', difficulty: 2,
    layout: [
      '.S..W.',
      '.w.#..',
      '.X.w.W',
      '...#.N',
      '.\\...W',
      'E..#..'
    ], order: 'FJLESM',
    notes: [
      ['FL','Finn und Levin blickten beide durch Glas.', 'Finn and Levin both looked through glass.', (a,b) => a.glass && b.glass],
      ['JF','Julia sah Finn.', 'Julia could see Finn.', saw],
      ['SL','Simon und Levin standen in derselben Spalte.', 'Simon and Levin stood in the same column.', sameColumn],
      ['E','Elsa sah eine der sechs verdächtigen Personen.', 'Elsa saw one of the six suspects.', a => a.sees >= 0]
    ]
  }),
  scene({
    title: ['Das Duett', 'The Duet'],
    intro: ['Nils starb bei der Probe. Zwei der sechs Gäste hatten währenddessen nur Augen füreinander.',
      'Nils died during rehearsal. Two of the six guests only had eyes for each other.'],
    names: ['Alma','Matej','Linda','Jens','Noah','Petra'], female: [1,0,1,0,0,1], victim: 'Nils', difficulty: 3,
    layout: [
      '/...W.',
      '..#E.S',
      'wS.#..',
      '\\.X../',
      '.E..W.',
      '...#..'
    ], order: 'NLMAPJ',
    notes: [
      ['AP','Alma sah Petra.', 'Alma could see Petra.', saw],
      ['JN','Jens und Noah blickten in dieselbe Richtung.', 'Jens and Noah faced the same way.', sameDirection],
      ['MJ','Von Matej und Jens sah nur einer in einen Spiegel.', 'Exactly one of Matej and Jens looked into a mirror.', oneMirror],
      ['ML','Von Matej und Linda wurde nur eine Person gesehen.', 'Exactly one of Matej and Linda was seen.', oneSeen],
      ['NM','Noah stand weiter links als Matej.', 'Noah was farther left than Matej.', left]
    ]
  }),
  scene({
    title: ['Am Kleiderhaken', 'The Coat Check'],
    intro: ['Leo wurde mit einer fremden Marke in der Hand gefunden. Drei Spiegel hängen über den Haken.',
      'Leo was found clutching someone else’s coat check ticket. Three mirrors hang above the hooks.'],
    names: ['Elias','Dora','Karl','Viola','Franz','Anja'], female: [0,1,0,1,0,1], victim: 'Leo', difficulty: 3,
    layout: [
      '.S.W.S',
      '#w...w',
      '#\\.X./',
      '..#..#',
      '.N.\\.W',
      '.....N'
    ], order: 'DEAKFV',
    notes: [
      ['DK','Dora und Karl blickten beide in einen Spiegel.', 'Dora and Karl each looked into a mirror.', (a,b) => a.mirror && b.mirror],
      ['EF','Von Elias und Franz wurde nur einer gesehen.', 'Exactly one of Elias and Franz was seen.', oneSeen],
      ['FA','Franz und Anja standen in derselben Spalte.', 'Franz and Anja stood in the same column.', sameColumn],
      ['KF','Von Karl und Franz konnte nur einer Leo sehen.', 'Exactly one of Karl and Franz saw Leo.', oneVictim],
      ['KV','Karl stand weiter oben als Viola.', 'Karl was higher on the map than Viola.', above]
    ]
  }),
  scene({
    title: ['Zwei Alibis', 'Two Alibis'],
    intro: ['Silas starb im Foyer. Zwei Gäste beschreiben unabhängig voneinander dieselbe verdächtige Person.',
      'Silas died in the foyer. Two guests independently described the same suspect.'],
    names: ['David','Kira','Marc','Olga','Ben','Lucia'], female: [0,1,0,1,0,1], victim: 'Silas', difficulty: 3,
    layout: [
      '..S..W',
      '#...#.',
      '/.X..\\',
      'w.#..w',
      'N...WN',
      'N.#...'
    ], order: 'KMODLB',
    notes: [
      ['DB','David und Ben sahen dieselbe Person.', 'David and Ben saw the same person.', samePerson],
      ['DO','Von David und Olga blickte nur eine Person in einen Spiegel.', 'Exactly one of David and Olga looked into a mirror.', oneMirror],
      ['KM','Kira und Marc standen in derselben Reihe.', 'Kira and Marc stood in the same row.', (a,b) => a.y === b.y],
      ['ML','Niemand sah Marc oder Lucia.', 'Neither Marc nor Lucia was seen.', bothUnseen],
      ['OB','Olga stand weiter oben als Ben.', 'Olga was higher on the map than Ben.', above]
    ]
  }),
  scene({
    title: ['Spiegelkabinett', 'Hall of Mirrors'],
    intro: ['Eva starb im Spiegelkabinett. Vier Spiegel lenkten einen einzigen Blick quer durch den Saal.',
      'Eva died in the hall of mirrors. Four mirrors sent a single glance across the room.'],
    names: ['Ruth','Jakob','Tom','Mina','Kai','Vera'], female: [1,0,0,1,0,1], victim: 'Eva', difficulty: 3,
    layout: [
      '/....\\',
      'wE..Sw',
      '\\.W.X/',
      '.#.#..',
      'E.w.N.',
      '.N.#..'
    ], order: 'TRJMVK',
    notes: [
      ['JT','Jakob und Tom blickten in entgegengesetzte Richtungen.', 'Jakob and Tom faced opposite directions.', (a,b) => Math.abs('NESW'.indexOf(a.dir)-'NESW'.indexOf(b.dir)) === 2],
      ['KJ','Kai stand weiter links als Jakob.', 'Kai was farther left than Jakob.', left],
      ['RJ','Von Ruth und Jakob blickte nur eine Person in einen Spiegel.', 'Exactly one of Ruth and Jakob looked into a mirror.', oneMirror],
      ['RM','Von Ruth und Mina blickte nur eine durch Glas.', 'Exactly one of Ruth and Mina looked through glass.', (a,b) => a.glass !== b.glass],
      ['RT','Von Ruth und Tom konnte nur eine Person Eva sehen.', 'Exactly one of Ruth and Tom saw Eva.', oneVictim],
      ['TV','Tom stand weiter oben als Vera.', 'Tom was higher on the map than Vera.', above]
    ]
  })
];
