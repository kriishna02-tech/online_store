# Greyscale — Full-Stack Clothing Store

A complete, working clothing e-commerce site: browse products, add to cart, check out
with a delivery address (Cash on Delivery / UPI-on-delivery), and manage everything
through an admin dashboard. Built as a portfolio-ready reference project.

**Stack:** Node.js + Express (backend API) · React + Vite + Tailwind (frontend) · JSON-file storage (zero-config, no database server to install)

> Note: this is an original build with its own branding ("Greyscale"), not a copy of any
> real store's design, photos, or copy. Swap the name, colors, and product images for your own.

---

## 0. Fastest way to start (Windows)

1. Make sure Node.js is installed: https://nodejs.org (download the LTS version, install it,
   then **restart your computer once** so the `npm` command is available everywhere).
2. Double-click **`START_HERE.bat`** in this folder.
3. Two black terminal windows will open and install/start everything automatically.
4. Once they say the servers are running, open **http://localhost:5173** in your browser.

Keep both black windows open while you use the site — closing them stops the servers.

---

## 1. Project structure

```
veltrixx-store/
├── backend/          Express API (auth, products, orders)
│   ├── server.js
│   ├── db.js          tiny JSON-file datastore
│   ├── seed.js         seeds sample products + an admin account
│   ├── routes/
│   └── data/           auto-created: users.json, products.json, orders.json
└── frontend/          React app (storefront + admin panel)
    └── src/
        ├── pages/       Home, Shop, ProductDetail, Cart, Checkout, Login, Register, MyOrders, Admin
        ├── context/      AuthContext, CartContext
        ├── components/
        └── api/          client.js — talks to the backend
```

## 2. Run it locally

You need **Node.js 18+** installed.

### Backend

```bash
cd backend
npm install
npm run seed     # creates sample products + admin login (only needs running once)
npm start        # runs on http://localhost:4000
```

### Frontend (in a second terminal)

```bash
cd frontend
npm install
npm run dev      # runs on http://localhost:5173
```

Open **http://localhost:5173** in your browser. The frontend is pre-configured
(`frontend/.env`) to talk to the backend at `http://localhost:4000/api`.

## 3. Logging in

- **Customer:** click "Log in" → "Sign up" to create a new account, then shop normally.
- **Admin (pre-seeded):**
  - Email: `admin@store.local`
  - Password: `Admin@123`
  - After logging in, click "Admin" in the top nav to manage products and orders.

Change this password before deploying anywhere public — see section 5.

## 4. What's included

**Customer-facing:**
- Home page, category browsing (Men/Women/Unisex), search
- Product detail with size/color selection and stock-aware "Add to cart" / "Buy now"
- Cart with quantity editing
- Checkout collecting delivery address + phone, COD or UPI-on-delivery
- Order history with live status (placed → confirmed → shipped → delivered)

**Admin dashboard (`/admin`):**
- View every order, see items/address/phone, update order status
- Add, edit, delete products (name, price, MRP/discount, sizes, colors, stock, image)

**Backend API:** JWT-based auth, bcrypt password hashing, stock decremented on order,
input validation with clear error messages on every route.

## 5. Before you go live (important)

This ships with sensible dev defaults that you must change for any real deployment:

1. In `backend/.env` (copy from `.env.example`), set a long random `JWT_SECRET`.
2. Log in as admin and change the password, or edit `backend/seed.js` before first seeding.
3. Swap the JSON-file store (`backend/db.js`) for a real database (Postgres/MongoDB) if you
   expect concurrent traffic — the JSON approach is fine for a college project or low-traffic
   store but isn't built for high concurrency.
4. Add real payment gateway integration (Razorpay/Stripe) in `backend/routes/orders.js` if you
   want to accept online payments instead of COD only.
5. Replace the Unsplash placeholder images in `backend/seed.js` with your own product photos.
6. Set `VITE_API_URL` in `frontend/.env` to your deployed backend URL before building for production.

## 6. Rebranding

Everything under the brand name "Greyscale" lives in a few obvious spots:
- `frontend/src/components/Navbar.jsx` (logo text)
- `frontend/src/components/Footer.jsx`
- `frontend/tailwind.config.js` (color tokens: `paper`, `ink`, `olive`, `brass`, `wine`, `stone`)
- `frontend/index.html` (page title)

Change the colors and name there and the whole site follows.
