let backToTopScrollBound = false;

function updateBackToTopVisibility(): void {
  const btn = document.querySelector<HTMLButtonElement>('[data-back-to-top]');
  if (!btn) return;
  const shouldShow = window.scrollY > 420;
  btn.classList.toggle('is-visible', shouldShow);
}

export function initInteractions(): void {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    if (link.dataset.scrollBound === 'true') return;
    link.dataset.scrollBound = 'true';
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      if (id === '#top') {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        return;
      }
      const target = document.querySelector(id);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  const backToTopBtn = document.querySelector<HTMLButtonElement>('[data-back-to-top]');
  if (backToTopBtn && backToTopBtn.dataset.bound !== 'true') {
    backToTopBtn.dataset.bound = 'true';
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  if (!backToTopScrollBound) {
    backToTopScrollBound = true;
    window.addEventListener('scroll', updateBackToTopVisibility, { passive: true });
  }
  updateBackToTopVisibility();

  document.querySelectorAll<HTMLElement>('[data-current-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}
