// 🗺️ The stages, place by place. Each is [name, one line about it, its course, extras].
//
// A course is written gate by gate. A gate is what hangs from above (f fan, l lamp, s sign) and what stands below
// (t table, y tray stand, a aunty), one or both, then the height of its way through: 1 high … 5 middle … 9 low.
// Marks after that: ~ it moves, w wider, n narrower, < the upper part comes first, > the lower one does, + more room before
// it, - less, m a meal on the table, c an arc of crumbs, h a helmet. `_5` is open air at that height.
// Between two gates: o3 the golden hoop at height 3 (O3: at the gate just before), @^ or @v a slipper a little above or below the
// way (@@ a giant one), K a crow, C^ or Cv a tower from above or below, W7x2 water up to there for two gates,
// D2 darkness for two gates.
// Extras: trail (crumbs all the way), weight (already carrying), rush (seconds until the express), boss
// ({ who, lines: { gate: what they shout }, end }).
export const STAGES_A_PLACE = 20;

export const PLACES = [
  {
    id: 'kopitiam', name: 'Kopitiam', icon: '☕', about: 'Learn to swoop',
    friends: 'Kopi,Teh,Milo,Kaya,Butter,Toast,Peng,Siew Dai,Kosong,Ah Seng,Sugar,Biscuit,Tissue,Saucer,Prata,Roti,Spoon,Ice Cube,Peanut,Uncle Lim Jr'.split(','),
    stages: [
      ['First Flight', 'Tap to flap. Follow the crumbs!', 'lt5 o5 lt4.5 lt5', { trail: true }],
      ['Under the Lamp', 'Stay low. Let it fall between taps.', 'l5 l6.5 _7 o6 l7', { trail: true }],
      ['Table Hop', 'Tap a bit quicker to climb.', 't6 t5 o3 t4 _4c t5', { trail: true }],
      ['Free Breakfast', 'Nobody is looking. Eat!', '_5c o3 _4c y6 _6c', { trail: true }],
      ['Dare Lah', 'The golden hoop is worth a dive.', 'lt5 lt5 _5 o7.5 _6 lt5 lt4'],
      ['Up and Over', 'Up, up, and down again.', 't7 t5 o2 st3 s5 l7 _6'],
      ['Kopi Break', 'Slow and easy.', 'ly5w _5c o6.5 _5c ly5w _5c'],
      ['Duck!', 'Heads down!', 'l6 l8 o8.5 l8 t5 l8'],
      ['She’s Coming', 'Aunty has seen you.', 's5 _5 st5 o4 a5 _4 a4 sa4'],
      ['Aunty Means Business', 'Get past her broom!', 'a5 l7 a4 o2 a3 l7 fa4 fa5n',
        { boss: { who: 'aunty', lines: { 0: 'SHOO! SHOO!', 2: 'NOT ON MY TABLE!', 4: 'COME BACK HERE!', 6: 'I GOT YOU NOW!' }, end: 'AIYO! MY BROOM!' } }],
      ['Back Door', 'Quick, out the back.', 'y6 s6 o8 s7 y5 _5'],
      ['Double Decker', 'Take the stairs.', 't8 t7- t6- t5- o2.5 t4- lt4- _4'],
      ['Kitchen Shortcut', 'Slip between the shelves.', 'ly6< ly4> o6 ly6< ly4> fy5<'],
      ['Snack Attack', 'Steal it if you dare. Uncle will throw!', 'lt5 t6m _4c o3.5 _4 t7m _4c s5 lt5'],
      ['Tight Squeeze', 'Small, steady taps.', 'ly5 ly5- ly5- ly5.5- o6.5 ly5.5- ly5- ly5- _5'],
      ['Who Threw That?!', 'A slipper! Leave the red zone.', 'lt5 _5 @^ _5 lt6 o8 _6c lt5'],
      ['Nobody Saw', 'Whistle and fly on.', '_5c ft4w _4c o2.5 _4c ft6w _6c _5c'],
      ['Missed Me', 'High, low, high. Mind the slipper.', 's7 y3 o1.5 s7 y4 _5 @v _5 s7'],
      ['Closing Time', 'The lights go off, the fans stay on.', 'ft4 l7 t3 o7.5 fa6 sy5> ft4< l7 a5 _5'],
      ['Uncle’s Last Slipper', 'He saved the biggest one for you.', 'lt5 _5 @^ _5 st4 o2 _4 @v _5 fa6 _5 @@^ _5 lt5',
        { boss: { who: 'uncle', lines: { 0: 'OI! YOU AGAIN!', 3: 'MY SATAY AH!', 6: 'STAND STILL LAH!', 8: 'THIS ONE CONFIRM HIT!' }, end: 'MY KOPI!! 😱' } }],
    ],
  },
];
