// Navigation uses the artwork's 1672 x 941 coordinate system.
function farmPaths(){
  const paths=[
    [27,[260,400],[400,380],[570,408],[700,465],[825,495],[956,464],[1100,410],[1320,375],[1370,390]],
    [22,[400,380],[400,342]], [22,[1320,375],[1320,344]],
    [31,[825,510],[813,414],[810,219],[900,110]],
    [54,[749,488],[905,484]],
    [27,[830,527],[763,560],[694,650],[710,705],[676,780]],
    [20,[370,710],[375,743],[529,795],[677,780],[968,780],[1120,790],[1260,768],[1270,727]]
  ];
  const cells=new Set(), step=8, stride=256;
  const key=(x,y)=>Math.round(x/step)+stride*Math.round(y/step);
  const point=k=>[(k%stride)*step,Math.floor(k/stride)*step];
  for(const [radius,...line] of paths){
    for(let i=1;i<line.length;i++){
      const [x,y]=line[i-1], dx=line[i][0]-x, dy=line[i][1]-y;
      for(let t=0;t<=1;t+=.01){
        for(let u=-radius;u<=radius;u+=4)for(let v=-radius;v<=radius;v+=4){
          if(u*u+v*v<=radius*radius)cells.add(key(x+t*dx+u,y+t*dy+v));
        }
      }
    }
  }
  function nearest(x,y){
    let best,dist=Infinity;
    for(const k of cells){
      const [a,b]=point(k), d=(x-a)**2+(y-b)**2;
      if(d<dist){best=k;dist=d}
    }
    return best;
  }
  function route(x,y,tx,ty){
    const start=nearest(x,y),end=nearest(tx,ty);
    const queue=[start],parent=new Map([[start,null]]);
    for(let i=0;i<queue.length&&!parent.has(end);i++){
      const k=queue[i];
      for(const d of [1,-1,stride,-stride,stride+1,stride-1,1-stride,-stride-1]){
        if(cells.has(k+d)&&!parent.has(k+d)){
          parent.set(k+d,k);
          queue.push(k+d);
        }
      }
    }
    const points=[];
    for(let k=end;k!=null;k=parent.get(k))points.push(point(k));
    return points.reverse();
  }
  return {route,valid:(x,y)=>cells.has(key(x,y))};
}

