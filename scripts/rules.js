export const levels = {
  Easy:   { reach:1,   magnet:1.85, capture:1.25, duration:6 },
  Normal: { reach:.95, magnet:1.55, capture:1.15, duration:5 },
  Hard:   { reach:.90, magnet:1.30, capture:1.05, duration:4 }
};

export function rankOf(e,entries) {
  return entries.filter(other=>other.radius>e.radius).length;
}

// Each victim can be pulled only once per step, even in a crowd.
export function contacts(entities,dt,canHunt,ratio,grace,onEat){
  const player=entities[0];
  let nearest=null, deepest=Infinity;
  for(const a of entities){
    if(!a.alive || a.invulnTimer>0 || (a.isPlayer&&!canHunt))continue;
    let source=null, overlap=Infinity;
    for(const b of entities){
      if(!b.alive || b===a || b.effectiveRadius<=a.effectiveRadius*ratio)continue;
      const dy=Math.abs((a.y||0)-(b.y||0));
      if(dy>Math.max(1.85,(a.effectiveRadius+b.effectiveRadius)*.55))continue;
      const d=Math.hypot(a.x-b.x,a.z-b.z)/b.effectiveRadius;
      if(d<.78 && d<overlap){source=b;overlap=d}
    }
    if(!source)continue;
    if(a.isPlayer){
      nearest=source;
      deepest=overlap;
      a.pullTimer+=dt;
      a.x+=(source.x-a.x)*dt*2.6;
      a.z+=(source.z-a.z)*dt*2.6;
      if(a.pullTimer<grace)continue;
    }
    onEat(source,a);
  }
  if(!nearest)player.pullTimer=Math.max(0,player.pullTimer-dt*2.5);
  return deepest<.78;
}
