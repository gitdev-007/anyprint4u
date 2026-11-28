let revealObserver: IntersectionObserver | undefined;
let revealScrollHandler: (() => void) | undefined;

export function cleanupMotion(): void {
  revealObserver?.disconnect();
  revealObserver = undefined;
  if (revealScrollHandler) {
    window.removeEventListener('scroll', revealScrollHandler);
    revealScrollHandler = undefined;
  }
}

export function initMotion(): void {
  cleanupMotion();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const revealVisibleAndPassed = () => {
    const vh = window.innerHeight || 850;
    for (const item of revealItems) {
      if (item.classList.contains('is-visible')) continue;
      const rect = item.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        item.classList.add('is-visible');
        revealObserver?.unobserve(item);
      }
    }
  };

  revealVisibleAndPassed();

  const remaining = revealItems.filter((item) => !item.classList.contains('is-visible'));
  if (remaining.length === 0) return;

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          entry.target.classList.add('is-visible');
          revealObserver?.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -24px 0px' },
  );

  remaining.forEach((item) => revealObserver?.observe(item));

  let rafPending = false;
  revealScrollHandler = () => {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(() => {
      rafPending = false;
      revealVisibleAndPassed();
    });
  };
  window.addEventListener('scroll', revealScrollHandler, { passive: true });
}
