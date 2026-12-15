import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";
import { HeroStage, type HeroSlide } from "@/components/hero-stage";
import heroDrinks from "@/assets/hero-drinks.jpg";
import drinksPhoto from "@/assets/presotea-milk-tea-matcha-fruit-tea.webp";
import cupPhoto from "@/assets/presotea-classic-milk-tea-in-store.webp";
import storeImg from "@/assets/presotea-store.jpg";
import teaLeaves from "@/assets/tea-leaves-bg.jpg";

// Header is solid, fixed 80px (main has pt-20), so the hero starts below it.
// Phone max(440, min(560, 100svh-80-120)) · tablet portrait min(70svh, 640) · laptop/desktop min(80svh, 750, 100svh-80-64), never below 460.
const HERO_H =
  "h-[max(440px,min(560px,calc(100svh-200px)))] md:h-[min(70svh,640px)] lg:h-[max(460px,min(80svh,750px,calc(100svh-144px)))]";

const GREEN = "#127547";
const YELLOW = "#EDC93A";

/* ---------- H07 collage: real photos fanned in a stack, cursor tilts them in 3D (desktop only) ---------- */
const COLLAGE = [
  { src: storeImg, alt: "Presotea store counter in British Columbia", cls: "left-[2%] top-[10%] w-[62%] -rotate-[7deg]", depth: 30 },
  { src: teaLeaves, alt: "Fresh Taiwan tea leaves", cls: "right-[0%] top-[0%] w-[46%] rotate-[6deg]", depth: 55 },
  { src: "https://presoteabc.ca/wp-content/uploads/2019/01/matcha.jpg", alt: "Matcha powder", cls: "left-[8%] bottom-[2%] w-[38%] rotate-[4deg]", depth: 70 },
  { src: heroDrinks, alt: "Presotea matcha, milk tea and fruit tea with pearls", cls: "right-[4%] bottom-[8%] w-[60%] -rotate-[3deg]", depth: 90 },
];

