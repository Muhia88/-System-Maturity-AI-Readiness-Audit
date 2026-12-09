import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Infinira System Maturity & AI Readiness Audit | 90-Second Enterprise Stack Score',
  description:
    'Score your enterprise software architecture in 90 seconds across data integration, workflow automation, security governance, and AI readiness. Get peer benchmarks and a 30/60/90-day roadmap.',
  openGraph: {
    title: '72% of Growing Firms Stall at Stage 2 Integration — Score Your Stack in 90 Seconds',
    description:
      "Benchmark your company's system maturity (0–100) against industry peers, uncover your #1 operational bottleneck, and export a 1-page Executive Scorecard PDF.",
    url: 'https://infinira.org/audit',
    siteName: 'Infinira',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Infinira 90-Second System Maturity & AI Readiness Audit',
    description:
      'Answer 8 diagnostic questions to get your 0–100 Maturity Score, peer percentile, and 30/60/90-day remediation roadmap.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#060913] text-[#F8FAFC] antialiased selection:bg-[#06B6D4]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
