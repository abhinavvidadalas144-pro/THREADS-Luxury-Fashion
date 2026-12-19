<p align="center">
  <img src="./docs/readme/threads-hero.svg" alt="THREADS — Wear Your Identity" width="100%" />
</p>

<p align="center">
  <em>Contemporary luxury fashion e-commerce prototype &mdash; art-directed editorial storytelling meets fluid, front-end shopping.</em>
</p>

<p align="center">
  <img src="./docs/readme/threads-divider.svg" alt="" width="72%" />
</p>

## The Concept

**THREADS** is an interactive, frontend-only luxury fashion house experience inspired by the restraint, pacing, and visual discipline of contemporary European ateliers. Every frame is treated like a printed editorial poster: oversized display serif typography layered behind transparent-cutout fashion models, generous negative space, restrained motion, and a calm, intuitive shopping flow.

> *&ldquo;Wear Your Identity.&rdquo;*  
> Built as a high-craft demonstration prototype using React, TypeScript, Vite, and browser `localStorage` &mdash; with zero backend or payment processing required.

<p align="center">
  <img src="./docs/readme/threads-divider.svg" alt="" width="72%" />
</p>

## Campaign Showcase

A continuous **3-second horizontal campaign slider** transitions the background palette, oversized display serif typography, foreground model cutout, and floating featured piece together as one art-directed scene &mdash; with zero arrow clutter.

<p align="center">
  <img src="./docs/readme/hero-campaigns.gif" alt="THREADS AW26 Campaign Slider Preview" width="100%" />
</p>

<p align="center">
  <sub>LIVE CAPTURE &nbsp;&middot;&nbsp; VOL. II <em>THE NEW ESSENTIALS</em> &nbsp;&middot;&nbsp; VOL. III <em>BEYOND THE LINES</em> &nbsp;&middot;&nbsp; VOL. IV <em>FORM MEETS EXPRESSION</em></sub>
</p>

<p align="center">
  <img src="./docs/readme/threads-divider.svg" alt="" width="72%" />
</p>

## Visual Previews

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/readme/preview-new-arrivals.jpg" alt="THREADS New Arrivals Grid" width="100%" />
      <br />
      <sub><strong>JUST ARRIVED</strong> &mdash; Clean 4-column gallery with swatches, wishlist &amp; quick add</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/readme/preview-pdp.jpg" alt="THREADS Product Detail Page" width="100%" />
      <br />
      <sub><strong>PRODUCT DETAIL</strong> &mdash; Variant selection, sizing, materials &amp; prototype Buy Now</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/readme/preview-bag.jpg" alt="THREADS Shopping Bag Drawer" width="100%" />
      <br />
      <sub><strong>CLIENT BAG</strong> &mdash; Slide-out drawer with quantity steppers &amp; live totals</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/readme/preview-buynow.jpg" alt="THREADS Buy Now Prototype Modal" width="100%" />
      <br />
      <sub><strong>PROTOTYPE NOTICE</strong> &mdash; Refined modal triggered on every <em>Buy Now</em> click</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="./docs/readme/preview-mobile.jpg" alt="THREADS Mobile Responsive Hero" width="260" />
  <br />
  <sub><strong>MOBILE COMPOSITION</strong> &mdash; Tailored 390px editorial framing with zero horizontal overflow</sub>
</p>

<p align="center">
  <img src="./docs/readme/threads-divider.svg" alt="" width="72%" />
</p>

## Key Features

| Discipline | Details |
| :--- | :--- |
| **Art-Directed Hero Carousel** | Four distinct campaigns (*Forest*, *Warm Ivory*, *Charcoal Slate*, *Muted Earth*) with transparent model cutouts, oversized typography behind the subject, subtle cursor parallax, and uninterrupted 3-second transitions. |
| **Functional Shopping Bag** | Persistent client-side cart via `localStorage`. Adding the same product, colour, and size increments quantity automatically; includes `+`/`−` steppers, item removal, live subtotal/total calculation, and an empty-bag state. |
| **Prototype Buy Now Flow** | Clicking **Buy Now** on a product page or inside the bag drawer opens an editorial demonstration modal instead of collecting payment details or faking a transaction. |
| **Discovery & Wishlist** | Real-time search overlay with category suggestions, collection pages (`New Arrivals`, `Men`, `Women`, `The Essentials`, `After Hours`, `Street Culture`, `The Signature Edit`), accordion filters, sorting, and persistent wishlist saves. |
| **Editorial Storytelling** | Dedicated Brand Story (*More Than What You Wear*), full-width campaign showcase, monochrome studio film section, and magazine-style Journal articles. |
| **Luxury Motion & A11y** | Session-scoped wordmark loader, gentle scroll reveals, animated header bag count pulse, wishlist heart feedback, `Escape` key modal dismissal, and full `prefers-reduced-motion` support. |