function TiltCollage() {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const w = wrap.current, s = stage.current;
    if (!w || !s) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.innerWidth < 1024) return;
    const host = w.closest("section") ?? w;
    const rx = gsap.quickTo(s, "rotationX", { duration: 0.9, ease: "power3" });
    const ry = gsap.quickTo(s, "rotationY", { duration: 0.9, ease: "power3" });
    const cards = Array.from(s.querySelectorAll<HTMLElement>("[data-card]"));
    const movers = cards.map((c) => ({ x: gsap.quickTo(c, "x", { duration: 1, ease: "power3" }), y: gsap.quickTo(c, "y", { duration: 1, ease: "power3" }), d: Number(c.dataset.depth) }));
    const move = (e: Event) => {
      const pe = e as PointerEvent;
      const r = w.getBoundingClientRect();
      const nx = (pe.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const ny = (pe.clientY - (r.top + r.height / 2)) / window.innerHeight;
      ry(nx * 22); rx(-ny * 16);
      movers.forEach((m) => { m.x(nx * m.d * 0.6); m.y(ny * m.d * 0.4); });
    };
    const leave = () => { rx(0); ry(0); movers.forEach((m) => { m.x(0); m.y(0); }); };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => { host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div ref={wrap} className="relative h-full w-full" style={{ perspective: "1200px" }}>
      <div ref={stage} className="relative h-full w-full" style={{ transformStyle: "preserve-3d" }}>
        {COLLAGE.map((c) => (
          <div key={c.alt} data-card data-depth={c.depth} className={`absolute ${c.cls}`} style={{ transform: `translateZ(${c.depth}px)` }}>
            <img src={c.src} alt={c.alt} loading="eager" className="aspect-[4/3] w-full rounded-xl border-[6px] border-white object-cover shadow-[0_24px_60px_-18px_rgba(0,0,0,.55)]" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- slide copy ---------- */
function Copy({ eyebrow, title, body, main = false, primary, secondary, aside, narrow = false }: {
  eyebrow: string; title: ReactNode; body: string; main?: boolean;
  primary: { label: string; to: string }; secondary?: { label: string; to: string };
  aside?: ReactNode; narrow?: boolean;
}) {
  const H = main ? "h1" : "h2";
  return (
    <div className="container-wide relative flex h-full items-center gap-10 pb-14 pt-4">
      <div className={`flex flex-col gap-4 md:gap-6 [@media(max-height:760px)]:gap-4 ${narrow ? "max-w-[560px]" : "max-w-[680px]"}`}>
        <p data-hero-in className="text-xs font-extrabold uppercase tracking-[0.22em]" style={{ color: YELLOW }}>{eyebrow}</p>
        <H data-hero-title className="text-[clamp(30px,min(5.2vw,7.6svh),68px)] font-black leading-[1.04] text-white">{title}</H>
        <p data-hero-in className="max-w-[520px] text-[15px] leading-relaxed text-white/85 md:text-lg [@media(max-height:700px)]:hidden">{body}</p>
        <div data-hero-in className="flex flex-wrap gap-3">
          <Link to={primary.to} className="btn-funnel !px-5 !py-3 !text-sm md:!px-7 md:!py-4 md:!text-base">
            {primary.label} <ArrowRight className="ml-2" size={18} />
          </Link>
          {secondary && (
            <Link to={secondary.to} className="btn-funnel-outline !px-5 !py-3 !text-sm md:!px-7 md:!py-4 md:!text-base">{secondary.label}</Link>
          )}
        </div>
      </div>
      {aside}
    </div>
  );
}

const SLIDES: HeroSlide[] = [
  {
    kind: "designed", canvas: "none", reveal: "fade", textFx: "words",
    content: (
      <Copy
        main narrow
        eyebrow="Since 2006 · 300+ stores worldwide"
        title={<>Fresh bubble tea, brewed from <span style={{ color: YELLOW }}>premium Taiwan tea leaves</span></>}
        body="High-temperature, high-pressure brewing pulls the essence out of real tea leaves. Every cup made fresh to order."
        primary={{ label: "View full menu", to: "/menu" }}
        secondary={{ label: "Find a store", to: "/store-locations" }}
        aside={<div className="hidden h-[78%] flex-1 lg:block"><TiltCollage /></div>}
      />
    ),
  },
  {
    kind: "photo", src: drinksPhoto, alt: "Matcha milk tea, classic milk tea and fruit tea on a tea shop counter", reveal: "shutters", textFx: "blur",
    content: (
      <Copy
        eyebrow="01 · The menu"
        title={<>Real tea. <span style={{ color: YELLOW }}>Never powder.</span></>}
        body="Milk teas, matcha lattes, fruit teas and brown sugar boba, each one brewed fresh instead of mixed from concentrate."
        primary={{ label: "See the drinks", to: "/menu" }}
      />
    ),
  },
  {
    kind: "photo", src: cupPhoto, alt: "Classic milk tea with pearls held up in a Presotea store", reveal: "circle", textFx: "lines",
    content: (
      <Copy
        eyebrow="02 · Your cup"
        title={<>Classic milk tea, <span style={{ color: YELLOW }}>brewed to order.</span></>}
        body="Taiwan black tea pressure-brewed the moment you order, with milk and chewy tapioca pearls."
        primary={{ label: "See the drinks", to: "/menu" }}
        secondary={{ label: "Our story", to: "/about" }}
      />
    ),
  },
  {
    kind: "photo", src: storeImg, alt: "Presotea store counter and seating", reveal: "diagonal", textFx: "chars",
    content: (
      <Copy
        eyebrow="03 · Visit or franchise"
        title={<>300+ stores. <span style={{ color: YELLOW }}>One near you.</span></>}
        body="Find your nearest Presotea in British Columbia, or open your own with full training and machine support."
        primary={{ label: "Store locations", to: "/store-locations" }}
        secondary={{ label: "Franchise", to: "/franchise" }}
      />
    ),
  },
];

const HomeHero = () => (
  <HeroStage
    slides={SLIDES}
    className={HERO_H}
    overlay="linear-gradient(90deg, rgba(6,36,22,.82) 0%, rgba(6,36,22,.6) 50%, rgba(6,36,22,.35) 100%)"
    designedBg={`radial-gradient(110% 90% at 78% 45%, #1b8a56 0%, ${GREEN} 42%, #0b4a2d 100%)`}
    accent={YELLOW}
  />
);

export default HomeHero;
