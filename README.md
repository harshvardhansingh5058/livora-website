# Livora — Curated Furniture Catalogue

Customer-facing Next.js (App Router) website for the **Livora** furniture e-commerce catalogue, built with Tailwind CSS v4 and powered by the Node.js / Express / MongoDB backend API.

## Tech Stack

- **Framework:** Next.js 16 (App Router, JavaScript) & React 19
- **Styling:** Tailwind CSS v4 (`@theme` design tokens in `app/globals.css`), `Playfair Display` & `Inter` via `next/font/google`
- **Icons:** FontAwesome (`@fortawesome/react-fontawesome`)
- **HTTP Client:** Axios (`lib/api.js`) + server-side `fetch` with Next.js `revalidate` caching

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/website
NEXT_PUBLIC_SITE_NAME=Livora
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

## Running the Project

1. **Backend API (`port 8000`)**
   Ensure MongoDB is running and start the Express backend from `D:\wscude tech\Node-Js\Backend` (`npm run dev` or `npm start`). `CORS_ORIGIN` includes `http://localhost:3001`.
2. **Admin Panel**
   Run the admin panel if managing categories, brands, products, sliders, testimonials, or FAQs.
3. **Livora Customer Website (`port 3001`)**
   ```bash
   npm install
   npm run dev
   ```
   Open [http://localhost:3001](http://localhost:3001).

   For production:
   ```bash
   npm run build
   npm run start
   ```

## Pages & Routes

| Route | Purpose |
| --- | --- |
| `/` | Home page (hero slider, promo cards, tabbed products, trending banner, bestselling carousel, why choose us, testimonials, FAQ preview) |
| `/products` | Filterable catalogue (`q`, category/brand/material/colour/price/stock/flags, sort, grid/list toggle, pagination) |
| `/product-details/[slug]` | Product detail page (gallery + lightbox, variants, specs, wishlist, share, enquire via email/WhatsApp, related products) |
| `/categories` | All active furniture categories |
| `/categories/[category]` | Category banner, sub-category chips, and scoped product grid |
| `/categories/[category]/[subcategory]` | Sub-category banner, sub-sub-category chips, and scoped product grid |
| `/categories/[category]/[subcategory]/[subsubcategory]` | Sub-sub-category banner and scoped product grid |
| `/brands` | Partner brands directory |
| `/brands/[slug]` | Brand banner and brand-filtered product grid |
| `/login-register` | Customer Login & Register tabs (`/login` and `/register` redirect here preserving `?redirect=`) |
| `/my-dashboard` | Protected customer dashboard (profile, avatar upload, address manager, change password, logout) |
| `/wishlist` | Protected saved wishlist grid with instant optimistic updates and removal confirmation |
| `/frequently-questions` | Grouped FAQ accordion with `?category=` tabs (`/faq` redirects here) |
| `/about-us` | Brand story, Why Choose Us, Testimonials, and catalogue CTA (`/about` redirects here) |
| `/contact-us` | Studio address, phone, email, WhatsApp, social links, and optional map (`/contact` redirects here) |
| `/privacy-policy` | Privacy policy page |
| `/term-of-use` | Terms of use page |
| `/best-selling`, `/on-sale`, `/top-rated`, `/trending-collections`, `/search` | Alias redirects to `/products` with matching query params |
| `/sitemap.xml`, `/robots.txt` | Dynamic SEO sitemap and robots rules |

## Folder Structure

```text
app/                  # Next.js App Router pages, layouts, sitemap, robots, not-found
components/
  auth/               # Login/Register client and password strength hint
  catalog/            # Category/Brand grid cards and collection banners
  content/            # FAQ, About Us, Contact Us client views
  dashboard/          # Protected customer dashboard client
  home/               # Home page sections and skeletons
  layout/             # Header (mega menu + mobile drawer), Footer, Logo
  product/            # ProductCard, QuickViewModal, ProductGallery, ProductLightbox, ProductDetailClient
  products/           # FilterSidebar, ProductListCard, ProductsClient, skeletons
  ui/                 # Breadcrumb, EmptyState, ErrorState, Pagination, Skeleton, Toast
  wishlist/           # Protected wishlist grid and confirmation modal
context/              # AuthContext and WishlistContext
lib/                  # Axios client, image/format/password/query helpers, focus trap, API fetchers
public/images/        # Local SVG furniture placeholder
```

## Known Limitations

- **No Cart, Checkout, or Orders:** The backend currently exposes catalogue, authentication, and wishlist endpoints only; cart and checkout flows are intentionally omitted.
- **No Forgot-Password Flow:** No password-reset endpoint exists on the website API yet.
- **No Contact Form Submission Endpoint:** `/contact-us` provides direct `mailto:`, `tel:`, and WhatsApp links instead of a form submission endpoint.
