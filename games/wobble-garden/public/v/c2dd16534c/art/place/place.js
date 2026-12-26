import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { plant } from './src/layout.js';
import { FIELD } from '../../game/field.js';

function lighting(object) {
  const sun = new THREE.DirectionalLight(0xffe3ae, 2.03);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left:-11, right:11, top:8, bottom:-8, near:.5, far:42});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = .018;
  sun.shadow.bias = -.00028;
  const sky = new THREE.HemisphereLight(0xe0eeff, 0x75aecb, 1.31);
  object.add(sun, sun.target, sky);
  function follow(x,z) {
    sun.target.position.set(x,0,z);
    sun.position.set(x-8,15,z+6);
  }
  function light(scene,renderer) {
    scene.background = new THREE.Color(0xd4f0f6);
    scene.fog = new THREE.Fog(0xd4f0f6, 13.6, 28.2);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap; // r188 folds PCFSoft into PCF.
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    scene.environment = skyMap();
    scene.environmentIntensity = .25;
  }
  return {sun, light, follow};
}

function skyMap() {
  const w=128,h=64, pixels=new Uint8Array(w*h*4);
  const c=new THREE.Color(), low=new THREE.Color(0x658654), high=new THREE.Color(0x99cfff);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const t=j/h;
    c.set(0xffefcc).lerp(t>.5?high:low,Math.min(1,Math.abs(t-.5)*2.8));
    pixels.set([255*c.r,255*c.g,255*c.b,255],(j*w+i)*4);
  }
  const map=new THREE.DataTexture(pixels,w,h);
  map.mapping=THREE.EquirectangularReflectionMapping;
  map.needsUpdate=true;
  return map;
}

