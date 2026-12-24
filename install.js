// The download and the install guide. The phone in the guide is drawn here in
// HTML and played like a short film: each frame shows one screen, then a finger
// taps [tap] on it. The steps beside it say the same in words.
import { $, $$ } from './tools.js';

const guide = $('#guide');
const screen = $('.demo', guide);
const steps = $$('.guide-steps li', guide);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const icon = '<img class="d-app" src="assets/icon.png" alt="">';
const row = (text, name = '', mark = '') => `<div class="d-row ${name}"><i>${mark}</i>${text}</div>`;
const sheet = (name, body, yes, no = 'Cancel') =>
  `<div class="d-dialog" data-on="${name}"><div class="d-card">${body}<div class="d-buttons"><span class="no">${no}</span><span class="yes">${yes}</span></div></div></div>`;
const gear = '<svg viewBox="0 0 24 24"><path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.4-2.4 1a7.4 7.4 0 0 0-1.8-1L15 3.4h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.4L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.4 2.4-1a7.4 7.4 0 0 0 1.8 1l.300 2.600h4l.400-2.600a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.400zM13 15.200a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.400z"/></svg>';
const shield = '<svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5zm-1.2 14-3.5-3.5 1.4-1.4 2.1 2.1 4.9-4.9 1.4 1.400z"/></svg>';

screen.innerHTML = `
  <div class="d-shot d-web" data-shot="web">
    <div class="d-bar"><b>kanakupulla-web.vercel.app</b></div>
    <div class="d-page">${icon}<h4>Every rupee,<br>in one book.</h4><span class="d-pill" data-tap="get">Download for Android</span></div>
    ${sheet('harm', '<h4>File might be harmful</h4><p>Do you want to download kanakupulla.apk anyway?</p>', 'Download anyway')}
    <div class="d-toast" data-on="saved">File downloaded</div>
  </div>
  <div class="d-shot d-home" data-shot="home">
    <div class="d-clock">10:24</div>
    <div class="d-dock"><span data-tap="play"><i class="d-play"></i>Play Store</span><span data-tap="files"><i class="d-files"></i>Files</span></div>
  </div>
  <div class="d-shot" data-shot="store">
    <div class="d-search"><span>Search apps and games</span><i class="d-me" data-tap="me">A</i></div>
    <div class="d-hero"></div>
    <div class="d-tiles">${'<i></i>'.repeat(6)}</div>
    <div class="d-dialog" data-on="menu"><div class="d-card d-menu">
      ${row('Manage apps and device')}${row('Payments and subscriptions')}${row('Play Protect', '" data-tap="protect', shield)}${row('Library')}${row('Settings')}
    </div></div>
  </div>
  <div class="d-shot" data-shot="protect">
    <div class="d-title">Play Protect<span class="d-gear" data-tap="gear">${gear}</span></div>
    <div class="d-shield">${shield}<h4>No harmful apps found</h4><p>Play Protect scanned today</p><span class="d-pill">Scan</span></div>
  </div>
  <div class="d-shot" data-shot="settings">
    <div class="d-title">Play Protect settings</div>
    <div class="d-set" data-tap="scan"><div><b>Scan apps with Play Protect</b><p>Checks your apps for harmful behaviour</p></div><i class="d-switch"></i></div>
    <div class="d-set"><div><b>Improve harmful app detection</b><p>Sends unknown apps to Google</p></div><i class="d-switch still"></i></div>
    ${sheet('pause', '<h4>Pause Play Protect instead?</h4><p>It turns back on by itself tomorrow.</p>', 'Pause', 'Turn off')}
    <div class="d-toast" data-on="safe">Play Protect is on again</div>
  </div>
  <div class="d-shot" data-shot="files">
    <div class="d-title">Downloads</div>
    <div class="d-file" data-tap="apk">${icon}<div><b>kanakupulla.apk</b><p>Just now</p></div></div>
    ${'<div class="d-file faint"><i></i><div><u></u><u></u></div></div>'.repeat(3)}
    ${sheet('source', '<p>Your phone isn’t allowed to install unknown apps from this source. You can change this in Settings.</p>', 'Settings')}
    ${sheet('ask', `<h4 class="d-name">${icon}Kanakupulla</h4><p>Do you want to install this app?</p>`, 'Install')}
    ${sheet('done', `<h4 class="d-name">${icon}Kanakupulla</h4><p>App installed.</p>`, 'Open', 'Done')}
  </div>
  <div class="d-shot" data-shot="source">
    <div class="d-title">Install unknown apps</div>
    <div class="d-set" data-tap="allow"><div><b>Allow from this source</b><p>For the app you opened the file with</p></div><i class="d-switch"></i></div>
  </div>
  <span class="d-finger"></span>`;

