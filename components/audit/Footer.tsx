import React from 'react';
import { Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#1E293B] bg-[#060913] py-8 print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="font-display text-sm font-semibold text-[#F8FAFC]">
            Infinira{' '}
            <span className="font-normal text-[#64748B]" aria-hidden="true">
              ·
            </span>{' '}
            <span className="font-normal text-[#94A3B8]">
              The Infinite Era — Digitalizing Systems. Innervating Worlds.
            </span>
          </p>
          <p className="text-xs text-[#64748B]">
            © {new Date().getFullYear()} Infinira. Enterprise System Architecture &amp; AI Readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#94A3B8]">
          <a
            href="https://infinira.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap"
          >
            infinira.org
          </a>
          <a
            href="mailto:hello@infinira.org"
            className="inline-flex items-center gap-1.5 text-[#06B6D4] hover:text-[#22D3EE] transition-colors whitespace-nowrap"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>hello@infinira.org</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
