// One transparent batch. Each slot owns a single quad, including a whole wake.
// The artwork is small enough to draw once at load without a texture request.
import * as T from 'three';

const GRAIN = 0, CHICKEN = 1, SATAY = 2, PICKLE = 3, GLINT = 4, COIN = 5,
  PUFF = 6, SWISH = 7, WATER = 8, FIRE = 9, PAPER = 10, DROP = 14, RAY = 15;
const LIMIT = 150, random = Math.random, tau = Math.PI * 2;

function paint() {
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = 512;
  const c = sheet.getContext('2d');
  function tile(n) {
    c.setTransform(1, 0, 0, 1, (n % 4) * 128, (n >> 2) * 128);
  }
  function shade(...colors) {
    const g = c.createLinearGradient(46, 15, 78, 113);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function ink(path, fill, line, width = 2) {
    const shape = new Path2D(path);
    if (line) { c.lineWidth = width; c.strokeStyle = line; c.stroke(shape); }
    c.fillStyle = fill; c.fill(shape);
  }
  function oval(x, y, w, h, fill, angle = 0) {
    c.beginPath(); c.ellipse(x, y, w, h, angle, 0, tau); c.fillStyle = fill; c.fill();
  }
  c.lineJoin = 'round';
  tile(GRAIN);
  ink('M9 59C9 30 34 14 67 16S119 33 119 70C119 101 95 116 63 111S9 100 9 59',
    shade('#fff','#fffee9','#ffe5ab','#b6662f'), '#703513', 6);
  oval(52, 41, 31, 14, '#fff', -.2);

  tile(CHICKEN);
  ink('M15 79 Q3 43 30 36 Q39 4 70 19 Q90 9 102 40 Q126 49 108 81 Q110 101 76 108 Q43 120 35 99 Q16 101 15 79',
    shade('#ffdc74','#ff9e1a','#da4509','#732006'), '#681404', 7);
  ink('M18 59Q24 38 48 36L61 20Q87 18 84 31L59 54L38 57Z','#ffefb7');
  oval(88, 62, 10, 7, '#ffb845'); oval(54, 89, 18, 8, '#a42e0a', -.3);
  tile(SATAY);
  ink('M13 43Q23 13 55 22Q69 7 99 28Q124 40 108 66Q121 102 86 102Q66 118 47 103Q7 110 10 74Z',
    shade('#ffb544','#dd4d0c','#9d2205','#45140a'), '#4c1108', 6);
  ink('M30 25L41 23L17 76L11 63ZM73 19L85 21L48 103L31 101ZM110 51L111 75L94 100L78 103Z','#611604');
  ink('M20 49Q35 18 67 24L57 34L41 35L33 49Z','#ffcd60');
  oval(88, 43, 13, 6, '#fff4a5', -.5); oval(72, 67, 7, 4, '#ff8b17');
  tile(PICKLE);
  oval(64, 67, 56, 54, shade('#96b212','#4b8403','#113d09'));
  oval(64, 55, 55, 49, '#8ac61f'); oval(64, 55, 48, 43, shade('#fffde0','#eaf677','#b8d735'));
  for (let i = 0; i < 6; i++) {
    const a = tau * i / 6;
    oval(64 + Math.cos(a) * 20, 55 + Math.sin(a) * 17, 10, 5, '#a3ae28', a);
  }

  tile(GLINT);
  const halo = c.createRadialGradient(64, 64, 0, 64, 64, 60);
  halo.addColorStop(0, '#fff8b5'); halo.addColorStop(.5, '#ffbe2255'); halo.addColorStop(1, '#ffb80000');
  oval(64, 64, 60, 60, halo);
  const star = 'M64 7Q69 59 121 64Q69 69 64 121Q59 69 7 64Q59 59 64 7';
  ink(star, '#fffaba', '#ffa300', 8);
  oval(64, 64, 10, 10, '#fff');
  tile(COIN);
  // Punched brass token, ridged edge and a bright reflection on its lip.
  oval(64, 68, 56, 55, '#863207');
  oval(64, 66, 54, 54, shade('#fff6ae','#ff9d00','#cf4200'));
  oval(64, 59, 54, 53, shade('#fff9b5','#ffd121','#fff599','#ff9700'));
  oval(64, 59, 44, 43, shade('#be3b00','#ff9100','#fffba1'));
  oval(64, 61, 40, 39, shade('#ff9b00','#ffd31a','#ef6900'));
  ink('M47 45H81V79H47Z','#a44206','#fffa95',5);
  c.clearRect(50, 51, 28, 25);
  ink('M16 48Q22 11 64 9Q30 20 16 48','#fff');
  oval(37, 28, 14, 5, '#fff', -.65);
  tile(PUFF);
  ink('M8 81Q7 59 21 53Q21 29 43 34Q60 1 83 34Q105 27 103 53Q130 69 110 92Q85 111 44 103Q12 101 8 81',
    shade('#fffdea','#ffe2b4','#d98c58cc','#92513700'));
  ink('M22 62Q21 37 44 42Q60 10 78 36Q56 28 48 53Q32 47 22 62','#fffce4');
  tile(SWISH);
  ink('M5 85Q60 4 121 52Q69 38 5 85','#c3f8ff','#268acb',3);
  ink('M8 85Q60 14 121 52Q62 32 8 85M26 110Q45 68 103 64Q55 80 26 110M35 42Q69 7 105 27Q67 19 35 42','#fff');
  for (const n of [WATER, FIRE]) {
    tile(n);
    const warm = n === FIRE;
    const trail = c.createLinearGradient(4, 0, 120, 0);
    trail.addColorStop(0, '#ffffff00'); trail.addColorStop(.48, warm ? '#ffae36aa' : '#84dcffab');
    trail.addColorStop(.94, warm ? '#fff6ab' : '#e7ffff');
    ink('M6 79Q52 30 121 54L121 81Q59 54 6 79', trail);
    ink('M11 70Q51 35 120 56Q54 50 11 70M37 92Q77 53 118 73Q83 63 37 92M35 34Q63 21 103 49Q64 31 35 34',
      warm ? '#fff1ad' : '#f7ffff', warm ? '#ee561277' : '#2f9cec88', 3);
    oval(19, 90, 7, 5, warm ? '#ffbb3b' : '#b9eaff', -.5);
    oval(26, 45, 4, 4, '#fff');
    for (let i=0;i<16;i++) {
      const x = 9 + i*6.5, y = 64 + Math.sin(i*4.2) * (52-.31*x);
      oval(x,y,1+i%3,1.4,'#ffffffdd',-.4);
    }
  }
  // Colours follow the hall's coral, mango, jade and custard pennants.
  ['#fe3b21','#ffb20c','#00c4b6','#ffe79b'].forEach((color, i) => {
    tile(PAPER + i);
    ink('M11 17Q65 38 117 14L113 110Q55 123 10 93Z',shade('#fff',color,color,'#7e403144'),color,3);
    ink('M11 17L42 26L66 114L38 106Z','#ffffff44');
  });
  tile(DROP);
  oval(64, 64, 52, 49, '#a4deff9f'); oval(64, 66, 49, 45, '#236fbb99');
  ink('M12 53Q24 9 78 17Q115 28 114 60Q96 22 61 32Q32 33 12 53M36 96Q84 109 106 74Q89 130 36 96','#fff');
  oval(42, 48, 14, 9, '#fff', -.47);
  tile(RAY);
  ink('M6 64L98 16Q119 12 119 64Q119 115 98 112Z',shade('#fff','#fff8b4','#ffc34c'),'#ff9612',4);
  const atlas = new T.CanvasTexture(sheet);
  atlas.colorSpace = T.SRGBColorSpace;
  return atlas;
}

export function makeFx() {
  const geometry = new T.BufferGeometry();
  const indices = new Uint16Array(LIMIT * 6);
  const slots = [];
  for (let i = 0; i < LIMIT; i++) {
    const j = 4 * i;
    indices.set([j,j+1,j+2,j,j+2,j+3], i * 6);
    slots.push({ id:0, tile:0, age:0, life:0, x:0, y:0, z:0, vx:0, vy:0, vz:0,
      g:0, angle:0, spin:0, size:0, ratio:0, key:null, pending:false,
      tx:0, ty:0, tz:0, spray:0 });
  }
  geometry.setIndex(new T.BufferAttribute(indices, 1));
  function buffer(name, count) {
    const attr = new T.BufferAttribute(new Float32Array(LIMIT * 4 * count).fill(1), count);
    attr.setUsage(T.DynamicDrawUsage);
    geometry.setAttribute(name, attr);
    return attr;
  }
  const position = buffer('position', 3), uv = buffer('uv', 2), rgba = buffer('color', 4);
  const atlas = paint();
  const object = new T.Mesh(geometry, new T.MeshStandardMaterial({
    map:atlas, transparent:true, depthWrite:false, vertexColors:true, alphaTest:.012,
    // Keep the ink bright under the awning, with a little light from the set.
    // Both layers are linear before the renderer's ACES transform.
    emissiveMap:atlas, emissive:0xffffff, emissiveIntensity:1.22,
    color:0x999999, roughness:.84, flatShading:true
  }));
  object.name = 'Hawker effects';
  object.frustumCulled = false;
  object.visible = false;
  geometry.setDrawRange(0, 0);

  const right = new T.Vector3(), up = new T.Vector3(), back = new T.Vector3();
  let serial = 0, level = 0, count = 0;

  function spawn(tile, at, size, ratio, life) {
    let p = slots[0];
    for (let i = 0; i < LIMIT; i++) {
      const candidate = slots[i];
      if (!candidate.id) { p = candidate; break; }
      if (candidate.id < p.id) p = candidate;
    }
    p.id = ++serial; p.tile = tile; p.age = 0; p.life = life;
    p.x = at.x; p.y = at.y; p.z = at.z;
    p.vx = p.vy = p.vz = p.g = p.angle = p.spin = 0;
    p.size = size; p.ratio = ratio; p.key = null; p.pending = false;
    return p;
  }

  function grab(at, kind) {
    const rice = kind === 'rice', satay = kind === 'satay';
    const n = (rice ? 12 : 9) - level * 2;
    for (let i = 0; i < n; i++) {
      const tile = rice ? (i === 0 ? PICKLE : GRAIN) :
        (satay && i % 3 === 0 ? SATAY : CHICKEN);
      const size = tile === PICKLE ? .205 : tile === SATAY ? .17 : .078 + random() * .057;
      const p = spawn(tile, at, size, tile === GRAIN ? .43 : tile === PICKLE ? .69 : .82, .35 + random() * .16);
      const side = i % 2 ? -1 : 1;
      p.x += side * (.07 + .07 * random()); p.y += .08;
      const lane = (i * .31 + .08) % 1;
      p.vx = side * (1.06 + lane * 1.71 + random() * .51); p.vz = random() * 2.5 - 1.25;
      p.vy = 1.4 + (1-lane)*1.68 + random()*.82; p.g = 12;
      p.angle = side * (.4 + random()); p.spin = (random() - .5) * 15;
    }
  }

  function home(at, points) {
    const n = 8 + Math.round((points - 20) * .125) - level * 2;
    for (let i = 0; i < n; i++) {
      const gold = i % 3 === 0, side = i % 2 ? -1 : 1;
      // Spaced launch angles keep the small tokens distinct on each side.
      const lane = gold ? .14 + Math.floor(i / 6) * .34 + side * .05 : (i * .309 + .11) % 1;
      const reach = gold ? 1 : .6 + .6 * random();
      const size = gold ? .205 + random() * .046 : .09 + random() * .12;
      const p = spawn(gold ? COIN : GLINT, at, size, 1, .53 + random() * .23);
      p.x += side * (.22 + random() * .12);
      p.z -= .16 + random() * .4;
      p.vx = side * (.68 + lane * 2.18) * reach; p.vy = (4.8 - lane * 3.75) * reach;
      p.g = 10; p.angle = random() * .65 - .32; p.spin = (random() - .5) * 6;
    }
  }

  function land(at, stool) {
    const n = (stool ? 14 : 9) - level * 2, scale = stool ? 1.35 : 1;
    for (let i = 0; i < n; i++) {
      const ray = i % 3 === 0, a = i * tau / n, speed = scale * (ray ? 3.9 : 2);
      const p = spawn(ray ? RAY : PUFF, at, scale * (.24 + random() * .1), ray ? .24 : .83, ray ? .18 : .32 + .1 * random());
      p.x += .1 * Math.cos(a); p.y += .04; p.z += .1 * Math.sin(a);
      p.vx = speed * Math.cos(a); p.vz = speed * Math.sin(a);
      p.vy = ray ? 1.2 + random() * 1.7 : .35 + random() * .7;
      p.g = ray ? 9 : 1.8;
      p.angle = ray ? Math.atan2(p.vy, p.vx) : .36 * Math.sin(a);
    }
  }

  function near(at, side) {
    const p = spawn(SWISH, at, 1.12, .39, .225);
    p.x += side * .57; p.y -= .18; p.z += .13;
    p.vx = side * 2; p.vy = 3.2; p.angle = side * .98;
  }

  function confetti(at) {
    for (let i = 0; i < 54 - 12 * level; i++) {
      const p = spawn(PAPER + ((i + (i >> 1)) % 4), at, .125 + random() * .09, .57, 1.48 + random() * .55);
      const side = i % 2 ? -1 : 1;
      p.x += side * (.62 + random() * 4.5);
      p.z -= .12 + random() * 2.45;
      p.y = 3.66 + random() * .46;
      p.vy = -1.18 - random() * 1.1; p.g = .25;
      p.angle = random() * tau; p.spin = side * (4 + random() * 6);
    }
  }

  // Sample positions before update. Keep the full tail in one slot even at
  // 120 Hz. Pending endpoints let hit-stop freeze both length and direction.
  function trail(key, at, stool) {
    const tile = stool ? FIRE : WATER;
    let p = null;
    for (let i = 0; i < LIMIT; i++) {
      const q = slots[i];
      if (q.id && q.tile === tile && q.key === key) { p = q; break; }
    }
    if (!p) {
      p = spawn(tile, at, stool ? 1.27 : 1.52, stool ? .48 : .32, .134);
      p.key = key; p.spray = 0;
    }
    p.tx = at.x; p.ty = at.y; p.tz = at.z; p.pending = true;
  }

  function moveTail(p, dt) {
    const dx = p.tx - p.x, dy = p.ty - p.y, dz = p.tz - p.z;
    p.x = p.tx; p.y = p.ty; p.z = p.tz;
    const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
    const length = Math.min(p.size * (1 - .21 * level), p.g + dist);
    p.g = length;
    if (dist < .00001) return;
    p.vx = dx * length / dist; p.vy = dy * length / dist; p.vz = dz * length / dist;
    if (level === 2) return;
    // Distance sampling keeps the spray density independent of refresh rate.
    const stride = level ? 1.18 : .43;
    p.spray += dist;
    // A long frame can cross several samples. Skip only the expired ones.
    if (dt > .18) p.spray -= stride * Math.max(0, Math.floor((p.spray - dist * .18 / dt) / stride));
    while (p.spray >= stride) {
      p.spray -= stride;
      const f = p.spray / dist, age = dt * f;
      const q = spawn(p.tile === FIRE ? GLINT : DROP, p, .074 + random() * .064, .76, .18);
      if (p === q) return;
      q.age = age; q.x -= dx * f; q.y -= dy * f; q.z -= dz * f;
      q.vx = random() * 2 - 1; q.vy = (random() - .45) * 4; q.g = 6;
      q.angle = random() - .5;
    }
  }

  function vertex(i, x, y, z, u, v, alpha) {
    position.setXYZ(i,x,y,z); uv.setXY(i,u,v); rgba.setW(i,alpha);
  }

  function draw(p, camera) {
    const t = p.age, u = t / p.life, k = p.tile;
    let x = p.x + p.vx*t, y = p.y + (p.vy - .5*p.g*t)*t, z = p.z + p.vz*t;
    let w = p.size, h = w * p.ratio, angle = p.angle + p.spin*t;
    let alpha = Math.min(1, (1-u) * 3.8);
    const ribbon = k === WATER || k === FIRE;
    if (ribbon) {
      if (!p.g) return;
      // Project along the sightline at the head, including throws away
      // from the camera. Preserve the two actual world-space endpoints.
      const ex = camera.position.x - p.x, ey = camera.position.y - p.y, ez = camera.position.z - p.z;
      const dot = (p.vx*ex + p.vy*ey + p.vz*ez) / Math.max(.0001,ex*ex + ey*ey + ez*ez);
      const rx = p.vx - ex*dot, ry = p.vy - ey*dot, rz = p.vz - ez*dot;
      const dx = rx * right.x + ry * right.y + rz * right.z;
      const dy = rx * up.x + ry * up.y + rz * up.z;
      w = Math.sqrt(dx*dx + dy*dy);
      if (w < .01) return;
      angle = Math.atan2(dy, dx);
      x = p.x - p.vx * .5; y = p.y - p.vy * .5; z = p.z - p.vz * .5;
      h = p.ratio * Math.min(1, w * 4); alpha = .98 * (1-u);
    } else {
      // Only increase far silhouettes. The nearest camera can be 2 m away.
      const eye = camera.position;
      const depth = (eye.x-x)*back.x + (eye.y-y)*back.y + (eye.z-z)*back.z;
      const scale = Math.min(1.72, 1 + Math.max(0, depth-4) * .09);
      w *= scale; h *= scale;
      // At the far tables a real-size rice grain disappears into the tiled
      // floor. Keep the short axis legible and open the fan to match.
      if (k <= PICKLE && depth > 5) {
        const spread = Math.min(.56, (depth-5)*.08);
        x += p.vx*t*spread;
        y += (y-p.y)*spread*.65;
        w = Math.max(w, .024*Math.min(12,depth)*Math.min(1,(depth-5)*.5));
        h = w*p.ratio;
      }
      if (k === GLINT) {
        w *= Math.sin(u*Math.PI) * (1.05 + .4*Math.cos(t*21 + p.id)); h = w;
      } else if (k === COIN) {
        w *= .28 + .72 * Math.abs(Math.cos(t*10 + p.angle));
      } else if (k === PUFF) {
        w *= .55 + u; h *= .42 + u; alpha *= .84 * (1-u*u);
      } else if (k === SWISH) {
        w *= .48 + .56*Math.sin(u*Math.PI); alpha *= Math.min(1, u*7);
      } else if (k >= PAPER && k < DROP) {
        x += .24 * Math.sin(angle); y += .09 * Math.cos(1.3*angle);
        h *= .16 + .84*Math.abs(Math.sin(angle*1.5)); alpha *= Math.min(1,t*9);
      } else {
        w *= 1 - u*u; h *= 1 - u*u;
      }
    }
    const cs = Math.cos(angle)*.5, sn = Math.sin(angle)*.5;
    const ax = ribbon ? p.vx*.5 : (right.x*cs + up.x*sn)*w;
    const ay = ribbon ? p.vy*.5 : (right.y*cs + up.y*sn)*w;
    const az = ribbon ? p.vz*.5 : (right.z*cs + up.z*sn)*w;
    const bx = (up.x*cs - right.x*sn)*h, by = (up.y*cs - right.y*sn)*h, bz = (up.z*cs - right.z*sn)*h;
    const l = (k % 4)*.25, b = .75 - (k >> 2)*.25, i = count++ * 4;
    vertex(i,   x-ax-bx,y-ay-by,z-az-bz,l,    b,    alpha);
    vertex(i+1, x+ax-bx,y+ay-by,z+az-bz,l+.25,b,    alpha);
    vertex(i+2, x+ax+bx,y+ay+by,z+az+bz,l+.25,b+.25,alpha);
    vertex(i+3, x-ax+bx,y-ay+by,z-az+bz,l,    b+.25,alpha);
  }

  function update(dt, camera) {
    right.set(1,0,0).applyQuaternion(camera.quaternion);
    up.set(0,1,0).applyQuaternion(camera.quaternion);
    back.set(0,0,1).applyQuaternion(camera.quaternion);
    count = 0;
    for (let i = 0; i < LIMIT; i++) {
      const p = slots[i];
      if (!p.id) continue;
      p.age += dt;
      if (dt === 0) p.pending = false;
      if (!p.pending && p.age >= p.life) {
        p.id = 0; p.key = null;
      }
    }
    // Age the old batch before adding interpolated spray, so new drops do
    // not advance twice depending on which free slot they happen to occupy.
    for (let i = 0; i < LIMIT; i++) {
      const p = slots[i];
      if (p.pending) { p.pending = false; p.age = 0; moveTail(p, dt); }
    }
    for (let i = 0; i < LIMIT; i++) if (slots[i].id) draw(slots[i], camera);
    object.visible = count > 0;
    geometry.setDrawRange(0, count * 6);
    if (count) position.needsUpdate = uv.needsUpdate = rgba.needsUpdate = true;
  }
  function clear() {
    for (let i = 0; i < LIMIT; i++) { slots[i].id = 0; slots[i].key = null; slots[i].pending = false; }
    serial = 0;
    geometry.setDrawRange(0, 0);
    object.visible = false;
  }
  function quality(value) { level = value; }
  return {object, update, grab, home, trail, land, near, confetti, quality, clear};
}
