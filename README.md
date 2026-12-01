# CraftCart – Handmade Products Marketplace

A beginner-friendly full-stack Semester 5 React and Node.js lab project. It demonstrates React components and state, React Router, Axios, Node.js, Express, REST APIs, MongoDB with Mongoose, JWT authentication, bcrypt password hashing, role-based access, CRUD, search/filter/sort, cart, wishlist, checkout simulation, order history and an admin dashboard.

> **Demo data is fictional.** The five sample artists and their products are invented demonstration accounts, not real people or businesses.

## 1. Software required

- Node.js 18 or newer (LTS recommended)
- npm (included with Node.js)
- MongoDB Community Server running locally, or a MongoDB Atlas database
- Visual Studio Code
- A modern browser

## 2. Open the project

1. Extract `CraftCart.zip`.
2. Open the extracted `CraftCart` folder in VS Code.
3. Open a terminal in VS Code (`Terminal → New Terminal`).

## 3. Configure the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set your own values:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/craftcart
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, replace `MONGODB_URI` with your own Atlas connection string. Do not share or commit your `.env` file. MongoDB must be running and configured before database features will work.

## 4. Seed fictional demo data

From the `backend` directory:

```bash
npm run seed
```

This creates five fictional artist accounts and three products per artist, plus one administrator account. Seeding clears existing CraftCart demo users, products, categories, carts and orders in the configured database before inserting the demo data. **Use a dedicated development database.**

### Demo login credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@craftcart.demo | Admin123! |
| Artist – Ananya | ananya@craftcart.demo | Artist123! |
| Artist – Meera | meera@craftcart.demo | Artist123! |
| Artist – Riya | riya@craftcart.demo | Artist123! |
| Artist – Kavya | kavya@craftcart.demo | Artist123! |
| Artist – Nisha | nisha@craftcart.demo | Artist123! |
| Customer | customer@craftcart.demo | Customer123! |

These are development-only credentials. Change them before any real deployment.

## 5. Start the backend

In the `backend` terminal:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Visit `http://localhost:5000/api/health` to check server status.

## 6. Start the frontend

Open a second terminal in VS Code:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`).

## 7. Main features

- Registration, login and logout using JWT
- bcrypt password hashing
- Customer, artist and admin roles with backend authorization
- View/edit profile and change password
- Artist public portfolio pages and product galleries
- Product creation, editing and deletion (artist owns product)
- Product search, category filter and price sorting
- Wishlist add/remove
- User-specific shopping cart and quantity changes
- Simulated checkout (no payment details or gateway)
- Order history and order status display
- Admin dashboard with user/product/order management
- Responsive warm cream, terracotta and brown interface
- Fictional seed data: five artists and at least three products per artist

## 8. API overview

- `/api/auth` – register, login, current user
- `/api/users` – profile, password, wishlist
- `/api/products` – product listing, details and artist CRUD
- `/api/artists` – public artist directory and portfolios
- `/api/cart` – current user's cart
- `/api/orders` – checkout and order history
- `/api/admin` – admin overview, users, products and order status

## 9. Testing checklist

1. Confirm backend health endpoint responds.
2. Register a customer or sign in with the demo customer.
3. Search products, select a category and sort by price.
4. Open an artist portfolio and one product detail.
5. Add a product to wishlist and cart; change quantity.
6. Checkout using a delivery address (no payment information is requested).
7. View order history.
8. Sign in as an artist and add/edit/delete one of that artist's products.
9. Sign in as admin and inspect the dashboard and order management.

## 10. Image notes

Demo product photos use Unsplash image URLs with the `images.unsplash.com` image host. A local visual fallback is shown if a remote image fails. Internet access is needed to load remote photos. Replace image URLs with photos you have permission to use and follow the relevant provider licensing and attribution terms.

## 11. Important project limitations

- This is an educational demonstration, not a production-ready commerce service.
- Checkout records an order but does not process payments.
- Image upload is not implemented; artists enter image URLs.
- Social media links are optional profile text fields; no social login is implemented.
- Order status updates are limited to the permitted workflow in the API.
- No email/SMS notifications, delivery partner integration or real-time chat.
- Backend API and frontend production build can be checked locally, but database-backed end-to-end testing requires you to configure and run your own MongoDB instance.

## 12. Troubleshooting

- **MongoDB connection error:** Check that MongoDB is running and `MONGODB_URI` in `backend/.env` is correct.
- **401 / token error:** Log out and log in again.
- **Port already in use:** Change `PORT` in backend `.env`, then update `VITE_API_URL` in `frontend/.env` if needed.
- **Photos not loading:** Check internet access or replace the photo URL; fallback images will appear.
