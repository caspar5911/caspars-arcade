import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const { sin, cos, min, max, abs, floor, sqrt, PI } = Math;
const TAU = 2*PI;
const sat = x => min(1,max(0,x));
const out = x => 1-(1-sat(x))**3;
const WHITE=0xffffff, SUN=0xffbe20, LIME=0x97ff3b, AQUA=0x64eaff, FIRE=0xff5812;
const GLEAM=0, STAR=1, JELLY=2, COIN=3, LEAF=4, HUSK=5, SHELL=6, PETAL=7,
  ICE=8, TWINKLE=9, DUST=10, STONE=11, FLAME=12, CROSS=13, FLASH=14, STREAK=15,
  FIREBALL=16, BOLT=17, SLIME=18, TAIL=19, PILLAR=22, RAY=23, FLOWER=24,
  FLAKE=25, HONEY=26, SPARK=31;

// Unlit paint is authored in output sRGB. The atlases use premultiplied
// alpha so the transparent margins don't turn black in the smaller mips.
const vary = `
  varying vec2 v;
  varying vec4 f, tint;
`;
const attrs = vary + `
  attribute vec4 center, spec, colorFx;
  vec2 turn(vec2 p,float a) {
    return mat2(cos(a),sin(a),-sin(a),cos(a))*p;
  }
`;
const spriteVS = attrs + `
  void main(){
    f=spec; tint=colorFx;
    v=(vec2(mod(spec.w,8.),ROWS-1.-floor(spec.w/8.))+uv)/vec2(8.,ROWS);
    vec4 p=modelViewMatrix*vec4(center.xyz,1.);
    vec2 d=turn(position.xy*spec.xy,center.w);
    #ifdef DIGITS
      // CSS-sized glyphs in a 390-high logical viewport.
      gl_Position=projectionMatrix*p;
      vec2 aspect=vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.);
      gl_Position.xy+=(d+colorFx.xy)*aspect*(2./390.)*gl_Position.w;
    #else
      if(spec.w==22.||spec.w==23.){
        // Pivot beams at the foot of the painted column, in world space.
        d=turn((position.xy+vec2(0.,.455))*spec.xy,center.w);
        p.xyz+=mat3(modelViewMatrix)*vec3(d,0.);
      }else p.xy+=d;
      gl_Position=projectionMatrix*p;
    #endif
  }`;
const spriteFS = vary + `
  uniform sampler2D atlas;
  void main(){
    vec4 c=texture2D(atlas,v);
    #ifndef DIGITS
      c.rgb*=tint.rgb;
    #endif
    gl_FragColor=c*f.z;
  }`;

const planeVS = attrs + `
  void main(){
    f=spec; tint=colorFx;
    v=vec2(position.x,-position.y)*spec.xy;
    vec2 d=turn(v,-center.w);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(center.xyz+vec3(d.x,0.,d.y),1.);
  }`;
const shadeFS = vary + `
  void main(){
    vec2 q=v*2./f.xy;
    float d=max(0.,1.-dot(q,q));
    gl_FragColor=vec4(.15,.07,.095, .48*f.z*d*d);
  }`;
const ringFS = vary + `
  void main(){
    float r=f.x*.5;
    float d=r-length(v);
    float aa=max(.004,fwidth(d));
    float w=min(r*.25,tint.w);
    float band=1.-smoothstep(.12,1.,abs(d-w)/(w+aa));
    float rim=1.-smoothstep(.0,1.,abs(d-w)/(w*.43+aa));
    float twin=(1.-smoothstep(0.,aa+.19*w,abs(d-w*2.9)))*.53;
    float glint=pow(max(0.,dot(v,vec2(-.8,-.6))/r),12.)*band;
    float a=max(max(band,twin),f.w*smoothstep(0.,w+aa,d));
    gl_FragColor=vec4(mix(tint.rgb,vec3(1.,1.,.9),min(1.,rim*.95+glint)),a*f.z);
  }`;
