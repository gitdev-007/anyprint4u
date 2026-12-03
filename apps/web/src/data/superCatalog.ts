export interface MegaMenuProduct {
  id: string;
  title: string;
  priceFrom: number;
  image: string;
  href: string;
  bestSeller?: boolean;
}

export interface MegaMenuCollection {
  id: string;
  title: string;
  itemCount: number;
  headerImage: string;
  href: string;
  items: MegaMenuProduct[];
}

export interface SuperCategory {
  id: string;
  label: string;
  shortLabel: string;
  iconName:
    | 'gift'
    | 'printer'
    | 'credit-card'
    | 'file-text'
    | 'megaphone'
    | 'package'
    | 'lamp'
    | 'layers'
    | 'grid';
  href: string;
  collectionsCount: number;
  promoCard: {
    badge: string;
    title: string;
    subtitle: string;
    image: string;
    href: string;
  };
  collections: MegaMenuCollection[];
}

export interface PromoBannerItem {
  id: string;
  categoryId: string;
  badge: string;
  title: string;
  subtitle: string;
  priceTag: string;
  image: string;
  href: string;
  gradient: string;
}

export interface ShopByCategoryItem {
  id: string;
  title: string;
  image: string;
  href: string;
  isNewArrival?: boolean;
}

export interface ExpressBuyProduct {
  id: string;
  title: string;
  tagline: string;
  image: string;
  href: string;
  basePrice: number;
  quantities: number[];
  options: Array<{
    label: string;
    choices: string[];
  }>;
}

