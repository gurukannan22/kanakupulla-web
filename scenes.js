// One pinned scene for each feature: the brands it knows, a trip, renewals, planned payments and
// gold loans. motion.js calls these with the smoothed scroll position.
import { $, $$, clamp, mix, part, pose, thicken } from './tools.js';

const rupees = (amount) => `₹${Math.round(amount).toLocaleString('en-IN')}`;
let W, H, wide, at;

/* The names it knows: a globe of logos that opens out into a wall */

const brands = $('#brands');
const globe = $('.globe', brands);
const logos = $$('li', globe);
// Points spread evenly over a ball, from top to bottom.
const ball = logos.map((_, i) => {
  const y = 1 - ((i + 0.5) / logos.length) * 2;
  return { y, round: Math.sqrt(1 - y * y), turn: i * Math.PI * (3 - Math.sqrt(5)) };
});

function drawBrands(y, px, py) {
  const p = (y - at.brands.top) / H;
  if (p < -1 || p > 3.2) return;
  const gather = part(p, -0.75, 0.25);
  const across = wide ? 12 : 6;
  const down = logos.length / across;
  const radius = (wide ? Math.min(H * 0.26, W * 0.27) : Math.min(W * 0.41, H * 0.26)) * mix(2.6, 1, gather);
  const gap = wide ? Math.min(W * 0.92, 1180) / across : Math.min((W - 24) / across, (H * 0.6) / down);
  const spin = p * 2.6 + px * 0.5;
  const tilt = 0.32 - py * 0.3;
  logos.forEach((logo, i) => {
    const point = ball[i];
    const a = point.turn + spin;
    const x = Math.sin(a) * point.round;
    const z = Math.cos(a) * point.round;
    const yy = point.y * Math.cos(tilt) - z * Math.sin(tilt);
    const zz = point.y * Math.sin(tilt) + z * Math.cos(tilt);
    const column = i % across;
    const row = Math.floor(i / across);
    // The wall fills from the left, one column after another.
    const open = part(p, 1.05 + column * (wide ? 0.035 : 0.06), 1.6 + column * (wide ? 0.035 : 0.06));
    const wave = Math.sin(column * 0.75 + p * 4) * (wide ? 46 : 18) * open;
    const arc = Math.sin(open * Math.PI);
    logo.style.transform = pose(
      mix(x * radius, (column - (across - 1) / 2) * gap, open) - px * 20 * open,
      mix(yy * radius, (row - (down - 1) / 2) * gap, open) - arc * H * 0.08,
      mix(zz * radius, wave, open) + arc * 220,
      mix(-yy * 38, -py * 14, open),
      mix(x * 42, px * 16, open) + arc * 40,
    );
    // The far side of the globe is fainter.
    logo.style.opacity = mix(clamp(0.62 + zz * 0.75, 0.12, 1), 1, open) * clamp(gather * 1.6);
  });
}

/* A trip */

const trip = $('#trip');
const people = $$('.person', trip);
const beats = $$('.beats li', trip);
const tripScreens = $$('.screen picture', trip);
const tripPieces = $$('.piece', trip);
// In phone widths from the middle of the phone.
const seats = [
  { x: -0.98, y: -0.62, z: 120 },
  { x: 0.98, y: -0.74, z: 40 },
  { x: -1.0, y: 0.56, z: 170 },
  { x: 0.98, y: 0.48, z: 130 },
];
const KITTY = { x: 0, y: -0.3, z: 150 };
// Everyone pays into the kitty, then the three who owe pay Meera. Coins show
// who pays whom; more coins is a larger amount.
const pooled = seats.flatMap((seat, i) => [0, 1, 2].map((n) => ({ from: seat, to: KITTY, late: i * 0.07 + n * 0.1 })));
const settled = [[1, 1], [2, 2], [3, 4]].flatMap(([payer, count]) =>
  Array.from({ length: count }, (_, n) => ({ from: seats[payer], to: seats[0], late: payer * 0.08 + n * 0.1 })));
const coins = [];
let tripW;

