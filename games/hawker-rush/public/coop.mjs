// 👫 Co-op: up to four friends share one stall, live, each on their own phone.
// One phone opens a stall (the host) and runs the shift; friends join with its code. Friends' taps go to the host;
// several times a second the host sends every action it has applied (with the tick it happened on), so every phone
// replays exactly the same shift. The arcade server only passes messages along (it keeps rooms in memory), over a
// WebSocket where it can (pushed at once), else by HTTP.

import { arcadeServer } from './competition.mjs';
import * as Acct from './account.mjs';
import * as Local from './local.mjs';
import { RULES } from './engine.mjs';

const path = '/ai/arcade/hawker-rush/room/';
// 👫 what this game can do in a party (2: leads when the leader leaves or goes quiet, heartbeats, rejoins its seat).
// The server lets only the newest level into parties, so everyone plays on the same version.
const PARTY = 2;
let room = null; // { code, token, seat, players, state, after }
let listening = 0;
let queue = []; // (messages to go over HTTP, in order: each { id, msg })
let sending = false;
let nextId = 0; // (every message gets a rising id: the server passes a resent one on only once)
// 🔌 the WebSocket, when it's open: messages are pushed to this phone the moment they arrive, and this phone's go out
// at once (`unacked` until the server says it has them: if the connection drops, they're sent again over HTTP)
let socket = null;
let unacked = new Map();
// 📶 a local party (no internet): the leader's phone keeps it (`hub`); a friend's talks to the leader's (`local`)
let hub = null;
let local = null;

// (📴 no connection at all: say so, rather than blame the server)
const OFFLINE = () => (navigator.onLine === false ? 'You’re offline. Parties need the internet: connect, then try again.' : null);

async function call(what, body, timeout = 8000) {
  const server = await arcadeServer();
  if (!server) throw Object.assign(new Error(OFFLINE() ?? 'Co-op needs the arcade server, which isn’t available here.'), { offline: true });
  let response;
  try {
    response = await fetch(server + path + what, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeout),
    });
  } catch {
    throw Object.assign(new Error(OFFLINE() ?? "Can't reach the hawker centre right now."), { offline: true });
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(typeof data?.detail === 'string' ? data.detail : "Can't reach the hawker centre right now.");
    error.status = response.status;
    error.offline = response.status >= 500 || response.status === 429;
    throw error;
  }
  return data;
}

export const current = () => room;
/** The seat leading the party (an older server: seat 0), and whether it's this phone. */
export const leader = () => room?.host ?? 0;
export const leading = () => Boolean(room) && leader() === room.seat;
/** Hear from here on (a leader rebuilding its shift picks up its friends' taps sent after its last frame). */
export function setAfter(seq) {
  if (room) room.after = seq;
}
/** How this phone is talking to the others: 'live' (WebSocket) or 'polling' (HTTP), for a test or a status line. */
export const link = () => (room?.local ? 'local' : socket?.readyState === 1 ? 'live' : 'polling');
/** Whether this party is a local one (phones nearby, no internet). */
export const isLocal = () => Boolean(room?.local);

/** 📶 Start a local party: this phone keeps it. */
export function createLocal(name) {
  const clean = Local.cleanName(name);
  if (!clean) throw new Error('Choose a name: 2 to 16 letters or numbers.');
  shutLocal();
  hub = Local.makeHub(clean, lookOf());
  hub.rules = RULES;
  return Object.assign(fresh(hub.welcome()), { local: true });
}
/** The leader: a pairing code (QR) for one more friend nearby. `onJoin(name)` when someone comes in. */
export function nearby(onJoin) {
  if (!hub) throw new Error('Only the leader of a local party can add friends to it.');
  hub.onJoin(onJoin);
  return Local.offer(hub);
}
/** A friend: from the leader's code, the code to show back; `joined` resolves once in the party. */
export async function joinLocal(code, name) {
  const clean = Local.cleanName(name);
  if (!clean) throw new Error('Choose a name: 2 to 16 letters or numbers.');
  const pairing = await Local.answer(code, { name: clean, look: lookOf(), rules: RULES });
  if (!pairing) return null;
  return {
    code: pairing.code,
    cancel: pairing.cancel,
    joined: pairing.joined.then(({ room: welcome, link }) => {
      shutLocal();
      local = link;
      return Object.assign(fresh(welcome), { local: true });
    }),
  };
}
function shutLocal(reason = 'The leader ended the local party.') {
  hub?.close(reason);
  hub = null;
  local?.leave();
  local = null;
}

function fresh(data) {
  room = { ...data, after: 0 };
  queue = [];
  unacked = new Map();
  nextId = 0;
  return room;
}

/** Open a stall: you're the host (seat 0). */
const signedIn = () => ({ ...(Acct.current() ? { account: Acct.current().token } : {}), look: lookOf() });
// (your cook's outfit, for your friends' cards: only ids; their game draws only ones it knows)
let lookOf = () => ({});
export function setLook(fn) {
  lookOf = fn;
}

