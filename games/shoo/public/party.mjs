// 👫 A race party: this phone's seat in it, and its live connection to the arcade server (the server's side is
// shoo_rooms.py). The server tells the whole state of the party whenever it changes, so nothing depends on having heard
// every message; a dropped connection simply comes back and hears the state again.
import { ENGINE_VERSION } from './engine.mjs';
import { NEXT_RACE_VERSION, RACE_VERSION } from './race.mjs';

export const PARTY_VERSION = `${ENGINE_VERSION}.${RACE_VERSION}`; // (everyone in a party plays by the same rules)
export const NEXT_PARTY_VERSION = `${ENGINE_VERSION}.${NEXT_RACE_VERSION}`;
export const CODE = /^[A-HJ-NP-Z2-9]{5}$/;
export const EMOTES = ['👋 Hello!', '👍 Ready!', '✋ Wait ah', '🏁 Go go go!', '😱 So fast!', '👏 Good race!', '🔁 Again!', '🙈 Alamak!'];
const path = '/ai/arcade/shoo/room/';
const BEAT = 250;
const PING_EVERY = 2500;
const SILENCE = 8000;        // without a word this long, the connection is taken for dead
const RETRIES = [300, 1000, 2000, 4000];
const SAMPLES = 8;
const DRIFT = 15;            // ms: smaller differences between clocks aren't worth a jump in the middle of a race
const ENDED = [400, 403, 404, 409, 426]; // (the server says there's no way back; anything else is worth another try)

