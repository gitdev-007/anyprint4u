export interface ServiceProductItem {
  title: string;
  text: string;
  image: string;
  alt?: string;
}

export interface VisitingCardSpecItem {
  id: string;
  weightBadge: string;
  materialTag: string;
  title: string;
  features: string[];
  accentColor: string;
  image: string;
  alt: string;
}

export interface VisitingCardMethodGroup {
  key: 'offset' | 'digital';
  num: string;
  title: string;
  subtitle: string;
  summary: string;
  items: VisitingCardSpecItem[];
}

export const visitingCardCatalog: VisitingCardMethodGroup[] = [
  {
    key: 'offset',
    num: '01',
    title: 'Offset Printing',
    subtitle: 'Signature Paper Stocks, NT/PVC & Stainless Metal',
    summary:
      'High-volume commercial press production spanning 250–500 GSM boards, MGI dimensional finishes, rigid 800 micron NT/PVC, and stainless steel cards.',
    items: [
      {
        id: 'offset-500-ultra',
        weightBadge: '500 GSM · PAPER CARD',
        materialTag: 'ULTRA THICK',
        title: 'Ultra Thick - Paper Card',
        features: [
          'Most Luxurious in Paper Series',
          'Available with Foil, Spot UV & Die-Cut',
        ],
        accentColor: '#FF5A36',
        image: '/images/cards/offset-500-ultra.jpg',
        alt: '500 GSM Ultra Thick paper visiting cards with 0.50 mm edge dimension',
      },
      {
        id: 'offset-500-mgi',
        weightBadge: '500 GSM · PAPER CARD',
        materialTag: 'DIGITAL PRINTING + MGI',
        title: 'Ultra Thick - Paper Cards (Digital Printing + MGI)',
        features: [
          'Most Luxurious in Paper Series',
          'Available with Foil, Spot UV & Die-Cut',
        ],
        accentColor: '#444DCE',
        image: '/images/cards/offset-500-mgi.jpg',
        alt: '500 GSM Ultra Thick Digital Printing + MGI foil embossed cards',
      },
      {
        id: 'offset-400-thick',
        weightBadge: '400 GSM · PAPER CARD',
        materialTag: 'THICK SERIES',
        title: 'Thick - Paper Card',
        features: [
          'Perfect Thickness & Elegance',
          'Available with Spot UV',
        ],
        accentColor: '#F2B8D4',
        image: '/images/cards/offset-400-thick.jpg',
        alt: '400 GSM Thick matte paper visiting cards with 0.40 mm thickness loupe',
      },
      {
        id: 'offset-350-pro',
        weightBadge: '350 GSM · PAPER CARD',
        materialTag: 'PROFESSIONAL',
        title: 'Professional - Paper Card',
        features: [
          'Premium Quality & Elegance',
          'Available with Matt Lamination',
        ],
        accentColor: '#171717',
        image: '/images/cards/offset-350-pro.jpg',
        alt: '350 GSM Professional matt laminated visiting cards (0.35 mm)',
      },
      {
        id: 'offset-300-std',
        weightBadge: '300 GSM · PAPER CARD',
        materialTag: 'STANDARD',
        title: 'Standard - Paper Card',
        features: [
          'Perfect for Everyday Business Use',
          'Available with Gloss lamination and Gloss UV coating',
        ],
        accentColor: '#FF5A36',
        image: '/images/cards/offset-300-std.jpg',
        alt: '300 GSM Standard gloss laminated business cards (0.30 mm)',
      },
      {
        id: 'offset-250-econ',
        weightBadge: '250 GSM · PAPER CARD',
        materialTag: '0.25 MM THICK',
        title: 'Economy - Paper Card (Small Size)',
        features: [
          'Smart Business Branding',
          'Available with Gloss UV Coating',
        ],
        accentColor: '#444DCE',
        image: '/images/cards/offset-250-econ.jpg',
        alt: '250 GSM Economy compact 85x50 mm visiting cards (0.25 mm)',
      },
      {
        id: 'offset-800-nt',
        weightBadge: '800 MICRON · NT / PVC CARD',
        materialTag: 'ULTRA THICK',
        title: 'Ultra Thick - NT/PVC Cards',
        features: [
          'Most Premium in NT Series',
          'Available with Foil, Spot UV & Die-Cut',
        ],
        accentColor: '#171717',
        image: '/images/cards/offset-800-nt.jpg',
        alt: '800 Micron Ultra Thick rigid waterproof NT PVC cards (0.80 mm)',
      },
      {
        id: 'offset-180-nt',
        weightBadge: '180 MICRON · NT / PVC CARD',
        materialTag: 'NT SERIES',
        title: 'Standard - NT / PVC Card',
        features: [
          'Best-Selling in NT Series Card',
        ],
        accentColor: '#F2B8D4',
        image: '/images/cards/offset-180-nt.jpg',
        alt: '180 Micron flexible tear-proof synthetic NT PVC cards (0.18 mm)',
      },
      {
        id: 'offset-500-metal',
        weightBadge: '500 MICRON · METAL CARD',
        materialTag: '8 COLOR OPTIONS',
        title: 'Metal Card Collection',
        features: [
          'Premium Stainless Steel Visiting Cards, available in 8 color options',
        ],
        accentColor: '#FF5A36',
        image: '/images/cards/offset-500-metal.jpg',
        alt: '500 Micron stainless steel metal visiting cards in 8 color options',
      },
    ],
  },
  {
    key: 'digital',
    num: '02',
    title: 'Digital Printing',
    subtitle: 'Fast Short Runs Starting from 100 Cards',
    summary:
      'Low-minimum digital runs printed across 300–400 GSM thick paper stocks plus translucent and standard synthetic NT/PVC cards.',
    items: [
      {
        id: 'digital-400-thick',
        weightBadge: '400 GSM · PAPER CARD',
        materialTag: '0.40 MM THICK',
        title: 'Thick - Paper Card',
        features: [
          'Minimum Order Qty. : 100 Cards',
          'Available with Foil, Spot UV & Die-Cut',
        ],
        accentColor: '#FF5A36',
        image: '/images/cards/digital-400-thick.jpg',
        alt: '400 GSM Digital Thick paper card with 0.40 mm thickness callout',
      },
      {
        id: 'digital-350-pro',
        weightBadge: '350 GSM · PAPER CARD',
        materialTag: '0.35 MM THICK',
        title: 'Professional - Paper Card',
        features: [
          'Minimum Order Qty. : 100 Cards',
          'Available with Foil, Spot UV & Die-Cut',
        ],
        accentColor: '#444DCE',
        image: '/images/cards/digital-350-pro.jpg',
        alt: '350 GSM Digital Professional paper card with 0.35 mm thickness callout',
      },
      {
        id: 'digital-300-std',
        weightBadge: '300 GSM · PAPER CARD',
        materialTag: '0.30 MM THICK',
        title: 'Standard - Paper Card',
        features: [
          'Minimum Order Qty. : 100 Cards',
          'Available with Foil, Spot UV & Die-Cut',
        ],
        accentColor: '#171717',
        image: '/images/cards/digital-300-std.jpg',
        alt: '300 GSM Digital Standard paper card with 0.30 mm thickness callout',
      },
      {
        id: 'digital-250-translucent',
        weightBadge: '250 MICRON · NT / PVC CARD',
        materialTag: 'TRANSLUCENT',
        title: 'Translucent - NT / PVC Card',
        features: [
          'Minimum Order Qty. : 100 Cards',
          'Available with Die-Cut',
        ],
        accentColor: '#F2B8D4',
        image: '/images/cards/digital-250-translucent.jpg',
        alt: '250 Micron Translucent frosted synthetic NT PVC card (0.25 mm)',
      },
      {
        id: 'digital-200-nt',
        weightBadge: '200 MICRON · NT / PVC CARD',
        materialTag: 'NT / PVC SERIES',
        title: 'Standard - NT / PVC Card',
        features: [
          'Minimum Order Qty. : 100 Cards',
          'Available with Foil, Spot UV & Die-Cut',
        ],
        accentColor: '#444DCE',
        image: '/images/cards/digital-200-nt.jpg',
        alt: '200 Micron Standard waterproof digital NT PVC card (0.20 mm)',
      },
    ],
  },
];

