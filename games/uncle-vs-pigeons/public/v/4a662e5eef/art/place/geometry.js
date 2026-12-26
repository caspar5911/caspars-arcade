import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const up=new T.Vector3(0,1,0);
export function batch(parent) {
  const groups=new Map();
  function put(m,c,g,x=0,y=0,z=0,shade=null){
    if(g.index)g=g.toNonIndexed();
    g.translate(x,y,z);
    const p=g.attributes.position,a=new Float32Array(p.count*3),col=new T.Color(c);
    for(let i=0;i<p.count;i++){
      const w=shade?shade(p.getX(i),p.getY(i),p.getZ(i),i):1;
      a[i*3]=col.r*w;a[i*3+1]=col.g*w;a[i*3+2]=col.b*w;
    }
    g.setAttribute('color',new T.BufferAttribute(a,3));
    if(!groups.has(m))groups.set(m,[]);
    groups.get(m).push(g);
  }
  function box(m,c,x,y,z,w,h,d,b=0,ry=0,shade=null){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new T.BoxGeometry(w,h,d);
    put(m,c,g.rotateY(ry),x,y,z,shade);
  }
  function pipe(m,c,a,b,r,n=8,r2=r){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a)),g=new T.CylinderGeometry(r2,r,v.length(),n,1,true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()));
    put(m,c,g,...a.map((k,i)=>(k+b[i])*.5));
  }
  function lathe(m,c,x,y,z,profile,n=20,shade=null,flatUV=false){
    const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n);
    if(flatUV){
      const p=g.attributes.position,r=2*Math.max(...profile.map(v=>v[0]));
      for(let i=0;i<p.count;i++)g.attributes.uv.setXY(i,p.getX(i)/r+.5,p.getZ(i)/r+.5);
    }
    // Collapse the redundant halves of quads that end at a pole.
    if(profile.some(([r])=>r===0)){
      const indices=g.index.array,tri=[];
      for(let i=0;i<indices.length;i+=3){
        let poles=0;
        for(let j=i;j<i+3;j++)poles+=Number(profile[indices[j]%profile.length][0]===0);
        if(poles<2)tri.push(indices[i],indices[i+1],indices[i+2]);
      }
      g.setIndex(tri);
    }
    put(m,c,g,x,y,z,shade);
  }
  function finish(shadow=false){
    for(let [material,parts] of groups){
      const mesh=new T.Mesh(mergeGeometries(parts),material);
      mesh.receiveShadow=true;mesh.castShadow=shadow;
      parent.add(mesh);
    }
    groups.clear();
  }
  return {put,lathe,box,pipe,finish};
}
