// The page's 3D. Everything here is drawn from the scroll position, the
// pointer and, on the first screen, a slow float. With reduced motion, or
// without this script, the page shows the same content standing still. A phone
// held sideways is too short for the pinned scenes, so it gets that page too.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce), (max-height: 30rem)').matches) return;
  const root = document.documentElement;
  root.classList.add('motion');

  const $ = (query, from = document) => from.querySelector(query);
  const $$ = (query, from = document) => [...from.querySelectorAll(query)];
  const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
  const mix = (from, to, t) => from + (to - from) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  /** How far [value] is from [start] to [end], eased, from 0 to 1. */
  const part = (value, start, end) => ease(clamp((value - start) / (end - start)));

  const nav = $('#nav');
  const film = $('#film');
  const lift = $('#lift');
  const dusk = $('#dusk');
  const together = $('#together');
  const vow = $('#vow');
  const hero = $('.hero');
  const lead = $('.lead');
  const sats = $$('.sat');
  const floods = $$('.flood');
  const captions = $$('.caption');
  const colours = captions.map((caption) => caption.dataset.color);
  const screens = $$('picture', lead);
  const pieces = $$('.piece');
  const steps = $$('li', lift);
  const duo = $$('.duo .device');
  const flow = $('.flow');
  const cards = $$('li', flow);
  const tiles = $$('.tile');

  let W, H, wide, leadW, heroEnd, places;

  function thicken(device, slices) {
    const depth = leadW * 0.085;
    $$('.rim, .side, .back, .key', device).forEach((part) => part.remove());
    $('.phone', device).style.transform = `translateZ(${depth / 2 + 0.5}px)`;
    for (let i = 0; i < slices; i++) {
      const rim = document.createElement('i');
      rim.className = 'rim';
      rim.style.transform = `translateZ(${mix(-depth / 2, depth / 2, i / (slices - 1))}px)`;
      device.append(rim);
    }
    for (const turn of [-90, 90]) {
      const side = document.createElement('i');
      side.className = 'side';
      side.style.width = `${depth}px`;
      side.style.transform = `translateX(-50%) rotateY(${turn}deg) translateZ(${leadW / 2 + 0.5}px)`;
      device.append(side);
    }
    if (device !== lead) return;
    for (const [top, height] of [[24, 8], [35, 15]]) {
      const key = document.createElement('i');
      key.className = 'key';
      key.style.top = `${top}%`;
      key.style.height = `${height}%`;
      device.append(key);
    }
    const back = document.createElement('div');
    back.className = 'back';
    back.innerHTML = '<span class="lens"></span><img src="assets/logo.svg" alt="">';
    back.style.transform = `rotateY(180deg) translateZ(${depth / 2 + 0.5}px)`;
    device.append(back);
  }

  function measure() {
    const width = root.clientWidth;
    const height = $('.stage', film).clientHeight;
    // A phone's address bar changes the height while scrolling; ignore that.
    if (width === W && Math.abs(height - H) < 2) return place();
    W = width;
    H = height;
    wide = W >= 768;
    root.style.setProperty('--bar', `${nav.offsetHeight}px`);
    leadW = wide ? Math.min(340, H * 0.38, W * 0.34) : Math.min(290, W * 0.72, H * 0.34);
    root.style.setProperty('--lead', `${leadW}px`);
    root.style.setProperty('--lift', `${wide ? Math.min(300, H * 0.33, W * 0.26) : Math.min(220, H * 0.25)}px`);
    heroEnd = hero.offsetTop + hero.offsetHeight;
    thicken(lead, wide ? 20 : 12);
    sats.forEach((sat) => thicken(sat, wide ? 8 : 5));
    place();
  }

  function place() {
    const at = (element) => {
      const box = element.getBoundingClientRect();
      return { top: box.top + scrollY, height: box.height };
    };
    places = { film: at(film), lift: at(lift), dusk: at(dusk), together: at(together), vow: at(vow), duo: at($('.duo')), tiles: tiles.map(at) };
  }

  const pose = (x, y, z, rx, ry, rz) =>
    `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) ` +
    `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;

  // Where each phone floats on the first screen: x in widths, y in heights.
  const orbit = [
    { x: -0.43, y: 0.0, z: -520, rx: 12, ry: 38, rz: -10 },
    { x: -0.27, y: 0.12, z: -160, rx: 20, ry: 32, rz: -9 },
    { x: 0.27, y: 0.12, z: -160, rx: 20, ry: -32, rz: 9 },
    { x: 0.43, y: -0.04, z: -520, rx: 12, ry: -38, rz: 10 },
  ];

  const OPEN = 1.1; // screens of scrolling from the first view to the first account
  const HOLD = 0.5;
  const SPIN = 0.8;

  function drawFilm(y, time, px, py) {
    const p = (y - places.film.top) / H;
    if (p > 6.6) return;
    const open = part(p, 0.05, OPEN);
    const still = 1 - open;

    // Words leave upwards, a little faster than the page.
    const gone = clamp(p / 0.6);
    hero.style.transform = `translate3d(0, ${-gone * H * 0.34}px, 0)`;
    hero.style.opacity = 1 - gone;
    hero.style.visibility = gone === 1 ? 'hidden' : '';

    // Which account, and how far through the spin to the next one.
    const run = clamp(p - OPEN - HOLD, 0, 3 * (SPIN + HOLD) - 0.001);
    const step = Math.floor(run / (SPIN + HOLD));
    const raw = clamp((run - step * (SPIN + HOLD)) / SPIN);
    const spin = ease(raw);
    const shown = spin > 0.5 ? step + 1 : step;
    const air = Math.sin(spin * Math.PI);

    const startY = heroEnd + leadW * 1.1 * 0.86 + 44 - H / 2;
    const homeX = wide ? Math.min(W * 0.23, 330) : 0;
    const homeY = wide ? H * 0.025 : H - H / 2 - leadW * 1.1 + leadW * 0.42;
    const float = Math.sin(time / 1700) * 7 * still;
    const x = mix(0, homeX, open);
    const yy = mix(startY, homeY, open) + float;
    const turn = 360 * (step + spin) + mix(-18, wide ? -14 : 0, open) + px * 12;
    lead.style.transform = pose(x, yy, mix(-60, 0, open) - air * 160, mix(26, 3, open) - py * 8 + air * 8, turn, mix(5, 0, open) + air * 7);
    lead.style.setProperty('--glare', `${clamp(((((turn + 180) % 360) + 360) % 360 - 180) * 1.2, -60, 60)}%`);
    screens.forEach((screen, i) => screen.classList.toggle('on', i === shown));

    // The others fly past the camera.
    sats.forEach((sat, i) => {
      const o = orbit[i];
      const side = Math.sign(o.x);
      const reach = wide ? 1 : 1.55;
      const drift = Math.sin(time / 1500 + i * 1.7) * 11 * still;
      const near = 1 + o.z / 900;
      const fly = open * open;
      sat.style.visibility = open > 0.97 ? 'hidden' : '';
      sat.style.transform = pose(
        (o.x * reach + side * fly * 0.7) * W - px * 46 * near,
        startY + o.y * H - H * (o.z < -300 ? 0.34 : 0) - fly * H * 0.5 + drift - py * 34 * near,
        o.z + fly * 1150,
        o.rx - py * 8,
        o.ry - side * fly * 60 + px * 10,
        o.rz + side * fly * 26,
      );
    });

    // Colour floods out from behind the phone.
    const cx = W / 2 + x;
    const cy = H / 2 + yy;
    const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 20;
    const first = part(p, 0.3, 0.95);
    floods[0].style.background = colours[step];
    floods[0].style.clipPath = first === 1 ? 'none' : `circle(${first * far}px at ${cx}px ${cy}px)`;
    const wash = part(raw, 0.12, 0.88);
    floods[1].style.background = colours[Math.min(step + 1, 3)];
    floods[1].style.clipPath = `circle(${wash * far}px at ${cx}px ${cy}px)`;

    captions.forEach((caption, i) => {
      let seen = 0;
      let away = 0;
      if (i === step) {
        const enter = i === 0 ? part(p, 0.8, OPEN + 0.1) : 1;
        const leave = part(raw, 0, 0.42);
        seen = enter * (1 - leave);
        away = (1 - enter) * 70 - leave * 70;
      } else if (i === step + 1) {
        seen = part(raw, 0.56, 1);
        away = (1 - seen) * 70;
      }
      caption.style.opacity = seen;
      caption.style.transform = `translate3d(${px * -10}px, calc(${wide ? '-50%' : '0px'} + ${away}px), 0)`;
    });
  }

  function drawLift(y, px, py) {
    const p = (y - places.lift.top) / H;
    if (p < -1 || p > 3.8) return;
    const tip = part(p, -0.35, 0.45);
    const close = part(p, 2.45, 2.8);
    const lean = tip * (1 - close * 0.25);
    const device = $('.device', lift);
    device.style.transform =
      `translate3d(0, ${wide ? tip * 20 : 0}px, 0) rotateX(${(52 * lean - py * 5).toFixed(2)}deg) ` +
      `rotateZ(${(-36 * lean + px * 6).toFixed(2)}deg)`;
    const reach = leadW * (wide ? 0.62 : 0.4);
    let raised = 0;
    pieces.forEach((piece, i) => {
      const up = part(p, 0.35 + i * 0.5, 0.85 + i * 0.5);
      if (up > 0.3) raised = i;
      piece.style.transform = `translateZ(${(up * reach * (1 - i * 0.2) + 1).toFixed(1)}px)`;
      piece.style.opacity = up > 0 ? 1 : 0;
    });
    $('.dim', lift).style.opacity = part(p, 0.35, 0.9) * 0.75;
    steps.forEach((item, i) => item.classList.toggle('on', i === raised));
  }

  function drawDusk(y, px, py) {
    const p = (y - places.dusk.top) / H;
    if (p < -1 || p > 2.6) return;
    const cut = 1 - part(p, 0.15, 1.35);
    $('.night', dusk).style.setProperty('--cut', `${(cut * 100).toFixed(2)}%`);
    const turn = mix(24, -24, clamp((p + 0.6) / 2.6));
    for (const device of $$('.device', dusk)) {
      device.style.transform = `translate(-50%, -50%) rotateY(${(turn + px * 10).toFixed(2)}deg) rotateX(${(4 - py * 8).toFixed(2)}deg)`;
    }
  }

  function drawPassing(y, px, py) {
    // Two phones open like a book as they rise into view.
    const open = part(y + H, places.duo.top - H * 0.05, places.duo.top + H * 0.95);
    duo.forEach((device, i) => {
      const side = i ? -1 : 1;
      device.style.transform =
        `translate3d(${side * (1 - open) * leadW * 0.5}px, ${(1 - open) * 120}px, 0) ` +
        `rotateY(${(side * mix(78, 20, open) + px * 8).toFixed(2)}deg) rotateX(${(mix(18, 5, open) - py * 5).toFixed(2)}deg)`;
    });
    // Phones inside the tiles move more slowly than the page.
    tiles.forEach((tile, i) => {
      const box = places.tiles[i];
      const seen = clamp((y + H - box.top) / (H + box.height));
      if (seen > 0 && seen < 1) $('.phone', tile).style.transform = `translate3d(0, ${((0.5 - seen) * 110).toFixed(1)}px, 0)`;
    });
    const read = clamp((y + H * 0.82 - places.vow.top) / (places.vow.height + H * 0.12));
    words.forEach((word, i) => {
      word.style.opacity = mix(0.16, 1, clamp(read * (words.length + 5) - i, 0, 5) / 5);
    });
  }

  // The gallery: phones turn to face you as they reach the middle.
  function drawFlow() {
    const middle = flow.scrollLeft + flow.clientWidth / 2;
    for (const card of cards) {
      const off = clamp((card.offsetLeft - flow.offsetLeft + card.offsetWidth / 2 - middle) / card.offsetWidth, -2.4, 2.4);
      const near = 1 - Math.min(1, Math.abs(off));
      card.firstElementChild.style.transform =
        `translate3d(${(-off * 26).toFixed(1)}px, 0, ${(-Math.min(2, Math.abs(off)) * 130).toFixed(1)}px) rotateY(${(-clamp(off, -1.2, 1.2) * 38).toFixed(2)}deg)`;
      card.style.setProperty('--near', near);
      for (const text of $$('h3, p', card)) text.style.opacity = mix(0.15, 1, near);
    }
  }

  // One word at a time, still one sentence to a screen reader.
  const line = $('h2', vow);
  const words = line.textContent.split(' ').map((text) => {
    const word = document.createElement('span');
    word.textContent = text;
    return word;
  });
  line.replaceChildren(...words.flatMap((word) => [word, ' ']));

  // Tiles lean towards the pointer.
  if (matchMedia('(hover: hover)').matches) {
    for (const tile of tiles) {
      tile.addEventListener('pointermove', (event) => {
        const box = tile.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        tile.style.transform = `perspective(1100px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg)`;
      });
      tile.addEventListener('pointerleave', () => (tile.style.transform = ''));
    }
  }

  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0, scroll: scrollY };
  let last = 0;
  let running = false;

  function frame(now) {
    const passed = Math.min(64, now - last || 16);
    last = now;
    const follow = 1 - Math.exp(-passed / 95);
    eased.scroll += (scrollY - eased.scroll) * follow;
    eased.x += (pointer.x - eased.x) * follow * 0.6;
    eased.y += (pointer.y - eased.y) * follow * 0.6;
    const y = eased.scroll;
    drawFilm(y, now, eased.x, eased.y);
    drawLift(y, eased.x, eased.y);
    drawDusk(y, eased.x, eased.y);
    drawPassing(y, eased.x, eased.y);

    const bar = nav.offsetHeight / 2;
    const film = scrollY - places.film.top;
    const pair = places.together;
    nav.classList.toggle('over',
      (film > H * 0.72 && film + bar < places.film.height) ||
      (scrollY - places.dusk.top > H * 1.2 && scrollY + bar < places.dusk.top + places.dusk.height) ||
      (scrollY + bar > pair.top && scrollY + bar < pair.top + pair.height));

    const settled = Math.abs(scrollY - y) < 0.3 && Math.abs(pointer.x - eased.x) + Math.abs(pointer.y - eased.y) < 0.002;
    // The first screen keeps floating; anywhere else the loop stops at rest.
    running = !settled || film < H;
    if (running) requestAnimationFrame(frame);
  }
  function wake() {
    if (running) return;
    running = true;
    last = 0;
    requestAnimationFrame(frame);
  }

  addEventListener('scroll', wake, { passive: true });
  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = event.clientX / innerWidth - 0.5;
    pointer.y = event.clientY / innerHeight - 0.5;
    wake();
  }, { passive: true });
  flow.addEventListener('scroll', () => requestAnimationFrame(drawFlow), { passive: true });
  new ResizeObserver(() => {
    measure();
    drawFlow();
    wake();
  }).observe(document.body);

  measure();
  // Start in the middle, with a phone turning away on each side.
  flow.scrollLeft = cards[2].offsetLeft - cards[0].offsetLeft;
  drawFlow();
  wake();
})();

// The gallery's arrows work with or without motion.
for (const button of document.querySelectorAll('.arrows button')) {
  button.addEventListener('click', () => {
    const flow = document.querySelector('.flow');
    const [first, second] = flow.children;
    flow.scrollBy({ left: button.dataset.go * (second.offsetLeft - first.offsetLeft), behavior: 'smooth' });
  });
}
