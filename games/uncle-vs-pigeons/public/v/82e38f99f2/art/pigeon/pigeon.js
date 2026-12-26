import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const file = name => new URL(name,import.meta.url).href;
const assets = new Map();
function once(key,init) {
  if (!assets.has(key)) assets.set(key,init());
  return assets.get(key);
}
async function model(name) {
  return (await new GLTFLoader().loadAsync(file(name+'.glb'))).scene;
}
function texture(name, color=false) {
  return once(name, async ()=>{
    const map=await new T.TextureLoader().loadAsync(file(name+'.webp'));
    map.flipY=false;
    if(color) map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  });
}
const material = opts => new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...opts});
async function featherMat() {
  return once('feather',async ()=>material({map:await texture('vane',true),normalMap:await texture('quill'),
    alphaTest:.48,roughness:.69,normalScale:new T.Vector2(.62,.62)}));
}
async function pigeonBase(){
  const [scene,map,normalMap,sheen,vanes]=await Promise.all([model('pigeon'),texture('down',true),texture('nap'),texture('sheen'),featherMat()]);
  const mats={
    Down:material({map,normalMap,normalScale:new T.Vector2(.82,.82),roughnessMap:sheen,metalnessMap:sheen,metalness:1,roughness:1}),
    Details:material({roughness:.57}), Domino:material({roughness:.74}), Vanes:vanes
  };
  scene.traverse(m=>{
    if(m.isMesh){
      m.material=mats[m.name];
      // One additional draw per bird for the light's depth pass.
      m.castShadow=m.name==='Down';
      m.receiveShadow=true;
      m.frustumCulled=false;
    }
  });
  return scene;
}
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
const {sin,cos,PI}=Math;
const tau=2*PI;
const actions=['stand','fly','glide','dive','eat','carry','hit'];

export async function makePigeon(kind='plain'){
  const object=clone(await once('pigeon',pigeonBase));
  object.name='Pigeon_'+kind;
  const b={};
  object.traverse(n=>{ b[n.name]=n; });
  const fat=kind==='fat', bandit=kind==='bandit';
  if(!bandit)b.Domino.removeFromParent();
  b.Details.morphTargetInfluences[0]=+fat;
  b.Down.morphTargetInfluences[0]=+fat;
  const feet=new T.Object3D(),beak=new T.Object3D();
  feet.name='Food';beak.name='BillTip';
  object.add(feet);b.Maxilla.add(beak);beak.position.set(0,-.014,.055);
  const offset=new T.Vector3(), temp=new T.Vector3();
  const axisL=new T.Vector3(cos(.69),0,sin(.69)),axisR=new T.Vector3(cos(.69),0,-sin(.69));
  let time=0,phase=0,action='stand',elapsed=0,previous='stand';
  const weights=Object.fromEntries(actions.map(a=>[a,+(a==='stand')]));
  function play(name){
    if(!actions.includes(name))throw new RangeError('Unknown pigeon action '+name);
    if(name===action && name!=='hit')return;
    if(action!=='hit') previous=action;
    action=name;elapsed=0;
  }
  const footPoint=(side,v)=>b['Foot'+side].localToWorld(v.set(0,-.007,.016));
  function update(dt){
    elapsed+=dt;time+=dt;
    if(action==='hit' && elapsed>=1.15) {action=previous;elapsed=0;}
    const rate=action==='hit'?34:action==='dive'?12:10;
    const alpha=1-Math.exp(-rate*dt);
    for(const a of actions) weights[a]+=((a===action?1:0)-weights[a])*alpha;
    const {stand,fly,glide,dive,eat,carry,hit}=weights;
    const air=fly+glide+dive+carry, flap=fly+carry;
    const turn=action==='hit'?smooth((elapsed-.12)/.93):0;
    phase+=dt*tau*(fat?3.2:3.75)*(1-.34*carry);
    const beat=sin(phase),wave=sin(time*3.8);
    const peck=eat*Math.pow(.5-.5*cos(time*9.2),1.6);
    const look=stand*(smooth(sin(time*2.2)*2)*.25-smooth(sin(time*2.2+2.6)*2)*.24);
    // The fold shape is authored in joint-local space. These closing angles
    // must match unpose() in src/build.py.
    const fold=stand+eat+dive;
    b.Vanes.morphTargetInfluences[0]=fold;
    b.Pivot.rotation.set(-turn*tau-.16*hit,0,hit*.34*sin(time*9));
    b.Pivot.position.y=.15+flap*(-.014*cos(phase))+.006*glide*wave+.009*hit;
    b.Body.rotation.set(.037*stand*wave+.47*peck+.48*(fly+glide)+1.21*dive-.07*carry-.085*hit,0,-.055*flap*sin(phase-.7));
    b.Body.position.y=-.008+.003*wave-.008*peck;
    b.Neck.rotation.set(.565*peck-.23*(fly+glide)+.063*wave*stand-.105*hit,look*.42,0);
    b.Head.rotation.set(.3*peck-.16*(fly+glide)-.2*dive+.08*carry+.08*sin(phase-.6)*flap+.065*stand+.27*hit,look*.68,-.22*look+.18*hit);
    b.Head.position.z=.045-(fat?.02-.025*carry:0);
    b.Head.position.y=.068+(fat?.015+.013*carry:0)+.004*wave*stand+.008*hit;
    b.Tail.rotation.set(.025+.052*wave+.16*flap*sin(phase-.8)-.16*carry,look*-.2,0);
    const open=.024+.24*eat*(1-.78*peck)+1.02*hit+.61*carry+(fat?.29+.065*wave:0);
    b.Jaw.rotation.x=open;
    b.Maxilla.rotation.x=-.34*open;
    const blink=smooth(1-Math.abs((time+.49)%3.74-1.77)/.103)*(1-hit);
    for(const s of [-1,1]){
      const k=s>0?'R':'L';
      // Stagger the feet without moving the planted toes in a bob.
      b['Hip'+k].position.z=-.012-s*(bandit?.035:.012)*(1-air-hit);
      b['Shoulder'+k].position.x=s*(.086+(fat?.041:0));
      b['Hip'+k].position.x=s*(.055+(fat?.026-.021*carry:0));
      const upper=flap*(.15+beat*(.9+.014*carry))+.13*glide+hit*(.62+s*.22)+dive*.12;
      b['Shoulder'+k].rotation.set(-.98*carry-.91*hit-.34*fly-.1*glide,s*(fold*.32-.08*carry),s*upper,'ZXY');
      b['Elbow'+k].rotation.set(-.16*flap*cos(phase),s*(.46*fold+.22*flap*(.5+.5*beat)),s*(.21*flap*sin(phase-.81)+.13*glide-.16*hit));
      b['Wrist'+k].rotation.set(-.21*flap*cos(phase-.36),s*(-.24*fold-.19*flap),s*(.47*flap*sin(phase-1.24)-.18*glide+.13*hit));
      b['Hip'+k].rotation.set((s===1?.57*peck:0)+1.24*(fly+glide)+1.54*dive-.27*carry+hit*(-.96+s*.55),0,s*(.12*air+.33*hit-.38*carry));
      b['Knee'+k].rotation.x=-.27*flap+.18*carry+.18*hit+(s===1?.37*peck:0);
      b['Foot'+k].rotation.set(.49*air-.58*hit-(s===1?.49*peck:0),s*(.22-.55*carry),-.27*s*carry);
      b['Toes'+k].rotation.x=1.05*carry+.19*fly;
      b['Eye'+k].scale.setScalar(1+.19*hit+(fat?.04:0));
      b['Eye'+k].rotation.z=s*(bandit?.48:0)*(1-hit);
      b['Lid'+k].quaternion.setFromAxisAngle(s>0?axisR:axisL,-(bandit?-.137:1.05)*(1-hit)+blink*(bandit?1.35:2.48)-1.19*hit);
      b['Gaze'+k].rotation.set(.05-.22*peck+(bandit?.285:0),(-.005+.19*peck)*s+.06*sin(time*4),0);
      b['Gaze'+k].scale.set(1-.21*hit,1-.21*hit,1);
      b['Brow'+k].position.y=(bandit?-.014:0)+.004*hit+.003*stand*sin(time*3+s);
      b['Tie'+k].rotation.x=.1*sin(time*6+s)+flap*.29*sin(phase+s);
    }
    // Socket stays level between independently posed toes, in the bird's own space.

    footPoint('R',offset);footPoint('L',temp);
    feet.position.copy(object.worldToLocal(offset.lerp(temp,.5)));
  }
  update(0);
  return {object,play,update,feet,beak};
}

