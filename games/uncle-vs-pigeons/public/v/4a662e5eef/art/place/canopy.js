import * as T from 'three';
import { batch } from './geometry.js';
import { texture } from './surfaces.js';

export async function canopy({object,parts,fans,paint,ceramic,lamp,shine,dry}){
  const {box,pipe,put,lathe}=parts;
  const jade=0x15564f,trim=0x4f7971,cream=0xffefd9,cord=0x372928;
  const [map,normalMap,roughnessMap]=await Promise.all(['teak','teak-n','teak-r'].map((f,i)=>texture(f,i===0)));
  // One continuous soffit. Mipmapped joints do not fight coplanar slats.
  const wood=new T.MeshStandardMaterial({map,normalMap,roughnessMap,normalScale:new T.Vector2(.33,.33),roughness:.95});
  wood.onBeforeCompile=s=>{
    s.uniforms.dry=dry;
    s.vertexShader='varying vec2 board;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n board=position.xz;');
    s.fragmentShader='varying vec2 board; uniform float dry;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 delta=abs(mod(board-vec2(.45,-2.43),vec2(3.,3.03))-vec2(1.5,1.515));
      vec2 ao=smoothstep(vec2(0.),vec2(.42),vec2(1.5,1.515)-delta);
      float bounce=exp(-1.56*dot(delta,delta));
      float spill=exp(-1.3*pow(abs(board.y-.55),2.));
      outgoingLight=(outgoingLight*.6+diffuseColor.rgb*vec3(.53,.68,.94)+vec3(.022,.017,.014)
        +vec3(.23,.113,.045)*(bounce+.33*spill)*(1.-.46*dry))*(.49+.51*ao.x*ao.y);
      #include <opaque_fragment>
    `);
  };
  const g=new T.PlaneGeometry(14,9.26).rotateX(Math.PI/2).translate(.45,4.2,1.17);
  for(let i=0;i<4;i++)g.attributes.uv.setXY(i,g.attributes.position.getX(i)/5.96,g.attributes.position.getZ(i)/2.84);
  object.add(new T.Mesh(g,wood));
  for(let x of [-5.55,-2.55,.45,3.45,6.45]){
    box(paint,jade,x,4.103,1.17,.117,.186,9.25);
    box(paint,trim,x,4.006,1.17,.165,.029,9.25);
  }
  for(let z of [-3.4,-2.43,.60,3.63]){
    box(paint,jade,.45,3.941,z,14,.31,.135,0,0,(x,y)=>y>4?.38:.87);
    box(paint,0x304640,.45,4.077,z,14,.032,.189);
    box(paint,0xb88861,.45,3.814,z+.068,14,.018,.019);
    box(paint,trim,.45,3.776,z,14,.036,.194);
    box(paint,0xb88352,.45,3.792,z+.082,14,.023,.018);
  }
  for(let x of [-6.04,6.98])for(let z of [-2.41,3.63]){
    for(let [y,h,c] of [[.427,.854,0xf6b034],[2.04,2.32,jade],[3.58,.76,cream]])
      box(paint,c,x,y,z,.244,h,.244);
    box(paint,0x473d33,x,.055,z,.29,.11,.29);
    box(paint,trim,x,3.699,z,.34,.122,.34);
    const brace=new T.BoxGeometry(1.06,.109,.113).rotateZ(x>0?-.54:.54);
    put(paint,jade,brace,x-Math.sign(x)*.51,3.49,z);
  }
  const bronze=new T.MeshStandardMaterial({vertexColors:true,metalness:.49,roughness:.32});
  for(let [x,z,y] of [[.45,-2.41,3.43],[-4.78,-2.41,3.48],[5.72,-2.41,3.48],[-2.55,1.96,3.56],[3.45,1.96,3.56]]){
    pipe(paint,cord,[x,4.21,z],[x,y+.18,z],.014,6);
    lathe(bronze,0x604739,x,y,z,[[.253,0],[.256,.023],[.221,.104],[.147,.161],[.065,.182],[.05,.243],[0,.248]],16);
    lathe(bronze,0xe0a158,x,y,z,[[.25,-.009],[.259,.002],[.255,.015]],16);
    lathe(lamp,cream,x,y,z,[[0,-.053],[.088,-.044],[.127,-.009],[.252,0]],16);
    shine(x,y-.027,z+.22,1.16,.52,0xf79935);
  }
  for(let [x,z] of [[-1.84,-2.46],[3.45,-2.46],[.45,2.67]]){
    const y=3.44;
    pipe(ceramic,cream,[x,y,z],[x,4.21,z],.027);
    lathe(ceramic,cream,x,y,z,[[.097,-.082],[.149,-.045],[.169,.01],[.144,.075],[.08,.089],[.069,.194],[0,.207]],16);
    lathe(bronze,0xb68759,x,y,z,[[.138,-.056],[.156,-.042],[.159,-.027]],16);
    lathe(lamp,cream,x,y,z,[[0,-.108],[.1,-.09],[.133,-.059]],16);
    shine(x,y-.105,z+.128,.77,.37,0xe79c4c);
    const fan=new T.Group();fan.position.set(x,y+.023,z);object.add(fan);fans.push(fan);
    const blades=batch(fan);
    // Twisted aerofoil with a wide rounded end and a narrow root.
    for(let a of [0,2.094,4.189]){
      const foil=new T.LatheGeometry([[.046,.077],[.058,.27],[.102,.71],[.094,.783],[.068,.823],[0,.845]].map(v=>new T.Vector2(...v)),8);
      foil.rotateZ(-Math.PI/2).scale(1,.16,1).rotateX(.18).rotateY(a);
      blades.put(ceramic,cream,foil);
    }
    blades.finish();
  }
  const cloth=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.92,vertexColors:true});
  const colors=[0xd05b45,0xf9b948,0x44aca6,0xffdb98,0xb84130,0x54a598];
  function strand(start,end,z,sag,flags){
    const count=flags?12:14;
    const point=t=>[start+(end-start)*t,3.92-4*sag*t*(1-t),z+.19*Math.sin(t*Math.PI)];
    let from=point(0);
    for(let i=1;i<=count;i++){
      const t=i/count, to=point(t);
      pipe(paint,cord,from,to,.012,4);
      const [x,y,d]=point(t-.5/count);
      if(flags){
        const l=point(t-.88/count),r=point(t-.12/count),b=[x+.045*Math.sin(i),y-.243-.04*Math.cos(i*14),d+.068*Math.sin(i*13)];
        const flag=new T.BufferGeometry();
        flag.setAttribute('position',new T.Float32BufferAttribute([...r,...l,...b],3));
        flag.setAttribute('uv',new T.Float32BufferAttribute([1,1,0,1,.5,0],2));
        flag.computeVertexNormals();
        put(cloth,colors[(i+(start>0?2:0))%6],flag,0,0,0,(u,v)=>v>y-.12?1.24:.62);
      }else{
        pipe(paint,cord,[x,y+.006,d],[x,y-.059,d],.024,5);
        put(lamp,0x94693a,new T.LatheGeometry([[0,-.061],[.04,-.041],[.048,.001],[.029,.051],[0,.055]].map(v=>new T.Vector2(...v)),7),x,y-.088,d);
        shine(x,y-.088,d+.042,.503,.492,0xf99028);
      }
      from=to;
    }
  }
  for(let start of [-5.55,.45]){
    strand(start,start+6,-1.39,.272,true);
    strand(start,start+6,.73,.47,false);
    strand(start,start+6,3.79,.36,false);
  }
}
