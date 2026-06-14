import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-surface-container-lowest border-t border-surface-variant py-16">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="text-left">
          <div className="font-display font-black text-xl text-primary mb-2">YOUKEN</div>
          <p className="font-mono-code text-[11px] text-on-surface-variant/60 uppercase tracking-widest">
            © 2026 YOUKEN AI. Clinical Intelligence for India.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-8">
          {["Privacy Policy", "DPDP Compliance", "FHIR R4 Docs", "API Status", "Support"].map((item) => (
            <a key={item} href="#" className="font-mono-code text-[11px] uppercase tracking-widest text-on-surface-variant/60 hover:text-secondary transition-colors">
              {item}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
