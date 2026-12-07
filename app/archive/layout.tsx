import localFont from "next/font/local";

/* Self-hosted so the archive can have a serif without a second next/font/google
   call, which Turbopack currently rejects beside Inter. SIL OFL, see app/fonts/OFL.txt. */
const serif = localFont({
  src: "../fonts/newsreader-latin.woff2",
  weight: "400 500",
  style: "normal",
  display: "swap",
  variable: "--font-serif",
  adjustFontFallback: false,
  fallback: ["Palatino", "Palatino Linotype", "Georgia", "serif"],
});

export default function ArchiveLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${serif.variable} bg-plaster pb-24 pt-[52px] text-ink`}>{children}</div>
  );
}
