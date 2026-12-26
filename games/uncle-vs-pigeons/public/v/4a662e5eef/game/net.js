// The phone's side of a party: no page and no 3D in here, so tests can run it. Keeps a state shaped like sim.js for the view and the HUD.
import { moveBird, LOOT, THROW, DT, HALL } from './sim.js'; import { assist } from './assist.js'; import { VERSION, bird, loot, shot } from './wire.js';
const mix = (a, b, k) => a + (b - a) * k, turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k, LATE = 7; // other birds are shown this many ticks ago
export function party({ url, on = {}, Socket = globalThis.WebSocket, now = () => performance.now() }) {
  let ws = null, hello = null, closed = false, retry = 0, timer = 0; const net = { s: null, id: null, side: null, room: null, code: null, token: null, stats: { fix: [], pending: 0 } };
  let snaps = [], sticks = [], batch = [], n = 0, local = 0, off = null, me = null, slip = { x: 0, y: 0, z: 0 }, news = [], soon = [], floor = [], ready = false, back = false;
  const send = m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
  function open() { clearTimeout(timer); ready = false; const w = ws = new Socket(url); w.onopen = () => { send({ ...hello, v: VERSION }); }; w.onmessage = e => { if (w === ws) hear(JSON.parse(e.data)); };
    w.onclose = e => { if (w !== ws || closed) return; ws = null; if (e?.code === 4001) { closed = true; on.no?.('elsewhere'); return; } if (net.token || retry < 2) { on.lost?.(); timer = setTimeout(open, Math.min(4000, 400 * 2 ** retry++)); } else { closed = true; on.no?.('away'); } }; w.onerror = () => {}; }
  net.create = name => { hello = { t: 'create', name }; open(); }; net.join = (code, name, token) => { hello = { t: 'join', code, name, token }; open(); };
  net.leave = () => { closed = true; send({ t: 'leave' }); clearTimeout(timer); ws?.close(); }; net.set = m => send({ t: 'set', ...m }); net.start = () => send({ t: 'start' }); net.tap = p => send({ t: 'tap', id: p.id, x: p.x, y: p.y, z: p.z });
  function hear(m) {
    if (m.t === 'in') { retry = 0; back = !!net.s && !net.s.over; Object.assign(net, { code: m.code, token: m.token, id: m.you }); hello = { t: 'join', code: m.code, name: hello.name, token: m.token }; on.in?.(m); }
    else if (m.t === 'room') { net.room = m; if (back && !m.playing) news.push({ e: { type: 'end' } }); back = false; on.room?.(m); } // (the round ended while this phone was away)
    else if (m.t === 'no') { closed = true; ws?.close(); on.no?.(m.why); }
    else if (m.t === 'go') { ready = true; back = false; net.side = m.side; net.round = m.r; net.id = m.id; snaps = []; sticks = []; batch = []; n = 0; local = 0; off = null; news = []; soon = []; slip = { x: 0, y: 0, z: 0 };
      net.s = { tick: m.snap.k, over: false, events: [], uncle: { name: m.uncle }, shots: [], loot: [], foods: HALL.tables.map((t, i) => ({ table: i, kind: t.kind, back: 0 })), pigeons: m.pigeons.map((p, i) => ({ ...p, ...bird(m.snap.p[i]) })) }; me = m.side === 'pigeon' ? net.s.pigeons.find(p => p.id === m.id) : null; take(m.snap, true); on.go?.(m); }
    else if (m.t === 's' && net.s) take(m);
  }
  function take(m, first) {
    const s = net.s, d = m.k - local; off = off === null || Math.abs(d - off) > 40 ? d : mix(off, d, .08); snaps.push({ k: m.k, p: m.p.map(bird), o: m.o, l: m.l }); floor = m.l.map(loot); if (snaps.length > 30) snaps.shift(); net.last = m; s.tick = m.k; s.foods.forEach((f, i) => { f.back = m.f[i]; }); s.uncle = { name: s.uncle.name, score: m.u[0], hits: m.u[1], thrown: m.u[2], wait: m.u[3], wind: m.u[4], stoolAt: 0 };
    if (me && !first) { const i = s.pigeons.indexOf(me), was = { x: me.x, y: me.y, z: me.z }, old = slip; sticks = sticks.filter(q => q.n > m.a); Object.assign(me, bird(m.p[i])); sticks.forEach((q, j) => ahead1(q, j + 1)); const far = Math.hypot(was.x - old.x - me.x, was.y - old.y - me.y, was.z - old.z - me.z); net.stats.fix.push(far); if (net.stats.fix.length > 6000) net.stats.fix.shift(); net.stats.pending = sticks.length;
      slip = far < 2.5 ? { x: was.x - me.x, y: was.y - me.y, z: was.z - me.z } : { x: 0, y: 0, z: 0 }; for (const k of ['x', 'y', 'z']) me[k] += slip[k]; }
    // what concerns this player is told at once, the rest when the picture has got there
    for (const e of m.e ?? []) (me && (e.id === me.id || ['throw', 'windup', 'mad', 'end', 'land'].includes(e.type)) ? news : soon).push({ e, k: m.k });
  }
  const scratch = { foods: null, loot: [], events: [], pigeons: [] };
  function ahead1(q, later) { scratch.foods = net.s.foods; scratch.loot = floor.map(l => l.age >= LOOT.land ? l : { ...l, age: l.age + later }); scratch.pigeons[0] = me; scratch.events.length = 0; moveBird(scratch, me, assist(scratch, me.id, q)); }
  /** One tick of the picture. Returns the state to draw; its events are the ones to show now. */
  net.tick = stick => {
    const s = net.s; if (!s) return s; local++; const at = local + (off ?? 0) - LATE;
    if (me) { const q = { n: ++n, x: Math.round(stick.x * 100) / 100, y: Math.round(stick.y * 100) / 100, dodge: !!stick.dodge }; sticks.push(q); if (sticks.length > 90) sticks.shift(); batch.push([q.x, q.y, +q.dodge]); if (batch.length >= 3) { if (ready) send({ t: 'i', r: net.round, n, d: batch }); batch = []; } for (const k of ['x', 'y', 'z']) { me[k] -= slip[k]; slip[k] *= .86; } ahead1(q, sticks.length); }
    let a = snaps[0], b = a; for (const q of snaps) { if (q.k <= at) a = q; b = q; if (q.k > at) break; } const k = b.k > a.k ? Math.max(0, Math.min(1, (at - a.k) / (b.k - a.k))) : 0;
    s.pigeons.forEach((p, i) => { if (p === me) return; const x = a.p[i], y = b.p[i], far = Math.hypot(y.x - x.x, y.z - x.z) > 3; Object.assign(p, x, { score: net.last.p[i][14] }); if (!far) for (const c of ['x', 'y', 'z', 'vy', 'bank']) p[c] = mix(x[c], y[c], k); p.yaw = turn(x.yaw, y.yaw, k); });
    // slippers: where they are for this player (own bird is ahead of the server, Uncle's picture a little behind)
    s.shots = (me ? net.last : a).o.map(shot).map(o => { const go = Math.max(-o.age, me ? sticks.length : at - a.k), t = go * DT; o.x += o.vx * t; o.z += o.vz * t; o.y += o.vy * t - THROW.gravity * t * t / 2; o.vy -= THROW.gravity * t; o.age += go; return o; }).filter(o => o.y > 0 && o.z > HALL.min.z - .5);
    s.loot = (me ? net.last : a).l.map(loot).map(l => { l.age += Math.max(0, me ? sticks.length : at - a.k); return l; });
    if (me) for (const k of ['x', 'y', 'z']) me[k] += slip[k];
    s.events = news.map(q => q.e); news = []; while (soon.length && soon[0].k <= at) s.events.push(soon.shift().e); if (s.events.some(e => e.type === 'end')) s.over = true; return s;
  };
  net.back = () => { sticks = []; batch = []; };
  return net;
}
