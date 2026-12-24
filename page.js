document.documentElement.classList.add('js');

// Accounts: how far the section has scrolled chooses the account, and the
// page takes its colour. Without this script the captions show as a list.
const story = document.getElementById('story');
const captions = [...story.querySelectorAll('.caption')];
const screens = [...story.querySelectorAll('picture')];
const nav = document.getElementById('nav');
const coloured = [story, document.getElementById('together')];
let shown = 0;
let waiting = false;

function follow() {
  waiting = false;
  const line = nav.offsetHeight / 2;
  nav.classList.toggle('over', coloured.some((part) => {
    const { top, bottom } = part.getBoundingClientRect();
    return top <= line && bottom > line;
  }));
  const box = story.getBoundingClientRect();
  const done = -box.top / (box.height - innerHeight);
  const step = Math.min(captions.length - 1, Math.max(0, Math.floor(done * captions.length)));
  if (step === shown) return;
  shown = step;
  captions.forEach((caption, i) => caption.classList.toggle('on', i === step));
  screens.forEach((screen, i) => screen.classList.toggle('on', i === step));
  story.style.setProperty('--c', captions[step].dataset.color);
}
function queue() {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(follow);
}
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
follow();

// release.json is written by the app's release workflow. If it can't be read,
// the buttons still point at the newest download.
fetch('release.json', { cache: 'no-cache' })
  .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
  .then((release) => {
    const $ = (id) => document.getElementById(id);
    if (!release.code) {
      for (const button of document.querySelectorAll('.js-download')) {
        button.removeAttribute('href');
        button.textContent = button.dataset.soon;
      }
      return;
    }
    const size = Math.max(1, Math.round(release.size / 1e6));
    $('facts').textContent = `Version ${release.name}, ${size} MB, for Android 7 or later`;
    $('hash').textContent = release.sha256;
    $('name').textContent = release.name;
    $('date').dateTime = release.date;
    $('date').textContent = `Released ${new Date(`${release.date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })}`;
    const lines = (release.notes || '').split('\n').map((line) => line.replace(/^[•\s]+/, ''));
    for (const line of lines.filter(Boolean)) {
      const item = document.createElement('li');
      item.textContent = line;
      $('notes').append(item);
    }
    $('news').hidden = !$('notes').children.length;
  })
  .catch(() => {});
