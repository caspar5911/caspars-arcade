// 💡 Ideas & feedback: a note to the maker, with ready-made starts so nobody has to face an empty box. Only the maker
// reads them (the server cleans and keeps them: shoo_feedback.py). No name goes along. What you wrote stays on this
// phone until it has arrived.
import { drawLook } from './render.mjs';

const KEY = 'shoo-idea';
const MOST = 500;
const KINDS = {
  idea: { icon: '💡', name: 'Idea', hint: 'I wish my pigeon could…', starts: [['More birds', 'I wish there were more birds.'], ['More places', 'I wish there were more places to fly.']] },
  problem: { icon: '🐛', name: 'Problem', hint: 'What went wrong?', starts: [['Too hard', 'It’s too hard for me.'], ['Too easy', 'It’s too easy for me.']] },
  love: { icon: '❤️', name: 'Love it', hint: 'My favourite bit is…', starts: [['The pigeons', 'I love the pigeons!'], ['The races', 'I love the races!']] },
};
const SENTENCES = new Set(Object.values(KINDS).flatMap(({ starts }) => starts.map(([, sentence]) => sentence)));

/** What's in the box after tapping a start: it never takes away what you wrote yourself. */
export function withStart(text, sentence) {
  const written = text.trim();
  if (!written || SENTENCES.has(written)) return sentence;
  return written.includes(sentence) || written.length + sentence.length + 1 > MOST ? text : `${written} ${sentence}`;
}

/** A kept draft, whatever is in the storage. */
export function readDraft(raw) {
  let draft;
  try { draft = JSON.parse(raw); } catch { /* None. */ }
  return { kind: Object.hasOwn(KINDS, draft?.kind) ? draft.kind : 'idea', text: typeof draft?.text === 'string' ? draft.text.slice(0, MOST) : '' };
}

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), byte => byte.toString(16).padStart(2, '0')).join('');

/** `send(note)`: to the server; `stage()`: the stage last flown, or 0; `look()`: what the pigeon wears. Made when first opened. */
export function createIdeas({ send, read, save, stage, look, play }) {
  let page = null;
  return {
    open() { (page ??= build({ send, read, save, stage, look, play })).open(); },
    close() { page?.close(); },
  };
}

function build({ send, read, save, stage, look, play }) {
  const make = (tag, props = {}, ...children) => {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children);
    return element;
  };
  const button = (props, ...children) => make('button', { type: 'button', ...props }, ...children);
  let { kind, text } = readDraft(read(KEY));
  let id = newId(); // (of this very note: sent twice, it's kept once)
  let sending = false, at = 0;

  const kinds = Object.entries(KINDS).map(([key, { icon, name }]) => {
    const choice = button({}, make('span', { textContent: icon, ariaHidden: 'true' }), ` ${name}`);
    choice.addEventListener('click', () => { kind = key; note(); keep(); show(); });
    return [key, choice];
  });
  const starts = make('div', { id: 'ideaStarts' });
  const where = button({ id: 'ideaStage' });
  where.addEventListener('click', () => { where.setAttribute('aria-pressed', String(where.getAttribute('aria-pressed') !== 'true')); id = newId(); });
  const box = make('textarea', { id: 'ideaText', rows: 3, maxLength: MOST, value: text, ariaLabel: 'Your note', autocomplete: 'off' });
  const left = make('small', { id: 'ideaLeft' });
  const status = make('p', { id: 'ideaNote', className: 'note', role: 'status' });
  const go = button({ id: 'ideaSend', className: 'choice' }, make('b', { textContent: 'Send' }));
  const form = make('div', { id: 'ideaForm' },
    make('p', { id: 'ideaIntro', textContent: 'Help make Shoo! even more fun!' }),
    make('div', { className: 'modes', role: 'group', ariaLabel: 'What kind of note' }, ...kinds.map(([, choice]) => choice)),
    starts, box, left, go, status,
    make('p', { id: 'ideaPrivate', textContent: '🔒 Only the maker sees this. Your game version is included, not your name.' }));

  const pigeon = make('canvas', { width: 336, height: 312, ariaHidden: 'true' });
  const done = button({ className: 'choice' }, make('b', { textContent: 'Done' }));
  const another = button({ id: 'ideaAnother', className: 'link', textContent: 'Send another' });
  const thanks = make('div', { id: 'ideaThanks', hidden: true }, pigeon, make('h3', { textContent: 'Message delivered!', tabIndex: -1 }),
    make('p', { textContent: 'Thanks for helping Shoo!' }), done, another);

  const back = button({ textContent: '‹ Back' });
  const inside = make('div', { className: 'inside' }, form, thanks);
  const dialog = make('dialog', { id: 'ideasRoom', className: 'room', ariaLabel: 'Ideas and feedback' },
    make('header', {}, back, make('h2', { textContent: '💡 Ideas' }), make('span')), inside);
  document.body.append(dialog);

  function note(words = '', bad = false) {
    status.textContent = words;
    status.dataset.bad = String(bad);
  }
  function keep() {
    id = newId(); // (another note than one that may have arrived)
    save(KEY, JSON.stringify({ kind, text }));
  }
  function count() {
    left.textContent = MOST - text.length <= 100 ? `${MOST - text.length} left` : '';
    go.disabled = sending || !text.trim();
  }
  function show() {
    const { hint, starts: list } = KINDS[kind];
    for (const [key, choice] of kinds) choice.setAttribute('aria-pressed', String(key === kind));
    box.placeholder = hint;
    starts.replaceChildren(...list.map(([name, sentence]) => {
      const start = button({ textContent: name });
      start.addEventListener('click', () => {
        box.value = text = withStart(text, sentence);
        play('crumb');
        note(); keep(); count();
      });
      return start;
    }), ...kind === 'problem' && at ? [where] : []);
    count();
  }

  box.addEventListener('input', () => { text = box.value; note(); keep(); count(); });
  go.addEventListener('click', async () => {
    if (sending || !text.trim()) return;
    sending = true;
    box.disabled = true;
    count();
    note('Sending…');
    const about = kind === 'problem' && at && where.getAttribute('aria-pressed') === 'true' ? { stage: at } : {};
    try {
      await send({ id, kind, note: text.trim(), ...about });
      box.value = text = '';
      keep();
      note();
      thank(true);
    } catch (error) {
      note([400, 413, 429].includes(error.status) ? error.message : 'Can’t reach the maker right now. Your note is saved on this phone. Try again later.', true);
    } finally {
      sending = box.disabled = false;
      count();
    }
  });

  function thank(on) {
    form.hidden = on;
    thanks.hidden = !on;
    inside.scrollTop = 0;
    if (!on) return;
    const ctx = pigeon.getContext('2d');
    ctx.clearRect(0, 0, pigeon.width, pigeon.height);
    drawLook(ctx, look(), ...(look().buddy ?? 'default') === 'default' ? [168, 213, 5.2] : [201, 234, 4], null, 'happy');
    play('best');
    thanks.querySelector('h3').focus();
  }
  another.addEventListener('click', () => { thank(false); show(); });
  for (const way of [back, done]) way.addEventListener('click', () => dialog.close());

  return {
    open() {
      if (dialog.open) return;
      at = stage();
      where.textContent = `📍 Stage ${at}`;
      where.setAttribute('aria-pressed', 'true');
      if (!sending) thank(false);
      show();
      dialog.showModal();
      back.focus(); // (not the box: the keyboard would cover the starts)
      inside.scrollTop = 0;
    },
    close() { if (dialog.open) dialog.close(); },
  };
}
