"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, Menu, X, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";

const NAV_LINKS = [
  { href: "/check", label: "Check" },
  { href: "/timeline", label: "Timeline", isNew: true },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close drawer on route change
  useEffect(() => { setOpen(false); }, [pathname]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-background/70 backdrop-blur-xl backdrop-saturate-150">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">

          {/* Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 font-semibold tracking-tight text-white transition-opacity hover:opacity-80"
          >
            <span className="relative flex items-center justify-center rounded-xl border border-sky-500/20 bg-sky-500/10 p-2 transition-all duration-300 group-hover:border-sky-500/35 group-hover:bg-sky-500/15">
              <ShieldCheck size={18} className="text-sky-400" strokeWidth={2} />
              <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-400" />
              </span>
            </span>
            <span className="text-[15px]">BreachTrace</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map(({ href, label, isNew }) => {
              const active = pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  className={`relative rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                    active
                      ? "text-white"
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
                  }`}
                >
                  {label}
                  {active && (
                    <span className="absolute inset-x-3 bottom-1 h-px rounded-full bg-gradient-to-r from-transparent via-sky-400 to-transparent" />
                  )}
                  {isNew && !active && (
                    <span className="ml-1.5 inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-1.5 py-px text-[9px] font-bold uppercase tracking-wider text-sky-400">
                      New
                    </span>
                  )}
                </Link>
              );
            })}
            <Link
              href="/check"
              className="ml-3 inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.2)] transition-all duration-200 hover:bg-sky-400 hover:shadow-[0_0_28px_rgba(56,189,248,0.3)]"
            >
              Run scan
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5 text-slate-300 transition-all duration-200 hover:border-white/15 hover:text-white md:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>
      </header>

      {/* ── Mobile drawer backdrop ── */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* ── Mobile drawer panel ── */}
      <div
        className={`fixed inset-x-0 top-[57px] z-40 md:hidden transition-all duration-300 ease-in-out ${
          open ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3 pointer-events-none"
        }`}
      >
        <div className="mx-3 mt-2 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a1628]/95 shadow-[0_24px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl">

          {/* Nav links */}
          <div className="p-3 space-y-1">
            {NAV_LINKS.map(({ href, label, isNew }, i) => {
              const active = pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  style={{ animationDelay: open ? `${i * 40}ms` : "0ms" }}
                  className={`drawer-link flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-200 ${
                    active
                      ? "bg-sky-500/10 text-white border border-sky-500/20"
                      : "text-slate-300 hover:bg-white/[0.04] hover:text-white border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {label}
                    {isNew && (
                      <span className="inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-1.5 py-px text-[9px] font-bold uppercase tracking-wider text-sky-400">
                        New
                      </span>
                    )}
                  </div>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />}
                </Link>
              );
            })}
          </div>

          {/* Divider */}
          <div className="mx-4 h-px bg-white/[0.05]" />

          {/* CTA */}
          <div className="p-3">
            <Link
              href="/check"
              className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.2)] transition-all duration-200 hover:bg-sky-400 active:scale-[0.98]"
            >
              Run a scan
              <ArrowRight size={15} />
            </Link>
          </div>

          {/* Footer hint */}
          <div className="px-4 pb-4 pt-1 text-center">
            <p className="text-[11px] text-slate-600">
              Privacy-first · No plain-text data stored
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes drawerLinkIn {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .drawer-link {
          opacity: 0;
          animation: drawerLinkIn 0.25s ease forwards;
        }
      `}</style>
    </>
  );
}