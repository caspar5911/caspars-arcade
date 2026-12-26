import { park } from './park.js';
import { canopy } from './canopy.js';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { batch } from './geometry.js';
import { texture, canvas, sign, radiance, floorMaterial, horizon } from './surfaces.js';

const models=new Map();
async function model(kind) {
  if(!models.has(kind))models.set(kind,new GLTFLoader().loadAsync(new URL(kind+'.glb',import.meta.url).href).then(r=>r.scene.children[0].geometry));
  return models.get(kind);
}
// Shared immutable geometry keeps both constructors synchronous and cloneable.
const [nestGeometry,stoolGeometry,grain,scuffs]=await Promise.all([
  model('nest'),model('stool'),texture('enamel-n'),texture('enamel-r')
]);
const nestFinish=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,
  normalMap:grain,normalScale:new T.Vector2(.28,.28),roughnessMap:scuffs});
nestFinish.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    float straw=1.-smoothstep(.03,.19,diffuseColor.b);
    float fibre=texture2D(roughnessMap,vRoughnessMapUv*.33).g;
    diffuseColor.rgb*=1.+straw*(fibre-.37)*2.4;
    float spoon=smoothstep(.07,.21,diffuseColor.b-diffuseColor.r);
    metalnessFactor=.62*spoon;
    roughnessFactor=mix(.69,.21,spoon);

  `);
};
const stoolFinish=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.79,clearcoat:.36,clearcoatRoughness:.19,
  normalMap:grain,roughnessMap:scuffs,normalScale:new T.Vector2(.14,.14)});
export function makeNest(){
  const object=new T.Mesh(nestGeometry,nestFinish);
  object.name='Woven nest';object.receiveShadow=true;
  return {object};
}
export function makeStool(){
  const stool=new T.Mesh(stoolGeometry,stoolFinish);
  stool.name='Red plastic stool';stool.castShadow=stool.receiveShadow=true;
  return stool;
}
// Soft local occlusion travels with a dish when the lead changes table placement.
function plateContact(){
  const shade=canvas(128,128,(g,w,h)=>{
    const f=g.createRadialGradient(64,64,0,64,64,64);
    f.addColorStop(0,'#170400fa');f.addColorStop(.52,'#180701ce');f.addColorStop(1,'#17020000');
    g.fillStyle=f;g.fillRect(0,0,w,h);
  });
  const m=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false});
  return new T.Mesh(new T.PlaneGeometry(.53,.53).rotateX(-Math.PI/2).translate(0,.00054,0),m);
}
export async function makeFood(kind){
  if(!['rice','satay','drumstick'].includes(kind))throw new RangeError('Unknown dish '+kind);
  const [g,normalMap,roughnessMap]=await Promise.all([model(kind),texture('enamel-n'),texture('enamel-r')]);
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,normalMap,normalScale:new T.Vector2(.24,.24),roughnessMap,roughness:kind==='rice'?.83:.58}));
  mesh.material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 n=normal;
      float gloss=pow(max(0.,dot(n,normalize(vec3(-.42,.74,.46)))),87.);
      float bounce=pow(max(0.,dot(n,normalize(vec3(.78,.54,.23)))),57.);
      outgoingLight+=vec3(1.,.76,.35)*(gloss*2.15+bounce*1.07)*smoothstep(.018,.22,diffuseColor.r)*(1.-smoothstep(.28,.71,diffuseColor.b));
      #include <opaque_fragment>
    `);
  };
  mesh.name=kind; mesh.receiveShadow=true;mesh.castShadow=false;
  const shadow=plateContact();
  if(kind==='drumstick'){
    // The raw GLB still pivots at the end of the bone. The public object,
    // like the two plates, is centred on the table at local y=0.
    const dish=new T.Group();dish.name=kind;
    mesh.rotation.z=-1.31;mesh.position.x=-.139;
    const bounds=new T.Box3().setFromObject(mesh,true);
    mesh.position.y=.0005-bounds.min.y;
    shadow.scale.set(.76,1,.47);shadow.position.x=.047;
    dish.add(mesh,shadow);return dish;
  }
  mesh.add(shadow);
  return mesh;
}
const white=0xfff5e3, silver=0xbdb8b8, brass=0xefab58, dark=0x30262a, jade=0x115652;
const std=(roughness,metalness,o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness,metalness,...o});
const add=(group,g,m,x,y,z)=>{let a=new T.Mesh(g,m);a.position.set(x,y,z);group.add(a);return a};
const plane=(group,m,x,y,z,w,h)=>add(group,new T.PlaneGeometry(w,h),m,x,y,z);

