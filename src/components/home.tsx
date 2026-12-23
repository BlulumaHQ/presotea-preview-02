import { useEffect, useRef, useState, type FormEvent } from "react";
import { Hero } from "@/components/hero";
import { LeafShape, Leaves } from "@/components/logo";
import { FakeLink } from "@/components/fake-link";
import { Magnetic, Tilt } from "@/components/parts/motion";
import { FACTS, FEATURED, FRANCHISE_SUPPORT, PHOTOS, STORES, TEAS } from "@/lib/facts";
import { useContact } from "@/lib/use-contact";

function useReveal() {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>(".rv")];
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

/** Slow vertical drift for photos (parallax), desktop only. */
function useParallax(amount = 60) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth < 1024) return;
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const r = el.parentElement!.getBoundingClientRect(); const k = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight)); el.style.transform = `translateY(${(-k * amount).toFixed(1)}px) scale(1.12)`; }); };
    on(); addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [amount]);
  return ref;
}

/** Numbers roll up once when they scroll into view. */
function Count({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(to);
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setV(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return; io.disconnect();
      const t0 = performance.now(), from = to > 1000 ? to - 40 : 0;
      const tick = (now: number) => { const p = Math.min(1, (now - t0) / 1400); setV(Math.round(from + (to - from) * (1 - (1 - p) ** 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref} className="tnum">{v}{suffix}</span>;
}

const onDark = { ["--straw-c" as string]: "rgba(155,203,60,.42)" };

export function Home() {
  useReveal();
  return (
    <>
      <Hero />
      <How />
      <Teas />
      <Drinks />
      <Story />
      <Visit />
      <Franchise />
    </>
  );
}

/* ── How a cup is pulled: three steps along the straw ── */
function How() {
  const img = useParallax(50);
  const steps = [
    { n: "01", t: "Leaves from Taiwan", d: FACTS.leaves },
    { n: "02", t: "High temperature, high pressure", d: FACTS.brewing },
    { n: "03", t: "Fresh tea, fresh made", d: "Every cup is brewed fresh for the person ordering it, never from concentrate. All Presotea drinks are fresh tea, fresh made." },
  ];
  return (
    <section id="how" className="straw relative scroll-mt-24 overflow-hidden bg-jasmine py-24 md:py-32">
      <div className="wrap">
        <div className="pad-straw grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="rv kicker text-moss"><LeafShape className="h-4 w-4" />How a cup is pulled</p>
            <h2 className="rv h2 mt-4 max-w-[12ch]">Pressed fresh, cup by cup.</h2>
            <ol className="mt-12 space-y-9">
              {steps.map((s, i) => (
                <li key={s.n} className="rv grid grid-cols-[64px_1fr] gap-5" style={{ transitionDelay: `${i * 90}ms` }}>
                  <span className="relative grid h-16 w-16 place-items-center">
                    <LeafShape color={i === 1 ? "#9BCB3C" : "#2E7A32"} className="absolute inset-0 h-full w-full" />
                    <span className="relative font-display text-[22px] text-cream">{s.n}</span>
                  </span>
                  <div>
                    <h3 className="font-sans text-[22px] font-semibold leading-tight">{s.t}</h3>
                    <p className="mt-2 max-w-[52ch] text-sub">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          {/* the tea-leaf photo, cut in the shape of the client's leaves */}
          <div className="rv relative mx-auto aspect-[79/70] w-full max-w-[560px]">
            <div className="absolute inset-0 overflow-hidden [mask:url(/patterns/leaf.svg)_center/contain_no-repeat] [-webkit-mask:url(/patterns/leaf.svg)_center/contain_no-repeat]">
              <img ref={img} src={PHOTOS.trio.src} alt={PHOTOS.trio.alt} loading="lazy" draggable={false} className="h-full w-full scale-[1.12] object-cover" style={{ objectPosition: "62% 50%" }} />
            </div>
            <p className="absolute -bottom-2 left-2 rounded-full bg-ink px-4 py-2 text-[15px] font-semibold text-cream md:left-6">Fresh tea, fresh made</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Five teas: each tea in its own glass, the glass fills on hover/focus ── */
function Teas() {
  const [on, setOn] = useState<number | null>(null);
  return (
    <section id="teas" className="straw wave-top relative scroll-mt-24 bg-oolong py-24 text-cream md:py-32" style={onDark}>
      <div className="leaf-tile-dark pointer-events-none absolute inset-0" />
      <div className="wrap relative">
        <div className="pad-straw flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="rv kicker text-leaf"><LeafShape className="h-4 w-4" />Our quality tea leaves from Taiwan</p>
            <h2 className="rv h2 mt-4 max-w-[11ch]">Five teas to start from.</h2>
          </div>
          <p className="rv max-w-[42ch] text-[18px] text-dim">{FACTS.range}</p>
        </div>
        <div className="pad-straw mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {TEAS.map((t, i) => {
            const full = on === null ? 0.62 : on === i ? 0.92 : 0.3;
            return (
              <button key={t.key} type="button" onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)} onFocus={() => setOn(i)} onBlur={() => setOn(null)}
                className="rv group relative flex flex-row items-start gap-5 overflow-hidden rounded-[22px] sm:flex-col sm:gap-0 border border-cream/15 bg-oolong2 p-5 text-left transition-colors hover:border-leaf/60" style={{ transitionDelay: `${i * 60}ms` }}>
                <span className="relative block h-[104px] w-[66px] shrink-0 sm:mx-auto sm:h-[150px] sm:w-[96px]" aria-hidden="true">
                  <svg viewBox="0 0 96 150" className="h-full w-full">
                    <defs><clipPath id={`g-${t.key}`}><path d="M6 6h84l-9 138H15z" /></clipPath></defs>
                    <rect x="0" y={150 - 144 * full} width="96" height="150" fill={t.liquid} clipPath={`url(#g-${t.key})`} style={{ transition: "y .7s cubic-bezier(.34,1.3,.64,1)" }} />
                    <path d="M6 6h84l-9 138H15z" fill="rgba(255,255,255,.06)" stroke="#F2EDE0" strokeOpacity=".7" strokeWidth="2.5" strokeLinejoin="round" />
                  </svg>
                  <LeafShape color="#F2EDE0" className="absolute left-1/2 top-[58%] h-7 w-7 -translate-x-1/2 opacity-80" />
                </span>
                <span className="block">
                  <span className="block font-display text-[28px] leading-none sm:mt-5">{t.name}</span>
                  <span className="mt-3 block text-[16px] leading-[1.55] text-dim">{t.desc}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ── Feature drinks: sealed cups (drawings), tilt toward the cursor ── */
function DrinkCup({ d }: { d: (typeof FEATURED)[number] }) {
  const id = `dc-${d.key}`;
  return (
    <svg viewBox="0 0 160 240" className="h-auto w-full" aria-hidden="true">
      <defs>
        <clipPath id={id}><path d="M18 40h124l-14 188H32z" /></clipPath>
        <linearGradient id={`${id}-l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={d.milk} /><stop offset=".55" stopColor={d.tea} /><stop offset="1" stopColor={d.tea} /></linearGradient>
      </defs>
      <ellipse cx="80" cy="232" rx="52" ry="6" fill="rgba(35,24,21,.12)" />
      <g clipPath={`url(#${id})`}>
        <rect x="0" y="56" width="160" height="200" fill={`url(#${id}-l)`} />
        {"stripes" in d && d.stripes && [0, 1, 2, 3].map((k) => <path key={k} d={`M${10 + k * 40} 230 C ${30 + k * 40} 170, ${-10 + k * 40} 130, ${20 + k * 40} 70`} stroke="#7A3F1D" strokeOpacity=".55" strokeWidth="9" fill="none" strokeLinecap="round" />)}
        {d.pearls && <g className="bob">{Array.from({ length: 14 }, (_, k) => <circle key={k} cx={40 + (k % 7) * 13 + (k > 6 ? 6 : 0)} cy={k > 6 ? 202 : 214} r="7" fill="#24160F" />)}</g>}
        <rect x="18" y="40" width="14" height="190" fill="rgba(255,255,255,.28)" />
      </g>
      <path d="M18 40h124l-14 188H32z" fill="none" stroke="#231815" strokeOpacity=".7" strokeWidth="3" strokeLinejoin="round" />
      {/* sealed top: the film carries the client's leaves */}
      <rect x="12" y="32" width="136" height="12" rx="6" fill="#F7F5EC" stroke="#231815" strokeOpacity=".7" strokeWidth="2.5" />
      <rect x="96" y="2" width="12" height="160" rx="6" fill="#9BCB3C" transform="rotate(14 102 82)" />
      <image href="/images/logo-leaves.png" x="62" y="112" width="36" height="32" opacity=".95" />
    </svg>
  );
}

function Drinks() {
  return (
    <section id="drinks" className="straw wave-top relative scroll-mt-24 bg-jasmine py-24 md:py-32">
      <div className="wrap">
        <div className="pad-straw flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="rv kicker text-moss"><LeafShape className="h-4 w-4" />Feature drinks</p>
            <h2 className="rv h2 mt-4 max-w-[12ch]">Our all-time favourites.</h2>
          </div>
          <p className="rv max-w-[38ch] text-[18px] text-sub">Check out our all-time favourites, then get one today at one of our Presotea locations.</p>
        </div>
        <div className="pad-straw mt-14 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
          {FEATURED.map((d, i) => (
            <div key={d.key} className="rv text-center" style={{ transitionDelay: `${i * 80}ms` }}>
              <Tilt max={10}>
                <div className="mx-auto w-[78%] max-w-[190px]"><DrinkCup d={d} /></div>
              </Tilt>
              <p className="mt-4 font-display text-[24px] leading-tight md:text-[28px]">{d.name}</p>
            </div>
          ))}
        </div>
        <div className="pad-straw rv mt-14 flex flex-wrap items-center gap-4">
          <Magnetic><FakeLink href="/menu" className="btn btn-ink">See the full menu</FakeLink></Magnetic>
          <p className="text-[15px] text-sub">Drawings of the drinks. Menu and prices on the menu page.</p>
        </div>
      </div>
    </section>
  );
}

/* ── Since 2006: the story on oolong, giant leaves bleeding off the edge ── */
function Story() {
  const img = useParallax(70);
  return (
    <section id="story" className="straw wave-top relative scroll-mt-24 overflow-hidden bg-night py-24 text-cream md:py-32" style={onDark}>
      <LeafShape color="#9BCB3C" className="pointer-events-none absolute -right-[160px] -top-[40px] w-[640px] opacity-[0.07] max-md:hidden" />
      <div className="wrap relative">
        <div className="pad-straw grid items-center gap-14 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="rv kicker text-leaf"><LeafShape className="h-4 w-4" />Our story</p>
            <p className="rv mt-4 font-display text-[96px] leading-[0.9] text-leaf md:text-[150px]"><Count to={2006} /></p>
            <h2 className="rv mt-3 text-[40px] md:text-[56px]">Born in Taiwan, now in BC.</h2>
            <p className="rv mt-6 max-w-[50ch] text-[18px] text-dim">{FACTS.story} With more than 300 franchise stores opened since its first launch, Presotea is also now in Canada, China, Indonesia and Australia.</p>
            <dl className="rv mt-10 grid max-w-[520px] grid-cols-2 gap-6 border-t border-cream/15 pt-8">
              <div><dt className="text-[15px] text-dim">Franchise stores opened</dt><dd className="mt-1 font-display text-[48px] leading-none"><Count to={300} suffix="+" /></dd></div>
              <div><dt className="text-[15px] text-dim">Now also in</dt><dd className="mt-2 text-[18px] font-semibold leading-snug">{FACTS.countries.join(", ")}</dd></div>
            </dl>
          </div>
          <div className="rv relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px]">
              <img ref={img} src={PHOTOS.counter.src} alt={PHOTOS.counter.alt} loading="lazy" draggable={false} className="h-full w-full scale-[1.12] object-cover" />
            </div>
            <Leaves className="absolute -left-6 -top-8 w-[26%] drop-shadow-[0_12px_20px_rgba(0,0,0,.35)] md:-left-10" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Visit: three stores in BC ── */
function Visit() {
  return (
    <section id="visit" className="straw wave-top relative scroll-mt-24 bg-jasmine2 py-24 md:py-32">
      <div className="wrap">
        <div className="pad-straw grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="rv kicker text-moss"><LeafShape className="h-4 w-4" />Store locations</p>
            <h2 className="rv h2 mt-4 max-w-[10ch]">Three cups near you.</h2>
            <p className="rv mt-6 max-w-[44ch] text-[18px] text-sub">Find your nearest Presotea in British Columbia and taste the freshness. For the most up-to-date location information, email us.</p>
            <div className="rv mt-8 flex flex-wrap gap-3">
              <Magnetic><a href={`mailto:${FACTS.email}`} className="btn btn-ink">{FACTS.email}</a></Magnetic>
              <Magnetic><FakeLink href="/store-locations" className="btn btn-line">All locations</FakeLink></Magnetic>
            </div>
          </div>
          <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {STORES.map((s, i) => (
              <li key={s.key} className="rv group flex items-center gap-5 rounded-[24px] bg-card p-5 transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(35,24,21,.45)] sm:flex-col sm:items-start lg:flex-row lg:items-center" style={{ transitionDelay: `${i * 80}ms` }}>
                <span className="relative grid h-[72px] w-[72px] shrink-0 place-items-center rounded-full bg-jasmine">
                  <LeafShape color="#9BCB3C" className="h-9 w-9 transition-transform duration-500 group-hover:rotate-[-14deg] group-hover:scale-110" />
                </span>
                <span>
                  <span className="block font-display text-[30px] leading-none">{s.city.replace(", BC", "")}</span>
                  <span className="mt-2 block text-[16px] text-sub">{s.name} · {s.city}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ── Franchise + enquiry form (saved to the shared inbox) ── */
function Franchise() {
  const { state, send } = useContact();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const city = String(f.get("city") || "").trim();
    send({
      name: f.get("name"), email: f.get("email"), phone: f.get("phone"),
      message: `[Franchise enquiry]${city ? ` City: ${city}.` : ""}\n${f.get("message")}`,
      company_website: f.get("company_website"),
    });
  };
  const field = "mt-1.5 w-full rounded-[14px] border-2 border-ink/15 bg-white px-4 py-3 text-[17px] text-ink outline-none transition-colors focus:border-moss";
  return (
    <section id="franchise" className="straw wave-top relative scroll-mt-24 bg-oolong py-24 text-cream md:py-32" style={onDark}>
      <div className="wrap">
        <div className="pad-straw grid items-start gap-14 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <p className="rv kicker text-leaf"><LeafShape className="h-4 w-4" />Join our franchise</p>
            <h2 className="rv h2 mt-4 max-w-[11ch]">Become a fresh tea person.</h2>
            <p className="rv mt-6 max-w-[50ch] text-[18px] text-dim">We sincerely invite those who are interested in franchising to build a successful business with Presotea in Canada. Open and manage your own Presotea shop. We provide everything from:</p>
            <ul className="rv mt-8 grid gap-3 sm:grid-cols-2">
              {FRANCHISE_SUPPORT.map((s) => (
                <li key={s} className="flex items-center gap-3 text-[17px] font-semibold"><LeafShape color="#9BCB3C" className="h-6 w-6 shrink-0" />{s}</li>
              ))}
            </ul>
            <p className="rv mt-8 text-dim">Prefer email? Write to <a href={`mailto:${FACTS.email}`} className="ulink text-cream">{FACTS.email}</a></p>
          </div>
          <form onSubmit={submit} className="rv relative rounded-[28px] bg-card p-6 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)] md:p-9" noValidate={false}>
            <p className="font-display text-[30px] leading-none">Franchise enquiry</p>
            <p className="mt-2 text-[16px] text-sub">Tell us a little about you. We'll reply by email.</p>
            {state === "done" ? (
              <div className="mt-8 rounded-[18px] bg-jasmine p-6" role="status">
                <LeafShape color="#2E7A32" className="h-8 w-8" />
                <p className="mt-3 text-[20px] font-semibold">Thank you, your enquiry is in.</p>
                <p className="mt-1 text-sub">We'll get back to you by email.</p>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="block text-[15px] font-semibold">Name<input name="name" required autoComplete="name" className={field} /></label>
                <label className="block text-[15px] font-semibold">Email<input name="email" type="email" required autoComplete="email" className={field} /></label>
                <label className="block text-[15px] font-semibold">Phone <span className="font-normal text-sub">(optional)</span><input name="phone" type="tel" autoComplete="tel" className={field} /></label>
                <label className="block text-[15px] font-semibold">City you're thinking of<input name="city" autoComplete="address-level2" className={field} /></label>
                <label className="block text-[15px] font-semibold sm:col-span-2">Message<textarea name="message" required rows={4} className={field} /></label>
                <input name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
                <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                  <Magnetic><button type="submit" disabled={state === "sending"} className="btn btn-leaf">{state === "sending" ? "Sending…" : "Send enquiry"}</button></Magnetic>
                  {state === "error" && <p className="text-[15px] font-semibold text-[#A4321F]" role="alert">That didn't go through. Please email {FACTS.email}.</p>}
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
