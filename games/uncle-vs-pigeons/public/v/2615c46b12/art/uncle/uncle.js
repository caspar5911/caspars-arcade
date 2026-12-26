import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const url = name => new URL(name, import.meta.url).href
export async function makeUncle() {
  const loader = new T.TextureLoader()
  async function maps(name) {
    const [map, normalMap, roughnessMap] = await Promise.all(['c','n','r'].map(async type => {
      const t = await loader.loadAsync(url(name + type + '.webp'))
      if (type === 'c') t.colorSpace = T.SRGBColorSpace
      t.flipY = false
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.anisotropy = 4
      return t
    }))
    return [name, {map,normalMap,roughnessMap}]
  }
  const [{scene:object}, ...entries] = await Promise.all([
    new GLTFLoader().loadAsync(url('uncle.glb')),
    ...['rib','skin','check','lock'].map(maps)
  ])
  const surfaces = Object.fromEntries(entries)
  const bones = {}
  object.traverse(o => {
    if (o.isBone) bones[o.name] = o
    if (!o.isSkinnedMesh) return
    const mat = o.material
    const name = mat.name
    if(name === 'check' || name === 'rib') mat.side = T.DoubleSide
    if (surfaces[name]) {
      Object.assign(mat, surfaces[name])
      mat.roughness = 1
      mat.normalScale.setScalar(({skin:.52,rib:.61,check:.62,lock:.75})[name])
    } else mat.roughness = .29
    o.castShadow = o.receiveShadow = true
    o.frustumCulled = false
  })
  const hand = new T.Object3D()
  hand.name = 'RightPalm'
  hand.position.set(.049,-.086,.032)
  bones.handR.add(hand)
  return animate(object,bones,hand)
}

