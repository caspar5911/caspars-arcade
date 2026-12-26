import * as T from 'three';

const loader = new T.TextureLoader();
const textures = new Map();
export function texture(file, srgb = false) {
  if (!textures.has(file)) textures.set(file, loader.loadAsync(new URL(file+'.webp', import.meta.url).href).then(t=>{
    if(srgb)t.colorSpace=T.SRGBColorSpace;
    t.wrapS=t.wrapT=T.RepeatWrapping;
    return t;
  }));
  return textures.get(file);
}
export function canvas(w,h,draw) {
  const c=document.createElement('canvas'); c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;
  return t;
}
// Radiance painted in latitude/longitude. Narrow hot sources survive PMREM filtering.
export function radiance(){
  const w=512,h=256,data=new Uint16Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const v=y/h, a=x/w*2*Math.PI;
    let c=v<.44?[.136,.099,.079]:v<.59?[.09,.18,.37]:[.26,.17,.128];
    if(v>.64)c=[.22,.17,.14];
    if(v>.48&&v<.56&&Math.cos(40*a)>.6)c=[.052,.029,.018];
    if(v>.52&&v<.565&&Math.sin(a*6)>.2)c=[.54,.33,.14];
    if(v>.558&&v<.58&&Math.cos(a*10)>.72)c=[5,2.8,.9];
    if(v>.57&&v<.7&&Math.sin(9*a)>.93)c=[4.1,6,10];
    if(v>.44&&v<.6&&Math.cos(14*a)>.84)c=[.7,.39,.17];
    if(v>.69&&v<.752&&Math.sin(6*a)>.72)c=[23,16,10];
    if(v>.77&&v<.79&&Math.cos(3*a)>.4)c=[7,6,5];
    for(let j=0;j<4;j++)data[4*(y*w+x)+j]=T.DataUtils.toHalfFloat(c[j]??1);
  }
  const env=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
  env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;
  return env;
}