function drawTrip(y, px, py) {
  const p = (y - at.trip.top) / H;
  if (p < -1 || p > 4.7) return;
  const enter = part(p, -0.7, 0.15);
  const kitty = part(p, 0.95, 1.3);
  const settle = part(p, 2.15, 2.5);
  const sx = wide ? Math.min(W * 0.21, 300) : 0;
  const sy = wide ? H * 0.03 : H * 0.215;
  const reach = wide ? 1 : 0.8;

  $('.scene', trip).style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
  $('.device', trip).style.transform = pose(px * -14, (1 - enter) * H * 0.5, 0, 8 - py * 8, mix(-40, 12, enter) - kitty * 20 + settle * 14 + px * 14, 0);
  const page = p < 1.05 ? 0 : 1;
  tripScreens.forEach((screen, i) => screen.classList.toggle('on', i === page));
  $('.dim', trip).style.opacity = part(p, 1.05, 1.3) * 0.5;
  tripPieces.forEach((piece, i) => {
    const up = i ? settle : kitty * (1 - settle);
    piece.style.transform = `translateZ(${(up * tripW * 0.36 + 12).toFixed(1)}px) scale(${1 + up * 0.08})`;
    piece.style.opacity = up > 0.02 ? 1 : 0;
  });

  const said = p < 1.05 ? 0 : p < 2.3 ? 1 : 2;
  people.forEach((person, i) => {
    const seat = seats[i];
    const come = part(p, -0.45 + i * 0.09, 0.25 + i * 0.09);
    person.style.transform = pose(
      seat.x * reach * tripW * mix(2.6, 1, come) - px * 34,
      seat.y * tripW * 1.12 + (1 - come) * 240 - py * 26,
      seat.z * (wide ? 1 : 0.4),
    );
    $$('small', person).forEach((small, n) => small.classList.toggle('on', n === said));
  });

  coins.forEach((coin, i) => {
    const pay = i < pooled.length ? pooled[i] : settled[i - pooled.length];
    const start = (i < pooled.length ? 1.1 : 2.45) + pay.late;
    const t = clamp((p - start) / 0.55);
    const x = mix(pay.from.x * reach, pay.to.x * reach, t) * tripW;
    const yy = mix(pay.from.y * 1.12, pay.to.y * 1.12, t) * tripW - 26 - Math.sin(t * Math.PI) * tripW * 0.3;
    coin.style.opacity = clamp(Math.min(t, 1 - t) * 9);
    coin.style.transform = pose(x, yy, 160 + Math.sin(t * Math.PI) * 130, 0, t * 900, t * 40);
  });

  beats.forEach((beat, i) => {
    const seen = part(p, [-0.4, 1.0, 2.2][i], [0, 1.25, 2.45][i]);
    const gone = i < 2 ? part(p, [0.75, 1.95][i], [1.0, 2.2][i]) : 0;
    beat.style.opacity = seen * (1 - gone);
    beat.style.transform = `translate3d(0, ${(1 - seen) * 50 - gone * 50}px, 0)`;
  });
}

/* Renewals */

const renewals = $('#renewals');
const plane = $('.days', renewals);
const due = $$('.due', renewals).map((tile) => ({
  tile,
  price: Number(tile.dataset.price),
  cap: $('.cap', tile),
  walls: $$('i', tile),
  tag: $('.tag', tile),
}));
const total = $('#due');
const everything = due.reduce((sum, { price }) => sum + price, 0);

function drawRenewals(y, px, py) {
  const p = (y - at.renewals.top) / H;
  if (p < -1 || p > 3.4) return;
  const lie = part(p, -0.7, 0.35);
  const rx = 54 * lie - py * 8;
  const rz = -34 * lie - part(p, 0.3, 2.3) * 16 + px * 10;
  plane.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
  const size = due[0].tile.offsetWidth;
  let sum = 0;
  due.forEach(({ tile, price, cap, walls, tag }, i) => {
    const up = part(p, 0.3 + i * 0.2, 0.62 + i * 0.2);
    sum += price * up;
    // A square root keeps ₹119 visible next to ₹9,400.
    const height = up * size * (0.25 + Math.sqrt(price) / 42);
    cap.style.transform = `translateZ(${height}px)`;
    // The two walls that face the reader: the front and the right.
    const inner = size * 0.06;
    walls[0].style.transform = `translate3d(0, ${size - 0.5}px, 0) rotateX(-90deg) translateY(${-height}px) scaleY(${height / 100})`;
    walls[1].style.transform = `translate3d(${size - inner - 0.5}px, ${size - inner}px, 0) rotateZ(-90deg) rotateX(-90deg) translateY(${-height}px) scaleY(${height / 100})`;
    // The label stands up and faces the reader however the plane turns.
    // Once the next one is up, only the price stays.
    tag.style.opacity = part(up, 0.5, 1);
    tag.classList.toggle('short', i < due.length - 1 && p > 0.3 + (i + 1) * 0.2 + 0.1);
    tag.style.transform = `translate3d(${i === due.length - 1 ? -84 : -50}%, -50%, ${height + size * 0.62}px) rotateZ(${(-rz).toFixed(2)}deg) rotateX(${(-rx).toFixed(2)}deg)`;
    tile.style.zIndex = i + 1;
  });
  total.textContent = rupees(p < 0.3 ? 0 : Math.abs(sum - everything) < 1 ? everything : sum);
}

/* Planned payments */

const road = $('#road');
const bills = $$('.bill', road);
const GAP = 1000;
// This phone waits out of sight, so the browser would load its picture late.
$('.device img', road).loading = 'eager';

