import {alphabet, names, mask, normalize, dictionary, evaluate, solve, suggest, starsFor} from './engine.js?v=2';
import {sticker} from './art.js';
import {PlayTimer, timeText, counted, shareIcon, shareResult} from '../puzzle-ui/results.js';

const $ = id => document.getElementById(id);
const icon = name => '<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const storageKey = 'alphabet-economy.v1';
const timer = new PlayTimer();
const levels = {4:'Classic',5:'Tricky',6:'Expert'};
const modal = $('modal');
let boards, dict, state, report, audio;
let history = [];
const board = () => boards[state.index];
const category = i => names[board().ids[i]];
const group = i => dict[board().ids[i]];
const indexOK = (i, n) => Number.isInteger(i) && i >= 0 && i < n;

function reset(index) {
  Object.assign(state,{index, entries:boards[index].ids.map(()=>''), active:0, hints:0, lists:0, legacyHelp:false, ended:false});
  timer.load(0);
  history = [];
}
function save() {
  state.elapsedMs=timer.read();
  try { localStorage.setItem(storageKey,JSON.stringify({...state,history:history.slice(-80)})); }
  catch { /* The game can also run without persistent storage. */ }
}
function restore() {
  state = {sound:true,layout:'abc',best:{},seen:[0]};
  reset(0);
  let old;
  try { old=JSON.parse(localStorage.getItem(storageKey)); } catch {}
  if (!old || !indexOK(old.index,boards.length)) return;
  const ids = boards[old.index].ids;
  const safe = s => s && indexOK(s.active,ids.length) && Array.isArray(s.entries)
    && s.entries.length === ids.length && s.entries.every(w=>typeof w==='string' && /^[A-Z]*$/.test(w))
    && mask(s.entries.join(''))>=0;
  if (!safe(old)) return;
  state.sound = old.sound!==false;
  state.layout = old.layout==='qwerty'?'qwerty':'abc';
  state.index = old.index;
  state.active = old.active;
  state.entries = old.entries;
  state.hints=Number.isSafeInteger(old.hints)&&old.hints>=0?old.hints:0;
  state.lists=Number.isSafeInteger(old.lists)&&old.lists>=0?old.lists:0;
  state.legacyHelp=!!(old.legacyHelp || old.assisted);
  state.ended = !!old.ended && evaluate(dict,ids,state.entries).valid.every(Boolean);
  timer.load(old.elapsedMs,!state.ended);
  if (Array.isArray(old.history)) history=old.history.filter(safe).slice(-80);
  if (Array.isArray(old.seen)) state.seen=old.seen.filter(i=>indexOK(i,boards.length));
  boards.forEach(({target},i)=>{
    const score=old.best?.[i];
    if (Number.isInteger(score?.left) && score.left>=0 && score.left<=target)
      state.best[i]={left:score.left,stars:[1,2,3].includes(score.stars)?score.stars:score.solo?3:2};
  });
}
function tone(notes, duration=.11) {
  if (!state.sound) return;
  try {
    audio ??= new (window.AudioContext||window.webkitAudioContext)();
    if (audio.state==='suspended') audio.resume().catch(()=>{});
    notes.forEach((hz,i)=>{
      const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.085;
      osc.type='sine';
      osc.frequency.setValueAtTime(hz,t);
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(.055,t+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
      osc.connect(gain);gain.connect(audio.destination);
      osc.start(t);osc.stop(t+duration+.01);
    });
  } catch { /* Sound is optional. */ }
}
function soundIcon() {
  $('sound').innerHTML=icon(state.sound?'sound':'mute');
  $('sound').title=state.sound?'Mute sounds':'Enable sounds';
  $('sound').setAttribute('aria-label',$('sound').title);
}
function message(text='',type='') {
  $('message').textContent=text;
  $('message').className=type;
  $('board').dataset.feedback=type;
}
function animate(el,name) {
  el.classList.remove(name);
  void el.offsetWidth;
  el.classList.add(name);
}
function stars(n) {
  return '<span class="stars" role="img" aria-label="'+n+' of 3 stars">'+
    [1,2,3].map(i=>'<svg aria-hidden="true" class="'+(i>n?'empty':'')+'"><use href="#i-star"/></svg>').join('')+'</span>';
}
function updateRating() {
  const n=starsFor(state);
  $('rating').innerHTML=stars(n);
  $('rating').title=state.ended?counted(n,'star')+' earned':counted(n,'star')+' available. Finish without help for all three.';
  $('actions').classList.toggle('noCost',n===1||state.ended);
  const cost=n>1?' Costs one star.':'';
  $('words').title='Open the word list.'+cost;
  $('hint').title='Get a hint.'+cost;
}
function recordHelp(type) {
  const before=starsFor(state);
  state[type]++;
  const after=starsFor(state);
  updateRating();
  save();
  return '<div class="helpCost">'+stars(after)+'<span>'+
    (before>after?'One star spent. ':'')+counted(after,'star')+' left.</span></div>';
}
function reject(text,invalid=false) {
  const row=$('rows').children[state.active];
  if (invalid) row.classList.add('invalid');
  animate(row,'shake');
  message(text,'error');
  tone([190],.09);
}
function draw() {
  const {ids}=board(),{entries,active,ended}=state;
  report=evaluate(dict,ids,entries);
  const {owners,valid,count,left}=report,ready=count===ids.length;
  $('board').dataset.size=ids.length;
  updateRating();
  $('count').textContent=count+' / '+ids.length;
  $('progress').innerHTML=valid.map(ok=>'<i class="'+(ok?'done':'')+'"></i>').join('');
  $('rows').innerHTML=ids.map((id,i)=>{
    const w=entries[i],chosen=i===active && !ended;
    const style=w ? (w.length>7?'short':'') : chosen?'placeholder':'line';
    const title=names[id]+(w?', '+w+(valid[i]?', accepted':', unfinished'):', empty');
    return '<div class="row '+(chosen?'active ':'')+(valid[i]?'accepted good':'')+'">'+
      '<button class="cat" data-select="'+i+'" aria-pressed="'+chosen+'" aria-label="'+title+'">'+
      sticker(id)+'<span class="label">'+names[id]+'</span>'+
      '<span class="entry '+style+'">'+(w||(chosen?'Type a word':''))+'</span>'+
      (valid[i]?'<span class="check">'+icon('ok')+'</span>':!w?'<span class="tick">'+icon('pencil')+'</span>':'')+
      '</button>'+(w&&!ended?'<button class="clear" data-clear="'+i+'" aria-label="Clear '+names[id]+'">'+icon('clear')+'</button>':'')+
      '</div>';
  }).join('');
  $('remaining').textContent=left;
  $('unit').textContent=left===1?'letter left':'letters left';
  for (const c of alphabet) {
    const button=$('letter'+c),owner=owners.get(c);
    button.className='key'+(owner!==undefined?' spent':'')+(owner===active&&!ended?' paid':'');
    button.setAttribute('aria-label',c+(owner!==undefined?', used in '+entries[owner]:''));
    button.disabled=ended;
  }
  $('enter').classList.toggle('ready',ready);
  $('enter').classList.toggle('advance',valid[active]&&!ready);
  $('board').classList.toggle('complete',ready);
  $('enter').innerHTML=icon('ok')+'<span>'+(ended?'Results':ready?'Finish':'Enter')+'</span>';
  $('enter').setAttribute('aria-label',ended?'Results':ready?'Finish':'Enter');
  $('erase').disabled=ended;
  $('undo').disabled=ended||history.length===0;
  $('hint').disabled=ended;
  $('words').disabled=ended;
  if (ended) message('Board complete. Choose New game for another round.','success');
  else if (ready) message('All words fit! Press Enter to finish.','success');
  else if (valid[active]) message('Word accepted. Press Enter to move on.','success');
  else message();
  save();
}
function select(i) {
  if(state.ended) return results();
  state.active=i;
  draw();
}
function edit(i,word,clear=[]) {
  if (state.ended) return;
  const entries=state.entries.slice();
  clear.forEach(j=>{entries[j]=''});
  entries[i]=word;
  if(mask(entries.join(''))<0) return reject('One of these letters is already in use.');
  history.push({entries:state.entries,active:state.active});
  if (history.length>80) history.shift();
  state.entries=entries;
  state.active=i;
  draw();
  if(report.valid[i]) {
    tone([523,784]);
    animate($('rows').children[i].querySelector('.sticker'),'bounce');
  } else tone([word?385:285],.055);
}
function undo() {
  if (!history.length || state.ended) return;
  const last=history.pop();
  state.entries=last.entries;
  state.active=last.active;
  draw();
  tone([305],.065);
}
function press(key) {
  if(state.ended) { if(key==='Enter') results(); return; }
  const i=state.active,entry=state.entries[i],n=state.entries.length;
  if (key==='Backspace') {
    if(entry) edit(i,entry.slice(0,-1));
    else message('Select a word to edit it.');
  } else if (key==='Enter') {
    if (report.count===n) return finish();
    if (!entry) return reject('Type a word for '+category(i)+'.');
    if (!report.valid[i]) return reject('Try another '+category(i).toLowerCase()+' or check the word list.',true);
    for(let j=1;j<n;j++) {
      const next=(i+j)%n;
      if(!report.valid[next]) return select(next);
    }
  } else if (/^[A-Z]$/.test(key)) {
    const owner=report.owners.get(key);
    if(owner!==undefined) {
      const text=owner===i?key+' is already in this word.':key+' is in '+state.entries[owner]+'. Edit '+category(owner)+' to free it.';
      return reject(text);
    }
    const maxLength=group(i).max;
    if(entry.length>=maxLength) return reject(category(i)+' has a limit of '+maxLength+' letters.');
    edit(i,entry+key);
  }
}
function popup(heading,html) {
  $('modalHeading').textContent=heading;
  $('content').innerHTML=html;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
function help() {
  popup('How to play',
    '<p>Fill every category from the same bank of 26 letters. Each letter can appear just once, even within a word.</p>'+
    '<p class="sample">If your animal is <b>CAT</b>, you can use <b>RED</b> for a colour. You can’t use <b>TAN</b> because you already spent T and A.</p>'+
    '<p>Tap a category, then type or tap the letter keys. A tick means the word fits. Press Enter to move on. Clear a word or use Backspace to get letters back.</p>'+
    '<p>Use the keyboard button beside Letter bank to switch between <b>A–Z</b> and <b>QWERTY</b>.</p>'+
    '<p><b>Score one point per unused letter.</b> Finish when all words fit, or keep editing to raise your score.</p>'+
    '<p><b>Earn three stars</b> by completing the board without help. Opening Word list or Hint costs one star each time, even if you close it straight away. You always keep one star for finishing.</p>'+
    '<p class="muted">The game checks a curated English word list. Leave out spaces, accents and punctuation. Some common abbreviations count.</p>'+
    '<button id="gotIt" class="btn green">Got it</button>');
  $('gotIt').onclick=()=>modal.close();
}
function newRound(size) {
  const all=boards.map((b,i)=>i).filter(i=>boards[i].ids.length===size && i!==state.index);
  let pool=all.filter(i=>!state.seen.includes(i));
  if(!pool.length) {
    state.seen=state.seen.filter(i=>boards[i].ids.length!==size || i===state.index);
    pool=all;
  }
  const index=pool[Math.floor(Math.random()*pool.length)];
  state.seen.push(index);
  reset(index);
  modal.close();draw();tone([440,554,659]);
}
function choose() {
  popup('New game','<p>How many categories do you want to play?</p><div class="choices">'+
    Object.entries(levels).map(([size,name])=>'<button data-size="'+size+'"><b>'+name+'</b><span>'+size+' categories</span></button>').join('')+
    '</div><p class="muted">'+(state.entries.some(Boolean)&&!state.ended?'Choosing a new board replaces your unfinished round.':'Each level has 150 boards. All of them can be solved.')+'</p>');
  $('content').querySelectorAll('[data-size]').forEach(btn=>{btn.onclick=()=>newRound(+btn.dataset.size)});
}
function stats() {
  const scores=Object.entries(state.best);
  const perfect=scores.filter(([i,s])=>s.left===boards[i].target).length;
  const solo=scores.filter(([,s])=>s.stars===3).length;
  const saved=scores.reduce((a,[,s])=>a+s.left,0);
  const card=(n,label)=>'<p><b>'+n+'</b>'+label+'</p>';
  popup('Your stats','<div class="statgrid">'+card(scores.length,'Boards solved')+card(saved,'Letters saved')+
    card(perfect,'Max points')+card(solo,'Three-star boards')+'</div><div class="sample">'+
    Object.entries(levels).map(([size,name])=>'<div class="summaryRow">'+name+'<b>'+
      scores.filter(([i])=>boards[i].ids.length===+size).length+' / 150</b></div>').join('')+
    '</div><p class="muted">Your best points and stars for each board are saved separately in this browser.</p>');
}
function wordList() {
  const i=state.active,spent=mask(state.entries.map((w,j)=>j===i?'':w).join(''));
  const all=[...group(i).valid].sort();
  const free=all.filter(w=>!(spent&mask(w)));
  popup(category(i)+' words',recordHelp('lists')+
    '<p class="muted">Pick a word to replace your entry. Grey words need letters spent elsewhere.</p>'+
    '<input type="search" id="search" placeholder="Search '+all.length+' words" aria-label="Search words" autocomplete="off" spellcheck="false">'+
    '<div id="wordsList"></div><p id="listInfo" class="muted" role="status"></p>');
  function filter() {
    const query=normalize($('search').value);
    const matches=all.filter(w=>w.includes(query));
    const a=matches.filter(w=>!(spent&mask(w))),b=matches.filter(w=>spent&mask(w));
    $('wordsList').innerHTML=a.concat(b).map(w=>'<button data-word="'+w+'" class="'+(spent&mask(w)?'unavailable':'')+'">'+w+'</button>').join('');
    $('wordsList').scrollTop=0;
    $('listInfo').textContent=matches.length?a.length+' of '+matches.length+' available'+(!free.length?'. Edit another word to free letters.':''):'No matching words in this category.';
  }
  $('search').oninput=filter;
  $('wordsList').onclick=e=>{
    const word=e.target.closest('button')?.dataset.word;
    if(!word) return;
    if(spent&mask(word)){
      const conflicts=[...word].filter(c=>spent&mask(c)).map(c=>c+' in '+state.entries[report.owners.get(c)]);
      $('listInfo').textContent='Already used '+conflicts.join(', ')+'.';return;
    }
    modal.close();
    if(word!==state.entries[i]) edit(i,word);
  };
  filter();
}
function hint() {
  const {entries,active}=state,{ids,target}=board();
  if(report.count===ids.length && report.left===target) {
    message('Perfect score! Press Enter to finish.','success');return;
  }
  const answer=suggest(dict,ids,entries,active);
  if (!answer) return message('No hint available for this board.');
  const changed=ids.map((_,j)=>j).filter(j=>entries[j]!==answer[j]);
  const needsSwap=changed.filter(j=>report.valid[j]);
  const choices=needsSwap.length?needsSwap:changed;
  const i=choices.includes(active)?active:choices[0];
  const word=answer[i];
  const conflicts=changed.filter(j=>j!==i && (mask(entries[j])&mask(word)));
  const intro=needsSwap.length?
    (report.count===ids.length?'To save more letters, try replacing ':'To finish this board, try replacing ')+'<b>'+entries[i]+'</b>. ':
    '';
  popup('Hint for '+category(i),recordHelp('hints')+'<p>'+intro+'Try a '+word.length+'-letter word starting with <b>'+word[0]+'</b>.</p>'+
    '<div class="sample" id="clue"><b>'+word[0]+' '+Array(word.length-1).fill('_').join(' ')+'</b></div>'+
    '<div id="warning" class="muted"></div><div class="fields"><button class="btn" id="try">Try it</button>'+
    '<button class="btn green" id="reveal">Show word</button></div>');
  $('try').onclick=()=>{modal.close();select(i)};
  $('reveal').onclick=()=>{
    $('clue').innerHTML='<b>'+word+'</b>';
    if(conflicts.length) $('warning').textContent='Using this word will also clear '+conflicts.map(j=>category(j)+' ('+entries[j]+')').join(' and ')+'. You can undo that move.';
    $('reveal').textContent=conflicts.length?'Use and clear':'Use word';
    $('reveal').onclick=()=>{modal.close();edit(i,word,conflicts)};
  };
}
function celebrate() {
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const palette=['#ffce58','#16946a','#fb92a5','#73c0f7','#aa94ff'];
  $('sprinkles').innerHTML=Array.from({length:64},(_,i)=>
    '<i style="--x:'+Math.random()*100+'%;--dx:'+(Math.random()*190-95)+'px;--delay:'+Math.random()*.48+'s;--color:'+palette[i%5]+'"></i>').join('');
  setTimeout(()=>$('sprinkles').replaceChildren(),2000);
}
function finish() {
  if(state.ended || report.count!==board().ids.length) return;
  timer.set(false);
  const prev=state.best[state.index];
  state.best[state.index]={left:Math.max(prev?.left||0,report.left),stars:Math.max(prev?.stars||0,starsFor(state))};
  state.ended=true;
  draw();results();celebrate();tone([523,659,784,1047],.3);
}
function results() {
  const {target,ids}=board(),score=report.left;
  const perfect=score===target;
  const n=starsFor(state),time=timeText(timer.read());
  const mode=levels[ids.length]+' · Board '+(state.index%150+1);
  const helpCounts=[counted(state.hints,'hint'),counted(state.lists,'word list view')].join(' · ');
  const assists=state.legacyHelp?'Earlier help used · '+helpCounts+' since update':helpCounts;
  const table=words=>words.map((w,i)=>'<div class="summaryRow"><span>'+category(i)+'</span><b>'+w+'</b></div>').join('');
  popup(perfect&&n===3?'Perfect score!':'Board complete!',
    '<div class="resultTop"><div class="resultLine">'+stars(n)+'<b>'+(n===3?'Solved unaided':'Solved with help')+'</b></div>'+
    '<p class="muted">'+mode+'</p>'+
    '<div class="resultLine totals"><b>'+score+'/'+target+' points</b><span>'+icon('clock')+time+'</span></div>'+
    '<p class="muted">'+assists+'</p></div>'+
    '<div class="sample" id="summary">'+table(state.entries)+'</div>'+
    (perfect?'':'<button id="best" class="solutionLink">Show best solution</button>')+
    '<button id="share" class="btn">'+shareIcon+'Share result</button>'+
    '<div id="shareStatus" role="status" class="muted"></div>'+
    '<div class="fields"><button id="retry" class="btn">Try again</button><button id="next" class="btn green">Next board</button></div>');
  $('share').onclick=()=>shareResult('Alphabet Economy',[
    mode+' · '+ids.length+'/'+ids.length+' words',
    '⭐'.repeat(n)+'☆'.repeat(3-n)+' · '+score+'/'+target+' points · '+time,
    assists
  ],$('shareStatus'));
  if(!perfect) {
    const best=solve(dict,ids);
    let showing=false;
    $('best').onclick=()=>{
      showing=!showing;
      $('summary').innerHTML=table(showing?best:state.entries);
      $('best').textContent=showing?'Show my words':'Show best solution';
    };
  }
  $('retry').onclick=()=>{modal.close();reset(state.index);draw()};
  $('next').onclick=()=>newRound(ids.length);
}
function arrangeKeys() {
  const qwerty=state.layout==='qwerty';
  const order=qwerty?'QWERTYUIOPASDFGHJKLZXCVBNM':alphabet;
  const next=qwerty?'A–Z':'QWERTY';
  const keys=$('keys');
  // Move the existing buttons, preserving spent letters, labels and the current draft.
  keys.append(...[...order].map(c=>$('letter'+c)),$('erase'),$('enter'));
  keys.dataset.layout=state.layout;
  keys.setAttribute('aria-label',(qwerty?'QWERTY':'A–Z')+' keyboard');
  $('layoutName').textContent=next;
  $('layout').title='Switch to '+next+' keyboard';
  $('layout').setAttribute('aria-label',$('layout').title);
}
function bind() {
  $('keys').innerHTML=[...alphabet].map(c=>'<button class="key" id="letter'+c+'" data-key="'+c+'">'+c+'</button>').join('')+
    '<button id="erase" class="key special" aria-label="Backspace" data-key="Backspace">'+icon('delete')+'</button>'+
    '<button id="enter" class="key special" data-key="Enter"></button>';
  arrangeKeys();
  $('layout').onclick=()=>{
    state.layout=state.layout==='qwerty'?'abc':'qwerty';
    arrangeKeys();
    save();
  };
  $('keys').onclick=e=>{
    const button=e.target.closest('button');
    if(button) press(button.dataset.key);
  };
  $('rows').onclick=e=>{
    const button=e.target.closest('button');
    if(!button) return;
    if(button.dataset.clear!==undefined) edit(+button.dataset.clear,'');
    else select(+button.dataset.select);
  };
  $('undo').onclick=undo;
  $('sound').onclick=()=>{state.sound=!state.sound;soundIcon();save();tone([520,720])};
  $('stats').onclick=stats;
  $('help').onclick=help;
  $('hint').onclick=hint;
  $('new').onclick=choose;
  $('words').onclick=wordList;
  $('close').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal) modal.close()};
  document.addEventListener('click',e=>{
    if(e.detail && !modal.open && e.target.closest('button')) e.target.closest('button').blur();
  },true);
  document.addEventListener('keydown',e=>{
    if(modal.open || e.isComposing || e.altKey) return;
    if(e.ctrlKey||e.metaKey){
      if(e.key.toLowerCase()==='z' && !e.shiftKey){e.preventDefault();undo();}
      return;
    }
    const key=e.key;
    if(key==='Enter' && e.target.closest('button'))return;
    if(key==='ArrowDown'||key==='ArrowUp') {
      if(state.ended) return;
      e.preventDefault();
      const n=state.entries.length;
      select((state.active+(key==='ArrowDown'?1:-1)+n)%n);
    } else if(key==='Enter'||key==='Backspace'||/^[a-zA-Z]$/.test(key)){
      e.preventDefault();
      if(e.repeat && key!=='Backspace') return;
      if(e.target.closest('button')) e.target.blur();
      press(key.length===1?key.toUpperCase():key);
    }
  });
}
async function load(path) {
  const r=await fetch(new URL(path,import.meta.url));
  if(!r.ok) throw new Error('Cannot open '+path);
  return r.json();
}
try {
  const [words,data]=await Promise.all([load('words.json'),load('boards.json')]);
  dict=dictionary(words);
  for(const g of Object.values(dict)) g.max=Math.max(...[...g.valid].map(w=>w.length));
  boards=data;
  timer.watch(save);
  restore();bind();soundIcon();draw();
  $('loading').hidden=true;
  $('board').hidden=false;
} catch(error) {
  console.error(error);
  $('loading').innerHTML='<p>The game couldn’t load the word lists.</p><br><button class="btn green" id="reload">Try again</button>';
  $('reload').onclick=()=>location.reload();
}
