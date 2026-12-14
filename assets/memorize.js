// Appendix > Learn by Heart. CSS does the hiding, from data-level on #mem and
// .shown on a phrase; this picks the passage and level and reveals phrases.
(() => {
  const mem = document.getElementById('mem'), html = document.documentElement;
  const select = document.getElementById('mem-passage');
  const bar = mem.querySelector('.mem-bar'), next = document.getElementById('mem-next');
  const levels = [...mem.querySelectorAll('button[data-level]')];
  const boxes = [...mem.querySelectorAll('[data-option]')];
  const KEY = 'siddur-memorize';
  let st = { passage: select.value, level: 'full', winter: true, rain: true, mz: false };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  if (![...select.options].some(o => o.value === st.passage)) st.passage = select.options[0].value;

  const list = () => document.getElementById('mem-' + st.passage);
  // Phrases still to say, in order, leaving out the other season's line.
  const left = () => [...list().querySelectorAll('.mem-item:not(.shown)')].filter(li => li.offsetParent);
  const cover = () => mem.querySelectorAll('.shown').forEach(li => li.classList.remove('shown'));

  function render() {
    // "No nikkudh" needs Hebrew on screen. With neither script on, CSS shows Hebrew.
    const noHebrew = html.classList.contains('show-translit') && !html.classList.contains('show-hebrew');
    if (noHebrew && st.level === 'bare') st.level = 'full';
    mem.dataset.level = st.level;
    select.value = st.passage;
    mem.querySelectorAll('.mem-list').forEach(l => { l.hidden = l !== list(); });
    levels.forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.level === st.level);
      if (b.dataset.level === 'bare') b.disabled = noHebrew;
    });
    boxes.forEach(b => {
      b.checked = st[b.dataset.option];
      b.parentElement.hidden = !list().querySelector('.mem-' + b.dataset.option);
      mem.classList.toggle('on-' + b.dataset.option, b.checked);
    });
    bar.hidden = st.level === 'full';
    progress();
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }
  function progress() {
    const n = left().length;
    next.disabled = !n;
    next.textContent = n ? 'Next phrase (' + n + ' left)' : 'Done';
  }

  select.addEventListener('change', () => { st.passage = select.value; cover(); render(); });
  levels.forEach(b => b.addEventListener('click', () => { st.level = b.dataset.level; cover(); render(); }));
  boxes.forEach(b => b.addEventListener('change', () => { st[b.dataset.option] = b.checked; render(); }));
  mem.addEventListener('click', e => {
    const p = e.target.closest('.mem-phrase');
    if (p && st.level !== 'full') { p.parentElement.classList.toggle('shown'); progress(); }
  });
  // The season switch on the line itself; focus follows to the line that replaces it.
  mem.addEventListener('click', e => {
    if (!e.target.closest('.mem-season')) return;
    st.winter = !st.winter;
    render();
    list().querySelector((st.winter ? '.mem-winter' : '.mem-summer') + ' .mem-season').focus();
  });
  next.addEventListener('click', () => {
    const li = left()[0];
    li.classList.add('shown');
    li.scrollIntoView({ block: 'center' });
    progress();
  });
  document.getElementById('mem-reset').addEventListener('click', () => { cover(); progress(); list().scrollIntoView({ block: 'center' }); });
  // siddur.js flips the script classes; its listener is on the buttons, so wait for it.
  document.querySelector('.siddur-display-toggle').addEventListener('click', () => setTimeout(render));
  render();
})();
