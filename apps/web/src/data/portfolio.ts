export interface PortfolioProject {
  title: string;
  category: 'print' | 'packaging' | 'gifting' | 'design';
  label: string;
  tags: string;
  highlight: string;
  color: string;
  image: string;
  href: string;
}

export const portfolioProjects: PortfolioProject[] = [
  {
    title: 'A sharper first impression',
    category: 'print',
    label: 'VISITING CARDS · PRINT',
    tags: 'OFFSET & DIGITAL · 300–500 GSM · TACTILE FINISHES',
    highlight: 'Crisp typography & multi-layer boards',
    color: '#FF5A36',
    image: '/images/visiting-cards.jpg',
    href: '/services/visiting-cards/',
  },
  {
    title: 'Information, cleanly arranged',
    category: 'print',
    label: 'BROCHURES & FLYERS · PRINT',
    tags: 'SINGLE-FOLD · BI-FOLD · TRI-FOLD · CATALOGUES',
    highlight: 'Scored folds without cracking',
    color: '#444DCE',
    image: '/images/brochures-flyers.jpg',
    href: '/services/flyers-brochures/',
  },
  {
    title: 'A gift worth remembering',
    category: 'gifting',
    label: 'CORPORATE GIFTING · HAMPERS',
    tags: 'MUGS · BOTTLES · DIARIES · PENS · FESTIVE SETS',
    highlight: 'Coordinated unboxing & custom branding',
    color: '#F2B8D4',
    image: '/images/corporate-gifting.jpg',
    href: '/services/corporate-gifting/',
  },
  {
    title: 'The product, well presented',
    category: 'packaging',
    label: 'PACKAGING · CARTONS · LABELS',
    tags: 'PRINTED BOXES · DIE-CUT STICKERS · POUCHES',
    highlight: 'Built to exact shelf dimensions',
    color: '#FF5A36',
    image: '/images/packaging-cartons.jpg',
    href: '/services/packaging/',
  },
  {
    title: 'Everyday brand essentials',
    category: 'print',
    label: 'STATIONERY · OFFICE PRINT',
    tags: 'LETTERHEADS · ENVELOPES · FOLDERS · NOTEPADS',
    highlight: 'Matched paper across daily documents',
    color: '#444DCE',
    image: '/images/office-stationery.jpg',
    href: '/services/business-stationery/',
  },
  {
    title: 'Display graphics & artwork',
    category: 'design',
    label: 'POSTERS · BANNERS · DESIGN',
    tags: 'EXHIBITION POSTERS · BANNERS · CUSTOM ARTWORK',
    highlight: 'Design calibrated directly for press',
    color: '#F2B8D4',
    image: '/images/posters-banners.jpg',
    href: '/services/posters-banners/',
  },
];
