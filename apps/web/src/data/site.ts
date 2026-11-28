export interface NavLinkItem {
  href: string;
  label: string;
  key: string;
}

export interface HeroProofItem {
  id: string;
  number: string;
  title: string;
  tags: string;
  headlineTop: string;
  headlineAccent: string;
  summary: string;
  image: string;
  alt: string;
  href: string;
  color: string;
}

export interface SwatchServiceItem {
  number: string;
  slug: string;
  name: string;
  tagline: string;
  color: string;
  textColor: string;
  colorLabel: string;
  turnaround: string;
  moqNote: string;
  included: string[];
  ctaService: string;
}

export interface StudioCapabilitySheet {
  code: string;
  title: string;
  role: string;
  focus: string;
  image: string;
  alt: string;
  href: string;
}

export const siteConfig = {
  brandName: 'SHREE COMPUTERS & PRINTERS',
  shortBrand: 'SHREE',
  tagline: 'PRINT STUDIO · JAIPUR',
  location: 'Jaipur, Rajasthan, India',
  sourceLabel: 'Shree Computers & Printers Website',
  defaultTitle: 'Shree Computers & Printers | Print, Packaging & Corporate Gifting in Jaipur',
  defaultDescription:
    'Commercial printing, graphic design, custom packaging and corporate gifting in Jaipur, Rajasthan. Engineered cleanly from brief to finished press run.',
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
  navLinks: [
    { href: '/work/', label: 'Work', key: 'work' },
    { href: '/services/', label: 'Services', key: 'services' },
    { href: '/gifting/', label: 'Gifting', key: 'gifting' },
    { href: '/studio/', label: 'Studio', key: 'studio' },
    { href: '/contact/', label: 'Contact', key: 'contact' },
  ] satisfies NavLinkItem[],
  heroProofs: [
    {
      id: '01',
      number: '01',
      title: 'Visiting Cards',
      tags: 'OFFSET & DIGITAL · 300–500 GSM · TACTILE FINISHES',
      headlineTop: 'Print that',
      headlineAccent: 'registers.',
      summary:
        'Shree Computers & Printers brings visiting cards, brochures, custom packaging and corporate gifting together in Jaipur — designed and produced under one roof.',
      image:
        'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1800&q=85',
      alt: 'Editorial stationery and paper cards showcase (visual reference)',
      href: '/services/visiting-cards/',
      color: '#FF5A36',
    },
    {
      id: '02',
      number: '02',
      title: 'Packaging & Cartons',
      tags: 'PRINTED CARTONS · LABELS · STICKERS · POUCHES',
      headlineTop: 'Packaging that',
      headlineAccent: 'stands out.',
      summary:
        'Custom printed cartons, bottle labels, waterproof stickers and pouches tailored cleanly to your dimensions and shelf presence.',
      image:
        'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=1800&q=85',
      alt: 'Printed paper labels and tactile packaging stock (visual reference)',
      href: '/services/packaging/',
      color: '#444DCE',
    },
    {
      id: '03',
      number: '03',
      title: 'Corporate Gifting',
      tags: 'MUGS · BOTTLES · DIARIES · PENS · HAMPERS',
      headlineTop: 'Gifts made to',
      headlineAccent: 'remember.',
      summary:
        'Thoughtfully assembled welcome kits, festive gift packages, personalized mugs, insulated flasks and executive stationery.',
      image:
        'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1800&q=85',
      alt: 'Curated corporate gifting box and presentation (visual reference)',
      href: '/services/corporate-gifting/',
      color: '#F2B8D4',
    },
    {
      id: '04',
      number: '04',
      title: 'Flyers & Brochures',
      tags: 'BI-FOLD · TRI-FOLD · CATALOGUES · CAMPAIGNS',
      headlineTop: 'Color that',
      headlineAccent: 'commands.',
      summary:
        'Crisp promotional flyers, multi-panel brochures and product catalogues scored cleanly for vibrant retail and launch communication.',
      image:
        'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=1800&q=85',
      alt: 'Multi-page brochure layout spread (visual reference)',
      href: '/services/flyers-brochures/',
      color: '#FF5A36',
    },
    {
      id: '05',
      number: '05',
      title: 'Business Stationery',
      tags: 'LETTERHEADS · ENVELOPES · FOLDERS · PADS',
      headlineTop: 'Details in',
      headlineAccent: 'harmony.',
      summary:
        'Matched office letterheads, branded envelopes, presentation folders and desk notepads aligned to exact corporate color.',
      image:
        'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1800&q=85',
      alt: 'Coordinated business stationery and notebook (visual reference)',
      href: '/services/business-stationery/',
      color: '#444DCE',
    },
    {
      id: '06',
      number: '06',
      title: 'Posters & Design',
      tags: 'POSTERS · BANNERS · GRAPHIC ARTWORK · CUSTOM PRINT',
      headlineTop: 'Artwork ready',
      headlineAccent: 'for press.',
      summary:
        'From storefront posters and event banners to custom graphic layout and dieline preparation ready for accurate print production.',
      image:
        'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=1800&q=85',
      alt: 'Large format poster layouts and design collateral (visual reference)',
      href: '/services/posters-banners/',
      color: '#F2B8D4',
    },
  ] satisfies HeroProofItem[],
  brandTickerItems: [
    { label: 'VISITING CARDS', sub: 'PRINT', bg: '#FF5A36', fg: '#FFFFFF' },
    { label: 'PACKAGING & CARTONS', sub: 'BOXES', bg: '#444DCE', fg: '#F5F2EB' },
    { label: 'CORPORATE GIFTING', sub: 'HAMPERS', bg: '#F2B8D4', fg: '#171717' },
    { label: 'FLYERS & BROCHURES', sub: 'COLLATERAL', bg: '#F5F2EB', fg: '#171717' },
    { label: 'LABELS & STICKERS', sub: 'ADHESIVE', bg: '#FF5A36', fg: '#FFFFFF' },
    { label: 'BUSINESS STATIONERY', sub: 'OFFICE', bg: '#212121', fg: '#F5F2EB' },
    { label: 'POSTERS & BANNERS', sub: 'DISPLAY', bg: '#444DCE', fg: '#F5F2EB' },
    { label: 'GRAPHIC & PACKAGING DESIGN', sub: 'ARTWORK', bg: '#F2B8D4', fg: '#171717' },
  ],
  swatchServices: [
    {
      number: '01',
      slug: 'visiting-cards',
      name: 'Visiting Cards',
      tagline: 'Business cards & executive introductions built on substantial stocks.',
      color: '#FF5A36',
      textColor: '#FFFFFF',
      colorLabel: 'CREATIVE ORANGE · PLATE 01',
      turnaround: 'Jaipur Studio · Custom batch runs',
      moqNote: 'Single & multi-name team sets',
      included: [
        'Matte, textured & rigid layered boards',
        'Single & double-sided reproduction',
        'Square, standard & custom trim sizes',
        'Tactile lamination & foil accents',
        'Pre-flight check for clean bleed & margins',
      ],
      ctaService: 'Visiting cards',
    },
    {
      number: '02',
      slug: 'packaging',
      name: 'Packaging & Labels',
      tagline: 'Printed cartons, labels, stickers and pouches calibrated for retail.',
      color: '#444DCE',
      textColor: '#F5F2EB',
      colorLabel: 'ELECTRIC BLUE · PLATE 02',
      turnaround: 'Structural dielines & label rolls',
      moqNote: 'Custom sizes built to product dimensions',
      included: [
        'Printed mono-cartons & folding boxes',
        'Waterproof stickers & product labels',
        'Printed pouches & packaging sleeves',
        'Belly bands & box insert cards',
        'Structural review & print preparation',
      ],
      ctaService: 'Packaging & labels',
    },
    {
      number: '03',
      slug: 'corporate-gifting',
      name: 'Corporate Gifting',
      tagline: 'Branded merchandise and curated gift hampers built for teams and clients.',
      color: '#F2B8D4',
      textColor: '#171717',
      colorLabel: 'SOFT PINK · PLATE 03',
      turnaround: 'Onboarding, events & festive seasons',
      moqNote: 'Customized sets packed to order',
      included: [
        'Customized mugs & insulated bottles',
        'Executive diaries, notebooks & metal pens',
        'Festive & corporate gift hampers',
        'Promotional merchandise & conference kits',
        'Custom printed gift boxes & sleeves',
      ],
      ctaService: 'Corporate gifting',
    },
    {
      number: '04',
      slug: 'flyers-brochures',
      name: 'Flyers & Brochures',
      tagline: 'Crisp folds and clean color spreads that put offers and catalogues first.',
      color: '#171717',
      textColor: '#F5F2EB',
      colorLabel: 'INK BLACK · PLATE 04',
      turnaround: 'Launches, retail & events',
      moqNote: 'A4, A5, DL & folded formats',
      included: [
        'Promotional flyers & event handbills',
        'Bi-fold & tri-fold scored brochures',
        'Multi-page catalogues & price guides',
        'Showroom menus & lookbooks',
        'Gloss, matte & uncoated art stocks',
      ],
      ctaService: 'Flyers & brochures',
    },
    {
      number: '05',
      slug: 'business-stationery',
      name: 'Business Stationery',
      tagline: 'Everyday letterheads, envelopes, folders and pads held in tight register.',
      color: '#FF5A36',
      textColor: '#FFFFFF',
      colorLabel: 'CREATIVE ORANGE · PLATE 05',
      turnaround: 'Matched paper & ink systems',
      moqNote: 'Full office identity stationery suites',
      included: [
        'Official letterheads & bond stocks',
        'Branded DL, C5 & C4 envelopes',
        'Pocketed presentation & document folders',
        'Custom notepads & internal forms',
        'Color alignment across paper grades',
      ],
      ctaService: 'Business stationery',
    },
    {
      number: '06',
      slug: 'custom-printing',
      name: 'Custom Print & Design',
      tagline: 'Graphic design, branding collateral and wide-format posters prepared for press.',
      color: '#444DCE',
      textColor: '#F5F2EB',
      colorLabel: 'ELECTRIC BLUE · PLATE 06',
      turnaround: 'Design to finished press output',
      moqNote: 'Posters, banners & bespoke artwork',
      included: [
        'Graphic design & branding collateral',
        'Packaging layout & custom artwork',
        'Large-format posters & event banners',
        'Roll-up standees & display signage',
        'Specialty invitations, tags & custom runs',
      ],
      ctaService: 'Custom printing & stationery',
    },
  ] satisfies SwatchServiceItem[],
  pressPasses: [
    {
      num: '01',
      plate: '01',
      bg: '#FF5A36',
      fg: '#FFFFFF',
      title: 'Brief & Spec',
      description: 'We understand who receives the piece, select dimensions, paper stock or packaging format, and plan quantities.',
    },
    {
      num: '02',
      plate: '02',
      bg: '#444DCE',
      fg: '#F5F2EB',
      title: 'Artwork & Layout',
      description: 'Graphic layout, dielines, typography, color hierarchy and custom branding prepared accurately for press.',
    },
    {
      num: '03',
      plate: '03',
      bg: '#F2B8D4',
      fg: '#171717',
      title: 'Pre-Flight Proof',
      description: 'Bleed, safe margins, resolution and stock alignment are checked before a single sheet goes into production.',
    },
    {
      num: '04',
      plate: '04',
      bg: '#171717',
      fg: '#F5F2EB',
      title: 'Press & Deliver',
      description: 'Controlled printing, crisp creasing, laser or box assembly, finished cleanly for distribution in Jaipur and beyond.',
    },
  ],
  studioCapabilities: [
    {
      code: 'A1',
      title: 'Commercial Printing',
      role: 'Cards, Flyers & Brochures',
      focus: 'Print · Offset · Digital',
      image:
        'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85',
      alt: 'Commercial paper printing capability reference',
      href: '/services/visiting-cards/',
    },
    {
      code: 'A2',
      title: 'Packaging Production',
      role: 'Cartons, Labels & Pouches',
      focus: 'Cartons · Stickers',
      image:
        'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=900&q=85',
      alt: 'Packaging production capability reference',
      href: '/services/packaging/',
    },
    {
      code: 'A3',
      title: 'Corporate Gifting',
      role: 'Hampers, Mugs & Diaries',
      focus: 'Mugs · Bottles · Pens',
      image:
        'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=900&q=85',
      alt: 'Corporate gifting assembly capability reference',
      href: '/gifting/',
    },
    {
      code: 'A4',
      title: 'Business Stationery',
      role: 'Letterheads & Folders',
      focus: 'Envelopes · Office Pads',
      image:
        'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=85',
      alt: 'Business stationery suite capability reference',
      href: '/services/business-stationery/',
    },
    {
      code: 'A5',
      title: 'Graphic & Artwork',
      role: 'Branding, Posters & Dielines',
      focus: 'Design · Banners',
      image:
        'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=900&q=85',
      alt: 'Graphic design and poster prepress reference',
      href: '/services/custom-printing/',
    },
  ] satisfies StudioCapabilitySheet[],
  pressNotes: [
    {
      code: 'NOTE 01',
      tag: 'PRE-PRESS GUIDE',
      title: 'Preparing print-ready files with proper bleed.',
      excerpt:
        'How extending backgrounds past trim margins prevents white edges on visiting cards, brochures and printed cartons.',
      meta: 'PRINT DISCIPLINE · CHECKLIST',
      image:
        'https://images.unsplash.com/photo-1493723843671-1d655e66ac1c?auto=format&fit=crop&w=900&q=85',
      alt: 'Prepress artwork layout desk reference',
      href: '/services/custom-printing/',
    },
    {
      code: 'NOTE 02',
      tag: 'MATERIALS',
      title: 'Matching paper stock and finishes to purpose.',
      excerpt:
        'Comparing matte, uncoated textured board and gloss coatings across daily office stationery, flyers and luxury cards.',
      meta: 'STOCKS · FINISHES',
      image:
        'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=900&q=85',
      alt: 'Paper texture comparison reference',
      href: '/services/visiting-cards/',
    },
    {
      code: 'NOTE 03',
      tag: 'GIFTING & PACKS',
      title: 'Coordinating cartons and welcome gift sets.',
      excerpt:
        'Bringing branded mugs, diaries, pens and outer printed boxes together cleanly for onboarding and festive gifting.',
      meta: 'PACKAGING · GIFTING',
      image:
        'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=900&q=85',
      alt: 'Wrapped gift set packaging reference',
      href: '/gifting/',
    },
  ],
};
