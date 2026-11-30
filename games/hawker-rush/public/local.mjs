// 📶 A local party: friends in the same place play together with no internet (one Wi-Fi, or a phone's hotspot).
// The leader's phone keeps the party itself (a small copy of the game server's party room, the same messages, so the
// shift works exactly as online), and each friend's phone talks to it directly (WebRTC). With no server to introduce
// them, two phones pair by QR codes: the leader shows one, the friend scans it and shows one back, the leader scans
// that. The camera is on while pairing; that's also what lets phones on a network find each other's addresses.

const MAX_PLAYERS = 4;
const AWAY = 20;            // seconds without a word from a phone before it shows as away
const QUIET = 25;           // seconds without a word from the leader's phone before a friend's gives up
const PING = 5;             // seconds between heartbeats
const MAX_LOG = 4000;
const KINDS = new Set(['base', 'add', 'cook', 'serve', 'bin-dish', 'bin-burnt', 'cook-dish', 'flip', 'take']);
const WORD = /^[a-zA-Z][a-zA-Z0-9-]{0,19}$/;
const LOOK_ID = /^[a-z][A-Za-z0-9]{1,20}$/;
export const CODE = 'LOCAL';
const now = () => performance.now() / 1000;

/** A name as the game server would take it: letters, numbers, spaces and . ' - only, 2 to 16 of them (or ''). */
export function cleanName(raw) {
  const name = String(raw ?? '').replace(/[^\p{L}\p{N} .'-]/gu, ' ').split(/\s+/).join(' ').slice(0, 16).trim();
  return name.length >= 2 && /[\p{L}\p{N}]/u.test(name) ? name : '';
}
const cleanLook = raw => Object.fromEntries(Object.entries(raw && typeof raw === 'object' ? raw : {})
  .filter(([k, v]) => ['hat', 'apron', 'extra', 'title'].includes(k) && typeof v === 'string' && LOOK_ID.test(v)));
const operand = v => (typeof v === 'string' && WORD.test(v)) || (Number.isInteger(v) && v >= 0 && v <= 20);

/** A friend's message, in its checked shape (a friend may only tap and cheer), or null. */
function cleanFromFriend(msg) {
  if (!msg || typeof msg !== 'object') return null;
  if (msg.t === 'act') {
    const b = msg.b ?? -1;
    return KINDS.has(msg.kind) && operand(msg.a) && Number.isInteger(b) && b >= -1 && b <= 20 ? { t: 'act', kind: msg.kind, a: msg.a, b } : null;
  }
  if (msg.t === 'emote') return typeof msg.e === 'string' && /^[a-z]{1,12}$/.test(msg.e) ? { t: 'emote', e: msg.e } : null;
  return null;
}

// ------------------------------------------------------------------------------------------------ the leader's party
/** The party, kept on the leader's phone. `onJoin(name)` when a friend comes in. */
export function makeHub(name, look) {
  const room = { seats: [{ name, look: cleanLook(look), seen: now(), joined: 0 }, null, null, null], log: [], seq: 0, since: 0, state: 'lobby' };
  const peers = new Map(); // seat -> { send(data), after, told }
  let soon = 0;
  let closed = false;
  const listeners = { join: () => {} };

  const away = seat => seat !== 0 && now() - room.seats[seat].seen > AWAY;
  const info = () => ({
    state: room.state, host: 0,
    players: room.seats.flatMap((p, seat) => (p ? [{ seat, name: p.name, ...(away(seat) ? { away: true } : {}), ...(Object.keys(p.look).length ? { look: p.look } : {}) }] : [])),
  });
  function add(from, msg) {
    room.seq++;
    room.log.push({ seq: room.seq, from, ...msg });
    if (room.log.length > MAX_LOG) room.log.splice(0, room.log.length - MAX_LOG);
    later();
    return room.seq;
  }
  // (as the server: a phone new to the party gets nothing old, only the day picked; one joining mid-shift, the shift)
  function news(seat, after) {
    let picked = [];
    if (after <= 0) {
      if (room.state === 'playing') after = room.since;
      else {
        after = room.seats[seat]?.joined ?? 0;
        picked = room.log.filter(m => m.t === 'day' && m.from !== seat && m.seq <= after).slice(-1);
      }
    }
    return [...picked, ...room.log.filter(m => m.seq > after && m.from !== seat)].slice(0, 600);
  }
  function notify(force = false) {
    soon = 0;
    if (closed) return;
    const now = info();
    const key = JSON.stringify(now);
    for (const [seat, peer] of peers) {
      const list = news(seat, peer.after);
      if (list.length || peer.first) {
        peer.send({ messages: list, seq: room.seq, lastId: 0, ...now });
        if (list.length) peer.after = list[list.length - 1].seq;
        peer.first = false;
        peer.told = key;
      } else if (force || peer.told !== key) {
        peer.send({ ping: 1, ...now });
        peer.told = key;
      }
    }
  }
  // (news goes out a moment later, never from inside the call that made it)
  function later() {
    if (!soon) soon = setTimeout(notify, 0);
  }
  const ticker = setInterval(() => notify(false), 1000); // (someone turning away, or back)
  const pinger = setInterval(() => notify(true), 15000); // (and a word now and then: the friends know it's here)

  /** A message from a seat (0: the leader). */
  function send(seat, msg) {
    if (closed || !room.seats[seat]) return;
    room.seats[seat].seen = now();
    if (seat !== 0) {
      const clean = cleanFromFriend(msg);
      if (clean) add(seat, clean);
      return;
    }
    if (msg.t === 'handover') { // (the leader quit the shift: with nobody to take it over, it ends)
      if (room.state === 'playing') {
        room.state = 'lobby';
        add(0, { t: 'lobby' });
      }
      return;
    }
    if (msg.t === 'start') {
      room.state = 'playing';
      room.since = room.seq;
    } else if (msg.t === 'lobby' || msg.t === 'over') room.state = 'lobby';
    add(0, msg);
  }
  function leave(seat) {
    if (!room.seats[seat] || seat === 0) return;
    room.seats[seat] = null;
    peers.get(seat)?.close?.();
    peers.delete(seat);
    add(-1, { t: 'roster' });
  }
  /** The whole shift so far (for a phone joining it late), as the server's replay. */
  function replay(seat, after = 0) {
    const base = room.state === 'playing' ? room.since : room.seq;
    return { messages: room.log.filter(m => m.seq > Math.max(base, after)).slice(0, 2000), more: false, seq: room.seq, lastId: 0, seat, ...info() };
  }

  /** A friend's phone, connected: it says hello, and gets a seat (or why not). */
  function attach(channel) {
    let seat = null;
    const say = data => {
      if (channel.readyState === 'open') channel.send(JSON.stringify(data));
    };
    channel.addEventListener('message', event => {
      let data;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      if (seat === null) {
        if (!data?.hello) return;
        const h = data.hello;
        const name = cleanName(h.name);
        const free = room.seats.indexOf(null);
        const why = h.rules !== hub.rules ? 'Your game and the leader’s are different versions. Open the game once with internet on both phones, then try again.'
          : !name ? 'Choose a name first: 2 to 16 letters or numbers.'
            : free < 0 ? 'This party already has four cooks.' : closed ? 'This party has closed.' : null;
        if (why) {
          say({ refused: why });
          setTimeout(() => channel.close(), 500);
          return;
        }
        seat = free;
        room.seats[seat] = { name, look: cleanLook(h.look), seen: now(), joined: room.seq };
        say({ welcome: { code: CODE, token: 'local-' + seat, seat, ...info() } });
        peers.set(seat, { send: say, after: 0, first: true, told: null, close: () => channel.close() });
        add(-1, { t: 'roster' });
        listeners.join(name);
        return;
      }
      if (room.seats[seat]) room.seats[seat].seen = now();
      if (data.bye) leave(seat);
      else if (data.replay !== undefined) say({ replayed: replay(seat, Number(data.replay) || 0), rid: data.rid });
      else if (data.msg) {
        send(seat, data.msg);
        if (data.id) say({ ack: data.id });
      }
    });
    channel.addEventListener('close', () => {
      if (seat !== null) leave(seat);
    });
  }

  const hub = {
    rules: null,
    info,
    send,
    replay: after => replay(0, after),
    attach,
    onJoin: fn => { listeners.join = fn; },
    /** The leader's own phone hears the party here (as a friend's hears it from the leader). */
    watch(fn) {
      peers.set(0, { send: fn, after: 0, first: true, told: null });
      later();
      return () => peers.delete(0);
    },
    welcome: () => ({ code: CODE, token: 'local-0', seat: 0, ...info() }),
    close(reason) {
      if (closed) return;
      for (const [seat, peer] of peers) if (seat !== 0) { peer.send({ closed: reason }); setTimeout(() => peer.close?.(), 300); }
      closed = true;
      clearInterval(ticker);
      clearInterval(pinger);
      clearTimeout(soon);
    },
  };
  return hub;
}

// ------------------------------------------------------------------------------------------------ pairing
const ICE = { iceServers: [] }; // (no internet: only the phones' own addresses)

async function gathered(pc) {
  if (pc.iceGatheringState === 'complete') return;
  await new Promise(done => {
    const timer = setTimeout(done, 4000);
    pc.addEventListener('icegatheringstatechange', () => {
      if (pc.iceGatheringState === 'complete') {
        clearTimeout(timer);
        done();
      }
    });
  });
}

// (a QR code holds the connection details: squeezed, the ones a phone never uses on a local network left out)
function slim(sdp) {
  return sdp.split(/\r?\n/).filter(line => line && !/^a=candidate:\S+ \d+ tcp /i.test(line)).join('\r\n') + '\r\n';
}
const b64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function squeeze(text, how) {
  const stream = new Blob([text]).stream().pipeThrough(new (how === 'in' ? CompressionStream : DecompressionStream)('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
const canSqueeze = typeof CompressionStream === 'function';

// (short codes scan far more easily: only what differs between phones goes in (the ICE login, the DTLS fingerprint,
// the addresses); every phone writes the rest the same way. "HR2" + o|a + ufrag|pwd|fingerprint|host~port,host~port)
function brief(sdp) {
  const get = re => (sdp.match(re) ?? [])[1];
  const ufrag = get(/a=ice-ufrag:(\S+)/), pwd = get(/a=ice-pwd:(\S+)/), fp = get(/a=fingerprint:sha-256 ([0-9A-Fa-f:]+)/);
  const hosts = [...sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gi)].map(m => `${m[1]}~${m[2]}`);
  if (!ufrag || !pwd || !fp || !hosts.length || /[|,~]/.test(ufrag + pwd)) return null;
  return [ufrag, pwd, b64(fp.split(':').map(h => parseInt(h, 16))), hosts.join(',')].join('|');
}
function expand(kind, text) {
  const [ufrag, pwd, fp, hosts] = text.split('|');
  const bytes = fp ? unb64(fp) : [];
  if (!ufrag || !pwd || bytes.length !== 32 || !hosts) return null;
  const finger = [...bytes].map(x => x.toString(16).toUpperCase().padStart(2, '0')).join(':');
  const lines = ['v=0', `o=- ${Math.floor(Math.random() * 1e15)} 2 IN IP4 127.0.0.1`, 's=-', 't=0 0', 'a=group:BUNDLE 0', 'a=msid-semantic: WMS',
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0',
    ...hosts.split(',').map((h, i) => {
      const [host, port] = h.split('~');
      return /^[\w.:-]+$/.test(host) && /^\d+$/.test(port) ? `a=candidate:${i + 1} 1 udp ${2113937151 - i} ${host} ${port} typ host` : '';
    }).filter(Boolean),
    'a=end-of-candidates', `a=ice-ufrag:${ufrag}`, `a=ice-pwd:${pwd}`, `a=fingerprint:sha-256 ${finger}`,
    `a=setup:${kind === 'o' ? 'actpass' : 'active'}`, 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144'];
  return lines.join('\r\n') + '\r\n';
}

/** The text in a pairing QR code: o (the leader's) or a (a friend's answer), and the details. */
export async function pack(kind, sdp) {
  const short = brief(sdp);
  if (short) return `HR2${kind}${short}`;
  const text = slim(sdp); // (a phone that writes its details unusually: all of them)
  return canSqueeze ? `HR1${kind}z${b64(await squeeze(text, 'in'))}` : `HR1${kind}p${b64(new TextEncoder().encode(text))}`;
}
/** Which kind of pairing code this is ('o' the leader's, 'a' a friend's), or null for anything else. */
export const codeKind = code => /^HR[12]([oa])/.exec(String(code).trim())?.[1] ?? null;
export async function unpack(code, kind) {
  const text = String(code).trim();
  if (codeKind(text) !== kind) return null;
  if (text.startsWith('HR2')) return expand(kind, text.slice(4));
  const m = /^HR1[oa]([zp])([A-Za-z0-9_-]+)$/.exec(text);
  if (!m) return null;
  const bytes = unb64(m[2]);
  return m[1] === 'z' ? new TextDecoder().decode(await squeeze(bytes, 'out')) : new TextDecoder().decode(bytes);
}

/** The leader: a QR code for one friend to scan; then `accept(their code)`. Their phone joins through `hub.attach`. */
export async function offer(hub) {
  const pc = new RTCPeerConnection(ICE);
  const channel = pc.createDataChannel('party', { ordered: true });
  hub.attach(channel);
  await pc.setLocalDescription(await pc.createOffer());
  await gathered(pc);
  return {
    code: await pack('o', pc.localDescription.sdp),
    async accept(code) {
      const sdp = await unpack(code, 'a');
      if (!sdp) return false;
      await pc.setRemoteDescription({ type: 'answer', sdp });
      return true;
    },
    opened: new Promise(done => channel.addEventListener('open', () => done(true), { once: true })),
    cancel: () => { if (channel.readyState !== 'open') pc.close(); },
  };
}

/** A friend: from the leader's code, an answer code to show back; `joined` resolves with the link once they're in. */
export async function answer(code, hello) {
  const sdp = await unpack(code, 'o');
  if (!sdp) return null;
  const pc = new RTCPeerConnection(ICE);
  const link = guestLink(pc, hello);
  await pc.setRemoteDescription({ type: 'offer', sdp });
  await pc.setLocalDescription(await pc.createAnswer());
  await gathered(pc);
  return { code: await pack('a', pc.localDescription.sdp), joined: link.joined, cancel: () => link.close() };
}

// ------------------------------------------------------------------------------------------------ a friend's phone
/** A friend's line to the leader's phone: `joined` (the seat and party), `send`, `replay`, `on` (news), `close`. */
function guestLink(pc, hello) {
  let channel = null;
  let heard = now();
  let beat = 0;
  let rid = 0;
  const asked = new Map();
  let early = [];
  const link = { on: null, closed: null };
  let welcomed, refused;
  link.joined = new Promise((ok, no) => { welcomed = ok; refused = no; });
  const end = reason => {
    clearInterval(beat);
    beat = 0;
    if (channel?.readyState === 'open') channel.close();
    pc.close();
    if (!link.ended) {
      link.ended = true;
      refused(new Error(reason));
      link.closed?.(reason);
    }
  };
  pc.addEventListener('datachannel', event => {
    channel = event.channel;
    channel.addEventListener('open', () => {
      channel.send(JSON.stringify({ hello }));
      heard = now();
      beat = setInterval(() => {
        if (channel.readyState === 'open') channel.send('{"ping":1}');
        if (now() - heard > QUIET) end('Lost the leader’s phone. The local party is over.');
      }, PING * 1000);
    });
    channel.addEventListener('message', event => {
      heard = now();
      let data;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      if (data.welcome) welcomed({ room: data.welcome, link });
      else if (data.refused) end(data.refused);
      else if (data.closed) end(data.closed);
      else if (data.replayed) {
        asked.get(data.rid)?.(data.replayed);
        asked.delete(data.rid);
      } else if ('messages' in data || data.ping) {
        if (link.on) link.on(data);
        else early.push(data);
      }
    });
    channel.addEventListener('close', () => end('Lost the leader’s phone. The local party is over.'));
  });
  let nextId = 0;
  link.send = msg => {
    if (channel?.readyState === 'open') channel.send(JSON.stringify({ id: ++nextId, msg }));
  };
  link.replay = after => new Promise((ok, no) => {
    if (channel?.readyState !== 'open') { no(new Error('Lost the leader’s phone.')); return; }
    const id = ++rid;
    asked.set(id, ok);
    channel.send(JSON.stringify({ replay: after, rid: id }));
    setTimeout(() => { if (asked.delete(id)) no(new Error('No answer from the leader’s phone.')); }, 10000);
  });
  link.listen = fn => {
    link.on = fn;
    for (const data of early.splice(0)) fn(data);
  };
  link.leave = () => {
    if (channel?.readyState === 'open') channel.send('{"bye":1}');
    link.ended = true;
    setTimeout(() => end(''), 200);
  };
  link.close = () => { link.ended = true; end(''); };
  return link;
}
