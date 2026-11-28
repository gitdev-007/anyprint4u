export interface PortfolioProject {
  title: string;
  category: 'print' | 'packaging' | 'gifting';
  label: string;
  image: string;
  href: string;
  number: string;
}

export const portfolioProjects: PortfolioProject[] = [
  {
    title: 'A sharper first impression',
    category: 'print',
    label: 'Business cards · Print',
    image:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1400&q=85',
    href: '/services/visiting-cards/',
    number: '01 / 05',
  },
  {
    title: 'Information, beautifully arranged',
    category: 'print',
    label: 'Brochures · Print',
    image:
      'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=1400&q=85',
    href: '/services/flyers-brochures/',
    number: '02 / 05',
  },
  {
    title: 'A gift worth remembering',
    category: 'gifting',
    label: 'Corporate gifting',
    image:
      'https://images.unsplash.com/photo-1549465220-1a8c9238b2a0?auto=format&fit=crop&w=1400&q=85',
    href: '/services/corporate-gifting/',
    number: '03 / 05',
  },
  {
    title: 'The product, well presented',
    category: 'packaging',
    label: 'Packaging · Labels',
    image:
      'https://images.unsplash.com/photo-1605600659873-d808a13e4d9a?auto=format&fit=crop&w=1400&q=85',
    href: '/services/packaging/',
    number: '04 / 05',
  },
  {
    title: 'Everyday brand essentials',
    category: 'print',
    label: 'Stationery · Custom print',
    image:
      'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1400&q=85',
    href: '/services/custom-printing/',
    number: '05 / 05',
  },
];
