// 🐦 Which stages this phone has flown, and so who is in its flock: 1 made it, 2 with the golden hoop. Kept on the phone, on its
// own, away from scores, coins and birds; what's done is never taken away.
const KEY = 'shoo-stages';

export function createProgress(storage, ready) {
  let data = { done: {}, skipped: [], at: 1 };
  try {
    const kept = JSON.parse(storage.read(KEY));
    for (const [n, how] of Object.entries(kept?.done ?? {})) {
      if (/^[1-9]\d{0,2}$/.test(n) && n <= 200 && (how === 1 || how === 2)) data.done[n] = how;
    }
    data.skipped = (Array.isArray(kept?.skipped) ? kept.skipped : []).filter(n => Number.isInteger(n) && n > 0 && n <= 200 && !data.done[n]);
    if (Number.isInteger(kept?.at) && kept.at > 0 && kept.at <= 200) data.at = kept.at;
  } catch { /* Nothing kept, or nothing that can be read. */ }
  const write = () => storage.save(KEY, JSON.stringify({ version: 1, ...data }));
  const how = n => data.done[n] ?? 0;
  const skipped = n => data.skipped.includes(n);
  const open = n => n <= ready && (n === 1 || how(n - 1) > 0 || skipped(n - 1) || how(n) > 0);

  return {
    how, skipped, open,
    /** Made it. `first`: a new friend; `gold`: now a golden one. */
    clear(n, golden) {
      const before = how(n);
      data.done[n] = Math.max(before, golden ? 2 : 1);
      data.skipped = data.skipped.filter(other => other !== n);
      data.at = Math.min(ready, n + 1);
      write();
      return { first: before === 0, gold: golden && before < 2 };
    },
    skip(n) {
      if (!how(n) && !skipped(n)) data.skipped.push(n);
      data.at = Math.min(ready, n + 1);
      write();
    },
    visit(n) {
      if (data.at === n) return;
      data.at = n;
      write();
    },
    /** The one to fly next: where you were, unless that's done; then the first one that isn't. 0: all done. */
    next() {
      if (open(data.at) && !how(data.at)) return data.at;
      for (let n = 1; n <= ready; n++) if (open(n) && !how(n) && !skipped(n)) return n;
      for (let n = 1; n <= ready; n++) if (open(n) && !how(n)) return n;
      return 0;
    },
    /** What another phone has done, on top (`other(n)`: as `how`). */
    learn(other) {
      let more = false;
      for (let n = 1; n <= 200; n++) {
        if (other(n) <= how(n)) continue;
        data.done[n] = other(n);
        more = true;
      }
      if (!more) return false;
      data.skipped = data.skipped.filter(n => !data.done[n]);
      write();
      return true;
    },
    /** A stage you can fly whose star you don't have: one you have made before one you haven't, and from here if there is one. 0: none. */
    missing(from = 1, to = 200) {
      const all = Array.from({ length: ready }, (_, i) => i + 1).filter(n => open(n) && how(n) < 2);
      const here = n => n >= from && n <= to;
      return all.find(n => here(n) && how(n)) ?? all.find(n => how(n)) ?? all.find(here) ?? all[0] ?? 0;
    },
    at: () => data.at,
    flock: (from = 1, to = 200) => Object.keys(data.done).filter(n => n >= from && n <= to).length,
    golden: (from = 1, to = 200) => Object.entries(data.done).filter(([n, how]) => n >= from && n <= to && how === 2).length,
  };
}
