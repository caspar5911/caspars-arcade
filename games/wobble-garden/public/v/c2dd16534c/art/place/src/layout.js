// Shared by the offline contact-shadow painter and the live instance builder.
export function plant(FIELD) {
  let seed = 1205;
  function random() {
    seed = Math.imul(1664525,seed) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  }
  const between = (a,b) => a+(b-a)*random(), tau = 2*Math.PI;
  const rows = [];
  const put = (name,x,z,size=1,angle=0,h=1,y=0) => rows.push({name,x,z,size,angle,h,y});
  const patch = (x,z,type,n,spread,size,height=1) => {
    for(let i=0;i<n;i++) {
      const a = tau*random(), r = spread*Math.sqrt(random());
      put(type,x+r*Math.cos(a),z+r*Math.sin(a),size*between(.58,1.18),a,height);
    }
  };
  const {camp,ring} = FIELD;
  const road = x => {
    const i = FIELD.path.findIndex(p => p[0]>x);
    if(i<=0) return x<0 ? 1 : -1;
    const [a,b] = FIELD.path[i-1], [c,d] = FIELD.path[i];
    return b+(d-b)*(x-a)/(c-a);
  };
  const biomes = (x,z) => {
    let best=1e8, kind;
    for(const p of FIELD.packs) {
      const d=(x-p.x)**2+(z-p.z)**2;
      if(d<best) {best=d; kind=p.kind;}
    }
    return [kind,best];
  };
  put('home',camp.x-4.1,-2.69,1.14,.34);
  put('acorn',camp.x-.6,-3.85,1.04,-.23);
  put('flags',-25.14,-1.72,.98,.18);
  put('fire',-27.1,.8,1.08);
  put('smith',-22.1,-1.72,1.1,-.43);
  put('sign',-20.66,.06,.96,-.15);
  for(const {x,z,r} of FIELD.rocks) {
    put('rock',x,z,r,between(-.84,.84),between(.92,1.42));
    patch(x,z+.68*r,x>4?'blue':'daisy',6,r*.53,.84);
    for(let i of [-1,1]) put(x>4?'fern':'grass',x+i*.75*r,z-.33,r*1.19,i*1.65,1.04);
  }
  for(let i=0;i<420;i++){
    const x=between(-34,42), z=between(-15,16);
    if(Math.hypot(x-ring.x,z-ring.z)<8 || Math.abs(z-road(x))<1.54 || Math.hypot(x-camp.x,z-camp.z)<3.4) continue;
    const [kind,d] = biomes(x,z);
    if(d<7 && random()<.85) continue;
    const type=kind==='beetle'?'blue':kind==='seedling'?'gold':'daisy';
    patch(x,z,'tuft',6,.65,between(.42,.98),.62);
    if(random()<.47)patch(x,z,type,3,.47,between(.61,1.08));
    if(kind==='slime' && random()<.53) {
      patch(x,z,'clover',3,.52,1.14);
      put('dew',x,z,1.07,0,1,.095);
    }
    if(kind==='seedling')patch(x,z,'sprout',2,.76,between(.63,.98),.57);
    if(kind==='beetle')patch(x,z,'pebble',2,.55,between(.13,.29),.46);
  }
  for(let i=0;i<190;i++) {
    const x=between(-25,21), s=random()>.5?1:-1;
    const z=road(x)+s*between(.96,1.74);
    patch(x,z,'tuft',3,.21,.84,.66);
    if(random()<.19)patch(x,z,x>6?'blue':x<-8?'daisy':'pink',3,.38,.83);
  }
  for(const {x,z,kind} of FIELD.packs) {
    if(kind==='seedling') {
      for(const s of [-1,1])for(let i=-2;i<=2;i++)put('sprout',x+i*.68,z+s*(2.48+.09*i),.83,between(-.28,.28),.64);
    }
  }
  for(let i=0;i<21;i++){
    const a=tau*i/21;
    if(Math.abs(a-Math.PI)<.39)continue;
    const x=ring.x+Math.cos(a)*7.84,z=ring.z+Math.sin(a)*7.84;
    const h=Math.sin(a)>.32?.33:1;
    put('thorn',x,z,1.065,-a,h*(.94+.17*Math.sin(i*9.2)));
    put('bells',x+Math.cos(a)*.49,z+Math.sin(a)*.49,between(.78,1.44),a,h);
    patch(x,z,'blue',4,.68,.98);
  }
  put('seal',ring.gate,ring.z,1.14,-.26);
  for(let i=-6;i<=7;i++) {
    const z=ring.z+i*2.25;
    if(Math.abs(i)<2)put('gate',ring.gate,z,1.08,i*3.14,1.64);
    else {
      put('thorn',ring.gate,z,1.07,0,1.18);
      put('bells',ring.gate+.31,z,1.06,i*1.3);
    }
  }
  // Stream banks and the tall garden beyond the path.
  const bridges=[-17,3,29];
  for(const x of bridges)put('bridge',x,-17.72,1.03,.07);
  for(let x=-44;x<53;x+=between(2.4,4.8)) {
    put('tree',x,between(-25,-23),between(1.1,2.2),x);
    if(random()<.31)put(random()<.6?'home':'acorn',x,-21.84,between(.81,1.27),between(-.75,.75));
  }
  for(let x=-43;x<52;x+=.94) {
    for(const z of [-20.2,-15.32]) {
      if(bridges.some(a=>Math.abs(x-a)<1.3)) continue;
      const k=z<-17?1.06:between(.4,.83);
      put('pebble',x,z+between(-.47,.47),between(.16,.63),x,between(.62,1.2),-.11);
      put('grass',x,z+between(-.33,.32),between(.6,1.27),x,k);
      if(random()<.28)put(x<-10?'giant':x<6?'sunflower':x<21?'aster':'bells',x,z,between(.64,1.15),between(-.54,.52),k);
    }
  }
  for(let i=0;i<250;i++){
    const x=between(-41,49),z=between(16.44,20.7);
    patch(x,z,'grass',2,.71,between(.62,1),.43);
    patch(x,z,x>6?'chicory':x<-10?'camomile':'phlox',3,.67,1.02,1.08);
    rows.pop();
    if(i%2===0)rows.pop();
  }
  for(const side of [-1,1])for(let i=0;i<55;i++){
    const x=(side<0?FIELD.minX:FIELD.maxX)+side*between(.6,6.5),z=between(-14.5,15);
    put('grass',x,z,between(.68,1.42),x);
    if(i%3===0)put(side<0?'giant':'bells',x,z,between(.6,1.24),between(-.51,.51));
    if(i%6===0)put('rock',x,z,between(.6,1.37),x);
  }
  // Low doorstep gardens, with a clear space before each door.
  for(const [x,z] of [[-30.1,-1.65],[-28,-1.72],[-26.75,-2.8],[-24.43,-2.96],[-22.84,-1.54],[-21.67,-1.11],[-20.47,.11]]){
    patch(x,z,'grass',3,.54,.48,.8);
    patch(x,z+.2,'pink',4,.54,.98);
    patch(x,z+.46,'daisy',4,.55,.81);
    patch(x,z+.29,'clover',4,.59,.83);
  }
  for(let i=0;i<100;i++){
    const x=between(-33,40),z=between(-15,-14);
    if(bridges.some(b=>Math.abs(x-b)<1.53))continue;
    patch(x,z,x<-9?'daisy':x<6?'gold':'blue',3,.47,.89);
  }
  for(let i=0;i<1650;i++) {
    const x=between(-34,42),z=between(-15,16);
    if(Math.hypot(x-ring.x,z-ring.z)<7.5||Math.abs(z-road(x))<1.44||Math.hypot(x+25,z-1)<3.3)continue;
    put('tuft',x,z,between(.32,.76),i,.69);
  }
  for (const {x,z,kind} of FIELD.packs){
    for(let i=0;i<7;i++){
      const a=i*.9+2.4, u=x+Math.cos(a)*between(2.9,3.71), v=z+Math.sin(a)*between(2.9,3.68);
      if(Math.abs(v-road(u))<1.38)continue;
      patch(u,v,kind==='slime'?'daisy':kind==='seedling'?'gold':'blue',3,.52,1.02);
      if(kind==='slime')put('clover',u,v+.08,1.22,a);
    }
  }
  for(const p of rows) {
    if (p.z < -15.01 && p.z > -21.2) p.z += .30*Math.sin(p.x*.713)+.16*Math.cos(p.x*.41);
  }
  return rows.filter(p=> p.name!=='tuft' || Math.hypot(p.x-camp.x,p.z-camp.z)>2.87);
}
