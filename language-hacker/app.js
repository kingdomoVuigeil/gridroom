import {
  createRound, pool, clean, points, grade, languages, classic, levels, buildBank, dataFiles,
  preferredCode, initialPair, upgradeConfig, validConfig, accentKeys
} from './engine.js?v=3';
import {flag, labelFor, question, prompt, triplePrompt} from './languages.js?v=3';
import {landmark} from './landmarks.js?v=3';
import {PlayTimer, timeText, counted, shareIcon, shareTextResult} from '../puzzle-ui/results.js?v=2';

const $ = id => document.getElementById(id);
const preferred = preferredCode(navigator.languages || [navigator.language]);
const classicModes = {all:'Mixed · EN / DE / HU',trio:'Trio · EN + DE + HU'};
const modeName = ({languages:mode,primary})=>classicModes[mode]
  ? classicModes[mode]+' · '+languages[primary]
  : mode.split('-').map(code=>languages[code]).join(' → ');
const paired = config=>!Object.hasOwn(classicModes,config.languages);
const swapIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 8h17l-4-4M21 16H4l4 4"/></svg>';
const key = 'language-hacker.game.v1';
const timer = new PlayTimer();
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
let bank, state, round, context, accents='', unpersisted=false;
function useRound(config,words) {
 state.config=config;
 round=words;
 accents=accentKeys(pool(bank,config));
}
function restoreWords(config) {
 const byId=new Map(pool(bank,config).map(p=>[p.number,p]));
 return state.ids.map(id=>byId.get(id));
}
function swapPair(){
 const [first,second]=state.config.languages.split('-');
 if(!second)return;
 const config={...state.config,primary:second,languages:second+'-'+first};
 useRound(config,restoreWords(config));
 save();draw();
}

const initial=()=>({sound:true,config:initialPair(preferred),history:[],solved:[],
 stats:{played:0,wins:0,rounds:0,best:0,streak:0,longest:0}});
