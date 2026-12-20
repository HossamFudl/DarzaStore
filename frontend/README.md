# Darza frontend

The website for **Darza** (درزة, "a stitch"): a small, invented clothing brand. Customers browse, pick a size, order and download a PDF invoice. The admin manages products, categories and orders.

React + Vite (JavaScript), Tailwind CSS, React Router, TanStack Query, React Hook Form + Zod, Recharts, lucide-react. Tests with Vitest and React Testing Library. Mock API with MSW.

## Run it

```powershell
npm install
npm run dev:mock   # the whole site on a fake in-memory API. No backend needed
npm run dev        # the real API: /api is proxied to http://localhost:3000
npm test           # unit and component tests
npm run lint
npm run build      # production build in dist/
```

### Mock mode logins

| Role | Email | Password |
|---|---|---|
| Customer | `sara@example.com` | `password123` |
| Admin | `admin@example.com` | `admin12345` |

Mock data lives in memory and resets when you reload the page. These two logins exist only in mock mode, and the production build never contains the mocks: `src/main.jsx` imports them only when `import.meta.env.MODE === "mock"`, and `npm run build` deletes the MSW worker file first (`scripts/remove-mock-worker.js`).

## Folder structure

```
src/
├── api/          client.js (the one fetch wrapper), hooks.js (one hook per resource)
├── components/   Header, CartDrawer, Dialog (focus trap), ui.jsx (buttons, fields, states), ...
├── context/      Auth, Cart (localStorage), Theme
├── lib/          Pure logic: cart.js, money.js, status.js, schemas.js (Zod)
├── mocks/        MSW handlers, in-memory data, tiny PDF invoice
├── pages/        Shop pages. pages/admin/ is code-split and loads only for admins
└── test/         Logic tests and app tests (routes, checkout)
public/
├── logo-*.svg    Copied from brand/
└── products/     One SVG illustration per seeded product (scripts/make-product-art.js)
```

## Main decisions

- **Login is an httpOnly cookie.** The frontend never reads or stores a token. `GET /api/auth/me` tells it who is logged in, and a 401 there means "nobody", which is normal. A 401 anywhere else ends the session.
- **Money is whole cents.** `formatPrice()` in `lib/money.js` is the only place that divides by 100.
- **The cart stores only `{ product, size, quantity }`.** Prices and stock come fresh from the API every time, so a deleted or sold-out product is caught before checkout. The same product in two sizes is two lines.
- **Checkout** ignores double clicks. On a 409 it shows which item is short and keeps the cart.
- **Filters live in the URL** (search, category, size, sort, page), so refresh, back and shared links work.
- **Cancelling an order refreshes product data**, because the stock goes back.
- **Admin routes** are guarded by `RequireAdmin`, and the admin code is loaded with `React.lazy`.
- **Brand:** thread red `#D9303E` for main buttons and small accents, ink `#16181D`, chambray and fog for soft areas. Schibsted Grotesk for everything (800 for headings, 400/500 for text), and Reem Kufi for the Arabic word درزة only (loaded as a four-letter subset). The running stitch appears only where things are joined: between order steps (on the home page and on an order), under the active menu link, and when an item is "sewn" into the cart.
- **One system on every page:** big display page titles (`PageTitle`, with a smaller `size="sm"` for admin), left-aligned empty and error panels with a next step, radii of 8px for images, 12px for panels and fully round for controls. Status badges use brand colours only: Pending outlined, Paid chambray, Shipped ink, Cancelled struck through. Low stock in admin is a thread-red outline. Garments always lie on the deeper chambray `--table` (home, product page, order confirmation). `SewnSteps` stitches steps together on the home page and the confirmation page, and `OrderHeader` tops both order pages.
- **Home is a lookbook:** one garment from each category lies on a deeper-chambray "cutting table" (`--table`) and is laid down in turn on load. It is the page's one entrance animation. "New in" is staggered, "Shop by type" is a list in large type, and the four order steps are stitched together as they scroll into view. All motion is off under `prefers-reduced-motion`. Light and dark themes follow the system, with a switch.

## Limits

- The product pictures are drawn illustrations, to be replaced by photos later. Photos work too: images use a 4:5 frame, and a missing image shows a neutral placeholder.
- The size guide holds example measurements only.
- The mock invoice is a tiny sample PDF. The real one comes from the backend.
