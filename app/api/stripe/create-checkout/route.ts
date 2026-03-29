import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { createClient } from '@/lib/supabase/server';

const PRICE_IDS: Record<string, string | undefined> = {
  directory: process.env.STRIPE_PRICE_ID_DIRECTORY,
  pro:       process.env.STRIPE_PRICE_ID,
  team:      process.env.STRIPE_PRICE_ID_TEAM,
};

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { plan = 'pro' } = await request.json().catch(() => ({ plan: 'pro' }));
  const priceId = PRICE_IDS[plan] ?? process.env.STRIPE_PRICE_ID!;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    customer_email: user.email,
    metadata: { user_id: user.id, plan },
    success_url: `${appUrl}/wizard?subscribed=1`,
    cancel_url: `${appUrl}/auth/signup`,
  });

  return NextResponse.json({ url: session.url });
}
