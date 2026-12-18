// Small enamel pins for the room exhibits. The die-cut edge follows the object.
const ink = '#241F2C', ivory = '#FFF9E2', brass = '#FFCE69';
const enamel = {
  red:    ['#F73738', '#A41431', '#FF8883'],
  blue:   ['#2484FC', '#1C43AD', '#83CCFF'],
  green:  ['#17BC65', '#006A49', '#7FEE9C'],
  yellow: ['#FFDA16', '#E9870B', '#FFFF95']
};
const path = (d,fill) => `<path fill="${fill}" d="${d}"/>`;
const line = (d,width,stroke=ink) => `<path fill="none" stroke="${stroke}" stroke-width="${width}" d="${d}"/>`;
const dot = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const pin = (d,fill,detail) => line(d,9,ivory) + path(d,fill) + detail + line(d,3.8);

const objects = {
  vase: ([base,shade,light]) => pin(
    'M19 6H45V11Q40 15 41 21C62 29 55 45 43 51L47 58H17L21 51C9 45 2 29 23 21Q24 15 19 11Z', base,
    path('M39 12L37 22C50 35 42 46 28 51H42C55 44 61 29 41 21L42 12Z',shade) +
    path('M25 14H30L27 23Q12 32 19 45Q6 32 25 21Z',light) +
    line('M19 11H45M22 51H42',2.8) +
    line('M23 22Q32 24 41 22M21 55H43',2.5,brass) +
    path('M32 29L38 36 32 44 26 36Z',ink) + path('M32 33L35 36 32 40 29 36Z',ivory) +
    line('M17 33L20 30',3,ivory)),
  key: ([base,shade,light]) => pin(
    'M6 48L27 27A16 16 0 1 1 37 37L33 41 39 47 33 53 27 47 23 51 26 54 21 59 17 55 14 57 6 50Z', base,
    path('M31 34Q53 38 56 15Q64 33 38 37L33 41 39 47 33 53 31 51 35 47 29 41 20 50 24 54 21 57 16 53 14 55 12 53Z',shade) +
    line('M11 49L29 31',3,light) + line('M30 19Q33 8 46 10',3,light) +
    line('M32 14L35 11',3,ivory) + line('M26 27L37 38',2.8) +
    dot(43,21,8.5,ink) + dot(43,21,5.2,ivory)),
  clock: ([base,shade,light]) => pin(
    'M6 55V47L11 44V29A21 21 0 0 1 53 29V44L58 47V55Z', base,
    path('M43 13Q52 39 33 46H55L52 44V26Z',shade) +
    path('M13 44V25Q16 10 34 10L18 21V44Z',light) +
    line('M9 46H55',2.8) + line('M10 50H37',2.4,light) +
    dot(32,28,15.8,ink) + dot(32,28,12.6,'#FFFFF9') +
    line('M32 18V19M22 28H23M41 28H42M32 37V38',2.2) +
    line('M26 24L32 29 38 22',3.3) + dot(32,29,1.3,brass)),
  lamp: ([base,shade,light]) => pin(
    'M17 7H47L57 34H37V40Q44 45 38 50L48 54V58H16V54L26 50Q20 45 27 40V34H7Z', base,
    path('M40 8L44 33H56L46 8ZM35 36V43L31 50H39L42 44 37 38V36ZM26 51H39L48 55V58H41Z',shade) +
    path('M20 8H26L21 31H12ZM31 8H34L36 31H28Z',light) +
    line('M12 30H52M27 37H37',3,brass) +
    line('M23 34H40M27 41H37M26 50H38',2.6) +
    line('M20 13L18 19M20 55H29',2.7,ivory))
};

export function exhibit(object, color) {
  return `<svg class="exhibit" viewBox="0 0 64 64" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${objects[object](enamel[color])}</svg>`;
}