export interface ServicePageData {
  slug: string;
  navTitle: string;
  title: string;
  accent: string;
  intro: string;
  category: string;
  seoTitle?: string;
  seoDescription?: string;
  image: string;
  introHeading: string;
  introText: string;
  products: ServiceProductItem[];
}

export const servicePages: ServicePageData[] = [
  {
    slug: 'visiting-cards',
    navTitle: 'Visiting cards',
    title: 'Make the first hello count.',
    accent: 'first hello',
    intro:
      'A great visiting card is a small thing with a big job. Choose a format, paper and finish that make your introduction feel considered.',
    category: 'Print',
    seoTitle: 'Visiting cards | Shree Computers & Printers Jaipur',
    seoDescription:
      'Custom visiting card and business card printing in Jaipur. Choose formats, paper stocks and finishes that make your introduction feel considered.',
    image: '/images/visiting-cards.jpg',
    introHeading: 'A little card. A lasting impression.',
    introText:
      'From clean and minimal to bold and tactile, we can help you shape a card that feels consistent with your brand. Ask us about paper stocks, special finishes, shapes and quantities.',
    products: [
      {
        title: 'Classic visiting cards',
        text: 'A crisp, professional everyday card with a balanced layout and considered paper choice.',
        image: '/images/visiting-cards.jpg',
      },
      {
        title: 'Premium finishes',
        text: 'Explore textures and finishing options that add a little extra character to your first impression.',
        image: '/images/office-stationery.jpg',
      },
      {
        title: 'Custom formats',
        text: 'Different sizes, layouts and creative directions for a card that feels distinctly yours.',
        image: '/images/brochures-flyers.jpg',
      },
    ],
  },
  {
    slug: 'flyers-brochures',
    navTitle: 'Flyers & brochures',
    title: 'Give your message room to move.',
    accent: 'room to move',
    intro:
      'Flyers, leaflets and brochures that make information easy to find and your message hard to miss.',
    category: 'Print',
    seoTitle: 'Flyers & brochures | Shree Computers & Printers Jaipur',
    seoDescription:
      'Flyers, leaflets, brochures and catalogues printed in Jaipur with strong presentation and clean paper finishes.',
    image: '/images/brochures-flyers.jpg',
    introHeading: 'Clear information. Strong presentation.',
    introText:
      'Whether you need a one-page promotion or a multi-page catalogue, we can help you get the format, paper and print finish right for the job.',
    products: [
      {
        title: 'Promotional flyers',
        text: 'Single-page print pieces for offers, launches, events and local promotions.',
        image: '/images/brochures-flyers.jpg',
      },
      {
        title: 'Brochures & leaflets',
        text: 'Organised layouts for explaining services, products and important information.',
        image: '/images/office-stationery.jpg',
      },
      {
        title: 'Catalogues & menus',
        text: 'Multi-page and folded formats for product ranges, menus and presentations.',
        image: '/images/posters-banners.jpg',
      },
    ],
  },
  {
    slug: 'corporate-gifting',
    navTitle: 'Corporate gifting',
    title: 'Make every gift feel considered.',
    accent: 'feel considered',
    intro:
      'Thoughtful corporate and festive gifts, brought together with useful products and a polished presentation.',
    category: 'Gifting',
    seoTitle: 'Corporate gifting | Shree Computers & Printers Jaipur',
    seoDescription:
      'Thoughtful corporate and festive gifting in Jaipur — branded mugs, bottles, diaries, pens, promotional merchandise and curated hampers.',
    image: '/images/corporate-gifting.jpg',
    introHeading: 'A thoughtful gesture, beautifully put together.',
    introText:
      'For teams, clients, celebrations and special moments, explore gifting ideas that can be tailored to your occasion and brand. Share the brief and we can help you shape the package.',
    products: [
      {
        title: 'Branded essentials',
        text: 'Useful everyday products — customized mugs, bottles, diaries, notebooks and pens — presented with your brand identity.',
        image: '/images/corporate-gifting.jpg',
      },
      {
        title: 'Festive packages',
        text: 'Seasonal and celebration-ready gift combinations for teams and customers.',
        image: '/images/packaging-cartons.jpg',
      },
      {
        title: 'Curated hampers',
        text: 'A considered mix of products, packaging and finishing for a complete gift experience.',
        image: '/images/office-stationery.jpg',
      },
    ],
  },
  {
    slug: 'packaging',
    navTitle: 'Packaging & labels',
    title: 'Give your product a better introduction.',
    accent: 'better introduction',
    intro:
      'Custom packaging, printed cartons, labels, stickers and pouches that help your product feel ready for the shelf, the handover or the unboxing.',
    category: 'Packaging',
    seoTitle: 'Packaging & labels | Shree Computers & Printers Jaipur',
    seoDescription:
      'Custom product packaging, printed cartons, labels, stickers and pouches in Jaipur.',
    image: '/images/packaging-cartons.jpg',
    introHeading: 'Useful protection. Thoughtful presentation.',
    introText:
      'Bring your product dimensions, brand style and practical requirements. We can discuss printed cartons, boxes, labels, stickers, pouches and custom packaging formats that suit how your product is used.',
    products: [
      {
        title: 'Product boxes & printed cartons',
        text: 'Printed cartons and custom boxes for product presentation and gifting.',
        image: '/images/packaging-cartons.jpg',
      },
      {
        title: 'Labels & stickers',
        text: 'Brand labels, product information, stickers and finishing details for packaging.',
        image: '/images/packaging-cartons.jpg',
      },
      {
        title: 'Pouches & custom packaging',
        text: 'Talk through the size, use and presentation you need for your product.',
        image: '/images/corporate-gifting.jpg',
      },
    ],
  },
  {
    slug: 'custom-printing',
    navTitle: 'Custom print & stationery',
    title: 'The printed details that pull it together.',
    accent: 'pull it together',
    intro:
      'From office stationery and graphic design to custom artwork and event collateral, get the everyday printed pieces that keep your brand consistent.',
    category: 'Print',
    seoTitle: 'Custom print & stationery | Shree Computers & Printers Jaipur',
    seoDescription:
      'Custom printing, graphic design, branding collateral and office stationery in Jaipur.',
    image: '/images/office-stationery.jpg',
    introHeading: 'The details people see every day.',
    introText:
      'Build a consistent set of stationery, custom artwork and print materials for your workplace, events or customer communications. Tell us what you use and we can help plan the right set.',
    products: [
      {
        title: 'Office stationery',
        text: 'Letterheads, envelopes, folders, notepads and everyday business essentials.',
        image: '/images/office-stationery.jpg',
      },
      {
        title: 'Event collateral',
        text: 'Invitations, badges, menus, signage and printed details for events.',
        image: '/images/posters-banners.jpg',
      },
      {
        title: 'Custom print & design jobs',
        text: 'Have a specific format, packaging artwork or unusual print requirement? Tell us about it.',
        image: '/images/brochures-flyers.jpg',
      },
    ],
  },
  {
    slug: 'business-stationery',
    navTitle: 'Business stationery',
    title: 'Everyday print that carries your identity.',
    accent: 'carries your identity',
    intro:
      'Letterheads, envelopes, folders and office pads printed consistently across your daily communications.',
    category: 'Print',
    seoTitle: 'Business stationery | Shree Computers & Printers Jaipur',
    seoDescription:
      'Letterheads, envelopes, folders and business stationery printing in Jaipur.',
    image: '/images/office-stationery.jpg',
    introHeading: 'Consistency across every touchpoint.',
    introText:
      'Coordinated paper weight, clean alignment and sharp logo reproduction across your office letterheads, envelopes, notepads and client folders.',
    products: [
      {
        title: 'Letterheads & official forms',
        text: 'Clean, crisp stationery designed to feed smoothly through office printers.',
        image: '/images/office-stationery.jpg',
      },
      {
        title: 'Envelopes & document folders',
        text: 'Coordinated office envelopes and presentation folders tailored to your brand.',
        image: '/images/office-stationery.jpg',
      },
      {
        title: 'Diaries & branded notepads',
        text: 'Practical desk pads and notebooks for daily workplace use and client meetings.',
        image: '/images/corporate-gifting.jpg',
      },
    ],
  },
  {
    slug: 'posters-banners',
    navTitle: 'Posters & banners',
    title: 'Print designed to hold attention.',
    accent: 'hold attention',
    intro:
      'Posters, banners and display collateral prepared cleanly for retail spaces, exhibitions and events.',
    category: 'Print',
    seoTitle: 'Posters & banners | Shree Computers & Printers Jaipur',
    seoDescription:
      'Custom poster and banner printing in Jaipur for retail storefronts, events and exhibitions.',
    image: '/images/posters-banners.jpg',
    introHeading: 'Clear scale for walls, storefronts and events.',
    introText:
      'Share the display dimensions and placement — indoor wall posters, event banners or promotional standees — and we will prepare clean print output built for visibility.',
    products: [
      {
        title: 'Event & retail posters',
        text: 'High-clarity indoor posters in standard and custom dimensions.',
        image: '/images/posters-banners.jpg',
      },
      {
        title: 'Banners & backdrops',
        text: 'Readable large-format banners suited to conferences, launches and exhibitions.',
        image: '/images/posters-banners.jpg',
      },
      {
        title: 'Campaign & display signage',
        text: 'Coordinated print pieces to keep promotions legible across spaces.',
        image: '/images/brochures-flyers.jpg',
      },
    ],
  },
];
