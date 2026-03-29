# GraniteSpecs — Setup Guide

## What You Need
- Node.js 18+ (already installed)
- A free Supabase account → supabase.com
- A Stripe account → stripe.com
- An Anthropic API key (for admin AI extraction) → console.anthropic.com

---

## Step 1: Create Your .env.local File

Copy the example file:
```
copy .env.local.example .env.local
```
Then fill in each value (instructions below).

---

## Step 2: Set Up Supabase

1. Go to supabase.com and create a new project (pick US East region for best NH latency)
2. Wait for the project to provision (~2 minutes)
3. Go to **Settings → API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`
4. Go to **SQL Editor** and run `supabase/schema.sql` (paste the entire file and click Run)
5. Then run `supabase/seed.sql` (paste the entire file and click Run)
   - This adds Manchester, Nashua, and Concord with full data

**Verify the seed worked:** Go to Table Editor → `towns` — you should see 3 rows.

---

## Step 3: Set Up Stripe

1. Go to stripe.com and create an account (or use test mode)
2. Go to **Developers → API Keys** and copy:
   - Publishable key → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - Secret key → `STRIPE_SECRET_KEY`
3. Create a Product:
   - Go to **Products → Add Product**
   - Name: "GraniteSpecs Pro"
   - Price: $19.00/month, recurring
   - Copy the **Price ID** (starts with `price_`) → `STRIPE_PRICE_ID`
4. Set up Webhook (for local testing, use Stripe CLI):
   ```
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
   Copy the webhook signing secret → `STRIPE_WEBHOOK_SECRET`

   For production: Add webhook endpoint in Stripe Dashboard pointing to:
   `https://yourdomain.com/api/stripe/webhook`
   with events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

---

## Step 4: Get Anthropic API Key

1. Go to console.anthropic.com
2. Create an API key → `ANTHROPIC_API_KEY`

---

## Step 5: Set App URL

- Local: `NEXT_PUBLIC_APP_URL=http://localhost:3000`
- Production: `NEXT_PUBLIC_APP_URL=https://yourdomain.com`

---

## Step 6: Create Your Admin Account

1. Run the app: `npm run dev`
2. Go to http://localhost:3000/auth/signup and create your account
3. Confirm your email
4. Go to Supabase → SQL Editor and run:
   ```sql
   update profiles set role = 'admin' where email = 'your@email.com';
   ```
5. Now go to http://localhost:3000/admin — you have full admin access

---

## Step 7: Run the App

```bash
npm run dev
```

Open http://localhost:3000 and tap "Start Job Lookup"

Test with: **Hillsborough County → Manchester → Sewer Line**

---

## What's Seeded and Ready to Test

| Town | County | Full Data |
|------|--------|-----------|
| Manchester | Hillsborough | Yes — moratorium alert, pipe burst restriction |
| Nashua | Hillsborough | Yes — Pennichuck water alert, night work restriction |
| Concord | Merrimack | Yes — town paving alert, State House zone warning |

All other NH towns are in the county/town selector but will show a "general NH requirements" fallback until you add their data via the admin panel.

---

## Adding More Towns

### Option A: Admin Panel (Recommended)
1. Go to /admin → AI Extract tab
2. Upload the town's spec PDF or a photo of their permit fee schedule
3. Claude AI extracts all fields automatically
4. Review and save to database

### Option B: Direct SQL
Run an INSERT into the `towns` table following the seed.sql pattern.

---

## Deploying to Production (Vercel)

```bash
npm install -g vercel
vercel
```

Set all environment variables in the Vercel dashboard under Settings → Environment Variables.

Update `NEXT_PUBLIC_APP_URL` to your production URL.
Update your Stripe webhook endpoint to your production URL.