const blank=()=>({input:'',guesses:[],hints:0,preview:false});
const current=()=>round[state.position];
const result=()=>state.results[state.position];
const total=()=>state.results.reduce((n,r)=>n+r.score,0);
const completed=()=>state.position===round.length;
function save(){
 state.elapsedMs=timer.read();
 try{localStorage.setItem(key,JSON.stringify(state));unpersisted=false}catch{unpersisted=true}
}
function tone(type){
 if(!state?.sound)return;
 try{
  context??=new (window.AudioContext||window.webkitAudioContext)();
  if(context.state==='suspended')context.resume().catch(()=>{});
  const track={tap:[430],hint:[520,650],wrong:[270,215],won:[523,659,784],finish:[523,659,784,1047]};
  const duration=type==='tap'?.052:.16;
  (track[type]||track.tap).forEach((frequency,i)=>{
   const at=context.currentTime+i*.088;
   const o=context.createOscillator(),gain=context.createGain();
   o.type='sine';o.frequency.value=frequency;
   gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(type==='tap'?.026:.069,at+.009);
   gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
   o.connect(gain);gain.connect(context.destination);o.start(at);o.stop(at+duration+.01);
  });
 }catch{/* Play silently if audio isn't available. */}
}
function updateSound(){
 const b=$('soundButton');b.innerHTML=icon(state.sound?'sound':'silent');
 b.title=state.sound?'Mute sounds':'Enable sounds';b.setAttribute('aria-label',b.title);
}
function start(config,first=false){
 useRound(config,createRound(bank,config,state.history,first));
 Object.assign(state,{ids:round.map(x=>x.number),position:0,results:[],...blank()});
 timer.load(0);
 save();draw();
}
function load(){
 try{
  state=JSON.parse(localStorage.getItem(key));
  if(!state||!Array.isArray(state.ids)||state.ids.length!==10)throw Error();
  const config=upgradeConfig(state.config,preferred);
  if(!validConfig(config))throw Error();
  useRound(config,restoreWords(config));
  const numeric=v=>Number.isSafeInteger(v)&&v>=0;
  if(!Array.isArray(state.results)||!state.results.every(r=>['won','lost','skipped'].includes(r?.kind)&&numeric(r.score))||
     !Object.values(state.stats).every(numeric)||!numeric(state.hints)||clean(state.input)!==state.input||
     !round.every(Boolean)||!Number.isInteger(state.position)||state.position<0||state.position>10||
     ![state.position,state.position+1].includes(state.results.length)||state.results.length>10||
     !Array.isArray(state.history)||!Array.isArray(state.guesses)||!Array.isArray(state.solved)||!state.stats)throw Error();
  timer.load(state.elapsedMs,!completed()&&!result());
  save();
  draw();
 }catch{state=initial();start(state.config,true)}
 updateSound();$('loading').hidden=true;
}
function makeKey(k,cls='',label=k){
 const text=k==='Backspace'?icon('erase'):k;
 return '<button class="key '+cls+'" aria-label="'+label+'" data-key="'+k+'">'+text+'</button>';
}
function keyboard(){
 const row=s=>[...s].map(k=>makeKey(k)).join('');
 $('keyboard').innerHTML='<div class="row">'+row('QWERTYUIOP')+'</div><div class="row">'+row('ASDFGHJKL')+'</div><div class="row">'+makeKey('Enter','big enter')+row('ZXCVBNM')+makeKey('Backspace','big')+'</div>'+
 (accents?'<div class="row" id="accents">'+row(accents)+'</div>':'');
}
function card(code,text,index) {
 const {primary}=state.config;
 const label=labelFor(primary,code);
 const other=Object.keys(current().clues)[1-index];
 const honey=other==='en' || (index===1 && other!=='de');
 const tag=classic.includes(code)?code:(honey?'honey':'iris');
 const art=classic.includes(code)?'<img alt="" class="art" src="./art/'+code+'.svg" width="158" height="90">':landmark(code);
 return '<article class="card '+tag+(text.length>25?' long':'')+'" lang="'+primary+'">'+
   '<button type="button" class="lang" data-language="'+code+'" aria-label="Change languages · '+label+'">'+
   flag(code)+label+'<svg class="down" aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"/></svg></button>'+
   '<p class="clue">'+text+'</p>'+art+'</article>';
}
function track(){
 $('number').textContent=state.position+1;
 $('score').textContent=total();
 $('progress').innerHTML=round.map((_,j)=>'<i class="'+(state.results[j]?.kind||(j===state.position?'current':''))+'"></i>').join('');
 $('progress').setAttribute('aria-label',state.results.length+' of 10 answered, '+total()+' points');
}
function draw(){
 $('game').hidden=completed();$('summary').hidden=!completed();
 if(completed()){summary();return}
 const p=current(),entries=Object.entries(p.clues);
 track();
 const {primary}=state.config;
 $('question').lang=primary;
 $('heading').textContent=question[primary];
 $('prompt').textContent=entries.length===3?triplePrompt[primary]:prompt[primary];
 $('cards').className=entries.length===2?'pair':'';
 $('cards').innerHTML=entries.map(([code,text],i)=>card(code,text,i)).join('')+
   (paired(state.config)?'<button id="swapPair" aria-label="Swap languages" title="Swap languages">'+swapIcon+'</button>':'');
 $('controls').className=p.answer.length>=6?'wide':'';
 $('letters').style.setProperty('--n',p.answer.length);
 keyboard();
 paint();
}
function feedback(text,style=''){
 $('feedback').textContent=text;$('feedback').className=style;
}
function filled(){return state.input.length===current().answer.length}
function paint(animate=false){
 const p=current(),r=result(),done=!!r;
 const draft=r?p.answer:state.input;
 const marks=!done&&state.preview?grade(p.answer,draft):[];
 $('letters').innerHTML=[...p.answer].map((c,i)=>{
  let style=done?(r.kind==='won'?'correct':'absent'):
   i<state.hints?'lock':marks[i]||(i===draft.length?'active':'');
  if(animate&&done)style+=' reveal';
  if(animate&&!state.preview&&!done&&i===draft.length-1)style+=' pop';
  return '<span class="tile '+style+'" style="--pos:'+i+'" aria-hidden="true">'+(draft[i]||'')+'</span>';
 }).join('');
 const spelled=[...p.answer].map((_,i)=>draft[i]||'blank').join(' ');
 $('letters').setAttribute('aria-label',(done?'Answer':'Your answer')+', '+p.answer.length+' letters. '+spelled+(marks.length?'. '+marks.join(', '):''));
 $('controls').classList.toggle('done',done);$('keyboard').hidden=done;$('after').hidden=!done;
 const action=$('skip'),full=!done&&filled();
 action.classList.toggle('submit',full);
 action.innerHTML=full?'Enter'+icon('check'):'Skip'+icon('skipIcon');
 action.title=full?(state.preview?'Clear this guess and try again':'Check this answer'):'Show the answer and skip this word';
 $('hint').disabled=state.hints>=p.answer.length-1;
 if(done){
  feedback(r.kind==='won'?'Correct!  +'+r.score+' points':(r.kind==='skipped'?'Skipped. ':'Out of tries. ')+'The word was '+p.answer+'.',r.kind);
  $('recap').textContent=r.kind==='won'?(state.stats.streak>1?state.stats.streak+' words in a row!':'You matched every clue.'):'';
  $('recap').hidden=!$('recap').textContent;
  $('advance').textContent=state.position===9?'See results':'Next word';
  return;
 }
 const keys={},order=['absent','present','correct'];
 for(const guess of state.guesses)grade(p.answer,guess).forEach((mark,i)=>{
  if(order.indexOf(mark)>order.indexOf(keys[guess[i]]))keys[guess[i]]=mark;
 });
 for(const k of p.answer.slice(0,state.hints))keys[k]='correct';
 $('keyboard').querySelectorAll('[data-key]').forEach(b=>{
  const k=b.dataset.key;
  if(k.length!==1)return;
  b.className='key '+(keys[k]||'');
  b.setAttribute('aria-label',k+(keys[k]?', '+keys[k]:''));
 });
 let tries=3-state.guesses.length;
 if(state.preview)feedback('Try again. '+tries+(tries===1?' guess left.':' guesses left.'),'error');
 else if(state.hints||state.guesses.length)feedback(tries+(tries===1?' guess':' guesses')+' left · '+points(state.guesses.length,state.hints)+' pts available');
 else feedback('');
}
function shake(){
 $('letters').classList.remove('shake');
 void $('letters').offsetWidth;
 $('letters').classList.add('shake');
}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const box=$('letters').getBoundingClientRect();
 const colors=['#8759ed','#fdbe38','#45be94','#fa875e'];
 for(let i=0;i<24;i++){
  const el=document.createElement('i');const side=i%2?1:-1;
  el.style.cssText='--sx:'+(side===1?box.right:box.left)+'px;--sy:'+(box.top+25)+'px;--x:'+(side*(12+Math.random()*134))+'px;--y:'+(-114+Math.random()*210)+'px;--turn:'+(Math.random()*540)+'deg;--color:'+colors[i%4];
  $('celebrate').append(el);el.addEventListener('animationend',()=>el.remove(),{once:true});
 }
}
function finish(kind){
 if(result())return;
 timer.set(false);
 const score=kind==='won'?points(state.guesses.length,state.hints):0;
 const num=current().number;
 state.results.push({kind,score,hints:state.hints,errors:state.guesses.length});
 state.history=state.history.filter(n=>n!==num);state.history.push(num);
 const stats=state.stats;
 stats.played++;
 if(kind==='won'){
  stats.wins++;stats.streak++;stats.longest=Math.max(stats.longest,stats.streak);
  if(!state.solved.includes(num))state.solved.push(num);
 }else stats.streak=0;
 if(state.results.length===10){stats.rounds++;stats.best=Math.max(stats.best,total())}
 save();track();paint(true);
 if(kind==='won'){tone(state.position===9?'finish':'won');celebrate()}else tone('wrong');
}
function next(){
 if(!result())return;
 state.position++;Object.assign(state,blank());
 timer.set(!completed());save();draw();
 window.scrollTo(0,0);
}
function submit(){
 if(state.preview){state.input=current().answer.slice(0,state.hints);state.preview=false;save();paint();return}
 if(state.input.length!==current().answer.length){
  feedback('Enter all '+current().answer.length+' letters.','error');shake();return
 }
 if(state.input===current().answer){finish('won');return}
 if(state.guesses.includes(state.input)){state.preview=true;save();paint();feedback('Already tried. Type a different word.','error');shake();return}
 state.guesses.push(state.input);state.preview=true;
 if(state.guesses.length===3){finish('lost');return}
 tone('wrong');shake();save();paint();
}
function play(k){
 if(!bank||completed()||$('modal').open)return;
 if(result()){if(k==='Enter'||k===' ')next();return}
 if(k==='Enter'){submit();return}
 if(k==='Backspace'){
  if(state.input.length>state.hints)state.input=state.input.slice(0,-1);
  state.preview=false;
 }else if(k.length===1&&clean(k).length===1){
  if(state.preview){state.input=current().answer.slice(0,state.hints);state.preview=false}
  if(state.input.length===current().answer.length){feedback('Press Enter to check your answer.');return}
  state.input+=clean(k);
 }else return;
 tone('tap');save();paint(k!=='Backspace');
}
function reveal(){
 if(result()||state.hints>=current().answer.length-1)return;
 state.hints++;state.input=current().answer.slice(0,state.hints);state.preview=false;
 save();tone('hint');paint(true);feedback('Letter revealed · '+points(state.guesses.length,state.hints)+' pts available');
}
function modal(title,content){
 $('modalHeading').textContent=title;$('modalContent').innerHTML=content;
 $('modal').showModal();$('modal').scrollTop=0;
}
function close(){if($('modal').open)$('modal').close()}
function setup(focusCode) {
 const config={...state.config};
 let first=config.primary;
 let second=paired(config)?config.languages.split('-')[1]:config.languages;
 const options=(choices,selected)=>Object.entries(choices).map(([v,name])=>
   '<option value="'+v+'"'+(v===selected?' selected':'')+'>'+name+'</option>').join('');
 const pick=(id,label)=>'<div class="languageField"><label for="'+id+'">'+label+'</label><span class="selectWrap"><span id="'+id+'Flag"></span>'+
   '<select id="'+id+'"></select></span></div>';
 const difficulty=Object.entries(levels).map(([v,label])=>'<button class="option" data-level="'+v+'" aria-pressed="'+(config.difficulty===v)+'">'+label+'</button>').join('');
 modal('New game','<div class="languagePick">'+pick('primary','Primary language')+
   '<button id="swapChoice" aria-label="Swap selection" title="Swap selection">'+swapIcon+'</button>'+
   pick('secondary','Second language')+'</div><p class="languageNote" id="languageNote"></p>'+
   '<fieldset><legend>Difficulty</legend><div class="options">'+difficulty+'</div></fieldset><p id="poolInfo" role="status"></p>'+
   (!completed()&&state.results.length<10&&(state.results.length||state.input||state.guesses.length||state.hints)?'<p class="muted">A new round replaces this one.</p>':'')+
   '<button id="start" class="btn primary">Start round</button>');
 function info(){
   const size=pool(bank,config).length;
   $('poolInfo').textContent='10 per round · '+size+' words available';
   $('start').disabled=size<10;
 }
 function update(){
   const choices={...languages};
   delete choices[first];
   if(classic.includes(first))Object.assign(choices,classicModes);
   if(!choices[second])second=first==='en'?'de':'en';
   config.primary=first;
   config.languages=classicModes[second]?second:first+'-'+second;
   $('primary').innerHTML=options(languages,first);
   $('secondary').innerHTML=options(choices,second);
   $('primaryFlag').innerHTML=flag(first);
   $('secondaryFlag').innerHTML=classicModes[second]?'':flag(second);
   $('secondary').classList.toggle('legacy',!!classicModes[second]);
   $('swapChoice').disabled=!!classicModes[second];
   $('languageNote').innerHTML='All clues in <b>'+languages[first]+'</b>.';
   info();
 }
 $('primary').onchange=e=>{
   if(e.target.value===second)second=first;
   first=e.target.value;update();
 };
 $('secondary').onchange=e=>{second=e.target.value;update()};
 $('swapChoice').onclick=()=>{[first,second]=[second,first];update()};
 for(const b of document.querySelectorAll('[data-level]'))b.onclick=()=>{
   config.difficulty=b.dataset.level;
   document.querySelectorAll('[data-level]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
   info();
 };
 update();
 if(focusCode)$(focusCode===first?'primary':'secondary').focus({preventScroll:true});
 $('start').onclick=()=>{close();start(config);window.scrollTo(0,0)};
}
function help(){
 modal('How to play','<p>Each card gives a meaning in a different language. Find one word spelled the same way in every language shown.</p>'+
 '<p class="sample">Choose a <b>primary language</b> for all definitions. Each flag shows which language that meaning belongs to. Tap the arrows between the cards to switch languages without losing your guess.</p>'+
 '<p>Type or tap the letters. Once every tile is full, <b>Skip</b> becomes <b>Enter</b>. Accents count. You have three guesses per word. Start typing after a miss to try again, or use backspace to edit.</p>'+
 '<div class="legend"><div><i class="swatch"></i>Right letter, right place</div><div><i class="swatch present"></i>Right letter, wrong place</div><div><i class="swatch absent"></i>No matching letter left</div></div>'+
 '<p>Each word starts at 100 points. A miss costs 20. A hint locks the next letter from the left for 25 points. A correct answer always earns at least 10. Skipping reveals the answer for zero points.</p>'+
 '<p class="muted">Tap a flag or New game to choose a pair and difficulty. Some answers are plurals, verb forms, names or regional terms. Mixed and Trio use the original English, German and Hungarian set.</p><button class="btn primary" id="ok">Got it</button>');
 $('ok').onclick=close;
}
function stats(){
 const s=state.stats,metrics=[['Puzzles solved',state.solved.length+' / '+bank.length],['Best round',s.best+' pts'],['Rounds finished',s.rounds],['Success rate',s.played?Math.round(s.wins*100/s.played)+'%':'–'],['Current streak',s.streak],['Best streak',s.longest]];
 modal('Statistics','<div class="statgrid">'+metrics.map(([a,v])=>'<p><b>'+v+'</b>'+a+'</p>').join('')+'</div><p class="muted">'+(unpersisted?'This browser is blocking saves. Progress lasts until you close or reload the page.':'Your progress is saved in this browser. Skipped words count as misses.')+'</p>');
}
function summary(){
 const count=state.results.filter(x=>x.kind==='won').length;
 const sum=field=>state.results.reduce((n,r)=>n+(Number.isSafeInteger(r[field])?r[field]:0),0);
 const hints=counted(sum('hints'),'hint');
 const misses=counted(sum('errors'),'wrong guess','wrong guesses');
 const skips=counted(state.results.filter(x=>x.kind==='skipped').length,'skip');
 const time=timeText(timer.read());
 const gameMode=modeName(state.config)+
   ' · '+(state.config.difficulty==='all'?'Mixed difficulty':levels[state.config.difficulty]);
 const review=state.results.map((r,j)=>{
  let p=round[j];
  return '<details><summary><b>'+p.answer+'</b><span class="points '+(r.score?'':'missed')+'">'+(r.score?'+'+r.score+' pts':r.kind==='lost'?'Missed':'Skipped')+'</span></summary>'+
    Object.entries(p.clues).map(([l,s])=>'<p lang="'+state.config.primary+'"><b>'+labelFor(state.config.primary,l)+'</b><span>'+s+'</span></p>').join('')+'</details>'
 }).join('');
 $('summary').innerHTML='<svg class="statIcon"><use href="#star"/></svg><h1>'+(total()===1000?'Perfect round!':'Round complete')+'</h1>'+
   '<p class="muted">'+gameMode+'</p>'+
   '<div class="roundStats"><div class="resultLine"><b>'+count+'/10 solved</b><b>'+total()+' points</b><span>'+icon('clock')+time+'</span></div>'+
   '<p class="resultLine muted"><span>'+hints+'</span><span>'+misses+'</span><span>'+skips+'</span></p></div>'+
   '<div class="summaryActions"><button id="again" class="btn primary">Play again</button><button id="share" class="btn">'+shareIcon+'Share result</button></div>'+
   '<div class="muted" id="shareStatus" role="status"></div><div class="review">'+review+'</div>';
 $('again').onclick=()=>{start(state.config);window.scrollTo(0,0)};
 $('share').onclick=()=>shareTextResult('Language Hacker',[
   gameMode,count+'/10 solved · '+total()+'/1000 points · '+time,
   [hints,misses,skips].join(' · '),
   state.results.map(r=>r.score===100?'🟩':r.score?'🟨':'⬜').join('')
 ],$('shareStatus'));
}
$('cards').onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.id==='swapPair')swapPair();else setup(b.dataset.language);
};
$('keyboard').onclick=e=>{const b=e.target.closest('button');if(b){b.blur();play(b.dataset.key)}};
$('advance').onclick=next;
$('hint').onclick=()=>{$('hint').blur();reveal()};
$('skip').onclick=()=>{
 $('skip').blur();
 if(result()||completed())return;
 if(filled())play('Enter');else finish('skipped');
};
$('closeButton').onclick=close;
$('modal').onclick=e=>{if(e.target===$('modal'))close()};
$('modal').onclose=()=>{if(document.activeElement instanceof HTMLElement)document.activeElement.blur()};
$('helpButton').onclick=help;
$('statsButton').onclick=()=>{if(state)stats()};
$('startButton').onclick=()=>{if(bank&&state)setup()};
$('soundButton').onclick=()=>{if(state){state.sound=!state.sound;updateSound();save();tone('hint');$('soundButton').blur()}};
window.addEventListener('keydown',e=>{
 if(!state||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||$('modal').open||completed())return;
 const k=e.key;
 if((k==='Enter'||k===' ')&&e.target.closest?.('button:focus-visible'))return;
 if(k==='Enter'||k==='Backspace'||(k===' '&&result())||(k.length===1&&clean(k))){
  e.preventDefault();if(e.repeat&&k!=='Backspace')return;
  if(e.target instanceof HTMLButtonElement)e.target.blur();
  const b=[...$('keyboard').children].flatMap(row=>[...row.children]).find(b=>b.dataset.key===(k.length===1?clean(k):k));
  if(b){b.classList.add('pressed');setTimeout(()=>b.classList.remove('pressed'),100)}
  play(k)
 }
});
async function boot(){
 try{
  const [original,translations,...packs]=await Promise.all(dataFiles.map(async file=>{
    const response=await fetch(new URL('./'+file+'.json?v=3',import.meta.url));
    if(!response.ok)throw Error('Missing puzzle data: '+file);
    return response.json();
  }));
  bank=buildBank(original,translations,packs);
  load();
 }catch(err){
  $('loading').innerHTML='Couldn’t load the puzzles.<br><button class="btn" id="retry">Try again</button>';
  $('retry').onclick=boot;
  console.error(err);
 }
}
timer.watch(()=>{if(state)save()});
boot();
