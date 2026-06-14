import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YOUKEN — Clinical Intelligence for India",
  description: "AI-powered clinical data normalization, medication reconciliation, drug interaction detection, and patient-controlled sharing — built for Indian healthcare.",
  keywords: ["clinical intelligence", "medication normalization", "FHIR R4", "medical OCR", "healthcare AI", "ABDM", "India"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700;900&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@400,0&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface text-on-surface font-body antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
