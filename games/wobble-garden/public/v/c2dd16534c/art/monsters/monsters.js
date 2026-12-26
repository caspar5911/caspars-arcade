import * as T from 'three';

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let loading;
function assets() {
  return loading ??= Promise.all([
    new GLTFLoader().loadAsync(new URL('./garden.glb', import.meta.url).href),
    new T.TextureLoader().loadAsync(new URL('./faces.webp', import.meta.url).href)
  ]).then(([gltf, atlas]) => {
    const shapes = {};
    gltf.scene.traverse(o => { if (o.geometry) shapes[o.name] = o.geometry; });
    atlas.colorSpace = T.SRGBColorSpace;
    atlas.flipY = false;
    return { shapes, atlas };
  });
}

// Blender UV.x identifies the moving part. The atlas is projected in rest
// coordinates so the eyes stay attached during squash, a flip or a wind-up.
const common = `
uniform float clock, hit, rage, face;
uniform vec4 pose;
varying vec3 vP, vN, vEye, vColor;
varying vec4 vShade;
flat varying float part, expression;
`;
const vertex = common + `
#ifdef USE_INSTANCING
  attribute vec4 motion, shade;
#endif
mat2 spin(float a) {return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main() {
  vec3 p = position, n = normal;
  part = floor(uv.x + .5);
  vP = p;
  vColor = color.rgb;
  expression = face;
  vShade = vec4(1.,1.,1.,hit);
  #ifdef USE_INSTANCING
    vShade = shade;
    // Integer part selects a face, the fraction carries the burst clock.
    expression = floor(motion.w);
    float pop=fract(motion.w)*2.;
    float stride = fract(motion.y)*6.283185, move = motion.x, flip = motion.z;
    float tick = 4.3*clock + floor(motion.y)*2.4;
    #ifdef LOOT
      p.y += .052 + .034*sin(clock*3.+shade.w*2.1);
    #else
      #if defined(SLIME) || defined(GOLDEN)
        p.x += p.y*(.042*sin(tick+position.y*4.)+.12*move*sin(stride));
        p.z += p.y*.052*sin(tick+1.4);
        if (part==3.) {
          float twinkle = .5+.5*sin(6.3*clock+p.x*8.);
          p.y += .086*twinkle;
          vColor = vec3(1.,.71,.035)*(1.75+6.*twinkle);
        }
      #endif
      if (part==2.) {
        float base = FAMILY==0 ? .49 : .621;
        mat2 sway = spin((.135+.3*move)*sin(tick+move*stride));
        p.xy = sway*(p.xy-vec2(0.,base))+vec2(0.,base);
        n.xy = sway*n.xy;
        p.y += abs(p.x)*.19*sin(tick*1.45+p.x*4.);
      }
      if (part==4. || part==5. || (part>=8. && part<=10.)) {
        float phase = stride+3.14159*part+step(0.,p.x)*3.14159;
        float effort = move;
        if (flip>.7) { phase=clock*21.+phase; effort=1.; }
        p.z += effort*.088*cos(phase);
        p.y += effort*.081*max(0.,sin(phase));
        p.x += .039*sign(p.x)*effort*sin(phase);
      }
      if (part==7. || part==11.) {
        float side=part==7.?1.:-1.;
        mat2 wing=spin(side*flip*(1.14+.12*sin(clock*17.)));
        p.xy=wing*(p.xy-vec2(0.,.88))+vec2(0.,.88);
        n.xy=wing*n.xy;
      }
      if (part>=12.) {
        float burst = smoothstep(.31,1.,pop);
        float a = (part-12.)*1.047198;
        float r = .28+.71*burst;
        p-=vec3(0.,.3,0.);
        p.xy=spin(a+burst*5.)*p.xy;
        p*=2.16*sin(3.14159*burst);
        p+=vec3(r*cos(a),.4+sin(burst*2.5)*(.68+.41*sin(4.*a)),r*sin(a));
        if (burst==0.) p=vec3(0.);
      } else {
        float vanish = smoothstep(.31,.59,pop);
        p=mix(p,vec3(0.,.44,0.),vanish);
        vShade.w=max(vShade.w,vanish);
      }
    #endif
    mat3 m=mat3(instanceMatrix);
    n=m*(n/max(vec3(.00001),vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
    p=(instanceMatrix*vec4(p,1.)).xyz;
  #endif
  #ifdef KING
    float side=sign(p.x);
    p.x+=.032*p.y*sin(clock*3.+p.y*1.28);
    if(part==2.){
      float flex=smoothstep(2.13,3.4,p.y);
      p.y+=flex*(.124*sin(clock*4.+side*1.3)+pose.x);
      p.z+=flex*(pose.y+.096*sin(clock*3.+side));
      p.x+=flex*side*.23*sin(clock*3.4+side);
    }
    if(part==1.) {
      float d=distance(p,vec3(side*1.05,3.52,1.41));
      p+=n*(pose.z*.68*exp(-d*d*2.6));
    }
    if(part==3.) {
      if(pose.w<=0. || pose.w>=1.) p=vec3(0.);
      else {
        // The eight chunk centres lie on an elliptical ring in the bind pose.
        float a=floor(atan(p.x/1.99,p.z/1.69)*1.27324+.5)*.785398;
        vec3 center=vec3(1.99*sin(a),2.+.6*cos(a*3.),1.69*cos(a));
        p=(p-center)*(1.-smoothstep(.7,1.,pose.w))+center;
        p.xz+=center.xz*(1.45*pose.w);
        p.y+=sin(pose.w*3.14159)*2.8-1.55*pose.w;
      }
    }
  #endif
  vN = normalMatrix*n;
  vec4 eye=modelViewMatrix*vec4(p,1.);
  vEye = -eye.xyz;
  gl_Position = projectionMatrix*eye;
}
`;