function createFarm(open){
  const map=$('#farm'), party=$('.party'), goal=$('#goal'), enter=$('#enterPlace');
  party.innerHTML=$('#passage .travel').innerHTML;
  const farmer=party.querySelector('.farmer'), cat=party.querySelector('.cat');
  const doors={studio:[400,352],quiz:[1312,352],words:[368,720],gallery:[1272,736]};
  const places=all('.place'), paths=farmPaths();
  const keys=new Set(), vectors={w:[0,-1],s:[0,1],a:[-1,0],d:[1,0],
    arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]};
  let x=824,y=520,cx=906,cy=526,trail=[],destination='',near='',best=0;
  let frame=0,last=0,side=1;
  function place(el,a,b){
    el.style.left=(100*a/1672)+'%';
    el.style.top=(100*b/941)+'%';
  }
  function draw(moving){
    place(farmer,x,y);
    place(cat,cx,cy);
    party.classList.toggle('walking',moving);
    party.classList.toggle('at-door',!moving && (y<420 || y>695));
    near='';
    for(const b of places){
      const name=b.dataset.place,[a,h]=doors[name];
      const close=Math.hypot(a-x,h-y)<86;
      b.classList.toggle('close',close);
      if(close){near=name;enter.textContent='Masuk · '+b.textContent}
    }
    enter.hidden=!near;
    $('#directions').hidden=!!near;
  }
  function stop(){
    cancelAnimationFrame(frame);
    frame=last=0;
    trail=[];destination='';keys.clear();
    goal.hidden=true;draw(false);
  }
  function follow(){
    const gap=map.clientWidth<=680?92:82;
    const dx=cx-x,dy=cy-y,dist=Math.hypot(dx,dy);
    if(dist>gap){
      cx=x+gap*dx/dist;
      cy=y+gap*dy/dist;
    }
    // Step aside instead of hiding underneath the farmer on a reversal.
    if(Math.abs(cx-x)<gap && Math.abs(cy-y)<gap){
      const angle=Math.atan2(cy-y,cx-x);
      const separation=gap-Math.hypot(cx-x,cy-y);
      const offset=angle+side*separation/gap;
      cx=x+Math.cos(offset)*gap;
      cy=y+Math.sin(offset)*gap;
    }
    if(Math.abs(cx-x)>gap*.9)side=cx>x?1:-1;
    cat.classList.toggle('left',cx>x);
  }
  function tick(now){
    frame=0;
    if(!root.isConnected||mode!=='home')return stop();
    const dt=Math.min(0.05,last?(now-last)/1000:0.016);
    last=now;
    const start=x;
    if(keys.size){
      let dx=0,dy=0;
      for(const k of keys){dx+=vectors[k][0];dy+=vectors[k][1]}
      const delta=dt*340/(Math.hypot(dx,dy)||1);
      const a=x+dx*delta,b=y+dy*delta;
      if(paths.valid(a,b)){x=a;y=b}
      else if(dx&&paths.valid(a,y))x=a;
      else if(dy&&paths.valid(x,b))y=b;
    }else{
      let left=dt*660;
      while(left>0&&trail.length){
        const [a,b]=trail[0],d=Math.hypot(a-x,b-y);
        if(d<=left){x=a;y=b;left-=d;trail.shift()}
        else{x+=(a-x)*left/d;y+=(b-y)*left/d;left=0}
      }
    }
    if(Math.abs(x-start)>0.1)farmer.classList.toggle('left',x<start);
    follow();
    const moving=!!(keys.size||trail.length);
    draw(moving);
    if(moving)frame=requestAnimationFrame(tick);
    else{
      last=0;goal.hidden=true;
      if(destination)open(destination);
    }
  }
  function go(a,b,name=''){
    stop();map.focus({preventScroll:true});
    trail=paths.route(x,y,a,b);
    destination=name;
    place(goal,...trail[trail.length-1]);goal.hidden=false;
    if(root.classList.contains('still')){
      [x,y]=trail.pop();trail=[];
      follow();tick(performance.now());
    }else frame=requestAnimationFrame(tick);
  }
  places.forEach(button=>button.onclick=()=>{
    const name=button.dataset.place;
    go(...doors[name],name);
  });
  map.onclick=e=>{
    if(e.target.closest('button'))return;
    const r=map.getBoundingClientRect();
    go(1672*(e.clientX-r.left)/r.width,941*(e.clientY-r.top)/r.height);
  };
  map.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.key.toLowerCase();
    if(k==='enter'&&near&&e.target===map){e.preventDefault();open(near);return}
    if(k==='escape'){stop();return}
    if(!Object.hasOwn(vectors,k))return;
    e.preventDefault();
    if(e.repeat&&!keys.has(k))return;
    trail=[];destination='';goal.hidden=true;
    keys.add(k);
    if(!frame)tick(performance.now());
  };
  map.onkeyup=e=>keys.delete(e.key.toLowerCase());
  map.onfocusout=e=>{if(!map.contains(e.relatedTarget))stop()};
  enter.onclick=()=>{if(near)open(near)};
  $('#farmStats').onclick=()=>open('stats');
  $('.farm-score').onclick=()=>go(...doors.quiz,'quiz');
  $('#farmMotion').onclick=()=>{$('#motion').click();map.focus({preventScroll:true})};
  $('#farmHelp').onclick=()=>$('#help').click();
  function record(n){
    best=Math.max(best,n);
    $('.farm-score').setAttribute('aria-label','Kuis huruf · skor terbaik '+best+' dari 5');
    all('.farm-score svg').forEach((s,i)=>s.classList.toggle('lit',i<best));
  }
  return {stop,record,enter(){
    record(best);draw(false);
    map.focus({preventScroll:true});
  }};
}