export const SUPER_CATEGORIES: SuperCategory[] = [
  {
    id: 'personalised-gifts',
    label: 'Personalised Gifts',
    shortLabel: 'Personalised Gifts',
    iconName: 'gift',
    href: '/services/corporate-gifting/',
    collectionsCount: 12,
    promoCard: {
      badge: 'FESTIVE & CORPORATE',
      title: 'Custom Gift Combos',
      subtitle: 'Curated welcome kits, diaries, mugs & pens with your logo.',
      image: '/images/corporate-gifting.jpg',
      href: '/services/corporate-gifting/',
    },
    collections: [
      {
        id: 'keychains',
        title: 'Keychains',
        itemCount: 6,
        headerImage: '/images/corporate-gifting.jpg',
        href: '/services/corporate-gifting/',
        items: [
          {
            id: 'kc-metal',
            title: 'Engraved Metal Keychain',
            priceFrom: 49,
            image: '/images/corporate-gifting.jpg',
            href: '/services/corporate-gifting/',
            bestSeller: true,
          },
          {
            id: 'kc-leather',
            title: 'Leatherette Loop Keychain',
            priceFrom: 65,
            image: '/images/corporate-gifting.jpg',
            href: '/services/corporate-gifting/',
          },
          {
            id: 'kc-acrylic',
            title: 'Custom Acrylic Keychain',
            priceFrom: 29,
            image: '/images/corporate-gifting.jpg',
            href: '/services/corporate-gifting/',
          },
        ],
      },
      {
        id: 'pens',
        title: 'Pens',
        itemCount: 6,
        headerImage: '/images/office-stationery.jpg',
        href: '/services/corporate-gifting/',
        items: [
          {
            id: 'pen-metal',
            title: 'Matte Black Metal Pen',
            priceFrom: 35,
            image: '/images/office-stationery.jpg',
            href: '/services/corporate-gifting/',
            bestSeller: true,
          },
          {
            id: 'pen-stylus',
            title: 'Executive Stylus Pen',
            priceFrom: 55,
            image: '/images/office-stationery.jpg',
            href: '/services/corporate-gifting/',
          },
        ],
      },
      {
        id: 'card-holders',
        title: 'Card Holders',
        itemCount: 4,
        headerImage: '/images/metal-visiting-cards.jpg',
        href: '/services/corporate-gifting/',
        items: [
          {
            id: 'ch-steel',
            title: 'Magnetic Steel Card Holder',
            priceFrom: 129,
            image: '/images/metal-visiting-cards.jpg',
            href: '/services/corporate-gifting/',
          },
          {
            id: 'ch-pu',
            title: 'PU Leather Card Case',
            priceFrom: 149,
            image: '/images/visiting-cards.jpg',
            href: '/services/corporate-gifting/',
          },
        ],
      },
      {
        id: 'mugs',
        title: 'Mugs & Drinkware',
        itemCount: 3,
        headerImage: '/images/corporate-gifting.jpg',
        href: '/services/corporate-gifting/',
        items: [
          {
            id: 'mug-ceramic',
            title: 'Custom Photo Ceramic Mug',
            priceFrom: 149,
            image: '/images/corporate-gifting.jpg',
            href: '/services/corporate-gifting/',
            bestSeller: true,
          },
          {
            id: 'bottle-flask',
            title: 'Insulated Steel Flask',
            priceFrom: 399,
            image: '/images/corporate-gifting.jpg',
            href: '/services/corporate-gifting/',
          },
        ],
      },
    ],
  },
  {
    id: 'color-printouts',
    label: 'Color Printouts',
    shortLabel: 'Color Printouts',
    iconName: 'printer',
    href: '/services/flyers-brochures/',
    collectionsCount: 7,
    promoCard: {
      badge: 'INSTANT DIGITAL',
      title: 'A4 / A3 Color Prints',
      subtitle: 'Crisp 1200 DPI laser prints on 100–300 GSM art paper.',
      image: '/images/brochures-flyers.jpg',
      href: '/services/flyers-brochures/',
    },
    collections: [
      {
        id: 'digital-prints',
        title: 'Digital Printouts',
        itemCount: 5,
        headerImage: '/images/brochures-flyers.jpg',
        href: '/services/flyers-brochures/',
        items: [
          {
            id: 'dp-a4',
            title: 'A4 Color Printouts (100 GSM)',
            priceFrom: 8,
            image: '/images/brochures-flyers.jpg',
            href: '/services/flyers-brochures/',
            bestSeller: true,
          },
          {
            id: 'dp-a3',
            title: 'A3 Art Card Posters',
            priceFrom: 25,
            image: '/images/posters-banners.jpg',
            href: '/services/flyers-brochures/',
          },
        ],
      },
      {
        id: 'booklets',
        title: 'Catalogs & Booklets',
        itemCount: 4,
        headerImage: '/images/brochures-flyers.jpg',
        href: '/services/flyers-brochures/',
        items: [
          {
            id: 'bk-saddle',
            title: 'Saddle-Stitched Brochures',
            priceFrom: 45,
            image: '/images/brochures-flyers.jpg',
            href: '/services/flyers-brochures/',
            bestSeller: true,
          },
        ],
      },
    ],
  },
  {
    id: 'visiting-card',
    label: 'Visiting Card',
    shortLabel: 'Visiting Card',
    iconName: 'credit-card',
    href: '/services/visiting-cards/',
    collectionsCount: 8,
    promoCard: {
      badge: 'MOST POPULAR',
      title: '400 GSM Matte & Velvet',
      subtitle: 'Offset & Digital visiting cards with spot UV & gold foil.',
      image: '/images/visiting-cards.jpg',
      href: '/services/visiting-cards/',
    },
    collections: [
      {
        id: 'offset-cards',
        title: 'Offset Visiting Cards',
        itemCount: 8,
        headerImage: '/images/visiting-cards.jpg',
        href: '/services/visiting-cards/offset/',
        items: [
          {
            id: 'vc-matte',
            title: '350 GSM Matte Laminated',
            priceFrom: 199,
            image: '/images/visiting-cards.jpg',
            href: '/services/visiting-cards/offset/',
            bestSeller: true,
          },
          {
            id: 'vc-spotuv',
            title: '400 GSM Spot UV Velvet',
            priceFrom: 499,
            image: '/images/visiting-cards.jpg',
            href: '/services/visiting-cards/offset/',
          },
        ],
      },
      {
        id: 'special-cards',
        title: 'PVC & Metal Cards',
        itemCount: 4,
        headerImage: '/images/metal-visiting-cards.jpg',
        href: '/services/visiting-cards/digital/',
        items: [
          {
            id: 'vc-pvc',
            title: 'Waterproof Frosted PVC',
            priceFrom: 349,
            image: '/images/pvc-visiting-cards.jpg',
            href: '/services/visiting-cards/digital/',
          },
          {
            id: 'vc-metal',
            title: 'Laser Engraved Metal Card',
            priceFrom: 999,
            image: '/images/metal-visiting-cards.jpg',
            href: '/services/visiting-cards/digital/',
            bestSeller: true,
          },
        ],
      },
    ],
  },
  {
    id: 'stationery',
    label: 'Stationery, Letter Head & Office Supply',
    shortLabel: 'Stationery & Office',
    iconName: 'file-text',
    href: '/services/business-stationery/',
    collectionsCount: 6,
    promoCard: {
      badge: 'OFFICE ESSENTIALS',
      title: 'Letterheads & Envelopes',
      subtitle: '100 GSM Bond & Executive paper with crisp brand colors.',
      image: '/images/office-stationery.jpg',
      href: '/services/business-stationery/',
    },
    collections: [
      {
        id: 'letterheads',
        title: 'Letterheads & Envelopes',
        itemCount: 6,
        headerImage: '/images/office-stationery.jpg',
        href: '/services/business-stationery/',
        items: [
          {
            id: 'lh-100',
            title: '100 GSM Bond Letterhead',
            priceFrom: 299,
            image: '/images/office-stationery.jpg',
            href: '/services/business-stationery/',
            bestSeller: true,
          },
          {
            id: 'env-dl',
            title: 'DL & A4 Branded Envelopes',
            priceFrom: 349,
            image: '/images/office-stationery.jpg',
            href: '/services/business-stationery/',
          },
        ],
      },
    ],
  },
  {
    id: 'signage-marketing',
    label: 'Signage, Poster & Marketing Material',
    shortLabel: 'Signage & Posters',
    iconName: 'megaphone',
    href: '/services/posters-banners/',
    collectionsCount: 7,
    promoCard: {
      badge: 'HIGH IMPACT',
      title: 'Rollup Standees & Banners',
      subtitle: 'Event-ready 6x3 ft standees, flex & vinyl signage.',
      image: '/images/posters-banners.jpg',
      href: '/services/posters-banners/',
    },
    collections: [
      {
        id: 'standees',
        title: 'Standees & Posters',
        itemCount: 5,
        headerImage: '/images/posters-banners.jpg',
        href: '/services/posters-banners/',
        items: [
          {
            id: 'st-rollup',
            title: 'Aluminium Rollup Standee (6x3 ft)',
            priceFrom: 1199,
            image: '/images/posters-banners.jpg',
            href: '/services/posters-banners/',
            bestSeller: true,
          },
          {
            id: 'po-vinyl',
            title: 'Sunboard & Vinyl Posters',
            priceFrom: 149,
            image: '/images/posters-banners.jpg',
            href: '/services/posters-banners/',
          },
        ],
      },
    ],
  },
  {
    id: 'stickers-packaging',
    label: 'Stickers, Tag & Packaging',
    shortLabel: 'Stickers & Packaging',
    iconName: 'package',
    href: '/services/packaging/',
    collectionsCount: 9,
    promoCard: {
      badge: 'CUSTOM DIE-CUT',
      title: 'Cartons & Product Labels',
      subtitle: 'Waterproof roll labels, mono cartons & corrugated mailers.',
      image: '/images/packaging-cartons.jpg',
      href: '/services/packaging/',
    },
    collections: [
      {
        id: 'packaging-boxes',
        title: 'Boxes & Labels',
        itemCount: 8,
        headerImage: '/images/packaging-cartons.jpg',
        href: '/services/packaging/',
        items: [
          {
            id: 'pk-carton',
            title: 'Custom Printed Mono Cartons',
            priceFrom: 599,
            image: '/images/packaging-cartons.jpg',
            href: '/services/packaging/',
            bestSeller: true,
          },
          {
            id: 'pk-sticker',
            title: 'Waterproof Die-Cut Stickers',
            priceFrom: 199,
            image: '/images/packaging-cartons.jpg',
            href: '/services/packaging/',
          },
        ],
      },
    ],
  },
  {
    id: 'office-decor',
    label: 'Office & Home Decor',
    shortLabel: 'Office & Decor',
    iconName: 'lamp',
    href: '/gifting/',
    collectionsCount: 4,
    promoCard: {
      badge: 'DESK & WALL',
      title: 'Acrylic Plaques & Frames',
      subtitle: 'Custom photo frames, desk calendars & nameplates.',
      image: '/images/corporate-gifting.jpg',
      href: '/gifting/',
    },
    collections: [
      {
        id: 'desk-gifts',
        title: 'Desk & Wall Decor',
        itemCount: 4,
        headerImage: '/images/corporate-gifting.jpg',
        href: '/gifting/',
        items: [
          {
            id: 'od-stand',
            title: 'Metal Mobile & Desk Stand',
            priceFrom: 179,
            image: '/images/corporate-gifting.jpg',
            href: '/gifting/',
          },
        ],
      },
    ],
  },
  {
    id: 'samples',
    label: 'Samples',
    shortLabel: 'Samples',
    iconName: 'layers',
    href: '/services/',
    collectionsCount: 2,
    promoCard: {
      badge: 'TRY BEFORE BULK',
      title: 'Paper & Finish Sample Kit',
      subtitle: 'Touch 300–500 GSM stocks, foils & laminations in person.',
      image: '/images/visiting-cards.jpg',
      href: '/services/',
    },
    collections: [
      {
        id: 'sample-packs',
        title: 'Sample Kits',
        itemCount: 2,
        headerImage: '/images/visiting-cards.jpg',
        href: '/services/',
        items: [
          {
            id: 'sm-kit',
            title: 'Complete Paper & Card Sample Pack',
            priceFrom: 99,
            image: '/images/visiting-cards.jpg',
            href: '/services/',
          },
        ],
      },
    ],
  },
];

