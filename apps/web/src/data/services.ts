export interface ServiceProductItem {
  title: string;
  text: string;
  image: string;
  alt?: string;
}

export interface VisitingCardVariantOption {
  label: string;
  swatchColor: string;
  subtitle: string;
  image?: string;
  gallery?: string[];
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
  trimSize: string;
  bleedSize: string;
  safeArea: string;
  quantities: string[];
  printingOptions: string[];
  spotUvOptions: string[];
  foilOptions: string[];
  cuttingOptions: string[];
  variants: VisitingCardVariantOption[];
  descriptionBullets: string[];
  instructionBullets: string[];
  specializationBullets: string[];
}

const makeInstructions = (trim: string, bleed: string, safe: string, hasUvFoil: boolean): string[] => {
  const base = [
    `Artwork Size: Submit your design in ${bleed} (including 1.5 mm bleed on all sides). Final trimmed size is ${trim}.`,
    `Safe Area: Keep all names, logos, QR codes and key details strictly inside ${safe} to avoid trimming.`,
    'File Format: Print-ready PDF, CorelDRAW (.CDR) or Adobe Illustrator (.AI) in CMYK color mode at 300 DPI.',
  ];
  if (hasUvFoil) {
    base.push(
      'Spot UV & Foil Mask: Supply a separate black (100% K) vector mask layer; avoid fine hairlines or text under 10 pt.',
    );
  }
  return base;
};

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
        image: '/images/cards/offset-500-ultra.png',
        alt: '500 GSM Ultra Thick paper visiting cards with 0.50 mm edge dimension',
        trimSize: '90 × 54 mm',
        bleedSize: '93 × 57 mm',
        safeArea: '82 × 46 mm',
        quantities: ['500 Cards', '1000 Cards', '2000 Cards', '5000 Cards'],
        printingOptions: ['Front Only (Single Side)', 'Front & Back (Both Sides)'],
        spotUvOptions: ['No Spot UV', 'Single Side Spot UV', 'Both Sides Spot UV'],
        foilOptions: ['No Foil', 'Gold Foil', 'Silver Foil', 'Copper Foil'],
        cuttingOptions: ['Standard Straight Cut', 'Rounded Corners', 'Custom Die-Cut Shape'],
        variants: [
          {
            label: 'Velvet',
            swatchColor: '#5B1948',
            subtitle: 'Soft suede-touch velvet lamination',
            image: '/images/cards/offset-500-ultra.png',
            gallery: ['/images/cards/offset-500-ultra.png', '/images/cards/variants/offset-500-mgi-1.jpg', '/images/cards/variants/offset-400-thick-1.jpg'],
          },
          {
            label: 'Matt',
            swatchColor: '#1E3A5F',
            subtitle: 'Classic smooth non-glare matte board',
            image: '/images/cards/variants/offset-400-thick-1.jpg',
            gallery: ['/images/cards/variants/offset-400-thick-1.jpg', '/images/cards/offset-500-ultra.png', '/images/cards/variants/offset-500-mgi-1.jpg'],
          },
        ],
        descriptionBullets: [
          'Ultra-heavy 500 GSM rigid duplex board (~0.50 mm thick) built for maximum authority.',
          'Available in Velvet soft-touch or classic Matte lamination.',
          'Supports precision metallic Foil, Spot UV highlights and custom Die-Cut shapes.',
          'Ideal for founders, executives, luxury hospitality and flagship brands.',
        ],
        instructionBullets: makeInstructions('90 × 54 mm', '93 × 57 mm', '82 × 46 mm', true),
        specializationBullets: [
          'Duplex multi-layer edge thickness with crisp sharp-cut edges.',
          'High ink density and faithful brand color calibration on commercial offset press.',
          'Clean scoring resistance and zero edge peeling under daily wallet carry.',
        ],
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
        trimSize: '90 × 53 mm',
        bleedSize: '93 × 56 mm',
        safeArea: '82 × 45 mm',
        quantities: ['500 Cards', '1000 Cards', '2000 Cards', '3000 Cards'],
        printingOptions: ['Front Only (Single Side)', 'Front & Back (Both Sides)'],
        spotUvOptions: ['No Spot UV', 'Raised MGI Spot UV (Single Side)', 'Raised MGI Spot UV (Both Sides)'],
        foilOptions: ['No Foil', 'MGI Raised Gold Foil', 'MGI Raised Silver Foil', 'MGI Rose Gold Foil'],
        cuttingOptions: ['Standard Straight Cut', 'Rounded Corners', 'Custom Die-Cut Shape'],
        variants: [
          {
            label: 'Velvet + MGI',
            swatchColor: '#5B1948',
            subtitle: 'Embossed UV + metallic foil over velvet',
            image: '/images/cards/variants/offset-500-mgi-1.jpg',
            gallery: ['/images/cards/variants/offset-500-mgi-1.jpg', '/images/cards/offset-500-mgi.jpg'],
          },
          {
            label: 'Matt + MGI',
            swatchColor: '#1E3A5F',
            subtitle: 'Matte surface with raised MGI 3D varnish',
            image: '/images/cards/offset-500-mgi.jpg',
            gallery: ['/images/cards/offset-500-mgi.jpg', '/images/cards/variants/offset-500-mgi-1.jpg'],
          },
        ],
        descriptionBullets: [
          '500 GSM Premium Board combined with dimensional MGI digital foil and raised Spot UV.',
          'Tactile embossed feel over logos, monograms, QR accents and key typography.',
          'Full-color sharp digital reproduction on single or double sides.',
          'Final trimmed size 90 × 53 mm engineered for premium networking.',
        ],
        instructionBullets: makeInstructions('90 × 53 mm', '93 × 56 mm', '82 × 45 mm', true),
        specializationBullets: [
          'Pinpoint digital MGI varnish & metallic foil registration without die blocks.',
          'Micro-tactile raised shine contrasts dramatically against Velvet or Matt surfaces.',
          'Fast studio proofing in Jaipur before full production run.',
        ],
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
        image: '/images/cards/offset-400-thick.png',
        alt: '400 GSM Thick matte paper visiting cards with 0.40 mm thickness loupe',
        trimSize: '90 × 54 mm',
        bleedSize: '93 × 57 mm',
        safeArea: '82 × 46 mm',
        quantities: ['500 Cards', '1000 Cards', '2000 Cards', '5000 Cards'],
        printingOptions: ['Front Only (Single Side)', 'Front & Back (Both Sides)'],
        spotUvOptions: ['No Spot UV', 'Single Side Spot UV', 'Both Sides Spot UV'],
        foilOptions: ['Not Applicable (Spot UV Series)'],
        cuttingOptions: ['Standard Straight Cut', 'Rounded Corners'],
        variants: [
          {
            label: 'Matt + Spot UV',
            swatchColor: '#1E3A5F',
            subtitle: '400 GSM matte card with glossy Spot UV',
            image: '/images/cards/variants/offset-400-thick-1.jpg',
            gallery: ['/images/cards/variants/offset-400-thick-1.jpg', '/images/cards/variants/offset-400-thick-2.jpg', '/images/cards/offset-400-thick.png'],
          },
          {
            label: 'Matt Spec Sheet',
            swatchColor: '#374151',
            subtitle: '90 × 53 mm safe area & board view',
            image: '/images/cards/variants/offset-400-thick-2.jpg',
            gallery: ['/images/cards/variants/offset-400-thick-2.jpg', '/images/cards/variants/offset-400-thick-1.jpg', '/images/cards/offset-400-thick.png'],
          },
        ],
        descriptionBullets: [
          'Balanced 400 GSM rigid stock (~0.40 mm thick) bridging executive weight and value.',
          'Clean Spot UV highlight capability for brand marks and typography.',
          'Crisp architectural surface ideal for clinics, studios, consultants and retail.',
        ],
        instructionBullets: makeInstructions('90 × 54 mm', '93 × 57 mm', '82 × 46 mm', true),
        specializationBullets: [
          'High stiffness prevents bending inside pockets or card cases.',
          'Balanced absorbency keeps fine typography sharp without ink feathering.',
          'Reliable repeat color consistency across team-wide multi-name batches.',
        ],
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
        image: '/images/cards/offset-350-pro.png',
        alt: '350 GSM Professional matt laminated visiting cards (0.35 mm)',
        trimSize: '90 × 54 mm',
        bleedSize: '93 × 57 mm',
        safeArea: '82 × 46 mm',
        quantities: ['500 Cards', '1000 Cards', '2000 Cards', '5000 Cards'],
        printingOptions: ['Front Only (Single Side)', 'Front & Back (Both Sides)'],
        spotUvOptions: ['Standard (Matt Lamination Series)'],
        foilOptions: ['Standard (Matt Lamination Series)'],
        cuttingOptions: ['Standard Straight Cut', 'Rounded Corners'],
        variants: [
          {
            label: 'Matt',
            swatchColor: '#1E3A5F',
            subtitle: 'Standard 350 GSM smooth matte',
            image: '/images/cards/variants/offset-350-pro-1.jpg',
            gallery: ['/images/cards/variants/offset-350-pro-1.jpg', '/images/cards/variants/offset-350-pro-2.jpg', '/images/cards/offset-350-pro.png'],
          },
          {
            label: 'Matt + Texture',
            swatchColor: '#B45309',
            subtitle: 'Tactile linen-style textured card finish',
            image: '/images/cards/variants/offset-350-pro-2.jpg',
            gallery: ['/images/cards/variants/offset-350-pro-2.jpg', '/images/cards/variants/offset-350-pro-1.jpg', '/images/cards/offset-350-pro.png'],
          },
        ],
        descriptionBullets: [
          '350 GSM coated art card stock (~0.35 mm thick) finished in smooth Matte lamination.',
          'Fingerprint-resistant, low-glare surface for clean corporate readability.',
          'Most popular commercial offset grade for sales teams and multi-branch companies.',
        ],
        instructionBullets: makeInstructions('90 × 54 mm', '93 × 57 mm', '82 × 46 mm', false),
        specializationBullets: [
          'Consistent edge-to-edge full-bleed color solids without cracking.',
          'Moisture-resistant BOPP matte lamination protects print longevity.',
          'Cost-efficient scaling across large multi-person corporate orders.',
        ],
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
        image: '/images/cards/offset-300-std.png',
        alt: '300 GSM Standard gloss laminated business cards (0.30 mm)',
        trimSize: '90 × 54 mm',
        bleedSize: '93 × 57 mm',
        safeArea: '82 × 46 mm',
        quantities: ['500 Cards', '1000 Cards', '2000 Cards', '5000 Cards', '10000 Cards'],
        printingOptions: ['Front Only (Single Side)', 'Front & Back (Both Sides)'],
        spotUvOptions: ['Full Front Gloss UV', 'Full Both Sides Gloss UV'],
        foilOptions: ['Not Applicable (Gloss Series)'],
        cuttingOptions: ['Standard Straight Cut', 'Rounded Corners'],
        variants: [
          {
            label: 'Gloss Lamination',
            swatchColor: '#DC2626',
            subtitle: 'Protective glossy film coat',
            image: '/images/cards/variants/offset-300-std-1.jpg',
            gallery: ['/images/cards/variants/offset-300-std-1.jpg', '/images/cards/variants/offset-300-std-2.jpg', '/images/cards/offset-300-std.png'],
          },
          {
            label: 'Gloss + UV',
            swatchColor: '#2563EB',
            subtitle: 'High-shine UV flood coat',
            image: '/images/cards/variants/offset-300-std-2.jpg',
            gallery: ['/images/cards/variants/offset-300-std-2.jpg', '/images/cards/variants/offset-300-std-1.jpg', '/images/cards/offset-300-std.png'],
          },
          {
            label: 'Matt Lamination',
            swatchColor: '#1E3A5F',
            subtitle: 'Clean satin-matte non-glare coat',
            image: '/images/cards/offset-300-std.png',
            gallery: ['/images/cards/offset-300-std.png', '/images/cards/variants/offset-300-std-1.jpg', '/images/cards/variants/offset-300-std-2.jpg'],
          },
        ],
        descriptionBullets: [
          '300 GSM dependable art board (~0.30 mm thick) built for high-volume everyday networking.',
          'Available in vibrant full-surface Gloss Lamination or high-gloss UV Coating.',
          'Rich color punch ideal for photography, retail offers and bold brand graphics.',
        ],
        instructionBullets: makeInstructions('90 × 54 mm', '93 × 57 mm', '82 × 46 mm', false),
        specializationBullets: [
          'Fast commercial gang-run turnaround across bulk quantities.',
          'Scuff-resistant gloss surface boosts contrast on bright colors.',
          'Clean precision guillotine trimming.',
        ],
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
        image: '/images/cards/offset-250-econ.png',
        alt: '250 GSM Economy compact 85x50 mm visiting cards (0.25 mm)',
        trimSize: '85 × 50 mm',
        bleedSize: '88 × 53 mm',
        safeArea: '77 × 42 mm',
        quantities: ['1000 Cards', '2000 Cards', '5000 Cards', '10000 Cards'],
        printingOptions: ['Front Only (Single Side)', 'Front & Back (Both Sides)'],
        spotUvOptions: ['Gloss UV Coating', 'Uncoated Clean Finish'],
        foilOptions: ['Not Applicable (Economy Series)'],
        cuttingOptions: ['Compact Trim (85 × 50 mm)'],
        variants: [
          {
            label: 'Gloss UV',
            swatchColor: '#2563EB',
            subtitle: 'Bright glossy UV coated finish',
            image: '/images/cards/variants/offset-250-econ-1.jpg',
            gallery: ['/images/cards/variants/offset-250-econ-1.jpg', '/images/cards/variants/offset-250-econ-2.jpg', '/images/cards/offset-250-econ.png'],
          },
          {
            label: 'Standard Sheet',
            swatchColor: '#16A34A',
            subtitle: 'Compact economy dimensions view',
            image: '/images/cards/variants/offset-250-econ-2.jpg',
            gallery: ['/images/cards/variants/offset-250-econ-2.jpg', '/images/cards/variants/offset-250-econ-1.jpg', '/images/cards/offset-250-econ.png'],
          },
        ],
        descriptionBullets: [
          'Compact 85 × 50 mm card trimmed cleanly on 250 GSM art board (~0.25 mm).',
          'Smart branding format suited for store counters, packaging inserts and mass distribution.',
          'Available with protective Gloss UV coating for extra durability.',
        ],
        instructionBullets: makeInstructions('85 × 50 mm', '88 × 53 mm', '77 × 42 mm', false),
        specializationBullets: [
          'Ultra-competitive per-card economics on 1000+ box runs.',
          'Easy slip-in size for retail parcels, warranty inserts and bill pockets.',
          'Crisp barcodes, QR codes and phone numbers.',
        ],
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
        image: '/images/cards/offset-800-nt.png',
        alt: '800 Micron Ultra Thick rigid waterproof NT PVC cards (0.80 mm)',
        trimSize: '86 × 54 mm',
        bleedSize: '89 × 57 mm',
        safeArea: '78 × 46 mm',
        quantities: ['500 Cards', '1000 Cards', '2000 Cards'],
        printingOptions: ['Front & Back (Both Sides)', 'Front Only (Single Side)'],
        spotUvOptions: ['No Spot UV', 'Raised Spot UV (Single Side)', 'Raised Spot UV (Both Sides)'],
        foilOptions: ['No Foil', 'Gold Foil', 'Silver Foil'],
        cuttingOptions: ['Rounded Corners (CR80)', 'Straight Cut', 'Custom Die-Cut Shape'],
        variants: [
          {
            label: 'Velvet NT',
            swatchColor: '#5B1948',
            subtitle: '800 Micron rigid PVC with velvet touch',
            image: '/images/cards/variants/offset-800-nt-1.jpg',
            gallery: ['/images/cards/variants/offset-800-nt-1.jpg', '/images/cards/offset-800-nt.png'],
          },
          {
            label: 'Matt NT',
            swatchColor: '#1E3A5F',
            subtitle: '800 Micron crisp matte PVC',
            image: '/images/cards/offset-800-nt.png',
            gallery: ['/images/cards/offset-800-nt.png', '/images/cards/variants/offset-800-nt-1.jpg'],
          },
        ],
        descriptionBullets: [
          'Heavy-duty 800 Micron (~0.80 mm credit-card rigidity) synthetic NT / PVC stock.',
          '100% waterproof, tear-proof and fade-resistant for extreme durability.',
          'Supports Foil accents, Spot UV highlights and precision CR80 rounded or die-cut corners.',
        ],
        instructionBullets: makeInstructions('86 × 54 mm', '89 × 57 mm', '78 × 46 mm', true),
        specializationBullets: [
          'Rigid plastic fusion resists water, humidity, oil and heavy handling.',
          'Ideal for VIP membership passes, warranty cards and standout executive cards.',
          'Razor-smooth die-punched perimeter.',
        ],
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
        image: '/images/cards/offset-180-nt.png',
        alt: '180 Micron flexible tear-proof synthetic NT PVC cards (0.18 mm)',
        trimSize: '88 × 52 mm',
        bleedSize: '91 × 55 mm',
        safeArea: '80 × 44 mm',
        quantities: ['500 Cards', '1000 Cards', '2000 Cards', '5000 Cards'],
        printingOptions: ['Front Only (Single Side)', 'Front & Back (Both Sides)'],
        spotUvOptions: ['Standard NT Finish'],
        foilOptions: ['Not Applicable'],
        cuttingOptions: ['Standard Straight Cut', 'Rounded Corners'],
        variants: [
          {
            label: 'Matt NT',
            swatchColor: '#1E3A5F',
            subtitle: 'Waterproof tear-resistant matte polymer',
            image: '/images/cards/variants/offset-180-nt-1.jpg',
            gallery: ['/images/cards/variants/offset-180-nt-1.jpg', '/images/cards/variants/offset-180-nt-2.jpg', '/images/cards/offset-180-nt.png'],
          },
          {
            label: 'Waterproof Spec',
            swatchColor: '#0EA5E9',
            subtitle: 'Flexible 180 Micron NT/PVC sheet',
            image: '/images/cards/variants/offset-180-nt-2.jpg',
            gallery: ['/images/cards/variants/offset-180-nt-2.jpg', '/images/cards/variants/offset-180-nt-1.jpg', '/images/cards/offset-180-nt.png'],
          },
        ],
        descriptionBullets: [
          'Best-selling 180 Micron flexible non-tearable (NT) synthetic card.',
          'Completely waterproof and immune to folding creases or dog-eared corners.',
          'Lightweight wallet profile while outlasting conventional paper stocks.',
        ],
        instructionBullets: makeInstructions('88 × 52 mm', '91 × 55 mm', '80 × 44 mm', false),
        specializationBullets: [
          'Bendable & spring-back memory never tears by hand.',
          'Wipes clean effortlessly for field teams, service engineers and outlets.',
          'Vibrant waterproof CMYK pigment curing.',
        ],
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
        image: '/images/cards/offset-500-metal.png',
        alt: '500 Micron stainless steel metal visiting cards in 8 color options',
        trimSize: '85 × 54 mm',
        bleedSize: '85 × 54 mm (Exact Vector Etch)',
        safeArea: '77 × 46 mm',
        quantities: ['50 Cards', '100 Cards', '250 Cards', '500 Cards'],
        printingOptions: ['Laser Etched + Color Infill', 'Cut-Through Brass / Steel Engraving'],
        spotUvOptions: ['Mirror Gold / Brushed Steel Finish'],
        foilOptions: ['Anodized Metallic Options (8 Colors)'],
        cuttingOptions: ['Precision Rounded CR80 Corners', 'Custom Stencil Cut-Out'],
        variants: [
          {
            label: 'Brushed Gold',
            swatchColor: '#C9A55C',
            subtitle: 'Satin gold-plated stainless metal',
            image: '/images/cards/variants/offset-500-metal-1.jpg',
            gallery: ['/images/cards/variants/offset-500-metal-1.jpg', '/images/cards/variants/offset-500-metal-2.png', '/images/cards/offset-500-metal.png'],
          },
          {
            label: '8 Color Series',
            swatchColor: '#171717',
            subtitle: 'Full 8 anodized & plated metal finishes',
            image: '/images/cards/variants/offset-500-metal-2.png',
            gallery: ['/images/cards/variants/offset-500-metal-2.png', '/images/cards/variants/offset-500-metal-1.jpg', '/images/cards/offset-500-metal.png'],
          },
          {
            label: 'Gold Crest',
            swatchColor: '#B45309',
            subtitle: 'Precision etched metallic medallion finish',
            image: '/images/cards/offset-500-metal.png',
            gallery: ['/images/cards/offset-500-metal.png', '/images/cards/variants/offset-500-metal-1.jpg', '/images/cards/variants/offset-500-metal-2.png'],
          },
        ],
        descriptionBullets: [
          'Precision 500 Micron (0.50 mm) luxury Stainless Steel visiting card.',
          'Available across 8 signature metallic finishes including Black, Gold, Silver, Rose Gold, Brass, Cobalt, Copper and Gunmetal.',
          'Fiber-laser engraved typography and vector monogram cut-outs for unforgettable permanence.',
        ],
        instructionBullets: [
          'Submit Artwork strictly in Vector Format (.AI, .CDR or Vector PDF) with all fonts converted to curves.',
          'Exact card trim size is 85 × 54 mm; keep details within a 77 × 46 mm safe area.',
          'Minimum line weight 0.35 pt and minimum font height 7 pt for crisp stainless steel laser etching.',
        ],
        specializationBullets: [
          'Available in 8 electroplated & anodized metallic shades.',
          'Heft, acoustic clink and cold brushed metal touch far beyond any paper stock.',
          'Ideal for VIP club passes, jewelers, architects and bespoke founders.',
        ],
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
        image: '/images/cards/variants/digital-400-thick-1.jpg',
        alt: '400 GSM Digital Thick paper card with 0.40 mm thickness callout',
        trimSize: '90 × 54 mm',
        bleedSize: '93 × 57 mm',
        safeArea: '82 × 46 mm',
        quantities: ['100 Cards', '200 Cards', '300 Cards', '500 Cards', '1000 Cards'],
        printingOptions: ['Front Only (Single Side)', 'Front & Back (Both Sides)'],
        spotUvOptions: ['No Spot UV', 'Digital Spot UV (Front)', 'Digital Spot UV (Both Sides)'],
        foilOptions: ['No Foil', 'Gold Foil', 'Silver Foil'],
        cuttingOptions: ['Standard Straight Cut', 'Rounded Corners', 'Custom Die-Cut Shape'],
        variants: [
          {
            label: 'Velvet',
            swatchColor: '#5B1948',
            subtitle: '400 GSM digital soft-touch velvet',
            image: '/images/cards/variants/digital-400-thick-1.jpg',
            gallery: ['/images/cards/variants/digital-400-thick-1.jpg', '/images/cards/variants/offset-400-thick-1.jpg', '/images/cards/variants/offset-400-thick-2.jpg'],
          },
          {
            label: 'Matt',
            swatchColor: '#1E3A5F',
            subtitle: '400 GSM clean digital matte',
            image: '/images/cards/variants/offset-400-thick-1.jpg',
            gallery: ['/images/cards/variants/offset-400-thick-1.jpg', '/images/cards/variants/digital-400-thick-1.jpg', '/images/cards/variants/offset-400-thick-2.jpg'],
          },
        ],
        descriptionBullets: [
          'Thick 400 GSM (~0.40 mm) premium short-run cards starting at just 100 Cards.',
          'High-definition digital press output with velvet, matte or gloss finish.',
          'Optional Foil, Spot UV and custom Die-Cut shapes even on small quantities.',
        ],
        instructionBullets: makeInstructions('90 × 54 mm', '93 × 57 mm', '82 × 46 mm', true),
        specializationBullets: [
          'Same-day / quick-turnaround digital workflow in Jaipur.',
          'Low minimum 100-card entry for launches, events and new team members.',
          'Supports Foil, Spot UV and Die-Cut without bulk plate minimums.',
        ],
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
        image: '/images/cards/variants/digital-350-pro-1.jpg',
        alt: '350 GSM Digital Professional paper card with 0.35 mm thickness callout',
        trimSize: '90 × 54 mm',
        bleedSize: '93 × 57 mm',
        safeArea: '82 × 46 mm',
        quantities: ['100 Cards', '200 Cards', '300 Cards', '500 Cards', '1000 Cards'],
        printingOptions: ['Front Only (Single Side)', 'Front & Back (Both Sides)'],
        spotUvOptions: ['No Spot UV', 'Single Side Spot UV', 'Both Sides Spot UV'],
        foilOptions: ['No Foil', 'Gold Foil', 'Silver Foil'],
        cuttingOptions: ['Standard Straight Cut', 'Rounded Corners', 'Custom Die-Cut Shape'],
        variants: [
          {
            label: 'Velvet',
            swatchColor: '#5B1948',
            subtitle: '350 GSM digital velvet finish',
            image: '/images/cards/variants/digital-350-pro-1.jpg',
            gallery: ['/images/cards/variants/digital-350-pro-1.jpg', '/images/cards/variants/offset-350-pro-1.jpg', '/images/cards/variants/offset-350-pro-2.jpg'],
          },
          {
            label: 'Matt',
            swatchColor: '#1E3A5F',
            subtitle: '350 GSM digital matte finish',
            image: '/images/cards/variants/offset-350-pro-1.jpg',
            gallery: ['/images/cards/variants/offset-350-pro-1.jpg', '/images/cards/variants/digital-350-pro-1.jpg', '/images/cards/variants/offset-350-pro-2.jpg'],
          },
        ],
        descriptionBullets: [
          'Professional 350 GSM (~0.35 mm) digital visiting card starting at 100 Cards.',
          'Sharp color accuracy for photography, gradients and minimalist typography.',
          'Available with Foil, Spot UV and Die-Cut enhancements.',
        ],
        instructionBullets: makeInstructions('90 × 54 mm', '93 × 57 mm', '82 × 46 mm', true),
        specializationBullets: [
          'Clean edge trim and uniform stack alignment across quick small runs.',
          'Switch easily between multiple staff names in 100-card sets.',
          'Optional rounded corners or die-cut silhouette.',
        ],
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
        image: '/images/cards/variants/digital-300-std-1.jpg',
        alt: '300 GSM Digital Standard paper card with 0.30 mm thickness callout',
        trimSize: '90 × 54 mm',
        bleedSize: '93 × 57 mm',
        safeArea: '82 × 46 mm',
        quantities: ['100 Cards', '200 Cards', '300 Cards', '500 Cards', '1000 Cards'],
        printingOptions: ['Front Only (Single Side)', 'Front & Back (Both Sides)'],
        spotUvOptions: ['No Spot UV', 'Single Side Spot UV'],
        foilOptions: ['No Foil', 'Gold Foil', 'Silver Foil'],
        cuttingOptions: ['Standard Straight Cut', 'Rounded Corners', 'Custom Die-Cut Shape'],
        variants: [
          {
            label: 'Velvet',
            swatchColor: '#5B1948',
            subtitle: '300 GSM digital velvet finish',
            image: '/images/cards/variants/digital-300-std-1.jpg',
            gallery: ['/images/cards/variants/digital-300-std-1.jpg', '/images/cards/variants/offset-300-std-1.jpg', '/images/cards/variants/offset-300-std-2.jpg'],
          },
          {
            label: 'Matt',
            swatchColor: '#1E3A5F',
            subtitle: '300 GSM crisp digital matte',
            image: '/images/cards/variants/offset-300-std-1.jpg',
            gallery: ['/images/cards/variants/offset-300-std-1.jpg', '/images/cards/variants/digital-300-std-1.jpg', '/images/cards/variants/offset-300-std-2.jpg'],
          },
        ],
        descriptionBullets: [
          'Standard 300 GSM (~0.30 mm) short-run business card starting at 100 Cards.',
          'Fast, practical and economical for urgent trips, exhibitions and pop-ups.',
          'Upgradeable with Foil, Spot UV or rounded/custom cutting.',
        ],
        instructionBullets: makeInstructions('90 × 54 mm', '93 × 57 mm', '82 × 46 mm', true),
        specializationBullets: [
          'Fastest turnaround tier for small batch orders.',
          'Sharp high-DPI reproduction of QR codes and small contact text.',
          'Smooth feed consistency with zero cracking.',
        ],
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
        image: '/images/cards/variants/offset-800-nt-1.jpg',
        alt: '250 Micron Translucent frosted synthetic NT PVC card (0.25 mm)',
        trimSize: '86 × 54 mm',
        bleedSize: '89 × 57 mm',
        safeArea: '78 × 46 mm',
        quantities: ['100 Cards', '200 Cards', '300 Cards', '500 Cards'],
        printingOptions: ['Single Side Translucent UV Print'],
        spotUvOptions: ['Frosted Matte Translucent Surface'],
        foilOptions: ['Direct UV White + Color Pass'],
        cuttingOptions: ['Rounded Corners', 'Standard Straight Cut', 'Custom Die-Cut Shape'],
        variants: [
          {
            label: 'Frosted Translucent',
            swatchColor: '#94A3B8',
            subtitle: 'Semi-clear frosted matte polymer',
            image: '/images/cards/variants/offset-800-nt-1.jpg',
            gallery: ['/images/cards/variants/offset-800-nt-1.jpg', '/images/cards/variants/offset-180-nt-1.jpg'],
          },
          {
            label: 'PVC Spec View',
            swatchColor: '#1E3A5F',
            subtitle: 'Heavy polymer thickness comparison',
            image: '/images/cards/variants/offset-180-nt-1.jpg',
            gallery: ['/images/cards/variants/offset-180-nt-1.jpg', '/images/cards/variants/offset-800-nt-1.jpg'],
          },
        ],
        descriptionBullets: [
          'Distinctive 250 Micron frosted translucent NT/PVC synthetic card (MOQ: 100 Cards).',
          'Softly diffuses whatever sits behind it — instantly standing out from paper decks.',
          'Waterproof, tear-resistant and compatible with custom Die-Cut shapes.',
        ],
        instructionBullets: makeInstructions('86 × 54 mm', '89 × 57 mm', '78 × 46 mm', false),
        specializationBullets: [
          'High-contrast dark ink or opaque UV white ink recommended on frosted stock.',
          'Single-side print ensures clean clarity through the translucent substrate.',
          'Waterproof and smudge-resistant curved corners available.',
        ],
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
        image: '/images/cards/variants/offset-180-nt-1.jpg',
        alt: '200 Micron Standard waterproof digital NT PVC card (0.20 mm)',
        trimSize: '88 × 52 mm',
        bleedSize: '91 × 55 mm',
        safeArea: '80 × 44 mm',
        quantities: ['100 Cards', '200 Cards', '300 Cards', '500 Cards', '1000 Cards'],
        printingOptions: ['Front Only (Single Side)', 'Front & Back (Both Sides)'],
        spotUvOptions: ['No Spot UV', 'Single Side Spot UV', 'Both Sides Spot UV'],
        foilOptions: ['No Foil', 'Gold Foil', 'Silver Foil'],
        cuttingOptions: ['Standard Straight Cut', 'Rounded Corners', 'Custom Die-Cut Shape'],
        variants: [
          {
            label: 'Matt NT',
            swatchColor: '#1E3A5F',
            subtitle: '200 Micron tear-resistant matte PVC',
            image: '/images/cards/variants/offset-180-nt-1.jpg',
            gallery: ['/images/cards/variants/offset-180-nt-1.jpg', '/images/cards/variants/offset-180-nt-2.jpg'],
          },
          {
            label: 'NT Spec Sheet',
            swatchColor: '#0EA5E9',
            subtitle: 'Waterproof non-tearable sheet view',
            image: '/images/cards/variants/offset-180-nt-2.jpg',
            gallery: ['/images/cards/variants/offset-180-nt-2.jpg', '/images/cards/variants/offset-180-nt-1.jpg'],
          },
        ],
        descriptionBullets: [
          '200 Micron non-tearable waterproof NT/PVC visiting card starting from just 100 Cards.',
          'Engineered to survive water spills, bending and rugged outdoor carry.',
          'Available with optional Foil, Spot UV and custom Die-Cut finishes.',
        ],
        instructionBullets: makeInstructions('88 × 52 mm', '91 × 55 mm', '80 × 44 mm', true),
        specializationBullets: [
          'Low 100-card entry point for synthetic waterproof durability.',
          'Razor-sharp UV print adheres permanently without peeling.',
          'Fast Jaipur studio dispatch.',
        ],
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
