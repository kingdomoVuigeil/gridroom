import { portrait } from './portraits.js';
import { icon, night } from './night.js';
import { PlayTimer, timeText } from './results.js';

const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const dialog = $('dialog');
const gameId = root.dataset.game, blackout = gameId === 'blackout';
const title = blackout ? 'Blackout' : 'Eyewitness';
const key = 'gridroom.'+gameId+'.v1';
const pad = n => String(n).padStart(2,'0');
const load = name => { try { return JSON.parse(localStorage.getItem(name)); } catch { return null; } };
const store = (name,data) => { try { localStorage.setItem(name,JSON.stringify(data)); } catch {} };
const coord = ([x,y])=>String.fromCharCode(65+x)+(y+1);
const copy = board => board.map(side=>side.slice());
const timer = new PlayTimer();
const gameSave = load(key) || {};
const records = gameSave.records || {};
let lang = load('gridroom.mystery.lang') === 1 ? 1 : 0;
const t = (de,en)=>lang ? en : de;
const beforeAfter = time => time ? t('Nachher','After') : t('Vorher','Before');
const difficulty = c => [t('Sehr leicht','Very easy'),t('Leicht','Easy'),t('Mittel','Medium'),t('Schwer','Hard')][c.difficulty-(blackout?1:0)];
const entry = new URL(location.href);
let api, art, manor, id, c, board, selected, time, history, hints, errors, solved, lines=true, replaying=false;
let noticeTimer;
let currentClue = 0;
function isValid(data){
  return Array.isArray(data) && data.length === c.solution.length && data.every(side =>
    Array.isArray(side) && side.length === c.names.length && side.every(x=>
      Number.isInteger(x) && x>=-1 && x<(blackout ? c.rooms.length : c.spots.length)));
}
function save(){
  records[id] = {board:copy(board), time, selected, history:history.slice(-48), hints, errors,
    ms:timer.read(), solved, best:records[id]?.best || 0};
  store(key,{id,records});
}
function setMode(mode){
  root.dataset.theme=mode;
  const dark = mode==='dark';
  $('#theme').innerHTML=dark?
    '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>':
    '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.9 13A9 9 0 0 1 11 3.1a9 9 0 1 0 9.9 9.9Z"/></svg>';
  label($('#theme'),dark?t('Helles Design','Light mode'):t('Dunkles Design','Dark mode'));
}
function label(button,name){
  button.title=name;
  button.setAttribute('aria-label',name);
}
function openCase(index,restart=false){
  if(dialog.open)dialog.close();
  id=index;
  c=api.cases[id];
  currentClue=0;
  const r = !restart && records[id];
  board=isValid(r?.board)?copy(r.board):c.solution.map(row=>row.map(()=>-1));
  solved=!!r?.solved && correct();
  time=blackout && r?.time===1?1:0;
  selected=c.names[r?.selected]?r.selected:0;
  history=(r?.history || []).filter(h=>isValid(h.board));
  hints=r?.hints||0;
  errors=r?.errors||0;
  timer.load(r?.ms || 0, !solved);
  const u=new URL(location.href);
  if(u.searchParams.has('case')){
    u.searchParams.set('case',id+1);
    window.history.replaceState(null,'',u);
  }
  save();
  renderMain();
  if(restart || document.readyState==='complete')window.scrollTo(0,0);
}
function renderMain(){
  root.lang=t('de','en');
  root.classList.toggle('twoFloors',!!c.boxes);
  document.title=title+' · '+c.title[lang];
  $('nav').setAttribute('aria-label',t('Spielmenü','Game menu'));
  $('#cases').innerHTML=icon('folder')+'<span>'+t('Fälle','Cases')+'</span>'+icon('down');
  label($('#cases'),t('Fall wählen','Select case'));
  $('#lang').textContent=t('DE','EN');
  label($('#lang'),t('Switch to English','Auf Deutsch umstellen'));
  $('#help').innerHTML=icon('help');
  label($('#help'),t('Spielregeln','How to play'));
  setMode(root.dataset.theme);
  $('#undo').innerHTML=icon('undo');
  label($('#undo'),t('Rückgängig','Undo'));
  $('#reset').innerHTML=icon('reset');
  label($('#reset'),t('Neu starten','Restart'));
  $('#hint').innerHTML=icon('hint')+t('Tipp','Hint');
  $('#summary').innerHTML=`<div class="meta"><span class="stamp">${t('Fall','Case')} ${pad(id+1)}</span>
    <span class="level">${difficulty(c)}</span><span class="timer">${icon('watch')}<time></time></span></div>
    <h2>${c.title[lang]}</h2><p>${c.intro[lang]}</p>`;
  $('#goal').innerHTML=icon('search')+'<span>'+(blackout?
    t(`Wer war nach dem Stromausfall mit ${c.victim} im Raum?`,`Who was in the room with ${c.victim} after the blackout?`):
    t(`Wer sah ${c.victim}, ohne selbst gesehen zu werden?`,`Who saw ${c.victim} without being seen?`))+'</span>';
  $('#players').setAttribute('aria-label',t('Verdächtige','Suspects'));
  $('#fieldNote').innerHTML=icon('book')+'<span>'+shortRules()+'</span>';
  $('#fieldNote').hidden=blackout && c.difficulty!==1 && !c.boxes;
  label($('#previous'),t('Voriger Hinweis','Previous clue'));
  label($('#following'),t('Nächster Hinweis','Next clue'));
  $('#map').setAttribute('aria-label',t('Tatort','Crime scene'));
  tick();
  render();
}
function shortRules(){
  if(c.boxes)return t('Jeder Gast darf bleiben, durch eine Tür gehen oder eine Treppe nehmen. Gleiche Buchstaben verbinden die Etagen. Die Exponate haben einen weißen Rand.',
    'Stay, use one door or take one staircase. Match the letters between floors. Each exhibit has a white outline.');
  if(blackout)return t('Jeder Gast bleibt im Raum oder geht durch eine Tür. Pro Raum sind zwei Personen erlaubt. '+c.victim+' war vorher allein.',
    'Each guest stays put or moves through one door. A room holds up to two people. '+c.victim+' started alone.');
  if(c.difficulty===1 && id<2)return t('Jeder Pfeil steht für eine Person und ihre Blickrichtung. Der Blick endet an der ersten Person oder Mauer.',
    'Each arrow marks a person and the direction they face. The first person or wall blocks their view.');
  return t('Personen und Mauern blockieren den Blick. Blaues Glas ist durchsichtig. Spiegel lenken den Blick um 90° ab.',
    'People and walls block sightlines. Blue glass is transparent. Mirrors turn a sightline by 90°.');
}
function tick(){
  if($('time'))$('time').textContent=timeText(timer.read()).padStart(5,'0');
}
function face(p){
  return portrait((p+id)%6,!!c.female[p]);
}
function player(p){
  const done=board[time][p]>=0;
  return `<button data-person="${p}" aria-pressed="${selected===p}" class="${done?'placed':''}" ${solved?'disabled':''}>
    <span class="avatar">${face(p)}${done?'<i>'+icon('check')+'</i>':''}</span>
    <b>${c.names[p]}</b></button>`;
}
const victim = ()=>`<span class="victim" title="${t('Opfer','Victim')} · ${c.victim}">${icon('skull')}<b>${c.victim}</b></span>`;
function token(p){
  return `<span class="token" data-token="${p}">${face(p)}<b>${c.names[p][0]}</b></span>`;
}
function makeRoom(key,i,extra={}){
  const name=api.roomNames[key][lang];
  const people=c.names.map((_,p)=>p).filter(p=>board[time][p]===i);
  const target=i===c.target;
  const inRoom=people.map(p=>c.names[p]);
  if(target)inRoom.push(c.victim);
  const desc=[name,extra.details,...inRoom].filter(Boolean).join(', ');
  const attrs=extra.style ? `style="${extra.style}" title="${desc}"` : '';
  return `<button class="room ${target?'crime':''}" data-loc="${i}" aria-label="${desc}" ${attrs} ${solved?'disabled':''}>
    ${art(key,c.rooms.length===6,c.boxes?.[i])}
    <span class="roomName">${name}${extra.stair||''}</span>
    <span class="occupants">${extra.item||''}${target?victim():''}${people.map(token).join('')}${inRoom.length<2 && (!target || time) && !solved?'<span class="blank">'+icon('plus')+'</span>':''}</span>
  </button>`;
}
function house(){
  if(c.boxes)return manor.render(c,lang,makeRoom);
  const cols=c.rooms.length/2;
  const doors=c.doors.map(([a,b])=>{
    const v=Math.abs(a-b)===1;
    const x=(a%cols+b%cols+1)*50/cols, y=v?(a<cols?25:75):50;
    return `<i class="door ${v?'vertical':''}" style="left:${x}%;top:${y}%"></i>`;
  }).join('');
  return `<div class="house cols${cols}" style="--cols:${cols}">${c.rooms.map((key,i)=>makeRoom(key,i)).join('')}${doors}</div>`;
}
function linesOfSight(){
  return `<svg class="rays" viewBox="0 0 ${c.size*100} ${c.size*100}" aria-hidden="true">${c.spots.map((_,i)=>{
    const {path}=api.trace(c,i);
    let points=path.map(([x,y])=>[x*100+50,y*100+50]);
    if(path.length>1){
      const [x,y]=path.at(-1), [u,v]=path.at(-2);
      if(c.tiles[y][x]==='#')points[points.length-1]=[x*100+50+(u-x)*43,y*100+50+(v-y)*43];
    }
    const coords=points.map(pair=>pair.join(',')).join(' ');
    return `<g data-ray="${i}"><polyline points="${coords}" class="glow"/><polyline pathLength="1" class="beam" points="${coords}"/></g>`;
  }).join('')}</svg>`;
}
function cell(tile,x,y){
  const i=c.spots.findIndex(([a,b])=>x===a&&y===b);
  if(i>=0){
    const p=board[0].indexOf(i), dir=c.spots[i][2];
    const word={N:t('oben','up'),S:t('unten','down'),E:t('rechts','right'),W:t('links','left')}[dir];
    const desc=[coord([x,y]),word,c.names[p]].filter(Boolean).join(', ');
    return `<button class="spot ${dir}" data-loc="${i}" title="${desc}" aria-label="${desc}" ${solved?'disabled':''}>
      ${p<0?'<span class="blank">'+icon('plus')+'</span>':token(p)}
      <span class="pointer"><svg viewBox="0 0 30 18" aria-hidden="true"><path d="m2 16 13-14 13 14-13-4Z" stroke="#142935" stroke-width="3.5" stroke-linejoin="round" fill="#ffda71"/></svg></span>
    </button>`;
  }
  if(x===c.target[0]&&y===c.target[1])return '<div class="target">'+victim()+'</div>';
  if(tile==='#')return '<div class="wall"></div>';
  if(tile==='w')return '<div class="glass"></div>';
  if(tile!=='.')return `<div class="mirror ${tile==='/'?'slash':''}"></div>`;
  return '<div></div>';
}
function gallery(){
  return `<div class="gallery" style="--n:${c.size}">
    <div class="columns">${c.tiles.map((_,i)=>'<span>'+String.fromCharCode(65+i)+'</span>').join('')}</div>
    <div class="rows">${c.tiles.map((_,i)=>'<span>'+(i+1)+'</span>').join('')}</div>
    <div class="tiles">${c.tiles.map((row,y)=>[...row].map((tile,x)=>cell(tile,x,y)).join('')).join('')}
    ${(lines||replaying)?linesOfSight():''}</div>
  </div>`;
}
function renderView(){
  const count=t=>board[t].filter(v=>v>=0).length+' / '+c.names.length;
  if(blackout){
    $('#view').innerHTML=[0,1].map(side=>`<button data-time="${side}" aria-pressed="${side===time}">${beforeAfter(side)}<small>${count(side)}</small></button>`).join('<i>'+icon('bolt')+'</i>');
  }else{
    $('#view').innerHTML=`<span>${t('Tatort','Crime scene')} <small>${count(0)}</small></span><button id="sight" aria-pressed="${lines}">${icon('eye')}${t('Sichtlinien','Sightlines')}<i></i></button>`;
  }
}
function checkList(){
  const tests=c.clues.map(clue=>clue.test(board));
  const parts=c.clues.map((clue,i)=>{
    const result=tests[i];
    const mark=result===null?'':result?'ok':'wrong';
    const words=clue.text[lang].replace(new RegExp('(^|[\\s,])('+c.names.join('|')+')(?=[\\s,.]|$)','gu'),'$1<b>$2</b>');
    return `<li class="${mark}"><i aria-label="${mark?t(result?'Erfüllt':'Widerspruch',result?'Met':'Conflict'):t('Offen','Open')}">${mark?icon(result?'check':'close'):''}</i><span>${words}</span></li>`;
  }).join('');
  $('#evidence').innerHTML=`<h3>${t('Hinweise','Clues')}<span>${tests.filter(Boolean).length} / ${tests.length}</span></h3><ul>${parts}</ul>`;
  // Keep the clue being used within reach on narrow screens.
  if(tests[currentClue]===true){
    const pending=tests.findIndex(v=>v!==true);
    if(pending>=0)currentClue=pending;
  }
  if(tests.includes(false))currentClue=tests.indexOf(false);
  updateClue();
}
function updateClue(){
  const list=document.querySelectorAll('#evidence li');
  const item=list[currentClue];
  $('#clueNow').innerHTML='<small>'+t('Hinweis ','Clue ')+(currentClue+1)+' / '+list.length+'</small>'+item.querySelector('span').outerHTML;
  $('#clueNow').className=item.className;
}
function issues(){
  return blackout?api.violations(c,board,lang):[];
}
const complete=()=>!board.some(row=>row.includes(-1));
const correct=()=>board.every((row,i)=>row.every((v,p)=>v===c.solution[i][p]));
function guide(){
  const problems=issues();
  if(solved)return t('Fall gelöst. Du kannst dir den Ablauf noch einmal ansehen.','Case closed. Replay the scene to see what happened.');
  if(problems.length)return problems[0];
  if(complete())return correct()?t('Alle Hinweise passen. Wer war es?','All clues match. Who did it?'):
    t('Prüfe die rot markierten Hinweise.','Check the clues marked in red.');
  if(!board[time].includes(-1))return t('Wechsle zu „'+beforeAfter(1-time)+'“.','Switch to “'+beforeAfter(1-time)+'”.');
  const name='<b>'+c.names[selected]+'</b>';
  if(c.boxes)return t(`Tippe für ${name} auf den Raumnamen oder das Plus.`,`Tap a room name or plus sign for ${name}.`);
  return blackout?t(`Tippe auf einen Raum für ${name}.`,`Tap a room for ${name}.`):t(`Wähle für ${name} ein Feld mit Pfeil.`,`Tap an arrow spot for ${name}.`);
}
function tell(msg,warning=false){
  clearTimeout(noticeTimer);
  const el=$('#guide');
  el.innerHTML=msg || guide();
  el.classList.toggle('warn',warning || (!msg && issues().length>0));
  if(msg)noticeTimer=setTimeout(()=>tell(),4800);
}
function render(){
  const active=document.activeElement;
  let focus;
  if(active?.matches(':focus-visible')){
    for(const k of ['loc','time','person'])if(active.dataset[k]!=null)focus=`[data-${k}="${active.dataset[k]}"]`;
    if(active.id==='sight')focus='#sight';
  }
  renderView();
  $('#map').innerHTML=blackout?house():gallery();
  $('#players').innerHTML=c.names.map((_,p)=>player(p)).join('');
  $('#undo').disabled=!history.length || solved;
  $('#hint').disabled=solved;
  $('#accuse').innerHTML=solved?icon('star')+t('Ergebnis','Results'):icon('search')+t('Anklagen','Accuse');
  checkList();
  tell();
  if(focus)$(focus)?.focus({preventScroll:true});
}
function snapshot(){
  history.push({time,selected,board:copy(board)});
  if(history.length>48)history.shift();
}
function place(loc){
  if(solved || replaying)return;
  const row=board[time], curr=row[selected];
  if(blackout && loc===c.target && time===0)return tell(t(c.victim+' war vorher allein.',c.victim+' was alone before the outage.'),true);
  if(curr!==loc && blackout && row.filter(v=>v===loc).length>=(loc===c.target?1:2)){
    return tell(t('Der Raum ist voll. Tippe auf eine Figur, um sie zu entfernen.','Room full. Tap a piece to remove it.'),true);
  }
  snapshot();
  const other=row.indexOf(loc);
  if(!blackout && other!==-1)row[other]=curr;
  row[selected]=curr===loc?-1:loc;
  if(row[selected]>=0){
    const next=row.indexOf(-1);
    if(next!==-1)selected=next;
  }
  save();
  render();
}
function phase(side){
  if(time!==side){
    time=side;
    if(board[time][selected]!==-1 && board[time].includes(-1))selected=board[time].indexOf(-1);
    render();
    save();
  }
}
function undo(){
  if(!history.length || solved)return;
  ({time,selected,board}=history.pop());
  save();
  render();
}
function hint(){
  if(solved)return;
  if(correct())return tell(blackout?t('Suche nachher beim Opfer.','Look at who was with the victim afterward.'):
    t('Folge den Blicken zum Opfer. Wen beobachtet niemand?','Trace the arrows to the victim. Who is unseen?'));
  let p,side;
  for(const s of (blackout?[time,1-time]:[0])){
    const wrong=board[s].findIndex((v,i)=>v!==-1 && v!==c.solution[s][i]);
    if(wrong!==-1){p=wrong;side=s;break;}
  }
  if(p==null){
    side=board[time].includes(-1)?time:1-time;
    p=board[side][selected]===-1?selected:board[side].indexOf(-1);
  }
  const i=c.solution[side][p];
  time=side;
  selected=p;
  hints++;
  save();
  render();
  const place=blackout?api.roomNames[c.rooms[i]][lang]+(c.boxes?' · '+manor.roomDetails(c,i,lang):''):coord(c.spots[i]);
  tell(`${blackout?beforeAfter(side)+' · ':''}<b>${c.names[p]}</b> → ${place}`);
  $(`[data-loc="${i}"]`).classList.add('flash');
}

