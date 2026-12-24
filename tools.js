// Small helpers shared by motion.js and scenes.js.
export const $ = (query, from = document) => from.querySelector(query);
export const $$ = (query, from = document) => [...from.querySelectorAll(query)];
export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (from, to, t) => from + (to - from) * t;
export const ease = (t) => t * t * (3 - 2 * t);
/** How far [value] is from [start] to [end], eased, from 0 to 1. */
export const part = (value, start, end) => ease(clamp((value - start) / (end - start)));

/** Places something by its middle, then turns it. */
export const pose = (x, y, z, rx = 0, ry = 0, rz = 0) =>
  `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) ` +
  `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;

const add = (parent, name) => {
  const element = document.createElement('i');
  element.className = name;
  parent.append(element);
  return element;
};

/** Gives a flat phone [width] px wide a rim, and a back if it turns round. */
export function thicken(device, width, slices, turns = false) {
  const depth = width * 0.085;
  device.style.setProperty('--lead', `${width}px`);
  $$('.rim, .side, .back, .key', device).forEach((old) => old.remove());
  $('.phone', device).style.transform = `translateZ(${depth / 2 + 0.5}px)`;
  for (let i = 0; i < slices; i++) {
    add(device, 'rim').style.transform = `translateZ(${mix(-depth / 2, depth / 2, i / (slices - 1))}px)`;
  }
  for (const turn of [-90, 90]) {
    const side = add(device, 'side');
    side.style.width = `${depth}px`;
    side.style.transform = `translateX(-50%) rotateY(${turn}deg) translateZ(${width / 2 + 0.5}px)`;
  }
  if (!turns) return;
  for (const [top, height] of [[24, 8], [35, 15]]) {
    const key = add(device, 'key');
    key.style.top = `${top}%`;
    key.style.height = `${height}%`;
  }
  const back = add(device, 'back');
  back.innerHTML = '<span class="lens"></span><img src="assets/logo.svg" alt="">';
  back.style.transform = `rotateY(180deg) translateZ(${depth / 2 + 0.5}px)`;
}
