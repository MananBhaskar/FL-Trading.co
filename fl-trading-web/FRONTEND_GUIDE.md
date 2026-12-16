# Frontend Development Guide (Beginner to Production)

This guide explains **how the frontend works**, **what technologies are used**, **how to start a new website from scratch**, and **the step-by-step flow for building features and integrating APIs**—grounded in the architecture of `SS-HealthCare_FE`.

---

## 1. How the Frontend Works (The Big Picture)

The frontend is the part of the website that runs in the user's browser (and partially on the Next.js server). Its job is to:
1. **Render the UI** (pages, buttons, forms, tables, dashboards).
2. **Manage User State** (who is logged in, cart items, form inputs, loading spinners).
3. **Talk to the Backend API** (send HTTP requests like `GET`, `POST`, `PUT`, `DELETE` to `SS-HealthCare_BE` and display the returned JSON data).

```text
[ User's Browser ]  <--->  [ Next.js Frontend (UI + Services) ]  <--->  [ Backend API (SS-HealthCare_BE) ]  <--->  [ Database ]
```

---

## 2. Technologies Used & How They Are Installed

### Core Stack in This Project (`package.json`)
| Technology | Purpose | Version in `SS-HealthCare_FE` |
| :--- | :--- | :--- |
| **Node.js & npm** | JavaScript runtime and package manager | Installed on your machine |
| **Next.js** | React framework for routing, pages, and builds | `^16.4.6` |
| **React & React DOM** | UI library for building reusable components | `^19.3.1` |
| **TypeScript** | Adds static types to JavaScript to catch bugs early | `^6.0.3` |
| **Tailwind CSS** | Utility-first CSS framework for styling | `^4.3.5` |
| **Lucide React** | Clean, lightweight icon library | `^1.77.0` |
| **ESLint** | Code linter to catch syntax and style issues | `^9.39.5` |

### How to Install Everything for a Brand-New Website
1. **Install Node.js** (LTS version) from [nodejs.org](https://nodejs.org/). This automatically installs `npm`.
2. **Create a new Next.js + TypeScript + Tailwind project**:
   ```bash
   npx create-next-app@latest my-new-website
   ```
   When prompted, choose:
   - TypeScript: **Yes**
   - ESLint: **Yes**
   - Tailwind CSS: **Yes**
   - `src/` directory: **Yes**
   - App Router: **Yes**
3. **Install extra packages** (like icons):
   ```bash
   cd my-new-website
   npm install lucide-react
   ```
4. **Run the existing project (`SS-HealthCare_FE`)**:
   ```bash
   npm install      # Installs all packages listed in package.json
   npm run dev      # Starts the local development server (usually http://localhost:3000)
   ```

---

## 3. What Needs to Be Done When Starting a New Website

When starting a new frontend project from scratch, follow this checklist in order:

1. **Environment Variables (`.env` / `.env.local`)**
   - Store your backend URL and public keys here.
   - In Next.js, any variable needed in the browser **must** start with `NEXT_PUBLIC_` (e.g., `NEXT_PUBLIC_API_URL=http://localhost:5000/api`).
2. **Folder Structure (`src/`)**
   Organize your code cleanly so it scales:
   - `src/app/` — Pages and routes (e.g., `page.tsx`, `login/page.tsx`, `dashboard/page.tsx`).
   - `src/components/` — Reusable UI pieces (Navbar, Footer, Cards, Modals, Forms).
   - `src/services/` — All API calls grouped by feature (e.g., `auth/`, `orders/`, `products/`, `apiClient.ts`).
   - `src/context/` — Global state shared across pages (e.g., AuthContext for the logged-in user).
   - `src/types/` — TypeScript interfaces defining the shape of your data (e.g., `User`, `Product`, `Order`).
   - `src/lib/` — Helper utilities (date formatting, error helpers, backend URL config).
3. **Global Layout & Styling**
   - Configure fonts, global CSS, and the root layout (`src/app/layout.tsx`) with your Navbar/Footer or Providers.
4. **API Client Setup**
   - Create a central `apiClient.ts` that handles the base URL, `Content-Type: application/json`, and attaching auth tokens (like JWT) to every request.
5. **Authentication Flow**
   - Build Login / Register pages, store the session/token, and protect private routes (like `/dashboard`).
6. **Build Pages & Features**
   - Build out each page, connect it to services, and test loading/error states.
7. **Lint & Build Check**
   - Run `npm run lint` and `npm run build` before deploying to ensure zero TypeScript or build errors.

---

## 4. Beginner's Flow: From Start to Finish for Any Feature

Whenever you want to build a new feature (for example, a **"Profile" page** or **"Product List"**), follow these 5 steps:

### Step 1: Define the Data Shape (`src/types/`)
Create a TypeScript interface so your editor knows what fields the backend returns:
```ts
// src/types/product.ts
export interface Product {
  id: string;
  name: string;
  price: number;
  inStock: boolean;
}
```

### Step 2: Create the API Service (`src/services/`)
Never put raw `fetch()` calls directly inside UI components. Put them in `src/services/` so they are reusable and easy to debug:
```ts
// src/services/products/productService.ts
import { Product } from "@/types/product";

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_BASE}/products`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch products");
  }
  return res.json();
}
```

### Step 3: Build the UI Component (`src/components/`)
Create a component that accepts props or fetches data, and **always** handles 3 states: **Loading**, **Error**, and **Success**.
```tsx
"use client"; // Required in Next.js App Router whenever you use hooks like useState/useEffect

