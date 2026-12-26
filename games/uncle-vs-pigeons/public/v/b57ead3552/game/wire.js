// What travels between the server and the phones. Shared, so both sides always agree.
export const VERSION = 1, SNAP = 3; // a snapshot every 3 ticks
const FOODS = [null, 'satay', 'drumstick', 'rice'], r = v => Math.round(v * 1e4) / 1e4;
export const pack = (s, ack) => ({ t: 's', k: s.tick, a: ack,
  p: s.pigeons.map(p => [r(p.x), r(p.y), r(p.z), r(Math.atan2(Math.sin(p.yaw), Math.cos(p.yaw))), r(p.vy), r(p.speed), r(p.bank), FOODS.indexOf(p.food), p.state === 'down' ? 1 : 0, p.t, p.roll, p.side, p.cool, p.guard, p.score]),
  o: s.shots.map(o => [o.id, r(o.x), r(o.y), r(o.z), r(o.vx), r(o.vy), r(o.vz), o.age, o.stool ? 1 : 0, o.lock]), f: s.foods.map(f => f.back), u: [s.uncle.score, s.uncle.hits, s.uncle.thrown, s.uncle.wait, s.uncle.wind && { t: s.uncle.wind.t, stool: s.uncle.wind.stool, lock: s.uncle.wind.lock }] });
export const bird = a => ({ x: a[0], y: a[1], z: a[2], yaw: a[3], vy: a[4], speed: a[5], bank: a[6], food: FOODS[a[7]], state: a[8] ? 'down' : 'fly', t: a[9], roll: a[10], side: a[11], cool: a[12], guard: a[13], score: a[14] });
export const shot = a => ({ id: a[0], x: a[1], y: a[2], z: a[3], vx: a[4], vy: a[5], vz: a[6], age: a[7], stool: !!a[8], lock: a[9] });
