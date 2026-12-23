import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { BrewBar } from "@/components/brewbar";
import { FakeLink } from "@/components/fake-link";
import { LeafShape } from "@/components/logo";
import { Magnetic } from "@/components/parts/motion";
import { PHOTOS, TEAS } from "@/lib/facts";
import { LEAF } from "@/lib/logo-paths";

// Hero 工廠 v2 — L custom "counter + cup" (words left 44%, brew bar right 56%; phones: cup on top, words below)
// · B custom "pulled to order" (brew spout + pressure gauge + clear cup; pick a tea → the cup empties and a
//   fresh one is pulled under pressure; cup leans to the cursor, tea stays level, cursor stirs the pearls)
// · R custom leaf mask (the client's leaf silhouette grows) / cup seal press / slanted pour
// · T custom pearl drop (words fall and bounce) / steep (letters un-blur from tea colour) / lines rise
// · C custom four little cups that fill as the slide runs.
// Heights (品味總管 §1): phone max(600, min(720, 100svh−header−40)); tablet min(72svh, 680);
// laptop/desktop max(520, min(80svh, 750, 100svh−header−100)).
const HERO_H =
  "h-[max(600px,min(720px,calc(100svh-108px)))] md:h-[min(72svh,680px)] lg:h-[max(520px,min(80svh,750px,calc(100svh-184px)))]";

type Reveal = "none" | "leaf" | "seal" | "pour";
type Fx = "drop" | "steep" | "rise";
type Slide = { key: string; img?: string; alt?: string; pos?: string; reveal: Reveal; fx: Fx; kicker: string; title: string[]; body: string; ctas: ReactNode };

const SLIDES: Slide[] = [
  {
    key: "brew", reveal: "none", fx: "drop",
    kicker: "鮮茶道 Presotea · since 2006",
    title: ["Every cup,", "pulled fresh."],
    body: "Quality tea leaves from Taiwan, extracted to order under high temperature and high pressure. Pick a tea to pull a cup.",
    ctas: (
      <>
        <Magnetic><FakeLink href="/menu" className="btn btn-ink">See the menu</FakeLink></Magnetic>
        <Magnetic><a href="#visit" className="btn btn-line">Find a store</a></Magnetic>
      </>
    ),
  },
  {
    key: "favourites", img: PHOTOS.lineup.src, alt: PHOTOS.lineup.alt, pos: "50% 60%", reveal: "leaf", fx: "steep",
    kicker: "Feature drinks",
    title: ["All-time", "favourites."],
    body: "Milk tea, matcha and fruit tea, freshly made with pearls. See our feature drinks, then get one today at a Presotea in BC.",
    ctas: (
      <>
        <a href="#drinks" className="btn btn-leaf">See the favourites</a>
        <FakeLink href="/menu" className="btn btn-ghost">Full menu</FakeLink>
      </>
    ),
  },
  {
    key: "stores", img: PHOTOS.counter.src, alt: PHOTOS.counter.alt, pos: "50% 55%", reveal: "seal", fx: "rise",
    kicker: "Burnaby · Richmond · Coquitlam",
    title: ["Three stores", "in BC."],
    body: "Presotea Metrotown, Presotea Richmond and Presotea Coquitlam. Find your nearest one and taste the freshness.",
    ctas: (
      <>
        <a href="#visit" className="btn btn-leaf">Store locations</a>
        <a href="mailto:presoteabc@gmail.com" className="btn btn-ghost">Email us</a>
      </>
    ),
  },
  {
    key: "franchise", img: PHOTOS.classic.src, alt: PHOTOS.classic.alt, pos: "70% 50%", reveal: "pour", fx: "drop",
    kicker: "Franchise in Canada",
    title: ["Open your", "own Presotea."],
    body: "Training, consultation, store management counselling and machine support. Join our “fresh tea people”.",
    ctas: (
      <>
        <a href="#franchise" className="btn btn-leaf">Franchise enquiry</a>
        <FakeLink href="/franchise" className="btn btn-ghost">How it works</FakeLink>
      </>
    ),
  },
];

const ease = (t: number) => 1 - (1 - t) ** 3;
const back = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
function runReveal(el: HTMLElement, kind: Reveal, done: () => void) {
  if (kind === "none") { el.style.clipPath = ""; done(); return; }
  const dur = kind === "leaf" ? 1200 : 1000, start = performance.now(), W = el.clientWidth, H = el.clientHeight;
  const tick = (now: number) => {
    const raw = Math.min(1, (now - start) / dur), t = ease(raw);
    if (kind === "leaf") {
      // the client's leaf silhouette grows from the centre until it covers the slide
      const s = (Math.hypot(W, H) / 30) * t;
      const cx = W * 0.5, cy = H * 0.5;
      const d = LEAF.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (_, x, y) => `${((+x - 156) * s + cx).toFixed(1)} ${((+y - 41) * s + cy).toFixed(1)}`);
      el.style.clipPath = `path("${d}")`;
    } else if (kind === "seal") {
      // a cup sealer presses down: the photo opens from the top with a little bounce
      el.style.clipPath = `inset(0 0 ${Math.max(0, 100 - back(raw) * 100)}% 0 round 0 0 ${(1 - t) * 40}% ${(1 - t) * 40}%)`;
    } else {
      // slanted pour from the left, wavy front
      const pts: string[] = ["0 0"]; const x = t * 150;
      for (let i = 0; i <= 10; i++) { const y = i * 10; pts.push(`${(x - y * 0.45 + Math.sin(i * 1.3 + raw * 9) * 3 * (1 - t)).toFixed(1)}% ${y}%`); }
      pts.push("0 100%");
      el.style.clipPath = `polygon(${pts.join(",")})`;
    }
    if (raw < 1) requestAnimationFrame(tick); else { el.style.clipPath = ""; done(); }
  };
  requestAnimationFrame(tick);
}

