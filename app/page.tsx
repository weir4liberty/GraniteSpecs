import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex-1 flex flex-col">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <img src="/logo.png" alt="GraniteSpecs" className="h-12 w-auto bg-white rounded-lg px-2 py-1" />
        <nav className="flex items-center gap-3">
          <Link
            href="/auth/login"
            className="text-slate-400 hover:text-slate-100 text-sm transition-colors"
          >
            Log In
          </Link>
          <Link
            href="/auth/signup"
            className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold text-sm px-4 py-2 rounded-lg transition-colors"
          >
            Sign Up
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="max-w-2xl w-full">
          <img src="/logo.png" alt="GraniteSpecs" className="h-28 w-auto mx-auto mb-6 bg-white rounded-2xl px-3 py-2 drop-shadow-xl" />

          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 rounded-full px-4 py-1.5 text-amber-400 text-sm font-medium mb-6">
            Built for NH Excavation Contractors
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
            Stop Guessing on{' '}
            <span className="text-amber-400">Permit Costs</span>
          </h1>
          <p className="text-lg text-slate-400 mb-10 leading-relaxed">
            Get permit fees, cutback specs, inspector contacts, and moratorium
            status for any NH town — in under 2 minutes. No phone calls. No typing.
            Just tap.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/wizard"
              className="inline-flex items-center justify-center gap-3 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-900 font-bold text-xl px-10 py-5 rounded-2xl transition-colors shadow-lg shadow-amber-500/20"
            >
              Start Job Lookup
              <span className="text-2xl">→</span>
            </Link>
            <Link
              href="/directory"
              className="inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-base px-7 py-4 rounded-2xl transition-colors"
            >
              Town Directory
              <span>📋</span>
            </Link>
          </div>

          <p className="text-slate-500 text-sm mt-4">
            Free for 3 towns · $19/mo for unlimited access
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="bg-slate-900/50 border-t border-slate-800 px-4 py-12">
        <div className="max-w-4xl mx-auto grid sm:grid-cols-3 gap-6">
          {[
            {
              icon: '⚡',
              title: 'Instant Results',
              desc: 'Tap a few buttons. Get permit costs, specs, and contacts... no typing required.',
            },
            {
              icon: '📐',
              title: 'Road Opening Specs',
              desc: 'Cutback requirements, saw cut rules, base and surface course specs — everything the DPW expects before they sign off on your restoration.',
            },
            {
              icon: '✅',
              title: 'Always Up to Date',
              desc: 'Specs change. Fees change. Our data is sourced directly from town documents and verified regularly so you\'re never bidding off old info.',
            },
          ].map((f) => (
            <div key={f.title} className="bg-slate-800 rounded-xl p-5">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-base mb-1">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 px-4 py-4 text-center text-slate-600 text-xs">
        © {new Date().getFullYear()} GraniteSpecs · NH Excavation Permit Reference Tool
      </footer>
    </main>
  );
}
