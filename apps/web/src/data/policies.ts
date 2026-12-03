export type PolicyTabId =
  | 'terms'
  | 'refund'
  | 'cancellation'
  | 'privacy'
  | 'shipping'
  | 'artwork'
  | 'cookies';

export interface PolicyCallout {
  variant: 'important' | 'tip' | 'note';
  title: string;
  body: string;
}

export interface PolicyBullet {
  label?: string;
  text: string;
}

export interface PolicySection {
  heading: string;
  paragraphs?: string[];
  bullets?: PolicyBullet[];
  callout?: PolicyCallout;
}

export interface PolicyDocument {
  id: PolicyTabId;
  shortTitle: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  accentFrom: string;
  accentTo: string;
  accentSolid: string;
  iconName:
    | 'file-text'
    | 'refresh-cw'
    | 'x-circle'
    | 'shield-check'
    | 'truck'
    | 'layers'
    | 'cookie';
  intro: string;
  sections: PolicySection[];
}

export const POLICY_LAST_UPDATED = 'December 2026';

export const policyDocuments: PolicyDocument[] = [
  {
    id: 'terms',
    shortTitle: 'Terms & Conditions',
    title: 'Terms & Conditions',
    subtitle:
      'Governing enquiries, quotations, artwork approvals, print production, and commercial transactions.',
    lastUpdated: POLICY_LAST_UPDATED,
    accentFrom: '#FF5A36',
    accentTo: '#444DCE',
    accentSolid: '#FF5A36',
    iconName: 'file-text',
    intro:
      'These Terms & Conditions constitute a legally binding agreement between you ("Customer", "Client", or "you") and Shree Computers & Printers ("we", "our", "us"), governing your access to our website, quotation requests, custom printing, packaging, graphic design, and corporate gifting services.',
    sections: [
      {
        heading: '1. Acceptance of Terms',
        paragraphs: [
          'By browsing our website, submitting an enquiry, approving a digital proof, or placing an order with Shree Computers & Printers, you confirm that you have read, understood, and agreed to these Terms & Conditions, as well as our Privacy, Refund & Reprint, Cancellation, and Shipping policies.',
          'These terms apply equally to B2B corporate clients, agencies, resellers, and individual customers ordering custom-printed or personalized products.',
        ],
      },
      {
        heading: '2. User Obligations & Prohibited Content',
        paragraphs: [
          'You represent and warrant that all logos, typography, photographs, trademarks, and design files submitted for printing or customization are either owned by you or used under valid license.',
        ],
        bullets: [
          {
            label: 'Prohibited Materials',
            text: 'We strictly refuse to print or reproduce forged documents, government-issued IDs, currency, counterfeit labels, defamatory material, hate speech, or content that violates Indian law or third-party intellectual property rights.',
          },
          {
            label: 'Accurate Details',
            text: 'You are responsible for providing accurate contact, GST/billing, and delivery information so your order can be quoted and fulfilled without delay.',
          },
        ],
      },
      {
        heading: '3. Intellectual Property & License Grant',
        paragraphs: [
          'You retain full ownership of the artwork and brand assets you provide. By submitting files for production, you grant Shree Computers & Printers a limited, non-exclusive license to reproduce, pre-flight, and manufacture the requested items solely to fulfill your order.',
          'You agree to indemnify and hold Shree Computers & Printers harmless against any claims, damages, or legal costs arising from copyright, trademark, or licensing disputes over customer-supplied artwork.',
        ],
      },
      {
        heading: '4. Quotations, Pricing & Payment',
        bullets: [
          {
            label: 'Enquiries vs. Binding Orders',
            text: 'Website enquiry submissions and cart estimates are quotation requests, not binding production contracts. Final pricing, paper/substrate availability, and turnaround are confirmed after reviewing exact artwork and specifications.',
          },
          {
            label: 'Payment Channels',
            text: 'All payments must be made exclusively through verified Shree Computers & Printers bank accounts, UPI IDs, or authorized payment links. We are not liable for transfers made to unverified third parties.',
          },
          {
            label: 'Order Communication',
            text: 'By placing an enquiry or order, you consent to receiving production, proof-approval, and dispatch updates via phone, WhatsApp, SMS, or email.',
          },
        ],
      },
      {
        heading: '5. Proof Approval, Color Accuracy & Defects',
        paragraphs: [
          'Before any press run or engraving begins, customers are responsible for verifying spelling, phone numbers, QR codes, dimensions, fold lines, and layout in the shared digital or physical proof.',
        ],
        bullets: [
          {
            label: 'Color Variance Disclaimer',
            text: 'Digital screens emit RGB light while commercial presses print in CMYK or spot inks. Minor tonal shifts between screen previews and finished paper, cartons, fabric, or gift substrates are normal and not considered a defect.',
          },
          {
            label: 'Printing Accuracy Standard',
            text: 'Where a verified production error attributable to our press affects 5% to 50% of the delivered quantity, we provide a proportional credit or discount. Where verified production defects exceed 50% of the order quantity, we provide a free reprint under our Reprint Guarantee.',
          },
        ],
      },
      {
        heading: '6. Disclaimers & Limitation of Liability',
        paragraphs: [
          'To the maximum extent permitted by applicable law, Shree Computers & Printers’ total aggregate liability for any claim arising out of an order or service shall not exceed the actual printing/production value paid for that specific order. We are not liable for indirect, incidental, or consequential business losses.',
        ],
      },
      {
        heading: '7. Termination & Right to Refuse Service',
        paragraphs: [
          'We reserve the right to decline, pause, or cancel any order that involves prohibited content, unprintable low-resolution files where the customer refuses pre-press correction, suspected fraudulent payment, or abusive conduct.',
        ],
      },
      {
        heading: '8. Governing Law & Jurisdiction',
        paragraphs: [
          'These Terms & Conditions are governed by and construed in accordance with the laws of India. Any disputes arising out of or in connection with our services shall be subject to the exclusive jurisdiction of the competent courts in Jaipur, Rajasthan, India.',
        ],
      },
      {
        heading: '9. Contact Information',
        paragraphs: [
          'For clarifications regarding these terms, quotations, or billing, please reach out to our Jaipur studio via email or our contact page.',
        ],
      },
    ],
  },
  {
    id: 'refund',
    shortTitle: 'Refund & Reprint Policy',
    title: 'Refund & Reprint Policy',
    subtitle:
      'How we handle production defects, reprint guarantees, and non-refundable custom print orders.',
    lastUpdated: POLICY_LAST_UPDATED,
    accentFrom: '#444DCE',
    accentTo: '#FF5A36',
    accentSolid: '#444DCE',
    iconName: 'refresh-cw',
    intro:
      'Every visiting card, brochure, carton, stationery set, and corporate gift produced by Shree Computers & Printers is custom-manufactured to your exact specifications. Because custom-printed goods cannot be resold, all confirmed orders are final and non-refundable once production begins—backed instead by our Reprint Guarantee for verified press defects.',
    sections: [
      {
        heading: '1. Our Reprint Guarantee',
        paragraphs: [
          'We stand behind the precision of our offset, digital, UV, and laser production lines. If a verified manufacturing or printing error caused by Shree Computers & Printers affects more than 50% of your total order quantity, we will reprint and replace the affected batch at zero additional production cost.',
          'For minor verified defects affecting between 5% and 50% of the batch, we offer a proportional invoice credit or discount on the affected units after inspecting photographic/physical evidence.',
        ],
        bullets: [
          {
            label: 'Reporting Window',
            text: 'Defect claims must be reported within 48 hours of delivery with clear photos/videos showing the issue and the batch packaging.',
          },
          {
            label: 'Return of Defective Stock',
            text: 'For full-batch reprints, we may request the defective stock to be returned to our Jaipur studio for quality audit; courier charges for verified reprint dispatches are coordinated with the customer.',
          },
        ],
      },
      {
        heading: '2. Situations Where Refunds or Reprints Do Not Apply',
        bullets: [
          {
            label: 'Customer-Approved Errors',
            text: 'Typos, wrong phone numbers, incorrect addresses, missing bleeds, or low-resolution images present in artwork that you approved for production.',
          },
          {
            label: 'RGB-to-CMYK Color Shifts',
            text: 'Slight variations between backlit mobile/monitor previews (RGB) and physical ink on uncoated, textured, kraft, or metallic substrates (CMYK).',
          },
          {
            label: 'Subjective Design Dissatisfaction',
            text: 'Change of mind regarding layout, font choice, paper GSM feel, or overall aesthetic after proof approval.',
          },
          {
            label: 'Natural Material Variations',
            text: 'Inherent grain, wood, leatherette, ceramic glaze, or paper batch texture differences across corporate gifting and specialty board runs.',
          },
          {
            label: 'Courier & Transit Delays',
            text: 'Third-party logistics delays, weather disruptions, or incorrect delivery addresses provided at checkout.',
          },
        ],
        callout: {
          variant: 'tip',
          title: 'Pro Tip — Always Double-Check Your Proof',
          body: 'Before replying "Approved for Print", zoom to 100% on your PDF proof and verify every phone number, email, GSTIN, QR code, and trim margin. A 60-second check prevents costly reprints.',
        },
      },
    ],
  },
  {
    id: 'cancellation',
    shortTitle: 'Cancellation Policy',
    title: 'Cancellation Policy',
    subtitle:
      'Pre-production cancellation eligibility, post-production lockouts, and refund timelines.',
    lastUpdated: POLICY_LAST_UPDATED,
    accentFrom: '#FF5A36',
    accentTo: '#E04422',
    accentSolid: '#E04422',
    iconName: 'x-circle',
    intro:
      'Because commercial printing and corporate gifting involve immediate plate setup, paper allocation, and machine scheduling, cancellations are strictly governed by the production stage of your order.',
    sections: [
      {
        heading: '1. Right to Cancel (Pre-Production Only)',
        paragraphs: [
          'You may request an order cancellation only before pre-press plate making, material cutting, printing, or engraving has begun. To cancel, contact our studio team immediately with your order/enquiry reference and wait for written confirmation that production has not started.',
        ],
      },
      {
        heading: '2. Post-Production Lockout',
        paragraphs: [
          'Once your artwork enters active production—including CTP plate generation, paper/board slitting, digital or offset press runs, lamination, die-cutting, or gift branding—orders cannot be modified, paused, or cancelled.',
        ],
      },
      {
        heading: '3. Refund Calculation & Timeline',
        bullets: [
          {
            label: 'Incurred Cost Deductions',
            text: 'Approved pre-production cancellations are refunded after deducting any incurred expenses such as custom design/layout hours, pre-flighting, payment gateway fees, or specially procured stock.',
          },
          {
            label: 'Processing Window',
            text: 'Approved refunds are credited back to your original payment method (UPI, bank transfer, or card) within 7–10 business days.',
          },
        ],
      },
      {
        heading: '4. Policy Enforcement',
        paragraphs: [
          'Strict adherence to these cancellation cutoffs allows us to keep turnaround times fast and pricing competitive for all clients across Jaipur and India.',
        ],
        callout: {
          variant: 'important',
          title: 'Need an Urgent Change?',
          body: 'If you spot an error right after confirming an order, call or email us immediately. If the job has not hit the press queue yet, we will pause it right away.',
        },
      },
    ],
  },
  {
    id: 'privacy',
    shortTitle: 'Privacy Policy',
    title: 'Privacy Policy',
    subtitle:
      'How we collect, protect, use, and retain your contact details, enquiries, and artwork files.',
    lastUpdated: POLICY_LAST_UPDATED,
    accentFrom: '#444DCE',
    accentTo: '#F2B8D4',
    accentSolid: '#444DCE',
    iconName: 'shield-check',
    intro:
      'Shree Computers & Printers respects your privacy and commercial confidentiality. This Privacy Policy explains what personal and business data we collect through our website and how we safeguard it.',
    sections: [
      {
        heading: '1. Information We Collect',
        bullets: [
          {
            label: 'Identity & Business Details',
            text: 'Your name, company/organization name, and GSTIN (when provided for invoicing).',
          },
          {
            label: 'Contact Information',
            text: 'Phone number, WhatsApp number, and email address submitted via our enquiry form, cart checkout, or account login.',
          },
          {
            label: 'Delivery & Billing Details',
            text: 'Shipping address, pin code, and order specifications.',
          },
          {
            label: 'Artwork & Print Files',
            text: 'Logos, visiting card layouts, packaging dielines, and custom gifting artwork you share for quotation or production.',
          },
        ],
      },
      {
        heading: '2. How We Use Your Information',
        paragraphs: [
          'We use your information strictly to prepare accurate quotations, verify artwork, manufacture your print or gifting order, coordinate shipping, and provide customer support. We never sell, rent, or trade customer contact lists to third-party marketers.',
        ],
      },
      {
        heading: '3. Data Security & Third-Party Sharing',
        paragraphs: [
          'All website enquiries and account sessions are transmitted over encrypted HTTPS connections. Access to your data is restricted to authorized studio staff and verified fulfillment partners (such as courier agencies and payment processors) strictly to complete your order.',
          'Uploaded artwork and proprietary brand files are treated as confidential and are not shared publicly unless you explicitly grant permission for portfolio showcase.',
        ],
      },
      {
        heading: '4. Your Rights',
        bullets: [
          {
            label: 'Access & Correction',
            text: 'You may request a copy of the enquiry or account details we hold or ask us to correct inaccurate contact information.',
          },
          {
            label: 'Deletion & Opt-Out',
            text: 'You may request removal of your enquiry records or opt out of non-essential updates at any time by emailing us.',
          },
        ],
      },
      {
        heading: '5. Policy Updates & Contact',
        paragraphs: [
          'We may update this Privacy Policy periodically to reflect operational or legal changes. The latest revision date is always displayed at the top of this policy.',
        ],
      },
    ],
  },
  {
    id: 'shipping',
    shortTitle: 'Shipping & Delivery',
    title: 'Shipping & Delivery Policy',
    subtitle:
      'Production turnaround, Jaipur studio pickup, pan-India courier dispatch, and transit handling.',
    lastUpdated: POLICY_LAST_UPDATED,
    accentFrom: '#171717',
    accentTo: '#444DCE',
    accentSolid: '#171717',
    iconName: 'truck',
    intro:
      'We dispatch finished print runs, packaging cartons, and corporate gift hampers from our Jaipur studio across Rajasthan and pan-India through reliable surface and air courier partners.',
    sections: [
      {
        heading: '1. Production Turnaround vs. Transit Time',
        paragraphs: [
          'Estimated delivery dates combine two phases: Production Turnaround (measured from final proof approval and advance payment) and Courier Transit Time. Standard digital jobs typically dispatch within 2–4 business days; offset, custom die-cut packaging, and bulk corporate gifting require 5–10 business days depending on finishing.',
        ],
      },
      {
        heading: '2. Studio Pickup & Local Jaipur Delivery',
        bullets: [
          {
            label: 'Studio Pickup',
            text: 'Customers in Jaipur may collect finished orders directly from our studio once notified that quality check and packing are complete.',
          },
          {
            label: 'Pan-India Shipping',
            text: 'Outstation orders are packed in moisture-resistant, edge-protected cartons and dispatched via tracked courier or transport cargo.',
          },
        ],
      },
      {
        heading: '3. Transit Damage & Missing Parcels',
        paragraphs: [
          'If a parcel arrives visibly crushed, wet, or tampered with, please record an unboxing video and photograph the shipping label within 24 hours of receipt so we can file a priority claim with the courier and arrange a resolution.',
        ],
        callout: {
          variant: 'note',
          title: 'Verify Your Delivery Pin Code',
          body: 'Please ensure your delivery address, landmark, and active recipient phone number are accurate. Re-dispatch charges caused by incomplete addresses or repeated failed delivery attempts are borne by the customer.',
        },
      },
    ],
  },
  {
    id: 'artwork',
    shortTitle: 'Artwork Guidelines',
    title: 'Artwork & Print Guidelines',
    subtitle:
      'Pre-press specifications for bleed, resolution, color mode, and typography to guarantee sharp results.',
    lastUpdated: POLICY_LAST_UPDATED,
    accentFrom: '#FF5A36',
    accentTo: '#F2B8D4',
    accentSolid: '#FF5A36',
    iconName: 'layers',
    intro:
      'Clean pre-press files ensure crisp typography, accurate trim edges, and predictable color on press. Follow these specifications when preparing print-ready files for our studio.',
    sections: [
      {
        heading: '1. Accepted File Formats & Resolution',
        bullets: [
          {
            label: 'Preferred Formats',
            text: 'Print-ready PDF (PDF/X-1a), Adobe Illustrator (.AI), CorelDRAW (.CDR), or high-resolution EPS.',
          },
          {
            label: 'Image Resolution',
            text: 'All embedded raster images and photographs should be at least 300 DPI at actual print size (150 DPI minimum for large-format banners).',
          },
        ],
      },
      {
        heading: '2. Bleed, Safe Margins & Fonts',
        bullets: [
          {
            label: 'Bleed Area',
            text: 'Include a 3 mm bleed on all four sides for visiting cards, flyers, brochures, and labels so background colors trim cleanly without white edges.',
          },
          {
            label: 'Safe Margin',
            text: 'Keep logos, text, and borders at least 4–5 mm inside the final trim line.',
          },
          {
            label: 'Outlined Fonts',
            text: 'Convert all text to curves/outlines (or embed fonts in PDF) to prevent font substitution.',
          },
        ],
      },
      {
        heading: '3. Color Mode (CMYK vs. RGB)',
        paragraphs: [
          'Design in CMYK color mode rather than RGB. Files submitted in RGB will be automatically converted to CMYK during pre-press, which can tone down neon blues, greens, and bright oranges.',
        ],
      },
    ],
  },
  {
    id: 'cookies',
    shortTitle: 'Cookie Policy',
    title: 'Cookie & Storage Policy',
    subtitle:
      'How we use essential browser storage and cookies for navigation, cart state, and authentication.',
    lastUpdated: POLICY_LAST_UPDATED,
    accentFrom: '#444DCE',
    accentTo: '#171717',
    accentSolid: '#444DCE',
    iconName: 'cookie',
    intro:
      'Our website uses minimal, purpose-built browser storage and cookies to keep your cart, authentication session, and page transitions working smoothly.',
    sections: [
      {
        heading: '1. Essential Storage We Use',
        bullets: [
          {
            label: 'Cart & Enquiry State',
            text: 'Local storage retains items and print specifications you add to your enquiry cart between page loads.',
          },
          {
            label: 'Authentication Tokens',
            text: 'When you sign in to your account, our authentication provider (Auth0) stores secure session tokens to keep you signed in.',
          },
          {
            label: 'UI Preferences',
            text: 'Session flags such as `shree_intro_seen` remember that you have already viewed the opening animation during your visit.',
          },
        ],
      },
      {
        heading: '2. Managing Cookies',
        paragraphs: [
          'You can clear or block cookies and site storage anytime through your browser settings. Please note that disabling essential storage may reset your enquiry cart or require signing in again.',
        ],
      },
    ],
  },
];
