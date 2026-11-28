import './navigation';
import { syncHeaderForRoute } from './navigation';

function updateBackToTopVisibility(): void {
  const btn = document.querySelector<HTMLButtonElement>('[data-back-to-top]');
  if (!btn) return;
  btn.classList.toggle('is-visible', window.scrollY > 420);
}

function updateHeaderScrolledState(): void {
  const main = document.querySelector<HTMLElement>('#main');
  const theme = main?.dataset.headerTheme;
  if (theme === 'hero') {
    syncHeaderForRoute();
  }
}

function updateJaipurClock(): void {
  const targets = document.querySelectorAll<HTMLElement>('[data-jaipur-time]');
  if (!targets.length) return;
  try {
    const formatted = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
    targets.forEach((el) => {
      el.textContent = `Jaipur ${formatted} IST`;
    });
  } catch {
    targets.forEach((el) => {
      el.textContent = 'Jaipur · IST';
    });
  }
}

let scrollBound = false;
let clockInterval: number | undefined;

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

  if (!scrollBound) {
    scrollBound = true;
    window.addEventListener(
      'scroll',
      () => {
        updateBackToTopVisibility();
        updateHeaderScrolledState();
      },
      { passive: true },
    );
  }

  updateBackToTopVisibility();
  updateHeaderScrolledState();
  updateJaipurClock();

  if (!clockInterval) {
    clockInterval = window.setInterval(updateJaipurClock, 30000);
  }

  document.querySelectorAll<HTMLElement>('[data-current-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}
