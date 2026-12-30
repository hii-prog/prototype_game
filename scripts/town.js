import * as T from '../assets/three.module.min.js';
import {halo} from './jelly.js';

const cream=0xfff5de, berry=0xff5083, mint=0x39dbbc, candy=[berry,0xffab2e,0x7f61e9,mint];
const shared=new Map();
function paint(color,lit=false){
  const key=color+':'+lit;
  if(!shared.has(key)){
    const mat=lit?new T.MeshBasicMaterial({color}):new T.MeshPhongMaterial({color,shininess:45,specular:0x424242});
    shared.set(key,mat);
  }
  return shared.get(key);
}
const stripe=new T.CylinderGeometry(.232,.336,.245,16);
const ball=new T.SphereGeometry(.5,18,12);
const doughnut=new T.TorusGeometry(.37,.19,10,24);
const wafer=new T.CylinderGeometry(.5,.5,1,24);
const flag=new T.ConeGeometry(.73,.65,4);
const pool = halo(0xff8731,4,.78);
const glow = new T.Sprite(new T.SpriteMaterial({
  map:pool.material.map,color:0xff952a,transparent:true,opacity:.65,blending:T.AdditiveBlending,depthWrite:false
}));
const spiralMat=new Map();

function lollipop(color){
  if(spiralMat.has(color))return spiralMat.get(color);
  const c=document.createElement('canvas');c.width=c.height=128;
  const g=c.getContext('2d');g.fillStyle='#fff5ea';g.fillRect(0,0,128,128);
  g.lineWidth=12;g.strokeStyle='#'+color.toString(16);g.beginPath();
  for(let i=0;i<200;i++){
    const a=i*.09;g.lineTo(64+Math.cos(a)*a*4,64+Math.sin(a)*a*4);
  }
  g.stroke();
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshPhongMaterial({map});
  spiralMat.set(color,mat);
  return mat;
}
export function decorate(group,parts,kind,s,stage,geo,idx){
  const night=stage==='ring', sweet=stage==='plaza';
  const tone=candy[idx%4], dark=night?0x191633:0x5c4853;
  function add(shape,color,x,y,z,w,h,d,lit=false){
    const obj=new T.Mesh(shape,typeof color==='number'?paint(color,lit):color);
    obj.position.set(x*s,y*s,z*s);obj.scale.set(w*s,h*s,d*s);
    obj.castShadow=!lit;group.add(obj);return obj;
  }
  const box=(...p)=>add(geo.box,...p);
  const orb=(x,y,z,d,c,lit=false)=>add(ball,c,x,y,z,d,d,d,lit);
  function shine(size){
    const spot=pool.clone();
    spot.position.y=.02;spot.scale.setScalar(s*size);group.add(spot);
  }
  if(sweet&&['cone','bollard','person','bush','tree','planter','bench','lamp'].includes(kind)){
    group.clear();
    if(kind==='tree'||kind==='lamp'){
      box(cream,0,.82,0,.12,1.64,.12);
      add(wafer,lollipop(tone),0,1.8,0,1.28,.24,1.28).rotation.x=1.08;
      orb(-.21,1.2,0,.36,mint);orb(.21,1.2,0,.36,mint);
      group.rotation.y=0;
    }else if(kind==='bench'||kind==='planter'){
      add(wafer,0xc87842,0,.24,0,1,.4,1);
      for(let i=0;i<3;i++) add(wafer,i===1?cream:tone,0,.43+i*.18,0,1.12,.2,1.12);
      orb(0,.98,0,.44,berry);
    }else if(kind==='cone'||kind==='person'){
      add(doughnut,tone,0,.62,0,1.12,1.12,1.12).rotation.x=-.55;
      for(let i=0;i<7;i++){
        const a=i*.9;
        box(i%2?cream:0xffdb43,.41*Math.cos(a),.71+.35*Math.sin(a),.15-.21*Math.sin(a),.08,.16,.06).rotation.z=i;
      }
    }else{
      add(wafer,tone,0,.32,0,1,.48,1);
      for(let j=0;j<3;j++)orb(0,.64+.22*j,0,.94-.22*j,cream);
      orb(0,1.38,0,.35,0xff2346);
    }
    return;
  }
  for(const [index,{mesh,role}] of parts.entries()){
    let color=night?0x434077:sweet?0xf5ab6c:0xfff8e9;
    if(role==='detail')color=dark;
    if(role==='roof')color=night?0x29336a:sweet?tone:0xf0e3ce;
    if(role==='facade')color=night?0x453266:sweet?0xffbc82:0xf9ead9;
    if(role==='trunk')color=0x945536;
    if(role==='canopy')color=night?0x12625f:0x82cc7a;
    if(kind==='bench'&&role!=='detail')color=0xd48345;
    if(kind==='bollard')color=index===1?0xffdd82:0x48485c;
    if(kind==='cone')color=0xff591e;
    if(kind==='car'||kind==='van')color=role==='detail'?dark:role==='roof'?0x6bcbd4:night?0x6567a8:sweet?tone:cream;
    if(role==='drop'||role==='dropcap')color=role==='drop'?mint:0xffee9b;
    mesh.material=paint(color,night&&(role==='drop'||(kind==='bollard'&&index===1)));
  }
  if(kind==='cone')add(stripe,cream,0,.86,0,.76,1.15,.76);
  if(kind==='lamp'||kind==='garland'){
    group.clear();
    const span=kind==='garland'?4.7:0;
    for(const side of span?[-1,1]:[0])box(dark,span*.5*side,1.18,0,.1,2.36,.1);
    if(span)box(dark,0,2.3,0,span,.05,.05);
    for(let j=span?-2:0;j<=(span?2:0);j++){
      const y=2.06+(span?Math.abs(j)*.083:0);
      add(ball,j%2?0xff4f25:0xffc870,j,y,0,.63,.8,.63,true);
      if(night){
        const bulb=glow.clone();bulb.scale.setScalar(2.6*s);
        bulb.position.set(j*s,y*s,.3*s);group.add(bulb);
        orb(j,y,.3,.2,0xfff5c9,true);
      }
      for(const sign of [-1,1])box(dark,j,y+sign*.33,0,.3,.09,.3);
    }
    if(night)shine(6);
  }
  if(!['kiosk','tower','twin','house','midrise','landmark'].includes(kind))return;
  const height=kind==='kiosk'?1.4:kind==='house'?2:kind==='midrise'?2.2:kind==='landmark'?3.6:2.6;
  for(let y=.6;y<height-.1;y+=.68){
    for(const x of [-.38,0,.38]){
      box(night?0xffb85e:0x7496a4,x,y,.64,.24,.35,.04,night);
    }
  }
  if(sweet){
    add(wafer,cream,0,height,0,1.65,.27,1.65);
    for(let j=0;j<7;j++)orb(Math.cos(j*.9)*.58,height+.2,Math.sin(j*.9)*.58,.41,cream);
    orb(0,height+.47,0,.72,tone);
    for(let j=-2;j<=2;j++)box(j%2?cream:tone,j*.28,1.13,.79,.28,.13,.55).rotation.x=.25;
  }else if(night){
    add(flag,0x242858,0,height+.28,0,1.68,.95,1.68).rotation.y=Math.PI/4;
    shine(3.3);
  }else{
    box(0x7ad9be,0,1.04,.76,1.3,.13,.41).rotation.x=.3;
  }
}

