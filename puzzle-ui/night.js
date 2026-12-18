// An illustrated strip of rooftops, with the clock tower on the hill.
export function night(blackout){
  const lights=blackout?'#ffcd70':'#8de6da';
  let seed=145;
  function random(){ seed=(seed*16807)%2147483647; return seed/2147483647 }
  function buildings(y,scale,fill,detail){
    let out='';
    for(let x=-15;x<1440;){
      const width=(25+Math.floor(random()*50))*scale, h=(10+Math.floor(random()*42))*scale;
      const roof=Math.floor(random()*4);
      out+=`<g transform="translate(${x} ${y-h})" fill="${fill}">
      <rect width="${width+1}" height="${h+67}"/>
      ${roof===0?`<path d="M-2 0L${width/2} -18L${width+2} 0Z"/>`:
      `<path d="M-3 0L4 -${roof*3}H${width-4}L${width+3} 0Z"/>`}
      <rect x="7" y="-15" width="5" height="15"/>`;
      if(detail){
        if(random()>.6)out+=`<path d="M14 0v-29m-8 5h16M8 -19h12" stroke="${fill}" stroke-width="1.5"/>`;
        for(let i=8;i<width-6;i+=11)for(let j=6;j<h;j+=13){
          const lit=random();
          if(lit<.72)continue;
          out+=`<rect x="${i}" y="${j}" width="4" height="6" fill="${lights}" opacity="${lit>.95?.93:.38}"/>`;
        }
      }
      out+='</g>'; x+=width;
    }
    return out;
  }
  return `<svg class="sky" aria-hidden="true" viewBox="0 0 1440 140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax slice">
    <defs>
      <radialGradient id="twilight" cx="52%" cy="92%" r="65%">
        <stop stop-color="${blackout?'#986446':'#35676b'}"/>
        <stop offset=".48" stop-color="${blackout?'#353445':'#223a4b'}"/>
        <stop offset="1" stop-color="#131a26"/>
      </radialGradient>
      <radialGradient id="halo">
        <stop stop-color="${lights}" stop-opacity=".36"/>
        <stop offset="1" stop-color="${lights}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1440" height="140" fill="url(#twilight)"/>
    <circle cx="750" cy="68" r="115" fill="url(#halo)"/>
    <circle cx="750" cy="68" r="45" fill="${blackout?'#ffdd9e':'#c6f4df'}"/>
    <path d="M620 51h113l-61-4zM811 66H723l58-4 12-4 74 7zM535 61h103l-9-3-15 1-27-6ZM772 37h123l-48-4-29 1z" fill="#373448" opacity=".48"/>
    ${Array.from({length:76},()=>`<circle cx="${~~(random()*1440)}" cy="${~~(random()*102)}" r="${random()*.95+.35}" fill="#ffefca" opacity=".65"/>`).join('')}
    ${buildings(124,.86,'#222537',false)}
    <path fill="#131b28" d="M488 133q66-37 108-36t74-17q35-15 100 8t93 17l130 34H480z"/>
    <g transform="translate(704 35)" fill="#121924">
      <path d="M-15 50V25l-4-3v-6h-4L-13 3l2-8L0-21 11-5l2 8 10 13h-4v6l-4 3v25ZM0-31l1 14h-2Z"/>
      <path d="M-18 17h36m-33 5h30" stroke="#794e3c"/>
      <path d="M-14 17v4m5-4v4m6-4v4m6-4v4m6-4v4m5-4v4" stroke="${lights}" stroke-width="1.5"/>
      <circle cy="35" r="8" fill="${lights}"/><path d="M-4 31l4 4 5-2" stroke="#16182a" stroke-width="1.6" fill="none"/>
      <path d="M-23 15L-12 2h24l10 13-22-9z" fill="#32303b"/>
    </g>
    ${buildings(149,1.08,'#111923',true)}
    <path d="M537 33q7-2 10 3q4-6 10-5M561 41q5 0 7 3q2-4 7-5M846 21q6-1 9 3q4-6 10-6" fill="none" stroke="#101720" stroke-width="2"/>
    <path fill="#101620" d="M0 128l117-8 72 8 124-3 32 6 260-3 79 4 187-6 47 5 114-4 408 3v10H0z"/>
  </svg>`;
}

const paths={
  book:'<path d="M3 5q5-2 9 2 4-4 9-2v14q-5-2-9 2-4-4-9-2zM12 7v14"/>',
  folder:'<path d="M2 6q0-2 2-2h6l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM2 11h20"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2.2Q12 12 12 14m0 3v.1"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>',
  watch:'<circle cx="12" cy="13.5" r="8.3"/><path d="M12 13V9m0-4V2m-3 0h6m3.3 6L20 6"/>',
  reset:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
  undo:'<path d="M3 10h11q7 0 7 7v2M9 4l-6 6 6 6"/>',
  hint:'<path d="M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8ZM10 21h4m-2-4v-6l-2-2m2 2 2-2"/>',
  check:'<path d="m4 12 5 5L20 6" stroke-width="2.7"/>',
  next:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
  share:'<circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="5" r="2.7"/><circle cx="18" cy="19" r="2.7"/><path d="m8 10 8-4M8 14l8 4"/>',
  search:'<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6" stroke-width="3"/>',
  eye:'<path d="M1 12Q12-4 23 12 12 28 1 12Z"/><circle cx="12" cy="12" r="3.6"/>',
  bolt:'<path d="M14 1 4 14h7L9 23l11-14h-8Z" fill="currentColor" stroke="none"/>',
  play:'<path d="M6 4v16l13-8Z" fill="currentColor"/>',
  skull:'<path d="M7 17C0 16 .3 2 12 2s12 14 5 15v4H7Z" stroke="none" fill="currentColor"/><path d="M10 19v2m4-2v2" stroke="#922f2e"/><g fill="#922f2e" stroke="none"><circle cx="8" cy="11.6" r="2.6"/><circle cx="16" cy="11.6" r="2.6"/><path d="m12 13-2 3h4Z"/></g>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  star:'<path d="m12 2 3 6.5 7 .9-5.3 5 .9 7-5.6-3.3-5.7 3.3.8-7L2 9.4 9 8.5Z" fill="currentColor"/>'
};
export const icon = key=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" class="i">${paths[key]}</svg>`;
