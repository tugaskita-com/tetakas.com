# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 14 application using the App Router architecture, TypeScript, and Tailwind CSS. The project is a fresh Next.js installation created with `create-next-app` and is currently in its initial state.

## Development Commands

### Running the Development Server
```bash
npm run dev
```
The application will be available at http://localhost:3000

### Building for Production
```bash
npm build
```

### Starting Production Server
```bash
npm start
```

### Linting
```bash
npm run lint
```

## Project Structure

### App Router Architecture
This project uses Next.js 14's App Router (not Pages Router). All routes are defined in the `src/app` directory:
- `src/app/layout.tsx` - Root layout component with metadata and font configuration
- `src/app/page.tsx` - Home page component
- `src/app/globals.css` - Global styles with Tailwind directives

### Import Aliases
TypeScript is configured with path aliases:
- `@/*` maps to `./src/*`
- Use this alias when importing from the src directory (e.g., `import Component from '@/components/MyComponent'`)

### Styling
- Tailwind CSS is configured and ready to use
- Global styles are in `src/app/globals.css`
- Tailwind config is in `tailwind.config.ts` with content paths for pages, components, and app directories
- Custom CSS variables for theme colors: `--background` and `--foreground`

### Fonts
The project uses local fonts (Geist Sans and Geist Mono) loaded via Next.js's `next/font/local`:
- Font files are in `src/app/fonts/`
- Configured in `src/app/layout.tsx` with CSS variables `--font-geist-sans` and `--font-geist-mono`

## TypeScript Configuration

- Strict mode is enabled
- Module resolution uses "bundler" strategy
- JSX is preserved (transformed by Next.js)
- Incremental compilation is enabled for faster builds

## Key Next.js Patterns

### Creating New Pages
Add new route segments by creating directories in `src/app/` with a `page.tsx` file. For example:
- `src/app/about/page.tsx` creates `/about` route
- `src/app/blog/[slug]/page.tsx` creates dynamic `/blog/[slug]` route

### Layouts
Each route segment can have its own layout by adding a `layout.tsx` file. Layouts wrap their children and persist across navigations.

### Server vs Client Components
By default, all components in the App Router are Server Components. To create a Client Component, add `'use client'` directive at the top of the file.
