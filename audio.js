"use strict";

// The music runs on the audio clock. Notes are scheduled just ahead of playback.
const Sound = (() => {
  let ctx, output, music, beat = 0, nextBeat, fast = false, loop;
  let enabled = true;
  function unlock() {
    if (!enabled || !window.AudioContext) return;
    if (!ctx) {
      ctx = new AudioContext();
      output = ctx.createGain();
      output.gain.value = .28;
      output.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(()=>{});
  }
  const pitch = n => 440 * Math.pow(2,(n-69)/12);
  function tone(freq, at, duration, type, volume, destination=output, end) {
    if (!ctx || !enabled || !destination) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq,at);
    if (end) osc.frequency.exponentialRampToValueAtTime(end,at+duration);
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.linearRampToValueAtTime(volume,at+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(gain).connect(destination);
    osc.start(at);
    osc.stop(at+duration+.01);
  }
  function effect(id, level=1) {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime;
    const run = (notes, gap=.07, duration=.26, type='square', volume=.19) =>
      notes.forEach((n,i)=>tone(pitch(n),t+i*gap,duration,type,volume));
    switch(id) {
      case 'tap': run([72,79],.05,.095); break;
      case 'start': run([60,64,67,72],.06,.26); break;
      case 'tick': run([72],.1,.13); break;
      case 'go': run([76,79,84],.05,.28); break;
      case 'win': {
        const n = [0,67,69,72,74,76][level];
        run([n,n+7,n+12],.047,.25,'square',.17);
        break;
      }
      case 'cringe':
        tone(270,t,.34,'sawtooth',.24,output,58);
        tone(175,t+.09,.34,'square',.16,output,44);
        break;
      case 'rush': run([72,76,79,84,88],.055,.29);break;
      case 'best':run([60,64,67,72,76,72,79,84],.095,.55);break;
      case 'finish':run([79,76,72,67,72],.11,.54,'triangle',.5);break;
      case 'cat':
        tone(550,t,.12,'triangle',.58,output,990);
        tone(990,t+.095,.3,'triangle',.5,output,540);
        break;
    }
  }
  function schedule() {
    if(!music || ctx.state !== 'running') return;
    if(nextBeat<ctx.currentTime-.15) nextBeat = ctx.currentTime;
    const rate = fast ? .102 : .126;
    while (nextBeat < ctx.currentTime+.11) {
      const step = beat % 16;
      const bar = Math.floor(beat/16)%8;
      const root = [48,45,41,43,48,45,41,43][bar];
      const melody = [
        [76,0,0,79,0,0,81,0,79,0,76,0,0,72,0,0],
        [0,0,72,74,76,0,0,0,0,0,69,0,72,0,0,0],
        [72,0,0,77,0,0,76,0,72,0,69,0,0,0,0,0],
        [71,0,74,0,0,0,79,0,0,0,76,0,74,0,0,0]
      ][bar%4][step];
      if (melody) tone(pitch(melody+(bar>=4? 12:0)),nextBeat,.26,'square',.05,music);
      if(step%4===0 || step===7 || step===14) {
        tone(pitch(root-12+(step===7?7:step===14?12:0)),nextBeat,.29,'triangle',.45,music);
      }
      if(step%4===2) {
        for(const note of [root+12,root+19,root+(root===45?15:16)]) tone(pitch(note),nextBeat,.13,'triangle',.14,music);
      }
      if(step%8===0 || step===6) tone(145,nextBeat,.14,'sine',.44,music,48);
      if(step%8===4) tone(245,nextBeat,.08,'triangle',.26,music,96);
      if(step%2===0) tone(6100,nextBeat,.035,'square',.028,music,2700);
      beat++;
      nextBeat += rate;
    }
  }
  function stop() {
    clearInterval(loop);
    music?.disconnect();
    music = null;
  }
  function start(reset=true) {
    stop();
    if (reset) { beat = 0; fast = false; }
    if(!ctx || !enabled) return;
    nextBeat = ctx.currentTime+.04;
    music = ctx.createGain();
    music.connect(output);
    schedule();
    loop = setInterval(schedule,50);
  }
  function setEnabled(on) {
    enabled = on;
    if (output) output.gain.setTargetAtTime(on ? .28 : 0,ctx.currentTime,.012);
    if(!on) stop();
  }
  return {unlock,effect,start,stop,setEnabled,rush(){fast=true;effect('rush');}};
})();
