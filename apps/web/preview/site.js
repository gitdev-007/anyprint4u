document.documentElement.classList.add('has-js');
function initPreview() {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.mobile-nav');
  if (menu && nav && menu.dataset.bound !== 'true') {
    menu.dataset.bound = 'true';
    menu.addEventListener('click', () => {
      const expanded = menu.getAttribute('aria-expanded') === 'true';
      menu.setAttribute('aria-expanded', String(!expanded));
      nav.hidden = expanded;
    });
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nodes = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) nodes.forEach(n => n.classList.add('is-visible'));
  else {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }), {threshold: .12, rootMargin: '0px 0px -36px 0px'});
    nodes.forEach(n => io.observe(n));
  }
  const filterBtns = document.querySelectorAll('[data-filter]');
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    const filter = btn.dataset.filter;
    document.querySelectorAll('[data-category]').forEach(card => {
      card.hidden = !(filter === 'all' || card.dataset.category === filter);
    });
  }));
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const el = document.querySelector(a.getAttribute('href'));
    if (el) { e.preventDefault(); el.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); }
  }));
}
document.addEventListener('DOMContentLoaded', initPreview);
