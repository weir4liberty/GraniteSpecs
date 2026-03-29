import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'GraniteSpecs — NH Excavation Permit Guide',
  description:
    'Find exact permit costs, dig requirements, and contact info for NH excavation jobs. No guesswork — step-by-step button wizard.',
  keywords: 'NH excavation permits, New Hampshire dig permits, excavation contractor, DPW permit costs',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#080f1e',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-[#080f1e] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