const fragment = common + `
uniform sampler2D atlas;
float lobe(vec3 n, vec3 dir, float gloss){
  return pow(max(dot(n,normalize(dir)),0.),gloss);
}
void main(){
  vec3 N=normalize(vN), V=normalize(vEye);
  float view=min(1.,abs(dot(N,V))), rim=1.-view;
  vec3 ray=reflect(-V,N);
  float light=dot(N,normalize(vec3(-.53,.78,.34)));
  float key=smoothstep(-.58,1.,light);
  vec3 base=vColor;
  float height=vP.y;
  #ifdef SEEDLING
    if(part==1. && vP.z>0.) {
      vec2 q=(vP.xy-vec2(0.,.32))/vec2(.313,.211);
      q.y+=.26*q.x*q.x;
      float cut=1.-smoothstep(.95,1.02,length(q));
      base=mix(base,mix(vec3(1.,.535,.21),vec3(.55,.198,.065),smoothstep(.25,1.,length(q))),cut);
    }
  #endif
  vec3 c=base*mix(vec3(.284,.248,.375),vec3(1.48,1.24,1.1),key);
  c+=vec3(1.,.71,.31)*pow(rim,3.)*(.14+.69*key);
  c+=vec3(.9,.91,1.)*lobe(ray,vec3(-.56,.79,.17),18.)*.25;
  #ifdef SEEDLING
    if(part==1.) {
      c*=.58+.52*smoothstep(.025,.36,vP.y);
      c*=1.-.46*smoothstep(.49,.57,vP.y);
      c+=base*.084*pow(abs(sin(vP.x*36.+vP.y*6.)),8.);
    }
    if(part==4.)c*=.52+.36*smoothstep(.01,.08,vP.y);
  #endif
  if(part==2.) {
    c+=base*pow(rim,2.)*.37;
    c+=vec3(.14,.18,.01)*(1.-smoothstep(0.,.008,abs(vP.z+vP.x*.14)));
  }
  float alpha=1.;
  #if defined(BEETLE) || defined(REGALIA) || defined(LOOT)
    c+=lobe(ray,vec3(-.48,.79,.12),47.)*vec3(1.,.94,.63)*1.2;
    c+=lobe(ray,vec3(.53,.47,-.86),10.)*vec3(.31,.5,.82);
    c+=base*.13;
    #ifdef REGALIA
      c*=.68+.61*smoothstep(-.23,.63,N.y);
      c+=base*.85*lobe(ray,vec3(.82,-.23,.24),7.);
      c+=vec3(1.6,1.4,.61)*lobe(ray,vec3(.82,.39,.41),27.);
    #endif
    #ifdef BEETLE
      c*=.62+.4*smoothstep(.21,.98,vP.y);
      if(part==1.)c*=.74+.26*smoothstep(.31,.53,vP.z);
    #endif
  #endif
  #if defined(SLIME) || defined(GOLDEN) || defined(KING)
    if(part==1.
    #ifdef KING
        || part==2. || part==3.
    #endif
    ){
      #ifdef KING
        height/=5.13;
      #elif defined(GOLDEN)
        height/=.75;
      #else
        height/=.525;
      #endif
      float glow=pow(1.-smoothstep(.01,.285,height),2.);
      vec3 sky=vec3(.001,.31,.18), pool=vec3(.022,.98,.116);
      #ifdef GOLDEN
        sky=vec3(1.22,.342,.001);pool=vec3(1.79,.84,.002);
      #endif
      c=mix(sky,pool,.045+.56*rim+.64*glow);
      c*=.65+.56*key;
      float poolLine=1.-smoothstep(.0,.17,abs(height-.116));
      c+=pool*(.22*poolLine+.13*rim);
      float crest=smoothstep(.78,1.,height);
      c+=vec3(.005,.15,.21)*crest;
      #ifdef GOLDEN
        c*=vec3(1.26,.96,.47);
      #endif
      #ifdef KING
        c+=vec3(.002,.16,.024)*exp(-1.8*pow(abs(height-.45)*3.,2.));
        if(part==2.) {
          c+=vec3(.022,.205,.019);
          float fold=abs(abs(vP.x)-2.30);
          c*=1.-.24*exp(-430.*pow(abs(fold-.246),2.))*smoothstep(1.93,2.3,vP.z);
        }
      #endif
      c+=vec3(.31,.48,.035)*glow;
      c+=vec3(.085,.55,.21)*pow(rim,2.7);
      c+=vec3(1.8,2.,1.6)*smoothstep(.76,.98,rim);
      float shine=lobe(ray,vec3(-.64,.71,.01),42.);
      c+=vec3(2.1,2.5,2.7)*smoothstep(.17,.38,shine);
      c+=vec3(.48,1.11,1.4)*lobe(ray,vec3(.54,.71,-.48),18.);
      c+=vec3(.94,1.2,1.23)*lobe(ray,vec3(-.68,.31,-.71),38.);
      // Long window reflections catching the shoulder, and golden underlight.
      float streak = lobe(ray,vec3(-.78,.11,-.62),22.);
      float glint = lobe(ray,vec3(.81,.27,-.51),58.);
      c+=vec3(1.7,2.,2.1)*(smoothstep(.34,.52,streak)+smoothstep(.28,.53,glint));
      c+=vec3(.39,.34,.04)*lobe(ray,vec3(.1,-.75,-.61),6.);
      c+=vec3(.78,.99,1.)*smoothstep(.89,.98,lobe(ray,vec3(-.17,.82,-.56),4.));
      #ifdef KING
        c+=vec3(.009,.079,.075)*key;
        c+=vec3(.068,.54,.24)*pow(rim,4.);
        c+=vec3(.038,.134,.001)*glow;
        c=mix(c,vec3(.96,.105,.025)+c*.35,rage*.63);
        float window=1.-smoothstep(.25,1.05,distance(vP,vec3(.59,1.91,2.08)));
        alpha=.46+.49*rim+.22*glow+.56*shine+.41*(glint+streak)-.28*window;
        if(part==2.) alpha+=.18;
        #ifdef INSIDE
          // A diffuse interior avoids reflecting the underside through the belly.
          float internal=part==1.?smoothstep(.08,.3,height):1.;
          c=mix(vec3(.001,.205,.119),vec3(.012,.68,.194),smoothstep(0.,.9,rim)*internal);
          c+=vec3(.005,.076,.014)*glow;
          alpha=.74+.23*rim*internal;
        #endif
      #endif
    }
  #endif
  if(part>=12.) c=base*1.7+vec3(.71,.41,.084);
  #ifdef GOLDEN
    if(part==3.)c=base+vec3(.7,.29,.01);
  #endif
  #ifdef LOOT
    c*=.77+.58*smoothstep(.05,.32,vP.y);
    c=mix(c,vShade.rgb*1.19,smoothstep(.34,.75,rim));
    c+=vec3(.92,.75,.54)*lobe(ray,vec3(-.41,.89,.34),26.);
  #else
    #if !defined(INSIDE) && !defined(REGALIA)
      if(part==1. && vP.z>.04) {
        vec2 q;
        #ifdef SLIME
          q=(vP.xy-vec2(0.,.332))/vec2(.615,.397);
        #elif defined(GOLDEN)
          q=(vP.xy-vec2(0.,.454))/vec2(.818,.537);
        #elif defined(SEEDLING)
          q=(vP.xy-vec2(0.,.356))/vec2(.621,.418);
        #elif defined(BEETLE)
          q=(vec2(vP.x,(vP.y-.526)*.932-(vP.z-.16)*.362+.526)-vec2(0.,.536))/vec2(.84,.51);
        #else
          q=(vP.xy-vec2(0.,3.694))/vec2(3.47,2.21);
        #endif
        vec2 xy=clamp(vec2(.5+q.x,.5-q.y),vec2(.018),vec2(.982));
        vec2 cell = vec2(expression,float(FAMILY));
        #ifdef KING
          if(expression==4.) cell=vec2(0.);
        #endif
        vec4 ink=texture2D(atlas,(xy+cell)/vec2(4.,5.));
        c=mix(c,ink.rgb*1.08,ink.a);
        alpha=mix(alpha,1.,ink.a);
      }
    #endif
    c=c*vShade.rgb+(1.-vShade.rgb)*vec3(.03,.22,.76);
    c=mix(c,vec3(4.),vShade.w);
  #endif
  gl_FragColor=vec4(c,min(alpha,1.));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
function surface(kind, atlas, inside=false) {
  const family=['slime','seedling','beetle','golden','king'].indexOf(kind);
  const defines = { [kind.toUpperCase()]:1, FAMILY:family };
  if(inside) defines.INSIDE=1;
  return new T.ShaderMaterial({
    defines, vertexColors:true, transparent:kind==='king', depthWrite:kind!=='king',
    side:inside?T.BackSide:T.FrontSide, vertexShader:vertex, fragmentShader:fragment,
    uniforms: { atlas:{value:atlas}, clock:{value:0}, pose:{value:new T.Vector4(0,0,0,0)},
      hit:{value:0}, rage:{value:0}, face:{value:0} }
  });
}

const faces = { calm: 0, angry: 1, hurt: 2, dizzy: 3 };
const rarities = ['white', 'blue', 'purple', 'orange'];
const rims = [0xffffff, 0x319aff, 0xc65aff, 0xff8315];
const kinds = ['jelly', 'seed', 'shell', 'goldjelly', 'shard', 'sword', 'staff', 'armour'];

// Slots stay dense even when game IDs are sparse. Swap the last visible slot into a hole.
function batch(geometry, material, max) {
  const object = new T.InstancedMesh(geometry, material, max);
  object.count = 0;
  object.frustumCulled = false;
  const indices = new Int32Array(max).fill(-1), ids = new Int32Array(max);
  const mat = new T.Matrix4(), color = new T.Color();
  const motion = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4);
  const shade = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4);
  const access = [object.instanceMatrix, motion, shade];
  geometry.setAttribute('motion', motion);
  geometry.setAttribute('shade', shade);
  for (const a of access) a.setUsage(T.DynamicDrawUsage);
  function put(i, x, y, z, ry, sx, sy, sz, roll = 0) {
    let j = indices[i];
    if (j < 0) {
      j = indices[i] = object.count++;
      ids[j] = i;
    }
    const c = Math.cos(ry), s = Math.sin(ry), u = Math.cos(roll), v = Math.sin(roll);
    mat.set(c*u*sx, -c*v*sy, s*sz, x, v*sx, u*sy, 0, y, -s*u*sx, s*v*sy, c*sz, z, 0, 0, 0, 1);
    object.setMatrixAt(j, mat);
    return j;
  }
  function hide(i) {
    const j = indices[i];
    if (!(j >= 0)) return;
    const k = --object.count;
    if (k !== j) {
      for (const a of access) a.copyAt(j, a, k);
      indices[ids[j] = ids[k]] = j;
    }
    indices[i] = -1;
  }
  function commit() {
    for (const a of access) a.needsUpdate = true;
  }
  return { object, put, hide, commit, color, motion, shade };
}

const heights = { slime: .7, seedling: 1, beetle: 1.25, golden: .75 };
export async function makeHerd(kind, max) {
  const h = heights[kind];
  const {shapes, atlas} = await assets();
  const geometry = shapes[kind].clone();
  const material = surface(kind,atlas);
  const { object, put, hide, commit, color, motion, shade } = batch(geometry, material, max);
  let time = 0;
  const jelly = kind==='slime' || kind==='golden';
  const strideHeight = kind==='beetle' ? .045 : .11;
  function set(i, m) {
    const pop = m.pop || 0;
    if (pop >= 1 || m.size === 0) return hide(i);
    const move = m.move || 0, phase = (m.hop || 0)*Math.PI;
    const flip = m.flip || 0, roll = flip*Math.PI;
    const size = (m.size ?? 1) * (1 + Math.min(pop,.32));
    // Simulation-driven hops supply y. Standalone callers can drive just the phase.
    const jump = Math.sin(phase)*move;
    const step = jelly ? (m.y ? 0 : .34*move*Math.sin(Math.min(Math.PI,phase/.6))) : strideHeight*jump;
    const stretch = 1 + .44*(m.squash || 0) + .13*jump - .07*move + .024*Math.sin(time*4+i*7);
    const width = size/Math.sqrt(stretch);
    const lift = h*(step+.5*(1-Math.cos(roll))*stretch);
    const j = put(i, m.x, (m.y || 0)+size*lift, m.z, m.ry || 0, width, size*stretch, width, roll);
    motion.setXYZW(j, move, i+(m.hop || 0)%1, flip, (faces[m.face] ?? (+m.face || 0)) + pop*.5);
    if (m.tint == null) shade.setXYZW(j,1,1,1,m.flash || 0);
    else {
      color.set(m.tint);
      shade.setXYZW(j,color.r,color.g,color.b,m.flash || 0);
    }
  }
  return {object, set, hide, commit, update(dt) { time += dt; material.uniforms.clock.value=time; }};
}

export async function makeLoot(max = 80) {
  const object = new T.Group(), slots = new Int8Array(max).fill(-1);
  const {shapes, atlas} = await assets();
  const material = surface("loot",atlas);
  const batches = kinds.map(kind => {
    const b = batch(shapes[kind].clone(),material,max);
    object.add(b.object);
    return b;
  });
  function hide(i) {
    if (slots[i] >= 0) batches[slots[i]].hide(i);
    slots[i] = -1;
  }
  function set(i, m) {
    const k = kinds.indexOf(m.kind);
    if (slots[i] !== k) hide(i);
    if (k < 0 || m.size === 0) return hide(i);
    slots[i] = k;
    const b = batches[k], s = m.size ?? 1;
    const j = b.put(i, m.x, m.y || 0, m.z, m.ry || 0, s,s,s);
    const c = b.color.set(rims[m.rarity] ?? rims[rarities.indexOf(m.rarity)] ?? rims[0]);
    b.shade.setXYZW(j,c.r,c.g,c.b,i);
  }
  return {object,set,hide,commit(){for(const b of batches)b.commit()},update(dt){material.uniforms.clock.value+=dt}};
}

// Analytic curved bubble highlights on a single batch of camera-facing quads.
function bubbles() {
  const geometry = new T.PlaneGeometry(2,2);
  const material = new T.ShaderMaterial({
    transparent:true, depthWrite:false, uniforms:{clock:{value:0}, pocket:{value:new T.Vector4()}},
    vertexShader:`
      uniform float clock;
      uniform vec4 pocket;
      varying vec2 q;
      flat varying float large;
      void main(){
        q=position.xy;
        vec4 p=instanceMatrix[3];
        large=step(.6,instanceMatrix[0].x);
        p.y=.24+mod(p.y+.22*clock,2.51);
        p.x+=.13*sin(clock*1.67+p.y*2.);
        float radius=instanceMatrix[0].x*smoothstep(.24,.58,p.y)*(1.-smoothstep(2.04,2.68,p.y));
        radius*=1.-smoothstep(1.37,2.08,p.y)*(1.-smoothstep(.35,1.26,abs(p.x)));
        if(large>.5){p.xyz=pocket.xyz;radius=pocket.w;}
        vec4 eye=modelViewMatrix*p;
        eye.xy+=q*radius;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 q;
      flat varying float large;
      void main(){
        float r=length(q);
        if(r>1.)discard;
        float a=.019+.65*smoothstep(.69,.99,r)+1.19*(1.-smoothstep(.13,.33,length(q-vec2(-.38,.49))));
        a+=.64*smoothstep(.62,.93,r)*smoothstep(.22,.85,-q.y);
        if (large>.5) {
          float glint=length((q-vec2(-.36,.77))*vec2(.7,1.9));
          a=.038+.8*smoothstep(.965,1.,r)+.42*pow(r,7.)+.61*(1.-smoothstep(.03,.147,glint));
        }
        gl_FragColor=vec4(mix(vec3(.49,1.8,.69),vec3(2.,3.,3.),smoothstep(-.8,.1,q.y)),min(1.,a));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh = new T.InstancedMesh(geometry,material,24), m = new T.Matrix4();
  mesh.frustumCulled=false;
  for(let i=0;i<24;i++){
    const x=1.585*Math.sin(i*3.64+.48);
    mesh.setMatrixAt(i,m.makeScale(.046+(i%5)**2*.008,1,1).setPosition(x,(i*.777)%4,.78+.53*Math.cos(i*3)-x*x*.16));
  }
  mesh.setMatrixAt(0,m.makeScale(.82,1,1));
  return mesh;
}

const clamp = x => Math.min(1,Math.max(0,x));
const smooth = x => clamp(x)**2*(3-2*clamp(x));
export async function makeKing() {
  const {shapes, atlas} = await assets();
  const object = new T.Group(), body = new T.Group(), belly = new T.Group();
  const outer = surface('king',atlas), inner = surface('king',atlas,true);
  inner.uniforms = outer.uniforms;
  const u = outer.uniforms;
  const regalia=surface('regalia',atlas);
  const front = new T.Mesh(shapes.king,outer), back = new T.Mesh(shapes.king,inner);
  // The split extends beyond the resting bounds.
  front.frustumCulled=back.frustumCulled=false;
  const crown = new T.Mesh(shapes.crown,regalia), boot = new T.Mesh(shapes.boot,regalia);
  const fizz = bubbles();
  back.renderOrder=1; front.renderOrder=2; fizz.renderOrder=3;
  boot.scale.setScalar(1.1);
  object.add(body,crown);
  body.add(back,fizz,front,boot,belly);
  let state='idle', t=0, age=0;
  function play(name){ state=name; t=0; }
  function update(dt) {
    t+=dt;
    age+=dt;
    u.clock.value=fizz.material.uniforms.clock.value=age;
    u.hit.value=Math.max(0,u.hit.value-5*dt);
    const breath=Math.sin(age*3.52);
    let sy=1+.021*breath, sx=1, up=0, tilt=0, sway=0, fist=0, reach=0, puff=0, split=0, drop=0;
    let face=0;
    switch(state) {
      case 'walk':
        sy+=.065*Math.sin(age*9);
        tilt=.077*Math.sin(age*4.5);
        reach=.24*Math.sin(age*4.5);
        break;
      case 'slamup': {
        const a=smooth(t/.9);
        sy+=.35*a;
        fist=1.11*a;
        sway=.064*Math.sin(t*40)*a;
        face=1;
        break;
      }
      case 'slam':
      case 'land': {
        const impact=Math.exp(-5.7*t)*Math.cos(13*t);
        sy-=(state==='slam' ? .57 : .43)*impact;
        fist=-1.76*impact;
        reach=impact;
        face=t<.29?1:0;
        break;
      }
      case 'jumpup':
        sy+=-.29*Math.sin(Math.min(t/.28,1)*Math.PI)+.2*smooth((t-.21)/.21);
        fist=.73*smooth(t/.35);
        // The simulation moves the root along the airborne arc.
        up=.09*smooth((t-.22)/.24);
        break;
      case 'spit':
        puff=smooth(t/.46)*(1-smooth((t-.48)/.12));
        reach=.98*Math.sin(Math.PI*clamp((t-.45)/.31));
        sy-=puff*.13;
        face=1;
        break;
      case 'split':
        split=clamp((t-.26)/.64);
        sway=.161*Math.sin(47*t)*(1-smooth(t/.77));
        sy+=.11*Math.sin(29*t)*(1-smooth(t/.8));
        face=t<.7?2:0;
        break;
      case 'gulp':
        sy-=.18*Math.sin(Math.PI*clamp(t/.74));
        puff=.48*Math.sin(Math.PI*clamp(t/.76));
        reach=1.16*Math.sin(Math.PI*clamp(t/.61));
        face=1;
        break;
      case 'hurt':
        tilt=Math.sin(20*t)*Math.exp(-6*t)*.23;
        face=t<.45?2:0;
        break;
      case 'win':
        up=.52*Math.abs(Math.sin(t*5));
        tilt=.108*Math.sin(t*5);
        fist=.82+.23*Math.sin(t*10);
        face=4;
        break;
      case 'die':
        drop=smooth(t/1.32);
        sy=1-.968*drop;
        sx=1+.42*drop;
        face=3;
        break;
    }
    if(state!=='die') sx=1/Math.sqrt(sy);
    u.face.value=face;
    u.pose.value.set(fist,reach,puff,split);
    body.scale.set(sx,sy,sx);
    body.rotation.z=tilt;
    body.position.set(sway,up,0);
    boot.position.set(-.88,1.36+.16*Math.sin(2*age),.91);
    boot.rotation.set(.14,-.21,-.33+.095*Math.sin(age*2.21));
    boot.visible=drop<.78;
    belly.position.set(.55,1.03+.14*Math.sin(age*2.4),1.12);
    belly.rotation.z=.075*Math.sin(age*2.76);
    fizz.visible=drop<.71;
    fizz.material.uniforms.pocket.value.set(.55,belly.position.y+.52,1.12,belly.children.length ? .78 : 0);
    crown.position.set(-.62*sx+sway-4.88*sy*Math.sin(tilt)-1.96*drop,
      up+4.91*sy+.76*Math.sin(drop*Math.PI)+.18*drop,.42+2.04*drop);
    crown.rotation.set(.19+drop*.22,drop*10.26,.23+.058*Math.sin(age*3.5)+tilt-.48*drop);
  }
  update(0);
  return {object,belly,play,update,flash(strength){u.hit.value=clamp(strength)},setAnger(a){u.rage.value=clamp(a)}};
}
