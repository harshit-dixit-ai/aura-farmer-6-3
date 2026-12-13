"use strict";

(() => {
  const $ = id => document.getElementById(id);
  const stage = $('stage'), popup = $('popup');
  const buttons = [...document.querySelectorAll('[data-side]')];
  const duration = 30000;
  const format = number => number.toLocaleString('en-US');
  const preference = {
    get(key) { try { return localStorage.getItem('auraFarmer.'+key); } catch { return null; } },
    set(key,value) { try { localStorage.setItem('auraFarmer.'+key,value); } catch { /* Private mode */ } }
  };
  let best = Number(preference.get('best')) || 0;
  let soundOn = preference.get('sound') !== 'off';
  let state = 'home', deck = [], correct, run, previousCard;
  let feedbackTimeout, copyTimer, frame, startAt, pauseAt, pausedState;
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');

  function setSwitch(id, active, label, key) {
    const button = $(id);
    button.firstElementChild.hidden = active;
    button.lastElementChild.hidden = !active;
    button.title = label+' ('+key+')';
    button.setAttribute('aria-label',label);
  }
  function syncSound() {
    Sound.setEnabled(soundOn);
    setSwitch('sound',!soundOn,soundOn?'Mute sound':'Enable sound','M');
  }
  function toggleSound() {
    soundOn = !soundOn;
    preference.set('sound',soundOn?'on':'off');
    syncSound();
    Sound.unlock();
    if(soundOn && state==='playing') Sound.start(false);
    Sound.effect('tap');
  }
  function syncFullscreen() {
    const full = !!document.fullscreenElement;
    setSwitch('fullscreen',full,full?'Exit full screen':'Full screen','F');
    Art.resize();
  }
  async function fullscreen() {
    if(!document.fullscreenEnabled) return;
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { syncFullscreen(); }
  }
  function showDialog(id, title, focusId) {
    for(const name of ['paused','help','result']) $(name).hidden = name!==id;
    $('closeBtn').hidden = id==='result';
    $('modalTitle').textContent = title;
    popup.showModal();
    $(focusId).focus({preventScroll:true});
  }
  function dismiss() {
    if (state === 'paused') resume();
    else if (state === 'result') home();
    else popup.close();
  }
  function screen(name) {
    stage.dataset.screen = name;
    $('menu').hidden = $('record').hidden = $('fullscreen').hidden = name!=='home';
    if (!document.fullscreenEnabled) $('fullscreen').hidden = true;
    $('round').hidden = $('scoreBox').hidden = $('timeBox').hidden = $('pauseBtn').hidden = name!=='playing';
    Art.resize();
  }
  function home() {
    popup.close();
    cancelAnimationFrame(frame);
    clearTimeout(feedbackTimeout);
    clearTimeout(copyTimer);
    Sound.stop();
    state = 'home';
    screen('home');
    $('best').textContent = format(best);
    Art.setLevel(1);
    Art.pose('idle');
  }

  function refill() {
    deck = moves.slice();
    for(let i=deck.length-1;i>0;--i){
      const j = Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]] = [deck[j],deck[i]];
    }
    if(deck[deck.length-1]===previousCard) deck.unshift(deck.pop());
  }
  function deal() {
    if (!deck.length) refill();
    const card = previousCard = deck.pop();
    correct = Math.random()<.5 ? 0 : 1;
    $('situation').textContent = card[0];
    $('choices').classList.remove('locked');
    buttons.forEach((button,index) => {
      button.classList.remove('picked','good','bad');
      button.querySelector('span').textContent = card[index===correct?1:2];
    });
    run.lockedUntil = 0;
  }
  function multiplier() { return Math.min(5,1+Math.floor(run.streak/3)); }
  function displayScore() {
    $('score').textContent = format(run.score);
    $('streak').hidden = !run.streak;
    $('streak').textContent = run.streak+' STREAK  ·  '+multiplier()+'x';
    Art.setLevel(multiplier());
  }
  function clock(remaining) {
    $('time').textContent = Math.ceil(remaining/1000);
    $('bar').style.transform = 'scaleX('+remaining/duration+')';
    if(remaining<=5000 && !run.rush) {
      run.rush = true;
      $('timeBox').classList.add('fast');
      $('rush').hidden = false;
      Sound.rush();
      Art.burst(true);
    }
  }

  function start() {
    cancelAnimationFrame(frame);
    clearTimeout(feedbackTimeout);
    clearTimeout(copyTimer);
    popup.close();
    document.activeElement?.blur();
    Sound.unlock();
    Sound.stop();
    Sound.effect('start');
    state = 'counting';
    screen('playing');
    run = {score:0,cool:0,cringe:0,streak:0,longest:0,rush:false,lockedUntil:0,highlight:''};
    $('countdown').hidden = false;
    $('countdown').textContent = '3';
    $('rush').hidden = $('reaction').hidden = true;
    $('timeBox').classList.remove('fast');
    Art.pose('idle');
    clock(duration);
    deal();
    displayScore();
    startAt = performance.now()+1650;
    frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    if(state==='counting') {
      const count = Math.ceil((startAt-now)/550);
      if (count>0) {
        if (String(count) !== $('countdown').textContent) {
          $('countdown').textContent = count;
          Sound.effect('tick');
        }
        frame = requestAnimationFrame(tick);
        return;
      }
      state = 'playing';
      startAt = now;
      $('countdown').hidden = true;
      Sound.effect('go');
      Sound.start();
    }
    if(state!=='playing') return;
    const remaining = duration-(now-startAt);
    if(remaining<=0) return finish();
    clock(remaining);
    if (run.lockedUntil && now>=run.lockedUntil) deal();
    frame = requestAnimationFrame(tick);
  }

  const wins = ['COOL!','CLEAN!','SMOOTH!','ICE COLD!','TOO EASY!','SLICK!','LEGEND!'];
  const fails = ['CRINGE!','YIKES!','OOF!','BRUH!','OUCH!'];
  function react(good, delta) {
    const el = $('reaction');
    const words = good?wins:fails;
    $('verdict').textContent = words[Math.floor(Math.random()*words.length)];
    $('points').textContent = (good?'+':'')+format(delta);
    el.classList.toggle('loss',!good);
    el.hidden = false;
    for(const a of el.getAnimations()) a.currentTime = 0;
    clearTimeout(feedbackTimeout);
    feedbackTimeout = setTimeout(()=>el.hidden = true,820);
    if(!quiet.matches) {
      const transform = good ? ['scale(1)','scale(1.13)','scale(1)'] :
        ['translateX(0)','translateX(-6px)','translateX(6px)','translateX(-4px)','translateX(0)'];
      $(good?'scoreBox':'stage').animate({transform},{duration:230});
    }
    Art.burst(good);
    Art.pose(good ? (run.streak%3===0?'freeze':'cool') : (run.cringe%2?'sweat':'mud'),900);
    Sound.effect(good?'win':'cringe',multiplier());
  }
  function pick(side) {
    if(state!=='playing' || run.lockedUntil) return;
    const now = performance.now();
    const remaining = duration-(now-startAt);
    if(remaining<=0) return finish();
    clock(remaining);
    const good = side===correct;
    run[good?'cool':'cringe']++;
    run.streak = good ? run.streak+1 : 0;
    if (run.streak >= run.longest) {
      run.highlight = previousCard[0]+' → '+previousCard[good?1:2];
    }
    run.longest = Math.max(run.longest,run.streak);
    const delta = good ? 100 * multiplier() * (run.rush?2:1) : -150;
    run.score += delta;
    run.lockedUntil = now + (good ? 400 : 650);
    $('choices').classList.add('locked');
    buttons[side].classList.add('picked',good?'good':'bad');
    displayScore();
    react(good,delta);
  }
  function pause() {
    if(state!=='playing' && state!=='counting') return;
    pauseAt = performance.now();
    if (pauseAt-startAt >= duration) return finish();
    pausedState = state;
    state = 'paused';
    Sound.stop();
    cancelAnimationFrame(frame);
    showDialog('paused','PAUSED','resumeBtn');
  }
  function resume() {
    if(state!=='paused') return;
    popup.close();
    document.activeElement?.blur();
    const delay = performance.now()-pauseAt;
    startAt += delay;
    if (run.lockedUntil) run.lockedUntil += delay;
    state = pausedState;
    Sound.unlock();
    if(state==='playing') Sound.start(false);
    frame = requestAnimationFrame(tick);
  }

  function rank() {
    if(run.score>=10000) return 'FINAL BOSS';
    if(run.score>=6000) return 'AURA OVERLORD';
    if(run.score>=3500) return 'MAIN CHARACTER';
    if(run.score>=2000) return 'LOCAL LEGEND';
    if(run.score>=1000) return 'CERTIFIED COOL';
    if(run.score>0) return 'AURA SPROUT';
    if(run.score===0) return 'PROFESSIONAL NPC';
    return 'AURA IN DEBT';
  }
  function finish() {
    state = 'result';
    cancelAnimationFrame(frame);
    Sound.stop();
    const record = run.score>best;
    if(record) {
      best = run.score;
      preference.set('best',best);
    }
    Sound.effect(record?'best':'finish');
    $('time').textContent = '0';
    $('bar').style.transform = 'scaleX(0)';
    $('rank').textContent = rank();
    $('total').textContent = format(run.score)+' AURA';
    $('recordLine').textContent = record?'NEW PERSONAL BEST!':'BEST  '+format(best);
    $('hits').textContent = run.cool;
    $('misses').textContent = run.cringe;
    $('longest').textContent = run.longest;
    $('copyBtn').querySelector('span').textContent = 'Copy score';
    $('shareText').hidden = true;
    $('reaction').hidden = true;
    $('rush').hidden = true;
    if (record) Art.burst(true,true);
    showDialog('result',"TIME'S UP!",'againBtn');
  }
  async function copy() {
    const text = [
      'Aura Farmer · '+rank(),
      format(run.score)+' aura in 30s',
      run.cool+' cool · '+run.cringe+' cringe · '+run.longest+' in a row',
      run.highlight,
      'Can you beat me?'
    ].filter(Boolean).join('\n');
    const label = $('copyBtn').querySelector('span');
    try {
      await navigator.clipboard.writeText(text);
      label.textContent = 'Score copied!';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(()=>label.textContent = 'Copy score',2000);
    } catch {
      $('shareText').hidden = false;
      $('shareText').value = text;
      $('shareText').select();
    }
  }

  $('mascot').onclick = () => {
    if (state!=='home') return;
    Sound.unlock();
    Sound.effect('cat');
    Art.burst(true);
    Art.pose(Math.random()<.5?'freeze':'cool',1250);
  };
  $('helpBtn').onclick = () => {
    Sound.unlock();
    Sound.effect('tap');
    showDialog('help','HOW TO PLAY','readyBtn');
  };
  $('closeBtn').onclick = dismiss;
  popup.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  popup.addEventListener('click',e=>{
    if (e.target!==popup) return;
    const r=popup.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dismiss();
  });
  for (const id of ['playBtn','againBtn','readyBtn','restartBtn']) $(id).onclick = start;
  $('leaveBtn').onclick = $('homeBtn').onclick = home;
  $('sound').onclick = toggleSound;
  $('fullscreen').onclick = fullscreen;
  $('pauseBtn').onclick = pause;
  $('resumeBtn').onclick = resume;
  $('copyBtn').onclick = copy;
  buttons.forEach((button,side) => button.onclick = () => pick(side));
  document.addEventListener('fullscreenchange',syncFullscreen);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) pause();});
  document.addEventListener('keydown', e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.tagName==='TEXTAREA') return;
    const key = e.key.toLowerCase();
    if (e.repeat && [' ','enter','arrowleft','arrowright','a','d'].includes(key)) e.preventDefault();
    if(e.repeat) return;
    if(key==='m') return toggleSound();
    if(key==='f') return fullscreen();
    if (key==='p' && state==='paused') { resume(); return; }
    if(popup.open) return;
    if((key==='escape'||key==='p') && (state==='playing'||state==='counting')) {
      e.preventDefault();
      pause();
      return;
    }
    if(state==='playing' && ['a','d','arrowleft','arrowright'].includes(key)) {
      e.preventDefault();
      pick(key==='a'||key==='arrowleft'?0:1);
    }
    if (state==='home' && (key===' ' || key==='enter') && e.target.tagName!=='BUTTON') {
      e.preventDefault();
      start();
    }
  });
  syncSound();
  home();
})();