import { useEffect, useState } from "react";
import { getProducts } from "@/services/products/productService";
import { Product } from "@/types/product";

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProducts()
      .then((data) => setProducts(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading products...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;

  return (
    <div className="grid grid-cols-3 gap-4">
      {products.map((p) => (
        <div key={p.id} className="p-4 border rounded">
          <h3 className="font-bold">{p.name}</h3>
          <p>₹{p.price}</p>
        </div>
      ))}
    </div>
  );
}
```

### Step 4: Add the Page Route (`src/app/`)
In Next.js App Router, **folders = URLs**.
- `src/app/products/page.tsx` automatically becomes `http://localhost:3000/products`.
```tsx
// src/app/products/page.tsx
import ProductList from "@/components/ProductList";

export default function ProductsPage() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">Products</h1>
      <ProductList />
    </main>
  );
}
```

### Step 5: Test in Browser & Check Network Tab
1. Open `http://localhost:3000/products`.
2. Open Browser DevTools (`F12`) -> **Network** tab to verify the API call returns `200 OK` and **Console** tab to ensure there are no errors.

---

## 5. Code Generation & API Integration Tips

### Using AI / Code Generation Effectively
When generating frontend code:
- **Share the Type/Schema first**: Tell the AI the exact JSON shape your backend returns.
- **Specify the stack**: Mention "Next.js App Router, TypeScript, Tailwind CSS".
- **Ask for Services separately from UI**: Keep API logic in `src/services/` and UI in `src/components/`.

### Common Beginner Pitfalls to Avoid
1. **Forgetting `"use client"`**: In Next.js App Router, components are Server Components by default. If you use `useState`, `useEffect`, `onClick`, or `localStorage`, add `"use client";` at the very top of the file.
2. **Missing `NEXT_PUBLIC_` prefix**: Environment variables without `NEXT_PUBLIC_` are hidden from the browser and will be `undefined` in client components.
3. **CORS Errors**: If the browser blocks your API call, the **backend** (`SS-HealthCare_BE`) needs to allow your frontend's origin (e.g., `http://localhost:3000`) in its CORS configuration.
4. **Not handling `res.ok`**: `fetch()` does not throw an error on `404` or `500` responses—always check `if (!res.ok)` and throw/handle the error.

---

## 6. Useful Commands Reference

| Command | What It Does |
| :--- | :--- |
| `npm run dev` | Start development server with hot-reload |
| `npm run build` | Compile and optimize the app for production |
| `npm run start` | Run the production build locally |
| `npm run lint` | Check code for TypeScript/ESLint issues |
