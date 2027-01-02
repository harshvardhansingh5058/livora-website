# Livora Full Project Audit & Test Report

**Date:** 2027-01-02  
**Scope:** Read-only audit of `Backend` (`D:\wscude tech\Node-Js\Backend`), `my-app` (`D:\wscude tech\React\NEXT\my-app`), and `livora-website` (`d:\wscude tech\React\NEXT\livora-website`) against local MongoDB (`mongodb://127.0.0.1:27017/e-commerce`). All temporary test records were removed after testing.

---

## 1. Feature & Security Audit Table

| Feature | Status | Problem | Severity | Suggested Fix |
| :--- | :--- | :--- | :--- | :--- |
| Website Production Build (`livora-website`) | Pass | None (`npm run build` exited `0`, `27/27` routes) | — | — |
| Admin Panel Production Build (`my-app`) | Pass | None (`npm run build` exited `0`, `22/22` routes) | — | — |
| Customer Register (`POST /api/website/auth/register`) | Pass | None (`201`, password hashed, JWT returned) | — | — |
| Customer Login (`POST /api/website/auth/login`) | Pass | None (`200`, valid credentials return JWT) | — | — |
| Forgot Password (`POST /api/website/auth/forgot-password`) | Pass | None (`200` generic response, hashed 15-min token) | — | — |
| Products & Search (`GET /api/website/products`) | Pass | None (`200`, returned `12` active products & search matches) | — | — |
| Wishlist (`POST /toggle`, `GET /`) | Pass | None (`200`, toggled and listed `1` item using `product_id`) | — | — |
| COD Order Creation (`POST /api/website/orders`) | Pass | None (`201`, server-calculated totals, `LIV-2027-972D37`) | — | — |
| My Orders (`GET /api/website/orders`) | Pass | None (`200`, scoped to logged-in user) | — | — |
| Order Confirmation Email (Brevo) | Pass | None (`confirmationEmailSentAt` claimed and recorded) | — | — |
| Admin Products (`POST /api/admin/products/view`) | Pass | None (`200`, returned paginated products) | — | — |
| Admin Orders & Status Update (`GET`, `PUT`) | Pass | None (`200`, status transitioned `pending` -> `confirmed`) | — | — |
| Admin Block / Unblock User (`PUT /block`, `PUT /unblock`) | Pass | None (`200`, blocked login rejected `403`, unblock restored) | — | — |
| Admin Email User (`POST /api/admin/users/:id/email`) | Not tested | Not executed in this audit pass against live SMTP/Brevo inbox | Low | Trigger manually in admin panel once verified sender is configured |
| Razorpay Online Payment (`create-order`, `verify`, `webhook`) | Not tested | No live Razorpay keys configured in `.env` (`503` when unset) | Medium | Add test Razorpay keys in `.env` and test full checkout popup + webhook |
| Protected Routes (No Auth Token) | Pass | None (`GET /api/website/orders` without token returned `401`) | — | — |
| Cross-User Data Isolation | Pass | None (`GET /api/website/orders/:id` by another user returned `404`) | — | — |
| Admin vs Customer Token Isolation | Pass | None (customer on `/api/admin/orders` -> `403`; admin on `/api/website/auth/profile` -> `403`) | — | — |
| CORS Protection | Pass | None (disallowed `Origin` rejected with `403`) | — | — |
| Git Secrets Check (`git ls-files ".env*"`) | Pass | Only `.env.example` files tracked; `.env` / `.env.local` are untracked | — | — |
| Login Rate Limiting (`POST /api/website/auth/login`) | Fail | `12` rapid failed login attempts all returned `401`, never `429` | High | Attach `resetRateLimiter` (or a dedicated login limiter) to `/login` and `/admin/auth/login` |
| Search Regex Escaping (`POST /api/admin/users/view`) | Fail | `new RegExp(body.search, 'i')` does not escape regex metacharacters, risking `500` on invalid regex like `(` | Medium | Reuse `escapeRegex` helper before constructing `RegExp` |
| Uncommitted Local Changes in Repos | Fail | Both `Backend` and `livora-website` have uncommitted modified/untracked files | Low | Review `git status` and commit tested changes before deploying |
| Cart UI & Docked Panel (`livora-website`) | Not tested | Static build passed, but live browser interaction could not run (Chrome DevTools port unavailable) | Medium | Test add/remove/collapse/expand and mobile `<1024px` routing in Chrome |
| Responsive UI (Mobile, Tablet, Desktop) | Not tested | Chrome DevTools MCP could not connect (`DevToolsActivePort` missing) | Medium | Inspect `375px`, `768px`, and `1280px+` widths in Chrome DevTools |
| Console Errors, Broken Links & Runtime Images | Not tested | Cannot inspect live runtime console/network without an attached browser | Medium | Open `localhost:3001` and admin panel in Chrome and check DevTools Console/Network |

---

## 2. Missing Features Needed for a Production E-Commerce Store

1. **Inventory / Stock Deduction & Restoration**: Orders do not currently decrement `product.stock` on creation or restore stock on `cancelled` / `returned`.
2. **Customer Order Cancellation & Return Request UI**: Backend supports `cancelled`, `return_requested`, and `exchange_requested`, but customers cannot trigger cancellation or return requests from `/orders`.
3. **Coupons / Promo Codes & Tax (GST) Breakdown**: Admin has a `CouponsSection` placeholder in `my-app`, but there is no backend coupon model/validation or GST invoice breakdown.
4. **Product Reviews & Ratings**: No customer review/rating submission or moderation flow exists yet.
5. **Saved Addresses Book Integration at Checkout**: User model supports an `address` array and Dashboard edits it, while Checkout pre-fills from the latest order rather than letting users pick from multiple saved addresses.
6. **In-Memory Rate Limiter Persistence**: Current rate limiters in `auth.routes.js` use an in-memory `Map` (resets on Render restart and does not share across multiple instances).
7. **Automated Test Suite**: `Backend` `package.json` has `"test": "echo \"Error: no test specified\" && exit 1"`, and frontends have no automated unit/E2E tests (Playwright/Vitest).
8. **Order Tracking / AWB & Shipment Provider Integration**: No courier tracking number / tracking URL field or shipment webhook integration.
