'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Cpu, Menu, X } from 'lucide-react';

interface NavbarProps {
  onBookDemo: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: 'https://infinira.org/', external: true, active: false },
  { label: 'Services', href: 'https://infinira.org/#services', external: true, active: false },
  { label: 'ROI Simulator', href: 'https://infinira.org/roi', external: true, active: false },
  { label: 'Live Sandbox', href: 'https://infinira.org/sandbox', external: true, active: false },
  { label: 'System Audit', href: '/audit', external: false, active: true },
];

export default function Navbar({ onBookDemo }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E293B] bg-[#060913]/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          href="/audit"
          className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] rounded"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded border border-[#06B6D4]/50 bg-[#0B1120] text-[#06B6D4]">
            <Cpu className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>Infinira</span>
        </Link>

        {/* Zone 2: Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_LINKS.map((item) =>
            item.external ? (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="relative py-1 text-[#94A3B8] transition-colors duration-150 hover:text-[#F8FAFC] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] rounded"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className="relative py-1 text-[#06B6D4] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] rounded"
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#06B6D4]"
                />
              </Link>
            )
          )}
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookDemo}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#06B6D4] px-4 py-2 text-xs font-semibold text-[#060913] transition-colors duration-150 hover:bg-[#22D3EE] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
          >
            Book Demo
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#1E293B] bg-[#0B1120] text-[#F8FAFC] hover:border-[#06B6D4] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#1E293B] bg-[#0B1120] px-4 py-4 md:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-2">
            {NAV_LINKS.map((item) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2.5 text-sm font-medium text-[#94A3B8] hover:bg-[#0F172A] hover:text-[#F8FAFC] transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md bg-[#0F172A] px-3 py-2.5 text-sm font-medium text-[#06B6D4]"
                >
                  {item.label}
                </Link>
              )
            )}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onBookDemo();
              }}
              className="mt-2 w-full rounded-lg bg-[#06B6D4] px-4 py-2.5 text-sm font-semibold text-[#060913] hover:bg-[#22D3EE] transition-colors cursor-pointer"
            >
              Book Demo
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