function carpet(object,panels,brush,clock){
  brush.wrapS=brush.wrapT=THREE.RepeatWrapping;
  for(const [i,map] of panels.entries()){
    map.colorSpace=THREE.SRGBColorSpace;
    const geo=new THREE.PlaneGeometry(32,48,18,24).rotateX(-Math.PI/2).translate(-28+32*i,0,-2);
    const pos=geo.attributes.position;
    const colors=[];
    for(let j=0;j<pos.count;j++) {
      const x=pos.getX(j), z=pos.getZ(j);
      const sun=.94+.045*Math.sin(.51*x+.65*z)+.025*Math.cos(.68*z-.35*x);
      colors.push(sun,sun,1.03);
      if(x< -41)pos.setX(j,x+(x+41)*3.4);
      if(x>49)pos.setX(j,x+(x-49)*3.4);
      if(z< -23)pos.setZ(j,z+(z+23)*2.8);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const mat=new THREE.MeshLambertMaterial({map,vertexColors:true});
    mat.onBeforeCompile=s=>{
      s.uniforms.brush={value:brush};s.uniforms.time=clock;
      s.vertexShader='varying vec2 lawn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlawn=position.xz;');
      s.fragmentShader='uniform sampler2D brush;uniform float time;varying vec2 lawn;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float grass = smoothstep(-.04,.085,diffuseColor.g-diffuseColor.r);
        vec3 daub=texture2D(brush,lawn*vec2(.119,-.134)).rgb-.5;
        float stroke=dot(daub,vec3(1.09,.14,.10));
        if(lawn.x>${FIELD.ring.gate}. && distance(lawn,vec2(${FIELD.ring.x}.,${FIELD.ring.z}.))<${FIELD.ring.r}){
          grass=0.;
          if(diffuseColor.g>1.65*diffuseColor.r && diffuseColor.g>0.32) {
            float glint=sin(lawn.x*15.+time*2.)*.41+cos(lawn.y*19.-time);
            diffuseColor.rgb+=smoothstep(1.34,1.41,glint)*vec3(.4,.65,.55);
          }
        }
        diffuseColor.rgb *= 1.+stroke*(.21+1.13*grass);
        if(lawn.y < -15.05 && lawn.y > -20.55 && diffuseColor.b>diffuseColor.r*1.55){
          vec2 q=lawn*vec2(4.4,18.)+vec2(.37*time,.8*sin(time+lawn.x));
          q+=vec2(sin(lawn.y*3.7+lawn.x),sin(lawn.x*4.+time*.5))+.95*daub.gb;
          float gleam = sin(q.y+sin(q.x+time))+sin(q.x*2.+time)+cos(q.y*1.5-q.x);
          diffuseColor.rgb += vec3(.88,1.,1.)*smoothstep(2.58,2.96,gleam)*3.;
        }
      `);
    };
    const m=new THREE.Mesh(geo,mat);
    m.name='Lawn';m.receiveShadow=true;object.add(m);
  }
}

function garden(object,scene,clock,brush){
  const batches=new Map(), tmp=new THREE.Object3D();
  const wind=new Set(['tuft','grass','fern','daisy','blue','pink','gold','chicory','camomile','phlox','clover','sprout','giant','sunflower','aster','bells']);
  const casts=new Set(['home','acorn','smith','sign','rock','flags','bridge','gate']);
  const hero={value:new THREE.Vector2()};
  function finish(wave,fire=false){
    const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
    mat.customProgramCacheKey=()=>wave+fire;
    mat.onBeforeCompile=s=>{
      s.uniforms.hero=hero;s.uniforms.time=clock;s.uniforms.grain={value:brush};
      s.vertexShader='uniform vec2 hero; varying vec3 relative; varying vec3 local;uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        local=position;
        relative=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz-vec3(hero.x,0.,hero.y);
        vec2 root = instanceMatrix[3].xz;
        float phase = dot(root, vec2(1.2,.53))+time*2.2;
        transformed.x += ${wave} * max(position.y,0.) * (.094*sin(phase)+.04*sin(phase*1.56));
        ${fire?`float heat=smoothstep(.35,.9,position.y);
        transformed.y+=.17*heat*sin(9.*time+position.x*19.);
        transformed.x+=.094*heat*sin(time*7.+position.z*22.);`:''}
      `);
      s.fragmentShader='uniform sampler2D grain; uniform vec2 hero; varying vec3 relative; varying vec3 local;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        // Cut a soft, stippled sightline when a roof comes between the camera and the player.
        if(relative.y>.14 && relative.z>-.44 && abs(relative.x)<.89){
          float d=length(vec2(relative.x,(relative.y-.55-.855*relative.z)*.79));
          float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
          if(noise>.12+.88*smoothstep(.43,.89,d))discard;
        }
        vec3 grainTap=texture2D(grain,(local.xy+local.zy*vec2(.35,.12))*.63).rgb-.5;
        outgoingLight*=.9+dot(grainTap,vec3(.17,.235,.29));
        outgoingLight*=mix(vec3(.56,.64,.78),vec3(1.1,1.07,1.),smoothstep(-.07,.46,local.y));
        ${fire?'outgoingLight+=vec3(1.2,.3,.01)*smoothstep(.22,.47,local.y);':''}
        float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
        outgoingLight+=vec3(1.,.84,.42)*.16*rim;
        if(vColor.r>.72 && vColor.g>.68 && vColor.b<.145)outgoingLight+=vec3(3.2,1.53,.12);
        if(vColor.b>.75 && vColor.g>.69 && vColor.r<.45)
          outgoingLight+=vec3(.24,.62,.89)*(rim+.7*pow(max(0.,dot(normal,normalize(vec3(-.36,.53,.74)))),24.));
        float mist=.52*smoothstep(19.9,25.7,-relative.z-hero.y);
        outgoingLight=mix(outgoingLight,vec3(.69,.84,.57),mist);
        #include <opaque_fragment>
      `);
    };
    return mat;
  }
  const moving=finish('1.0'), fixed=finish('0.0'),flame=finish('0.0',true);
  for(const row of plant(FIELD)){
    const {name,x,z,y,size,angle,h}=row;
    if(!batches.has(name))batches.set(name,{slices:new Map(),total:0});
    const b=batches.get(name);
    const key=Math.floor(x/6);
    if(!b.slices.has(key)) b.slices.set(key,[]);
    tmp.position.set(x,y,z);tmp.rotation.y=angle;tmp.scale.set(size,size*h,size);tmp.updateMatrix();
    row.matrix=tmp.matrix.clone();
    b.slices.get(key).push(row);b.total++;
  }
  for(const [name,b] of batches){
    const geo=scene.getObjectByName(name==='gate'?'thorn':name).geometry;
    geo.computeBoundingBox();
    b.radius=Math.max(...['x','z'].map(k=>Math.max(-geo.boundingBox.min[k],geo.boundingBox.max[k])))*1.32;
    b.height=geo.boundingBox.max.y;
    const mesh=b.mesh=new THREE.InstancedMesh(geo,name==='fire'?flame:wind.has(name)?moving:fixed,b.total);
    mesh.name=name;mesh.castShadow=casts.has(name);mesh.receiveShadow=true;
    mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    object.add(mesh);
  }
  // The camera only translates. Filter the X slices against its ground footprint,
  // packing the surviving matrices of each species into one draw.
  function cull(x,z){
    hero.value.set(x,z);
    for(const b of batches.values()){
      let n=0;
      for(const [key,rows] of b.slices){
        if(Math.abs(key*6+3-x)>25)continue;
        for(const p of rows){
          const dz=p.z-z,r=b.radius*p.size;
          if(dz < -14.15-r || dz > 3.63+r+.63*b.height*p.size*p.h ||
            Math.abs(p.x-x)>8.68-.615*dz+1.32*r)continue;
          b.mesh.setMatrixAt(n++,p.matrix);
        }
      }
      b.mesh.visible=n>0;b.mesh.count=n;
      if(n){
        b.mesh.instanceMatrix.clearUpdateRanges();
        b.mesh.instanceMatrix.addUpdateRange(0,n*16);
        b.mesh.instanceMatrix.needsUpdate=true;
      }
    }
  }
  function gate(t) {
    const y=-3.15*THREE.MathUtils.clamp(t,0,1);
    batches.get('gate').mesh.position.y=y;
    batches.get('seal').mesh.position.y=y;
  }
  return {cull,gate};
}

// Follow a repeating world grid so dust and wings stay in world space when panning.
function visitors(object,scene,clock){
  function swarm(name,count){
    const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
    if(name==='butterfly')mat.onBeforeCompile=s=>{
      s.uniforms.time=clock;
      s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float angle=.48+.83*sin(time*24.+float(gl_InstanceID)*3.);
        transformed.x*=cos(angle);
        transformed.y+=abs(position.x)*sin(angle);
      `);
    };
    const mesh=new THREE.InstancedMesh(scene.getObjectByName(name).geometry,mat,count);
    mesh.frustumCulled=false;mesh.name=name;object.add(mesh);
    return mesh;
  }
  const wings=swarm('butterfly',5),petals=swarm('petal',19),temp=new THREE.Object3D();
  const wrap=(v,d)=>v-d*Math.floor(.5+v/d);
  return function(x,z){
    for(const flock of [wings,petals]){
      const fly=flock===wings;
      for(let i=0;i<flock.count;i++){
        const t=clock.value, p=i*23.1+t;
        const u=i*11.24+(fly?2.23*Math.sin(.79*p):.89*t);
        const v=i*7.39+(fly?1.38*Math.cos(p):.34*t+.91*Math.sin(p));
        const y=fly?.94+.37*Math.cos(2.19*p):.95+.81*Math.sin(p*1.36);
        temp.position.set(x+wrap(u-x,37),y,z-4+wrap(v-z+4,22));
        temp.scale.setScalar(fly?.97:.64+.29*Math.sin(i));
        temp.rotation.set(.23*Math.sin(p),fly?Math.atan2(-Math.cos(.79*p),Math.sin(p)):p*1.57,.37*Math.sin(2.8*p));
        temp.updateMatrix();flock.setMatrixAt(i,temp.matrix);
      }
      flock.instanceMatrix.needsUpdate=true;
    }
  };
}

export async function makePlace(){
  const file=name=>new URL(name,import.meta.url).href;
  const load=new THREE.TextureLoader();
  const [models,brush,...panels]=await Promise.all([
    new GLTFLoader().loadAsync(file('garden.glb')),
    ...['brush.webp','lawn0.webp','lawn1.webp','lawn2.webp'].map(name=>load.loadAsync(file(name)))
  ]);
  const object=new THREE.Group(),clock={value:0};
  const {sun,light,follow}=lighting(object);
  carpet(object,panels,brush,clock);
  const {cull,gate}=garden(object,models.scene,clock,brush);
  const drift=visitors(object,models.scene,clock);
  let lastX,lastZ;
  const place={object,sun,light,gate,ringFade:0,update(dt,x,z){
    clock.value+=dt;
    follow(x,z);drift(x,z);
    place.ringFade=1-THREE.MathUtils.smoothstep(Math.hypot(x-FIELD.ring.x,z-FIELD.ring.z),7.5,11);
    if(x!==lastX||z!==lastZ){cull(x,z);lastX=x;lastZ=z;}
  }};
  place.update(0,FIELD.camp.x,FIELD.camp.z);
  return place;
}