export function paving(ctx,stage,width){
  const night=stage==='ring',sweet=stage==='plaza';
  ctx.save();
  const scale=width/132;
  ctx.translate(width/2,width/2);
  ctx.scale(scale,scale);
  if(night||sweet){
    ctx.fillStyle=night?'#242348':'#ffe9bf';
    ctx.fillRect(-66,-66,132,132);
    function road(w,c){
      ctx.lineWidth=w;ctx.strokeStyle=c;
      ctx.beginPath();
      for(const r of night?[25,44]:[34]){
        ctx.moveTo(r,0);ctx.arc(0,0,r,0,Math.PI*2);
      }
      ctx.moveTo(-66,0);ctx.lineTo(66,0);ctx.moveTo(0,-66);ctx.lineTo(0,66);ctx.stroke();
    }
    road(11,night?'#474777':'#fff9ee');road(10.4,night?'#151937':'#ffa8ab');
    ctx.setLineDash([1.2,1]);road(.15,night?'#8584a6':'white');ctx.setLineDash([]);
  }
  for(let i=0;i<4;i++){
    ctx.rotate(Math.PI/2);
    ctx.fillStyle=night?'#8c8fae':'#fff9ed';
    for(let j=-3;j<=3;j++)ctx.fillRect(j*.7,8.8,.36,1.55);
  }
  ctx.fillStyle=night?'#303363':sweet?'#ffdad2':'#efe6dd';
  ctx.beginPath();ctx.arc(0,0,8.5,0,Math.PI*2);ctx.fill();
  for(const r of [8.28,8.52]){
    ctx.strokeStyle=night?'#59e9ff':sweet?'#fffdf0':'#86ccc6';
    ctx.lineWidth=.08;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
  }
  if(sweet){
    ctx.lineWidth=.28;ctx.lineCap='round';
    for(let i=0;i<56;i++){
      ctx.rotate(Math.PI/28);
      ctx.strokeStyle=i%2?'#ff90a7':'#fffdf9';
      ctx.beginPath();ctx.moveTo(7.73,0);ctx.lineTo(8,.42);ctx.stroke();
    }
  }
  if(night){
    for(let x=-65;x<66;x+=2.5)for(let z=-65;z<66;z+=2.5){
      ctx.fillStyle='rgba(4,10,57,'+Math.random()*.16+')';
      ctx.fillRect(x,z,2.46,2.46);
    }
    for(const x of [-4.8,4.8])for(const z of [-6.5,6.5]){
      const tint=ctx.createRadialGradient(x,z,0,x,z,3);
      tint.addColorStop(0,'#ff865f80');tint.addColorStop(1,'#ff863300');
      ctx.fillStyle=tint;ctx.fillRect(x-3,z-3,6,6);
    }
  }
  if(night||sweet){
    for(let x=-66;x<66;x+=1.5)for(let z=-66;z<66;z+=1.5){
      ctx.fillStyle='rgba(255,255,255,'+Math.random()*.055+')';
      ctx.fillRect(x,z,1.46,1.46);
    }
  }
  ctx.restore();
}