export function sign(text,base,neon,ink) {
  return canvas(1024,192,(g,w,h)=>{
    g.fillStyle=base;g.fillRect(0,0,w,h);
    for(const x of [229,790]){
      let r=g.createRadialGradient(x,185,2,x,185,205);
      r.addColorStop(0,'#fff3a84a');r.addColorStop(1,'#ffb42600');
      g.fillStyle=r;g.fillRect(0,0,w,h);
    }
    g.strokeStyle=neon;g.shadowColor=neon;g.lineWidth=4;
    for(const b of [27,12,4]){
      g.shadowBlur=b;
      g.strokeRect(21,18,982,156);
    }
    g.font='1000 116px "Ubuntu Sans", "DejaVu Sans", sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    g.fillStyle=ink;g.strokeStyle=ink;g.lineWidth=4;
    g.shadowColor='#320900aa';g.shadowOffsetY=7;g.shadowBlur=7;
    g.strokeText(text,512,101,815);g.shadowBlur=g.shadowOffsetY=0;
    g.fillText(text,512,101,815);
  });
}
// A small preblurred radiance atlas for the virtual wall under the floor.
// Projection is evaluated in world space, so the glints track a moving camera.
function mirror(){
  return canvas(1024,256,(g,w,h)=>{
    g.scale(w/20,-h/5);g.translate(10,-5);
    function pool(x,y,sx,sy,c){
      g.save();g.translate(x,y);g.scale(sx,sy);
      const r=g.createRadialGradient(0,0,0,0,0,1);
      r.addColorStop(0,c);r.addColorStop(.27,c+'9a');r.addColorStop(1,c+'00');
      g.fillStyle=r;g.fillRect(-1,-1,2,2);g.restore();
    }
    g.globalCompositeOperation='lighter';
    for(let i=0;i<3;i++){
      let x=-1.7+i*3.45;
      let color=['#e01423','#ffad17','#139aab'][i];
      pool(x,2.25,1.92,.71,color);
      for(let dx of [-.89,.89]){
        pool(x+dx,1.77,.49,1.98,'#bc620c');
        pool(x+dx,1.8,.195,1.69,'#ffbd44');
        pool(x+dx,1.81,.21,.79,'#fff7aa');
        pool(x+dx*.84,3.45,.36,1.75,'#f18428');
        pool(x+dx*.84,4.14,.147,1.56,'#ffaf2b');
      }
      for(let dx of [-1.57,1.57])pool(x+dx,1.25,.14,1.5,'#d77530');
    }
    for(let x of [-8,-6,-4.5,-3.8,7.7,8.8]){
      pool(x,1,.55,2.4,'#578ae1');pool(x,1.3,.14,2.4,'#fff1d0');
    }
  });
}
export async function floorMaterial(contacts,uniforms) {
  const [map,normalMap,roughnessMap]=await Promise.all([texture('tiles',true),texture('tile-n'),texture('tile-r')]);
  for(let t of [map,normalMap,roughnessMap]){t.repeat.set(12,12);t.anisotropy=4}
  const ao=canvas(1024,1024,(g,w,h)=>{
    g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
    g.translate(w/2,h/2);g.scale(w/21.6,h/21.6);
    function paint(x,z,r,a){
      let f=g.createRadialGradient(x,z,0,x,z,r);
      f.addColorStop(0,'rgba(22,6,0,'+a+')');f.addColorStop(.38,'rgba(29,11,4,'+(a*.76)+')');f.addColorStop(1,'#14090400');
      g.fillStyle=f;g.fillRect(x-r,z-r,2*r,2*r);
    }
    for(const [x,z,r] of contacts){
      paint(x,z,r*1.65,.45);paint(x,z,r*.55,.88);
    }
    for(let x=-3.4;x<7;x+=.34)paint(x,-6.55,.63,.54);
  });
  const mat=new T.MeshStandardMaterial({map,normalMap,roughnessMap,normalScale:new T.Vector2(.48,.48),roughness:1,color:0x94796d,envMapIntensity:.23});
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms,{stallMirror:{value:mirror()},footings:{value:ao}});
    s.vertexShader='varying vec3 tilePosition;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tilePosition=position;');
    s.fragmentShader=`varying vec3 tilePosition;
    uniform sampler2D stallMirror,footings;
    uniform float dry, detail;
    `+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.52+.11*roughnessFactor,dry);
    `).replace('#include <opaque_fragment>',`
      vec3 grit=texture2D(roughnessMap,vRoughnessMapUv).rgb;
      vec3 eye=cameraPosition-tilePosition;
      float scale=(tilePosition.z+6.34)/max(eye.z,.1);
      vec2 hit=vec2(tilePosition.x-eye.x*scale,eye.y*scale);
      vec2 jitter=normal.xz*vec2(2.1,6.2)+(grit.b-.5)*vec2(.43,.9);
      vec2 uv=(hit+jitter+vec2(10.,0.))/vec2(20.,5.);
      vec3 shine=texture2D(stallMirror,uv).rgb;
      if(detail>.5){
        shine=shine*.56+.22*texture2D(stallMirror,uv+vec2(.003,.065)).rgb+.22*texture2D(stallMirror,uv-vec2(.003,.065)).rgb;
      }
      float wetness=mix(.55,.035+.88*grit.r+.38*grit.b,detail)*(1.-dry);
      outgoingLight+=shine*(.21+3.1*shine*shine)*vec3(1.,.76,.37)*wetness*smoothstep(0.,.16,uv.y);
      // Late sun reaches under the roof in two broad strips, broken by leaves.
      if(dry>.001){
        vec2 ground=tilePosition.xz;
        float crossBeam=ground.y+.64*ground.x;
        float leaves=texture2D(roughnessMap,ground*.129,.85).r;
        float dapple=texture2D(roughnessMap,ground*.43,1.35).r;
        float lit=.34+.38*leaves+.28*dapple;
        float rays=.94*exp(-1.24*pow(abs(crossBeam-2.27),2.))
                  +.69*exp(-.56*pow(abs(crossBeam+1.92),2.));
        float rim=pow(max(0.,dot(normalize(eye.xz),normalize(vec2(-7.,4.3)))),20.);
        outgoingLight*=mix(vec3(1.),vec3(.92,.85,.82)+vec3(1.34,.98,.54)*lit*rays,dry);
        outgoingLight+=vec3(1.,.65,.29)*dry*rim*(.12+.5*lit*rays);
      }
      outgoingLight*=texture2D(footings,tilePosition.xz*vec2(1.,-1.)/21.6+.5).rgb;
      #include <opaque_fragment>
    `);
  };
  return mat;
}

export async function horizon(dry){
  const [map,day]=await Promise.all([texture('night',true),texture('evening',true)]);
  map.wrapS=day.wrapS=T.ClampToEdgeWrapping;
  map.wrapT=day.wrapT=T.ClampToEdgeWrapping;
  const mat=new T.MeshBasicMaterial({map,toneMapped:false});
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{dry,day:{value:day}});
    s.fragmentShader='uniform float dry;uniform sampler2D day;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    diffuseColor *= mix(texture2D(map,vMapUv,.9)*vec4(.43,.56,.72,1.),texture2D(day,vMapUv,.88),dry);
    `);
  };
  const geo=new T.PlaneGeometry(72,17.6,64,1),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const a=p.getX(i)/35;
    geo.attributes.uv.setX(i,p.getX(i)/65+.5);
    p.setXYZ(i,28*Math.sin(a),p.getY(i)+4.67,6.4-28*Math.cos(a));
  }
  return new T.Mesh(geo,mat);
}