export async function makePlace({renderer,scene,quality='high'}){
  const object=new T.Group();object.name='Hawker centre';
  const dry={value:0}, detail={value:quality==='high'?1:0};
  const [map,normalMap,roughnessMap,kitchen,hen,sky,leaves]=await Promise.all([texture('enamel',true),texture('enamel-n'),texture('enamel-r'),texture('kitchen',true),model('chicken'),horizon(dry),texture('hibiscus',true)]);
  scene.environment=radiance(); scene.background=new T.Color(0x102f76);object.add(sky);
  const steel=std(.216,.89),paint=std(.42,.14),ceramic=std(.26,.08);
  steel.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 steelPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n steelPos=position;');
    s.fragmentShader='varying vec3 steelPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 incident = normalize(steelPos-cameraPosition);
      vec3 R=reflect(incident,inverseTransformDirection(normal,viewMatrix));
      float phi=atan(R.z,R.x);
      float u=phi*2.45+steelPos.x*1.17;
      float band=.5+.5*sin(u);
      float streak=.5+.5*cos(2.11*u);
      float warm=pow(band,6.)+.18*pow(streak,24.);
      float cool=pow(.5+.5*sin(1.51*u+1.),8.);
      float brush=fract(sin(dot(floor(steelPos.xy*vec2(8.,920.)),vec2(19.31,7.42)))*493.41);
      outgoingLight=outgoingLight*(.40+.31*band+.118*brush)+
        (.023+warm*.094)*vec3(1.,.65,.34)+cool*vec3(.08,.081,.097);
      if(steelPos.z < -5.99) {
        float x=mod(steelPos.x+3.425,3.45)-1.725;
        float light=abs(abs(x)-.89);
        float panel=exp(-4.*light*light);
        float hit=exp(-67.*light*light);
        float height=steelPos.y;
        float edge=abs(x)/1.72;
        float ao=smoothstep(-.14,.29,height)*(1.-.54*pow(edge,7.));
        if(height<.85)ao*=1.-.63*exp(15.*(height-.85));
        outgoingLight=outgoingLight*ao+
          (panel*.135+hit*.20)*vec3(1.,.47,.145)*(.13+.87*smoothstep(.07,1.45,height));
        outgoingLight+=vec3(.42,.17,.038)*pow(.5+.5*cos(x*4.+.9),4.)*exp(-5.*abs(height-1.68));
      }
      #include <opaque_fragment>
    `);
  };
  paint.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 paintPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n paintPos=position;');
    s.fragmentShader='varying vec3 paintPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float light=0.0;
      for(int i=0;i<3;i++){
        vec3 d=paintPos-vec3(i==0?-1.84:(i==1?.45:3.45),3.44,-2.41);
        light+=1./(.44+dot(d,d));
      }
      outgoingLight+=vec3(1.,.45,.17)*light*(.08+diffuseColor.r*.26);
      if(paintPos.y>3.13){
        vec2 d=vec2(mod(paintPos.x-.45,6.)-3.,mod(paintPos.z-.69+1.53,3.06)-1.53);
        float bulbs=.5+.5*cos(d.x*14.66);
        float warmth=exp(-abs(d.y)*4.)*(.019+.008*bulbs);
        outgoingLight+=vec3(.86,.48,.22)*warmth;
        outgoingLight*=.67+.33*smoothstep(0.,.23,abs(mod(paintPos.x-.45+1.5,3.)-1.5));
      }
      #include <opaque_fragment>
    `); 
  };
  const wet=std(.62,.035,{map,normalMap,roughnessMap,normalScale:new T.Vector2(.48,.48)});
  wet.envMapIntensity=.42;
  wet.onBeforeCompile=s=>{
    s.uniforms.dry=dry;
    s.vertexShader='varying vec3 enamelPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n enamelPos=position;');
    s.fragmentShader='varying vec3 enamelPos; uniform float dry;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float top=smoothstep(.78,.98,inverseTransformDirection(normal,viewMatrix).y);
      vec2 noise=texture2D(normalMap,vNormalMapUv).xy-.5;
      float phi=atan(enamelPos.x-cameraPosition.x,cameraPosition.z-enamelPos.z);
      float stripe=pow(.5+.5*cos(phi*28.+noise.x*15.),48.);
      float beads=smoothstep(.07,.36,max(0.,dot(noise,vec2(-.6,.81))));
      float glints=pow(smoothstep(.02,.135,noise.y-.34*noise.x),3.);
      float edge=1.-smoothstep(.476,.499,length(vMapUv-.5));
      vec3 teal=diffuseColor.rgb*1.27;
      outgoingLight=mix(outgoingLight,teal,top*.54);
      outgoingLight+=(top*(.014+stripe*vec3(2.38,1.63,.65)*(.105+13.*abs(noise.y)))+
         top*(beads+glints*.51)*vec3(1.3,1.45,1.68)+.028*(1.-edge)*top)*mix(1.,.14,dry);
      #include <opaque_fragment>
    `);
  };
  const lamp=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(10,5,1.9)});
  const glass=std(.13,.43,{transparent:true,opacity:.115,depthWrite:false});
  glass.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 pane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pane=position;');
    s.fragmentShader='varying vec3 pane;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float streak=.5+.5*sin(pane.x*12.-pane.y*3.+cameraPosition.x);
      outgoingLight+=vec3(1.,.82,.6)*(.14+pow(streak,21.)*1.28);
      #include <opaque_fragment>
    `);
  };
  const {lathe,box,pipe,put,finish}=batch(object);
  const contacts=[],fans=[],signs=[],puffs=[];
  // The shadow pass uses only a narrow steel core and an inset disc per pedestal.
  const shadowCore=std(.77,.1);
  const camera={position:[0,1.42,6.4],target:[0,1.05,-2],fov:36.5};
  const spots={uncle:[-1.07,0,3.68],tables:[
    {position:[.22,.78,1.85],food:'rice'},
    {position:[.99,.78,4.04],food:'rice'},
    {position:[2.19,.78,.98],food:'drumstick'},
    {position:[-3.56,.78,-.21],food:'satay'},
    {position:[-2.31,.78,-2.8],food:'drumstick'},
    {position:[3.72,.78,-2.73],food:'satay'}
  ],nests:[[-3.1,2.55,-5.78],[4.9,2.55,-5.78]]};
  spots.nest=spots.nests[0];
  const halo=canvas(128,128,(g,w,h)=>{
    const f=g.createRadialGradient(64,64,0,64,64,64);
    for(const [r,a] of [[0,1],[.12,.6],[.42,.19],[1,0]])f.addColorStop(r,'rgba(255,255,255,'+a+')');
    g.fillStyle=f;g.fillRect(0,0,w,h);
  });
  const glow=new T.MeshBasicMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,vertexColors:true,depthWrite:false,opacity:.76,toneMapped:false});
  function shine(x,y,z,w,h,col=0xff9226){
    put(glow,col,new T.PlaneGeometry(w,h),x,y,z);
  }
  function pedestal(x,z,seat=false,close=true){
    const y=seat?.46:.78,r=seat?.185:.642,t=seat?.066:.059,s=seat?.055:.104,n=close?(seat?18:44):(seat?12:26);
    contacts.push([x,z,seat?.31:.69]);
    pipe(shadowCore,dark,[x,.006,z],[x,y-t*.5,z],s*.94,5);
    // A flat shadow caster inside each seat avoids rendering the whole rim twice.
    put(shadowCore,dark,new T.CircleGeometry(r-.012,seat?9:16).rotateX(Math.PI/2),x,y-t*.55,z);
    lathe(steel,silver,x,0,z,[[s*1.51,0],[s*1.51,.026],[s*1.42,.033],[s,.034],[s,y-t-.052],[s*1.47,y-t]],close?13:9,
      (u,v)=>v<.023?.46:v>y-t-.06?.35:.92);
    lathe(wet,seat?0xde0012:0x007e8b,x,y,z,[[0,-t],[r-.012,-t],[r,-t+.01],[r,-.01],[r-.004,-.003],[r-.011,0],[0,0]],n,
      (u,v)=>v<y-t+.01?.32:v<y-.008?.78:1.15,true);
  }
  function dining(x,z,angles,close){
    pedestal(x,z,false,close);
    for(let a of angles)pedestal(x+.932*Math.cos(a),z+.932*Math.sin(a),true,close);
  }
  dining(.22,1.85,[.58,2.36,3.87,5.44],true);
  dining(.99,4.04,[2.99,4.43,5.55],true);
  dining(2.19,.98,[.67,2.04,3.94,5.58],true);
  for(let [x,z] of [[-3.56,-.21],[-2.31,-2.8],[1.61,-3.93],[3.72,-2.73],[5.55,-3.53],[-.78,-4.51]])dining(x,z,[.2,2.65,4.7],false);
  finish();

  for(let x of [-5.46,-4.61])for(let dx of [-.49,.49])contacts.push([x+dx,-7.16,.41]);
  for(let x of [-6.04,6.98])for(let z of [-2.41,3.63])contacts.push([x,z,.56]);
  const tiles=new T.PlaneGeometry(14.4,12.6).rotateX(-Math.PI/2).translate(.45,0,-.9);
  const pos=tiles.attributes.position;
  for(let i=0;i<pos.count;i++)tiles.attributes.uv.setXY(i,pos.getX(i)/21.6+.5,.5-pos.getZ(i)/21.6);
  const floor=new T.Mesh(tiles,await floorMaterial(contacts,{dry,detail}));
  floor.receiveShadow=true;object.add(floor);
  function caddy(x,y,z){
    lathe(steel,silver,x,y,z,[[.048,0],[.051,.111],[.054,.118],[.045,.119],[.044,.1],[0,.091]],12);
    for(let i=0;i<7;i++){
      const u=Math.sin(i*2.4),v=Math.cos(i*2.4);
      pipe(paint,i%3?0xba2211:brass,[x+.02*u,y+.086,z+.02*v],[x+.055*u,y+.231+.019*Math.sin(i*13),z+.045*v],.005,5);
    }
    for(let i of [-1,1])lathe(ceramic,i===1?0xea360c:0x682915,x+i*.092,y,z,[[.031,0],[.033,.104],[.028,.116],[.013,.123],[.008,.155],[0,.156]],10);
  }
  for(let [x,z] of [[1.79,-3.86],[5.71,-3.53],[-.96,-4.51]])caddy(x,.78,z);
  function plates(x,z,count){
    let p=[[.1,0]];
    for(let i=0;i<count;i++)p.push([.116,i*.022+.018],[.12,i*.022+.022],[.106,i*.022+.023]);
    p.push([0,count*.022]);
    lathe(ceramic,white,x,.922,z,p,7,(u,v)=>.68+.32*Math.min(1,(v-.92)*8));
  }
  function pot(x,z,h,r,urn=false){
    const y=.92;
    lathe(steel,silver,x,y,z,[[r*.95,0],[r,.02],[r,h-.035],[r*1.03,h-.02],[r*1.06,h],[r*.96,h+.012],[r*.55,h+.038],[0,h+.041]],14);
    lathe(paint,dark,x,y+h+.037,z,[[.014,0],[.027,.019],[.027,.038],[0,.041]],10);
    if(urn){
      box(paint,dark,x,y+.1,z+r+.027,.045,.153,.064,.007);
      pipe(steel,silver,[x,y+.124,z+r],[x,y+.112,z+r+.105],.018);
      pipe(steel,silver,[x,y+.118,z+r+.105],[x,y+.072,z+r+.105],.016);
      box(paint,dark,x,y+.196,z+r+.068,.039,.024,.079);
      lathe(paint,dark,x,y,z,[[r*1.03,0],[r*1.03,.046],[r,.055]],16);
    }
    for(let i of [-1,1])box(paint,dark,x+i*(r+.036),y+h-.088,z,.083,.033,.046);
  }
  const menu=[['SATAY','#8b1825','#fff995','#fff7c7',0xff2c18],['CHICKEN RICE','#edac37','#ffffad','#a30a04',0xffb725],['KOPI','#155959','#5affff','#fff8cd',0x12f4ef]];
  const back=new T.MeshBasicMaterial({map:kitchen,color:0xafa196});
  for(let i=0;i<3;i++){
    const x=-1.7+i*3.45,z=-6.46;
    const [label,base,neon,ink,colour]=menu[i];
    const sm=new T.MeshBasicMaterial({map:sign(label,base,neon,ink),toneMapped:false});
    signs.push(sm);
    box(steel,silver,x,2.19,z,3.44,.666,.29,.027);
    plane(object,sm,x,2.19,z+.147,3.35,.59);
    for(let u of [-1.28,-.61,0,.61,1.28])shine(x+u,2.17,z+.16,1.48,1.14,new T.Color(colour).multiplyScalar(.042));
    box(steel,0xa79889,x,.425,z-.21,3.4,.85,.73,0,0,(u,v)=>v<.2?.47:1);
    box(steel,silver,x,.882,z-.185,3.435,.078,.851,.012);
    box(steel,silver,x,.11,z+.174,3.4,.034,.038);
    box(steel,0x53443d,x,.052,z+.13,3.42,.104,.083);
    const shelves=plane(object,back,x,1.38,z-1.25,3.48,1.4);
    if(i===1) shelves.scale.x=-1;
    for(let j of [-1,1]){
      box(steel,0xf9e3c1,x+j*1.647,.467,z+.16,.042,.773,.032);
      box(steel,0x7b6b65,x+j*1.62,.461,z+.167,.012,.772,.026);
      box(steel,0xefe5cf,x+j*1.657,1.362,z+.128,.065,1.009,.066,.007);
      box(steel,0xffebcd,x+j*1.613,1.707,z-.473,.038,.032,1.15);
      shine(x+j*.921,.902,z+.245,.558,.19,0xbf681c);
      shine(x+j*1.634,1.769,z+.204,.386,.771,0xd58030);
    }
    box(steel,0x57433b,x,.817,z+.162,3.27,.032,.028);
    box(steel,0xf6d29b,x,.846,z+.18,3.38,.013,.023);
    box(paint,dark,x,1.91,z-.61,3.45,.056,1.32);
    for(let s of [-1,1]){
      box(steel,silver,x+1.66*s,.939,z-.55,.095,1.88,1.37,.009);
      box(steel,0xf8d59c,x+1.638*s,1.41,z+.145,.023,1,.026);
      box(steel,silver,x+s*.89,1.84,z,.75,.072,.23,.016);
      box(lamp,white,x+s*.89,1.801,z+.013,.64,.058,.2,.026);
      shine(x+s*.89,1.79,z+.22,1.34,.46,0xd4832c);
      shine(x+s*.89,1.47,z+.2,1.38,1.47,0xab712d);
    }
    const cx=x+(i===1?0:1.23),w=i===1?1.4:.72,top=i===1?1.71:1.57;
    for(let s of [-1,1])for(let d of [-.33,.08])
      pipe(steel,silver,[cx+s*w/2,.92,z+d],[cx+s*w/2,top,z+d],.015);
    box(steel,silver,cx,top,z-.12,w+.04,.027,.48);
    box(glass,0xfff0c9,cx,(top+.92)/2,z+.082,w,top-.92,.007);
    if(i!==1){
      box(steel,silver,cx,1.252,z-.12,w,.019,.42);
      pot(cx-.13,z-.14,.22,.123);
      plates(cx+.149,z-.14,7);
      for(let u of [-.21,0,.21]){
        lathe(ceramic,u===0?white:0xbc430c,cx+u,1.264,z-.05,[[.042,0],[.075,.082],[.068,.089],[.04,.036],[0,.031]],10);
      }
    }
    if(i===0){
      caddy(x-1.21,.92,z-.07);
      box(steel,silver,x-.32,1.01,z-.094,1.14,.177,.57,.014);
      box(paint,0x281610,x-.32,1.108,z-.089,1.095,.041,.535);
      box(lamp,0xff4903,x-.32,1.132,z-.081,1.047,.014,.477);
      for(let j=0;j<15;j++){
        let u=x-.82+j*.071;
        pipe(steel,dark,[u,1.15,z+.18],[u,1.15,z-.35],.016,5);
      }
      for(let j=0;j<9;j++){
        let u=x-.8+j*.114;
        pipe(paint,brass,[u,1.17,z+.156],[u+.094,1.31,z-.41],.009,5);
        for(let q=0;q<4;q++){
          const meat=new T.IcosahedronGeometry(.054,0).scale(.97,.79,1.16).rotateY(j*1.2+q);
          put(ceramic,[0x963302,0xeb6615,0xb94109][(j+q)%3],meat,u+.016*q,1.182+q*.026,z+.121-q*.101);
        }
      }
      pot(x+.55,z-.051,.308,.154);
      shine(x-.31,1.144,z+.197,1.42,.43,0xff4b09);
    }else if(i===1){
      pipe(steel,brass,[x-.69,1.637,z-.094],[x+.69,1.637,z-.094],.012);
      for(let j of [-1,0,1]){
        const u=x+.331*j;
        pipe(steel,brass,[u,1.631,z-.094],[u,1.532,z-.094],.007);
        put(steel,brass,new T.TorusGeometry(.034,.006,5,10),u,1.563,z-.094);
        const chicken=add(object,hen,new T.MeshStandardMaterial({vertexColors:true,roughness:.29,emissive:0x733000}),u,1.224,z-.094);
        chicken.rotation.y=.46*j;
      }
      box(steel,silver,x,1.006,z-.112,1.146,.164,.42,.018);
      for(let j=0;j<11;j++){
        const r=.036+.017*Math.cos(j*14);
        put(ceramic,[0xda4616,0xe7831b,0xffbe42,0x85a218][j%4],new T.IcosahedronGeometry(r).scale(1.3,.83,1.63),x-.471+j*.093,1.095,z-.084);
      }
      box(steel,silver,x,1.086,z+.097,1.155,.035,.051,.007);
      plates(x-1.357,z,12);plates(x-1.086,z,9);plates(x-.85,z,6);
      pot(x+1.316,z-.13,.238,.165);pot(x+.95,z-.019,.167,.126);
    }else{
      pot(x-1.204,z-.148,.573,.175,true);pot(x-.753,z-.148,.584,.179,true);
      pot(x+.46,z-.095,.349,.187);pot(x+.101,z-.068,.212,.119);
      plates(x-.353,z,4);
    }
  }
  finish();
  for(const [x,y,z] of spots.nests){
    box(paint,0x67503b,x,y-.028,z-.443,.453,.045,.627,.009);
    for(let side of [-1,1])pipe(steel,0x75624f,[x+.182*side,y-.045,z-.197],[x+.182*side,2.452,-6.337],.017,6);
  }
  const parts={lathe,box,put,pipe};
  await canopy({object,parts,fans,paint,ceramic,lamp,shine,dry});
  await park({parts,paint,steel,lamp,leaves,shine,dry});
  finish();
  for(let m of object.children)if(m.material===shadowCore)m.castShadow=true;
  let seed=18;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const steam=canvas(128,256,g=>{
    for(let i=0;i<470;i++){
      let t=rand(),x=64+18*Math.sin(t*10)+(.2+t)*(rand()-.5)*62,y=236-t*194;
      let r=3+t*22*rand(),f=g.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,'rgba(255,244,220,'+(.246*(1-t))+')');f.addColorStop(1,'#fff4dc00');
      g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2);
    }
  });
  const vapour=new T.InstancedMesh(new T.PlaneGeometry(.72,.86),
    new T.MeshBasicMaterial({map:steam,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),9);
  const drift=new T.Matrix4(),fade=new T.Color();
  vapour.frustumCulled=false;object.add(vapour);
  for(let [x,y] of [[-2,1.17],[1.65,1.03],[5.63,1.261]])for(let j=0;j<3;j++){
    puffs.push({id:puffs.length,x,y,start:j/3+rand()*.16});
  }
  const sunwash=new T.MeshBasicMaterial({map:halo,color:0xffae4a,transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
  const shaft=plane(object,sunwash,4.02,2.39,-.67,5.9,4.7);
  const rain=[];
  for(let i=0;i<540;i++){
    const x=rand()*22-11,y=rand()*7.64,z=-6.7-rand()*4;
    rain.push(x,y,z,x+.012,y+.128,z);
  }
  const drops=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(rain,3)),new T.LineBasicMaterial({color:0xb6e0ff,transparent:true,opacity:.17,depthWrite:false}));
  const fall={value:0};
  drops.material.onBeforeCompile=s=>{
    s.uniforms.fall=fall;
    s.vertexShader='uniform float fall;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float tail=mod(float(gl_VertexID),2.);
      transformed.y=mod(position.y-tail*.128-fall,7.64)+tail*.128;
    `);
  };
  object.add(drops);
  const key=new T.DirectionalLight(0xffe1b9,2.75);
  key.position.set(-3.5,6,3.8);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-6,right:6,bottom:-6,top:6,near:.2,far:24});
  key.shadow.radius=2;key.shadow.normalBias=.007;key.shadow.bias=-.00024;
  const fill=new T.HemisphereLight(0xfff3e9,0xffbaa2,.38);
  const rim=new T.DirectionalLight(0xffba74,2.32);rim.position.set(3.7,4,-6);
  object.add(key,fill,rim);
  for(let x of [-1.7,1.75,5.2]){
    const light=new T.PointLight(0xffae58,1.47,3.74,1.65);light.position.set(x,1.765,-6.074);object.add(light);
  }
  const mix=(a,b)=>T.MathUtils.lerp(a,b,dry.value);
  const tint=(col,a,b)=>col.set(a).lerp(new T.Color(b),dry.value);
  let time=0,from=0,to=0,elapsed=0,duration=0;
  function lighting(){
    tint(key.color,0xffe6cf,0xffbb62);key.intensity=mix(1.88,5.05);
    key.position.set(mix(-3.5,7),mix(6,2.71),mix(3.8,-4.3));
    rim.intensity=mix(1.18,.79);tint(rim.color,0xffb368,0xffda9c);
    scene.environmentIntensity=mix(.37,.48);
    shaft.visible=dry.value>.001;sunwash.opacity=dry.value*.52;
    glow.opacity=mix(.89,.34);drops.material.opacity=.15*(1-dry.value);
    drops.visible=dry.value<.994;
    wet.roughness=mix(.63,1.07);wet.normalScale.setScalar(mix(.48,.2));
    for(let s of signs)s.color.setScalar(mix(.85,.69));
  }
  lighting();
  return {object,camera,spots,round:true,
    mood(name,seconds=1.4){
      from=dry.value;to=name==='evening'?1:0;elapsed=0;duration=seconds;
      if(seconds<=0){dry.value=to;lighting();}
    },
    quality(level){detail.value=level==='high'?1:0},
    update(dt,camera){
      time+=dt;
      if(elapsed<duration){
        elapsed+=dt;dry.value=T.MathUtils.lerp(from,to,T.MathUtils.smoothstep(elapsed,0,duration));lighting();
      }
      for(let f of fans)f.rotation.y=time*1.29+f.position.x;
      fall.value=(time*4.4)%7.64;
      for(let {id,x,y,start} of puffs){
        const v=(time*.48+start)%1;
        drift.makeScale(.62+.53*v,1,1).setPosition(x+.098*Math.sin(5*v+start*9),y+.14+v*.453,-6.219);
        vapour.setMatrixAt(id,drift);
        vapour.setColorAt(id,fade.setScalar(Math.sin(Math.PI*v)*.38));
      }
      vapour.instanceMatrix.needsUpdate=vapour.instanceColor.needsUpdate=true;
    }};
}
