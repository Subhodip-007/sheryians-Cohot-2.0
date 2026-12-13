# What We Are Building

* **Multi-Role E-Commerce System (RBAC):**
  * **Buyer Portal:** Login redirects to `/buyer/dashboard` to browse products, manage a persistent cart, pay via QR scan, track deliveries, and view personal spending breakdowns (**Overall**, **Monthly**, and **Category-wise**).
  * **Seller Portal:** Login redirects to `/seller/dashboard` to list products, manage inventory, fulfill orders, and track earnings (**Overall**, **Monthly**, **Category-wise**, and **Last Month's Top-Selling Product**).
* **Server-Validated Cart Engine:**
  * Stores only product IDs and quantities in the cart; the server always fetches live prices and checks real-time stock from the database before checkout.
* **Real-Time QR Payment & Webhook Verification:**
  * Clicking **Pay** generates a dynamic QR code modal linked to a `PENDING` payment intent.
  * After the user scans and pays, the payment gateway sends an encrypted server-to-server webhook.
  * The server verifies the cryptographic signature, deducts stock atomically, confirms the order (`PAID`), and updates the user's screen automatically.
* **Database Aggregation & Multi-Collection Analytics:**
  * Uses single-query aggregation pipelines (`$facet`, `$group`, `$unwind`) to compute overall, monthly, and category financials directly inside the database.
  * Joins `orders`, `products`, and `users` collections via `$lookup` to calculate last month's highest-selling product and its seller details.

---

# Key Differences: Typical Rejected Project vs. Our System

* **Authentication & Security:**
  * **Rejected:** Single user table with frontend-only button hiding (`isAdmin`).
  * **Ours:** Strict backend role-based middleware (`buyer` vs. `seller`) enforced on every API route.
* **Cart & Pricing Trust:**
  * **Rejected:** Trusts prices and totals sent directly from frontend `localStorage` or browser state.
  * **Ours:** Zero-trust backend recalculates all prices and verifies stock availability directly against the database.
* **Payment Flow:**
  * **Rejected:** Clicking "Pay" immediately calls a `POST /order` API and marks the order as paid without real verification.
  * **Ours:** Asynchronous QR payment intent + cryptographic webhook verification + idempotency checks to prevent fake or duplicate orders.
* **Analytics & Data Processing:**
  * **Rejected:** Downloads all database orders to the frontend and uses JavaScript `.filter()` and `.reduce()` loops.
  * **Ours:** Offloads grouping, date filtering, and multi-collection joins (`$lookup`) to optimized database aggregation pipelines.



- TODAY WE will implemente a featuer  TWO TYPE OF USER 

if seller login -- seller dashboard 
if buyer then normal home page

# install package
- npm i -D typescript tsx 
- npm i express mongoose dotenv jsonwebtoken cookie-parser
- npm i -D @types/express @types/mongoose @types/node

- npx tsc --init

change route dir in tsconfig.json

set type module 
dev - tsx match server.ts

src folder -- app.ts 

server.ts 

config.ts
database.ts
model - user model - fullname, email , password ,contact , role - enum["buyer","seller],
default:"buyer"

regiser login route controller and integrate frontend we will user google oauth
 express-validator

# SO THERE IS A CHANGE THE PROJECT IS TOO BIG SO WE WIL GO WITH JS INSTED OF TS 