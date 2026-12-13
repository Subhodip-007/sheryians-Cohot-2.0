Short SRS: Multi-Role E-Commerce Platform
1. Rejected Project vs. This System
Rejected Project: Single role table, frontend-only role checks, client-trusted cart prices, frontend .reduce() loops for stats, and instant order creation when clicking "Pay".
This System: Backend RBAC (buyer vs. seller), database aggregation pipelines, cross-collection $lookup queries, server-recalculated carts, and webhook-verified QR payments.
2. Roles & Dashboards
Buyer (role: "buyer"): Logs in to /buyer/dashboard. Browses catalog, manages cart, pays via QR scanner, tracks orders, and views spending analytics (Overall, Monthly, Category-wise).
Seller (role: "seller"): Logs in to /seller/dashboard. Manages products and order fulfillment, and views sales analytics (Overall, Monthly, Category-wise, and Last Month's Top-Selling Product).
3. Core Features & Flows
Cart & Checkout
User adds items to cart (productId, quantity).
Server fetches live prices and checks stock from the products collection.
Clicking Pay creates a pending order/payment intent and opens a dynamic QR scanner modal.
QR Payment & Order Confirmation
User scans the QR code and pays in their UPI/payment app.
Payment gateway sends a signed webhook to the server.
Server verifies the webhook signature, checks idempotency, marks payment PAID, deducts stock atomically, and creates the order.
Frontend updates via WebSocket or polling to show Order Confirmed.
Analytics & Multi-Collection Queries
Overall, Monthly & Category Stats: Aggregation pipeline ($match + $facet) groups paid records into lifetime totals, year/month series, and category breakdowns.
Last Month's Highest-Selling Product: Filters paid orders from the previous calendar month, unwinds items, sums quantity sold per productId, sorts descending ($limit: 1), and uses $lookup to join products and users (seller details).
4. Core Collections
users: name, email, passwordHash, role (buyer | seller)
products: sellerId, title, category, price, stock
carts: buyerId, items (productId, quantity)
orders: buyerId, items (productId, sellerId, title, category, priceAtPurchase, quantity), totalAmount, paymentStatus, createdAt