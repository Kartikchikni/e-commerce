# NexCart E-Commerce Platform

## 🚀 A Full-Stack Premium E-Commerce Application

---

## ✨ Unique Features

| Feature | Description |
|---|---|
| 🤖 **AI Recommendations** | Personalized suggestions from browsing history |
| 🔥 **Flash Sale Timers** | Live countdown on deals with animated badges |
| 🌙 **Dark/Light Mode** | Smooth theme toggle, persisted across sessions |
| 📦 **Live Order Tracking** | Visual timeline: Placed → Packed → Shipped → Delivered |
| ❤️ **Wishlist** | Persistent wishlist across page refreshes |
| 🏷️ **Coupon Codes** | NEXCART10, WELCOME200, SAVE500, FLASH25 |
| 🔒 **Maximum Security** | Helmet, rate limiting, JWT, bcrypt, XSS/NoSQL protection |
| 💳 **Stripe Payments** | Real payment processing + webhook support |
| ⭐ **Verified Reviews** | Star ratings with verified purchase badge |
| 📊 **Admin Dashboard** | Revenue charts, top products, order management |

---

## 🔒 Security Features

- **Helmet** — Secure HTTP headers including CSP
- **Rate Limiting** — Auth: 10/15min, Global: 200/10min
- **express-mongo-sanitize** — NoSQL injection prevention
- **xss-clean** — Cross-site scripting prevention
- **hpp** — HTTP Parameter Pollution protection
- **bcryptjs** (salt rounds 12) — Password hashing
- **JWT Access Tokens** (15min) + **Refresh Tokens** (7 days)
- **Account Lockout** — 5 failed attempts = 30 min lock
- **httpOnly Cookies** — Tokens never accessible via JS
- **Input Validation** — express-validator on all auth routes
- **Stripe Webhook Verification** — HMAC signature check

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), Vanilla CSS, Recharts, Lucide React, Stripe Elements
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose
- **Payments**: Stripe
- **Auth**: JWT + Refresh Tokens + httpOnly Cookies

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongod`)
- Stripe account (for payments)

### Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your Stripe keys
npm install
npm run seed    # Seed database with sample data
npm start       # Start server on port 5000
```

### Frontend Setup

```bash
cd frontend
# Edit .env.local with your Stripe publishable key
npm install
npm run dev     # Start frontend on port 3000
```

---

## 🧪 Test Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@nexcart.com | Admin@1234 |
| Customer | rahul@test.com | Test@1234 |

### Coupon Codes
| Code | Type | Value |
|---|---|---|
| NEXCART10 | 10% off | Max ₹500 |
| WELCOME200 | ₹200 off | Min ₹999 |
| SAVE500 | ₹500 off | Min ₹5000 |
| FLASH25 | 25% off | Max ₹2000 |

### Stripe Test Card
- **Number**: 4242 4242 4242 4242
- **Expiry**: Any future date
- **CVC**: Any 3 digits

---

## 📂 Project Structure

```
e-commerce/
├── backend/           # Express API
│   ├── controllers/   # Business logic
│   ├── models/        # Mongoose schemas
│   ├── routes/        # API routes
│   ├── middleware/    # Auth, error handler
│   ├── utils/         # Token utils
│   ├── config/        # DB connection
│   ├── server.js      # Entry point + security
│   └── seed.js        # Sample data seeder
│
└── frontend/          # Next.js App
    └── src/
        ├── app/       # Pages (App Router)
        ├── components/ # UI components
        ├── context/   # State management
        └── lib/       # API client
```