// step: which instruction; shot: which screen; on: what is open on it;
// off: switches that are off; tap: what the finger presses at the end.
const frames = [
  { step: 0, shot: 'web', tap: 'get' },
  { step: 0, shot: 'web', on: 'harm', tap: 'yes' },
  { step: 0, shot: 'web', on: 'saved' },
  { step: 1, shot: 'home', tap: 'play' },
  { step: 1, shot: 'store', tap: 'me' },
  { step: 1, shot: 'store', on: 'menu', tap: 'protect' },
  { step: 1, shot: 'protect', tap: 'gear' },
  { step: 1, shot: 'settings', tap: 'scan' },
  { step: 1, shot: 'settings', on: 'pause', tap: 'yes' },
  { step: 1, shot: 'settings', off: 'scan' },
  { step: 2, shot: 'home', tap: 'files' },
  { step: 2, shot: 'files', tap: 'apk' },
  { step: 2, shot: 'files', on: 'source', tap: 'yes' },
  { step: 2, shot: 'source', off: 'allow', tap: 'allow' },
  { step: 2, shot: 'source' },
  { step: 2, shot: 'files', on: 'ask', tap: 'yes' },
  { step: 2, shot: 'files', on: 'done' },
  { step: 3, shot: 'home', tap: 'play' },
  { step: 3, shot: 'store', tap: 'me' },
  { step: 3, shot: 'store', on: 'menu', tap: 'protect' },
  { step: 3, shot: 'protect', tap: 'gear' },
  { step: 3, shot: 'settings', off: 'scan', tap: 'scan' },
  { step: 3, shot: 'settings', on: 'safe' },
];
const LOOK = 1000; // time to read a screen before the finger moves
const MOVE = 650;
const PRESS = 350;
const REST = 1900; // a screen with nothing to press
const spans = frames.map((frame) => (frame.tap ? LOOK + MOVE + PRESS : REST));
const from = steps.map((_, i) => frames.findIndex((frame) => frame.step === i));

const finger = $('.d-finger', screen);
const toggle = $('.demo-toggle', guide);
let at = 0;
let spent = 0;
let last = 0;
let playing = false;
let seen = false;
let paused = calm.matches; // paused by the person, not by scrolling away

function show(index) {
  const frame = frames[index];
  at = index;
  for (const shot of $$('.d-shot', screen)) {
    shot.classList.toggle('on', shot.dataset.shot === frame.shot);
    for (const part of $$('[data-on]', shot)) part.classList.toggle('on', shot.dataset.shot === frame.shot && part.dataset.on === frame.on);
    for (const set of $$('.d-set[data-tap]', shot)) set.classList.toggle('off', set.dataset.tap === frame.off);
  }
  finger.classList.remove('press', 'here');
  steps.forEach((step, i) => {
    const open = i === frame.step;
    step.classList.toggle('on', open);
    $('button', step).setAttribute('aria-expanded', open);
  });
  guide.dataset.step = frame.step;
}