export async function create(name) {
  // (party: this game's level, the server wants the newest; account: a signed-in player's login, so the others in the
  // party can add them as a friend)
  return fresh(await call('create', { name, party: PARTY, ...signedIn() }));
}

/** Join a friend's stall with its code. */
export async function join(code, name) {
  return fresh(await call('join', { code: String(code).trim().toUpperCase(), name, party: PARTY, ...signedIn() }));
}

/** 👫 Back in a party this phone was in (after a reload or reopening the game): the same seat, if it's still there.
 * Goes on from the last message the server had from this phone. Throws (status 404/403) if the party is gone. */
export async function resume({ code, token }) {
  if (code === Local.CODE) throw Object.assign(new Error('The local party has ended.'), { status: 404 });
  room = { code, token, after: 0 };
  queue = [];
  unacked = new Map();
  try {
    const data = await call('replay', { code, token, after: 2 ** 31 - 1 });
    nextId = data.lastId ?? 0;
    room = { code, token, seat: data.seat, players: data.players, state: data.state, host: data.host ?? 0, after: data.seq };
    return room;
  } catch (error) {
    room = null;
    throw error;
  }
}

/** The shift in progress, from its start: every message (from everyone), for a phone joining late or coming back. */
export async function replayShift() {
  if (!room) return [];
  if (room.local) return (hub ? hub.replay(0) : await local.replay(0)).messages;
  const out = [];
  let after = 0;
  for (let page = 0; page < 20 && room; page++) {
    const data = await call('replay', { code: room.code, token: room.token, after }, 15000);
    out.push(...data.messages);
    if (!data.more || !data.messages.length) break;
    after = data.messages[data.messages.length - 1].seq;
  }
  return out;
}

/** Send a message: at once over the WebSocket, or else over HTTP, one at a time and in order (the host's frames are
 * merged while one is on its way). */
export function send(msg) {
  if (!room) return;
  if (room.local) {
    if (hub) hub.send(0, msg);
    else local?.send(msg);
    return;
  }
  if (socket?.readyState === 1 && !queue.length && !sending) {
    const item = { id: ++nextId, msg };
    unacked.set(item.id, item);
    socket.send(JSON.stringify(item));
    return;
  }
  // (never into the message already on its way, nor one sent before (the server may have it already, and would pass
  // on a resent one only once: what was added to it would be lost), and never past what one message may carry)
  const last = queue.length > (sending ? 1 : 0) ? queue[queue.length - 1] : null;
  if (msg.t === 'frames' && last?.msg.t === 'frames' && !last.sent && last.msg.actions.length + msg.actions.length <= 100) {
    last.msg.upTo = msg.upTo;
    last.msg.actions.push(...msg.actions);
  } else queue.push({ id: ++nextId, msg: msg.t === 'frames' ? { ...msg, actions: [...msg.actions] } : msg });
  pump();
}

async function pump() {
  if (sending) return;
  sending = true;
  while (queue.length && room) {
    const { id, msg } = queue[0];
    try {
      await call('send', { code: room.code, token: room.token, id, msg });
      queue.shift();
    } catch (error) {
      if (!error.offline) queue.shift(); // (a refused message is dropped; a lost connection is retried)
      else await new Promise(done => setTimeout(done, 400));
    }
  }
  sending = false;
}

/** News from the server (pushed, or pulled): only what's newer than what this phone has (never twice, never skipped
 * when it changes from one way to the other). */
function deliver(data, on) {
  if (Number.isInteger(data.lastId)) nextId = Math.max(nextId, data.lastId); // (never below what the server has)
  const list = (data.messages ?? []).filter(m => m.seq > room.after);
  room.after = list.length ? list[list.length - 1].seq : Math.max(room.after, data.seq ?? 0);
  if (data.players) room.players = data.players;
  if (data.state) room.state = data.state;
  if (Number.isInteger(data.host)) room.host = data.host;
  on.info?.(data);
  if (list.length) on.messages?.(list);
}

/** Lost the WebSocket: what it hadn't confirmed goes again over HTTP (with the same ids), first. */
function dropSocket() {
  const ws = socket;
  socket = null;
  if (ws && ws.readyState < 2) ws.close();
  if (unacked.size) {
    queue.unshift(...[...unacked.values()].sort((a, b) => a.id - b.id).map(item => ({ ...item, sent: true })));
    unacked = new Map();
    pump();
  }
}