export const PROMO_BANNERS: PromoBannerItem[] = [
  {
    id: 'promo-1',
    categoryId: 'visiting-card',
    badge: 'BEST SELLER',
    title: 'Velvet & Spot UV Visiting Cards',
    subtitle: '400 GSM thick stock · Free Jaipur delivery on ₹499+',
    priceTag: 'From ₹199',
    image: '/images/visiting-cards.jpg',
    href: '/services/visiting-cards/',
    gradient: 'from-sky-500 to-blue-700',
  },
  {
    id: 'promo-2',
    categoryId: 'signage-marketing',
    badge: 'EVENT READY',
    title: 'Rollup Standees & Promotional Tables',
    subtitle: 'High-resolution eco-solvent print with carry bag',
    priceTag: 'From ₹1,199',
    image: '/images/posters-banners.jpg',
    href: '/services/posters-banners/',
    gradient: 'from-indigo-600 to-violet-700',
  },
  {
    id: 'promo-3',
    categoryId: 'personalised-gifts',
    badge: 'CORPORATE KITS',
    title: 'Mugs, Flasks & Engraved Pens',
    subtitle: 'Custom branded gifts with zero minimum order',
    priceTag: 'From ₹49',
    image: '/images/corporate-gifting.jpg',
    href: '/services/corporate-gifting/',
    gradient: 'from-pink-600 to-rose-600',
  },
  {
    id: 'promo-4',
    categoryId: 'stickers-packaging',
    badge: 'CUSTOM PACKAGING',
    title: 'Mono Cartons & Waterproof Labels',
    subtitle: 'Tailored die-cuts for food, cosmetics & D2C brands',
    priceTag: 'From ₹599',
    image: '/images/packaging-cartons.jpg',
    href: '/services/packaging/',
    gradient: 'from-emerald-600 to-teal-700',
  },
];

