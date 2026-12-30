import * as T from '../assets/three.module.min.js';

export const COLORS = ['#00acff','#ff4168','#ac52fc','#ffae00'];
const flavors = [
  [0x007af9,0x27fff7], [0xf52669,0xffad6c], [0x8228fa,0xff91ff], [0xf68600,0xffff52]
];
const profile = [[0,0],[.65,.015],[.86,.04],[.97,.11],[1,.22],[.95,.56],[.8,.89],[.55,1.14],[.28,1.25],[0,1.29]];
const jellyGeo = new T.LatheGeometry(new T.SplineCurve(profile.map(v=>new T.Vector2(...v))).getPoints(30),48);
const flat = new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
const rim = new T.RingGeometry(1.07,1.11,72).rotateX(-Math.PI/2);
const uniforms = {
  vertexShader:`
    varying vec3 n, local;
    uniform float t, kick;
    uniform vec2 flow;
    void main(){
      vec3 p = position;
      float a = atan(p.z,p.x+0.00001);
      float base = 1.-smoothstep(.1,.86,p.y);
      float wave = sin(5.*a+4.*t)+.5*cos(3.*a-5.*t);
      p.xz *= 1.+base*(.044+.045*kick)*wave;
      p.y += .035*wave*base*p.y;
      local = p;
      p.xz += flow * (p.y-.38) * .18;
      p.xz += flow * dot(flow,p.xz)*.105;
      n=normalize(normalMatrix * normal);
      gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
  fragmentShader:`
    varying vec3 n, local;
    uniform vec3 jam,light;
    uniform vec2 flow;
    uniform float t,kick,blink,night,danger;
    float oval(vec2 p,vec2 r){
      float d=length(p/r);
      return 1.-smoothstep(.92,1.04,d);
    }
    void main(){
      vec3 N=normalize(n);
      vec2 uv=vec2(local.x,(local.y-.46)*.69-local.z*.72);
      float side=clamp(1.-N.z,0.,1.);
      float jelly=clamp(.055+.14*N.y+.32*pow(side,2.)+.72*pow(1.-clamp(local.y*.92,0.,1.),2.),0.,1.);
      vec3 col=mix(jam,light,jelly*.85);
      col *= (.80+.16*N.y-.36*night);
      col += light*(1.-smoothstep(.24,.67,local.y))*(.52+.23*night);
      col += vec3(.55,.75,.98)*.33*pow(max(0.,N.y),6.);
      col+=light*(.16*pow(1.-abs(N.y),4.)+.52*pow(side,2.));
      col+=vec3(.98)*pow(side,4.)+light*pow(1.-smoothstep(.05,.28,local.y),2.);
      vec2 q=uv-vec2(-.47,.46);
      q=mat2(.85,-.52,.52,.85)*q;
      float shine=oval(q,vec2(.255,.077))+.95*oval(uv-vec2(-.74,.23),vec2(.047,.04));
      shine+=oval(uv-vec2(.39,.58),vec2(.08,.035))*.95;
      col+=vec3(.9)*shine+.25*pow(max(0.,dot(N,normalize(vec3(-.5,.6,.75)))),12.);
      vec2 tile=uv*12.;
      float stars=fract(sin(dot(floor(tile),vec2(21.31,75.71)))*441.7);
      col+=vec3(.95)*(.22+.7*night)*step(.8,stars)*oval(fract(tile)-.5,vec2(.14))*abs(sin(t*2.+stars*30.));
      // The cheeks track the direction of motion while keeping the face readable.
      vec2 f=uv-vec2(flow.x*.21,-.12-flow.y*.1);
      vec2 eye=vec2(abs(f.x)-.32,f.y-.07);
      col=mix(col,vec3(1.,.22,.44),oval(eye+vec2(-.097,.17),vec2(.108,.056))*.74);
      eye.y+=danger*eye.x*.54;
      float lid=1.-blink*.87;
      col=mix(col,vec3(.018,.012,.042),oval(eye,vec2(.089,.128*lid)));
      col+=vec3(1.)*oval(eye-vec2(.016,.04),vec2(.035))*(1.-blink);
      vec2 m=f+vec2(0.,.084+.084*kick);
      m.y-=(1.-kick)*min(m.x*m.x*1.9,.13);
      vec2 r=vec2(.156+.152*kick,.092+.16*kick);
      float mouth=oval(m,r);
      col=mix(col,vec3(.065,.008,.055),mouth);
      col=mix(col,vec3(.99,.11,.26),oval(m+vec2(0.,r.y),r*vec2(.78,.63))*mouth);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
};

function stamp(type) {
  const c=document.createElement('canvas');
  c.width=c.height=128;
  const ctx=c.getContext('2d');
  const grad=ctx.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'white');
  grad.addColorStop(type==='goo'?.64:.36,type==='goo'?'#ffffffd9':'#ffffff99');
  if(type==='goo')grad.addColorStop(.78,'#ffffff7c');
  grad.addColorStop(1,'#fff0');
  ctx.fillStyle=grad;
  ctx.fillRect(0,0,128,128);
  return new T.CanvasTexture(c);
}
const glowTex=stamp('light'),goo=stamp('goo');
export function halo(color,width,opacity=.7,lit=true){
  const mesh=new T.Mesh(flat,new T.MeshBasicMaterial({map:glowTex,color,transparent:true,depthWrite:false,
    blending:lit?T.AdditiveBlending:T.NormalBlending,opacity}));
  mesh.scale.setScalar(width);
  mesh.position.y=.024;
  return mesh;
}