/** Try the WebSocket: resolves true once it's open (then it delivers the news), false if it can't. */
async function openSocket(on, id) {
  const server = await arcadeServer().catch(() => null);
  if (!server || !room || typeof WebSocket === 'undefined') return false;
  // (hb: this phone sends a heartbeat every 5 s, so the party knows it's here: and knows when it's gone)
  const url = server.replace(/^http/, 'ws') + path + `ws?code=${encodeURIComponent(room.code)}&token=${encodeURIComponent(room.token)}&after=${room.after}&hb=1`;
  return new Promise(resolve => {
    let ws;
    try {
      ws = new WebSocket(url);
    } catch {
      resolve(false);
      return;
    }
    const timer = setTimeout(() => { ws.close(); resolve(false); }, 5000);
    ws.onopen = () => {
      clearTimeout(timer);
      if (id !== listening || !room) {
        ws.close();
        resolve(false);
        return;
      }
      socket = ws;
      ws.heardAt = performance.now();
      ws.beat = setInterval(() => {
        if (ws.readyState === 1 && !document.hidden) ws.send('{"ping":1}');
        // (the server says something at least every 15 s: silence for 20 means the connection died without closing,
        // e.g. the signal went; drop it and connect again)
        if (ws === socket && performance.now() - ws.heardAt > 20000) dropSocket();
      }, 5000);
      resolve(true);
    };
    ws.onmessage = event => {
      if (ws !== socket) return;
      ws.heardAt = performance.now();
      let data;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      if ('ack' in data) unacked.delete(data.ack);
      if ('nack' in data) { // (too many at once: that one goes again over HTTP, in its place (in order), shortly)
        const item = unacked.get(data.nack);
        unacked.delete(data.nack);
        if (item) {
          const at = queue.findIndex((q, k) => q.id > item.id && !(k === 0 && sending));
          queue.splice(at < 0 ? queue.length : at, 0, { ...item, sent: true });
          setTimeout(pump, 1000);
        }
      }
      if (data.closed) {
        room = null;
        dropSocket();
        on.closed?.(data.closed);
        return;
      }
      if ('messages' in data || data.ping) deliver(data, on);
    };
    ws.onclose = () => {
      clearTimeout(timer);
      clearInterval(ws.beat);
      if (ws === socket) dropSocket();
      resolve(false);
    };
    ws.onerror = () => {};
  });
}

/**
 * Hear the others: `on.messages(list)`, `on.info({players, state})`, `on.closed(reason)`. Returns a stop function.
 * Over the WebSocket where it can (news pushed the moment it's here); else short long-polls, one after another, while
 * it keeps trying the WebSocket again now and then.
 */
// (the phone's connection is back, or the game is in view again: try the live connection now, not at the next turn)
let retryNow = () => {};
if (typeof window !== 'undefined') {
  addEventListener('online', () => { dropSocket(); retryNow(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !socket) retryNow(); });
}

export function listen(on) {
  const id = ++listening;
  if (room?.local) {
    const hear = data => { if (id === listening && room) deliver(data, on); };
    if (hub) {
      const stop = hub.watch(hear);
      return () => { stop(); if (id === listening) listening++; };
    }
    if (local) {
      local.closed = reason => {
        if (id !== listening) return;
        room = null;
        local = null;
        on.closed?.(reason);
      };
      local.listen(hear);
    }
    return () => { if (id === listening) listening++; };
  }
  (async () => {
    let failures = 0, nextTry = 0;
    retryNow = () => { nextTry = 0; failures = 0; };
    while (room && id === listening) {
      if (socket) { // (live: wait while it lasts)
        await new Promise(done => setTimeout(done, 250));
        continue;
      }
      if (performance.now() >= nextTry) {
        nextTry = performance.now() + 8000;
        if (await openSocket(on, id)) continue;
      }
      try {
        const data = await call('pull', { code: room.code, token: room.token, after: room.after }, 15000);
        if (id !== listening || !room) return;
        failures = 0;
        deliver(data, on);
      } catch (error) {
        if (id !== listening) return;
        if (error.status === 404 || error.status === 403) {
          room = null;
          on.closed?.(error.message);
          return;
        }
        failures++;
        on.trouble?.(failures);
        await new Promise(done => setTimeout(done, Math.min(3000, 300 * failures)));
      }
    }
  })();
  return () => {
    if (id === listening) listening++;
    dropSocket();
  };
}

/** Leave the stall (the host leaving closes it for everyone). */
export async function leave() {
  const was = room;
  room = null;
  if (was?.local) {
    listening++;
    shutLocal();
    return;
  }
  listening++;
  queue = [];
  unacked = new Map();
  dropSocket();
  if (was) await call('leave', { code: was.code, token: was.token }).catch(() => {});
}

export const EMOTES = {
  nice: '👍 Nice!',
  help: '🆘 Help!',
  drinks: '☕ I’ll do drinks',
  cooking: '🍳 I’ll cook',
  hurry: '⏰ Hurry!',
  thanks: '🙏 Thanks!',
  hi: '👋 Hi!',
  ready: '✅ Ready!',
  wait: '✋ Wait for me',
  burning: '🔥 It’s burning!',
  serve: '🍽️ Serve them!',
  oops: '😅 Oops!',
  haha: '😂 Haha',
  gg: '🎉 Good game!',
  again: '🔁 One more?',
  bye: '👋 Bye!',
};
/** In the party (between shifts) and the 💬 menu in a shift: every phrase, in this order. */
export const SAY_ORDER = ['hi', 'ready', 'wait', 'help', 'drinks', 'cooking', 'burning', 'serve', 'hurry', 'nice', 'thanks', 'oops', 'haha', 'gg', 'again', 'bye'];
export const COLOURS = ['#ffcc6f', '#7fd0ff', '#ff8fb8', '#9ce0a1'];