<p align="center">
  <img src="./docs/readme/threads-divider.svg" alt="" width="72%" />
</p>

## Interactive Shopping Flow

1. **Browse** &mdash; Explore new arrivals, curated categories, or search directly from the header overlay.
2. **Select** &mdash; Open any garment to inspect material provenance, pick a colour and size, and choose quantity.
3. **Add to Bag** &mdash; Click `ADD TO BAG` from any product card or detail page; the header counter pulses and the slide-out drawer opens with instant confirmation.
4. **Manage & Persist** &mdash; Adjust quantities or remove items; your bag and wishlist remain intact after refreshing the browser.
5. **Buy Now** &mdash; Triggers the **THREADS Prototype Notice** modal, transparently communicating that checkout and payments are disabled in this showcase.

<p align="center">
  <img src="./docs/readme/threads-divider.svg" alt="" width="72%" />
</p>

## Design System

| Token | Value | Role |
| :--- | :--- | :--- |
| Deep Forest | `#17271F` | Primary house accent, loader &amp; footer canvas |
| Warm Ivory | `#F7F4EE` | Primary editorial page surface |
| Soft Cream | `#EFEAE0` | Brand story &amp; drawer footer surfaces |
| Charcoal | `#151617` | Typography, primary CTAs &amp; film stage |
| Muted Stone | `#C7BDB0` | Campaign accents &amp; subtle metadata |
| Display Serif | `Bodoni Moda` / `Cormorant Garamond` | Oversized headlines &amp; editorial titles |
| Body Sans | `DM Sans` | Navigation, controls, metadata &amp; copy |

<p align="center">
  <img src="./docs/readme/threads-divider.svg" alt="" width="72%" />
</p>

## Technology Stack

- **Core:** React 19, TypeScript 5.8, Vite 6
- **Routing:** React Router DOM 7
- **Icons:** Lucide React
- **Styling &amp; Motion:** Modular CSS custom properties, CSS keyframe transitions, Intersection Observer scroll reveals
- **Persistence:** Browser `localStorage` (shopping bag &amp; wishlist) and `sessionStorage` (initial wordmark reveal)

<p align="center">
  <img src="./docs/readme/threads-divider.svg" alt="" width="72%" />
</p>

## Project Structure

```text
THREADS-Luxury-Fashion/
├── docs/readme/                 # Animated SVG brand marks, hero GIF & previews
├── public/assets/
│   ├── hero/                    # Transparent-background campaign model cutouts
│   ├── products/                # Unique product photography (prod-01 to prod-12)
│   ├── editorial/               # Category, collection, story & journal imagery
│   └── video/                   # Monochrome studio fashion film (MP4)
├── src/
│   ├── components/              # Header, HeroCampaignSlider, ProductCard, Drawers, Footer
│   ├── context/StoreContext.tsx # Cart, wishlist, modal & toast state (localStorage)
│   ├── data/                    # Campaigns, product catalog & editorial articles
│   ├── pages/                   # Home, Collection, ProductDetail, Editorial & Info pages
│   ├── styles/                  # Design tokens & global utilities
│   ├── types/                   # Shared TypeScript interfaces
│   ├── App.tsx                  # Routes & persistent overlays
│   └── main.tsx                 # Application entry point
├── index.html
├── package.json
└── vite.config.ts
```

<p align="center">
  <img src="./docs/readme/threads-divider.svg" alt="" width="72%" />
</p>

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/abhinavvidadalas144-pro/THREADS-Luxury-Fashion.git
cd THREADS-Luxury-Fashion

# 2. Install dependencies
npm install

# 3. Start the local development server
npm run dev

# 4. Build for production
npm run build
```

Open **`http://localhost:5173`** in your browser to explore the experience.

<p align="center">
  <img src="./docs/readme/threads-divider.svg" alt="" width="72%" />
</p>

## Credits &amp; Notes

- **Concept &amp; Development:** Created as a portfolio &amp; internship demonstration prototype for **THREADS**.
- **Typography:** [Bodoni Moda](https://fonts.google.com/specimen/Bodoni+Moda), [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond), and [DM Sans](https://fonts.google.com/specimen/DM+Sans) via Google Fonts.
- **Media:** Original AI-generated studio portraits/product shots paired with royalty-free editorial photography and monochrome motion footage sourced from Burst (Shopify) and Mixkit.
- **Disclaimer:** THREADS is a fictional contemporary fashion brand built strictly as a frontend demonstration; no real orders, payments, or shipments are processed.

<p align="center">
  <sub>&copy; 2026 THREADS ATELIER &nbsp;&middot;&nbsp; <em>WEAR YOUR IDENTITY.</em></sub>
</p>
