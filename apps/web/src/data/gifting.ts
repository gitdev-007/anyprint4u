import type { VisitingCardSpecItem } from './services';

export interface GiftingCategoryGroup {
  key: string;
  num: string;
  title: string;
  subtitle: string;
  summary: string;
  categoryImage: string;
  items: VisitingCardSpecItem[];
}

const makeGiftingInstructions = (area: string, method: string): string[] => [
  `Submit your brand logo or artwork in Vector Format (.AI, .CDR, .PDF) or high-resolution 300 DPI PNG.`,
  `Recommended ${method} imprint area: ${area} — keep fine text at least 6 pt for clean reproduction.`,
  `Mention single-name personalization (employee/client list in Excel/CSV) in Artwork Notes if required.`,
  `Digital proof mockup will be shared for sign-off before bulk production.`,
];

export const corporateGiftingCatalog: GiftingCategoryGroup[] = [
  {
    key: 'pens',
    num: '01',
    title: 'Executive & Metal Pens',
    subtitle: 'Laser Engraved & UV Printed Corporate Pens',
    summary:
      'Sturdy metal click pens, heritage patterns, magnetic gel pens and matte executive pens customized with permanent laser engraving.',
    categoryImage: '/images/gifting/cat-pens.png',
    items: [
      {
        id: 'pen-classic-metal-click',
        weightBadge: 'MOQ 10 PCS · METAL BODY',
        materialTag: '5 COLOR OPTIONS',
        title: 'Classic Metal Click Pen',
        features: [
          'Precision laser-engraved brand logo on barrel',
          'Available in Black, White, Blue, Grey & Maroon',
        ],
        accentColor: '#FF5A36',
        image: '/images/gifting/pens-1.png',
        alt: 'Classic Metal Click Pen in 5 corporate colors with laser engraving',
        trimSize: '45 × 6 mm Imprint',
        bleedSize: 'Vector Logo (.AI/.CDR)',
        safeArea: '40 × 5 mm Safe',
        quantities: ['10 Pens', '25 Pens', '50 Pens', '100 Pens', '250 Pens', '500 Pens'],
        printingOptions: ['Laser Engraving (Silver/Gold)', 'Full-Color UV Print'],
        spotUvOptions: ['Single Side Logo', 'Logo + Name Personalization'],
        foilOptions: ['Matte Black', 'Pearl White', 'Cobalt Blue', 'Slate Grey', 'Deep Maroon'],
        cuttingOptions: ['Individual Poly Sleeve', 'Velvet Gift Box'],
        variants: [
          {
            label: '5-Color Lineup',
            swatchColor: '#171717',
            subtitle: 'Black, White, Blue, Grey & Maroon',
            image: '/images/gifting/pens-1.png',
            gallery: ['/images/gifting/pens-1.png', '/images/gifting/pens-2.png', '/images/gifting/pens-3.png', '/images/gifting/pens-4.png'],
          },
          {
            label: 'Engraved Detail',
            swatchColor: '#2563EB',
            subtitle: 'Precision barrel laser marking close-up',
            image: '/images/gifting/pens-2.png',
            gallery: ['/images/gifting/pens-2.png', '/images/gifting/pens-1.png', '/images/gifting/pens-3.png', '/images/gifting/pens-4.png'],
          },
          {
            label: 'Bulk Gift View',
            swatchColor: '#991B1B',
            subtitle: 'Corporate conference & onboarding pack',
            image: '/images/gifting/pens-3.png',
            gallery: ['/images/gifting/pens-3.png', '/images/gifting/pens-1.png', '/images/gifting/pens-2.png', '/images/gifting/pens-4.png'],
          },
        ],
        descriptionBullets: [
          'Smooth click-action aluminum/brass barrel built for everyday executive use.',
          'Permanent fiber-laser engraving reveals crisp metallic contrast that never fades.',
          'Ideal for conferences, client onboarding kits, trade shows and office stationery.',
        ],
        instructionBullets: makeGiftingInstructions('45 × 6 mm', 'Laser Engraving'),
        specializationBullets: [
          'Available across 5 corporate shades with zero ink smudging.',
          'Optional individual name personalization on each pen barrel.',
        ],
      },
      {
        id: 'pen-heritage-design',
        weightBadge: 'MOQ 10 PCS · EXECUTIVE',
        materialTag: 'HERITAGE FINISH',
        title: 'Heritage Design Pen',
        features: [
          'Refined metallic trim with balanced grip weight',
          'Supports laser engraving & gift box packaging',
        ],
        accentColor: '#444DCE',
        image: '/images/gifting/pens-5.png',
        alt: 'Heritage Design Pen corporate gifting edition',
        trimSize: '42 × 6 mm Imprint',
        bleedSize: 'Vector Logo (.AI/.CDR)',
        safeArea: '38 × 5 mm Safe',
        quantities: ['10 Pens', '25 Pens', '50 Pens', '100 Pens', '250 Pens'],
        printingOptions: ['Laser Engraving', 'Clip + Barrel Engraving'],
        spotUvOptions: ['Logo Only', 'Logo + Individual Name'],
        foilOptions: ['Heritage Black/Gold', 'Classic Gunmetal'],
        cuttingOptions: ['Individual Sleeve', 'Presentation Gift Box'],
        variants: [
          {
            label: 'Heritage Trim',
            swatchColor: '#C9A55C',
            subtitle: 'Executive metallic clip & collar',
            image: '/images/gifting/pens-5.png',
            gallery: ['/images/gifting/pens-5.png', '/images/gifting/pens-6.png', '/images/gifting/pens-10.png'],
          },
          {
            label: 'Black & Gold Pattern',
            swatchColor: '#171717',
            subtitle: 'Textured black & gold executive barrel',
            image: '/images/gifting/pens-6.png',
            gallery: ['/images/gifting/pens-6.png', '/images/gifting/pens-5.png', '/images/gifting/pens-10.png'],
          },
        ],
        descriptionBullets: [
          'Weighted executive roller/ballpoint pen crafted for leadership & VIP gifting.',
          'Crisp gold/silver laser engraving matches the metallic clip trim.',
        ],
        instructionBullets: makeGiftingInstructions('42 × 6 mm', 'Laser Engraving'),
        specializationBullets: [
          'Pairs seamlessly with matching card holders and leatherette diaries.',
        ],
      },
      {
        id: 'pen-magnetic-gel',
        weightBadge: 'MOQ 10 PCS · SMOOTH GEL',
        materialTag: 'MAGNETIC CAP',
        title: 'Magnetic Gel & Textured Pens',
        features: [
          'Magnetic snap-cap gel pen & textured grip editions',
          'Clean corporate branding for welcome kits',
        ],
        accentColor: '#171717',
        image: '/images/gifting/pens-7.png',
        alt: 'Magnetic Gel Pen and Black Metal Pen collection',
        trimSize: '40 × 6 mm Imprint',
        bleedSize: 'Vector Logo (.AI/.CDR)',
        safeArea: '36 × 5 mm Safe',
        quantities: ['10 Pens', '25 Pens', '50 Pens', '100 Pens'],
        printingOptions: ['Laser Engraving', 'UV Color Branding'],
        spotUvOptions: ['Single Side Logo', 'Both Sides'],
        foilOptions: ['Magnetic Gel', 'Black Metal', 'Textured Grip'],
        cuttingOptions: ['Velvet Pouch', 'Hard Gift Box'],
        variants: [
          {
            label: 'Magnetic Gel',
            swatchColor: '#1E3A5F',
            subtitle: 'Smooth gel ink with magnetic cap',
            image: '/images/gifting/pens-7.png',
            gallery: ['/images/gifting/pens-7.png', '/images/gifting/pens-8.png', '/images/gifting/pens-9.png'],
          },
          {
            label: 'Black Metal',
            swatchColor: '#171717',
            subtitle: 'All-black matte anodized metal barrel',
            image: '/images/gifting/pens-8.png',
            gallery: ['/images/gifting/pens-8.png', '/images/gifting/pens-7.png', '/images/gifting/pens-9.png'],
          },
          {
            label: 'Textured Grip',
            swatchColor: '#4B5563',
            subtitle: 'Knurled executive grip metal pen',
            image: '/images/gifting/pens-9.png',
            gallery: ['/images/gifting/pens-9.png', '/images/gifting/pens-7.png', '/images/gifting/pens-8.png'],
          },
        ],
        descriptionBullets: [
          'Premium magnetic-cap gel & matte metal pens engineered for smooth daily writing.',
        ],
        instructionBullets: makeGiftingInstructions('40 × 6 mm', 'Laser Engraving'),
        specializationBullets: [
          'High-contrast engraving with optional velvet pouch or rigid box.',
        ],
      },
    ],
  },
  {
    key: 'mugs',
    num: '02',
    title: 'Ceramic & Custom Mugs',
    subtitle: 'Full-Color Sublimation & Branded Drinkware',
    summary:
      'Vibrant 330 ml classic ceramic mugs, heart-handle gift mugs and 190 ml mini espresso mugs printed with fade-proof sublimation.',
    categoryImage: '/images/gifting/cat-mugs.png',
    items: [
      {
        id: 'mug-white-ceramic-330',
        weightBadge: 'MOQ 1 PC · 330 ML',
        materialTag: 'SUBLIMATION CERAMIC',
        title: 'White Ceramic Mug – 330 ml',
        features: [
          'Glossy AAA-grade dishwasher-safe ceramic coating',
          'Full wrap-around high-definition color print',
        ],
        accentColor: '#FF5A36',
        image: '/images/gifting/mugs-1.png',
        alt: 'White Ceramic Mug 330 ml personalized corporate & festive gift',
        trimSize: '200 × 95 mm Wrap',
        bleedSize: '206 × 98 mm',
        safeArea: '190 × 85 mm',
        quantities: ['1 Mug', '10 Mugs', '25 Mugs', '50 Mugs', '100 Mugs', '250 Mugs'],
        printingOptions: ['Full Wrap-Around Print', 'Front + Back Logo Only'],
        spotUvOptions: ['Glossy Ceramic Finish'],
        foilOptions: ['White 330 ml', 'Heart Handle 330 ml', 'Mini 190 ml'],
        cuttingOptions: ['Individual Corrugated Gift Box', 'Bulk Foam Carton'],
        variants: [
          {
            label: 'Classic White 330 ml',
            swatchColor: '#E5E7EB',
            subtitle: 'Standard 11 oz glossy white ceramic mug',
            image: '/images/gifting/mugs-1.png',
            gallery: ['/images/gifting/mugs-1.png', '/images/gifting/mugs-2.png', '/images/gifting/mugs-3.png', '/images/gifting/mugs-4.png'],
          },
          {
            label: 'Corporate Branding',
            swatchColor: '#2563EB',
            subtitle: 'Logo + employee name / festive artwork',
            image: '/images/gifting/mugs-3.png',
            gallery: ['/images/gifting/mugs-3.png', '/images/gifting/mugs-1.png', '/images/gifting/mugs-4.png', '/images/gifting/mugs-5.png'],
          },
          {
            label: 'Heart Handle 330 ml',
            swatchColor: '#EC4899',
            subtitle: 'Special heart-shaped handle ceramic mug',
            image: '/images/gifting/mugs-6.png',
            gallery: ['/images/gifting/mugs-6.png', '/images/gifting/mugs-1.png', '/images/gifting/mugs-7.png'],
          },
          {
            label: 'Mini Ceramic 190 ml',
            swatchColor: '#1E3A5F',
            subtitle: 'Compact 190 ml coffee & espresso mug',
            image: '/images/gifting/mugs-7.png',
            gallery: ['/images/gifting/mugs-7.png', '/images/gifting/mugs-1.png', '/images/gifting/mugs-6.png'],
          },
        ],
        descriptionBullets: [
          'AAA-grade bright white ceramic with heat-pressed sublimation that resists peeling and microwave wear.',
          'Available in standard 330 ml, Heart Handle 330 ml and compact 190 ml sizes.',
        ],
        instructionBullets: makeGiftingInstructions('200 × 95 mm', 'Sublimation Wrap'),
        specializationBullets: [
          'Every mug ships in a protective individual corrugated box ready for distribution.',
        ],
      },
    ],
  },
  {
    key: 'drinkware',
    num: '03',
    title: 'Bottles & Drinkware',
    subtitle: 'LED Temperature Flasks, Steel Bottles & Tumblers',
    summary:
      'Vacuum-insulated 500 ml LED temperature display bottles, matte black flasks, sports bottles and 900 ml travel tumblers.',
    categoryImage: '/images/gifting/cat-drinkware.png',
    items: [
      {
        id: 'drinkware-temp-bottle-500',
        weightBadge: 'MOQ 1 PC · 500 ML',
        materialTag: 'LED SMART FLASK',
        title: 'Temperature Display Bottle – 500 ml',
        features: [
          'Touch-cap LED digital temperature readout',
          'Double-wall 304 stainless steel (12h hot / 24h cold)',
        ],
        accentColor: '#444DCE',
        image: '/images/gifting/drinkware-2.jpg',
        alt: 'Temperature Display Bottle 500 ml in Black, Blue and Pink',
        trimSize: '45 × 120 mm Vertical',
        bleedSize: 'Vector Logo (.AI/.CDR)',
        safeArea: '40 × 110 mm Safe',
        quantities: ['1 Bottle', '10 Bottles', '25 Bottles', '50 Bottles', '100 Bottles'],
        printingOptions: ['Laser Engraving (Permanent Steel)', 'Full-Color UV Print'],
        spotUvOptions: ['Logo Only', 'Logo + Individual Name'],
        foilOptions: ['Matte Black', 'Cobalt Blue', 'Blush Pink', 'Brushed Steel'],
        cuttingOptions: ['Individual Gift Box', 'Combo Hamper Ready'],
        variants: [
          {
            label: 'Black / Blue / Pink',
            swatchColor: '#171717',
            subtitle: 'LED smart flask in 3 signature shades',
            image: '/images/gifting/drinkware-2.jpg',
            gallery: ['/images/gifting/drinkware-2.jpg', '/images/gifting/drinkware-1.png', '/images/gifting/drinkware-3.jpg', '/images/gifting/drinkware-4.jpg'],
          },
          {
            label: 'Spec & Insulation View',
            swatchColor: '#2563EB',
            subtitle: '304 stainless double-wall thermal specs',
            image: '/images/gifting/drinkware-1.png',
            gallery: ['/images/gifting/drinkware-1.png', '/images/gifting/drinkware-2.jpg', '/images/gifting/drinkware-3.jpg', '/images/gifting/drinkware-4.jpg'],
          },
          {
            label: 'Matte & Travel Series',
            swatchColor: '#374151',
            subtitle: 'Matte Black, Steel & 900 ml Tumbler',
            image: '/images/gifting/drinkware-8.png',
            gallery: ['/images/gifting/drinkware-8.png', '/images/gifting/drinkware-7.png', '/images/gifting/drinkware-9.png', '/images/gifting/drinkware-10.png'],
          },
        ],
        descriptionBullets: [
          'Double-wall vacuum insulated 304 food-grade stainless steel bottle with waterproof LED cap.',
          'Laser engraving strips the powder coat cleanly to reveal crisp brushed stainless steel underneath.',
        ],
        instructionBullets: makeGiftingInstructions('45 × 120 mm', 'Rotary Laser / UV'),
        specializationBullets: [
          'Top corporate onboarding & Diwali gift choice across startups and enterprises.',
        ],
      },
    ],
  },
  {
    key: 'card-holders',
    num: '04',
    title: 'Metal Card Holders',
    subtitle: 'Leatherette & Stainless Steel Business Card Cases',
    summary:
      'Slim pocket business card holders in solid leatherette, textured weave, camouflage and gold-edge metal finishes.',
    categoryImage: '/images/gifting/cat-card-holders.png',
    items: [
      {
        id: 'card-holder-metal-solid',
        weightBadge: 'MOQ 10 PCS · POCKET CASE',
        materialTag: '4 FINISH SERIES',
        title: 'Metal Card Holder – Solid & Textured',
        features: [
          'Holds 15–20 standard visiting cards neatly',
          'Laser-engraved stainless steel plate + magnetic flap',
        ],
        accentColor: '#FF5A36',
        image: '/images/gifting/card-holders-1.png',
        alt: 'Metal Card Holder in Solid Colors, Textured and Gold Edge',
        trimSize: '45 × 18 mm Plate',
        bleedSize: 'Vector Logo (.AI/.CDR)',
        safeArea: '40 × 14 mm Safe',
        quantities: ['10 Holders', '25 Holders', '50 Holders', '100 Holders'],
        printingOptions: ['Laser Engraving on Steel Plate', 'UV Color Logo'],
        spotUvOptions: ['Logo Only', 'Logo + Recipient Name'],
        foilOptions: ['Solid Black/Red/Pink', 'Textured Weave', 'Camouflage', 'Gold Edge'],
        cuttingOptions: ['Individual Box Packaging'],
        variants: [
          {
            label: 'Solid Colors',
            swatchColor: '#171717',
            subtitle: 'Classic black, crimson & blush leatherette',
            image: '/images/gifting/card-holders-1.png',
            gallery: ['/images/gifting/card-holders-1.png', '/images/gifting/card-holders-2.png', '/images/gifting/card-holders-4.png', '/images/gifting/card-holders-6.png'],
          },
          {
            label: 'Textured Finish',
            swatchColor: '#4B5563',
            subtitle: 'Cross-grain textured protective shell',
            image: '/images/gifting/card-holders-4.png',
            gallery: ['/images/gifting/card-holders-4.png', '/images/gifting/card-holders-1.png', '/images/gifting/card-holders-5.png', '/images/gifting/card-holders-6.png'],
          },
          {
            label: 'Gold Edge Luxury',
            swatchColor: '#C9A55C',
            subtitle: 'Brushed gold rim executive holder',
            image: '/images/gifting/card-holders-6.png',
            gallery: ['/images/gifting/card-holders-6.png', '/images/gifting/card-holders-1.png', '/images/gifting/card-holders-4.png'],
          },
        ],
        descriptionBullets: [
          'Rigid stainless steel frame wrapped in tactile PU leatherette with concealed magnetic closure.',
          'Ideal companion gift alongside premium visiting cards.',
        ],
        instructionBullets: makeGiftingInstructions('45 × 18 mm', 'Plate Laser Engraving'),
        specializationBullets: [
          'Zero-peel stainless nameplate engraved with crisp corporate identity.',
        ],
      },
    ],
  },
  {
    key: 'stationery',
    num: '05',
    title: 'Diaries & Stationery',
    subtitle: 'Color Reveal, Magnetic Lock & Gold Border Diaries',
    summary:
      'Executive A5 hardbound notebooks with color-reveal debossing, magnetic clasp locks, round locks and metallic trim.',
    categoryImage: '/images/gifting/cat-stationery.png',
    items: [
      {
        id: 'stationery-color-reveal-diary',
        weightBadge: 'MOQ 10 PCS · A5 HARDCOVER',
        materialTag: 'COLOR REVEAL PU',
        title: 'Color Reveal & Executive Diaries',
        features: [
          '192–240 ruled 80 GSM ivory pages with ribbon bookmark',
          'Blind deboss / UV print / gold foil cover branding',
        ],
        accentColor: '#444DCE',
        image: '/images/gifting/stationery-1.png',
        alt: 'Color Reveal Diary and Executive Magnetic Lock Diaries',
        trimSize: '90 × 60 mm Cover',
        bleedSize: 'Vector Logo (.AI/.CDR)',
        safeArea: '80 × 50 mm Safe',
        quantities: ['10 Diaries', '25 Diaries', '50 Diaries', '100 Diaries', '250 Diaries'],
        printingOptions: ['Color-Reveal Debossing', 'Full-Color UV Print', 'Gold/Silver Foil'],
        spotUvOptions: ['Cover Logo', 'Cover Logo + Metal Clasp Engraving'],
        foilOptions: ['Color Reveal', 'Magnetic Lock', 'Round Lock', 'Gold Border'],
        cuttingOptions: ['Individual Shrink Wrap', 'Gift Box Set with Pen'],
        variants: [
          {
            label: 'Color Reveal Diary',
            swatchColor: '#2563EB',
            subtitle: 'Heat-debossing reveals vibrant inner hue',
            image: '/images/gifting/stationery-1.png',
            gallery: ['/images/gifting/stationery-1.png', '/images/gifting/stationery-2.png', '/images/gifting/stationery-3.png', '/images/gifting/stationery-5.png'],
          },
          {
            label: 'Magnetic Lock',
            swatchColor: '#171717',
            subtitle: 'Sleek metal magnetic strap lock',
            image: '/images/gifting/stationery-3.png',
            gallery: ['/images/gifting/stationery-3.png', '/images/gifting/stationery-1.png', '/images/gifting/stationery-4.png', '/images/gifting/stationery-5.png'],
          },
          {
            label: 'Gold Border',
            swatchColor: '#C9A55C',
            subtitle: 'Metallic gold-trimmed executive cover',
            image: '/images/gifting/stationery-5.png',
            gallery: ['/images/gifting/stationery-5.png', '/images/gifting/stationery-1.png', '/images/gifting/stationery-3.png', '/images/gifting/stationery-4.png'],
          },
        ],
        descriptionBullets: [
          'Thermo-PU leatherette cover engineered for sharp color-reveal debossing or UV branding.',
          'Includes pen loop, bookmark ribbon and smooth bleed-free writing paper.',
        ],
        instructionBullets: makeGiftingInstructions('90 × 60 mm', 'Deboss / UV Cover'),
        specializationBullets: [
          'Ready to pair with Classic Metal Click Pens inside custom welcome boxes.',
        ],
      },
    ],
  },
  {
    key: 'mouse-pad',
    num: '06',
    title: 'Custom Mouse Pads',
    subtitle: 'Full-Color Sublimation Desk Pads',
    summary:
      'High-density anti-slip rubber base mouse pads with smooth polyester cloth top for edge-to-edge brand artwork.',
    categoryImage: '/images/gifting/cat-mouse-pad.png',
    items: [
      {
        id: 'mouse-pad-custom',
        weightBadge: 'MOQ 10 PCS · 3 MM BASE',
        materialTag: 'ANTI-SLIP RUBBER',
        title: 'Custom Printed Mouse Pads',
        features: [
          'Vibrant edge-to-edge full-color sublimation print',
          'Washable smooth cloth top + non-skid natural rubber base',
        ],
        accentColor: '#FF5A36',
        image: '/images/gifting/mouse-pad-1.jpg',
        alt: 'Custom printed corporate mouse pads with full-color artwork',
        trimSize: '230 × 190 mm',
        bleedSize: '236 × 196 mm',
        safeArea: '214 × 174 mm',
        quantities: ['10 Pads', '25 Pads', '50 Pads', '100 Pads', '250 Pads'],
        printingOptions: ['Full-Color Edge-to-Edge Sublimation'],
        spotUvOptions: ['3 mm Standard Thickness', '5 mm Heavy Cushion'],
        foilOptions: ['Standard Rectangular', 'Rounded Corners'],
        cuttingOptions: ['Individual Poly Bag'],
        variants: [
          {
            label: 'Full-Color Print',
            swatchColor: '#2563EB',
            subtitle: 'Edge-to-edge vibrant brand graphics',
            image: '/images/gifting/mouse-pad-1.jpg',
            gallery: ['/images/gifting/mouse-pad-1.jpg', '/images/gifting/mouse-pad-2.png', '/images/gifting/mouse-pad-3.png', '/images/gifting/mouse-pad-4.png'],
          },
          {
            label: 'Desk & Spec View',
            swatchColor: '#171717',
            subtitle: 'Anti-slip base & surface texture close-up',
            image: '/images/gifting/mouse-pad-2.png',
            gallery: ['/images/gifting/mouse-pad-2.png', '/images/gifting/mouse-pad-1.jpg', '/images/gifting/mouse-pad-3.png', '/images/gifting/mouse-pad-4.png'],
          },
        ],
        descriptionBullets: [
          'Optical-sensor-friendly micro-weave fabric surface for smooth cursor tracking.',
          'Popular for IT teams, agency onboarding kits, events and daily desk branding.',
        ],
        instructionBullets: makeGiftingInstructions('230 × 190 mm', 'Full-Bleed Sublimation'),
        specializationBullets: [
          'Color-fast heat transfer that will not crack or fade with daily wrist movement.',
        ],
      },
    ],
  },
  {
    key: 'paper-weights',
    num: '07',
    title: 'Metal Bar Paper Weights',
    subtitle: 'Gold, Silver & Copper 1000g-Style Desk Bars',
    summary:
      'Heavy zinc-alloy bullion-inspired desk paperweights (125 g) in electroplated Gold, Silver and Copper with anti-slip base.',
    categoryImage: '/images/gifting/cat-paper-weights.png',
    items: [
      {
        id: 'paper-weight-metal-bar',
        weightBadge: 'MOQ 1 PC · 125 G ZINC',
        materialTag: '3 METALLIC FINISHES',
        title: 'Metal Bar Paper Weight',
        features: [
          'Compact 80 × 40 × 10 mm bullion bar silhouette',
          'Anti-slip felt/rubber base + crisp laser engraving',
        ],
        accentColor: '#C9A55C',
        image: '/images/gifting/paper-weights-1.png',
        alt: 'Metal Bar Paper Weight in Gold, Silver and Copper finishes',
        trimSize: '60 × 28 mm Top Face',
        bleedSize: 'Vector Logo (.AI/.CDR)',
        safeArea: '54 × 24 mm Safe',
        quantities: ['1 Piece', '10 Pieces', '25 Pieces', '50 Pieces', '100 Pieces'],
        printingOptions: ['Deep Fiber-Laser Engraving', 'Full-Color UV Crest'],
        spotUvOptions: ['Logo Only', 'Logo + Milestone / Name'],
        foilOptions: ['Fine Gold Finish', 'Fine Silver Finish', 'Fine Copper Finish'],
        cuttingOptions: ['Velvet Presentation Box'],
        variants: [
          {
            label: 'Gold / Silver / Copper',
            swatchColor: '#C9A55C',
            subtitle: 'All 3 electroplated bullion bar finishes',
            image: '/images/gifting/paper-weights-1.png',
            gallery: ['/images/gifting/paper-weights-1.png', '/images/gifting/paper-weights-2.png', '/images/gifting/paper-weights-3.png', '/images/gifting/paper-weights-4.png'],
          },
          {
            label: 'Desk Presentation',
            swatchColor: '#94A3B8',
            subtitle: 'Executive desk & hospitality showcase',
            image: '/images/gifting/paper-weights-2.png',
            gallery: ['/images/gifting/paper-weights-2.png', '/images/gifting/paper-weights-1.png', '/images/gifting/paper-weights-3.png', '/images/gifting/paper-weights-4.png'],
          },
        ],
        descriptionBullets: [
          'Solid 125 g zinc-alloy desk paperweight finished in mirror-polished Gold, Silver or Copper.',
          'Ideal for real estate milestones, CA/finance firms, hospitality desks and award mementos.',
        ],
        instructionBullets: makeGiftingInstructions('60 × 28 mm', 'Laser Engraving'),
        specializationBullets: [
          'Anti-slip base protects glass and wooden executive desks.',
        ],
      },
    ],
  },
  {
    key: 'mobile-stands',
    num: '08',
    title: 'Mobile & Desk Stands',
    subtitle: 'Foldable Aluminum & Card-Holder Desk Stands',
    summary:
      'Adjustable metal phone stands, foldable pocket stands and combo mobile-plus-visiting-card desk stands.',
    categoryImage: '/images/gifting/cat-mobile-stands.jpg',
    items: [
      {
        id: 'mobile-stand-metal',
        weightBadge: 'MOQ 10 PCS · DESK STAND',
        materialTag: '3 STAND MODELS',
        title: 'Desktop & Foldable Mobile Stands',
        features: [
          'Sturdy anodized aluminum & silicone anti-slip pads',
          'Laser-engraved logo on front lip or base plate',
        ],
        accentColor: '#171717',
        image: '/images/gifting/mobile-stands-1.jpg',
        alt: 'Desktop Metal Mobile Stand and Foldable Mobile Stand',
        trimSize: '45 × 25 mm Base',
        bleedSize: 'Vector Logo (.AI/.CDR)',
        safeArea: '40 × 20 mm Safe',
        quantities: ['10 Stands', '25 Stands', '50 Stands', '100 Stands'],
        printingOptions: ['Laser Engraving', 'Full-Color UV Print'],
        spotUvOptions: ['Base Logo', 'Base + Backrest Branding'],
        foilOptions: ['Adjustable Metal Stand', 'Stand + Card Holder', 'Foldable Pocket Stand'],
        cuttingOptions: ['Individual Kraft / White Box'],
        variants: [
          {
            label: 'Adjustable Metal Stand',
            swatchColor: '#6B7280',
            subtitle: 'Heavy-duty desktop phone & tablet cradle',
            image: '/images/gifting/mobile-stands-1.jpg',
            gallery: ['/images/gifting/mobile-stands-1.jpg', '/images/gifting/mobile-stands-2.jpg', '/images/gifting/mobile-stands-5.png', '/images/gifting/mobile-stands-6.png'],
          },
          {
            label: 'With Card Holder',
            swatchColor: '#171717',
            subtitle: '2-in-1 mobile stand + visiting card slot',
            image: '/images/gifting/mobile-stands-5.png',
            gallery: ['/images/gifting/mobile-stands-5.png', '/images/gifting/mobile-stands-1.jpg', '/images/gifting/mobile-stands-6.png'],
          },
          {
            label: 'Foldable Pocket Stand',
            swatchColor: '#2563EB',
            subtitle: 'Flat-folding travel & event giveaway stand',
            image: '/images/gifting/mobile-stands-6.png',
            gallery: ['/images/gifting/mobile-stands-6.png', '/images/gifting/mobile-stands-1.jpg', '/images/gifting/mobile-stands-5.png'],
          },
        ],
        descriptionBullets: [
          'Ergonomic desk angle for video calls, charging and everyday desk visibility.',
        ],
        instructionBullets: makeGiftingInstructions('45 × 25 mm', 'Laser / UV Branding'),
        specializationBullets: [
          'Daily desk utility keeps your company logo visible all day long.',
        ],
      },
    ],
  },
  {
    key: 'keychains',
    num: '09',
    title: 'Custom Keychains',
    subtitle: 'Metal, Leatherette & Dual-Ring Branded Keychains',
    summary:
      'Durable zinc-alloy & PU leatherette keychains laser engraved with your logo and packaged for events, auto dealers and giveaways.',
    categoryImage: '/images/gifting/cat-keychains.png',
    items: [
      {
        id: 'keychain-metal-leatherette',
        weightBadge: 'MOQ 25 PCS · METAL + PU',
        materialTag: 'LASER ENGRAVED',
        title: 'Metal & Leatherette Keychains',
        features: [
          'Scratch-resistant brushed chrome & matte black plates',
          'Round, shield, house & rectangular shapes',
        ],
        accentColor: '#FF5A36',
        image: '/images/gifting/cat-keychains.png',
        alt: 'Custom laser engraved metal and leatherette corporate keychains',
        trimSize: '28 × 18 mm Plate',
        bleedSize: 'Vector Logo (.AI/.CDR)',
        safeArea: '24 × 15 mm Safe',
        quantities: ['25 Keychains', '50 Keychains', '100 Keychains', '250 Keychains', '500 Keychains'],
        printingOptions: ['Laser Engraving (Single Side)', 'Double Side Laser Engraving'],
        spotUvOptions: ['Logo Only', 'Logo + Phone / Website'],
        foilOptions: ['Black Leatherette + Chrome', 'All-Metal Brushed Steel', 'House / Auto Shape'],
        cuttingOptions: ['Individual Poly Sleeve', 'Black Gift Box'],
        variants: [
          {
            label: 'Metal + Leatherette',
            swatchColor: '#171717',
            subtitle: 'Classic black strap with engraved metal plate',
            image: '/images/gifting/cat-keychains.png',
            gallery: ['/images/gifting/cat-keychains.png', '/images/gifting/card-holders-1.png'],
          },
          {
            label: 'Gift Combo Pairing',
            swatchColor: '#B45309',
            subtitle: 'Pair with card holders or pens',
            image: '/images/gifting/cat-gift-combos.png',
            gallery: ['/images/gifting/cat-gift-combos.png', '/images/gifting/cat-keychains.png'],
          },
        ],
        descriptionBullets: [
          'High-utility promotional giveaway for real estate handovers, automobile dealerships and events.',
        ],
        instructionBullets: makeGiftingInstructions('28 × 18 mm', 'Laser Engraving'),
        specializationBullets: [
          'Permanent engraving that withstands keys and daily pocket wear.',
        ],
      },
    ],
  },
];

export function getGiftingCategoryByKey(key: string): GiftingCategoryGroup | undefined {
  return corporateGiftingCatalog.find((c) => c.key === key);
}

export function getGiftingProductById(categoryKey: string, itemId: string) {
  const category = getGiftingCategoryByKey(categoryKey);
  if (!category) return undefined;
  const item = category.items.find((i) => i.id === itemId);
  if (!item) return undefined;
  return { category, item };
}
