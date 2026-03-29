'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

const PLANS = [
  {
    id: 'directory',
    name: 'Directory',
    price: '$9.99',
    period: '/mo',
    description: 'Town contact lookup',
    features: [
      'Full NH town directory',
      'DPW & inspector contacts',
      'Phone, email & website',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$19',
    period: '/mo',
    description: 'Full job spec lookup',
    features: [
      'Everything in Directory',
      'Permit fees & cutback specs',
      'PDF download & sharing',
      'Moratorium alerts',
      'Job history saved',
    ],
    highlight: true,
  },
  {
    id: 'team',
    name: 'Team',
    price: '$99',
    period: '/mo',
    description: 'Up to 10 users',
    features: [
      'Everything in Pro',
      'Up to 10 team members',
      'Shared job history',
      'Priority support',
    ],
  },
];

export default function SignupPage() {
  const [selectedPlan, setSelectedPlan] = useState('pro');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setCheckEmail(true);
    }
  }

  async function handleCheckout() {
    const res = await fetch('/api/stripe/create-checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: selectedPlan }),
    });
    const { url } = await res.json();
    if (url) window.location.href = url;
  }

  const plan = PLANS.find(p => p.id === selectedPlan)!;

  if (checkEmail) {
    return (
      <div className="min-h-screen flex flex-col bg-[#080f1e]">
        <header className="bg-slate-900 border-b border-slate-800 px-4 py-3">
          <Link href="/">
            <img src="/logo.png" alt="GraniteSpecs" className="h-12 w-auto bg-white rounded-lg px-2 py-1" />
          </Link>
        </header>
        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-sm text-center">
            <div className="text-5xl mb-4">📧</div>
            <h1 className="text-2xl font-bold mb-3">Check Your Email</h1>
            <p className="text-slate-400 mb-8 leading-relaxed">
              We sent a confirmation link to <strong className="text-slate-200">{email}</strong>.
              Click it to activate your account, then subscribe below.
            </p>
            <button
              onClick={handleCheckout}
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold text-lg py-4 rounded-2xl transition-colors min-h-[64px] mb-4"
            >
              Subscribe — {plan.price}{plan.period}
            </button>
            <p className="text-slate-500 text-xs">Cancel anytime · Secure payment via Stripe</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#080f1e]">
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3">
        <Link href="/">
          <img src="/logo.png" alt="GraniteSpecs" className="h-12 w-auto bg-white rounded-lg px-2 py-1" />
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl">
          <h1 className="text-2xl font-bold mb-2 text-center">Create Account</h1>
          <p className="text-slate-400 text-sm text-center mb-8">Choose a plan to get started</p>

          {/* Plan selector */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
            {PLANS.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPlan(p.id)}
                className={`text-left rounded-2xl p-4 border-2 transition-all ${
                  selectedPlan === p.id
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="font-bold text-slate-100">{p.name}</span>
                    {p.highlight && (
                      <span className="ml-2 text-xs bg-amber-500 text-slate-900 font-bold px-2 py-0.5 rounded-full">Popular</span>
                    )}
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                    selectedPlan === p.id ? 'border-amber-500 bg-amber-500' : 'border-slate-600'
                  }`}>
                    {selectedPlan === p.id && <div className="w-2 h-2 rounded-full bg-slate-900" />}
                  </div>
                </div>
                <div className="mb-2">
                  <span className={`text-2xl font-black ${selectedPlan === p.id ? 'text-amber-400' : 'text-slate-200'}`}>{p.price}</span>
                  <span className="text-slate-500 text-sm">{p.period}</span>
                </div>
                <p className="text-slate-400 text-xs mb-3">{p.description}</p>
                <ul className="space-y-1">
                  {p.features.map((f) => (
                    <li key={f} className="text-xs text-slate-300 flex items-start gap-1.5">
                      <span className="text-amber-500 mt-0.5 shrink-0">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>

          {/* Account form */}
          <div className="max-w-sm mx-auto">
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="you@company.com"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="Min 8 characters"
                />
              </div>

              {error && (
                <div className="bg-red-900/40 border border-red-700 rounded-xl px-4 py-3 text-red-300 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-900 font-bold text-lg py-4 rounded-2xl transition-colors min-h-[64px]"
              >
                {loading ? 'Creating account...' : `Continue with ${plan.name} — ${plan.price}${plan.period}`}
              </button>
            </form>

            <p className="text-center text-slate-400 text-sm mt-6">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-amber-400 hover:text-amber-300 font-semibold">
                Log in
              </Link>
            </p>
            <p className="text-center text-slate-500 text-xs mt-4">
              Free for 3 towns with no account · Cancel anytime
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
