"use client";

import Link from "next/link";
import { useState } from "react";

export default function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white font-bold text-lg">
              SL
            </div>
            <div className="hidden sm:block">
              <div className="font-semibold text-foreground">Salone DRMS</div>
              <div className="text-xs text-foreground-muted">Disaster Response Management</div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/"
              className="px-4 py-2 text-sm font-medium text-foreground-muted hover:text-foreground hover:bg-background-secondary rounded-lg transition-colors"
            >
              Home
            </Link>
            <Link
              href="/situation"
              className="px-4 py-2 text-sm font-medium text-foreground-muted hover:text-foreground hover:bg-background-secondary rounded-lg transition-colors"
            >
              Current Situation
            </Link>
            <Link
              href="/about"
              className="px-4 py-2 text-sm font-medium text-foreground-muted hover:text-foreground hover:bg-background-secondary rounded-lg transition-colors"
            >
              About
            </Link>
            <Link
              href="/contact"
              className="px-4 py-2 text-sm font-medium text-foreground-muted hover:text-foreground hover:bg-background-secondary rounded-lg transition-colors"
            >
              Contact
            </Link>
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/report"
              className="inline-flex items-center gap-2 rounded-lg bg-danger px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-700 transition-colors"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Report Incident
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background-secondary transition-colors"
            >
              Agency Login
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-foreground-muted hover:bg-background-secondary hover:text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <span className="sr-only">Open main menu</span>
            {mobileMenuOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-white">
          <div className="space-y-1 px-4 py-3">
            <Link
              href="/"
              className="block px-3 py-2 text-base font-medium text-foreground hover:bg-background-secondary rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/situation"
              className="block px-3 py-2 text-base font-medium text-foreground hover:bg-background-secondary rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              Current Situation
            </Link>
            <Link
              href="/about"
              className="block px-3 py-2 text-base font-medium text-foreground hover:bg-background-secondary rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              About
            </Link>
            <Link
              href="/contact"
              className="block px-3 py-2 text-base font-medium text-foreground hover:bg-background-secondary rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              Contact
            </Link>
          </div>
          <div className="border-t border-border px-4 py-3 space-y-2">
            <Link
              href="/report"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-danger px-4 py-2.5 text-sm font-semibold text-white"
              onClick={() => setMobileMenuOpen(false)}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Report Incident
            </Link>
            <Link
              href="/login"
              className="flex w-full items-center justify-center rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground"
              onClick={() => setMobileMenuOpen(false)}
            >
              Agency Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