export function createJelly(group,i,night){
  const values = {jam:new T.Color(flavors[i][0]),light:new T.Color(flavors[i][1]),flow:new T.Vector2(),
    t:i,kick:0,blink:0,night:Number(night),danger:0};
  const uniformsByName=Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]));
  const body=new T.Mesh(jellyGeo,new T.ShaderMaterial({...uniforms, uniforms:uniformsByName}));
  const ring=new T.Mesh(rim,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:i?0:1}));
  ring.position.y=.044;
  const shade=halo(night?COLORS[i]:0x46204e,night?3.95:2.75,night?.88:.45,night);
  group.add(body,ring,shade);
  let velocity=0, height=1, previousSpeed=0;
  return function animate(e,time,dt,state){
    const u=uniformsByName;
    const speed=Math.min(1,Math.hypot(e.vx,e.vz)/14);
    const recoil=Math.max(0,previousSpeed-speed);
    previousSpeed=speed;
    const impact=e.bite||0;
    e.bite=Math.max(0,impact-dt*3.25);
    velocity+=((1-speed*.09-height)*196-velocity*11)*dt-recoil*2.2;
    height=Math.max(.7,Math.min(1.24,height+velocity*dt));
    const stretch=height+Math.sin(4.6*time+i)*.024+Math.sin(impact*6.28)*.095;
    body.scale.set(1/Math.sqrt(stretch),stretch,1/Math.sqrt(stretch));
    u.t.value=time+i;
    u.flow.value.x+=(Math.tanh(e.vx/11)-u.flow.value.x)*Math.min(1,dt*12);
    u.flow.value.y+=(Math.tanh(e.vz/11)-u.flow.value.y)*Math.min(1,dt*12);
    u.kick.value=Math.sin(impact*Math.PI*.76);
    u.blink.value=Math.max(0,1-Math.abs(((time+i*.81)%3.2)-2.8)*14);
    u.danger.value=state===-1?1:0;
    if(i){
      ring.material.color.set(state===-1?0xff2146:0x36efb9);
      ring.material.opacity=state===0?0:.85;
      ring.scale.setScalar(state<0?1.1+.08*Math.sin(time*9):1);
    }
    const air=Math.max(0,(e.y||0)-(e.groundY||0));
    const invScale=Math.max(.1,group.scale.y||1);
    shade.position.y=.024-air/invScale;
    shade.scale.setScalar((night?3.95:2.75)*Math.max(.45,1-air*.07));
  };
}

// A single draw call for the four fading trails. No objects allocated per droplet.
export function trails(scene){
  const capacity=420;
  const mat=new T.MeshBasicMaterial({map:goo,transparent:true,depthWrite:false});
  const mesh=new T.InstancedMesh(flat,mat,capacity);
  const drops=Array.from({length:capacity},()=>({life:0}));
  const tmp=new T.Object3D(), palette=COLORS.map(c=>new T.Color(c));
  let cursor=0;
  mesh.frustumCulled=false;
  mesh.renderOrder=-1;
  scene.add(mesh);
  return {
    reset(night){
      for(const d of drops)d.life=0;
      mat.blending=night?T.AdditiveBlending:T.NormalBlending;
      mat.opacity=night?.205:.29;
      mesh.count=0;
    },
    tick(dt,entities,night){
      for(const [id,e] of entities.entries()){
        if(!e.alive||((e.y||0)-(e.groundY||0))>.35||Math.hypot(e.vx,e.vz)<2)continue;
        e.drip=(e.drip||0)-dt;
        if(e.drip>0)continue;
        e.drip=.04;
        const d=drops[cursor++%capacity];
        d.x=e.x;d.y=e.groundY||0;d.z=e.z;d.life=1;d.id=id;
        d.r=e.effectiveRadius*(.95+.14*Math.sin(cursor*3.3));
        if(cursor%3===0){
          const bead=drops[cursor++%capacity];
          bead.x=e.x+Math.cos(cursor*8)*d.r*.85;
          bead.y=d.y;
          bead.z=e.z+Math.sin(cursor*8)*d.r*.85;
          bead.r=d.r*.28;
          bead.life=.82;
          bead.id=id;
        }
      }
      mesh.count=0;
      for(const d of drops){
        if(d.life<=0)continue;
        d.life=Math.max(0,d.life-dt/(night?2.5:1.1));
        tmp.position.set(d.x,(d.y||0)+.019,d.z);
        tmp.scale.setScalar(d.r*Math.sqrt(d.life)*1.56);
        tmp.updateMatrix();
        mesh.setMatrixAt(mesh.count,tmp.matrix);
        mesh.setColorAt(mesh.count++,palette[d.id]);
      }
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
  };
}
