import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PREVIEW_MODE } from "@/lib/site";
import { PREVIEW_OWNER } from "@/lib/preview";
import { FACTS, NAV, STORES } from "@/lib/facts";
import { INK, LEAF } from "@/lib/logo-paths";
import { FakeLink } from "@/components/fake-link";
import { LeafShape, Leaves, Logo } from "@/components/logo";
import { Magnetic } from "@/components/parts/motion";

// Header logo (stacked logo, 品味總管 §1): desktop 64px tall, phone 46px; shrink-0.
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-jasmine/95 backdrop-blur">
      <div className="wrap flex h-[68px] items-center justify-between gap-4 md:h-[84px]">
        <Link to="/" className="shrink-0 no-underline" aria-label="Presotea home">
          <Logo className="w-[86px] md:w-[119px]" />
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((m) => (
            <FakeLink key={m.href} href={m.href} className="rounded-full px-4 py-2.5 text-[16px] font-medium no-underline transition-colors hover:bg-ink/5">{m.label}</FakeLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Magnetic><a href="#visit" className="btn btn-leaf !min-h-[46px] !px-5 !text-[16px] max-sm:hidden">Find a store</a></Magnetic>
          <button className="grid h-11 w-11 place-items-center lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <span className="relative block h-4 w-6" aria-hidden="true">
              <span className={`absolute left-0 top-0 h-[2px] w-6 rounded bg-ink transition-transform duration-300 ${open ? "translate-y-[7px] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-[7px] h-[2px] w-4 rounded bg-moss transition-opacity duration-200 ${open ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 top-[14px] h-[2px] w-6 rounded bg-ink transition-transform duration-300 ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav className="wrap pb-6 lg:hidden" aria-label="Mobile">
          {NAV.map((m) => (
            <FakeLink key={m.href} href={m.href} className="flex items-center gap-3 border-b border-ink/10 py-3 font-display text-[30px] leading-tight no-underline"><LeafShape color="#9BCB3C" className="h-5 w-5" />{m.label}</FakeLink>
          ))}
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#visit" onClick={() => setOpen(false)} className="btn btn-leaf">Find a store</a>
            <a href="#franchise" onClick={() => setOpen(false)} className="btn btn-line">Franchise</a>
          </div>
        </nav>
      )}
    </header>
  );
}

/**
 * Footer moment: the top of the footer is a cup-sealing film printed with the logo. A straw hovers over it
 * and follows the cursor; click and it pokes through the seal.
 */
function SealStraw() {
  const box = useRef<HTMLDivElement>(null);
  const straw = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!, s = straw.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduce) return;
    const host = el.closest("footer")!;
    let x = 0.72, tx = 0.72, raf = 0, t0 = performance.now();
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); tx = Math.max(0.04, Math.min(0.96, (e.clientX - r.left) / r.width)); };
    const poke = () => s.animate([{ transform: "translateY(0)" }, { transform: "translateY(26px)" }, { transform: "translateY(18px)" }, { transform: "translateY(0)" }], { duration: 700, easing: "cubic-bezier(.34,1.56,.64,1)", composite: "add" });
    const tick = (now: number) => {
      if (!fine) tx = 0.5 + Math.sin((now - t0) / 2600) * 0.38;
      x += (tx - x) * 0.08;
      s.style.left = `${(x * 100).toFixed(2)}%`;
      s.style.rotate = `${((tx - x) * 60 + 12).toFixed(2)}deg`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    host.addEventListener("pointermove", move); el.addEventListener("click", poke);
    return () => { cancelAnimationFrame(raf); host.removeEventListener("pointermove", move); el.removeEventListener("click", poke); };
  }, []);
  return (
    <div ref={box} className="relative h-[130px] cursor-pointer md:h-[160px]" aria-hidden="true">
      <div className="seal-film absolute inset-x-0 bottom-0 h-[58px] shadow-[inset_0_-10px_18px_-12px_rgba(0,0,0,.35)] md:h-[72px]">
        <div className="absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,rgba(255,255,255,.55)_45%,transparent_60%)]" />
      </div>
      <div ref={straw} className="absolute bottom-[34px] h-[92px] w-[20px] -translate-x-1/2 rounded-full bg-leaf shadow-[inset_-5px_0_0_rgba(0,0,0,.12),inset_4px_0_0_rgba(255,255,255,.35)] md:bottom-[44px] md:h-[112px] md:w-[24px]" style={{ left: "72%", rotate: "12deg", transformOrigin: "50% 100%" }} />
    </div>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-night text-cream">
      <SealStraw />
      <div className="wrap relative pt-14 md:pt-20">
        <svg viewBox="117 6 79 70" className="pointer-events-none absolute -right-20 top-4 h-[420px] w-auto opacity-[0.05] max-md:hidden" aria-hidden="true"><path d={LEAF} fill="#F2EDE0" /></svg>
        <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
          <p className="font-display text-[64px] leading-[0.9] text-cream sm:text-[96px] md:text-[150px]">Stay <span className="text-leaf">fresh.</span></p>
          <Leaves className="mb-3 w-[72px] md:mb-6 md:w-[130px]" />
        </div>
        <div className="mt-10 grid gap-8 text-[16px] leading-[1.7] sm:grid-cols-2 md:mt-14 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <p className="max-w-[34ch] text-dim">Fresh bubble tea with quality tea leaves from Taiwan and new brewing technology. Established in Taiwan since {FACTS.since}.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Magnetic><a href="#visit" className="btn btn-leaf">Find a store</a></Magnetic>
            </div>
          </div>
          <div>
            <p className="mb-2 text-[14px] font-semibold uppercase tracking-[0.12em] text-dim">Stores in BC</p>
            {STORES.map((s) => <p key={s.key} className="flex items-center gap-2"><LeafShape color="#9BCB3C" className="h-3.5 w-3.5" />{s.name.replace("Presotea ", "")} <span className="text-dim">· {s.city.replace(", BC", "")}</span></p>)}
          </div>
          <div className="max-sm:hidden">
            <p className="mb-2 text-[14px] font-semibold uppercase tracking-[0.12em] text-dim">Explore</p>
            {NAV.map((m) => <FakeLink key={m.href} href={m.href} className="block no-underline hover:text-leaf">{m.label}</FakeLink>)}
          </div>
          <div>
            <p className="mb-2 text-[14px] font-semibold uppercase tracking-[0.12em] text-dim">Contact</p>
            <a href={`mailto:${FACTS.email}`} className="ulink">{FACTS.email}</a>
            <p className="mt-2"><a href="#franchise" className="no-underline hover:text-leaf">Franchise enquiries →</a></p>
          </div>
        </div>
      </div>
      <div className="relative mt-12 border-t border-cream/10 md:mt-16">
        <div className="wrap flex flex-col gap-1.5 py-5 text-[14px] text-dim md:flex-row md:flex-wrap md:justify-between">
          <span>© {year} {FACTS.nameZh} {FACTS.name}.</span>
          <span>Design concept for portfolio purposes only. Not the official website of Presotea.</span>
          <span>Concept design by <a href={PREVIEW_OWNER.url} className="no-underline hover:text-leaf">{PREVIEW_OWNER.name}</a></span>
          {PREVIEW_MODE && <span className="w-full">Design preview. All images and design © {PREVIEW_OWNER.name} until purchase.</span>}
        </div>
      </div>
    </footer>
  );
}

/** Loader: a cup fills with tea, the client's leaves land on it, the seal presses down, the sheet lifts. */
export function Loader() {
  return (
    <div className="ld-sheet" aria-hidden="true">
      <svg viewBox="0 0 140 170" className="h-[170px] w-[140px] overflow-visible">
        <defs><clipPath id="ld-cup"><path d="M22 40h96l-10 118H32z" /></clipPath></defs>
        <g clipPath="url(#ld-cup)">
          <g className="ld-fill">
            <rect x="0" y="62" width="140" height="110" fill="#B9C65A" />
            <g className="ld-wave"><path d="M0 62 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V80 H0Z" fill="#CBD46E" /></g>
            {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={46 + k * 12} cy={148} r="5.5" fill={INK} />)}
          </g>
        </g>
        <path d="M22 40h96l-10 118H32z" fill="none" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <image href="/images/logo-leaves.png" x="50" y="88" width="40" height="36" className="ld-leaf" />
        <rect x="16" y="32" width="108" height="10" rx="5" fill="#F7F5EC" stroke={INK} strokeWidth="3" className="ld-seal" />
      </svg>
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
