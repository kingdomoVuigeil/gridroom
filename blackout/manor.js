import { exhibit } from './exhibits.js';

const labels = {
  red:['Rot','Red'], yellow:['Gelb','Yellow'], blue:['Blau','Blue'], green:['Grün','Green'],
  vase:['Vase','vase'], lamp:['Lampe','lamp'], clock:['Uhr','clock'], key:['Schlüssel','key']
};
const floors = [['Erdgeschoß','Ground floor'],['Obergeschoß','Upper floor']];
const stairLetter = i => String.fromCharCode(65+i);
const stairIcon = '<svg aria-hidden="true" viewBox="0 0 20 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="M1 16h6v-5h5V6h6V1"/></svg>';
function itemName([type, color],lang){
  if(lang)return labels[color][1]+' '+labels[type][1];
  return labels[color][0]+(type==='key'?'er ':'e ')+labels[type][0];
}
function stairTag(i){
  return i<0?'':`<span class="flight stair${i}" data-flight="${i}">${stairIcon}${stairLetter(i)}</span>`;
}
export function roomDetails(c,i,lang){
  const flight=c.stairs.findIndex(pair=>pair.includes(i));
  const parts=[floors[c.boxes[i][0]][lang],itemName(c.items[i],lang)];
  if(flight>=0)parts.push((lang?'Stairs ':'Treppe ')+stairLetter(flight));
  return parts.join(' · ');
}

// The midpoint of the shared wall is the door, even for staggered rooms.
export function doorway([,x,y,w,h],[,u,v,a,b]){
  const left=Math.max(x,u),right=Math.min(x+w,u+a);
  const top=Math.max(y,v),bottom=Math.min(y+h,v+b);
  if(!((left===right && bottom>top) || (top===bottom && right>left)))throw Error('Missing shared wall');
  return {x:(left+right)/2,y:(top+bottom)/2,vertical:left===right};
}
export function render(c,lang,makeRoom){
  return [1,0].map(floor=>{
    const doors=c.doors.map(([a,b])=>{
      if(c.boxes[a][0]!==floor || c.boxes[b][0]!==floor)return '';
      const {x,y,vertical}=doorway(c.boxes[a],c.boxes[b]);
      return `<i class="door ${vertical?'vertical':''}" data-pair="${a}-${b}" style="left:${x/120*100}%;top:${y/56*100}%"></i>`;
    }).join('');
    const rooms=c.boxes.map(([f,x,y,w,h],i)=>{
      if(f!==floor)return '';
      const flight=c.stairs.findIndex(pair=>pair.includes(i));
      const style=`grid-column:${x+1}/span ${w};grid-row:${y+1}/span ${h}`;
      return makeRoom(c.rooms[i],i,{
        style, stair:stairTag(flight), item:exhibit(...c.items[i]), details:roomDetails(c,i,lang)
      });
    }).join('');
    const caption=floors[floor][lang];
    const action=floor?`<button id="directory">${lang?'Room guide':'Raumübersicht'} <span>i</span></button>`:'';
    return `<div class="floorHead"><strong>${caption}</strong>${action}</div>
      <div class="house mansion" aria-label="${caption}" role="group">${rooms}${doors}</div>`;
  }).join('');
}

export function directory(c,roomNames,lang){
  const name=i=>roomNames[c.rooms[i]][lang];
  const links=c.stairs.map(([a,b],k)=>`<div class="stairLink">${stairTag(k)} ${name(a)} ↔ ${name(b)}</div>`).join('');
  const list=[1,0].map(f=>`<h3>${floors[f][lang]}</h3>${c.rooms.map((_,i)=>{
    if(c.boxes[i][0]!==f)return '';
    const adjacent=c.doors.filter(pair=>pair.includes(i)).map(pair=>pair.find(j=>j!==i))
      .filter(j=>c.boxes[j][0]===f).map(name);
    return `<div class="register">${exhibit(...c.items[i])}<div><b>${name(i)}</b> · ${itemName(c.items[i],lang)}
      <small>${adjacent.length} ${adjacent.length===1?(lang?'door':'Tür'):(lang?'doors':'Türen')} · ${adjacent.join(', ')}</small></div></div>`;
  }).join('')}`).join('');
  return `<div class="inventory">${links}${list}</div>`;
}

// Reconstruct the path through the opening, or let the guest disappear down the
// stairs and emerge at the matching landing. Positions are relative to the final token.
export function motion(c,p,el,old){
  const from=c.solution[0][p],to=c.solution[1][p], now=el.getBoundingClientRect();
  const frame=(box,offset,scale=1,opacity=1)=>{
    const x=box.x+box.width/2-now.x-now.width/2, y=box.y+box.height/2-now.y-now.height/2;
    return {transform:`translate(${x}px,${y}px) scale(${scale})`,offset,opacity};
  };
  const path=[frame(old,0)];
  if(from!==to){
    const flight=c.stairs.findIndex(pair=>pair.includes(from)&&pair.includes(to));
    if(flight>=0){
      const landing=i=>document.querySelector(`[data-loc="${i}"] .flight`).getBoundingClientRect();
      path.push(frame(landing(from),.37,.6),frame(landing(from),.45,.1,0),
        frame(landing(to),.55,.1,0),frame(landing(to),.63,.6));
    }else{
      const door=document.querySelector(`[data-pair="${from}-${to}"],[data-pair="${to}-${from}"]`);
      path.push(frame(door.getBoundingClientRect(),.5,.75));
    }
  }
  path.push(frame(now,1));
  el.animate(path,{duration:1800,easing:'ease-in-out'});
}
