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
  {
    id: 'market', name: 'Wet Market', icon: '🐟', about: 'Fish can fly',
    friends: 'Fishball,Taugeh,Kang Kong,Ikan Bilis,Prawn,Tofu,Chye Sim,Lala,Garlic,Ah Huat Jr,Orchid,Eggy,Tau Pok,Crabstick,Ginger,Sotong,Lobak,Chilli,Shallot,Crabby'.split(','),
    stages: [
      ['Fresh Fish!', 'They throw fish here. Leave the red zone!', 'l6 _5 @v _4 t6 o3.5 _5 lt5'],
      ['Veggie Crates', 'Hop over the greens.', 't6 y5 t4 o3.5 y6 t7 y5'],
      ['Penguin Slide', 'Low and straight, under the price boards.', 's8 s8- s8- o8 s8 _6 y4'],
      ['Fish Fight', 'Two fish, two sides.', 'l5 _5 @^ _5 lt4 _5 @v _5 o6 l7'],
      ['Free Prawns', 'A quiet corner, with snacks.', '_6c y7m _5c o4 _4c t7m _5c'],
      ['Plastic Bag Alley', 'These bags never stop spinning.', 'f6 f7 ft6 o4 y5 f8 f6 y4'],
      ['Hosing Time', 'They’re washing the floor. Stay up!', 'l4 W6x3 t3 s4 o2.5 l5 _6 t5'],
      ['Slippery Fish', 'Post, fish, post, fish.', 'st5 _5 @^ _4 o6.5 st6 _5 @^ _6 st4'],
      ['Aunties’ Queue', 'They were here first.', 'a6 a5- a6- o3 _4 a4 s7 a6'],
      ['Ah Huat Goes Fishing', 'He throws everything he’s got!', 'y5 _5 @^ _4 l6 _5 @v _6 o3 fy4 _5 @@^ _5 s6 _5 @v _4',
        { boss: { who: 'monger', lines: { 0: 'OI! MY FISH!', 2: 'FRESH ONE FOR YOU!', 5: 'TAKE THIS TUNA!', 8: 'LAST ONE, VERY CHEAP!' }, end: 'WAH, SOLD OUT!' } }],
      ['Flower Stall', 'Up and down, like a butterfly.', '_4c _6c o7.5 _6c t5w _3c l6w _5c'],
      ['Egg Tower', 'Do not. Touch. The eggs.', 'y3 y7 o7 y3 y7 y4'],
      ['Butcher’s Row', 'Chop chop! Lamps low, boards high.', 'l7 s5 l8 s4 o6 l7 s6 l8-'],
      ['Crab Basket', 'Big claws. Go where the arrow says.', 't5 _5 Cv _4 l6 _5 C^ _6 o5 _4 lt5'],
      ['Seafood Special', 'Under the first, over the second.', 'fy5 _6 @^ _7 fy4 _4 @v _3 o5 y6 f6'],
      ['Narrow Aisle', 'Breathe in. Small taps.', 'sy5n lt5 sy6n- o6 lt6- sy5n- lt5-'],
      ['Cheaper Lah!', 'Down, down, down goes the price.', 't3 lt4 _5 lt6 o6.5 s7 s8 _6'],
      ['Closing Discount', 'Everything must go. You too.', 'fy7< t4 s8 y3 o2 f7 a4 fy5>'],
      ['Pinch and Splash', 'A claw, a fish, a claw.', 's5 _5 Cv _4 t5 _5 @v _6 o7.5 l7 _5 C^ _7 y6'],
      ['The Great Crab Escape', 'Mama Crab is loose!', 'lt5 _5 Cv _4 st4 _5 C^ _6 o7 l7 W6x2 _4 t3 _5 Cv _3 ft5',
        { boss: { who: 'crab', lines: { 0: 'SNIP SNIP!', 3: 'WHO PINCHED MY PRAWN?!', 7: 'SPLASH!', 9: 'BIG PINCH!' }, end: 'BACK IN THE BASKET! 🦀' } }],
    ],
  },
  {
    id: 'voiddeck', name: 'Void Deck', icon: '🏢', about: 'Big climbs, big drops',
    friends: 'Marble,Kuti Kuti,Five Stones,Zero Point,Hopscotch,Peg,Bamboo,Kite,Goalie,Meow Meow,Letterbox,Lift,Level 13,Capteh,Yo-yo,Whistle,Saga Seed,Checkmate,Kickoff,Captain'.split(','),
    stages: [
      ['Good Morning, Blk 41', 'A big swoop to wake you up.', 't3 _5 l8 _7 o6.5 _5 t3 _4'],
      ['Two Up, One Down', 'The stairs here are funny.', 'st7 st5 st6- st4 st5- o3 st3'],
      ['Laundry Day', 'Duck under the wet shirts.', 'l6 l7- l8 o8 l6 _4 l8'],
      ['Lift Is Down', 'So fly up yourself.', '_8 y7 y5 y3 o3 _3 l7 _7'],
      ['Letterbox Lane', 'Nobody writes to pigeons.', 'y5w _4c ly5w o6 _6c y5w _4c'],
      ['Kick-Off', 'That ball is coming for you.', 'lt5 _5 @v _3 l8 o7 _6 @^ _7 t4'],
      ['Chess Uncles', 'Don’t shake their tables!', 't4 t6 t3 o3 t7 t4 t6'],
      ['Roof to Ramp', 'All the way up, all the way down.', 's8 t3 s8 o5.5 t3 s8'],
      ['Here, Kitty', 'The void deck cat is awake.', '_5 l6 _6 Cv _4 t4 o4 _5 Cv _4 l7'],
      ['King of the Void Deck', 'Meow means no.', 'lt5 _5 Cv _4 l7 _5 C^ _6 o7.5 s8 t3 _4 Cv _3 l7 _5 Cv _4',
        { boss: { who: 'cat', lines: { 0: 'MEOW?', 2: 'MEOW!', 5: 'MEEEOW!!', 9: 'HISSSS!' }, end: 'purrr… zzz' } }],
      ['Kite Weather', 'Loop up, loop down. So shiok.', '_3c _6c _3c o3 _3 _7c l7w _5c'],
      ['Bamboo Poles', 'Low, then lower, then out.', 'l7 ly7 l8 o8 _8 ly6 t4-'],
      ['Penalty Shoot-Out', 'Three kicks. Save yourself!', 't5 _5 @^ _5 _5 @v _5 o4 t4 _5 @^ _6 l7'],
      ['Yo-yo', 'Big wings needed.', 'fy3 _5 o6 l8 y3 fy7 y3 _5'],
      ['Morning Exercise', 'And stretch… and relax…', 'a5 _3 a5 _3c o4.5 a6 _4 la6'],
      ['Corridor Dash', 'Long and tight. Keep the beat.', 'sy6 sy6- sy5.5- o5 sy5- sy5.5- sy6- sy6-'],
      ['Choked Drain', 'Water’s up! Everybody up!', 't4 f3 W5x2 t3 o3 s4 _6 l7 W5x2 _4 t3'],
      ['Moving House', 'Boxes left, boxes right.', 'ly7< ly4> fy7< o5 fy3> sy6< _5'],
      ['Cat Nap', 'Fly quietly… oh no.', '_5c _6c _5 Cv _3 t3 o6 l8 _6 C^ _8 l8'],
      ['Void Deck United', 'Eleven against one pigeon!', 'lt5 _5 @v _4 t4 _4 @^ _5 o7 l8 _6 @v _4 _5 @@^ _6 l7',
        { boss: { who: 'striker', lines: { 0: 'KICK-OFF!', 3: 'PASS, PASS!', 6: 'SHOOOOT!', 8: 'BANANA KICK!' }, end: 'AIYAH, OFFSIDE!' } }],
    ],
  },
];
