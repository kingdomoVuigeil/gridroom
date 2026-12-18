// Both floor plans share a 120 × 56 drawing area. Boxes use [floor, x, y, width, height].
// Doors are openings on a shared wall. A stair pair is also a legal one-step move.
function plan(rooms,boxes,doors,stairs,items){
  return {rooms:rooms.split(' '),boxes,doors:doors.concat(stairs),stairs,
    items:items.split(' ').map(item=>item.split('-'))};
}

export const plans=[
  plan(
    'salon hall kitchen dining library study bedroom music',
    [[0,0,0,40,56],[0,40,0,42,30],[0,40,30,42,26],[0,82,0,38,56],
     [1,0,0,76,28],[1,76,0,44,28],[1,0,28,40,28],[1,40,28,80,28]],
    [[0,1],[1,2],[1,3],[2,3],[4,5],[4,6],[4,7],[5,7]],
    [[1,4]],
    'vase-blue key-red lamp-yellow clock-green key-green vase-red clock-blue lamp-red'
  ),
  plan(
    'bar dining hall salon kitchen study bedroom music library',
    [[0,0,0,41,27],[0,0,27,41,29],[0,41,0,38,56],[0,79,0,41,30],[0,79,30,41,26],
     [1,0,0,40,56],[1,40,0,80,28],[1,40,28,40,28],[1,80,28,40,28]],
    [[0,1],[0,2],[1,2],[2,3],[3,4],[5,6],[5,7],[6,7],[6,8]],
    [[0,5],[4,8]],
    'lamp-red key-blue vase-green clock-red lamp-blue clock-green vase-yellow key-yellow vase-red'
  ),
  plan(
    'kitchen dining garden hall library study music bedroom salon',
    [[0,0,0,42,26],[0,42,0,78,26],[0,0,26,80,30],[0,80,26,40,30],
     [1,0,0,40,28],[1,40,0,40,28],[1,80,0,40,28],[1,0,28,62,28],[1,62,28,58,28]],
    [[0,1],[0,2],[1,2],[1,3],[4,5],[4,7],[5,6],[5,8],[6,8],[7,8]],
    [[2,7],[3,6]],
    'clock-blue vase-green key-red lamp-green lamp-yellow clock-red key-blue vase-yellow key-green'
  ),
  plan(
    'garden salon hall bar dining library bedroom music kitchen study',
    [[0,0,0,40,56],[0,40,0,40,28],[0,80,0,40,28],[0,40,28,40,28],[0,80,28,40,28],
     [1,0,0,40,26],[1,40,0,40,26],[1,80,0,40,56],[1,0,26,40,30],[1,40,26,40,30]],
    [[0,1],[0,3],[1,2],[1,3],[2,4],[3,4],[5,6],[5,8],[6,7],[6,9],[7,9]],
    [[1,9],[4,5]],
    'vase-yellow lamp-green key-blue clock-red lamp-blue clock-yellow key-green vase-blue key-red lamp-red'
  )
];