// Poses are evaluated in seconds. The arm arcs and ankle targets are in
// character space so they remain independent of the caller's world transform.
const V = T.Vector3, Q = T.Quaternion
const {sin,cos,PI,max,min} = Math, rad=PI/180
const clamp = T.MathUtils.clamp
const turn=(x,y,z,order='YXZ')=>new Q().setFromEuler(new T.Euler(x*rad,y*rad,z*rad,order))
const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
const unit=(x,y,z)=>new V(x,y,z).normalize()
const down=unit(0,-1,0)
const release=.54
// Cubic, time-aware Hermite tangents. End keys settle to a complete stop.
function sample(keys,t) {
  let j=1
  while(j<keys.length-1&&t>keys[j][0]) j++
  const a=keys[j-1], b=keys[j], p=keys[j-2]||b, n=keys[j+1]||a
  const d=b[0]-a[0], u=clamp((t-a[0])/d,0,1)
  return a.slice(1).map((v,i)=>{
    i++
    const l=p===b?0:(b[i]-p[i])*d/(b[0]-p[0])
    const r=a===n?0:(n[i]-a[i])*d/(n[0]-a[0])
    return v+(b[i]-v)*u*u*(3-2*u)+u*(1-u)*((1-u)*l-u*r)
  })
}
// time, upper pitch/splay, forearm pitch/splay, wrist flick, finger curl
const cast=[
 [0, 8,38, 43,5, -5,.58],
 [.14, 0,57, 87,25, -10,.72],
 [.29, -24,74, 170,18, 3,.74],
 [.4, -25,78, 211,5, 9,.74],
 [.47, 51,58, 165,7, 20,.69],
 [.54, 82,10, 105,-6, 22,.015],
 [.63, 62,-16, 51,-22, 20,.03],
 [.73, 48,-2, 62,-12, 7,.23],
 [.92, 8,38, 43,5, -5,.58]
]
const counter=[
 [0, 4,38, 27,0,0,.92],
 [.18, 40,36, 75,0,0,.31],
 [.35, 60,27, 83,-11,0,.1],
 [.48, 11,59, 46,13,0,.5],
 [.56, -24,53, 3,14,0,1],
 [.70, -41,37, -7,6,0,1],
 [.92, 4,38, 27,0,0,.92]
]
// time, torso turn, lean, roll, hips x, crouch, open jaw
const weight=[
 [0,0,2,0,0,.01,.32],[.18,-18,-1,4,-.042,.041,.22],
 [.35,-46,-11,9,-.072,.059,.12],[.42,-37,-9,6,-.058,.038,.54],
 [.54,35,8,-2,.047,.022,1],[.64,44,16,-6,.071,.066,1],
 [.735,36,14,-3,.054,.048,.8],[.92,0,2,0,0,.01,.32]
]
function animate(object,b,hand) {
  const home={}
  for (const [key,bone] of Object.entries(b)) home[key]=bone.position.clone()
  let action='idle',time=0,goal=null,transition=null
  const limbs=['R','L'].map((k,i)=>{
    const s=i*2-1
    const from=key=>new Q().setFromUnitVectors(home[key+k].clone().normalize(),down)
    return {k,s,upper:from('elbow'),lower:from('hand'),thigh:home['shin'+k].clone(),shin:home['foot'+k].clone()}
  })
  function arm(limb,root,angles) {
    const {k,s,upper,lower}=limb
    const [a,d,e,h,f,c]=angles
    const humerus=turn(-a,0,s*d,'XYZ').multiply(upper)
    const forearm=turn(-e,0,s*h,'XYZ').multiply(lower)
    b['arm'+k].quaternion.copy(root).invert().multiply(humerus)
    b['shoulder'+k].quaternion.identity().slerp(b['arm'+k].quaternion,.43)
    b['elbow'+k].quaternion.copy(humerus).invert().multiply(forearm)
    b['crease'+k].quaternion.identity().slerp(b['elbow'+k].quaternion,.5)
    b['hand'+k].scale.setScalar(1.045+.057*(1-c))
    b['hand'+k].rotation.set((f-6)*rad,0,-s*rad*(5+6*c))
    for(let j=0;j<4;j++) {
      const fan=(1.5-j)*(1-c)*11
      b['finger'+j+k].rotation.set(-fan*rad,0,-s*(1.23+j*.073)*c)
      b['tip'+j+k].rotation.z=-s*1.49*c
    }
    b['thumb'+k].rotation.set(.87*c-.60*(1-c)**3,s*.18*c,-s*.15*c)
  }
  function leg(limb,shift,up,tilt) {
    const {k,s,thigh,shin}=limb
    const v=thigh.clone().add(shin).sub(shift)
    v.y+=up
    v.z+=up*.32
    const a=thigh.length(),c=shin.length(),d=min(a+c-.0001,v.length())
    const axis=v.normalize()
    const bend=new V(s*.37,0,1)
    bend.addScaledVector(axis,-axis.dot(bend)).normalize()
    const h=(a*a+d*d-c*c)/(2*d)
    const top=axis.clone().multiplyScalar(h).addScaledVector(bend,Math.sqrt(max(0,a*a-h*h)))
    const lower=axis.multiplyScalar(d).sub(top)
    const q1=new Q().setFromUnitVectors(thigh.clone().normalize(),top.normalize())
    const q2=new Q().setFromUnitVectors(shin.clone().normalize(),lower.normalize())
    b['thigh'+k].quaternion.copy(q1)
    b['shin'+k].quaternion.copy(q1).invert().multiply(q2)
    b['foot'+k].quaternion.copy(q2).invert().multiply(turn(tilt,0,0))
  }
  function pose(t) {
    const cycle=t*PI, breath=sin(cycle*(action==='rage'?1:.83))
    let shift=0,dip=.011-.006*breath,lean=2-1.4*breath,yaw=0,roll=0
    let nod=1.4*sin(2*cycle),glance=16*sin(1.41*t)+6*sin(3.1*t),grin=0
    let talk=.46+.09*sin(14*t)+.125*sin(5*t),lift=0,lag=0,stamp=0
    let blink=max(0,cos(2.41*t+2.1))**154
    let right=[8+3*breath,38,43+6*breath,5,-5,.58]
    let left=[4,38,27+3*breath,0,0,.92]
    if(action==='throw') {
      right=sample(cast,t);left=sample(counter,t)
      ;[yaw,lean,roll,shift,dip,talk]=sample(weight,t)
      glance=-13*sin(t*PI/.92);nod=-2*sin((t-.28)*8)
      lag=sin((t-.49)*25)*Math.exp(-Math.abs(t-.57)*5)
      blink=0
    }else if(action==='rage') {
      const shake=sin(6*cycle),beat=(t+.16)%1
      stamp=.152*ease(0,.31,beat)*(1-ease(.31,.46,beat))
      const impact=(beat+.54)%1
      lag=sin(impact*32)*Math.exp(-impact*6)*(1-ease(.75,1,impact))
      shift=.075*stamp/.152-.019*lag
      dip=.025+.048*lag+.009*shake
      lean=8+5*shake+6*lag
      roll=4*sin(2*cycle);yaw=9*sin(4*cycle)
      nod=4+5*sin(6*cycle-.7);glance=-13*sin(4*cycle)
      right=[50+16*shake,46+6*shake,141+22*shake,9,-14,1]
      left=[-19+10*shake,47,62-22*shake,-9,2,.99]
      talk=.82+.16*sin(4*cycle);lift=.2*shake
      blink=0
    }else if(action==='happy') {
      const pulse=sin(5*cycle),f=ease(0,.16,t)*(1-ease(1.25,1.62,t))
      grin=f;lag=f*sin(5*cycle-1.35)
      dip=.013+f*(.021+.018*pulse)
      lean=2+f*(-8+8*pulse);nod=f*(-10+7*sin(5*cycle-.5))
      roll=4*f*sin(2*cycle);glance=0
      talk=.32+f*(.29+.35*pulse);blink=f;lift=1.1*f
      right=[8+f*(18+5*pulse),38-f*9,43+f*39,5-f*43,-3,.64]
      left=[4+f*14,38-f*10,27+f*44,-f*36,0,.58]
    }
    const shiftVec=new V(shift,-dip,0)
    b.hips.position.copy(home.hips).add(shiftVec)
    b.spine.quaternion.copy(turn(lean*.6,yaw*.53,roll*.59))
    b.chest.quaternion.copy(turn(lean*.4,yaw*.47,roll*.41))
    const torso=b.spine.quaternion.clone().multiply(b.chest.quaternion)
    const bounce = action === 'idle' ? .005*breath : .016*lag
    b.gut.position.copy(home.gut).add(new V(-.012*lag,bounce,.007*breath-.009*lag))
    b.gut.scale.set(1+.012*breath,1+.012*lag,1+.023*breath)
    arm(limbs[0],torso,right);arm(limbs[1],torso,left)
    leg(limbs[0],shiftVec,stamp,stamp*121);leg(limbs[1],shiftVec,0,0)
    let pitch=0,pan=0
    if(goal){
      b.head.updateWorldMatrix(true,false)
      const p=object.worldToLocal(goal.clone()).sub(object.worldToLocal(b.head.getWorldPosition(new V())))
      p.y-=.22
      pan=clamp(Math.atan2(p.x,p.z)/rad,-63,63)
      pitch=clamp(-Math.atan2(p.y,Math.hypot(p.x,p.z))/rad,-34,35)
      glance=.76*pan
    }
    const neckPan=clamp(glance-yaw*.99,-52,52)
    b.head.quaternion.copy(turn(.73*pitch+nod-lean*.66,neckPan,-roll*.68))
    b.jaw.rotation.x=rad*(clamp(talk,0,1)*20-16)
    for(const {s,k} of limbs) {
      const brow=b['brow'+k],eye=b['eye'+k],lid=b['lid'+k]
      brow.position.copy(home['brow'+k])
      brow.position.y+=.011*lift+.002*sin(4*cycle+s)-.003*blink
      brow.rotation.z=-s*(.53*grin+.045*sin(2*cycle))
      const cheek=b['cheek'+k]
      cheek.position.copy(home['cheek'+k])
      cheek.position.y+=.012*lag+.014*grin+.003*sin(5*cycle+s)
      const smile=b['smile'+k],squint=b['squint'+k]
      smile.position.copy(home['smile'+k]).add(new V(s*.018*grin,.044*grin,0))
      squint.position.copy(home['squint'+k])
      squint.position.z-=.09*(1-ease(.54,.86,blink))
      const squash=1-.97*blink
      lid.position.copy(home['lid'+k])
      lid.position.z-=.07*blink
      lid.scale.y=squash
      eye.scale.y=squash
      eye.position.copy(home['eye'+k])
      const aim=(goal?pan:glance)*.0056
      eye.rotation.set(pitch*.004,aim,0,'YXZ')
      eye.position.z+=.0014-.071*blink+.004*Math.abs(aim)
    }
    if (transition) {
      const amount=ease(0,.12,t)
      for (const [bone,p,q,scale] of transition) {
        bone.position.lerp(p,1-amount)
        bone.quaternion.slerp(q,1-amount)
        bone.scale.lerp(scale,1-amount)
      }
      if (amount===1) transition=null
    }
  }
  const api={object,hand,onRelease:null,
    play(name){
      if(!['idle','throw','rage','happy'].includes(name))return
      transition=action===name ? null : Object.values(b).map(bone=>[
        bone,bone.position.clone(),bone.quaternion.clone(),bone.scale.clone()
      ])
      action=name;time=0;pose(0)
    },
    lookAt(v){goal=v||null;pose(time)},
    update(dt) {
      const end=time+max(0,dt)
      if(action==='throw'&&time<release&&end>=release){
        time=release;pose(time);hand.updateWorldMatrix(true,false)
        api.onRelease?.()
        if(action!=='throw'||time!==release)return
      }
      time=end
      if(action==='rage'&&time>=2){time%=2;transition=null}
      const duration = action === 'throw' ? .92 : action === 'happy' ? 1.62 : Infinity
      if(time>=duration){time-=duration;action='idle';transition=null}
      pose(time)
    }
  }
  api.play('idle')
  return api
}