// Only swap materials for scenery between the camera and the player's face.
// Clones are reused across every building with the same finish.
const ghostMaterials=new WeakMap();
export function revealPlayer(objects,player,camera){
  if(!player?.alive)return;
  const r=player.effectiveRadius;
  const distance=camera.position.z-player.z;
  if(distance<=0)return;
  for(const o of objects){
    if(o.size<1.05||o.isDrop)continue;
    const dz=o.z-player.z;
    const sightX=player.x+(camera.position.x-player.x)*dz/distance;
    const height=o.size*(o.kind==='tower'||o.kind==='landmark'?4.5:2.8);
    const sightY=.55*r+(camera.position.y-.55*r)*dz/distance;
    const blocking=!o.swallowing && dz>0 && dz<distance && sightY<height+r*.68 &&
      Math.abs(o.x-sightX)<o.size*.8+r*.83;
    if(blocking===!!o.faded)continue;
    o.faded=blocking;
    for(const part of o.group.children){
      if(blocking){
        const src=part.material;
        if(src.transparent)continue;
        if(!ghostMaterials.has(src)){
          const mat=src.clone();
          mat.transparent=true;
          mat.opacity=.16;
          mat.depthWrite=false;
          ghostMaterials.set(src,mat);
        }
        part.userData.solid=src;
        part.material=ghostMaterials.get(src);
      }else if(part.userData.solid){
        part.material=part.userData.solid;
      }
    }
  }
}
