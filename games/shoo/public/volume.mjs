// 🔊 How loud the music and the sounds are: two sliders in Settings, heard while they move. All the way down is off.
const KEY = 'shoo-volume';
export const USUAL = Object.freeze({ music: 80, effects: 100 });
const ROWS = { music: ['Music', 'music'], effects: ['Eating and other sounds', 'sound'] };

/** Ears hear in steps like these: half way sounds about half as loud. 1 is the usual loudness. */
export const loudness = (name, percent) => (percent / USUAL[name]) ** 2;

/** What this phone keeps, or the usual; anything unusable is the usual. */
export function volumesOf(text) {
  const volumes = { ...USUAL };
  try {
    const stored = JSON.parse(text);
    for (const name in volumes) if (Number.isInteger(stored?.[name]) && stored[name] >= 0 && stored[name] <= 100) volumes[name] = stored[name];
  } catch { /* (the usual) */ }
  return volumes;
}

/** Puts the sliders in the place of the music's switch in `panel`, Settings. `music`: { on(), set(on) }, that switch's setting, which stays
 *  true to the slider; `sound`: { on(), volume(name, gain), play(event, level) }. Returns { paint() }. */
export function addVolume(panel, { read, save, icons, music, sound }) {
  const make = (tag, props, ...children) => {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children);
    return element;
  };
  const volumes = volumesOf(read(KEY));
  if (!music.on()) volumes.music = 0;
  else if (!volumes.music) volumes.music = USUAL.music; // (the switch was put on again)
  const sliders = {};
  let heard = 0;

  function apply(name) {
    if (volumes[name] || name !== 'music') sound.volume(name, loudness(name, volumes[name])); // (music that's off is off by its switch)
    const { slider, value } = sliders[name];
    const text = volumes[name] ? `${volumes[name]}%` : 'Off';
    slider.value = String(volumes[name]);
    slider.setAttribute('aria-valuetext', text);
    value.textContent = text;
  }

  const row = panel.querySelector('[name="music"]').closest('label');
  row.hidden = true;
  row.after(...Object.entries(ROWS).map(([name, [title, icon]]) => {
    const slider = make('input', { type: 'range', min: 0, max: 100, step: 5 });
    const value = make('output', {});
    sliders[name] = { slider, value };
    slider.addEventListener('input', () => {
      volumes[name] = Number(slider.value);
      apply(name);
      if (name === 'music') {
        if (music.on() !== volumes.music > 0) music.set(volumes.music > 0);
      } else if (performance.now() - heard > 110) {
        heard = performance.now();
        sound.play('crumb', 1 + Math.floor(volumes.effects / 25));
      }
      save(KEY, JSON.stringify(volumes));
    });
    if (name === 'effects') slider.addEventListener('change', () => sound.play('fries')); // (let go: something to eat)
    return make('label', { className: 'volume' }, make('span', { className: 'icon', innerHTML: icons[icon] }),
      make('span', {}, make('span', {}, make('b', { textContent: title }), value), slider));
  }));
  for (const name in ROWS) apply(name);

  /** With the sound off there is nothing to set. */
  function paint() {
    for (const { slider } of Object.values(sliders)) slider.disabled = !sound.on();
  }
  paint();
  return { paint };
}
