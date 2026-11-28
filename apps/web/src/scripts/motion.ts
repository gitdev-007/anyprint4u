let revealObserver: IntersectionObserver | undefined;

export function cleanupMotion(): void {
  revealObserver?.disconnect();
  revealObserver = undefined;
}

export function initMotion(): void {
  cleanupMotion();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = document.querySelectorAll<HTMLElement>('[data-reveal]');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver?.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -44px 0px' },
  );

  revealItems.forEach((item) => revealObserver?.observe(item));
}
