const paths={
 animal:['#ffe4b9','#ffa74d','<path d="M5 18 4 5q0-2 2-1l9 6q5-1 10 0l9-6q2-1 2 1l-1 13q6 17-15 18Q-1 35 5 18Z"/><path d="m9 12-.5-3 3 2M29 11l3-2-.5 3" fill="#ed7453" stroke-width="1.3"/><path d="M13 21v2m14-2v2m-9 3h4l-2 2zM20 28q-2 4-5 1m5-1q2 4 5 1M9 26l-7-1m8 4-7 1m28-4 7-1m-8 4 7 1" fill="#19352e"/><path d="m16 11 1 4m3-4v5m4-5-1 4" stroke="#ae542b"/>'],
 colour:['#e4dcff','#b599ff','<path d="M21 3C10 2 3 11 3 20c0 12 12 19 21 16 6-2 0-7 3-10 2-3 8 2 10-6C39 10 30 3 21 3Z"/><g stroke-width="1.6"><circle cx="11" cy="21" r="3.3" fill="#fa808b"/><circle cx="16" cy="12" r="3.3" fill="#ffe366"/><circle cx="26" cy="12" r="3.3" fill="#7bdc9a"/><circle cx="31" cy="19" r="2.4" fill="#80c7ff"/><circle cx="18" cy="29" r="3.2" fill="#fffdf3"/></g>'],
 fruit:['#ffdfdf','#f56b67','<path d="M20 14C7 6 1 17 7 29q4 10 13 6 9 4 13-6c6-12 0-23-13-15Z"/><path d="M20 16Q20 7 15 3" fill="none"/><path d="M20 11Q21 1 33 4q-3 8-13 7" fill="#66c575"/><path d="M10 23q-1-4 3-6" fill="none" stroke="#ffe5c7" stroke-width="3"/>'],
 body:['#d4eaff','#fffdf7','<path d="M2 21Q19-2 38 21 20 44 2 21Z"/><circle cx="20" cy="21" r="9" fill="#66baf8"/><circle cx="20" cy="21" r="4" fill="#19352e"/><circle cx="22" cy="18" r="2" fill="white" stroke="none"/><path d="M20 6V3m9 6 2-3M11 9 9 6"/>'],
 food:['#ffe3bd','#f2ac58','<path d="M5 17C6 0 34 0 35 17zm0 10h30q1 8-5 8H10q-6 0-5-8"/><rect x="3" y="21" width="34" height="7" rx="3" fill="#a96c4b"/><path d="M4 17h32l-1 5-7-1-5 3-6-3-7 2-6-2z" fill="#99d166"/><path d="m13 12 1-1m6-1 1-1m5 3 1 1"/>'],
 drink:['#ffe1cf','#ff9585','<path d="M6 13h22v12a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9zm22 3c12-2 12 11 0 11M5 36h27M12 9c3-3-3-3 0-6m7 6c3-3-3-3 0-6" fill-rule="evenodd"/>'],
 vegetable:['#ffedc8','#f49d3e','<path d="M21 11C11 12 2 35 5 36c3 2 27-9 25-18Q27 11 21 11Z"/><path d="M23 11Q17 0 26 3l2 5q9-12 8 0l-5 4q11 0 4 6l-6-1z" fill="#79bd6b"/><path d="m13 19 5 4m-9 3 3 2m10-13 3 3"/>'],
 spice:['#daefce','#92cc6c','<path d="M6 30C2 4 24 11 34 4c3 23-8 34-28 26Z"/><path d="M3 36 27 13M13 25l2-9m4 3 7 1"/>'],
 dessert:['#f9dbe6','#ffc564','<path d="M11 19 20 37l9-18zm5 3 4 6m5-6-5 6"/><path d="M11 22c-7 0-7-9-2-10C9-2 31-2 31 12c6 1 6 10-1 10-2 0-5-3-7-1q-3 4-7 0z" fill="#fc98b5"/><path d="m15 10 1-1m7 5 1 1m1-7h1"/>'],
 tree:['#d9efcd','#78bf7e','<path d="M16 28C3 32-1 18 9 14 8 1 28-2 30 13c11 4 7 18-6 15Z"/><path d="M20 16v20m0-14 5-4m-5 7-6-4m1 15h10" fill="none"/>'],
 flower:['#ffe0f0','#fd97ba','<path d="M20 28v9m0-1Q9 37 8 29q10-2 12 7m0-2q3-9 12-8-3 9-12 8" fill="#89c76c"/><path d="M16 8Q20-3 25 8q13-1 6 10 4 12-8 8-8 9-11-3-12-3-3-11-1-8 7-4Z"/><circle cx="20" cy="16" r="5" fill="#ffdd62"/>'],
 bird:['#d4edff','#76b8ec','<path d="m30 11 8 4-8 3M17 29v6m6-6v6" fill="#ffb356"/><path d="M2 21c7 0 11-2 13-9 3-12 19-9 17 4C29 32 14 36 2 21Z"/><path d="M10 23q3-7 13-5-1 9-13 5" fill="#4a8cc7"/><circle cx="26" cy="12" r="1.2" fill="#17382f"/>'],
 fish:['#d6ecfa','#63c7d7','<path d="M11 17 3 11v18l8-6q16 13 27-3Q27 4 11 17Z"/><path d="M25 12q-6 8 0 16M14 15 16 9l8 3M10 17v6" fill="#ffa475"/><circle cx="29" cy="19" r="1.4" fill="#17382f"/>'],
 bug:['#ffdcdd','#ef7770','<path d="m17 8-3-5m9 5 3-5M9 16l-5-2m4 9H3m6 5-5 3m27-15 5-2m-4 9h5m-6 5 5 3"/><circle cx="20" cy="12" r="6" fill="#17382f"/><ellipse cx="20" cy="24" rx="12" ry="13"/><path d="M20 12v24"/><path d="M14 20h1m-1 8h1m10-8h1m-1 8h1" stroke-width="4"/>'],
 clothing:['#e4ddff','#ad94ec','<path d="M14 5Q20 14 26 5l11 9-6 7-4-3v17H13V18l-4 3-6-7z"/><path d="M11 8q9 12 18 0M14 31h12" fill="none"/>'],
 job:['#ffe4c9','#cf8c58','<rect x="13" y="5" width="14" height="12" rx="3" fill="none"/><rect x="3" y="12" width="34" height="22" rx="4"/><path d="M3 20q16 7 34 0"/><rect x="17" y="20" width="6" height="7" rx="1" fill="#ffd46d"/>'],
 instrument:['#e1ddff','#a08ae9','<path d="M14 27V9l19-5v20m0-14-19 5Z"/><ellipse cx="9" cy="30" rx="6" ry="5" transform="rotate(-20 9 30)"/><ellipse cx="28" cy="26" rx="6" ry="5" transform="rotate(-20 28 26)"/>'],
 sport:['#ffe1c1','#fb974b','<circle cx="20" cy="20" r="16"/><path d="M8 9 32 31m0-22L8 31M20 4q-2 17 16 16M4 20q17 0 16 16" fill="none"/>'],
 tool:['#d8eaf7','#91acbd','<path d="M23 6q6-5 12-1l-7 6 2 4 4 1 3-3q1 12-12 11L13 36Q5 40 4 31q0-2 3-5l13-10q-2-6 3-10Z"/><circle cx="10" cy="30" r="2" fill="white"/>'],
 kitchen:['#ffdfd0','#fa8e79','<path d="M6 16h28v13q0 5-7 5H13q-7 0-7-5zm0 5H2m32 0h4M5 14q15-13 30 0zm12-5V6h6v3" /><path d="M11 21v7" stroke="white"/>'],
 vehicle:['#ffedb9','#ffcb4e','<path d="M4 18 9 8q1-2 5-2h13q3 0 4 3l5 9v12H4Z"/><path d="m10 11-3 7h26l-4-7z" fill="#c7edfa"/><path d="M6 31v3h5v-3m18 0v3h5v-3M8 24h4m16 0h4m-15 1h6"/>'],
 furniture:['#f9dddd','#ee8f99','<rect x="7" y="8" width="26" height="20" rx="6"/><path d="M3 21a4 4 0 0 1 8 0v2h18v-2a4 4 0 0 1 8 0v10H3Zm4 11v3m26-3v3M20 9v13"/>'],
 shape:['#dddfff','#9795ec','<rect x="4" y="14" width="21" height="21" rx="3"/><circle cx="23" cy="14" r="11" fill="#78d3ad"/><path d="M25 16 36 36H14Z" fill="#ffd464"/>'],
 weather:['#ffedb9','#ffcc57','<circle cx="15" cy="15" r="9"/><path d="M15 1v2m10 2-2 2M6 5l2 2M1 15h2m1 10 3-2"/><path d="M12 33a6 6 0 0 1 0-12q5-14 17-3l1 3c10 0 10 12 2 12Z" fill="#fffdf7"/>'],
 city:['#d6e8ff','#7eb0f4','<path d="M4 35V12h13v23m0 0V6h13v29M2 35h36"/><path d="M24 35V19h12v16" fill="#ffd778"/><path d="M9 18h3m-3 6h3m-3 6h3m10-18h3m4 13h2m-2 5h2"/>'],
 country:['#d9edfb','#81c9fa','<circle cx="20" cy="20" r="17"/><path d="M5 13q3-7 12-9l2 6-5 3-1 6-5 2ZM20 36l-2-7-4-4 3-6 6 2 5 5-4 6-1 4zm7-29 1 5-4 3 5 2 5 7 2-7q-2-7-9-10Z" fill="#78d18a"/>'],
 capital:['#e0e2fa','#a4a8e8','<path d="M5 34h30v-4H5zm2-6V17h4v11m7 0V17h4v11m7 0V17h4v11M3 15 20 4l17 11Z"/><circle cx="20" cy="11" r="1"/>'],
 river:['#dcf2ff','#78c8ee','<path d="M3 17 13 4l8 10L28 6l9 11Z" fill="#93b77d"/><path d="M17 17c16 4-14 2-12 9 1 6 14 3 3 10h22c4-8-18-8-10-10 17-3 15-6 4-9Z"/>']
};
export function sticker(id){
 const [bg,fill,body]=paths[id];
 return '<span class="sticker" style="--badge:'+bg+'"><svg viewBox="0 0 40 40" fill="'+fill+'" stroke="#17382f" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" aria-hidden="true">'+body+'</svg></span>';
}
