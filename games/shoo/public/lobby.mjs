// 👫 The Race tab with friends: making or joining a party, who is in it, inviting, a few ready-made things to say, and
// (for the leader) starting the race. The race itself is in app.mjs; the connection in party.mjs.
import { CODE, createParty, EMOTES, tidyCode } from './party.mjs';
import { ONE_RACE } from './race.mjs';
import { TRIAL } from './trial.mjs';

const $ = id => document.getElementById(id);
const MAX_AI = 10;      // (as the server allows)
const HOPE = 2500;     // ms a choice is shown before the server has confirmed it
const SAID = 3;         // lines of chat shown
const SAID_FOR = 6000;  // ms

const HOW = {
  score: 'Eat for points. First home gets +1000, less 100 per second behind.',
  pure: ONE_RACE ? 'First home wins. Food is coins!' : 'First over the line wins. There’s no food.',
};

/** Shows a mode in one of the two places it can be chosen ('race', the menu; 'party'). */
export function showMode(place, mode, { choice = true, disabled = false } = {}) {
  if (ONE_RACE) choice = false;
  $(`${place}Mode`).hidden = !choice;
  for (const [button, value] of [[$(`${place}ModeScore`), 'score'], [$(`${place}ModePure`), 'pure']]) {
    button.setAttribute('aria-pressed', String(value === mode));
    button.disabled = disabled;
  }
  $(`${place}ModeNote`).textContent = (choice || ONE_RACE ? '' : mode === 'pure' ? 'Pure Race: ' : 'Race + Score: ') + HOW[mode];
}

export function onMode(place, pick) {
  $(`${place}ModeScore`).addEventListener('click', () => pick('score'));
  $(`${place}ModePure`).addEventListener('click', () => pick('pure'));
}

/** `savedMode()`, `rememberMode(mode)`: what this player last chose. `colours`: a dot colour for each player's id. `onRace(state)`: the party's news about a race; `onSnap(message)`:
 *  positions; `onSkill(message)`: power-ups; `onEnd()`: no longer in a party. */