export const SHOP_BY_CATEGORY_ITEMS: ShopByCategoryItem[] = [
  { id: 'cat-keychains', title: 'Keychains', image: '/images/corporate-gifting.jpg', href: '/services/corporate-gifting/', isNewArrival: true },
  { id: 'cat-mugs', title: 'Mugs', image: '/images/corporate-gifting.jpg', href: '/services/corporate-gifting/' },
  { id: 'cat-standees', title: 'Standees', image: '/images/posters-banners.jpg', href: '/services/posters-banners/' },
  { id: 'cat-visiting', title: 'Visiting Cards', image: '/images/visiting-cards.jpg', href: '/services/visiting-cards/', isNewArrival: true },
  { id: 'cat-drinkware', title: 'Drinkware', image: '/images/corporate-gifting.jpg', href: '/services/corporate-gifting/' },
  { id: 'cat-stationery', title: 'Stationery', image: '/images/office-stationery.jpg', href: '/services/business-stationery/' },
  { id: 'cat-packaging', title: 'Packaging', image: '/images/packaging-cartons.jpg', href: '/services/packaging/', isNewArrival: true },
  { id: 'cat-brochures', title: 'Brochures', image: '/images/brochures-flyers.jpg', href: '/services/flyers-brochures/' },
  { id: 'cat-metal-cards', title: 'Metal Cards', image: '/images/metal-visiting-cards.jpg', href: '/services/visiting-cards/digital/', isNewArrival: true },
  { id: 'cat-pvc-cards', title: 'PVC Cards', image: '/images/pvc-visiting-cards.jpg', href: '/services/visiting-cards/digital/' },
  { id: 'cat-stickers', title: 'Die-Cut Stickers', image: '/images/packaging-cartons.jpg', href: '/services/packaging/' },
  { id: 'cat-gifts', title: 'Gift Combos', image: '/images/corporate-gifting.jpg', href: '/gifting/' },
];