function drawRoad(y, px, py) {
  const p = (y - at.road.top) / H;
  if (p < -1 || p > 4.9) return;
  const travel = clamp((p + 0.5) / 3.1) * (GAP * bills.length + 300);
  $('.floor', road).style.setProperty('--run', `${travel.toFixed(1)}px`);
  bills.forEach((bill, i) => {
    const z = travel - 600 - i * GAP;
    const side = i % 2 ? 1 : -1;
    const spread = wide ? Math.min(W * 0.17, 260) : W * 0.09;
    bill.style.visibility = z > 560 || z < -5200 ? 'hidden' : '';
    bill.style.opacity = Math.min(clamp((z + 5200) / 1500), clamp((560 - z) / 220));
    bill.style.transform = pose(side * spread * (1 + Math.max(0, z) / 260) - px * 40, -py * 24, z, 0, side * -14 + px * 8);
    bill.style.zIndex = bills.length - i;
  });
  const come = part(p, 2.3, 3.0);
  const phone = $('.device', road);
  phone.style.visibility = come > 0 ? '' : 'hidden';
  phone.style.transform = pose(0, mix(0, H * (wide ? 0.19 : 0.14), come), mix(-3000, 0, come), mix(0, 10, come) - py * 8, mix(-32, 0, come) + px * 14);
}

/* Gold loans */

const gold = $('#gold');
const vault = $('.vault', gold);
const bangles = [];

function castBangle(width, thick, slices) {
  const bangle = document.createElement('div');
  bangle.className = 'bangle';
  for (let i = 0; i < slices; i++) {
    // Slices are widest in the middle, so the band looks round.
    const t = (i / (slices - 1)) * 2 - 1;
    const round = Math.sqrt(1 - t * t * 0.86);
    const slice = document.createElement('i');
    const size = width + round * thick;
    slice.style.width = slice.style.height = `${size}px`;
    slice.style.borderWidth = `${thick * round}px`;
    const light = mix(38, 68, (t + 1) / 2);
    slice.style.borderColor = `hsl(44 88% ${light + 12}%) hsl(40 78% ${light - 6}%) hsl(36 80% ${light - 16}%) hsl(43 84% ${light + 4}%)`;
    slice.style.transform = `translateZ(${t * thick * 0.8}px)`;
    bangle.append(slice);
  }
  vault.append(bangle);
  return bangle;
}

function drawGold(y, px, py) {
  const p = (y - at.gold.top) / H;
  if (p < -1 || p > 2.7) return;
  const enter = part(p, -0.8, 0.2);
  vault.style.transform = `rotateX(${(6 - py * 8).toFixed(2)}deg) rotateY(${(mix(-50, -16, enter) + p * 12 + px * 14).toFixed(2)}deg)`;
  const spin = p * 150;
  bangles.forEach((bangle, i) => {
    const drop = part(p, -0.6 + i * 0.25, 0.35 + i * 0.25);
    const rest = [0.42, -0.1, -0.62][i] * vault.offsetWidth;
    bangle.style.transform = `translateY(${mix(-H * 1.1, rest, drop)}px) rotateY(${spin * (i % 2 ? -1 : 1)}deg) rotateX(${mix(20, 78 + [4, -7, 6][i], drop)}deg)`;
  });
}

export function measureScenes(width, height, isWide, place) {
  const resized = width !== W || height !== H;
  W = width;
  H = height;
  wide = isWide;
  at = { brands: place(brands), trip: place(trip), renewals: place(renewals), road: place(road), gold: place(gold) };
  if (!resized) return;

  const logoW = wide ? Math.min(84, H * 0.086, W * 0.062) : Math.min(50, W * 0.125, H * 0.062);
  brands.style.setProperty('--logo', `${logoW}px`);

  tripW = wide ? Math.min(270, H * 0.31, W * 0.2) : Math.min(190, W * 0.46, H * 0.23);
  trip.style.setProperty('--size', `${tripW}px`);
  thicken($('.device', trip), tripW, wide ? 10 : 6);
  if (!coins.length) {
    for (let i = 0; i < pooled.length + settled.length; i++) {
      const coin = document.createElement('span');
      coin.className = 'coin';
      coin.textContent = '₹';
      $('.scene', trip).append(coin);
      coins.push(coin);
    }
  }

  const billW = wide ? Math.min(300, H * 0.33) : Math.min(230, H * 0.27);
  road.style.setProperty('--size', `${billW}px`);
  thicken($('.device', road), billW, wide ? 10 : 6);

  const goldW = wide ? Math.min(270, H * 0.31, W * 0.2) : Math.min(150, H * 0.175);
  gold.style.setProperty('--size', `${goldW}px`);
  thicken($('.device', gold), goldW, wide ? 10 : 6);
  bangles.splice(0).forEach((bangle) => bangle.remove());
  for (let i = 0; i < 3; i++) bangles.push(castBangle(goldW * 1.5, goldW * [0.075, 0.055, 0.075][i], wide ? 24 : 15));
}

export function drawScenes(y, px, py) {
  drawBrands(y, px, py);
  drawTrip(y, px, py);
  drawRenewals(y, px, py);
  drawRoad(y, px, py);
  drawGold(y, px, py);
}
