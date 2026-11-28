let escapeHandlerBound = false;

export function closeMobileMenu(): void {
  const menuButton = document.querySelector<HTMLButtonElement>('.menu-toggle');
  const mobileNav = document.querySelector<HTMLElement>('.mobile-nav');
  if (mobileNav) {
    mobileNav.hidden = true;
  }
  if (menuButton) {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open menu');
  }
  document.body.classList.remove('menu-open');
}

function resolveNavKey(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/work')) return 'work';
  if (clean.startsWith('/services')) return 'services';
  if (clean.startsWith('/gifting')) return 'gifting';
  if (clean.startsWith('/studio')) return 'studio';
  if (clean.startsWith('/contact')) return 'contact';
  return '';
}

export function syncHeaderForRoute(): void {
  const header = document.querySelector<HTMLElement>('#top');
  const main = document.querySelector<HTMLElement>('#main');
  if (!header) return;

  const activeKey = resolveNavKey(window.location.pathname);

  header.querySelectorAll<HTMLAnchorElement>('.nav-link').forEach((link) => {
    const key = link.dataset.navKey || '';
    link.classList.toggle('active', Boolean(activeKey && key === activeKey));
  });

  header.querySelectorAll<HTMLAnchorElement>('.mobile-nav a[href]').forEach((link) => {
    const linkPath = (link.getAttribute('href') || '').replace(/\/+$/, '');
    const currentPath = window.location.pathname.replace(/\/+$/, '');
    const isMatch = Boolean(linkPath && (currentPath === linkPath || (linkPath !== '/' && currentPath.startsWith(linkPath))));
    link.classList.toggle('active', isMatch);
  });

  const theme = (main?.dataset.headerTheme as 'hero' | 'dark' | 'light' | undefined) ?? 'light';
  const cta = header.querySelector<HTMLAnchorElement>('[data-header-cta]');

  header.classList.remove('is-transparent-hero', 'is-dark-surface');
  if (theme === 'hero') {
    if (window.scrollY > 80) {
      header.classList.add('is-dark-surface');
    } else {
      header.classList.add('is-transparent-hero');
    }
    if (cta) {
      cta.classList.remove('pill-btn--ivory-outline');
      cta.classList.add('pill-btn--glass');
    }
  } else if (theme === 'dark') {
    header.classList.add('is-dark-surface');
    if (cta) {
      cta.classList.remove('pill-btn--ivory-outline');
      cta.classList.add('pill-btn--glass');
    }
  } else {
    if (cta) {
      cta.classList.remove('pill-btn--glass');
      cta.classList.add('pill-btn--ivory-outline');
    }
  }
}

export function initNavigation(): void {
  closeMobileMenu();
  syncHeaderForRoute();

  const menuButton = document.querySelector<HTMLButtonElement>('.menu-toggle');
  const mobileNav = document.querySelector<HTMLElement>('.mobile-nav');

  if (menuButton && mobileNav && menuButton.dataset.bound !== 'true') {
    menuButton.dataset.bound = 'true';
    menuButton.addEventListener('click', () => {
      const expanded = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!expanded));
      menuButton.setAttribute('aria-label', expanded ? 'Open menu' : 'Close menu');
      mobileNav.hidden = expanded;
      document.body.classList.toggle('menu-open', !expanded);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        closeMobileMenu();
      });
    });
  }

  if (!escapeHandlerBound) {
    escapeHandlerBound = true;
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMobileMenu();
      }
    });
  }
}