export const EXPRESS_BUY_PRODUCTS: ExpressBuyProduct[] = [
  {
    id: 'exp-matte-vc',
    title: '350 GSM Matte Visiting Cards',
    tagline: 'Crisp double-sided offset print with velvet matte lamination.',
    image: '/images/visiting-cards.jpg',
    href: '/services/visiting-cards/',
    basePrice: 249,
    quantities: [100, 250, 500, 1000],
    options: [
      { label: 'PRINTING SIDE', choices: ['Front & Back', 'Front Only'] },
      { label: 'CORNERS', choices: ['Standard Square', 'Rounded'] },
    ],
  },
  {
    id: 'exp-metal-pen',
    title: 'Engraved Matte Metal Pen',
    tagline: 'Laser-engraved executive ballpoint pen with smooth blue refill.',
    image: '/images/office-stationery.jpg',
    href: '/services/corporate-gifting/',
    basePrice: 49,
    quantities: [10, 25, 50, 100],
    options: [
      { label: 'COLOR', choices: ['Matte Black', 'Royal Blue', 'Rose Gold'] },
      { label: 'WHAT TO PRINT', choices: ['Company Logo', 'Name + Logo'] },
    ],
  },
  {
    id: 'exp-keychain',
    title: 'Custom Leatherette Keychain',
    tagline: 'Premium stitched PU strap with brushed steel engraving plate.',
    image: '/images/corporate-gifting.jpg',
    href: '/services/corporate-gifting/',
    basePrice: 65,
    quantities: [10, 25, 50, 100],
    options: [
      { label: 'STRAP COLOR', choices: ['Tan Brown', 'Classic Black', 'Navy'] },
      { label: 'PRINTING AREA', choices: ['Front Plate', 'Both Sides'] },
    ],
  },
  {
    id: 'exp-flyers',
    title: 'A5 Glossy Promotional Flyers',
    tagline: '170 GSM art paper flyers for retail launches and local campaigns.',
    image: '/images/brochures-flyers.jpg',
    href: '/services/flyers-brochures/',
    basePrice: 499,
    quantities: [250, 500, 1000, 2000],
    options: [
      { label: 'PAPER', choices: ['170 GSM Gloss', '170 GSM Matte', '130 GSM Art'] },
      { label: 'PRINTING SIDE', choices: ['Single Side', 'Both Sides'] },
    ],
  },
  {
    id: 'exp-stickers',
    title: 'Waterproof Die-Cut Stickers',
    tagline: 'Tear-proof vinyl stickers cut to your exact logo or bottle shape.',
    image: '/images/packaging-cartons.jpg',
    href: '/services/packaging/',
    basePrice: 299,
    quantities: [50, 100, 250, 500],
    options: [
      { label: 'FINISH', choices: ['Matte Vinyl', 'Gloss Vinyl', 'Transparent'] },
      { label: 'SIZE', choices: ['2x2 inch', '3x3 inch', '4x4 inch'] },
    ],
  },
];

export const TRUST_MARQUEE_ITEMS = [
  { title: 'Premium Quality', desc: '1200 DPI Heidelberg & Ricoh press output' },
  { title: 'Express Delivery', desc: '2–3 day pan-India dispatch from Jaipur' },
  { title: 'Secure Payments', desc: 'UPI, Cards, NetBanking via Razorpay' },
  { title: 'Expert Support', desc: 'Dedicated pre-press artwork check' },
  { title: 'Bulk Savings', desc: 'Wholesale Print Partner & Corporate tiers' },
  { title: 'Easy Reorder', desc: '1-click repeat orders from your dashboard' },
  { title: 'GST Invoicing', desc: 'Instant GST tax invoices for B2B orders' },
  { title: 'Secure Packaging', desc: 'Moisture-proof & corner-protected cartons' },
];
