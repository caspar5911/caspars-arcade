// 👋 Friends (for players with an account): who's on and what they're cooking, party invites, and chat between
// friends. The phone checks in every 15 seconds while the game is open (every 2 while a chat is open); the server keeps
// the friendships and the last week of messages, and cleans every message before anyone sees it.
import { arcadeServer } from './competition.mjs';
import * as Acct from './account.mjs';

const READ_KEY = 'hawker-rush-chat-read';
const EVERY = 15000;
const CHATTING = 2000;

let state = null;      // { me, friends, asked, sent, blocked }
let messages = new Map(); // friend name (lower case) -> [{ id, from, to, text, at }]
let cursor = 0;
let user = null;       // (whose friends these are: logging out or in as someone else starts afresh)
let timer = 0;
let busy = false;
let chattingWith = null;
let statusOf = () => ({ state: 'home' });
const heard = new Set();

export class SocialError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.status = status;
  }
}

async function call(what, body = {}) {
  const a = Acct.current();
  if (!a) throw new SocialError('Sign in to have friends.', 401);
  const server = await arcadeServer().catch(() => null);
  if (!server) throw new SocialError('Can’t reach the game server right now.');
  let response;
  try {
    response = await fetch(server + '/ai/arcade/hawker-rush/social/' + what, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + a.token },
      body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new SocialError('Can’t reach the game server right now.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new SocialError(typeof data.detail === 'string' ? data.detail : 'Something went wrong. Try again.', response.status);
  return data;
}

function reads() {
  try {
    const r = JSON.parse(localStorage.getItem(READ_KEY) ?? '{}');
    return r && typeof r === 'object' && r.user === user ? r : { user, seen: {} };
  } catch {
    return { user, seen: {} };
  }
}

function markRead(name) {
  const list = messages.get(name.toLowerCase()) ?? [];
  if (!list.length) return;
  const r = reads();
  r.seen[name.toLowerCase()] = list[list.length - 1].id;
  try {
    localStorage.setItem(READ_KEY, JSON.stringify(r));
  } catch {
    // (just for now)
  }
}

function take(list) {
  for (const m of list) {
    const other = (m.from === state?.me ? m.to : m.from).toLowerCase();
    const thread = messages.get(other) ?? [];
    if (thread.some(x => x.id === m.id)) continue;
    thread.push(m);
    thread.sort((a, b) => a.id - b.id);
    if (thread.length > 200) thread.splice(0, thread.length - 200);
    messages.set(other, thread);
  }
}

/** Check in now: the friends' news comes to `on.update(state)`; new messages to `on.message(m)`; invites to `on.invite(i)`. */
async function check(on) {
  const a = Acct.current();
  if (!a) {
    if (user) reset();
    on.update?.(null);
    return;
  }
  if (user !== a.username.toLowerCase()) {
    reset();
    user = a.username.toLowerCase();
  }
  if (busy || document.hidden) return;
  busy = true;
  try {
    const fresh = cursor === 0;
    const data = await call('poll', { status: statusOf(), after: cursor });
    state = { me: data.me, friends: data.friends, asked: data.asked, sent: data.sent, blocked: data.blocked };
    take(data.messages);
    cursor = data.cursor;
    if (!fresh) for (const m of data.messages) if (m.from !== data.me && !heard.has(m.id)) on.message?.(m);
    for (const m of data.messages) heard.add(m.id);
    if (chattingWith) markRead(chattingWith);
    for (const i of data.invites) on.invite?.(i);
    on.update?.(state);
  } catch (error) {
    if (error.status === 401) on.update?.(null);
  } finally {
    busy = false;
  }
}

function reset() {
  state = null;
  messages = new Map();
  cursor = 0;
  user = null;
  heard.clear();
}

/** Start checking in (`status()`: what this phone is doing now, as known words only). */
export function start(on, status) {
  statusOf = status;
  const loop = async () => {
    await check(on);
    clearTimeout(timer);
    timer = setTimeout(loop, chattingWith ? CHATTING : EVERY);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) now(); });
  const now = () => { clearTimeout(timer); timer = setTimeout(loop, 0); };
  loop();
  return now;
}

export const current = () => state;
export const thread = name => messages.get(String(name).toLowerCase()) ?? [];
export function unread(name) {
  const seen = reads().seen[String(name).toLowerCase()] ?? 0;
  return thread(name).filter(m => m.id > seen && m.from !== state?.me).length;
}
export const unreadAll = () => (state?.friends ?? []).reduce((n, f) => n + unread(f.name), 0);
export function chatting(name) {
  chattingWith = name;
  if (name) markRead(name);
}

export const add = name => call('add', { name });
export const accept = name => call('accept', { name });
export const remove = name => call('remove', { name });
export const block = name => call('block', { name });
export const unblock = name => call('unblock', { name });
export const report = name => call('report', { name });
export const invite = (to, room) => call('invite', { to, code: room.code, room: room.token });
export async function say(to, text) {
  const m = await call('say', { to, text });
  take([m]);
  heard.add(m.id);
  markRead(to);
  return m;
}
