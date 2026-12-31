(() => {
  'use strict';
  const canvas=document.getElementById('fireworks'), host=document.getElementById('celebration');
  const ctx=canvas.getContext('2d'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(!ctx) return;
  let width=1,height=1,dpr=1,sky,bursts=[],rockets=[],last=0,elapsed=0,spawnIn=.7,sequence=0;
  let celebrationAge=0;
  const colors=[
    {rgb:'255,181,62',core:'255,231,159'},
    {rgb:'255,139,41',core:'255,218,145'},
    {rgb:'244,91,43',core:'255,197,107'},
    {rgb:'255,210,110',core:'255,244,197'},
    {rgb:'255,57,135',core:'255,186,216'},
    {rgb:'56,215,255',core:'186,250,255'},
    {rgb:'81,246,151',core:'203,255,219'},
    {rgb:'171,97,255',core:'228,203,255'},
    {rgb:'255,64,69',core:'255,188,151'}
  ];
  let seed=2027;
  function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  function sprite(rgb) {
    const c=document.createElement('canvas');c.width=c.height=64;
    const g=c.getContext('2d'),gradient=g.createRadialGradient(32,32,0,32,32,32);
    gradient.addColorStop(0,'rgba(255,255,231,1)');
    gradient.addColorStop(.10,'rgba('+rgb+',.95)');
    gradient.addColorStop(.32,'rgba('+rgb+',.27)');
    gradient.addColorStop(1,'rgba('+rgb+',0)');
    g.fillStyle=gradient;g.fillRect(0,0,64,64);return c;
  }
  const sprites=colors.map(c=>sprite(c.rgb));
  function makeSky() {
    sky=document.createElement('canvas');sky.width=Math.round(width*dpr);sky.height=Math.round(height*dpr);
    const g=sky.getContext('2d');g.scale(dpr,dpr);
    const count=Math.min(950,Math.floor(width*height/1400));
    for(let i=0;i<count;i++) {
      const x=rand()*width,y=rand()*height,r=.3+rand()*.85,alpha=.10+rand()*.37;
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);
      g.fillStyle='rgba('+(rand()>.24?'255,193,98':'255,231,185')+','+alpha+')';g.fill();
      if(r>1.03&&rand()>.60) {
        g.globalAlpha=.3;g.drawImage(sprites[0],x-5,y-5,10,10);g.globalAlpha=1;
      }
    }
  }
  function resize() {
    const box=host.getBoundingClientRect();
    width=Math.max(1,box.width);height=Math.max(1,box.height);dpr=Math.min(devicePixelRatio||1,1.7);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);makeSky();
    if(reduced.matches) draw();
  }
  function burst(x,y,radius,color,age=0,quiet=false) {
    const particles=[],count=Math.round(76+rand()*43),ring=rand()<.22;
    for(let i=0;i<count;i++) {
      const angle=i/count*Math.PI*2+(rand()-.5)*.055;
      const speed=ring ? .92+rand()*.12 : .48+rand()*.60;
      particles.push({dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed,
        life:2.25+rand()*1.05,delay:rand()*.055,phase:rand()*6.28,weight:.55+rand()*.65});
    }
    bursts.push({x,y,radius,color,age,particles});
    if(!quiet&&window.fireworkSound) {
      window.fireworkSound(window.newYearCelebration ? .9 : .25,(x/width-.5)*1.7);
    }
  }
  function point(b,p,t) {
    const travel=1-Math.exp(-2.25*Math.max(0,t));
    return [b.x+p.dx*b.radius*travel,b.y+p.dy*b.radius*travel+b.radius*.046*t*t];
  }
  function drawBurst(b) {
    const col=colors[b.color],t=b.age;
    if(t<.7) {
      const a=(1-t/.7)*.11,r=b.radius*(.20+t*.25);
      const smoke=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,r);
      smoke.addColorStop(0,'rgba(255,132,45,'+a+')');smoke.addColorStop(1,'rgba(255,110,20,0)');
      ctx.fillStyle=smoke;ctx.fillRect(b.x-r,b.y-r,r*2,r*2);
    }
    for(const p of b.particles) {
      const age=t-p.delay;if(age<=0||age>=p.life) continue;
      const fade=Math.min(1,age*13)*Math.pow(1-age/p.life,.72);
      const shimmer=.72+.28*Math.sin(age*22+p.phase);
      const a=fade*shimmer;
      const tail=.20+Math.min(age,1.5)*.17;
      const end=point(b,p,age);
      if(age<.85) {
        const root=point(b,p,age*.16);
        ctx.beginPath();ctx.moveTo(root[0],root[1]);ctx.lineTo(end[0],end[1]);
        ctx.strokeStyle='rgba('+col.rgb+','+(a*.19)+')';ctx.lineWidth=.65;ctx.stroke();
      }
      ctx.beginPath();
      for(let j=0;j<=5;j++) {
        const q=point(b,p,Math.max(0,age-tail+tail*j/5));
        if(j===0) ctx.moveTo(q[0],q[1]);else ctx.lineTo(q[0],q[1]);
      }
      ctx.strokeStyle='rgba('+col.rgb+','+(a*.64)+')';ctx.lineWidth=p.weight;ctx.stroke();
      ctx.fillStyle='rgba('+col.core+','+Math.min(1,a*1.2)+')';
      ctx.beginPath();ctx.arc(end[0],end[1],p.weight*.82,0,Math.PI*2);ctx.fill();
      if(p.weight>1.02) {
        const size=5+p.weight*4;
        ctx.globalAlpha=a*.65;ctx.drawImage(sprites[b.color],end[0]-size/2,end[1]-size/2,size,size);ctx.globalAlpha=1;
      }
      if(age>.8 && Math.sin(p.phase*19+age*13)>.90) {
        ctx.fillStyle='rgba('+col.core+','+(a*.45)+')';
        ctx.fillRect(end[0]-1,end[1]-1,1.2,1.2);
      }
    }
    if(t<.22) {
      const s=(1-t/.22)*30+6;
      ctx.drawImage(sprites[b.color],b.x-s/2,b.y-s/2,s,s);
    }
  }
  function draw() {
    ctx.clearRect(0,0,width,height);
    if(sky) ctx.drawImage(sky,0,0,width,height);
    ctx.globalCompositeOperation='lighter';
    for(const r of rockets) {
      const t=Math.min(1,r.age/r.duration),x=r.fromX+(r.x-r.fromX)*t,y=height+(r.y-height)*t;
      ctx.beginPath();ctx.moveTo(x-(r.x-r.fromX)*.08,y-(r.y-height)*.08);ctx.lineTo(x,y);
      ctx.strokeStyle='rgba(255,171,60,.7)';ctx.lineWidth=1.4;ctx.stroke();
      ctx.drawImage(sprites[r.color],x-6,y-6,12,12);
    }
    for(const b of bursts) drawBurst(b);
    ctx.globalCompositeOperation='source-over';
  }
  function autoLaunch(spot) {
    const spots=[[.20,.25],[.81,.55],[.73,.18],[.27,.70],[.87,.37],[.12,.48]];
    const s=spot||spots[sequence++%spots.length];
    const x=width*(s[0]+(rand()-.5)*.08),y=height*(s[1]+(rand()-.5)*.07);
    const festive=window.newYearCelebration;
    rockets.push({x,y,fromX:x+(rand()-.5)*width*.15,age:0,duration:.52+rand()*.18,
      radius:Math.min(width*.46,height*.29)*( .80+rand()*.35)*(festive?1.22:1),
      color:festive?Math.floor(rand()*colors.length):(rand()<.65?0:Math.floor(rand()*4))});
  }
  function frame(ms) {
    const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;
    if(!document.hidden) {
      elapsed+=dt;spawnIn-=dt;
      if(window.newYearCelebration) celebrationAge+=dt;
      for(const b of bursts) b.age+=dt;
      bursts=bursts.filter(b=>b.age<3.35);
      for(const r of rockets) {
        r.age+=dt;
        if(r.age>=r.duration) burst(r.x,r.y,r.radius,r.color);
      }
      rockets=rockets.filter(r=>r.age<r.duration);
      if(spawnIn<=0) {
        const finale=window.newYearCelebration && (celebrationAge<25 || celebrationAge%40<8);
        autoLaunch();
        if(finale && rand()>.42) autoLaunch([.12+rand()*.76,.15+rand()*.52]);
        spawnIn=finale ? .20+rand()*.25 : .85+rand()*.65;
      }
      draw();
    }
    if(!reduced.matches) requestAnimationFrame(frame);
  }
  window.launchFirework=(clientX,clientY)=>{
    const box=host.getBoundingClientRect();
    const x=Math.max(0,Math.min(width,clientX-box.left)),y=Math.max(0,Math.min(height,clientY-box.top));
    burst(x,y,Math.min(width*.44,height*.30),Math.floor(rand()*(window.newYearCelebration?colors.length:4)));
    if(reduced.matches) draw();
  };
  host.addEventListener('click',e=>{
    if(e.target.closest('button, a, dialog')) return;
    window.launchFirework(e.clientX,e.clientY);
  });
  window.addEventListener('newyear:celebrate',()=>{
    celebrationAge=0;spawnIn=.02;
    if(reduced.matches) {
      for(const [x,y,c] of [[.18,.25,4],[.82,.27,5],[.75,.65,6]])
        burst(width*x,height*y,Math.min(width*.42,height*.28),c,.8,true);
      draw();
    }
  });
  resize();
  const initial=window.newYearCelebration
    ? [[.22,.25,.65,4],[.80,.52,1.10,5],[.76,.18,1.7,7],[.22,.69,1.9,6]]
    : [[.22,.25,.65,0],[.80,.52,1.10,1],[.76,.18,1.7,0],[.22,.69,1.9,3]];
  for(const [x,y,age,c] of initial) {
    burst(width*x,height*y,Math.min(width*.47,height*.30),c,age,true);
  }
  draw();
  if(!reduced.matches) requestAnimationFrame(frame);
  new ResizeObserver(()=>{resize();draw();}).observe(host);
})();
