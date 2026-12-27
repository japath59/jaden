// j.path: the page works without this file; everything here is an extra.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// 1. highlight the current section in the nav
const navLinks = $$('.nav a');
const sections = navLinks.map(a => $(a.getAttribute('href')));
function markSection() {
  let current = -1;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
  if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
  navLinks.forEach((a, i) => i === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', markSection, { passive: true });
addEventListener('resize', markSection);
markSection();

// 2. the gallery link also opens the gallery
const gallery = $('.gallery');
const openGallery = () => { gallery.open = true; };
$('.nav a[href="#gal"]').addEventListener('click', openGallery);
if (location.hash === '#gal') openGallery();

// 3. smooth expand / collapse for project rows
$$('.row').forEach(row => {
  let anim;
  $('summary', row).addEventListener('click', e => {
    if (calm.matches || !row.animate) return;
    e.preventDefault();
    const opening = !row.open || row.dataset.closing === '1';
    const from = row.offsetHeight;
    if (anim) anim.cancel();
    row.dataset.closing = opening ? '' : '1';
    row.open = true;
    const to = opening ? row.offsetHeight : $('summary', row).offsetHeight + 1;
    row.style.overflow = 'hidden';
    anim = row.animate({ height: [from + 'px', to + 'px'] }, { duration: 240, easing: 'ease-out' });
    anim.onfinish = () => { row.open = opening; row.dataset.closing = ''; row.style.overflow = ''; anim = null; };
  });
});

// 4. photo viewer: arrow keys, escape, swipe
const box = $('#box'), big = $('img', box), shots = $$('.photos a');
let at = 0;
function show(i) {
  at = (i + shots.length) % shots.length;
  big.src = shots[at].href;
  big.alt = $('img', shots[at]).alt;
  $('#count').textContent = `${at + 1} / ${shots.length}`;
}
if (box.showModal) {
  shots.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); show(i); box.showModal(); }));
  $$('[data-go]', box).forEach(b => b.addEventListener('click', () => show(at + Number(b.dataset.go))));
  $('[data-close]', box).addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => shots[at].focus());
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  let x0 = null;
  big.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  big.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
    x0 = null;
  });
}

// 5. copy email
const copy = $('#copy'), said = $('#copied');
copy.hidden = false;
let timer;
copy.addEventListener('click', async () => {
  let text = '[ copied ]';
  try { await navigator.clipboard.writeText(copy.dataset.email); said.textContent = 'email copied'; }
  catch { text = copy.dataset.email; said.textContent = copy.dataset.email; }
  copy.textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => { copy.textContent = '[ copy email ]'; said.textContent = ''; }, 2500);
});

// 6. fade in on scroll (only things still below the screen)
if ('IntersectionObserver' in window && !calm.matches) {
  const io = new IntersectionObserver(list => list.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('seen');
    en.target.classList.remove('wait');
    io.unobserve(en.target);
  }));
  $$('.prose, .now, .key, .tour, .gallery').forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); io.observe(el); }
  });
}
