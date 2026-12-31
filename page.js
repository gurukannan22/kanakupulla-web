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
    $('facts').textContent = `Beta version ${release.name}, ${size} MB, for Android 7 or later`;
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
    // The page describes one version by hand. A later one shows its own notes.
    const described = $('latest').dataset.version === release.name;
    $('news').hidden = described || !$('notes').children.length;
  })
  .catch(() => {});

// Gold loan payoff. It counts interest by the day and pays it first, as the
// app does, for a pledge with no interest due yet.
const pay = document.getElementById('pay');
const inRupees = (amount) => `₹${Math.round(amount).toLocaleString('en-IN')}`;
function showPayoff() {
  const today = new Date();
  let owed = 120000;
  let interest = 0;
  let months = 0;
  let day = today;
  while (owed > 0) {
    months++;
    const next = new Date(today.getFullYear(), today.getMonth() + months, Math.min(today.getDate(), 28));
    const due = (owed * 0.09 * Math.round((next - day) / 864e5)) / 365;
    interest += due;
    owed = Math.max(0, owed + due - pay.value);
    day = next;
  }
  document.getElementById('pay-now').textContent = `${inRupees(pay.value)} a month`;
  document.getElementById('pay-result').innerHTML =
    `Home by <strong>${day.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</strong>, after ${inRupees(interest)} of interest.`;
}
pay.addEventListener('input', showPayoff);
document.getElementById('payoff').hidden = false;
showPayoff();
