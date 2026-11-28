export interface NavLinkItem {
  href: string;
  label: string;
  key: string;
}

export const siteConfig = {
  brandName: 'SHREE COMPUTERS & PRINTERS',
  shortBrand: 'SHREE',
  tagline: 'COMPUTERS & PRINTERS · JAIPUR',
  location: 'Jaipur, Rajasthan, India',
  sourceLabel: 'Shree Computers & Printers Website',
  defaultTitle: 'Shree Computers & Printers | Ideas, made tangible',
  defaultDescription:
    'Printing, packaging and corporate gifting in Jaipur. A thoughtful print partner for businesses, brands and celebrations.',
  serviceOptions: [
    'Visiting cards',
    'Flyers & brochures',
    'Corporate gifting',
    'Packaging & labels',
    'Custom printing & stationery',
    'Business stationery',
    'Posters & banners',
    'Something else',
  ],
  marqueeItems: [
    'Visiting cards',
    'Flyers & brochures',
    'Corporate gifting',
    'Packaging & labels',
    'Custom print & stationery',
    'Business stationery',
    'Posters & banners',
    'Graphic design',
  ],
  navLinks: [
    { href: '/work/', label: 'Work', key: 'work' },
    { href: '/services/', label: 'Services', key: 'services' },
    { href: '/gifting/', label: 'Gifting', key: 'gifting' },
    { href: '/studio/', label: 'Studio', key: 'studio' },
    { href: '/contact/', label: 'Contact', key: 'contact' },
  ] satisfies NavLinkItem[],
  processSteps: [
    {
      index: '01 / SHARE',
      title: 'Start with the brief.',
      description: 'Tell us what you need, who it is for and what you want it to feel like.',
    },
    {
      index: '02 / EXPLORE',
      title: 'Choose the right fit.',
      description: 'Discuss formats, paper, materials, finishes and quantities.',
    },
    {
      index: '03 / APPROVE',
      title: 'Check every detail.',
      description: 'Review the artwork and specifications before production.',
    },
    {
      index: '04 / MAKE',
      title: 'Bring it to life.',
      description: 'Your approved design becomes something to use, share and keep.',
    },
  ],
};