// Signed distance in world units. The dark edge, bright keyline, advancing
// front and low-opacity unborn area all share the exact same boundary.
const markFS = vary + `
  void main(){
    float r=f.y*.5, t=tint.w, d, progress, arrows=0.;
    float x=abs(v.x), z=v.y+r;
    if(f.w<.5){
      d=r-length(v); progress=length(v)/r;
    } else if(f.w<1.5){
      vec2 b=abs(v)-f.xy*.5+.13;
      d=.13-length(max(b,0.))-min(max(b.x,b.y),0.);
      progress=z/f.y;
      float gap=f.y/max(1.,floor(f.y/1.35));
      float chevron=abs(fract((z+x*.65)/gap-.08)-.52)*gap;
      arrows=(1.-smoothstep(.05,.1,chevron))*(1.-smoothstep(.21,.27,x/f.x));
    } else {
      vec2 q=vec2(x,z);
      float l=length(q);
      d=min(f.y-l,dot(q,normalize(vec2(-f.y,f.x*.5))));
      progress=l/f.y;
    }
    float aa=max(.009,fwidth(d));
    float w=clamp(min(f.x,f.y)*.025,.065,.115);
    float base=smoothstep(0.,aa,d);
    float edge=1.-smoothstep(w,w+aa,d);
    float line=1.-smoothstep(0.,w*.39+aa*.55,abs(d-w*.59));
    float advance=smoothstep(-.008,.008,t-progress);
    float leading=(1.-smoothstep(.0,.008+aa/f.y,abs(progress-t)))*.72;
    vec3 col=mix(tint.rgb*.84,tint.rgb,advance);
    col=mix(col,vec3(1.),max(arrows*.78,max(leading*.7,line*.91)));
    float alpha=max(max(edge,arrows*.85),max(leading,.215+.26*advance+.085*pow(t,5.)));
    gl_FragColor=vec4(col,base*alpha*f.z);
  }`;

// A curved strip swept about the attacker's pivot. The finishing stroke
// rotates in a vertical plane, while the first two bank in opposite directions.
const arcVS = attrs + `
  void main(){
    v=uv; f=spec; tint=colorFx;
    float a=(uv.x-.5)*spec.y+colorFx.w;
    float r=spec.x-(1.-uv.y)*spec.w*pow(max(0.,sin(uv.x*3.141593)),.65);
    vec3 q=vec3(sin(a)*r,sin(a)*.22,cos(a)*r);
    if(colorFx.r<.5)q=vec3(.08*sin(a),sin(a)*r,cos(a)*r);
    q.xz=turn(q.xz,-center.w);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(center.xyz+q,1.);
  }`;
const arcFS = vary + `
  void main(){
    float d=v.y;
    float white=smoothstep(.42,.73,d)*(1.-smoothstep(.88,1.,d));
    float inner=1.-smoothstep(.0,.095,abs(d-.19));
    vec3 rgb=mix(vec3(1.,.47,.035),vec3(1.,.92,.18),d);
    rgb=mix(rgb,vec3(1.,1.,.95),max(white,inner));
    float a=max(smoothstep(.18,.55,d),inner*.88)*smoothstep(0.,.12,min(v.x,1.-v.x));
    gl_FragColor=vec4(rgb,a*f.z);
  }`;
const rockVS=attrs+`
  attribute vec3 color;
  varying vec3 face;
  void main(){
    face=position;
    tint=vec4(color,1.);
    vec4 p=modelViewMatrix*vec4(center.xyz,1.);
    p.xyz+=vec3(turn(position.xy,center.w),position.z)*spec.x;
    gl_Position=projectionMatrix*p;
  }`;
const rockFS=`
  varying vec3 face;
  varying vec4 tint;
  float oval(vec2 q,vec2 r){return 1.-smoothstep(.83,1.,length(q/r));}
  void main(){
    vec3 c=sRGBTransferOETF(tint).rgb;
    if(face.z>.4){
      vec2 q=vec2(abs(face.x),face.y);
      vec3 dark=vec3(.16,.045,.09);
      c=mix(c,vec3(1.,.48,.35),oval(q-vec2(.48,-.12),vec2(.16,.085)));
      c=mix(c,dark,oval(q-vec2(.30,.04),vec2(.095,.145)));
      c=mix(c,vec3(1.),oval(q-vec2(.29,.095),vec2(.043)));
      c=mix(c,dark,oval(q-vec2(0.,-.17),vec2(.135,.145)));
      c=mix(c,vec3(1.,.44,.32),oval(q-vec2(0.,-.235),vec2(.095,.054)));
    }
    gl_FragColor=vec4(c,1.);
  }`;

