import { getDiscountPercent } from '../utils/pricing.js';

export const CATEGORIES = [
  'All',
  'Audio & Tech',
  'Everyday Carry',
  'Desk Essentials',
  'Lifestyle Accessories',
];

const RAW_PRODUCTS = [
  // Audio & Tech
  {
    id: 'nv-at-01',
    brand: 'Kova Studio',
    name: 'Auralis Over-Ear Headphones',
    category: 'Audio & Tech',
    description:
      'Adaptive noise-cancelling acoustic drivers wrapped in brushed anodized aluminium and supple vegan memory leather.',
    price: 11499,
    mrp: 14999,
    image: '/images/auralis-headphones.webp',
    detailFocus: '52% 28%',
    inStock: true,
    variantLabel: 'Finish',
    metadata: {
      warranty: '2 years',
      battery: '42 hrs ANC',
      weight: '268 g',
      featured: true,
    },
    variants: [
      { id: 'obsidian-matte', label: 'Obsidian Matte', color: '#242624', stock: 8 },
      { id: 'warm-sand', label: 'Warm Sand', color: '#D3C7B4', stock: 5 },
      { id: 'sage-slate', label: 'Sage Slate', color: '#87917D', stock: 0 },
    ],
  },
  {
    id: 'nv-at-02',
    brand: 'Soren Audio',
    name: 'Solace Wireless Earbuds',
    category: 'Audio & Tech',
    description:
      'Pocket-sized matte pebble charging case with warm balanced sound, dual-mic clarity, and IPX5 sweat resistance.',
    price: 4299,
    mrp: 5999,
    image: '/images/solace-earbuds.webp',
    detailFocus: '50% 48%',
    inStock: true,
    variantLabel: 'Finish',
    metadata: {
      warranty: '1 year',
      battery: '28 hrs total',
      weight: '42 g case',
    },
    variants: [
      { id: 'chalk-white', label: 'Chalk White', color: '#EDEAE2', stock: 12 },
      { id: 'graphite', label: 'Graphite', color: '#454845', stock: 7 },
    ],
  },
  {
    id: 'nv-at-03',
    brand: 'Tonal',
    name: 'Monolith Bluetooth Speaker',
    category: 'Audio & Tech',
    description:
      'Architectural acoustic-fabric speaker engineered for room-filling warmth and 18 hours of effortless cordless play.',
    price: 6899,
    mrp: 8999,
    image: '/images/monolith-speaker.webp',
    detailFocus: '68% 54%',
    inStock: true,
    variantLabel: 'Weave',
    metadata: {
      warranty: '18 months',
      battery: '18 hrs',
      weight: '640 g',
    },
    variants: [
      { id: 'charcoal-weave', label: 'Charcoal Weave', color: '#333633', stock: 6 },
      { id: 'oat-linen', label: 'Oat Linen', color: '#DDD5C7', stock: 4 },
      { id: 'moss-green', label: 'Moss Green', color: '#6E7A65', stock: 0 },
    ],
  },
  {
    id: 'nv-at-04',
    brand: 'Helio Gear',
    name: 'Lumen MagCharge Stand',
    category: 'Audio & Tech',
    description:
      'Sculptural magnetic desktop charging stand crafted from warm solid oak and anodized steel with braided Type-C cable.',
    price: 2499,
    mrp: 3499,
    image: '/images/lumen-magcharge.webp',
    detailFocus: '42% 44%',
    inStock: true,
    variantLabel: 'Finish',
    metadata: {
      warranty: '1 year',
      output: '15W Fast Qi2',
      weight: '295 g',
    },
    variants: [
      { id: 'natural-oak', label: 'Natural Oak', color: '#B4946E', stock: 15 },
      { id: 'anodized-black', label: 'Anodized Black', color: '#20221F', stock: 9 },
    ],
  },

  // Everyday Carry
  {
    id: 'nv-ec-01',
    brand: 'Marrow',
    name: 'Nocturne Weekender Backpack',
    category: 'Everyday Carry',
    description:
      'Structured 22L commuter pack in weather-sealed recycled canvas with a suspended 16-inch laptop vault and luggage sleeve.',
    price: 4899,
    mrp: 6499,
    image: '/images/nocturne-backpack.webp',
    detailFocus: '38% 36%',
    inStock: true,
    variantLabel: 'Colorway',
    metadata: {
      capacity: '22 L',
      material: 'Recycled canvas',
      weight: '890 g',
      featured: true,
    },
    variants: [
      { id: 'slate-charcoal', label: 'Slate Charcoal', color: '#383B37', stock: 10 },
      { id: 'olive-sage', label: 'Olive Sage', color: '#7A8370', stock: 6 },
      { id: 'espresso', label: 'Espresso', color: '#4E3C31', stock: 3 },
    ],
  },
  {
    id: 'nv-ec-02',
    brand: 'Kanso Leather',
    name: 'Meridian Slim Cardholder',
    category: 'Everyday Carry',
    description:
      'Hand-burnished full-grain vegetable-tanned leather wallet holding up to 8 cards and folded INR notes without bulk.',
    price: 1299,
    mrp: 1999,
    image: '/images/meridian-cardholder.webp',
    detailFocus: '50% 50%',
    inStock: true,
    variantLabel: 'Leather',
    metadata: {
      capacity: '8 cards + notes',
      material: 'Full-grain leather',
      protection: 'RFID lined',
    },
    variants: [
      { id: 'saddle-tan', label: 'Saddle Tan', color: '#AD805C', stock: 18 },
      { id: 'jet-black', label: 'Jet Black', color: '#222321', stock: 14 },
      { id: 'walnut', label: 'Walnut', color: '#614736', stock: 0 },
    ],
  },
  {
    id: 'nv-ec-03',
    brand: 'Verve Carry',
    name: 'Forma Canvas Tote',
    category: 'Everyday Carry',
    description:
      'Heavyweight 16oz organic cotton tote with reinforced flat base, zippered privacy pocket, and wide shoulder straps.',
    price: 1699,
    mrp: 2299,
    image: '/images/forma-tote.webp',
    detailFocus: '50% 45%',
    inStock: true,
    variantLabel: 'Tone',
    metadata: {
      capacity: '18 L',
      material: '16oz organic cotton',
      care: 'Spot clean',
    },
    variants: [
      { id: 'raw-ivory', label: 'Raw Ivory', color: '#ECE6DA', stock: 11 },
      { id: 'warm-taupe', label: 'Warm Taupe', color: '#A99C8A', stock: 7 },
      { id: 'ink-black', label: 'Ink Black', color: '#262825', stock: 5 },
    ],
  },
  {
    id: 'nv-ec-04',
    brand: 'Nomadix',
    name: 'Cask Insulated Bottle 750ml',
    category: 'Everyday Carry',
    description:
      'Triple-wall vacuum stainless steel flask with a quiet powder-coated finish that keeps water chilled for 24 hours.',
    price: 899,
    mrp: 1299,
    image: '/images/cask-bottle.webp',
    detailFocus: '32% 28%',
    inStock: true,
    variantLabel: 'Coat',
    metadata: {
      capacity: '750 ml',
      insulation: '24h cold / 12h hot',
      material: 'BPA-free 304 steel',
    },
    variants: [
      { id: 'matte-stone', label: 'Matte Stone', color: '#D7D1C5', stock: 20 },
      { id: 'deep-pine', label: 'Deep Pine', color: '#455447', stock: 12 },
      { id: 'terracotta', label: 'Terracotta', color: '#B37258', stock: 8 },
    ],
  },

  // Desk Essentials
  {
    id: 'nv-de-01',
    brand: 'Aether Work',
    name: 'Arc Architect Desk Lamp',
    category: 'Desk Essentials',
    description:
      'Cantilevered high-CRI warm LED task lamp with smooth touch dimming and a weighted solid steel base.',
    price: 3799,
    mrp: 4999,
    image: '/images/arc-desk-lamp.webp',
    detailFocus: '45% 24%',
    inStock: true,
    variantLabel: 'Finish',
    metadata: {
      colorTemp: '2700K – 5000K',
      cri: 'CRI 95+',
      warranty: '2 years',
    },
    variants: [
      { id: 'matte-charcoal', label: 'Matte Charcoal', color: '#282A27', stock: 9 },
      { id: 'warm-bronze', label: 'Warm Bronze', color: '#AD805C', stock: 4 },
    ],
  },
  {
    id: 'nv-de-02',
    brand: 'Tactile',
    name: 'Keystone Mechanical Keyboard',
    category: 'Desk Essentials',
    description:
      'Gasket-mounted 75% wireless mechanical keyboard with matte PBT keycaps, dual Mac/Windows layout, and acoustic foam.',
    price: 7999,
    mrp: 10499,
    image: '/images/keystone-keyboard.webp',
    detailFocus: '28% 36%',
    inStock: true,
    variantLabel: 'Switch Type',
    metadata: {
      layout: '75% Compact',
      connectivity: 'Tri-mode BT / 2.4G / USB-C',
      hotSwap: 'Yes, 5-pin',
    },
    variants: [
      { id: 'tactile-brown', label: 'Tactile Brown', color: '#8E6D53', stock: 6 },
      { id: 'linear-quiet', label: 'Linear Quiet', color: '#B8B6AE', stock: 5 },
      { id: 'clicky-mint', label: 'Clicky Mint', color: '#87917D', stock: 0 },
    ],
  },
  {
    id: 'nv-de-03',
    brand: 'Folio Press',
    name: 'Verge Linen Hardcover Journal',
    category: 'Desk Essentials',
    description:
      'Lay-flat thread-sewn A5 journal bound in woven bookcloth with 192 pages of fountain-pen-friendly 120gsm ivory paper.',
    price: 699,
    mrp: 999,
    image: '/images/verge-journal.webp',
    detailFocus: '52% 55%',
    inStock: true,
    variantLabel: 'Ruling & Cloth',
    metadata: {
      paper: '120gsm acid-free',
      pages: '192 pages (A5)',
      binding: 'Lay-flat sewn',
    },
    variants: [
      { id: 'dotted-sand', label: 'Dotted / Warm Sand', color: '#DCD3C3', stock: 25 },
      { id: 'ruled-sage', label: 'Ruled / Sage', color: '#87917D', stock: 16 },
      { id: 'blank-charcoal', label: 'Blank / Charcoal', color: '#343632', stock: 10 },
    ],
  },
  {
    id: 'nv-de-04',
    brand: 'Kova Studio',
    name: 'Plinth Wool Desk Mat',
    category: 'Desk Essentials',
    description:
      'Soft 4mm merino wool felt blotter pad that frames your workspace, dampens desk noise, and ages gracefully.',
    price: 1899,
    mrp: 2499,
    image: '/images/plinth-desk-mat.webp',
    detailFocus: '40% 38%',
    inStock: true,
    variantLabel: 'Size & Shade',
    metadata: {
      material: 'Merino wool blend',
      thickness: '4 mm',
      origin: 'Crafted in India',
    },
    variants: [
      { id: 'medium-charcoal', label: 'Medium / Charcoal (60×30cm)', color: '#3A3C39', stock: 10 },
      { id: 'large-heather', label: 'Large / Heather (80×40cm)', color: '#9D9E98', stock: 6 },
      { id: 'large-olive', label: 'Large / Olive (80×40cm)', color: '#757D6A', stock: 4 },
    ],
  },

  // Lifestyle Accessories
  {
    id: 'nv-la-01',
    brand: 'Vela Time',
    name: 'Atelier Minimalist Watch',
    category: 'Lifestyle Accessories',
    description:
      'Ultra-slim 38mm brushed case with sapphire crystal, Swiss Ronda quartz movement, and quick-release Italian leather strap.',
    price: 8499,
    mrp: 11999,
    image: '/images/atelier-watch.webp',
    detailFocus: '48% 54%',
    inStock: true,
    variantLabel: 'Dial & Strap',
    metadata: {
      caseSize: '38 mm',
      crystal: 'Sapphire',
      waterResist: '5 ATM',
      featured: true,
    },
    variants: [
      { id: 'ivory-tan', label: 'Ivory Dial / Tan Leather', color: '#C69C72', stock: 5 },
      { id: 'black-steel', label: 'Black Dial / Mesh Steel', color: '#282A27', stock: 4 },
    ],
  },
  {
    id: 'nv-la-02',
    brand: 'Solis Optics',
    name: 'Cairn Acetate Sunglasses',
    category: 'Lifestyle Accessories',
    description:
      'Hand-finished bio-acetate rounded frames with polarized UV400 CR-39 lenses and five-barrel riveted hinges.',
    price: 3199,
    mrp: 4499,
    image: '/images/cairn-sunglasses.webp',
    detailFocus: '50% 48%',
    inStock: true,
    variantLabel: 'Frame',
    metadata: {
      lenses: 'Polarized UV400',
      material: 'Plant-based acetate',
      fit: 'Medium / Universal',
    },
    variants: [
      { id: 'tortoise-amber', label: 'Tortoise Amber', color: '#8C5B35', stock: 9 },
      { id: 'smoke-black', label: 'Smoke Black', color: '#2D2E2C', stock: 7 },
      { id: 'clear-olive', label: 'Clear Olive', color: '#8C9681', stock: 0 },
    ],
  },
  {
    id: 'nv-la-03',
    brand: 'Sereia Home',
    name: 'Cedar & Vetiver Soy Candle',
    category: 'Lifestyle Accessories',
    description:
      'Small-batch hand-poured natural soy wax candle infused with Himalayan cedarwood, earthy vetiver, and bergamot peel.',
    price: 749,
    mrp: 1099,
    image: '/images/cedar-candle.webp',
    detailFocus: '35% 42%',
    inStock: true,
    variantLabel: 'Vessel Size',
    metadata: {
      burnTime: '45–70 hrs',
      wax: '100% pure soy',
      origin: 'Poured in Bengaluru',
    },
    variants: [
      { id: 'amber-180', label: '180g / Amber Glass', color: '#AD7442', stock: 22 },
      { id: 'smoked-320', label: '320g / Smoked Glass', color: '#4A4B47', stock: 11 },
    ],
  },
  {
    id: 'nv-la-04',
    brand: 'Kanso Studio',
    name: 'Vesper Ceramic Pour-Over Set',
    category: 'Lifestyle Accessories',
    description:
      'Wheel-thrown speckled stoneware dripper paired with a 500ml sculptural carafe for calm, ritualistic morning brews.',
    price: 2199,
    mrp: 2999,
    image: '/images/vesper-pourover.webp',
    detailFocus: '54% 72%',
    inStock: true,
    variantLabel: 'Glaze',
    metadata: {
      capacity: '500 ml carafe',
      material: 'High-fire stoneware',
      care: 'Dishwasher safe',
    },
    variants: [
      { id: 'raw-speckled', label: 'Raw Speckled', color: '#E3DDD2', stock: 8 },
      { id: 'matte-charcoal', label: 'Matte Charcoal', color: '#333532', stock: 6 },
    ],
  },
];

export const PRODUCTS = RAW_PRODUCTS.map((product) => ({
  ...product,
  discountPercent: getDiscountPercent(product.price, product.mrp),
}));

export function getProductById(id) {
  return PRODUCTS.find((product) => product.id === id) || null;
}
