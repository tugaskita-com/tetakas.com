# TetaKas Landing Page

A modern, stunning, and high-converting landing page for **TetaKas** - an all-in-one offline-first POS, Inventory, and HRIS platform for small food businesses in Indonesia.

## Overview

TetaKas is designed for small warung owners (warteg, RM Padang, cafes) who need a reliable, offline-capable point-of-sale system. This landing page showcases the product's unique value proposition with a focus on conversion optimization.

## Key Features

- **100% Offline-First**: Transactions work without internet connection
- **Responsive Design**: Mobile-first, tablet, and desktop optimized
- **Smooth Animations**: Powered by Framer Motion
- **High Performance**: Optimized for fast loading and great UX
- **SEO Optimized**: Proper metadata and semantic HTML
- **Accessible**: WCAG compliant with keyboard navigation support
- **Indonesian Language**: All content in Bahasa Indonesia

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Fonts**: Geist Sans & Geist Mono (local fonts)

## Project Structure

```
tetakas.com/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout with metadata
│   │   ├── page.tsx            # Main landing page
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   ├── ui/                 # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   └── Container.tsx
│   │   ├── sections/           # Landing page sections
│   │   │   ├── HeroSection.tsx
│   │   │   ├── SocialProofSection.tsx
│   │   │   ├── ProblemSection.tsx
│   │   │   ├── SolutionSection.tsx
│   │   │   ├── FeaturesSection.tsx
│   │   │   ├── HowItWorksSection.tsx
│   │   │   ├── OfflineModeSection.tsx
│   │   │   ├── PricingSection.tsx
│   │   │   ├── TestimonialsSection.tsx
│   │   │   ├── FAQSection.tsx
│   │   │   └── CTASection.tsx
│   │   ├── Navigation.tsx      # Sticky navigation bar
│   │   └── Footer.tsx          # Footer component
│   ├── hooks/
│   │   └── useInView.ts        # Intersection Observer hook
│   └── lib/
│       └── utils.ts            # Utility functions
├── tailwind.config.ts          # Tailwind configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies

```

## Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, pnpm, or bun

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd tetakas.com
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Development Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Landing Page Sections

1. **Hero Section**: Above-the-fold content with main value proposition
2. **Social Proof**: Stats and trust indicators
3. **Problem Section**: Pain points of target audience
4. **Solution Section**: How TetaKas solves the problems
5. **Features Section**: Detailed feature tabs (POS, Inventory, Reporting, HRIS)
6. **How It Works**: 3-step onboarding process
7. **Offline Mode Highlight**: USP showcase (unique selling point)
8. **Pricing Section**: 3 pricing tiers with features
9. **Testimonials**: Customer reviews with carousel
10. **FAQ Section**: Common questions with accordion
11. **CTA Section**: Final conversion push
12. **Footer**: Links, contact info, social media

## Design System

### Colors

- **Primary**: Orange (#F97316) - Main brand color
- **Secondary**: Deep Blue (#1E40AF) - Accent color
- **Success**: Green (#22c55e) - Success states
- **Gray Scale**: For text and backgrounds

### Typography

- **Headings**: Geist Sans (Bold)
- **Body**: Geist Sans (Regular)
- **Code**: Geist Mono

### Animations

- Scroll-triggered animations with Framer Motion
- Smooth transitions and hover effects
- Number counters in stats
- Carousel for testimonials
- Accordion for FAQs

## Performance Optimization

- Next.js App Router for optimal performance
- Image optimization (ready for next/image)
- Code splitting with dynamic imports
- Lazy loading for below-fold content
- Minimal bundle size

## SEO Features

- Semantic HTML5 structure
- Optimized meta tags
- Open Graph tags for social sharing
- Twitter Card support
- Proper heading hierarchy
- Alt text for visual elements (when using images)

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project to Vercel
3. Deploy with one click

```bash
# Or use Vercel CLI
npm i -g vercel
vercel
```

### Other Platforms

Build the project first:

```bash
npm run build
```

Then deploy the `.next` folder to your hosting provider.

## Customization

### Update Brand Colors

Edit `tailwind.config.ts`:

```typescript
colors: {
  primary: {
    500: '#F97316', // Change this
    // ...
  }
}
```

### Modify Content

All content is in Indonesian. Edit the respective section components in `src/components/sections/`.

### Add Images

Replace CSS gradients with actual images using Next.js Image component:

```tsx
import Image from 'next/image';

<Image
  src="/your-image.jpg"
  alt="Description"
  width={500}
  height={300}
/>
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Accessibility

- Semantic HTML
- ARIA labels where needed
- Keyboard navigation support
- Screen reader friendly
- Color contrast ratio > 4.5:1

## License

All rights reserved - TetaKas 2025

## Support

For questions or issues, contact:
- Email: hello@tetakas.com
- WhatsApp: +62 812-3456-7890

---

Built with ❤️ in Mojokerto, Indonesia
