import { EditorialArticle } from '../types';

export const EDITORIAL_ARTICLES: EditorialArticle[] = [
  {
    slug: 'the-art-of-layering',
    number: '01',
    category: 'STYLING STUDY',
    title: 'THE ART OF LAYERING',
    excerpt:
      'Proportion, weight, and tonal restraint: how architectural outerwear transforms everyday silhouettes into quiet statements.',
    readTime: '4 MIN READ',
    date: 'NOVEMBER 2026',
    author: 'CLAIRE VANDENBERG',
    coverImage: '/assets/editorial/journal-layering.jpg',
    coverAlt: 'Editorial portrait showing layered wool coat over fine knitwear',
    pullQuote:
      'True layering is never about accumulation. It is the deliberate calibration of texture against stillness.',
    body: [
      'When cold weather arrives, the temptation is to treat outer garments as mere armor against the elements. At THREADS, we approach winter dressing as an architectural exercise in volume, air, and tactile contrast.',
      'Begin with a foundation of matte extra-long staple Supima jersey—thick enough to hold an independent collar line, yet breathable beneath structured wool. Above it, introduce lofty brushed merino or 4-ply cashmere to create depth without rigid bulk.',
      'The decisive element is the outer shell. A double-faced wool trench or cropped technical field jacket anchors the silhouette at two distinct horizon lines: either elongating the torso into a single uninterrupted column, or cutting sharply at the waist to reveal wide-leg tailoring below.',
    ],
    featuredProductIds: ['prod-11', 'prod-08', 'prod-04'],
  },
  {
    slug: 'building-a-timeless-wardrobe',
    number: '02',
    category: 'ATELIER NOTES',
    title: 'BUILDING A TIMELESS WARDROBE',
    excerpt:
      'Moving beyond seasonal impulse toward a cohesive lexicon of natural wool, Supima cotton, and enduring cuts.',
    readTime: '5 MIN READ',
    date: 'OCTOBER 2026',
    author: 'MARCUS CHEN',
    coverImage: '/assets/editorial/journal-wardrobe.jpg',
    coverAlt: 'Minimalist warm ivory and stone editorial wardrobe look',
    pullQuote:
      'A garment earns permanence when its restraint invites you to return to it five winters from now.',
    body: [
      'The modern wardrobe suffers from noise—excessive ornament, fleeting silhouettes, and synthetic compromises disguised as novelty. A disciplined wardrobe reverses that premise by starting with ten foundational pieces.',
      'Our palette draws from mineral and botanical stillness: deep forest green, warm unbleached ivory, soft oat cream, charcoal slate, and muted stone. Because every tone shares a low-saturation warmth, pieces developed three seasons apart combine effortlessly.',
      'Pay close attention to seam architecture and fabric provenance. Italian barathea wool, Japanese selvedge cotton, and Portuguese 520 GSM loopback terry age with dignity—developing a subtle personal patina that reflects the wearer rather than the calendar.',
    ],
    featuredProductIds: ['prod-02', 'prod-05', 'prod-03'],
  },
  {
    slug: 'the-new-language-of-streetwear',
    number: '03',
    category: 'CULTURAL ESSAY',
    title: 'THE NEW LANGUAGE OF STREETWEAR',
    excerpt:
      'Where utilitarian street codes evolve through tailoring discipline, precision hardware, and sculptural volume.',
    readTime: '6 MIN READ',
    date: 'SEPTEMBER 2026',
    author: 'SORA TAKAHASHI',
    coverImage: '/assets/editorial/journal-streetwear.jpg',
    coverAlt: 'Contemporary architectural streetwear editorial portrait',
    pullQuote:
      'Contemporary street clothing no longer shouts for attention; it commands space through silhouette alone.',
    body: [
      'Over the past decade, street culture reshaped luxury fashion from the outside in. Today, that dialogue has matured beyond graphic logos and drop-driven hype into something far more enduring: tailored utility.',
      'In the Street Culture edit, hoodies lose their drawstrings and gain double-lined architectural hoods. Work jackets shed distressed nostalgia in favor of unsanforized Japanese indigo-charcoal denim and blackened hardware.',
      'Paired with twin-pleat wool trousers instead of predictable athletic bottoms, casual archetypes gain immediate evening authority—proof that comfort and rigor are never opposites.',
    ],
    featuredProductIds: ['prod-01', 'prod-04', 'prod-09'],
  },
];
