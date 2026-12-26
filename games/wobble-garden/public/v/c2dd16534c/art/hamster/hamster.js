import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const lengths = {attack1:.3,attack2:.3,attack3:.3,spin:.5,leap:.58,land:.35,cry:.65,cast:.35,bigcast:.7,hit:.2,squash:Infinity,getup:.5,win:1.1,sit:Infinity};
const dye={warrior:0xd51b34,mage:0x7222bf,healer:0xfff5ee,tank:0x1948c8};
const coats={golden:0xe99337,white:0xfff8ed,grey:0x82819a,cream:0xffcc84,patch:0xa35228};
const reach={leaf:1.303,seed:1.329,shell:1.39,wobble:1.41,king:1.474};
const asset = name=>new URL(name,import.meta.url).href;
let library;
async function load(){
 const [{scene},paint]=await Promise.all([new GLTFLoader().loadAsync(asset('hamster.glb')),new T.TextureLoader().loadAsync(asset('fur.webp'))]);
 paint.flipY=false;paint.wrapS=T.RepeatWrapping;
 const parts={};
 scene.traverse(m=>{if(m.isSkinnedMesh)parts[m.name]=m.geometry});
 for(const cls in dye){
  parts[cls]=mergeGeometries([parts.shade,parts.base,parts[cls]]);
  parts[cls].setDrawRange(parts.shade.index.count,Infinity);
 }
 const skin=scene.getObjectByName('base').skeleton;
 return {parts,paint,skin};
}

// The second UV set identifies the surface finish. Keeping all finishes on one
// shader lets a hero swap a costume piece without rebuilding the base mesh.
function material(cls,fur,paint){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.73});
 const values={hTime:0,hFlash:0,hSpiral:0,hPatch:Number(fur==='patch'),hFur:new T.Color(coats[fur]??coats.golden),hDye:new T.Color(dye[cls]),hPaint:paint,hGlow:new T.Color(0)};
 const uniforms=Object.fromEntries(Object.entries(values).map(([key,value])=>[key,{value}]));
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms);
  s.vertexShader=`
   attribute vec2 uv1;
   varying vec2 hUV;
   varying float finish;
   uniform float hTime;
  `+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    finish=uv1.x;
    hUV=uv;
    if(finish==8.)transformed.x+=.024*sin(position.y*11.-hTime*10.)*smoothstep(.4,1.3,position.y);
  `);
  s.fragmentShader=`
   varying float finish;
   varying vec2 hUV;
   uniform float hFlash,hPatch,hSpiral,hTime;
   uniform vec3 hDye,hFur,hGlow;
   uniform sampler2D hPaint;
  `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    int kind=int(finish+.5);
    if(kind==10){
     vec3 paint=texture2D(hPaint,hUV).rgb;
     vec3 fur=mix(hFur,vec3(1.,.945,.89),max(paint.r,hPatch*paint.b));
     fur*=mix(.68,1.,smoothstep(.23,.54,hUV.y));
     diffuseColor.rgb*=mix(fur,vec3(1.,.17,.21),.78*paint.g);
    }
    if(kind==11)diffuseColor.rgb*=hDye;
    if(kind==6 && hSpiral>.5){
     float twist=atan(hUV.y,hUV.x)+length(hUV)*14.;
     diffuseColor.rgb=mix(vec3(.027,.004,.006),vec3(1.,.94,.81),smoothstep(-.25,.1,cos(twist)));
    }
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   if(kind==3||kind==6||kind==8||kind==9)roughnessFactor=.29;
  `).replace('#include <opaque_fragment>',`
    float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);
    float key=clamp(dot(normal,vec3(-.55,.76,.32)),0.,1.);
    outgoingLight*=mix(vec3(.66,.57,.71),vec3(1.17,1.08,1.),key);
    float sunRim=edge*smoothstep(-.38,.8,normal.y+.3*normal.x);
    if(kind==10||kind==2)outgoingLight+=edge*vec3(.48,.31,.20)+sunRim*vec3(1.35,.87,.51);
    if(kind==0||kind==11)outgoingLight+=sunRim*vec3(.79,.41,.18)+edge*vec3(.08,.03,.06);
    if(kind==3||kind==8||kind==9){
     vec3 reflected=reflect(-normalize(vViewPosition),normal);
     float band=smoothstep(.38,.58,reflected.y)*(1.-smoothstep(.61,.9,reflected.y));
     float glint=pow(max(0.,dot(normal,normalize(vec3(-.37,.68,.69)))),22.);
     outgoingLight+=band*vec3(.58,.43,.29)+glint*vec3(1.56,1.22,.81);
    }
    if(kind==3)outgoingLight+=edge*vec3(.5,.27,.07);
    if(kind==8){
     outgoingLight+=edge*vec3(.73,1.,.94)+vec3(.01,.22,.11);
     diffuseColor.a=.56+.42*edge;
    }
    if(kind==5||kind==7)outgoingLight+=diffuseColor.rgb*(kind==7?1.65:1.15);
    if(kind==9)outgoingLight+=diffuseColor.rgb*(.53+.24*sin(hTime*6.));
    outgoingLight+=hFlash*vec3(3.)+hGlow*(edge+.055);
    #include <opaque_fragment>
  `);
 };
 return {mat,uniforms};
}