function modal(heading,html){
  dialog.innerHTML=`<button class="dismiss" data-action="close" aria-label="${t('Schließen','Close')}">${icon('close')}</button>
    <h2 id="modalTitle">${heading}</h2>${html}`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function casesMenu(level=c.difficulty){
  const total=api.cases.filter((_,i)=>records[i]?.best).length;
  const filter=blackout?`<div class="levels" role="group" aria-label="${t('Schwierigkeitsgrad','Difficulty')}">${[1,2,3,4].map(d=>{
    const solved=api.cases.filter((item,i)=>item.difficulty===d && records[i]?.best).length;
    const count=api.cases.filter(item=>item.difficulty===d).length;
    return `<button data-level="${d}" aria-pressed="${d===level}">${difficulty({difficulty:d})}<small>${solved} / ${count}</small></button>`;
  }).join('')}</div>`:'';
  modal(t('Fall wählen','Choose a case'),`<p>${total} / ${api.cases.length} ${t('gelöst','solved')}</p>${filter}<div class="caseList">${api.cases.map((item,i)=>{
    if(blackout && item.difficulty!==level)return '';
    const best=records[i]?.best;
    return `<button data-case="${i}" aria-current="${id===i}"><strong>${pad(i+1)}</strong>
      <span>${item.title[lang]}</span><small>${best?'★'.repeat(best):difficulty(item)}</small></button>`;
  }).join('')}</div>`);
}
function help(){
  const rules=blackout?[
    t('Wähle ein Porträt und dann einen Raum. Trage alle Gäste zuerst unter „Vorher“ und dann unter „Nachher“ ein. Du kannst jederzeit wechseln.',
      'Choose a portrait and then a room. Place everyone both before and after the blackout. You can switch views at any time.'),
    t('Pro Raum sind höchstens zwei Personen erlaubt. Das Opfer zählt mit. Es bleibt im selben Raum und ist vorher allein.',
      'Each room holds up to two people, including the victim. The victim stays in the same room and starts out alone.'),
    ...(c.boxes ? [
      t('Im Dunkeln darf jeder Gast bleiben, durch eine helle Tür gehen oder eine Treppe nehmen. Treppe A führt zu A, B zu B. Eine Treppe zählt als ganzer Zug und ist keine Tür.',
        'Each guest may stay, go through a light doorway or take one staircase. A leads to A, B to B. Stairs use the entire move and do not count as doors.'),
      t('In jedem Raum zählt nur das farbige Exponat mit weißem Rand. In der Raumübersicht findest du Farben, Türen und Treppen. Bei Angaben zur Zahl der Gäste zählt das Opfer nicht mit.',
        'Only the colored object outlined in white counts as an exhibit. The room guide lists colors, doors and stairs. Guest counts exclude the victim.')
    ] : [t('Im Dunkeln bleiben die Gäste stehen oder gehen durch genau eine Tür. Die hellen Lücken in den Wänden zeigen die offenen Türen.',
      'Each guest stays put or goes through one door during the blackout. Light gaps in the walls mark open doors.')]),
    t('Wer nach dem Stromausfall beim Opfer war, hat den Mord begangen.','The person who ended up with the victim committed the murder.')
  ]:[
    t('Wähle ein Porträt und dann einen Platz mit Pfeil. Jede Person blickt geradeaus in Pfeilrichtung.',
      'Choose a portrait and then an arrow spot. Each person looks straight ahead along the arrow.'),
    t('Der Blick endet an der ersten Person oder einer dunklen Mauer. Jeder Pfeil ist eine Person, auch wenn du ihren Namen noch nicht kennst.',
      'A sightline ends at the first person or dark wall. Every arrow represents a person, even before you know their name.'),
    t('Durch blaues Glas geht der Blick geradeaus weiter. Schräge Spiegel lenken ihn um 90° ab. Du kannst die Sichtlinien ein- und ausblenden.',
      'Blue glass is transparent. Angled mirrors turn the line of sight by 90°. You can switch sightlines on and off.'),
    t('Gesucht ist die Person, die das Opfer sah und von niemandem gesehen wurde.','Find the person who saw the victim without being seen by anyone.')
  ];
  modal(t('Spielregeln','How to play'),`<ol>${rules.map(r=>'<li>'+r+'</li>').join('')}</ol>
    <p>${t('Tippe auf eine Figur auf dem Plan, um sie zu entfernen. Grüne Haken bestätigen einzelne Hinweise. Rot zeigt einen Widerspruch.',
      'Tap a placed piece to remove it. A green check confirms a clue. Red means a conflict.')}</p>
    <p>${t('Ohne Tipp und ohne falsche Anklage gibt es drei Sterne. Jeder Tipp und jede falsche Anklage kostet einen Stern. Ein Stern bleibt dir immer.',
      'Earn three stars without hints or wrong accusations. Each costs one star, down to a minimum of one.')}</p>
    <button class="primary" data-action="close">${t('Weiterspielen','Continue')}</button>`);
}
function accuse(){
  if(solved)return result();
  if(!complete()){
    const s=board.findIndex(side=>side.includes(-1));
    time=s;
    selected=board[s].indexOf(-1);
    save();
    render();
    return tell(blackout?t('Trage zuerst alle Gäste für beide Zeitpunkte ein.','Place everyone before and after the blackout first.'):
      t('Ordne zuerst allen Pfeilen eine Person zu.','Assign a person to every arrow first.'),true);
  }
  if(!correct())return tell(issues()[0]||t('Prüfe die rot markierten Hinweise.','Check the clues marked in red.'),true);
  modal(t('Wer war es?','Who did it?'),`<p>${$('#goal span').textContent}</p>
    <div class="suspects">${c.names.map((name,p)=>`<button data-blame="${p}">${face(p)}${name}</button>`).join('')}</div>
    <p class="mistake" role="alert"></p>`);
}
function blame(p){
  if(p!==c.killer){
    errors++;
    save();
    $(`[data-blame="${p}"]`).disabled=true;
    $('.mistake').textContent=blackout?t(c.names[p]+' war nachher nicht beim Opfer.',c.names[p]+' did not end up with the victim.'):
      t('Prüfe, wer das Opfer sah und dabei unbeobachtet blieb.','Check who saw the victim and went unseen.');
    return;
  }
  solved=true;
  timer.set(false);
  records[id].best=Math.max(stars(),records[id].best);
  save();
  tick();
  replay();
}
function stars(){return Math.max(1,3-hints-errors);}
const pause = delay=>new Promise(resolve=>setTimeout(resolve,delay));
async function replay(){
  dialog.close();
  replaying=true;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('main').inert=true;
  $('header').inert=true;
  const stage=$('.scene');
  stage.scrollIntoView({block:'nearest'});
  time=0;
  render();
  const map=$('#map');
  const actor=p=>$(`[data-token="${p}"]`);
  if(!reduce){
    if(blackout){
      tell(t('Kurz vor dem Stromausfall …','Just before the lights went out…'));
      await pause(900);
      const old=c.names.map((_,p)=>actor(p).getBoundingClientRect());
      time=1;
      render();
      tell(t('Eine Minute im Dunkeln …','One minute in the dark…'));
      map.animate([{filter:'brightness(1)'},{filter:'brightness(.52)'},{filter:'brightness(.52)'},{filter:'brightness(1)'}],{duration:c.boxes?1930:1420});
      c.names.forEach((_,p)=>{
        const el=actor(p), now=el.getBoundingClientRect();
        if(c.boxes)return manor.motion(c,p,el,old[p]);
        el.animate([{transform:`translate(${old[p].x-now.x}px,${old[p].y-now.y}px)`},{transform:'translate(0,0)'}],
          {duration:1250,easing:'ease-in-out'});
      });
      await pause(c.boxes?2000:1500);
    }else{
      tell(t('Die Blicke der Gäste …','Follow the guests’ sightlines…'));
      const rays=[...document.querySelectorAll('[data-ray]')];
      const last=c.solution[0][c.killer];
      rays.forEach((el,i)=>{
        const delay=i===last?c.names.length*210:i*210;
        el.animate([{opacity:0},{opacity:1}],{delay,duration:450,fill:'backwards'});
        el.querySelector('.beam').animate([{strokeDasharray:'0 1'},{strokeDasharray:'1 0'}],{delay,duration:600});
      });
      await pause(c.names.length*210+600);
    }
    actor(c.killer).classList.add('caught');
    tell(c.names[c.killer]+' · '+t('Fall gelöst','Case closed'));
    await pause(950);
  }
  time=blackout?1:0;
  replaying=false;
  $('main').inert=false;
  $('header').inert=false;
  render();
  save();
  result();
}
function result(){
  const name=c.names[c.killer], next=api.cases.findIndex((_,i)=>i>id && !records[i]?.best);
  const reason=blackout?t(`${name} war nach dem Stromausfall als einzige Person bei ${c.victim}.`,
    `${name} was the only person with ${c.victim} after the blackout.`):
    t(`${name} sah ${c.victim} von ${coord(c.spots[c.solution[0][c.killer]])} aus. Niemand sah ${name}.`,
      `${name} saw ${c.victim} from ${coord(c.spots[c.solution[0][c.killer]])}. Nobody saw ${name}.`);
  modal(t('Fall gelöst!','Case closed!'),`<div class="outcome">
    <div class="stars">${[1,2,3].map(n=>n<=stars()?'★':'☆').join('')}</div>
    ${face(c.killer)}<p>${reason}</p>
    <p class="totals">${timeText(timer.read())} · ${t('Tipps','Hints')} ${hints} · ${t('Fehlversuche','Mistakes')} ${errors}</p>
    <button class="primary" ${next>=0?`data-case="${next}"`:'data-action="list"'}>${next>=0?t('Nächster Fall','Next case'):t('Alle Fälle','All cases')}${icon('next')}</button>
    <div class="row"><button data-action="replay">${icon('play')}${t('Ablauf','Replay')}</button>
    <button data-action="share">${icon('share')}${t('Teilen','Share')}</button></div><div role="status" id="shareStatus"></div></div>`);
}
async function share(){
  const link=new URL('./',location.href);
  link.searchParams.set('case',id+1);
  const text=[title+' · '+t('Fall ','Case ')+pad(id+1)+' · '+c.title[lang],
    '⭐'.repeat(stars())+'☆'.repeat(3-stars()),$('.totals').textContent,link.href].join('\n');
  try{if(navigator.share){await navigator.share({text});return;}}catch(e){if(e.name==='AbortError')return;}
  const status=$('#shareStatus');
  try{
    await navigator.clipboard.writeText(text);
    status.textContent=t('Ergebnis und Link kopiert.','Result and link copied.');
  }catch{
    status.innerHTML='<textarea readonly rows="4"></textarea>';
    status.firstChild.value=text;
    status.firstChild.select();
  }
}
function restart(){
  if(!board.flat().some(v=>v>=0) && !history.length && !hints)return;
  modal(t('Fall neu starten?','Restart case?'),`<p>${t('Die aktuelle Anordnung wird gelöscht. Dein bestes Ergebnis bleibt gespeichert.',
    'Your current placements will be cleared. Your best score will be kept.')}</p>
    <div class="row"><button data-action="close">${t('Abbrechen','Cancel')}</button><button class="primary" data-action="reset">${t('Neu starten','Restart')}</button></div>`);
}
export function start(game,roomArt,building){
  api=game;
  art=roomArt;
  manor=building;
  $('header').insertAdjacentHTML('afterbegin',night(blackout));
  $('.scene').insertAdjacentHTML('beforeend',`<div class="strip"><button id="previous">${icon('next')}</button><button id="clueNow"></button><button id="following">${icon('next')}</button></div>`);
  $('#goal').insertAdjacentHTML('afterend','<button id="fieldNote"></button>');
  $('#fieldNote').onclick=help;
  for(const [selector,step] of [['#previous',-1],['#following',1]]){
    $(selector).onclick=()=>{currentClue=(currentClue+c.clues.length+step)%c.clues.length;updateClue();};
  }
  $('#clueNow').onclick=()=>$('.file').scrollIntoView({block:'start'});
  for(const node of ['#players','#map'])$(node).setAttribute('role','group');
  const handlers={
    cases:()=>casesMenu(),lang:()=>{lang=1-lang;store('gridroom.mystery.lang',lang);renderMain();},
    theme:()=>{setMode(root.dataset.theme==='dark'?'light':'dark');store('gridroom.mystery.theme',root.dataset.theme);},
    help,undo,reset:restart,hint,accuse
  };
  Object.entries(handlers).forEach(([name,action])=>$('#'+name).onclick=action);
  $('#players').onclick=e=>{
    const button=e.target.closest('[data-person]');
    if(!button || solved)return;
    selected=+button.dataset.person;
    save();
    render();
  };
  $('#map').onclick=e=>{
    if(e.target.closest('#directory')){
      return modal(t('Raumübersicht','Room guide'),manor.directory(c,api.roomNames,lang));
    }
    const button=e.target.closest('[data-loc]');
    if(!button || solved)return;
    const piece=e.target.closest('[data-token]');
    if(piece){
      snapshot();
      selected=+piece.dataset.token;
      board[time][selected]=-1;
      save();
      render();
    }else place(+button.dataset.loc);
  };
  $('#view').onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    if(button.id==='sight'){lines=!lines;render();}
    else phase(+button.dataset.time);
  };
  const actions={close:()=>dialog.close(),replay,share,reset:()=>openCase(id,true),list:casesMenu};
  dialog.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.level!=null){
      casesMenu(+b.dataset.level);
      $(`[data-level="${b.dataset.level}"]`).focus({preventScroll:true});
    }
    else if(b.dataset.case!=null)openCase(+b.dataset.case);
    else if(b.dataset.blame!=null)blame(+b.dataset.blame);
    else actions[b.dataset.action]?.();
  };
  document.addEventListener('keydown',e=>{
    if(replaying||dialog.open)return;
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='z'){
      e.preventDefault();undo();
    }
  });
  setMode(load('gridroom.mystery.theme')==='light'?'light':'dark');
  timer.watch(save);
  const slot=Number(entry.searchParams.get('case'))-1;
  openCase(api.cases[slot]?slot:api.cases[gameSave.id]?gameSave.id:0);
  setInterval(tick,500);
}