// Fixed interleaved instance storage. No per-frame geometry, objects or
// material changes. Zero-count batches are invisible and cost no draw call.
function batch(root,name,capacity,order,vs,fs,base,texture=null,overlay=false) {
  const g=new THREE.InstancedBufferGeometry().copy(base);
  const buf=new THREE.InstancedInterleavedBuffer(new Float32Array(capacity*12),12);
  buf.setUsage(THREE.DynamicDrawUsage);
  for(const [i,key] of ['center','spec','colorFx'].entries())
    g.setAttribute(key,new THREE.InterleavedBufferAttribute(buf,4,i*4));
  const material=new THREE.ShaderMaterial({
    vertexShader:vs,fragmentShader:fs,uniforms:{atlas:{value:texture}},
    transparent:true,depthWrite:false,depthTest:!overlay,toneMapped:false,
    premultipliedAlpha:!!texture,side:vs===arcVS?THREE.DoubleSide:THREE.FrontSide
  });
  material.forceSinglePass=true;
  const mesh=new THREE.Mesh(g,material);
  mesh.name=name; mesh.visible=false; mesh.frustumCulled=false; mesh.renderOrder=order;
  root.add(mesh);
  const data=buf.array;
  let n=0;
  function write(i,x,y,z,a,w,h,opacity,tile,red,green,blue,extra){
    i*=12;
    data[i++]=x; data[i++]=y; data[i++]=z; data[i++]=a;
    data[i++]=w; data[i++]=h; data[i++]=opacity; data[i++]=tile;
    data[i++]=red; data[i++]=green; data[i++]=blue; data[i]=extra;
  }
  function put(tile,x,y,z,w,h,a=0,alpha=1,col=WHITE,extra=0){
    if(n>=capacity||alpha<=0||w<=0||h<=0)return;
    write(n++,x,y,z,a,w,h,alpha,tile,(col>>16&255)/255,(col>>8&255)/255,(col&255)/255,extra);
  }
  function flush(count=n){
    mesh.visible=count>0; g.instanceCount=count;
    if(count)buf.needsUpdate=true;
    n=0;
  }
  return {put,write,flush};
}

const SWING=1, SPIN=2, LAND=3, CRY=4, BURST=5, FROST=6, METEOR=7, HIT=8,
  POP=9, LEVEL=10, HEAL=11, WAKE=12, CROWN=13, AURA=14, SHOT=15, FROZEN=16,
  BEAM=17, MARK=18;
const record=()=>({kind:0,id:null,x:0,y:0,z:0,r:0,a:0,b:0,c:0,d:0,age:0,life:0,seed:0});
const pool=n=>Array.from({length:n},record);
// Independent decorative variation, stable for the entire flight of each piece.
function noise(n){n=Math.imul(n^(n>>>16),0x45d9f3b); n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296;}

