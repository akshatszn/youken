"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const appLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/sessions", label: "Sessions" },
  { href: "/patients", label: "Patients" },
  { href: "/analytics", label: "Analytics" },
  { href: "/reconcile", label: "Reconcile" },
  { href: "/chat", label: "AI Chat" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isLanding = pathname === "/";

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <header
      className={clsx(
        "fixed top-0 left-0 w-full z-50 transition-all duration-300",
        scrolled || !isLanding
          ? "bg-white/80 backdrop-blur-xl border-b border-outline-variant/30 shadow-sm py-3"
          : "bg-transparent py-5"
      )}
    >
      <nav className="flex justify-between items-center px-6 md:px-12 max-w-[1440px] mx-auto">
        {/* Logo */}
        <Link href="/" className="font-display font-black text-xl tracking-tight text-primary">
          YOUKEN
        </Link>

        {/* App nav (non-landing) */}
        {!isLanding && (
          <div className="hidden lg:flex items-center gap-1">
            {appLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={clsx(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  pathname === l.href
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant hover:text-secondary hover:bg-surface-container-low"
                )}
              >
                {l.label}
              </Link>
            ))}
          </div>
        )}

        {/* Landing nav */}
        {isLanding && (
          <div className="hidden md:flex items-center gap-8">
            {["Platform", "Normalization", "Compliance", "Architecture"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-sm font-medium text-on-surface-variant hover:text-secondary transition-colors"
              >
                {item}
              </a>
            ))}
          </div>
        )}

        {/* Right CTA */}
        <div className="hidden md:flex items-center gap-3">
          {isLanding ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-on-surface-variant hover:text-secondary transition-colors"
              >
                Login
              </Link>
              <a
                href="#request-access"
                className="bg-primary-container text-on-primary px-5 py-2 rounded-full text-sm font-semibold font-display hover:opacity-80 transition-all"
              >
                Get Started
              </a>
            </>
          ) : (
            <Link
              href="/dashboard"
              className="btn-secondary text-sm py-2 px-4"
            >
              Upload Document
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-on-surface p-2"
          onClick={() => setOpen(!open)}
        >
          <span className="material-symbols-outlined">{open ? "close" : "menu"}</span>
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-t border-outline-variant/20 px-6 py-4 flex flex-col gap-1">
          {isLanding ? (
            <>
              <Link href="/dashboard" onClick={() => setOpen(false)} className="py-2.5 text-sm text-on-surface-variant">Dashboard</Link>
              <a href="#request-access" onClick={() => setOpen(false)} className="mt-2 btn-primary text-sm py-3 text-center justify-center">Get Started</a>
            </>
          ) : (
            <>
              {appLinks.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
                  className={clsx("py-2.5 px-3 rounded-lg text-sm font-medium",
                    pathname === l.href ? "bg-primary text-on-primary" : "text-on-surface-variant"
                  )}>
                  {l.label}
                </Link>
              ))}
            </>
          )}
        </div>
      )}
    </header>
  );
}
