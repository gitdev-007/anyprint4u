export interface PortfolioProject {
  title: string;
  category: 'print' | 'packaging' | 'gifting' | 'design';
  label: string;
  tags: string;
  highlight: string;
  color: string;
  image: string;
  href: string;
  number: string;
}

export const portfolioProjects: PortfolioProject[] = [
  {
    title: 'A sharper first impression',
    category: 'print',
    label: 'VISITING CARDS · PRINT',
    tags: 'OFFSET & DIGITAL · 300–500 GSM · TACTILE FINISHES',
    highlight: 'Crisp typography & multi-layer boards',
    color: '#FF5A36',
    image:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1400&q=85',
    href: '/services/visiting-cards/',
    number: 'SPEC Nº 0101',
  },
  {
    title: 'Information, cleanly arranged',
    category: 'print',
    label: 'BROCHURES & FLYERS · PRINT',
    tags: 'SINGLE-FOLD · BI-FOLD · TRI-FOLD · CATALOGUES',
    highlight: 'Scored folds without cracking',
    color: '#444DCE',
    image:
      'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=1400&q=85',
    href: '/services/flyers-brochures/',
    number: 'SPEC Nº 0102',
  },
  {
    title: 'A gift worth remembering',
    category: 'gifting',
    label: 'CORPORATE GIFTING · HAMPERS',
    tags: 'MUGS · BOTTLES · DIARIES · PENS · FESTIVE SETS',
    highlight: 'Coordinated unboxing & custom branding',
    color: '#F2B8D4',
    image:
      'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1400&q=85',
    href: '/services/corporate-gifting/',
    number: 'SPEC Nº 0103',
  },
  {
    title: 'The product, well presented',
    category: 'packaging',
    label: 'PACKAGING · CARTONS · LABELS',
    tags: 'PRINTED BOXES · DIE-CUT STICKERS · POUCHES',
    highlight: 'Built to exact shelf dimensions',
    color: '#FF5A36',
    image:
      'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=1400&q=85',
    href: '/services/packaging/',
    number: 'SPEC Nº 0104',
  },
  {
    title: 'Everyday brand essentials',
    category: 'print',
    label: 'STATIONERY · OFFICE PRINT',
    tags: 'LETTERHEADS · ENVELOPES · FOLDERS · NOTEPADS',
    highlight: 'Matched paper across daily documents',
    color: '#444DCE',
    image:
      'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1400&q=85',
    href: '/services/business-stationery/',
    number: 'SPEC Nº 0105',
  },
  {
    title: 'Display graphics & artwork',
    category: 'design',
    label: 'POSTERS · BANNERS · DESIGN',
    tags: 'EXHIBITION POSTERS · BANNERS · CUSTOM ARTWORK',
    highlight: 'Design calibrated directly for press',
    color: '#F2B8D4',
    image:
      'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=1400&q=85',
    href: '/services/posters-banners/',
    number: 'SPEC Nº 0106',
  },
];
