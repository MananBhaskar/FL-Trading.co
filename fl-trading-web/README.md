# SS Healthcare - Skyfee™ Web Platform (Next.js + TypeScript)

Official SS Healthcare Business Opportunity and Product Platform configured with Next.js App Router, TypeScript, ESLint, and Tailwind CSS.

## Getting Started

### 1. Development Server
Run the local development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Linting & Type Checking
Run ESLint:

```bash
npm run lint
```

Run TypeScript type check:

```bash
npx tsc --noEmit
```

### 3. Production Build
Create an optimized production build:

```bash
npm run build
```

### 4. Production Server
Start the production server:

```bash
npm run start
```

## Recommended Next.js Architecture

- **`tsconfig.json`**: Configured with Next.js path aliases (`@/*` pointing to `./src/*`), strict type checks, and Next.js compiler plugin.
- **`eslint.config.mjs`**: Modern ESLint flat configuration extending `@next/eslint-plugin-next` (`core-web-vitals` & `recommended`).
- **`src/app/`**: Next.js App Router layout (`layout.tsx`) and root page (`page.tsx`).
- **`src/views/`**: Application page views (`.tsx`).
- **`src/components/`**: Reusable UI and business components (`.tsx`).
- **`src/context/`**: Typed application state and context provider (`AppContext.tsx`).
- **`src/data/`**: Business plan dataset and product definitions (`planData.ts`).
- **`public/`**: Static assets (`/skyfee-product.jpg`, icons).