export const tidyCode = value => String(value ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

/** `address()` resolves to the server's address, or null. `on`: { state, snap, skill, emote, error, closed, link }. */
export function createParty({ address, on, staging = false, WebSocket = globalThis.WebSocket, storage }) {
  const version = staging ? NEXT_PARTY_VERSION : PARTY_VERSION;
  const seatKey = staging ? 'shoo-party-next' : 'shoo-party';
  if (!storage) try { storage = globalThis.sessionStorage; } catch { /* Not allowed: the party lasts until a reload. */ }
  let seat = null;           // { code, token, you }
  let state = null;
  let socket = null;
  let live = false;          // (the server has told us the state on this connection)
  let tries = 0;
  let retryAt = 0;
  let heardAt = 0;
  let pingedAt = 0;
  let samples = [];
  let offset = null;         // (the server's clock, less ours)
  let synced = false;        // (checked on this connection, and since the phone last slept)
  let finish = null;         // { message, sentAt }: sent until the state shows it
  let quitting = null;       // (likewise, a race given up)
  const declined = new Set(); // races of this party this phone doesn't fly (any more)
  let busy = false;
  let timer = 0;

  const now = () => performance.now();
  const hidden = () => globalThis.document?.hidden === true;

  function keep() {
    try {
      if (seat) storage.setItem(seatKey, JSON.stringify({ ...seat, declined: [...declined].slice(-1) }));
      else storage.removeItem(seatKey);
    } catch { /* Without storage a reload simply leaves the party. */ }
  }

  async function call(what, body) {
    const server = await address();
    if (!server) throw new Error('Can’t reach the race server right now. Check your internet and try again.');
    let response;
    try {
      response = await fetch(server + path + what, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000),
      });
    } catch {
      throw new Error('Can’t reach the race server right now. Check your internet and try again.');
    }
    const data = await response.json().catch(() => null);
    if (response.ok && data) return data;
    // ("Not Found" is a server that doesn't have race parties yet; a wrong code has its own words)
    throw new Error(typeof data?.detail === 'string' && data.detail !== 'Not Found' ? data.detail :
      'Can’t reach the race server right now. Try again in a moment.');
  }

  function sit(joined) {
    end(); // (whatever was left of another party)
    seat = { code: joined.code, token: joined.token, you: joined.you };
    keep();
    open();
    return seat;
  }

  async function enter(what, body, wanted = () => true) {
    const joined = await call(what, { ...body, v: version });
    if (wanted()) return sit(joined);
    call('leave', { code: joined.code, token: joined.token }).catch(() => {});
    return null;
  }

  function send(message) {
    if (!live || socket?.readyState !== 1) return false;
    socket.send(JSON.stringify(message));
    return true;
  }

  function setLive(value) {
    if (live === value) return;
    live = value;
    on.link?.(live);
  }

  function drop() {
    const old = socket;
    socket = null;
    setLive(false);
    if (!old) return;
    old.onopen = old.onmessage = old.onclose = old.onerror = null;
    try { old.close(); } catch { /* It never opened. */ }
  }

  function retry() {
    drop();
    retryAt = now() + RETRIES[Math.min(tries++, RETRIES.length - 1)];
  }

  async function open() {
    timer ||= setInterval(beat, BEAT);
    drop();
    retryAt = Infinity;
    const mine = seat;
    const server = await address();
    if (seat !== mine || socket) return;
    if (!server) { retry(); return; }
    heardAt = now();
    let ws;
    try { ws = new WebSocket(server.replace(/^http/, 'ws') + path + 'ws'); } catch { retry(); return; }
    socket = ws;
    ws.onopen = () => {
      ws.send(JSON.stringify({ t: 'hello', code: seat.code, token: seat.token, v: version }));
      samples = [];
      synced = false;
      ping();
    };
    ws.onmessage = event => {
      let message;
      try { message = JSON.parse(event.data); } catch { return; }
      heardAt = now();
      hear(message);
    };
    ws.onclose = ws.onerror = () => { if (socket === ws) retry(); };
  }

  function ping() {
    pingedAt = now();
    if (socket?.readyState === 1) socket.send(JSON.stringify({ t: 'ping', c: pingedAt }));
  }

  /** Our clocks: of the last few answers, the quickest says best how far apart they are. */
  function sync({ c, s }) {
    const trip = now() - c;
    if (!(trip >= 0) || !Number.isFinite(s)) return;
    samples.push({ trip, offset: s - (c + trip / 2) });
    if (samples.length > SAMPLES) samples.shift();
    const first = offset === null;
    const best = samples.reduce((quickest, sample) => sample.trip <= quickest.trip ? sample : quickest).offset;
    if (first || samples.length < 5 || Math.abs(best - offset) > DRIFT) offset = best;
    if (synced) return;
    synced = true;
    if (live && state) on.state(state); // (a race can only be joined once the clocks agree)
  }

  function hear(message) {
    if (message.t === 'snap') on.snap(message);
    else if (message.t === 'skill') on.skill(message);
    else if (message.t === 'pong') sync(message);
    else if (message.t === 'state') {
      state = message;
      tries = 0;
      if (!live) {
        setLive(true);
        send({ t: 'busy', b: busy });
      }
      const { race } = state;
      const flying = race && !race.over && race.racers.some(({ id, status }) => id === seat.you && status === 'flying') ? race.id : 0;
      if (finish?.message.r !== flying) finish = null;
      if (quitting?.message.r !== flying) quitting = null;
      if (flying && declined.has(flying) && !quitting) quitting = { message: { t: 'quit', r: flying }, sentAt: -Infinity };
      on.state(state);
    } else if (message.t === 'emote') on.emote(message);
    else if (message.t === 'error') on.error(message.message);
    else if (message.t === 'closed') {
      if (ENDED.includes(message.status)) end(message.message);
      else retry();
    }
  }

  function end(message) {
    const was = seat;
    drop();
    clearInterval(timer);
    timer = 0;
    seat = state = finish = quitting = offset = null;
    synced = false;
    declined.clear();
    samples = [];
    tries = 0;
    keep();
    if (was) on.closed(message);
  }

  function beat() {
    if (!seat || hidden()) return; // (out of sight we're quiet: the others see "away", and the lead passes on)
    const time = now();
    if (!socket) {
      if (time >= retryAt) open();
      return;
    }
    if (time - heardAt > SILENCE) { retry(); return; }
    if (time - pingedAt >= (samples.length < 5 ? BEAT * .8 : PING_EVERY)) ping();
    for (const last of [finish, quitting]) {
      if (!last || time - last.sentAt < 1000) continue;
      last.sentAt = time;
      send(last.message);
    }
  }

  globalThis.document?.addEventListener?.('visibilitychange', () => {
    if (hidden() || !seat) return;
    // (a phone's clock may stand still while it sleeps, and its connection may be gone without a word)
    samples = [];
    synced = false;
    tries = 0;
    if (socket) {
      heardAt = now() - SILENCE + 2500;
      ping();
    } else open();
  });

  return {
    get seat() { return seat; },
    get state() { return state; },
    get live() { return live; },
    get leading() { return Boolean(seat && state && state.host === seat.you); },
    /** The server's clock now (ms), or null until it's known. */
    now: () => offset === null ? null : now() + offset,
    /** Whether that can be trusted to join a race by. */
    get synced() { return synced; },
    /** One of the server's times on our own clock (performance.now). */
    local: time => time - offset,
    /** `wanted()`: still, by the time the server answers? (If not, the seat is given back: resolves to null.) */
    create: async (name, mode, wanted) => enter('create', { name, mode }, wanted),
    join: async (code, name, wanted) => enter('join', { code: tidyCode(code), name }, wanted),
    /** Back to the seat from before a reload, if there was one. */
    resume() {
      try {
        const kept = JSON.parse(storage.getItem(seatKey));
        if (!CODE.test(kept?.code) || typeof kept.token !== 'string' || !Number.isInteger(kept.you)) return false;
        sit(kept);
        for (const r of Array.isArray(kept.declined) ? kept.declined : []) if (Number.isInteger(r)) declined.add(r);
        keep();
        return true;
      } catch { return false; }
    },
    leave() {
      if (!seat) return;
      const { code, token } = seat;
      call('leave', { code, token }).catch(() => {}); // (unreachable: the seat is given up after a while)
      seat = null; // (so it isn't told as news)
      end();
    },
    start: () => send({ t: 'start' }),
    /** The leader: how many computer pigeons fly along. */
    ai: n => send({ t: 'ai', n }),
    /** The leader: how the next race is won (see MODES in race.mjs). */
    mode: m => send({ t: 'mode', m }),
    aiPositions: message => send({ t: 'aipos', ...message }),
    emote: e => send({ t: 'emote', e }),
    /** Give up a race, for good: it isn't offered again, whatever the server still says before it hears of this. */
    quit(r) {
      if (!seat) return;
      declined.add(r);
      keep(); // (a reload doesn't bring it back either)
      quitting = { message: { t: 'quit', r }, sentAt: now() };
      send(quitting.message);
    },
    declined: r => declined.has(r),
    busy(value) {
      if (busy === value) return;
      busy = value;
      send({ t: 'busy', b: busy });
    },
    /** Your latest position. Replaceable, so it's skipped while the line is slow. */
    position(message) {
      if (!socket || socket.bufferedAmount > 1000) return;
      send({ t: 'pos', ...message });
    },
    /** About a power-up: { t: 'skill' | 'struck', … } (see chaos.mjs). */
    power: send,
    finish(message) {
      finish = { message: { t: 'finish', ...message }, sentAt: now() };
      send(finish.message);
    },
  };
}
