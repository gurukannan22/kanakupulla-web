// release.json is written by the app's release workflow. Without it the page
// still works: the button always points at the newest download.
fetch('release.json', { cache: 'no-cache' })
  .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
  .then((release) => {
    const $ = (id) => document.getElementById(id);
    if (!release.code) {
      const button = $('download');
      button.removeAttribute('href');
      button.querySelector('span').textContent = 'First version coming soon';
      return;
    }
    const size = Math.max(1, Math.round(release.size / 1e6));
    $('facts').textContent = `Version ${release.name}, ${size} MB, for Android 7 or later`;
    $('hash').textContent = release.sha256;
    $('name').textContent = release.name;
    $('date').dateTime = release.date;
    $('date').textContent = new Date(`${release.date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const lines = (release.notes || '').split('\n').map((line) => line.replace(/^[•\s]+/, ''));
    for (const line of lines.filter(Boolean)) {
      const item = document.createElement('li');
      item.textContent = line;
      $('notes').append(item);
    }
    $('news').hidden = !$('notes').children.length;
  })
  .catch(() => {});
