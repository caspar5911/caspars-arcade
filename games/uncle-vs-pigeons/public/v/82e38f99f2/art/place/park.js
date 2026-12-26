import * as T from 'three';
import { canvas,texture } from './surfaces.js';

// The two open ends of the market look through the linkway into the void deck.
export async function park({parts,paint,steel,lamp,leaves,shine,dry}){
  const {box,put,pipe,lathe}=parts;
  const jade=0x1d5551,cream=0xffe3b6,dark=0x2f2929,silver=0xb8b5af;
  const hedge=new T.MeshBasicMaterial({map:leaves,vertexColors:true,side:T.DoubleSide,alphaTest:.44,toneMapped:false});
  // Curl and feather the ends of every planting so oblique views never see
  // the straight sides of the source cutout.
  hedge.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',`
      float border=min(vMapUv.x,1.-vMapUv.x);
      float contour=.042+.024*sin(vMapUv.y*23.)+.009*sin(vMapUv.y*57.);
      diffuseColor.a*=smoothstep(.003,.085,border-contour);
      #include <alphatest_fragment>
    `);
  };
  const wall=new T.MeshBasicMaterial({map:await texture('deck',true),vertexColors:true,toneMapped:false});
  wall.onBeforeCompile=s=>{
      s.uniforms.dry=dry;
      s.fragmentShader='uniform float dry;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight*=mix(vec3(.68,.76,.94),vec3(1.19,.99,.82),dry);
        #include <opaque_fragment>
      `);
  };
  const grass=new T.MeshStandardMaterial({map:canvas(256,256,(g,w,h)=>{
    g.fillStyle='#547337';g.fillRect(0,0,w,h);
    for(let i=0;i<12500;i++){
      g.fillStyle=i%2?'#84984b66':'#23492966';
      g.fillRect((i*79.195)%w,(i*131.724+i*i*.421)%h,1.5,3);
    }
  }),vertexColors:true,roughness:1});
  const lawn=new T.PlaneGeometry(58,30,14,10).rotateX(-Math.PI/2);
  grass.map.wrapS=grass.map.wrapT=T.RepeatWrapping;
  const uv=lawn.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*18,uv.getY(i)*16);
  put(grass,0xa2b580,lawn,0,-.09,-10,(x,y,z)=>.47+.28*Math.sin(x*1.92+Math.cos(z*1.4))+.21*Math.cos(z*2+x));
  function bush(x,z,w,h,a,shade,flip=false){
    const g=new T.PlaneGeometry(w,h,7,2);
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const t=uv.getX(i);
      p.setZ(i,.28*Math.sin(t*3.14)+.08*Math.cos(i*5.1)-.21*(1-uv.getY(i)));
      p.setY(i,p.getY(i)-.52*Math.pow(2*t-1,4));
      if(flip)uv.setX(i,1-t);
    }
    put(hedge,0xffffff,g.rotateY(a),x,h*.5-.08,z,(u,v)=>shade*(v<.1?.39:1.06));
  }
  for(const side of [-1,1]){
    const x=.45+side*6.98;
    box(paint,0x674b37,x,.149,-.89,.89,.30,12.6);
    box(paint,0x947659,x,.303,-.89,.92,.037,12.6);
    box(paint,0x372a24,x+side*.083,.326,-.89,.81,.014,12.6);
    box(paint,0x916844,x-side*.441,.241,-.89,.032,.025,12.6);
    for(let i=0;i<6;i++){
      const z=3-i*1.79;
      bush(x+.54*side,z,3.65,1.88+.31*Math.cos(i*4),-side*1.26,.52,i%2);
      bush(x+.19*side,z-.23,2.24,1.35+.26*Math.sin(i*8),-side*.97,.84,i%3===1);
    }
    for(let i=0;i<6;i++)bush(x+.61*side,2.8-i*1.77,2.21,1.6+.2*Math.sin(15*i),-side*.35,.74,i%2===1);
    // A staggered garden and a shaded concrete apron beyond the hall.
    for(let i=0;i<5;i++)bush(side*(4.4+i*3.49),-13+.65*Math.sin(i*4),4.42,1.43+.28*Math.cos(i),-.19*side,.57,i%2);
    const dx=.45+side*10.77;
    box(paint,0x705e53,dx,-.012,-8.9,13.49,.103,3.81);
    for(let i=0;i<13;i++)box(paint,0x56473b,dx-6+i,.041,-8.91,.015,.005,3.75);
    for(let i=0;i<3;i++)box(paint,0x56473b,dx,.041,-7.42-i,13.41,.005,.022);
    put(wall,0xafaebc,new T.PlaneGeometry(8.4,2.81).rotateY(-side*.28),dx,.05+1.405,-11.19);
    box(paint,0x415458,dx,2.91,-11.19,8.6,.15,1.32,0,-side*.28);
    // Sheltered linkway. Recessed amber tubes between teal fascia and lintel.
    const cx=.45+side*9.93;
    box(paint,0x4c7671,cx,2.66,-8.63,12,.13,2.66);
    box(paint,jade,cx,2.535,-7.34,12,.184,.106);
    box(paint,0xc9a673,cx,2.472,-7.277,12,.034,.041);
    for(let k=0;k<4;k++){
      const u=.45+side*(6.13+k*2.94);
      box(paint,0xb8c6b8,u,1.277,-8.11,.165,2.57,.165);
      box(paint,jade,u,.427,-8.11,.19,.838,.19);
      box(paint,0x597577,u,2.369,-8.56,.134,.16,2.44);
      box(lamp,cream,u+side*1.32,2.348,-7.674,1.13,.049,.141);
      shine(u+side*1.32,2.321,-7.54,1.92,.5,0xb97034);
    }
    for(let i=0;i<3;i++)bush(.45+side*(8.15+i*2.64),-6.98,3.5,1.15+.15*i,-side*.21,.81,i===1);
    for(let k=0;k<2;k++){
      const xx=.45+side*(6.16+4.15*k);
      pipe(paint,jade,[xx,0,-6.845],[xx,2.81,-6.845],.034,7);
      lathe(paint,dark,xx,2.81,-6.845,[[.205,0],[.179,.093],[.029,.158],[0,.211]],12);
      lathe(lamp,cream,xx,2.81,-6.845,[[0,-.06],[.091,-.044],[.203,0]],12);
      shine(xx,2.78,-6.63,1.21,.66);
    }
  }
  // Lean two step-through bicycles in the gap next to Satay.
  const contact=new T.MeshBasicMaterial({map:canvas(128,64,(g,w,h)=>{
    g.scale(2,1);const grad=g.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,'#190f0ae0');grad.addColorStop(1,'#20120b00');
    g.fillStyle=grad;g.fillRect(0,0,64,64);
  }),transparent:true,vertexColors:true,depthWrite:false});
  function bike(x,z,a,color){
    const pt=(u,v,w=0)=>[x+u*Math.cos(a)+w*Math.sin(a),v,z-u*Math.sin(a)+w*Math.cos(a)];
    const rod=(c,p,q,r)=>pipe(paint,c,pt(...p),pt(...q),r,5);
    for(let b of [-.51,.51]){
      const center=pt(b,.391);
      put(contact,0xffffff,new T.PlaneGeometry(.92,.32).rotateX(-Math.PI/2).rotateY(a),...pt(b,.046));
      put(paint,0x26212a,new T.TorusGeometry(.307,.032,5,22).rotateY(a),...center);
      put(paint,0xc9bea2,new T.TorusGeometry(.278,.011,3,22).rotateY(a),...center);
      for(let i=0;i<5;i++){
        const s=.278*Math.sin(i*.6283),c=.278*Math.cos(i*.6283);
        rod(0x9b9282,[b+s,.391+c],[b-s,.391-c],.004);
      }
    }
    for(const [p,q] of [[[-.51,.39],[-.04,.34]],[[-.51,.39],[-.19,.734]],[[-.04,.34],[-.23,.866]],[[-.04,.34],[.397,.702]],[[-.142,.609],[.364,.814]],[[.51,.39],[.34,.94]]])rod(color,p,q,.024);
    rod(dark,[.34,.94],[.306,1.074],.019);
    rod(dark,[.306,1.074,-.24],[.306,1.074,.24],.024);
    box(paint,dark,...pt(-.23,.882),.23,.056,.162,0,a);
    put(paint,dark,new T.TorusGeometry(.085,.014,4,12).rotateY(a),...pt(-.04,.34,.05));
    rod(dark,[.034,.397,.052],[-.117,.265,.052],.019);
    box(paint,cream,...pt(-.114,.265,.102),.086,.027,.116,0,a);
    rod(0xb43423,[-.598,.695],[-.599,.761],.031);
    rod(dark,[-.619,.738],[-.191,.738],.014);
  }
  bike(-5.66,-7.94,-.46,0xeb982f);bike(-4.58,-7.63,.32,0x4caaab);
  // On the other side, a stainless returns rack with two bins and nested trays.
  const tx=7.947,tz=-6.62;
  box(paint,0x253943,tx,.8,tz,1.66,1.55,.58);
  for(let s of [-1,1]){
    box(steel,silver,tx+s*.828,.829,tz,.054,1.65,.687);
    box(paint,0x27645e,tx+s*.407,.367,tz+.311,.788,.654,.043);
    box(steel,silver,tx+s*.407,.609,tz+.342,.22,.044,.036);
  }
  for(let h of [.708,1.024,1.34,1.646])box(steel,silver,tx,h,tz+.034,1.674,.046,.77);
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    for(let k=0;k<(i+j)%3+1;k++){
      const offset=tx+(i-.5)*.76;
      box(paint,j===1?0xd39649:0x9f443a,offset,.774+j*.312+k*.046,tz+.341,.6,.032,.124);
    }
  }
  const label=canvas(512,96,(ctx,w,h)=>{
    ctx.fillStyle='#18605d';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#fff1c5';ctx.font='900 52px sans-serif';ctx.textAlign='center';ctx.fillText('TRAY RETURN',w/2,66);
    ctx.fillStyle='#ffb53d';ctx.fillRect(0,h-9,w,9);
  });
  box(paint,jade,tx,1.807,tz,1.722,.362,.684);
  put(new T.MeshBasicMaterial({map:label,vertexColors:true}),0xd3d3d3,new T.PlaneGeometry(1.706,.321),tx,1.808,tz+.345);
}