export async function makeSlipper(){
  const scene=await once('slipper',async()=>{
    const [o,map,normalMap]=await Promise.all([model('slipper'),texture('rubber',true),texture('tread')]);
    o.getObjectByName('Crepe').material=material({map,normalMap,roughnessMap:map,roughness:.8});
    o.getObjectByName('Yoke').material=material({roughness:.39});
    o.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true;});
    return o;
  });
  return scene.clone();
}

export async function makeFeathers(){
  const [src,mat]=await Promise.all([once('loose',()=>model('loose')),featherMat()]);
  const looseMat=await once('looseMaterial',async()=>{
    const m=mat.clone();
    m.color.multiplyScalar(1.42);
    return m;
  });
  const object=new T.InstancedMesh(src.getObjectByName('Loose').geometry,looseMat,20);
  object.frustumCulled=false;
  object.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const dummy=new T.Object3D(),leaves=Array.from({length:20},()=>({p:new T.Vector3(),v:new T.Vector3()}));
  let age=4;
  function burst(position,direction){
    age=0;
    const dir=new T.Vector3().copy(direction).normalize();
    leaves.forEach((f,i)=>{
      f.p.copy(position);
      f.v.randomDirection().multiplyScalar(.36+Math.random()*.88).addScaledVector(dir,.36+Math.random()*.72);
      f.v.y+=.63;
      f.r=Math.random()*tau; f.life=1.65+Math.random()*1.49; f.scale=.54+.67*Math.random();
      object.setColorAt(i,new T.Color(i%3?0xfffaf5:0xaaa6bd));
    });
    object.instanceColor.needsUpdate=true;
    update(0);
  }
  function update(dt){
    age+=dt;
    if(!object.visible && age>3.2)return;
    let n=0;
    const decay=Math.exp(-dt*3.3);
    for(const f of leaves){
      if(!f.life||age>=f.life)continue;
      f.p.addScaledVector(f.v,(1-decay)/3.3); f.v.multiplyScalar(decay);
      // Exact integral of the settling speed, independent of the frame rate.
      f.p.y-=.31*(dt+(Math.exp(-age*4)-Math.exp(-(age-dt)*4))/4);
      const t=age*5+f.r;
      dummy.position.copy(f.p);dummy.position.x+=.042*(sin(t)-sin(f.r));dummy.position.z+=.028*(cos(t)-cos(f.r));
      dummy.rotation.set(.7*sin(t)+age*2.6,f.r+age*2.1,cos(t)*1.2);
      dummy.scale.setScalar(f.scale*smooth((f.life-age)*3));
      dummy.updateMatrix();object.setMatrixAt(n++,dummy.matrix);
    }
    object.visible=!!n;object.count=n;object.instanceMatrix.needsUpdate=true;
  }
  update(0);return {object,burst,update};
}