// Ground contact, aura and weapon glint share one transparent pass. Premultiplied
// blending adds the two glows while the soft contact patch darkens the ground.
const billboards=mergeGeometries([-1,0,1].map(z=>new T.PlaneGeometry().translate(0,0,z)));
function halo(object,emitter,root,u){
 const centre=new T.Vector3();
 const uniforms={hTime:u.hTime,hGlow:u.hGlow,flare:{value:new T.Color(0)},source:{value:centre},power:{value:0},height:{value:0}};
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,
  vertexShader:`
   uniform vec3 source;
   uniform float power;
   uniform vec3 hGlow;
   varying vec2 p;
   varying float light;
   void main(){
    p=uv*2.-1.;light=position.z;
    if(light<-.5){
     vec4 contact=modelMatrix*vec4(position.x*1.18,0.,-position.y*.91,1.);
     contact.y=.008;
     gl_Position=projectionMatrix*viewMatrix*contact;
     return;
    }
    vec4 v=light>.5?viewMatrix*vec4(source,1.):modelViewMatrix*vec4(0.,.49,0.,1.);
    v.xy+=position.xy*(light>.5?power:(dot(hGlow,hGlow)>0.?2.:0.));
    v.z+=light>.5?.145:.05;
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`
   uniform vec3 flare,hGlow;
   uniform float height;
   uniform float hTime;
   varying vec2 p;varying float light;
   void main(){
    float r=length(p);
    if(light<-.5){
     float shade=.58*pow(max(0.,1.-r*r),3.)/(1.+height*4.);
     gl_FragColor=vec4(vec3(.14,.047,.059)*shade,shade);
     return;
    }
    float ray=pow(max(0.,1.-abs(p.x*p.y)*39.-r),3.);
    float strength=light>.5?(.62+.15*sin(6.*hTime))*(pow(max(0.,1.-r),2.4)+ray):.51*pow(max(0.,1.-r*r),2.);
    gl_FragColor=vec4(light>.5?flare:hGlow,0.);
    #include <colorspace_fragment>
    gl_FragColor.rgb*=strength;
   }`
 });
 const fx=new T.Mesh(billboards,material);object.add(fx);fx.boundingSphere=new T.Sphere(new T.Vector3(0,.55,0),2.35);
 fx.onBeforeRender=()=>{
  centre.setFromMatrixPosition(emitter.matrixWorld);
  uniforms.height.value=Math.max(0,root.matrixWorld.elements[13]);
 };
 return (color,size)=>{
  uniforms.flare.value.set(color);uniforms.power.value=size;

 };
}

export async function makeHamster({cls='warrior',fur='golden'}={}){
 const {parts,paint,skin}=await (library??=load());
 if(!Object.hasOwn(coats,fur))fur='golden';
 if(!Object.hasOwn(dye,cls))cls='warrior';
 const object=new T.Group(),b={};
 const root=skin.bones[0].clone();
 root.traverse(o=>{if(o.isBone)b[o.name]=o});
 object.add(root);
 const skeleton=new T.Skeleton(skin.bones.map(o=>b[o.name]),skin.boneInverses);
 const {mat,uniforms:u}=material(cls,fur,paint);
 function wear(geometry){
  const m=new T.SkinnedMesh(geometry,mat);
  m.bind(skeleton,new T.Matrix4());
  m.boundingSphere=new T.Sphere(new T.Vector3(0,.55,0),2.2);
  object.add(m);return m;
 }
 const body=wear(parts[cls]),gear=wear(parts.cloth),mage=cls==='mage'||cls==='healer';
 // The first 404 triangles in this buffer are a reduced shadow silhouette.
 const shadowCount=parts.shade.index.count;
 body.castShadow=true;
 body.onBeforeShadow=()=>body.geometry.setDrawRange(0,shadowCount);
 body.onAfterShadow=()=>body.geometry.setDrawRange(shadowCount,Infinity);
 const tip=new T.Object3D(),emitter=new T.Object3D();b.grip.add(tip,emitter);
 const light=halo(object,emitter,root,u),anim=motion(b,mage,cls==='tank');
 // Opaque pieces still write depth. Only jelly sets alpha below one.
 const glass=mat.clone();glass.transparent=true;glass.forceSinglePass=true;
 glass.onBeforeCompile=mat.onBeforeCompile;
 let armour='cloth',weapon='leaf';
 function equip(){
  const key=cls==='healer'?'staff_flower':(mage?'staff_':'sword_')+weapon;
  gear.material=armour==='wobble'||key.endsWith('_wobble')?glass:mat;
  gear.geometry=parts[key+armour]??=mergeGeometries([parts[armour],parts[key]]);
  tip.position.y=(mage?1.145:reach[weapon])-.379;
  tip.position.x=0;
  emitter.position.y=mage?tip.position.y:.72;
  const king=weapon==='king'&&cls!=='healer';
  const colour=cls==='healer'?0xffc32a:king?0x00e566:mage?({shell:0x51eaff,wobble:0x67ffbb,seed:0xff7347}[weapon]??0xffab18):0;
  light(colour,king?.78:mage?.6:0);
 }
 equip();
 return {object,tip,play:anim.play,move:anim.move,
  setWeapon(look){weapon=Object.hasOwn(reach,look)?look:'leaf';equip()},
  setArmour(look){armour=['cloth','seed','shell','wobble'].includes(look)?look:'cloth';equip()},
  flash(strength=1){u.hFlash.value=strength},glow(colour){u.hGlow.value.set(colour??0)},
  update(dt){anim.update(dt);u.hTime.value+=dt;u.hFlash.value=max(0,u.hFlash.value-dt*4.5);u.hSpiral.value=anim.spiral;
   if(weapon==='wobble'&&!mage)tip.position.x=.024*sin(reach.wobble*11-u.hTime.value*10);
  }
 };
}
// Timing is authored in 30 Hz frames, sampled continuously between keys.
// Every track is a fresh offset from rest, so interruptions never accumulate.
const {sin,PI,max,min}=Math;
const sat=x=>max(0,min(1,x));
function ease(t){t=sat(t);return t*t*(3-2*t)}
function track(f,keys){
 for(let i=2;i<keys.length;i+=2)if(f<keys[i]){
  const t=ease((f-keys[i-2])/(keys[i]-keys[i-2]));
  return keys[i-1]+(keys[i+1]-keys[i-1])*t;
 }
 return keys[keys.length-1];
}
function motion(b,mage,tank){
 let speed=0,clock=0,phase=0,state='',t=0,rate=1,spiral=0;
 function play(name,{speed:tempo=1}={}){
  if(name==='idle'||name==='run'){speed=name==='run'?1:0;state='';return}
  if(Object.hasOwn(lengths,name)){state=name;t=0;rate=tempo}
 }
 function update(dt){
  clock+=dt;t+=dt*rate;phase+=dt*(10+11*speed);
  if(t>=lengths[state])state='';
  const f=t*30,u=t/lengths[state]||0,step=sin(phase)*speed,hop=Math.abs(step);
  const breath=sin(clock*4.35),sway=sin(clock*2.175);
  let lift=.046*hop,scale=1+.015*breath+.058*hop-.029*speed;
  let tilt=.2*speed,yaw=.15*step,bank=.051*step+.017*sway,spin=0;
  let nod=-.25-.12*speed+.036*breath,turn=.092*sway,ear=.08*breath;
  let cape=.085+.44*speed+.062*sin(clock*5),hem=.13*sin(clock*5-1)+.17*step;
  let arm=.23*step-.045*breath,armYaw=0,left=tank?-.13:.13-.71*step+.064*breath,spread=0;
  let pitch=(mage?.1:.27)+.033*breath,roll=mage?-.26:-.49,twist=0;
  let foot=1,tuck=0,smile=.79+.035*breath,dizzy=0,sit=0;
  const strike=state==='attack1'||state==='attack2'||state==='attack3';
  if(strike||state==='cast'||state==='bigcast'){
   const cast=!strike,big=state==='bigcast',side=state==='attack2'?-1:1;
   const frame=cast?f*(9/(lengths[state]*30)):f;
   const wind=track(frame,[0,0,1.15,1,3,0]);
   const punch=track(frame,[1,0,3,1,4.3,1,9,0]);
   const arc=track(frame,[0,0,1.1,-.68,3,.14,4.6,1,6,.83,9,0]);
   // Cancel gait offsets on the striking arm so even the fastest run hits
   // above the ground on frame three. The leg cycle remains uninterrupted.
   arm-=.23*step*punch;yaw-=.15*step*punch;
   scale+=-.105*wind+.075*punch;tilt+=-.18*wind+(.22-.2*speed)*punch;
   nod+=.12*wind-.19*punch;smile+=.36*punch;cape+=.46*punch;
   if(mage||cast){
    const wave=big?sin(u*PI):0;
    arm+=-.65*wind-.25*punch-.55*wave;armYaw-=.38*punch;
    pitch+=-.24*wind+1.23*punch+.48*wave;
    roll+=.45*arc*side;twist=-.21*punch+.32*side*arc;
    yaw-=.35*arc*side;bank+=.14*wind-.17*punch;
    left-=.68*wind+.43*punch+wave;spread=.48*wave;lift+=.17*wave;
   }else if(state==='attack3'){
    arm-=1.34*wind+.23*punch;pitch+=.71*wind+1.064*punch+.19*arc;
    roll+=.35*punch;twist=-.32*punch;armYaw=-.62*punch;
    scale-=.19*arc;bank+=.12*arc;tilt+=.12*arc;left-=.81*wind;
   }else{
    arm-=.48*wind+.19*punch;armYaw=-.26*punch-.53*arc*side;
    pitch+=.34*wind+1.05*punch;roll+=.47*punch;
    twist=-.16*punch-.93*arc*side;yaw-=.76*arc*side;
    turn+=.34*arc*side;bank+=.18*arc*side;left+=.52*arc*side;
   }
  }else if(state==='spin'){
   const out=track(f,[0,0,2,1,13,1,15,0]);
   spin=2*PI*u;roll-=1.17*out;pitch-=.21*out;
   armYaw+=.82*out;left-=.66*out;cape+=.94*out;bank+=.14*sin(4*PI*u);
   scale-=.13*out;lift+=.072*out;turn+=.31*out;
  }else if(state==='leap'){
   const crouch=track(f,[0,0,2,1,4,0]),air=track(f,[2,0,5,1,14,1,17.4,0]);
   scale+=-.33*crouch+.105*air;tilt+=.35*crouch-.23*air;
   arm-=1.23*air;pitch+=.69*air;roll-=.39*air;cape+=.76*air;
   left+=.57*air;bank+=.23*air;tuck=1.05*air;foot=1-air;
  }else if(state==='land'){
   const slam=track(f,[0,0,2,1,4,.91,7,-.17,10.5,0]);
   scale-=.38*slam;tilt+=.54*slam;nod-=.15*slam;
   pitch+=(.96-.15*speed)*slam;roll+=.11*slam;armYaw-=.6*slam;
   cape+=.99*slam;ear-=.76*slam;left+=.32*slam;
  }else if(state==='cry'||state==='win'){
   const raise=track(u,[0,0,.09,-.14,.26,1,.68,1,1,0]);
   smile+=.54*raise;arm-=1.26*raise;pitch+=.85*raise;
   roll+=.22*raise;armYaw+=.32*raise;left-=1.07*raise;
   nod-=.25*raise;scale+=.075*raise;cape+=.42*raise;
   if(state==='win'){
    lift+=.39*max(0,sin((u-.12)*PI*1.45));bank+=.145*sin(u*4*PI);
    spread+=.76*sin(u*9*PI)*raise;tuck=.71*raise;foot=1-raise;
    roll+=(.34*sin(u*6*PI)-.27)*raise;armYaw+=.24*raise;
   }else bank+=.052*sin(u*13*PI)*raise;
  }else if(state==='hit'){
   const kick=track(f,[0,0,1.5,1,3,.63,5,-.13,6,0]);
   tilt-=.41*kick;bank-=.29*kick;roll-=.88*kick;
   ear+=.83*kick;left+=.74*kick;scale-=.12*kick;
  }else if(state==='squash'||state==='getup'){
   dizzy=state==='squash'?ease(f/3):1-ease(f/5);
   scale=1-.82*dizzy+(state==='getup'?track(f,[3,0,6,.26,9,-.13,12,.05,15,0]):0);
   lift=state==='getup'?.21*max(0,sin((f-3)*PI/8))*(f<11):0;
   nod-=.83*dizzy;roll-=.82*dizzy;armYaw+=.68*dizzy;
   cape+=.56*dizzy;foot=1-dizzy;smile-=.48*dizzy;
  }else if(state==='sit'){
   sit=ease(f/6);foot=1-sit;tuck=-1.03*sit;
   tilt-=.13*sit;arm+=.35*sit;left+=.32*sit;
   roll-=.83*sit;nod+=.1*sit;cape+=.22*sit;
  }
  const width=1+(1-scale)*.37;
  b.root.position.y=lift;b.root.rotation.y=spin;b.root.scale.set(width,scale,width);
  b.body.position.y=.30-.104*sit;b.body.rotation.set(tilt,yaw,bank,'YXZ');
  b.head.rotation.set(nod,turn,-bank*.36);
  b.armL.rotation.set(tank?min(-.06,left-tilt):left,tank?-.35:.31*(1-speed),tank?spread*.25:spread);b.armR.rotation.set(arm,armYaw,0,'YXZ');
  b.grip.rotation.set(pitch,twist,roll,'YXZ');
  b.legR.rotation.x=step*1.06*foot+tuck;b.legL.rotation.x=-step*1.06*foot+tuck;
  b.legL.position.y=b.legR.position.y=.208-.047*sit;
  b.cape.rotation.x=min(.66-tilt,cape);b.hem.rotation.x=hem;
  b.earL.rotation.z=ear;b.earR.rotation.z=-ear;
  b.tipHat.rotation.z=.077*sin(clock*4.35-.82)+.19*step+.27*bank;
  const blink=max(0,1-Math.abs((clock+1.8)%3.47-.112)/.089);
  b.eyeL.scale.y=b.eyeR.scale.y=1-.91*blink*(1-dizzy)+.22*dizzy;
  b.eyeL.scale.x=b.eyeR.scale.x=1+.4*dizzy;
  b.mouth.scale.x=1+max(0,smile-.84)*.32;b.mouth.scale.y=smile;b.mouth.position.y=.027+(1-smile)*.041;
  spiral=dizzy;
 }
 update(0);
 return {play,move(v){speed=sat(v/5)},update,get spiral(){return spiral}};
}