export async function makeFx(){
  const loader=new THREE.TextureLoader();
  const [paint,font,model]=await Promise.all([
    loader.loadAsync(new URL('./paint.webp',import.meta.url).href),
    loader.loadAsync(new URL('./digits.webp',import.meta.url).href),
    new GLTFLoader().loadAsync(new URL('./ember.glb',import.meta.url).href)
  ]);
  paint.premultiplyAlpha=font.premultiplyAlpha=true;
  const object=new THREE.Group(), quad=new THREE.PlaneGeometry(1,1);
  object.name='Garden effects';
  const shade=batch(object,'Contact shadows',90,1,planeVS,shadeFS,quad);
  const rings=batch(object,'Ripples',256,10,planeVS,ringFS,quad);
  const arcs=batch(object,'Sword ribbons',48,20,arcVS,arcFS,new THREE.PlaneGeometry(1,1,32,1));
  const air=batch(object,'Painted sparks',2304,30,'#define ROWS 4.0\n'+spriteVS,spriteFS,quad,paint);
  const rocks=batch(object,'Ember',6,31,rockVS,rockFS,model.scene.children[0].geometry);
  const marks=batch(object,'Warnings',96,1100,planeVS,markFS,quad,null,true);
  const digits=batch(object,'Damage',60*11,1010,'#define DIGITS\n#define ROWS 8.0\n'+spriteVS,'#define DIGITS\n'+spriteFS,quad,font,true);
  const events=pool(384), held=pool(384);
  const labels=Array.from({length:60},()=>({active:false,fresh:false,x:0,y:0,z:0,
    age:0,style:0,value:0,length:0,size:0,seed:0,dx:0,dy:0}));
  let next=0,serial=0,label=0,calm=false;
  function add(kind,x,z,r,life,a=0,b=0,y=0){
    const p=events[next++%events.length];
    p.kind=kind; p.x=x; p.z=z; p.y=y; p.r=r; p.life=life; p.age=0;
    p.a=a; p.b=b; p.seed=++serial*167;
    return p;
  }
  function track(kind,id,x,z,on=true){
    let open=-1;
    for(let i=0;i<held.length;i++){
      const p=held[i];
      if(!p.kind){if(open<0)open=i;continue;}
      if(p.kind===kind&&p.id===id){
        if(!on){p.kind=0;p.id=null;return;}
        p.x=x;p.z=z;p.life=.2;return p;
      }
    }
    if(!on)return;
    const p=held[open<0?0:open];
    p.kind=kind;p.id=id;p.x=x;p.z=z;p.age=0;p.life=.2;p.seed=++serial*167;
    return p;
  }
  function shadow(i,x,z,size,strength=1){
    if(i>=0&&i<90)shade.write(i,x,.012,z,0,size*2,size*2,strength,0,0,0,0,0);
  }
  function ring(x,z,r,col,alpha,width=.09,fill=0,y=.042){
    rings.put(fill,x,y,z,r*2,r*2,0,alpha,col,width);
  }
  function sprite(tile,x,y,z,size,a=0,alpha=1,col=WHITE){
    air.put(tile,x,y,z,size,size,a,alpha,col);
  }
  const pieces=n=>calm?(n+1)>>1:n;
  function mark(id,m){
    const p=track(MARK,id,m.x,m.z);
    p.a=m.kind==='lane'?1:m.kind==='cone'?2:0;
    p.b=m.ry||0; p.c=m.bad?0xff1b12:0x52beff; p.d=sat(m.t/max(.001,m.time));
    p.r=p.a?(m.length||m.r):m.r*2;
    // The king sends a full cone angle in radians. Its outer edge is a
    // circular arc, so the rectangle must enclose the tangent at distance r.
    p.y=p.a===2?2*p.r*Math.tan(min(1.5,(m.width||1.1)*.5)):
      p.a===1?(m.width||1):p.r;
  }
  function shot(id,kind,x,y,z,vx,vz){
    const p=track(SHOT,id,x,z);
    p.y=y;p.a=kind==='bolt'?0:kind==='fireball'?1:2;p.b=vx;p.c=vz;
  }
  function beam(id,x,z,rarity,on=true){
    const p=track(BEAM,id,x,z,on&&rarity!==0&&rarity!=='white');
    if(p)p.a=rarity===3||rarity==='orange'?3:rarity===2||rarity==='purple'?2:1;
  }
  function number(x,y,z,n,style){
    const p=labels[label++%60];
    p.x=x;p.y=y;p.z=z;p.age=0;
    p.style=style==='crit'?1:style==='mine'?2:style==='heal'?3:style==='exp'?4:0;
    p.value=min(9999999999,abs(Math.round(n))||0);
    p.length=1;for(let q=p.value;q>=10;q=floor(q/10))p.length++;
    if(p.style>=3)p.length++;
    p.size=p.style===1?28:p.style===4?18:22;
    p.seed=++serial;p.active=p.fresh=true;
  }
  // Lay out once at birth in screen space. Keep the chosen offsets as the
  // camera moves, so a departing neighbour never makes a number jump slots.
  const projected=new THREE.Vector3(), boxes=new Float32Array(60*4);
  function drawNumbers(dt,camera){
    let used=0, glyph=0;
    for(let i=0;i<60;i++){
      const p=labels[(label+i)%60];
      if(!p.active)continue;
      const fresh=p.fresh; p.fresh=false;
      p.age+=dt;
      if(p.age>=.7){p.active=false;continue;}
      projected.set(p.x,p.y,p.z).project(camera);
      const x=projected.x*195*camera.aspect, y=projected.y*195+27;
      const w=(p.length*.58+.17)*p.size*.56, h=p.size*.53;
      if(fresh){
        let cost=Infinity;
        for(let j=0;j<65;j++){
          const d=sqrt(j)*15, a=j*2.4+p.seed*.22;
          const ox=cos(a)*d*1.24, oy=sin(a)*d;
          let penalty=d*.03;
          if(abs(x+ox)+w>camera.aspect*195||abs(y+oy)+h>186)penalty+=180;
          for(let b=0;b<used;b+=4){
            const dx=w+boxes[b+2]+2-abs(x+ox-boxes[b]);
            const dy=h+boxes[b+3]+2-abs(y+oy-boxes[b+1]);
            if(dx>0&&dy>0)penalty+=dx*dy;
          }
          if(penalty<cost){cost=penalty;p.dx=ox;p.dy=oy;}
          if(cost<=d*.03)break;
        }
      }
      boxes[used++]=x+p.dx;boxes[used++]=y+p.dy;
      boxes[used++]=w;boxes[used++]=h;
      const t=p.age, u=t/.7;
      const scale=(.62+.38*out(t/.065)+.17*sin(min(1,t/.17)*PI))*sat((.7-t)/.15);
      const size=p.size*scale, step=size*.58;
      const rise=22*out(t/.14)+6*sin(min(1,t/.27)*PI)+8*u;
      let value=p.value;
      for(let j=0;j<p.length;j++){
        const tile=p.style*11+(p.style>=3&&j===p.length-1?10:value%10);
        const offset=((p.length-1)*.5-j)*step;
        digits.write(glyph++,p.x,p.y,p.z,0,size,size,sat((1-u)*9),tile,p.dx+offset,rise+p.dy+offset*.085,0,0);
        value=floor(value/10);
      }
    }
    digits.flush(glyph);
  }

  function glints(p,y,r,u,n,tile=GLEAM,size=.28){
    const count=pieces(n);
    for(let i=0;i<count;i++){
      const a=TAU*i/count+p.seed, q=noise(p.seed+i), l=r*(.65+.35*q)*out(u);
      sprite(tile,p.x+sin(a)*l,y+.28*q,p.z+cos(a)*l,size*(.6+q)*sin(PI*u),u*1.2+q);
    }
  }
  function pop(p,u){
    const x=p.x,z=p.z, r=p.r, count=pieces(12), type=p.a;
    const color=type===1?LIME:type===2?0x6996ff:type===3?SUN:0x57ffc6;
    if(u<.55){
      ring(x,z,r*out(u/.5),color,sat((.51-u)*2.4),.081*r,.04);
      sprite(FLASH,x,.38*r,z,1.05*r*(1-u/.55),.12,1-u/.55);
      glints(p,.43*r,r*1.17,u/.55,5,type===3?STAR:SPARK,.23*r);
    }
    for(let i=0;i<count;i++){
      const s=p.seed+i*4, a=p.seed+TAU*(i+noise(s)*.48)/count;
      const q=noise(s+1), v=min(1,u*(1+noise(s+2)*.24));
      const tile=type===1?(i%3===0?HUSK:i%3===1?LEAF:PETAL):
        type===2?(i%4===0?STAR:SHELL):type===3?(i%3===0?HONEY:COIN):i%3===2?27:JELLY;
      // Ballistic first arc, one short rebound, then a squash and collapse.
      const first=v<.64, b=first?v/.64:(v-.64)/.36;
      const lift=(first?(.52+q*.67):(.14+q*.22))*4*b*(1-b)+(first?.32*(1-b):0);
      const squash=max(0,1-abs(v-.64)*15);
      const l=r*(.68+noise(s+3)*.82)*(1-(1-v)**2.25);
      const size=r*(i%3===0?.42:.18+.14*q)*sat((1-v)*6);
      const rubber=tile===JELLY||tile===HONEY||tile===27;
      const stretch=rubber?1+.24*sin(v*PI*5)-squash*.48:1;
      const w=tile===COIN?size*(.32+.68*abs(cos(v*8+q))):size/sqrt(stretch);
      const h=size*stretch*(tile===27?1.38:1);
      air.put(tile,x+sin(a)*l,r*lift+h*.43,z+cos(a)*l,w,h,tile===27?sin(a)*1.22:rubber?.24*sin(a+v*6):a+v*5);
    }
  }
  function blast(p,u,large){
    const r=p.r,x=p.x,z=p.z, count=pieces(large?22:12);
    ring(x,z,r*out(u*1.3),FIRE,sat((1-u)*1.7),.16,.08);
    if(u<.48){
      ring(x,z,.76*r*out(u*2),SUN,1-u*2,.13);
      sprite(FLASH,x,.5,z,r*(.4+.45*out(u*2)),u,1-u*2);
    }
    for(let i=0;i<count;i++){
      const q=noise(p.seed+i), a=TAU*(i+q*.7)/count;
      const t=sat(u*(1+q*.45)), l=r*(.46+.48*q)*out(t);
      const size=(large?.88:.69)*(1.3-q*.6)*sin(PI*sqrt(t));
      const tile=i%4===1?DUST:i%4===3&&large?STONE:FLAME;
      sprite(tile,x+sin(a)*l,.14+sin(PI*t)*(.46+q*(large?1.45:.6)),z+cos(a)*l,size,-sin(a)*.5+t*.4);
    }
    glints(p,.85,r,u,large?18:8,GLEAM,.33);
  }
  function crystals(x,z,r,count,size,alpha,phase){
    for(let i=0;i<count;i++){
      const a=i*TAU/count+.24, q=noise(i+7);
      const h=size*(.76+q*.58)*alpha;
      const xx=x+sin(a)*r, zz=z+cos(a)*r;
      air.put(ICE,xx,h*.41,zz,h*.64,h,-sin(a)*.35,alpha);
      if(i%3===0&&!calm)sprite(TWINKLE,xx+.08,h*.78,zz,.19+.09*sin(phase*9+i),phase,alpha);
    }
  }
  function pillar(x,z,height,width,color,alpha,phase,rays){
    if(rays){
      const count=pieces(7);
      for(let i=0;i<count;i++){
        const a=sin(i*TAU/count+phase*2)*.55, h=height*(.75+.19*sin(i*3+phase*4));
        air.put(RAY,x,.035,z,width*.52,h,a,.53*alpha,color);
      }
    }
    air.put(PILLAR,x,.035,z,width,height,0,.84*alpha,color);
    air.put(PILLAR,x,.035,z,width*.4,height,0,.75*alpha);
    ring(x,z,width*.64,color,alpha,.077,.12);
  }
  function persistent(p){
    const x=p.x,z=p.z,t=p.age;
    if(p.kind===MARK){
      const d=p.a?p.r*.5:0;
      marks.put(p.a,x+d*sin(p.b),.055,z+d*cos(p.b),p.y,p.r,p.b,1,p.c,p.d);
    }else if(p.kind===SHOT){
      const a=Math.atan2(-p.c*.63,p.b), l=p.a===1?1.42:1.02;
      const tile=p.a===0?BOLT:p.a===1?FIREBALL:SLIME;
      const size=p.a===0?.47:p.a===1?.72:.58;
      air.put(TAIL+p.a,x-l*.36*cos(a),p.y+l*.46*sin(a),z,l,size*1.12,a);
      sprite(tile,x,p.y,z,size,p.a===0?t*8:sin(t*13)*.16);
      if(!calm)sprite(p.a===0?29:p.a===1?28:30,x-.62*cos(a),p.y+.72*sin(a)+.14*cos(t*25),z,.19,t*6);
    }else if(p.kind===AURA){
      const count=pieces(5);
      for(let i=0;i<count;i++){
        const u=(t*1.37+i/count)%1,a=t*2+i*2.4;
        sprite(i%3?GLEAM:STAR,x+sin(a)*.43,.1+u*1.26,z+cos(a)*.43,.21*sin(PI*u),u);
      }
    }else if(p.kind===FROZEN){
      const scale=out(t/.12);
      ring(x,z,.64*p.r,AQUA,.67*scale,.065,.23);
      crystals(x,z,.46*p.r,pieces(6),.56*p.r,scale,t);
    }else if(p.kind===BEAM){
      const rank=p.a, col=rank===1?0x45bdff:rank===2?0xca72ff:0xff9918;
      const h=(rank===1?1.33:rank===2?2.13:3.45)*(1+.039*sin(t*5)), w=.4+rank*.16;
      pillar(x,z,h,w,col,1,t,rank===3);
      const count=pieces(rank*4);
      for(let i=0;i<count;i++){
        const u=(t*.68+i/count)%1, a=t+i*2.4;
        sprite(rank===1?TWINKLE:rank===2?29:GLEAM,x+sin(a)*w*.59,h*(1-u)+.1,z+cos(a)*.24,.225*sin(u*PI),a);
      }
    }
  }
  function animate(p){
    const x=p.x,z=p.z,r=p.r,t=p.age,u=t/p.life,k=p.kind;
    const alpha=sat((1-u)*3);
    if(k===POP)pop(p,u);
    else if(k===BURST)blast(p,u,p.a);
    else if(k===SWING){
      const dir=p.b===2?-1:1, over=p.b===3;
      const sweep=out(u*1.45);
      const head=1.82-1.99*out(u*1.43), tail=1.82-1.99*out((u-.34)/.66);
      const a=over?(head+tail)*.5:dir*(sweep-.55)*1.35;
      const span=over?tail-head:2.32*sin(PI*sqrt(u));
      const radius=r*(.69+.31*sweep);
      arcs.put(over?.59:.55,x,.57,z,radius,span,p.a,alpha,over?0:WHITE,a);
      const angle=over?head+.07:a+span*.4*dir;
      const d=radius*(over?cos(angle):1);
      const ry=p.a+(over?0:angle);
      const xx=x+d*sin(ry),zz=z+d*cos(ry),yy=.57+(over?radius:.22)*sin(angle);
      sprite(FLASH,xx,yy,zz,.51*alpha,u);
      {
        sprite(GLEAM,xx+.24,yy+.1,zz,.22*alpha,-u);
        for(let i=0;i<pieces(6);i++){
          const angle=a+span*(noise(p.seed+i)-.5),rad=radius+.2*sin(i*4+u*3);
          const l=over?rad*cos(angle):rad;
          const q=p.a+(over?0:angle);
          sprite(i%2?STAR:GLEAM,x+sin(q)*l,.64+(over?rad:.54)*sin(angle),z+cos(q)*l,.15*alpha,u+i);
        }
      }
    }else if(k===SPIN){
      const count=pieces(2);
      for(let i=0;i<count;i++){
        const a=u*TAU*2+i*PI;
        arcs.put(.52,x,.5,z,r*(.71+.29*out(u*3)),3.9,a,alpha,WHITE,0);
        sprite(STAR,x+r*sin(a+1.7),.67,z+r*cos(a+1.7),.38*alpha,u*8);
      }
      ring(x,z,r,SUN,.74*alpha,.085);
      glints(p,.53,r,u,11);
    }else if(k===LAND){
      const count=pieces(18);
      ring(x,z,r*out(u*1.5),SUN,1-u,.14,.06);
      for(let i=0;i<count;i++){
        const a=TAU*i/count, q=noise(i+p.seed), l=r*(.58+.39*q)*out(u);
        const chip=i%2, h=(chip?.85:.23)*4*u*(1-u);
        sprite(chip?STONE:DUST,x+sin(a)*l,h+.11,z+cos(a)*l,(chip?.29:.76)*(.73+q*.54)*alpha,a*.3+u*2,alpha);
      }
    }else if(k===CRY){
      ring(x,z,r*out(u),SUN,1-u*u,.19,.045);
      ring(x,z,r*out(u*.77),0xffed88,1-u,.086,0,.16);
      glints(p,.36,r,u,20,STAR,.39);
    }else if(k===HIT){
      sprite(FLASH,x,p.y,z,r*(.55+.55*sin(PI*sqrt(u))),u*.55,alpha);
      const count=pieces(p.a?7:4);
      for(let i=0;i<count;i++){
        const a=i*TAU/count+p.seed, l=r*.65*out(u);
        air.put(STREAK,x+l*cos(a),p.y+l*sin(a),z,r*.7*alpha,r*.28,a,alpha);
      }
    }else if(k===FROST){
      const v=sat(t/.42);
      ring(x,z,r*out(v),AQUA,1-v,.15,.17);
      if(v<1)glints(p,.5,r,v,12,FLAKE,.46);
      crystals(x,z,r*.96,pieces(18),.7,out(t/.25)*sat((2-t)*5),t);
    }else if(k===METEOR){
      const h=6.4*(1-u*u), xx=x-h*.43, yy=.72+h;
      const size=min(.87,r*.22);
      air.put(TAIL+1,xx-.58,yy+1.21,z,3.7,2.53,-1.06);
      for(let i=0;i<pieces(9);i++){
        const v=(u*3+noise(i+1))%1;
        sprite(i%3?GLEAM:FLAME,xx-v*1.3+.6*sin(31*i),yy+v*2.6,z,.41*(1-v),u+i);
      }
      rocks.put(0,xx,yy,z,size,size,.24*sin(t*9));
      ring(x,z,size*(1.8-u),FIRE,.76,.09,.15);
    }else if(k===LEVEL||k===HEAL||k===WAKE){
      const level=k===LEVEL, wake=k===WAKE, count=pieces(level?16:10);
      const radius=r*out(u*1.6);
      ring(x,z,radius,level?SUN:LIME,alpha,.1,.065);
      if(level)pillar(x,z,3.1*out(u*3),1.37,SUN,alpha,t,true);
      for(let i=0;i<count;i++){
        const a=i*TAU/count+u*(level?1.82:.56);
        const v=(u+i*.37)%1, l=radius*(level?.88:.47+.44*noise(i));
        const tile=level?(i%3===0?STAR:LEAF):wake&&i%2?FLOWER:i%3?CROSS:GLEAM;
        sprite(tile,x+sin(a)*l,.17+v*(level?1.57:1.18),z+cos(a)*l,
          (level?.39:.48)*sin(v*PI)*alpha,level?a*1.37:.05*sin(a));
      }
      if(wake)sprite(FLOWER,x,.74+u,z,.64*alpha,u);
    }else if(k===CROWN){
      const count=pieces(120);
      for(let i=0;i<count;i++){
        const v=(t-i/count*2.14)/.86;
        if(v<0||v>=1)continue;
        const a=i*2.4, q=noise(i+1), l=(1.2+q*2.7)*v;
        const tile=i%4===0?COIN:i%4===1?STAR:i%4===2?HONEY:JELLY;
        const h=(1.75+noise(i+78)*1.83)*4*v*(1-v);
        sprite(tile,x+l*sin(a),.27+h,z+l*cos(a),(.28+.32*q)*sat((1-v)*6),v*6+i);
      }
      ring(x,z,2.45*out(u*5),SUN,alpha,.13,.04);
      glints(p,.8,2.56,(u*4)%1,12);
    }
  }
  function update(dt,camera){
    camera.updateWorldMatrix(true,false);
    for(let i=0;i<events.length;i++){
      const p=events[i];
      if(!p.kind)continue;
      p.age+=dt;
      if(p.kind===METEOR&&p.age+1e-8>=p.life){
        // Carry overshoot through the precise impact instant, even on a slow frame.
        p.age=max(0,p.age-p.life);p.kind=BURST;p.life=.72;p.a=1;
      }
      if(p.age>=p.life){p.kind=0;continue;}
      animate(p);
    }
    for(let i=0;i<held.length;i++){
      const p=held[i];if(!p.kind)continue;
      p.life-=dt;p.age+=dt;
      if(p.life<1e-7){p.kind=0;p.id=null;continue;}
      persistent(p);
    }
    drawNumbers(dt,camera);
    air.flush();rings.flush();arcs.flush();marks.flush();rocks.flush();
  }
  return {
    object,update,setCalm(on){calm=!!on;},
    swing(x,z,ry,n){add(SWING,x,z,2.3,.25,ry,n);},
    spin(x,z,r){add(SPIN,x,z,r,.6);},
    leapLand(x,z,r){add(LAND,x,z,r,.43);},
    cry(x,z,r){add(CRY,x,z,r,.5);},
    aura(id,x,z,on){track(AURA,id,x,z,on);},
    shot,shotEnd(id){track(SHOT,id,0,0,false);},
    burst(x,z,r){add(BURST,x,z,r,.4);},
    frost(x,z,r){add(FROST,x,z,r,2);},
    ice(id,x,z,size,on){const p=track(FROZEN,id,x,z,on);if(p)p.r=size;},
    meteorFall(x,z,r,time){add(METEOR,x,z,r,time);},
    hit(x,y,z,crit){add(HIT,x,z,crit?1.08:.69,.21,crit,0,y);},
    pop(x,z,kind,big){add(POP,x,z,big?1.5:1,.58,kind==='seedling'?1:kind==='beetle'?2:kind==='golden'?3:0);},
    number,beam,levelUp(x,z){add(LEVEL,x,z,1.68,.8);},
    heal(x,z,r){add(HEAL,x,z,r,.63);},wake(x,z){add(WAKE,x,z,1.14,.74);},
    mark,markEnd(id){track(MARK,id,0,0,false);},crown(x,z){add(CROWN,x,z,1,3);},
    shadow,shadowsCommit(count){shade.flush(min(90,count));}
  };
}
