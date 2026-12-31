(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const target=new Date(2027,0,1,0,0,0).getTime();
  function updateClock() {
    let seconds=Math.max(0,Math.floor((target-Date.now())/1000));
    const days=Math.floor(seconds/86400); seconds%=86400;
    const hours=Math.floor(seconds/3600); seconds%=3600;
    const minutes=Math.floor(seconds/60); seconds%=60;
    for(const [id,n] of [['days',days],['hours',hours],['minutes',minutes],['seconds',seconds]])
      $(id).textContent=String(n).padStart(2,'0');
  }
  updateClock(); setInterval(updateClock,1000);

  // Locally synthesized, gentle bells and a soft fireworks rumble.
  let audio,master,reverb,enabled=false,chosen=false,interval,next=0,beat=0;
  const chords=[[48,55,62,64],[45,52,59,60],[41,48,55,60],[43,50,57,59]];
  const offsets=[12,19,24,16,19,26,24,19];
  const frequency=n=>440*Math.pow(2,(n-69)/12);
  function prepare() {
    if(audio) return;
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context) throw new Error('Audio unavailable');
    audio=new Context(); master=audio.createGain(); master.gain.value=0;
    master.connect(audio.destination);
    reverb=audio.createConvolver();
    const length=Math.floor(audio.sampleRate*1.9), impulse=audio.createBuffer(2,length,audio.sampleRate);
    for(let c=0;c<2;c++) {
      const data=impulse.getChannelData(c);
      for(let i=0;i<length;i++) data[i]=(Math.random()*2-1)*Math.pow(1-i/length,3)*.45;
    }
    reverb.buffer=impulse;
    const wet=audio.createGain();wet.gain.value=.20;reverb.connect(wet);wet.connect(master);
  }
  function tone(note,at,duration,volume) {
    const osc=audio.createOscillator(),gain=audio.createGain();
    osc.type='sine';osc.frequency.value=frequency(note);
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(volume,at+.025);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(gain);gain.connect(master);gain.connect(reverb);
    osc.start(at);osc.stop(at+duration+.02);
  }
  function bell(note,at,volume) {
    tone(note,at,1.7,volume);tone(note+12,at,.7,volume*.22);tone(note+24,at,.3,volume*.06);
  }
  function schedule() {
    if(!enabled||!audio) return;
    if(next<audio.currentTime) next=audio.currentTime+.04;
    while(next<audio.currentTime+.18) {
      const chord=chords[Math.floor(beat/8)%4];
      if(beat%8===0) chord.slice(0,3).forEach(n=>tone(n,next,3.4,.012));
      if(beat%4!==3) bell(chord[1]+offsets[beat%8],next,.025);
      next+=.52;beat++;
    }
  }
  function setSound(on) {
    if(on) {
      try {
        prepare();if(audio.state==='suspended') audio.resume().catch(()=>{});
        enabled=true;next=audio.currentTime+.04;
        master.gain.cancelScheduledValues(audio.currentTime);
        master.gain.setTargetAtTime(.65,audio.currentTime,.1);
        schedule();clearInterval(interval);interval=setInterval(schedule,100);
      } catch(e) { enabled=false;$('soundLabel').textContent='Ovoz mavjud emas';return; }
    } else {
      enabled=false;clearInterval(interval);
      if(audio&&master) { master.gain.cancelScheduledValues(audio.currentTime);master.gain.setTargetAtTime(0,audio.currentTime,.08); }
    }
    $('soundToggle').setAttribute('aria-pressed',String(enabled));
    $('soundLabel').textContent=enabled?'Ovoz yoqilgan':'Ovoz o‘chiq';
    $('soundWaves').setAttribute('d',enabled?'M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14':'m16 9 5 6m0-6-5 6');
  }
  $('soundToggle').addEventListener('click',()=>{chosen=true;setSound(!enabled);});
  window.fireworkSound=()=>{
    if(!enabled||!audio) return;
    const at=audio.currentTime, len=Math.floor(audio.sampleRate*.45);
    const buffer=audio.createBuffer(1,len,audio.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<len;i++) data[i]=(Math.random()*2-1)*Math.pow(1-i/len,4);
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
    source.buffer=buffer;filter.type='lowpass';filter.frequency.value=420;gain.gain.value=.065;
    source.connect(filter);filter.connect(gain);gain.connect(master);source.start(at);
  };
  const dialog=$('greeting');
  $('openGreeting').addEventListener('click',()=>{
    if(!chosen&&!enabled) setSound(true);
    if(enabled&&audio) [72,76,79,84].forEach((n,i)=>bell(n,audio.currentTime+.04+i*.12,.065));
    dialog.showModal();
    if(window.launchFirework) {
      window.launchFirework(innerWidth*.20,innerHeight*.29);
      window.launchFirework(innerWidth*.80,innerHeight*.43);
    }
  });
  $('closeGreeting').addEventListener('click',()=>dialog.close());
  $('doneGreeting').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&enabled) setSound(false);});
})();
