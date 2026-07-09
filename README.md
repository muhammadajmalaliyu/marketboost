# MarketBoost 🌿

**Microfinance platform for Nigerian market traders.**  
Soft loans. Daily repayment. Community trust.

---

## What's Inside

```
marketboost/
├── server/          ← Node.js + Express + MongoDB backend
│   ├── models/      ← Trader, Loan, Admin (Mongoose)
│   ├── routes/      ← auth, admin, trader
│   ├── middleware/  ← JWT auth guard
│   └── index.js    ← Entry point
│
├── client/          ← React frontend
│   └── src/
│       ├── pages/
│       │   ├── public/   ← Home, Register, Verify (anyone)
│       │   ├── trader/   ← Login, Dashboard (traders)
│       │   └── admin/    ← Login, Dashboard, Traders, Loans, Collection
│       ├── components/   ← Shared UI components
│       ├── context/      ← AuthContext (JWT state)
│       └── utils/        ← Axios instance
│
├── render.yaml      ← Render.com backend deploy config
└── vercel.json      ← Vercel frontend deploy config
```

---

## How the App Works

### Public Users (anyone visiting the site)
- See the marketing homepage
- Register as a trader (name, phone, PIN, market details)
- Verify phone via OTP (SMS via Twilio)
- After admin approves → they can sign in and track their loan

### Traders (after login)
- See their active loan balance, daily repayment, progress
- View full payment history (every ₦1,000 you collect shows up here)
- View all past loan cycles
- Check their profile

### Admin (you — Ajmal)
- See full dashboard: capital out, profit, today's collection
- Review and approve/reject pending trader applications
- Manually add traders (for people you onboard directly)
- Give loans to approved traders
- Record daily payments (one by one or bulk "Mark All")
- View today's collection sheet with addresses and phone numbers
- Suspend or reinstate traders

---

## Step 1 — Set Up MongoDB Atlas (Free)

1. Go to **https://cloud.mongodb.com** and create a free account
2. Create a free cluster (M0 — free forever)
3. Create a database user (username + password)
4. Under **Network Access** → Add IP Address → Allow from anywhere (`0.0.0.0/0`)
5. Click **Connect** → **Connect your application** → copy the connection string
6. It looks like: `mongodb+srv://ajmal:yourpassword@cluster0.xxxxx.mongodb.net/marketboost`

---

## Step 2 — Run Locally (Development)

### Backend
```bash
cd server
cp .env.example .env
# Edit .env and fill in your MongoDB URI and other values
npm install
npm run dev
# Server runs on http://localhost:5000
```

### Create Your First Admin Account
After the server is running, make a POST request (use Postman or Thunder Client):

```
POST http://localhost:5000/api/auth/admin/setup
Content-Type: application/json

{
  "name": "Ajmal",
  "email": "ajmal@marketboost.ng",
  "password": "YourStrongPassword123",
  "setupKey": "marketboost_admin_2024"
}
```
This only works once. After that, the setup endpoint is locked.

### Frontend
```bash
cd client
cp .env.example .env
# .env should contain: REACT_APP_API_URL=http://localhost:5000/api
npm install
npm start
# Opens at http://localhost:3000
```

---

## Step 3 — Deploy Backend to Render (Free)

1. Push your code to GitHub (server folder or whole repo)
2. Go to **https://render.com** → New → Web Service
3. Connect your GitHub repo
4. Settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node
5. Add Environment Variables (in Render dashboard):
   ```
   NODE_ENV=production
   MONGODB_URI=your_mongodb_atlas_uri
   JWT_SECRET=any_long_random_string_here
   JWT_EXPIRES_IN=7d
   CLIENT_URL=https://your-vercel-url.vercel.app
   ADMIN_SETUP_KEY=marketboost_admin_2024
   TWILIO_ACCOUNT_SID=ACxxxxxxx   (optional for now)
   TWILIO_AUTH_TOKEN=xxxxxxx       (optional for now)
   TWILIO_PHONE_NUMBER=+1xxxxxxx   (optional for now)
   ```
