export interface ServiceProductItem {
  title: string;
  text: string;
  image: string;
  alt?: string;
}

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
    image:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1800&q=85',
    introHeading: 'A little card. A lasting impression.',
    introText:
      'From clean and minimal to bold and tactile, we can help you shape a card that feels consistent with your brand. Ask us about paper stocks, special finishes, shapes and quantities.',
    products: [
      {
        title: 'Classic visiting cards',
        text: 'A crisp, professional everyday card with a balanced layout and considered paper choice.',
        image:
          'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Premium finishes',
        text: 'Explore textures and finishing options that add a little extra character to your first impression.',
        image:
          'https://images.unsplash.com/photo-1493723843671-1d655e66ac1c?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Custom formats',
        text: 'Different sizes, layouts and creative directions for a card that feels distinctly yours.',
        image:
          'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85',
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
    image:
      'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=1800&q=85',
    introHeading: 'Clear information. Strong presentation.',
    introText:
      'Whether you need a one-page promotion or a multi-page catalogue, we can help you get the format, paper and print finish right for the job.',
    products: [
      {
        title: 'Promotional flyers',
        text: 'Single-page print pieces for offers, launches, events and local promotions.',
        image:
          'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Brochures & leaflets',
        text: 'Organised layouts for explaining services, products and important information.',
        image:
          'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Catalogues & menus',
        text: 'Multi-page and folded formats for product ranges, menus and presentations.',
        image:
          'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85',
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
    image:
      'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1800&q=85',
    introHeading: 'A thoughtful gesture, beautifully put together.',
    introText:
      'For teams, clients, celebrations and special moments, explore gifting ideas that can be tailored to your occasion and brand. Share the brief and we can help you shape the package.',
    products: [
      {
        title: 'Branded essentials',
        text: 'Useful everyday products — customized mugs, bottles, diaries, notebooks and pens — presented with your brand identity.',
        image:
          'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Festive packages',
        text: 'Seasonal and celebration-ready gift combinations for teams and customers.',
        image:
          'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Curated hampers',
        text: 'A considered mix of products, packaging and finishing for a complete gift experience.',
        image:
          'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85',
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
    image:
      'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=1800&q=85',
    introHeading: 'Useful protection. Thoughtful presentation.',
    introText:
      'Bring your product dimensions, brand style and practical requirements. We can discuss printed cartons, boxes, labels, stickers, pouches and custom packaging formats that suit how your product is used.',
    products: [
      {
        title: 'Product boxes & printed cartons',
        text: 'Printed cartons and custom boxes for product presentation and gifting.',
        image:
          'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Labels & stickers',
        text: 'Brand labels, product information, stickers and finishing details for packaging.',
        image:
          'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Pouches & custom packaging',
        text: 'Talk through the size, use and presentation you need for your product.',
        image:
          'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85',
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
    image:
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=85',
    introHeading: 'The details people see every day.',
    introText:
      'Build a consistent set of stationery, custom artwork and print materials for your workplace, events or customer communications. Tell us what you use and we can help plan the right set.',
    products: [
      {
        title: 'Office stationery',
        text: 'Letterheads, envelopes, folders, notepads and everyday business essentials.',
        image:
          'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Event collateral',
        text: 'Invitations, badges, menus, signage and printed details for events.',
        image:
          'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Custom print & design jobs',
        text: 'Have a specific format, packaging artwork or unusual print requirement? Tell us about it.',
        image:
          'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85',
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
    image:
      'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1800&q=85',
    introHeading: 'Consistency across every touchpoint.',
    introText:
      'Coordinated paper weight, clean alignment and sharp logo reproduction across your office letterheads, envelopes, notepads and client folders.',
    products: [
      {
        title: 'Letterheads & official forms',
        text: 'Clean, crisp stationery designed to feed smoothly through office printers.',
        image:
          'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Envelopes & document folders',
        text: 'Coordinated office envelopes and presentation folders tailored to your brand.',
        image:
          'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Diaries & branded notepads',
        text: 'Practical desk pads and notebooks for daily workplace use and client meetings.',
        image:
          'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=85',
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
    image:
      'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=1800&q=85',
    introHeading: 'Clear scale for walls, storefronts and events.',
    introText:
      'Share the display dimensions and placement — indoor wall posters, event banners or promotional standees — and we will prepare clean print output built for visibility.',
    products: [
      {
        title: 'Event & retail posters',
        text: 'High-clarity indoor posters in standard and custom dimensions.',
        image:
          'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Banners & backdrops',
        text: 'Readable large-format banners suited to conferences, launches and exhibitions.',
        image:
          'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85',
      },
      {
        title: 'Campaign & display signage',
        text: 'Coordinated print pieces to keep promotions legible across spaces.',
        image:
          'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=900&q=85',
      },
    ],
  },
];