export function createLobby({ showSkills, address, savedName, rememberName, savedMode, rememberMode, colour, onRace, onSnap, onSkill, onEnd }) {
  let entry = false;   // (choosing a name and a code)
  let after = false;   // (the race's result is on the card)
  let shown = false;   // (the Race tab is open)
  let working = 0;     // (the attempt to get in that's going on, if any)
  let attempts = 0;
  let wantedAI = null; // { n, at }: chosen here, not confirmed by the server yet
  let wantedMode = null; // (likewise { mode, at })
  let said = [];

  const skills = document.createElement('button'); // (in the line about the mode, so the party still fits the screen)
  Object.assign(skills, { type: 'button', className: 'inline', textContent: 'With ⚡ power-ups!' });
  skills.addEventListener('click', () => showSkills());

  const party = createParty({
    address,
    on: {
      state: state => { render(); onRace(state); },
      snap: onSnap,
      skill: onSkill,
      emote: ({ id, e }) => {
        const who = party.state?.players.find(player => player.id === id);
        if (who && EMOTES[e]) say(`${id === party.seat?.you ? 'You' : who.name}: ${EMOTES[e]}`);
      },
      error: message => { $('partyNote').textContent = message; },
      link: () => render(),
      closed: message => {
        hush();
        entry = true;
        onEnd();
        render();
        $('partyEntryNote').textContent = message ?? 'The party has ended.';
      },
    },
  });

  function hush() {
    said = [];
    $('partySaid').replaceChildren();
  }

  function say(text) {
    const line = document.createElement('li');
    line.textContent = text;
    said = [...said, line].slice(-SAID);
    $('partySaid').replaceChildren(...said);
    setTimeout(() => {
      said = said.filter(other => other !== line);
      $('partySaid').replaceChildren(...said);
    }, SAID_FOR);
  }

  function row({ id, name, here, busy, ready: there }) {
    const line = document.createElement('li');
    line.dataset.away = String(!here);
    const dot = document.createElement('i');
    dot.style.background = colour(id);
    const who = document.createElement('span');
    who.className = 'who';
    who.textContent = name + (id === party.seat.you ? ' (you)' : '');
    const note = document.createElement('small');
    note.textContent = !here ? 'away' : busy ? 'flying solo' : there === false ? 'connecting…' : id === party.state.host ? 'leader' : '';
    line.append(dot, who, note);
    return line;
  }

  /** How many would race now, the computer's included. */
  const ready = () => (party.state?.players.filter(player => player.ready).length ?? 0) + (party.state?.ai ?? 0);

  /** The number of AI racers: as chosen a moment ago, or as the server has it. */
  function countAI() {
    const told = party.state?.ai ?? 0;
    if (wantedAI && (wantedAI.n === told || !party.leading || performance.now() - wantedAI.at > HOPE)) wantedAI = null;
    return wantedAI?.n ?? told;
  }

  function changeAI(by) {
    const n = Math.max(0, Math.min(MAX_AI, countAI() + by));
    if (!party.ai(n)) return;
    wantedAI = { n, at: performance.now() };
    render();
  }

  function modeNow() {
    const told = party.state?.mode ?? savedMode();
    if (wantedMode && (wantedMode.mode === told || !party.leading || performance.now() - wantedMode.at > HOPE)) wantedMode = null;
    return wantedMode?.mode ?? told;
  }

  function waitingFor() {
    const { state, live } = party;
    if (!live || !state) return 'Connecting…';
    const { race, players, host } = state;
    if (race && !race.over) return after ? 'Waiting for the others to finish…' : 'A race is on. You’re in the next one.';
    if (party.leading) return ready() >= 2 ? '' : players.length < 2 ? 'Send your friends the code, or add AI racers.' :
      'Waiting for a friend to be ready…';
    return `Waiting for ${players.find(({ id }) => id === host)?.name ?? 'the leader'} to start…`;
  }

  function render() {
    const { seat, state } = party;
    $('partyEntry').hidden = !shown || Boolean(seat) || !entry;
    $('partyRoom').hidden = !shown || !seat;
    $('raceMenu').hidden = !shown || Boolean(seat) || entry || after;
    $('partyRoom').dataset.after = String(after);
    $('partyRoom').dataset.invites = String(after && TRIAL);
    $('overlay').dataset.race = after ? 'result' : seat ? 'room' : entry ? 'entry' : 'menu';
    if (!seat) return;
    $('partyCodeShow').textContent = $('partyShareCode').textContent = seat.code;
    const players = state?.players ?? [];
    $('partyCount').textContent = players.length === 1 ? 'Just you so far' : players.length ? `${players.length} players` : '';
    $('partyPlayers').replaceChildren(...players.map(row));
    const go = $('partyGo');
    go.hidden = !party.leading || Boolean(state?.race && !state.race.over);
    go.disabled = !party.live || ready() < 2;
    go.textContent = after ? 'Race again' : 'Start the race';
    const ai = countAI();
    $('partyAiCount').textContent = String(ai);
    $('partyAiLess').hidden = $('partyAiMore').hidden = !party.leading;
    $('partyAiLess').disabled = !party.live || ai <= 0;
    $('partyAiMore').disabled = !party.live || ai >= MAX_AI;
    $('partyAi').hidden = !party.leading && ai === 0;
    showMode('party', modeNow(), { choice: party.leading, disabled: !party.live });
    if (state?.powers) $('partyModeNote').append(' ', skills);
    $('partyNote').textContent = waitingFor();
  }

  async function enter(action) {
    if (working) return;
    const name = $('partyName').value.trim();
    const note = $('partyEntryNote');
    if (name.length < 2) {
      note.textContent = 'Choose a name: 2 to 16 letters or numbers.';
      $('partyName').focus();
      return;
    }
    const mine = working = ++attempts;
    $('partyJoin').disabled = $('partyCreate').disabled = true;
    note.textContent = '';
    try {
      if (!await action(name, () => working === mine)) return; // (changed their mind meanwhile)
      if (!savedName()) rememberName(name);
      entry = false;
      $('partyCode').value = '';
    } catch (error) {
      if (working === mine) note.textContent = error.message;
    }
    if (working === mine) stopWaiting();
    render();
  }

  function stopWaiting() {
    working = 0;
    $('partyJoin').disabled = $('partyCreate').disabled = false;
  }

  $('raceMulti').addEventListener('click', () => open());
  $('partyBack').addEventListener('click', () => { stopWaiting(); entry = false; render(); });
  $('partyCreate').addEventListener('click', () => enter((name, wanted) => party.create(name, savedMode(), wanted)));
  $('partyEntry').addEventListener('submit', event => {
    event.preventDefault();
    const code = tidyCode($('partyCode').value);
    if (!CODE.test(code)) {
      $('partyEntryNote').textContent = 'The party code is 5 letters and numbers.';
      $('partyCode').focus();
      return;
    }
    enter((name, wanted) => party.join(code, name, wanted));
  });
  $('partyGo').addEventListener('click', () => { $('partyNote').textContent = ''; party.start(); });
  $('partyAiLess').addEventListener('click', () => changeAI(-1));
  $('partyAiMore').addEventListener('click', () => changeAI(1));
  onMode('party', mode => {
    if (!party.mode(mode)) return;
    rememberMode(mode);
    wantedMode = { mode, at: performance.now() };
    render();
  });
  function leave() {
    unfold(null);
    party.leave();
    hush();
    entry = false;
    onEnd();
    render();
  }
  $('partyLeave').addEventListener('click', leave);
  // (folded away until asked for, one at a time, so the whole party fits on the screen)
  const folds = [[$('partyChat'), $('partyEmotes')], [$('partyLook'), $('rivalLook')]];
  function unfold(wanted) {
    for (const [button, panel] of folds) {
      const open = button === wanted && panel.dataset.open !== 'true';
      panel.dataset.open = String(open);
      button.setAttribute('aria-expanded', String(open));
      if (open) panel.scrollIntoView?.({ block: 'nearest' });
    }
  }
  for (const [button] of folds) button.addEventListener('click', () => unfold(button));
  $('partyEmotes').replaceChildren(...EMOTES.map((text, e) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', () => { party.emote(e); unfold(null); });
    return button;
  }));
  $('partyShare').addEventListener('click', async () => {
    if (!party.seat) return;
    const url = new URL(location.href);
    url.hash = `party=${party.seat.code}`;
    const text = `🐦🏁 Race me in Shoo! Party code: ${party.seat.code}\n${url.href}`;
    try {
      if (navigator.share) {
        try { await navigator.share({ text }); return; }
        catch (error) { if (error.name === 'AbortError') return; }
      }
      await navigator.clipboard.writeText(text);
      $('partyNote').textContent = 'Copied! Paste it to your friends.';
      if ($('partyRoom').dataset.invites !== 'true') return;
      const word = $('partyShare').querySelector('b'); // (the note may be out of sight there)
      word.textContent = 'Copied!';
      setTimeout(() => { word.textContent = 'Invite'; }, 2000);
    } catch {
      $('partyNote').textContent = `Tell your friends the code: ${party.seat.code}`;
    }
  });

  /** The name and code form, with the code filled in when it came with a link. */
  function open(code = '') {
    if (party.seat && (!code || party.seat.code === code)) { render(); return; }
    if (party.seat) leave(); // (a link to another party)
    stopWaiting();
    entry = true;
    $('partyEntryNote').textContent = '';
    $('partyName').value = savedName();
    $('partyName').hidden = $('partyNameLabel').hidden = Boolean(savedName()); // (changed in Settings)
    if (code) $('partyCode').value = code;
    render();
  }

  return {
    party,
    open,
    /** The Race tab was opened (or left); `result`: with a race's result on the card. */
    show(isRace, result) {
      shown = isRace;
      after = result;
      render();
    },
  };
}