6. Deploy → copy your Render URL (e.g. `https://marketboost-api.onrender.com`)

> **Note on OTP without Twilio:** In development or if Twilio is not set up, OTPs print to the server console log. You can see them in Render's log dashboard and share them manually with traders for now.

---

## Step 4 — Deploy Frontend to Vercel (Free)

1. Go to **https://vercel.com** → Import project from GitHub
2. Set **Root Directory** to `client`
3. Add Environment Variable:
   ```
   REACT_APP_API_URL=https://your-render-url.onrender.com/api
   ```
4. Deploy → you get a URL like `https://marketboost.vercel.app`

5. Go back to Render → update `CLIENT_URL` to your Vercel URL → redeploy

---

## Step 5 — Create Your Admin Account in Production

Once both are live, make this request once (use Postman):
```
POST https://your-render-url.onrender.com/api/auth/admin/setup
{
  "name": "Ajmal",
  "email": "your-email@example.com",
  "password": "YourStrongPassword",
  "setupKey": "marketboost_admin_2024"
}
```
Then go to `https://your-vercel-url.vercel.app/admin/login` and sign in.

---

## Admin Routes (Quick Reference)

| Route | What it does |
|---|---|
| `/admin/login` | Admin sign in |
| `/admin` | Dashboard — stats and overview |
| `/admin/collection` | Today's collection sheet |
| `/admin/traders` | All traders list |
| `/admin/traders/:id` | Trader detail — approve, give loan, record payment |
| `/admin/loans` | All loans overview |

## Trader Routes

| Route | What it does |
|---|---|
| `/` | Public homepage |
| `/register` | Trader self-registration |
| `/verify` | OTP phone verification |
| `/login` | Trader sign in (phone + PIN) |
| `/my-account` | Trader dashboard (loan status, payment history) |

---

## API Endpoints (Summary)

### Auth
```
POST /api/auth/admin/setup       One-time admin creation
POST /api/auth/admin/login       Admin login
POST /api/auth/trader/register   Trader registers
POST /api/auth/trader/verify-otp Verify phone OTP
POST /api/auth/trader/login      Trader login (phone + PIN)
POST /api/auth/trader/resend-otp Resend OTP
```

### Admin (requires admin JWT)
```
GET  /api/admin/dashboard           Stats overview
GET  /api/admin/traders             List all traders
POST /api/admin/traders             Add trader manually
GET  /api/admin/traders/:id         Trader detail + loans
PATCH /api/admin/traders/:id/status Approve/suspend
POST /api/admin/loans               Create loan
POST /api/admin/loans/:id/payment   Record payment
POST /api/admin/loans/bulk-payment  Mark all paid today
GET  /api/admin/collection/today    Today's sheet
```

### Trader (requires trader JWT)
```
GET   /api/trader/me       Profile + active loan
GET   /api/trader/loan     Active loan detail
GET   /api/trader/loans    Full loan history
PATCH /api/trader/profile  Update address/market
```

---

## Loan Logic

- **Principal:** ₦20,000 (configurable per trader)
- **Interest:** 25% flat → Total repay = ₦25,000
- **Daily repayment:** ₦1,000
- **Cycle:** ~25 days
- **Auto-completes:** When totalPaid >= totalRepay, loan status becomes `completed`
- **New loan:** Only one active loan per trader at a time. After completion, admin issues next cycle.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT (JSON Web Tokens) + bcrypt |
| SMS OTP | Twilio (optional, logs to console in dev) |
| Hosting (API) | Render.com (free tier) |
| Hosting (UI) | Vercel (free tier) |

---

## Custom Domain (Optional — Later)

Once you buy `marketboost.com.ng`:
1. In Vercel → Domains → add `marketboost.com.ng`
2. Update your domain's DNS to point to Vercel
3. Update `CLIENT_URL` in Render to match

---

Built by **AudioArtsAfrica / Wida Technologies** for MarketBoost 🇳🇬