function target(frame) {
  const shot = $(`[data-shot="${frame.shot}"]`, screen);
  return frame.on && frame.tap === 'yes' ? $(`[data-on="${frame.on}"] .yes`, shot) : $(`[data-tap="${frame.tap}"]`, shot);
}

// Offsets, not getBoundingClientRect, because the phone is tilted.
function point(frame) {
  let element = target(frame);
  let x = element.offsetWidth / 2;
  let y = element.offsetHeight / 2;
  if (element.classList.contains('d-set')) x = element.offsetWidth * 0.86;
  for (; element && element !== screen; element = element.offsetParent) {
    x += element.offsetLeft;
    y += element.offsetTop;
  }
  finger.style.translate = `${x}px ${y}px`;
}

function progress() {
  const step = frames[at].step;
  let all = 0;
  let done = 0;
  frames.forEach((frame, i) => {
    if (frame.step !== step) return;
    all += spans[i];
    done += i < at ? spans[i] : i === at ? Math.min(spent, spans[i]) : 0;
  });
  steps.forEach((item, i) => item.style.setProperty('--done', i < step ? 1 : i > step ? 0 : done / all));
}

function tick(now) {
  if (!playing) return;
  spent += Math.min(100, now - last);
  last = now;
  const frame = frames[at];
  if (frame.tap && spent > LOOK && !finger.classList.contains('here')) {
    point(frame);
    finger.classList.add('here');
  } else if (frame.tap && spent > LOOK) point(frame);
  if (frame.tap && spent > LOOK + MOVE) finger.classList.add('press');
  progress();
  if (spent >= spans[at]) {
    if (at === frames.length - 1) {
      paused = true;
      return run();
    }
    spent = 0;
    show(at + 1);
  }
  requestAnimationFrame(tick);
}

function run() {
  const next = seen && !paused && !document.hidden;
  const ended = at === frames.length - 1 && spent >= spans[at];
  toggle.textContent = paused ? (ended ? 'Play again' : 'Play') : 'Pause';
  if (next === playing) return;
  playing = next;
  if (playing) {
    last = performance.now();
    requestAnimationFrame(tick);
  }
}

function go(step, play = !calm.matches) {
  spent = 0;
  // Standing still, a step shows its most useful screen.
  show(play ? from[step] : [1, 8, 15, 21][step]);
  progress();
  paused = !play;
  run();
}

steps.forEach((step, i) => $('button', step).addEventListener('click', () => go(i)));
toggle.addEventListener('click', () => {
  if (paused && at === frames.length - 1 && spent >= spans[at]) return go(0, true);
  paused = !paused;
  run();
});
document.addEventListener('visibilitychange', run);
new IntersectionObserver(([entry]) => {
  seen = entry.isIntersecting;
  run();
}, { threshold: 0.35 }).observe($('.demo-phone', guide));

guide.classList.add('live');
go(0);

// The file comes from GitHub. Asking for it in a hidden frame starts the
// download and leaves this page where it is; a plain link can open the GitHub
// app or an empty tab on a phone.
const said = $('#said');
const inApp = /; wv\)|Instagram|FBA[NV]|Line\//.test(navigator.userAgent);
for (const button of $$('.js-download')) {
  button.addEventListener('click', (event) => {
    if (!button.href) return;
    event.preventDefault();
    if (inApp) {
      said.textContent = 'This app’s browser can’t download files. Open this page in Chrome, then tap Download.';
    } else {
      $('#getter')?.remove();
      const frame = document.createElement('iframe');
      frame.id = 'getter';
      frame.hidden = true;
      frame.title = 'Download';
      frame.src = button.href;
      document.body.append(frame);
      said.replaceChildren('Your download has started. Follow these steps while it finishes. Nothing happening? ');
      const link = document.createElement('a');
      link.href = button.href;
      link.textContent = 'Use the direct link.';
      said.append(link);
      go(1);
    }
    said.hidden = false;
    guide.scrollIntoView({ behavior: 'instant', block: 'start' });
    said.focus({ preventScroll: true });
  });
}