function runText(root: HTMLElement, fx: Fx, wait = 0) {
  const lines = root.querySelectorAll<HTMLElement>("[data-line]");
  const rest = root.querySelectorAll<HTMLElement>("[data-in]");
  if (fx === "rise") lines.forEach((l, i) => l.animate([{ transform: "translateY(105%)" }, { transform: "none" }], { duration: 800, delay: wait + 80 + i * 130, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" }));
  else if (fx === "steep") lines.forEach((l, i) => l.animate([{ filter: "blur(10px)", opacity: 0, color: "#C99A6B" }, { filter: "blur(0)", opacity: 1, color: "inherit" }], { duration: 1000, delay: wait + i * 200, easing: "ease-out", fill: "both" }));
  else lines.forEach((l, li) => {
    // words drop in and bounce like pearls landing in a cup
    const words = (l.dataset.text ?? "").split(" ");
    l.innerHTML = words.map((w) => `<span class="inline-block will-change-transform">${w}</span>`).join(" ");
    l.querySelectorAll("span").forEach((s, k) => s.animate(
      [{ transform: "translateY(-70%)", opacity: 0 }, { transform: "translateY(8%)", opacity: 1, offset: 0.55 }, { transform: "translateY(-4%)", offset: 0.75 }, { transform: "none", opacity: 1 }],
      { duration: 850, delay: wait + li * 220 + k * 90, easing: "cubic-bezier(.5,0,.5,1)", fill: "both" },
    ));
  });
  rest.forEach((r, i) => r.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: wait + 300 + i * 90, easing: "ease-out", fill: "both" }));
}

/** C: a little cup per slide; the current one fills as the slide runs. */
function CupTab({ n, on, fill, onClick }: { n: number; on: boolean; fill: number; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group grid h-11 w-11 place-items-center" aria-label={`Slide ${n}`} aria-current={on}>
      <svg viewBox="0 0 24 30" className="h-8 w-7" aria-hidden="true">
        <defs><clipPath id={`cup${n}`}><path d="M3 4h18l-2.4 23H5.4z" /></clipPath></defs>
        <rect x="0" y={30 - 26 * fill} width="24" height="30" fill={on ? "#9BCB3C" : "#CBBFAE"} clipPath={`url(#cup${n})`} />
        <path d="M3 4h18l-2.4 23H5.4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M14 4 17 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  );
}

export function Hero() {
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [reduce, setReduce] = useState(false);
  const [hold, setHold] = useState(false);
  const [prog, setProg] = useState(0);
  const [tea, setTea] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const media = useRef<(HTMLDivElement | null)[]>([]);
  const busy = useRef(false);
  const progRef = useRef(0);

  useEffect(() => { setReduce(matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  const go = useCallback((n: number) => {
    if (busy.current) return;
    const next = (n + SLIDES.length) % SLIDES.length;
    setCur((c) => { if (c === next) return c; setPrev(c); return next; });
  }, []);
  useEffect(() => {
    const el = refs.current[cur], m = media.current[cur];
    if (!el || reduce) { setPrev(null); return; }
    busy.current = true;
    const s = SLIDES[cur]!;
    if (m && prev !== null) runReveal(m, s.reveal, () => { busy.current = false; setPrev(null); });
    else { busy.current = false; setPrev(null); }
    const wait = prev === null && document.documentElement.classList.contains("ld") ? 2000 : 0;
    runText(el, s.fx, wait);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, reduce]);
  useEffect(() => {
    if (reduce) return;
    const D = cur === 0 ? 16000 : 7000;
    let last = performance.now(), raf = 0;
    progRef.current = 0;
    const tick = (now: number) => {
      const dt = now - last; last = now;
      if (!document.hidden && !hold) progRef.current = Math.min(1, progRef.current + dt / D);
      setProg(progRef.current);
      if (progRef.current >= 1) { go(cur + 1); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cur, reduce, hold, go]);

  const t = TEAS[tea]!;
  return (
    <section className="relative bg-jasmine" aria-roledescription="carousel" aria-label="Presotea highlights">
      <div className={`relative overflow-hidden ${HERO_H}`}>
        {SLIDES.map((s, i) => (
          <div key={s.key} ref={(el) => { refs.current[i] = el; }} className={`hs ${i === cur ? "on" : i === prev ? "out" : ""}`} aria-hidden={i !== cur} role="group" aria-roledescription="slide" aria-label={`${i + 1} / ${SLIDES.length}`}>
            <div ref={(el) => { media.current[i] = el; }} className={`absolute inset-0 ${i === 0 ? "bg-jasmine" : "bg-night"}`}>
              {i === 0 && (
                <>
                  <div className="leaf-tile absolute inset-0" />
                  <div className="absolute inset-x-0 top-0 h-[44%] [@media(max-height:760px)]:h-[37%] lg:inset-y-0 lg:left-auto lg:right-0 lg:!h-auto lg:w-[56%]" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
                    <BrewBar tea={tea} paused={i !== cur} onCycle={() => setTea((k) => (k + 1) % TEAS.length)} className="absolute inset-x-0 top-0 h-[calc(100%-58px)] w-full lg:h-[calc(100%-150px)]" />
                    {/* tea picker: the five tea bases from the menu, as leaves */}
                    <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 px-2 lg:bottom-[88px] lg:gap-2" role="radiogroup" aria-label="Pick a tea">
                      {TEAS.map((x, k) => (
                        <button key={x.key} role="radio" aria-checked={k === tea} onClick={() => setTea(k)} className={`group flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2.5 text-[14px] font-semibold transition-colors lg:px-3.5 lg:text-[15px] ${k === tea ? "bg-ink text-cream" : "bg-card/85 text-ink hover:bg-card"}`}>
                          <LeafShape color={x.liquid} className="h-4 w-4 shrink-0 transition-transform group-hover:rotate-[-12deg]" />
                          <span className={k === tea ? "" : "max-sm:sr-only"}>{x.name}</span>
                        </button>
                      ))}
                    </div>
                    <div className="absolute right-6 top-6 hidden max-w-[250px] rounded-[18px] bg-card/90 p-4 text-[15px] leading-[1.5] shadow-[0_10px_30px_-18px_rgba(35,24,21,.5)] min-[1400px]:block" aria-live="polite">
                      <p className="font-semibold">{t.name}</p>
                      <p className="mt-1 text-sub">{t.desc}</p>
                    </div>
                  </div>
                </>
              )}
              {s.img && (
                <>
                  <img src={s.img} alt={s.alt} className={`absolute inset-0 h-full w-full object-cover ${i === cur && !reduce ? "hs-push" : ""}`} style={{ objectPosition: s.pos }} draggable={false} />
                  <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(28,18,13,.96)_0%,rgba(28,18,13,.82)_42%,rgba(28,18,13,.25)_72%,rgba(28,18,13,.05)_100%)] md:bg-[linear-gradient(90deg,rgba(28,18,13,.9)_0%,rgba(28,18,13,.7)_40%,rgba(28,18,13,.05)_76%)]" />
                </>
              )}
            </div>
            <div className={`hs-text wrap pointer-events-none relative flex h-full ${i === 0 ? "items-end pb-[76px] lg:items-center lg:pb-0" : "items-end pb-[84px] md:pb-[100px]"}`}>
              <div className={`pointer-events-auto ${i === 0 ? "max-w-[560px] lg:w-[46%] lg:max-w-none" : "max-w-[640px]"} ${i === 0 ? "text-ink" : "text-cream"}`}>
                <p data-in className={`kicker ${i === 0 ? "text-moss" : "text-leaf2"}`}><LeafShape className="h-4 w-4" />{s.kicker}</p>
                {(() => { const T = i === 0 ? "h1" : "h2"; return (
                  <T className="hero-title mt-3">
                    {s.title.map((tl, k) => (
                      <span key={k} className="block overflow-hidden pb-[0.06em]"><span data-line data-text={tl} className="inline-block">{tl}</span></span>
                    ))}
                  </T>
                ); })()}
                <p data-in className={`mt-4 max-w-[46ch] text-[16px] leading-[1.6] md:text-[18px] max-md:line-clamp-3 max-md:[@media(max-height:760px)]:line-clamp-2 ${i === 0 ? "text-sub" : "text-cream/90"}`}>{s.body}</p>
                <div data-in className="hero-ctas mt-6 flex flex-wrap gap-3">{s.ctas}</div>
              </div>
            </div>
          </div>
        ))}

        {/* C: four cups */}
        <div className="wrap pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-end md:bottom-6">
          <div className={`pointer-events-auto flex items-center gap-1 rounded-full px-2 transition-colors ${cur === 0 ? "bg-card/80 text-ink" : "bg-night/60 text-cream"}`}>
            <button onClick={() => go(cur - 1)} className="grid h-11 w-11 place-items-center text-[20px]" aria-label="Previous slide">←</button>
            {SLIDES.map((s, k) => <CupTab key={s.key} n={k + 1} on={k === cur} fill={k === cur ? (reduce ? 1 : prog) : k < cur ? 1 : 0} onClick={() => go(k)} />)}
            <button onClick={() => go(cur + 1)} className="grid h-11 w-11 place-items-center text-[20px]" aria-label="Next slide">→</button>
          </div>
        </div>
      </div>
    </section>
  );
}
