import { Link } from "@tanstack/react-router";
import { FACTS } from "@/lib/facts";
import { INK } from "@/lib/logo-paths";

// 404: an empty cup. Only the pearls are left.
export function NotFound() {
  return (
    <section className="relative overflow-hidden bg-jasmine">
      <div className="leaf-tile absolute inset-0" />
      <div className="wrap relative grid items-center gap-10 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
        <div>
          <p className="kicker text-moss">Error 404</p>
          <h1 className="mt-4 text-[64px] md:text-[110px]">This cup is <span className="text-moss">empty.</span></h1>
          <p className="mt-5 max-w-[44ch] text-[18px] text-sub">The page you were looking for isn't here. The tea is still fresh on the homepage, or email us at <a href={`mailto:${FACTS.email}`} className="ulink text-ink">{FACTS.email}</a>.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/" className="btn btn-ink">Back to the homepage</Link>
            <a href="/#visit" className="btn btn-line">Find a store</a>
          </div>
        </div>
        <svg viewBox="0 0 200 260" className="mx-auto h-auto w-full max-w-[300px]" aria-hidden="true">
          <ellipse cx="100" cy="250" rx="62" ry="7" fill="rgba(35,24,21,.12)" />
          <path d="M28 40h144l-16 204H44z" fill="rgba(255,255,255,.6)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M40 232h120l-2 12H42z" fill="#E2D2B4" opacity=".7" />
          {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={58 + k * 17} cy={234} r="7.5" fill="#24160F" />)}
          <circle cx="92" cy="219" r="7.5" fill="#24160F" />
          <rect x="120" y="0" width="16" height="200" rx="8" fill="#9BCB3C" transform="rotate(18 128 100)" />
          <image href="/images/logo-leaves.png" x="76" y="110" width="48" height="43" opacity=".55" />
        </svg>
      </div>
    </section>
  );
}
