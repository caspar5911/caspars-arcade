import { coverAt, JOBS, SOUNDS } from './engine.mjs';

export function drawTimeline(canvas, run, selection) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = window.devicePixelRatio || 1;
  const pixels = Math.round(width * ratio);
  const rows = Math.round(height * ratio);
  if (canvas.width !== pixels || canvas.height !== rows) {
    canvas.width = pixels;
    canvas.height = rows;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const now = 32;
  const scale = (width - now - 8) / 380;
  const x = (tick) => now + (tick - run.tick) * scale;
  ctx.fillStyle = '#172d37';
  ctx.fillRect(0, 15, width, 57);
  ctx.font = '10px system-ui';
  ctx.textAlign = 'center';
  for (let offset = 100; offset <= 300; offset += 100) {
    const guide = x(run.tick + offset);
    ctx.fillStyle = '#425b63';
    ctx.fillRect(guide, 15, 1, 57);
    ctx.fillStyle = '#b9ccd0';
    ctx.fillText(`+${offset / 100}s`, guide, 83);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 15, width, 57);
  ctx.clip();
  for (const band of run.covers) {
    const left = Math.max(0, x(band.start));
    const right = Math.min(width, x(band.end));
    if (right <= left) continue;
    const sound = SOUNDS[band.kind];
    const top = 37 - sound.loudness * 4;
    ctx.fillStyle = sound.color;
    ctx.fillRect(left, top, right - left, 69 - top);
    if (right - left >= 14) {
      ctx.fillStyle = '#182c36';
      ctx.font = 'bold 10px system-ui';
      const label = ctx.measureText(sound.name).width + 6 < right - left ? sound.name : sound.icon;
      ctx.fillText(label, (left + right) / 2, 37, right - left - 2);
    }
  }
  ctx.restore();

  ctx.fillStyle = '#fff3da';
  ctx.fillRect(now - 1, 14, 2, 60);
  ctx.font = 'bold 10px ui-monospace, monospace';
  ctx.fillText('NOW', now, 11);
  if (!selection) return;

  const { kind, start } = selection;
  const job = JOBS[kind];
  const samples = job.continuous ? job.duration : job.hits.length;
  for (let i = 0; i < samples; i++) {
    const tick = start + (job.continuous ? i : job.hits[i]);
    if (tick < run.tick) continue;
    const hidden = Boolean(coverAt(run, tick));
    ctx.fillStyle = hidden ? '#d4ffef' : '#ff8273';
    ctx.strokeStyle = '#182c36';
    if (job.continuous) {
      // Split the exposed band so it stays distinguishable without colour.
      ctx.fillRect(x(tick), 51, Math.ceil(scale), hidden ? 10 : 3);
      if (!hidden) ctx.fillRect(x(tick), 58, Math.ceil(scale), 3);
    } else {
      ctx.save();
      ctx.translate(x(tick), 56);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4.5, -4.5, 9, 9);
      ctx.strokeRect(-4.5, -4.5, 9, 9);
      ctx.restore();
      if (!hidden) {
        ctx.fillStyle = '#182c36';
        ctx.fillRect(x(tick) - 3, 55, 6, 2);
      }
    }
  }
}
