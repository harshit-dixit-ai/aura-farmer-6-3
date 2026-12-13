"use strict";

const Art = (() => {
  const shapes = {
    trophy: '<path fill="#e87a22" d="M4 2h10v1h4v5h-1v2h-2v1h-3v1h-2v2h3v1h1v3H4v-3h1v-1h3v-2H6v-1H3v-1H1V8H0V3h4z"/><path fill="#ffb41c" d="M4 1h10v1h4v5h-1v2h-2v1h-3v1h-2v3h3v1h1v2H4v-2h1v-1h3v-3H6v-1H3V9H1V7H0V2h4z"/><path fill="#31254c" d="M2 4h2v3h1v1H3V7H2zM14 4h2v3h-1v1h-2V7h1z"/><path fill="#ffe349" d="M4 1h9v6h-1v2h-2v1H7V9H6V8H5V6H4zM8 11h1v3H8zM5 14h7v1H5z"/><path fill="#fffaca" d="M4 1h10v1H4zM6 3h2v3H6zM0 2h4v1H0zM14 2h4v1h-4zM5 14h3v1H5z"/>',
    loud: 'M1 6h4V5h1V4h1V3h1V2h2v14H8v-1H7v-1H6v-1H5v-1H1zM11 6h2v1h1v4h-1v1h-2v-2h1V8h-1zM13 3h2v1h1v2h1v6h-1v2h-1v1h-2v-2h1v-2h1V7h-1V5h-1z',
    quiet: 'M1 6h4V5h1V4h1V3h1V2h2v14H8v-1H7v-1H6v-1H5v-1H1zM11 6h2v1h1v1h1V7h1V6h2v2h-1v1h-1v1h1v1h1v2h-2v-1h-1v-1h-1v1h-1v1h-2v-2h1v-1h1V9h-1V8h-1z',
    expand: 'M1 1h6v2H3v4H1zM11 1h6v6h-2V3h-4zM1 11h2v4h4v2H1zM15 11h2v6h-6v-2h4z',
    shrink: 'M5 1h2v6H1V5h4zM11 1h2v4h4v2h-6zM1 11h6v6H5v-4H1zM11 11h6v2h-4v4h-2z',
    play: 'M2 1h3v1h2v1h2v1h2v1h2v1h2v1h1v4h-1v1h-2v1h-2v1H9v1H7v1H5v1H2z',
    book: '<path fill="currentColor" d="M0 2h2V1h5v1h1v1h2V2h1V1h5v1h2v14h-7v1H7v-1H0z"/><path fill="#fff7d9" d="M2 3h4v1h2v10H6v-1H2zM16 3h-4v1h-2v10h2v-1h4z"/><path fill="#bb8762" d="M3 6h3v1H3zM3 9h3v1H3zM12 6h3v1h-3zM12 9h3v1h-3z"/>',
    pause: 'M3 2h4v14H3zM11 2h4v14h-4z',
    clock: '<path fill="#ffb02f" d="M6 1h6v2h3v2h2v9h-2v2h-3v1H6v-1H3v-2H1V5h2V3h3z"/><path fill="#fff6da" d="M6 3h6v2h2v2h1v5h-2v2h-2v1H7v-1H5v-2H3V7h1V5h2z"/><path fill="#2a2240" d="M8 5h2v4h3v2H8z"/>',
    left: 'M1 8h1V7h1V6h1V5h1V4h1V3h1V2h2v5h8v4H9v5H7v-1H6v-1H5v-1H4v-1H3v-1H2v-1H1z',
    close: 'M2 2h3v1h1v1h1v1h1v1h2V5h1V4h1V3h1V2h3v3h-1v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h1v3h-3v-1h-1v-1h-1v-1h-1v-1H8v1H7v1H6v1H5v1H2v-3h1v-1h1v-1h1v-1h1V8H5V7H4V6H3V5H2z',
    home: 'M1 8h1V7h1V6h1V5h1V4h1V3h1V2h1V1h2v1h1v1h1v1h1v1h1v1h1v1h1v1h1v2h-2v7h-5v-5H8v5H3v-7H1z',
    copy: 'M1 1h12v3H3v9H1z M5 5h12v12H5z M7 7v8h8V7z',
  };
  document.querySelectorAll('[data-icon]').forEach(icon => {
    const shape = shapes[icon.dataset.icon];
    const path = shape.startsWith('M') ? '<path fill-rule="evenodd" fill="currentColor" d="' + shape + '"/>' : shape;
    icon.innerHTML = '<svg aria-hidden="true" viewBox="0 0 18 18">' + path + '</svg>';
  });

  // Each row is a run of ink. Build the bevels from the edges of the letter masks.
  function logo() {
    const c = document.querySelector('#titleArt').getContext('2d');
    const ink = '#201833';
    const letters = {
      A: ['..#####..','.#######.','#########','###...###','###...###','###...###','#########','#########','###...###','###...###','###...###'],
      U: ['###...###','###...###','###...###','###...###','###...###','###...###','###...###','###...###','#########','.#######.','..#####..'],
      R: ['#######..','########.','#########','###...###','###...###','########.','#######..','########.','###..####','###...###','###...###'],
      F: ['########','########','########','###.....','###.....','#######.','#######.','###.....','###.....','###.....','###.....'],
      M: ['###.....###','####...####','#####.#####','###########','###########','###.###.###','###..#..###','###.....###','###.....###','###.....###','###.....###'],
      E: ['########','########','########','###.....','###.....','#######.','#######.','###.....','########','########','########'],
    };
    function word(text, scale, y, palette) {
      const glyphs = [...text].map(letter => letters[letter]);
      const gap = scale > 2 ? 4 : 3;
      const lineWidth = glyphs.reduce((sum, g) => sum + Math.round(g[0].length * scale) + gap, -gap);
      let left = Math.round((154 - lineWidth) / 2);
      const pixels = [];
      for (const rows of glyphs) {
        const h = Math.round(rows.length * scale);
        const w = Math.round(rows[0].length * scale);
        const inside = (i,j) => rows[Math.floor(j/scale)]?.[Math.floor(i/scale)] === '#';
        for (let j = 0; j < h; ++j) for (let i = 0; i < w; ++i) {
          if (!inside(i,j)) continue;
          let shade = j < h * .5 ? 1 : j < h * .77 ? 2 : 3;
          if (!inside(i,j+2) || !inside(i+1,j)) shade = 4;
          if (!inside(i,j-1) || (!inside(i-1,j) && inside(i,j+1))) shade = 0;
          if (i === 1 && j === 1 || i === 1 && j === 2 || i === 2 && j === 1) shade = 0;
          pixels.push([left+i, y+j, palette[shade]]);
        }
        left += w + gap;
      }
      for (const [x,y] of pixels) {
        c.fillStyle = ink;
        c.fillRect(x-2,y-2,5,9);
        c.fillRect(x-3,y,7,6);
      }
      for (const [x,y] of pixels) {
        c.fillStyle = palette[5];
        c.fillRect(x,y+3,1,1);
      }
      for (const [x,y,color] of pixels) {
        c.fillStyle = color;
        c.fillRect(x,y,1,1);
      }
    }
    function stamp(x, y, rows, colors, scale=1) {
      rows.forEach((row, dy) => [...row].forEach((key, dx) => {
        if (!colors[key]) return;
        c.fillStyle = colors[key];
        c.fillRect(x + dx*scale, y + dy*scale, scale, scale);
      }));
    }
    stamp(63,0,[
      '.....................######',
      '..................##########',
      '................##yyyyyyyg##',
      '...............##yyggggggg##',
      '...#######....##ygggggggdd##',
      '..##########.##ygggggggdd##',
      '..##yyyygg####ggggggggddd##',
      '..##ggggggg##ggggggggddd##',
      '...##ggggggg#ggggggdddd##',
      '...##dggggggg#gggddddd##',
      '....##ddggggg#gddddd##',
      '.....###ddggggg######',
      '.......####ddgg##',
      '..........##dgg##',
      '..........##dgg##',
      '..........##dgg##',
    ],{'#':ink,y:'#e1ff62',g:'#8ee22d',d:'#31a539'});
    c.fillStyle = ink;
    c.fillRect(24,39,106,15);
    c.fillRect(30,22,15,12);
    c.fillRect(115,22,13,12);
    word('AURA', 2.85, 15, ['#ffffff','#fffef0','#ffefcf','#ffd497','#e99763','#783e42']);
    word('FARMER', 2.15, 51, ['#fff7a3','#ffdf31','#ffbf16','#ff9c17','#fb7318','#813244']);
    const diamond = ['.....#.....','....###....','....#w#....','...##w##...','.##yywyy##.','##ywwwwwy##','.##yywyy##.','...##y##...','....#y#....','....###....','.....#.....'];
    const gold = {'#':ink, y:'#ffbf0b', w:'#ffff99'};
    stamp(1,24,diamond,gold);
    stamp(141,32,diamond,gold);
    stamp(137,17,['..y..','..w..','ywwwy','..w..','..y..'],gold);
    stamp(12,38,['..y..','..w..','ywwwy','..w..','..y..'],gold);
  }
  logo();

  const mascot = document.querySelector('#mascot');
  const stage = document.querySelector('#stage');
  const sprite = document.querySelector('#sprite');
  const air = document.querySelector('#air').getContext('2d');
  const dust = document.querySelector('#dust').getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let W, H, heroX, heroY, size, level = 1, poseTimer;
  let debris = [];
  const particles = Array.from({length:60}, (_,i) => ({
    phase:Math.random(), rate: .55 + Math.random(), index:i,
    distance:.39 + Math.random()*.24, angle:Math.random()*Math.PI*2
  }));

  function resize() {
    const r = mascot.getBoundingClientRect();
    const pixel = Math.max(1.5, innerWidth/570, innerHeight/395);
    W = dust.canvas.width = air.canvas.width = Math.round(innerWidth / pixel);
    H = dust.canvas.height = air.canvas.height = Math.round(innerHeight / pixel);
    heroX = (r.left + r.width*.47) / pixel;
    heroY = (r.top + r.height*.5) / pixel;
    size = r.width / pixel;
  }
  window.addEventListener('resize', resize);
  resize();

  function pose(name, duration = 900) {
    clearTimeout(poseTimer);
    sprite.dataset.pose = name;
    if (name === 'idle') return;
    if (!reduced.matches) {
      sprite.getAnimations().forEach(a => a.cancel());
      sprite.animate([{transform:'scale(.8) translateY(4%)'}, {transform:'scale(1.07) translateY(-3%)'}, {transform:'none'}], {duration:240, easing:'ease-out'});
    }
    poseTimer = setTimeout(() => sprite.dataset.pose = 'idle', duration);
  }
  function burst(good, finale=false) {
    if (reduced.matches) return;
    const colors = good ? ['#fff7bf','#ffbf1a','#fff','#ffef28'] : ['#ef414f','#ff8484','#fdcf82','#f47365'];
    if (finale) colors.push('#5ab3ff','#8bff57','#ff526a');
    for(let i = 0; i < (finale ? 140 : 24); i++) {
      const a = Math.random()*Math.PI*2, v = size*(.6+Math.random()*.65);
      debris.push({
        x:finale ? Math.random()*W : heroX + Math.cos(a)*size*.34,
        y:finale ? -Math.random()*H : heroY + Math.sin(a)*size*.34,
        vx:finale ? Math.random()*40-20 : Math.cos(a)*v,
        vy:finale ? H*.35 : Math.sin(a)*v - v*.4,
        life:finale ? 2.7 : .4 + Math.random()*.32,
        color:colors[i%colors.length], finale
      });
    }
  }
  function star(c,x,y,n,edge,fill) {
    x = Math.round(x); y = Math.round(y);
    c.fillStyle = edge;
    c.fillRect(x-n,y-1,n*2+1,3);
    c.fillRect(x-1,y-n-1,3,n*2+3);
    if (n >= 4) c.fillRect(x-2,y-2,5,5);
    c.fillStyle = fill;
    c.fillRect(x-n+1,y,n*2-1,1);
    c.fillRect(x,y-n,1,n*2+1);
    if (n >= 4) c.fillRect(x-1,y-1,3,3);
  }
  function leaf(x,y,turn) {
    dust.save();
    dust.translate(x,y);
    dust.scale(1, turn);
    dust.fillStyle='#408a38';
    dust.fillRect(-4,0,5,2); dust.fillRect(0,-2,4,3);
    dust.fillStyle='#97db27';
    dust.fillRect(-3,-1,4,2); dust.fillRect(0,-2,3,2); dust.fillRect(2,-3,3,1);
    dust.restore();
  }

  // The two low-resolution canvases sandwich the character, keeping the motes pixel-aligned.
  function drawScene(t, dt) {
    air.clearRect(0,0,W,H);
    dust.clearRect(0,0,W,H);
    const home = stage.dataset.screen === 'home';
    const hot = level >= 4;
    const hue = hot ? '121,250,255' : '255,234,65';
    const edge = hot ? '#37deff' : '#ffbb10';
    const fill = hot ? '#ebffff' : '#ffffae';
    const bob = reduced.matches ? 0 : Math.sin(t*2.5)*size*.027;
    const x = heroX, y = heroY + bob;
    const glow = air.createRadialGradient(x,y,size*.25,x,y,size*(.65+level*.04));
    glow.addColorStop(0,'rgba('+hue+',.95)');
    glow.addColorStop(.53,'rgba('+hue+',.48)');
    glow.addColorStop(1,'rgba('+hue+',0)');
    air.fillStyle = glow;
    air.fillRect(x-size,y-size,size*2,size*2);

    const r = size*.42;
    for(let i=0; i<3; i++) {
      const cycle = (t*.65+i/3)%1;
      const ry = size * (.045+cycle*.05);
      const rx = r*(.65+cycle*.7);
      const yy = heroY + size*(.485 + .07*cycle);
      air.fillStyle = 'rgba('+hue+','+(.95*(1-cycle))+')';
      for (let k=0; k<105; k++) {
        const a = (i+1)*t + k/16;
        if (Math.cos(3*a-4*t)<-.4) continue;
        air.fillRect(Math.round(x+Math.cos(a)*rx), Math.round(yy+Math.sin(a)*ry), 3, 1);
      }
    }
    for(const p of particles) {
      const phase = (t * p.rate * .48 + p.phase) % 1;
      if (p.index < 15) {
        const a = p.index*2.4 + .12*Math.sin(p.phase+t);
        const px = x + Math.cos(a)*size*p.distance;
        const py = y + Math.sin(a)*size*(p.distance+.02) - phase*size*.08;
        const n = Math.round(Math.sin(phase*Math.PI) * (2+p.index%4));
        if (n > 1) star(air,px,py,n,edge,fill);
      } else {
        const px = x + Math.cos(p.angle)*size*(.37+Math.sin(phase*3)*.21);
        const py = y + size*(.51-phase);
        air.fillStyle = p.index%2 ? edge : fill;
        air.globalAlpha = Math.sin(phase*Math.PI);
        air.fillRect(Math.round(px), Math.round(py), 1+p.index%2, Math.ceil(phase*level*2));
        air.globalAlpha = 1;
      }
      if(p.index < 10) {
        const x = (p.phase*W + t*(9+p.rate*12))%(W+30)-15;
        const y = H*(.16 + p.index*.084) + Math.sin(t*1.4+p.index*7)*9;
        if(p.index%2) leaf(x,y,Math.sin(t*3+p.index));
        else dust.fillStyle = '#fff9b5', dust.fillRect(Math.round(x), Math.round(y), 2, 2);
      }
    }
    if(home || level>=2) {
      for(let j=0;j<4;++j) {
        const a = t*1.35+j*1.57;
        const c = Math.sin(a)>0 ? dust : air;
        const px = x+Math.cos(a)*size*.56;
        const py = y+size*(.26+Math.sin(a)*.12-Math.cos(a)*.07);
        star(c,px,py,2+j%2, edge, '#fff');
      }
    }
    debris = debris.filter(d => {
      d.life -= dt;
      if (d.life<=0) return false;
      d.x += d.vx*dt;
      d.y += d.vy*dt;
      d.vy += dt*(d.finale? H*.34 : size*2.4);
      dust.fillStyle=d.color;
      dust.fillRect(Math.round(d.x),Math.round(d.y),d.finale ? 3 : 2, d.finale ? Math.sin(d.life*15)*5 : 2);
      return true;
    });
  }
  let last = -100;
  function animate(now) {
    requestAnimationFrame(animate);
    if (now-last<32 && now>last) return;
    drawScene(reduced.matches ? 0 : now/1000, Math.min(.06,(now-last)/1000));
    last = now;
  }
  requestAnimationFrame(animate);
  return {pose,burst,resize, setLevel(n){level=n;}};
})();
