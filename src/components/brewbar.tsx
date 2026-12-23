import { useEffect, useRef } from "react";
import { TEAS } from "@/lib/facts";

/**
 * "Pulled to order" — the designed hero slide. A clear cup under a brew spout with a pressure gauge.
 * Picking a tea empties the cup and pulls a fresh one under pressure (the gauge needle climbs, the tea
 * jets in, the surface splashes). The cup leans toward the cursor while the tea stays level, the cursor
 * stirs the pearls, a click pulls another cup. Idle (and on phones) it cycles through the five teas.
 * The client's leaves are printed on the cup.
 */
type Props = { tea: number; paused?: boolean; onCycle?: () => void; className?: string };

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i]! - v) * t);
const rgb = (c: number[], a = 1) => `rgba(${c.map((v) => Math.round(v)).join(",")},${a})`;

export function BrewBar({ tea, paused = false, onCycle, className = "" }: Props) {
  const cv = useRef<HTMLCanvasElement>(null);
  const st = useRef({ tea, paused, onCycle });
  st.current.tea = tea; st.current.paused = paused; st.current.onCycle = onCycle;

  useEffect(() => {
    const c = cv.current!;
    const ctx = c.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const leaves = new Image(); leaves.src = "/images/logo-leaves.png";
    let W = 0, H = 0, dpr = 1, raf = 0;
    const N = 36; const wy = new Float32Array(N), wv = new Float32Array(N);
    type P = { x: number; y: number; vx: number; vy: number };
    let pearls: P[] = [];
    const ptr = { x: -1, y: -1, on: false, t: 0 };
    let tilt = 0, level = reduce ? 0.86 : 0.05, pressure = 0, phase: "idle" | "drain" | "pour" = reduce ? "idle" : "pour", phaseT = 0;
    let col = hex(TEAS[st.current.tea]!.liquid), deep = hex(TEAS[st.current.tea]!.deep);
    let target = st.current.tea, lastAuto = performance.now(), bubbles: { x: number; y: number; r: number; v: number }[] = [];

    const geo = () => {
      const head = Math.min(120, H * 0.2);
      const ch = Math.min((H - head - 30) * 0.92, W * 0.82);
      const tw = ch * 0.66, bw = ch * 0.5;
      const cx = W * 0.5, by = H - 16, ty = by - ch;
      return { ch, tw, bw, cx, by, ty, sx: cx - tw * 0.08, sy: Math.max(44, ty - head * 0.62) };
    };
    const halfAt = (g: ReturnType<typeof geo>, y: number) => (g.bw + (g.tw - g.bw) * ((g.by - y) / g.ch)) / 2 - 6;
    const seed = () => {
      const g = geo(); const r = g.tw * 0.042;
      pearls = Array.from({ length: 24 }, (_, i) => ({ x: g.cx + ((i % 6) - 2.5) * r * 2.2 + (Math.random() - 0.5) * r, y: g.by - g.ch * (0.3 + Math.random() * 0.5), vx: (Math.random() - 0.5) * 60, vy: 0 }));
    };
    const size = () => {
      const r = c.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; seed();
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(c);

    const startPull = (k: number) => { target = k; phase = level > 0.08 ? "drain" : "pour"; phaseT = 0; lastAuto = performance.now(); };

    const host = c.parentElement!;
    const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true; ptr.t = performance.now(); lastAuto = ptr.t; };
    const leave = () => { ptr.on = false; };
    const click = () => startPull(st.current.tea);
    host.addEventListener("pointermove", move); host.addEventListener("pointerleave", leave); c.addEventListener("click", click);

    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      if (!st.current.paused && !document.hidden) step(dt, now);
      draw();
      if (!reduce) raf = requestAnimationFrame(frame);
    };

    function step(dt: number, now: number) {
      const g = geo(); const r = g.tw * 0.042;
      // tea picked from outside
      if (st.current.tea !== target && phase === "idle") startPull(st.current.tea);
      // idle auto-cycle (always on phones)
      if (phase === "idle" && now - lastAuto > (fine ? 6500 : 4800)) { lastAuto = now; st.current.onCycle?.(); }
      // phases
      phaseT += dt;
      if (phase === "drain") { level = Math.max(0.04, level - dt * 1.6); pressure += (0.15 - pressure) * dt * 4; if (level <= 0.04) { phase = "pour"; phaseT = 0; } }
      else if (phase === "pour") {
        pressure += (0.88 + Math.sin(now / 60) * 0.04 - pressure) * dt * 5;
        const to = TEAS[target]!; col = mix(col, hex(to.liquid), dt * 2.2); deep = mix(deep, hex(to.deep), dt * 2.2);
        level = Math.min(0.86, level + dt * 0.55);
        const i = Math.round(((g.sx - (g.cx - g.tw / 2)) / g.tw) * (N - 1)); if (i > 0 && i < N - 1) wv[i]! += 26 * dt * 60 * 0.06;
        if (Math.random() < 0.6) bubbles.push({ x: g.sx + (Math.random() - 0.5) * 18, y: g.by - g.ch * level + 10, r: 1.5 + Math.random() * 2.5, v: 30 + Math.random() * 40 });
        if (level >= 0.86) { phase = "idle"; phaseT = 0; lastAuto = now; }
      } else pressure += (0 - pressure) * dt * 2.5;
      // tilt toward the cursor
      const want = ptr.on && fine ? Math.max(-1, Math.min(1, (ptr.x - g.cx) / (W * 0.5))) * 0.09 : Math.sin(now / 2400) * 0.02;
      tilt += (want - tilt) * dt * 3;
      // surface springs (tilt sloshes it)
      for (let i = 0; i < N; i++) { const f = -wy[i]! * 60 - wv[i]! * 4 + (i - N / 2) * tilt * -1.2; wv[i]! += f * dt; }
      for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { const l = wy[i - 1] ?? wy[i]!, rr = wy[i + 1] ?? wy[i]!; wv[i]! += (l + rr - 2 * wy[i]!) * 18 * dt; }
      for (let i = 0; i < N; i++) wy[i]! += wv[i]! * dt * 10;
      // cursor near the surface makes ripples
      const sy = g.by - g.ch * level;
      if (ptr.on && Math.abs(ptr.y - sy) < 40 && Math.abs(ptr.x - g.cx) < g.tw / 2) { const i = Math.round(((ptr.x - (g.cx - g.tw / 2)) / g.tw) * (N - 1)); if (wv[i] !== undefined) wv[i]! += 3; }
      // pearls
      const grav = 900, liq = sy;
      for (const p of pearls) {
        p.vy += (p.y > liq ? grav * 0.55 : grav) * dt;
        if (ptr.on) {
          const dx = p.x - ptr.x, dy = p.y - ptr.y, d = Math.hypot(dx, dy);
          if (d < r * 7 && d > 0.1) { const k = (1 - d / (r * 7)) * 2600 * dt; p.vx += (dx / d) * k - (dy / d) * k * 0.8; p.vy += (dy / d) * k + (dx / d) * k * 0.8; }
        }
        if (phase === "pour" && Math.abs(p.x - g.sx) < 40) p.vy -= 400 * dt * Math.random();
        p.vx *= p.y > liq ? 0.93 : 0.99; p.vy *= p.y > liq ? 0.95 : 0.99;
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y > g.by - r - 7) { p.y = g.by - r - 7; p.vy *= -0.25; p.vx *= 0.9; }
        const hw = halfAt(g, p.y) - r;
        if (p.x < g.cx - hw) { p.x = g.cx - hw; p.vx = Math.abs(p.vx) * 0.4; }
        if (p.x > g.cx + hw) { p.x = g.cx + hw; p.vx = -Math.abs(p.vx) * 0.4; }
        if (p.y < g.ty + r) { p.y = g.ty + r; p.vy = Math.abs(p.vy); }
      }
      for (let i = 0; i < pearls.length; i++) for (let j = i + 1; j < pearls.length; j++) {
        const a = pearls[i]!, b = pearls[j]!; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
        if (d < r * 2) { const o = (r * 2 - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { a.vx += rv * nx * 0.5; a.vy += rv * ny * 0.5; b.vx -= rv * nx * 0.5; b.vy -= rv * ny * 0.5; } }
      }
      bubbles = bubbles.filter((b) => { b.y -= b.v * dt; return b.y > sy + 4; }).slice(-60);
    }

    function draw() {
      const g = geo(); const r = g.tw * 0.042;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      // backdrop disc in the current tea colour
      ctx.fillStyle = rgb(col, 0.16); ctx.beginPath(); ctx.arc(g.cx, g.by - g.ch * 0.45, g.ch * 0.62, 0, Math.PI * 2); ctx.fill();
      // shadow
      ctx.fillStyle = "rgba(35,24,21,.12)"; ctx.beginPath(); ctx.ellipse(g.cx, g.by + 4, g.tw * 0.42, 9, 0, 0, Math.PI * 2); ctx.fill();
      // brew head + gauge
      const hx = g.sx, hy = g.sy;
      ctx.fillStyle = "#2A1B14";
      ctx.beginPath(); ctx.roundRect(hx - g.tw * 0.44, hy - 34, g.tw * 0.62, 30, 10); ctx.fill();
      ctx.beginPath(); ctx.roundRect(hx - 13, hy - 8, 26, 20, [0, 0, 8, 8]); ctx.fill();
      const gx = hx - g.tw * 0.4, gy = hy - 19, gr = 26;
      ctx.fillStyle = "#FBFBF5"; ctx.strokeStyle = "#2A1B14"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#9BCB3C"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(gx, gy, gr - 7, Math.PI * 0.75 + Math.PI * 1.5 * 0.7, Math.PI * 2.25); ctx.stroke();
      ctx.strokeStyle = "#8A7A6E"; ctx.lineWidth = 1.5;
      for (let k = 0; k <= 6; k++) { const a = Math.PI * 0.75 + (Math.PI * 1.5 * k) / 6; ctx.beginPath(); ctx.moveTo(gx + Math.cos(a) * (gr - 4), gy + Math.sin(a) * (gr - 4)); ctx.lineTo(gx + Math.cos(a) * (gr - 10), gy + Math.sin(a) * (gr - 10)); ctx.stroke(); }
      const na = Math.PI * 0.75 + Math.PI * 1.5 * Math.min(1, pressure);
      ctx.strokeStyle = "#C2412A"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(na) * (gr - 8), gy + Math.sin(na) * (gr - 8)); ctx.stroke();
      ctx.fillStyle = "#2A1B14"; ctx.beginPath(); ctx.arc(gx, gy, 4, 0, Math.PI * 2); ctx.fill();
      // stream
      const sy = g.by - g.ch * level;
      if (phase === "pour") {
        const w = 5 + pressure * 6 + Math.sin(performance.now() / 40) * 0.8;
        const grd = ctx.createLinearGradient(hx - w, 0, hx + w, 0); grd.addColorStop(0, rgb(deep, 0.9)); grd.addColorStop(0.5, rgb(col, 0.95)); grd.addColorStop(1, rgb(deep, 0.9));
        ctx.fillStyle = grd; ctx.beginPath(); ctx.moveTo(hx - w * 0.6, hy + 12); ctx.lineTo(hx + w * 0.6, hy + 12); ctx.lineTo(hx + w / 2, sy + 4); ctx.lineTo(hx - w / 2, sy + 4); ctx.fill();
      }
      // cup (rotated about its base), tea stays level
      ctx.save(); ctx.translate(g.cx, g.by); ctx.rotate(tilt); ctx.translate(-g.cx, -g.by);
      const cup = new Path2D(); cup.moveTo(g.cx - g.tw / 2, g.ty); cup.lineTo(g.cx + g.tw / 2, g.ty); cup.lineTo(g.cx + g.bw / 2, g.by); cup.quadraticCurveTo(g.cx, g.by + 6, g.cx - g.bw / 2, g.by); cup.closePath();
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fill(cup);
      ctx.save(); ctx.clip(cup);
      ctx.rotate(0); ctx.translate(g.cx, g.by); ctx.rotate(-tilt); ctx.translate(-g.cx, -g.by);
      // liquid in world coordinates
      const x0 = g.cx - g.tw * 0.75, x1 = g.cx + g.tw * 0.75;
      const lg = ctx.createLinearGradient(0, sy, 0, g.by); lg.addColorStop(0, rgb(col)); lg.addColorStop(1, rgb(deep));
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x0, g.by + 20);
      for (let i = 0; i < N; i++) ctx.lineTo(g.cx - g.tw / 2 + (g.tw * i) / (N - 1), sy + wy[i]! * 1.2);
      ctx.lineTo(x1, sy + wy[N - 1]!); ctx.lineTo(x1, g.by + 20); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i < N; i++) { const x = g.cx - g.tw / 2 + (g.tw * i) / (N - 1), y = sy + wy[i]! * 1.2; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.5)"; for (const b of bubbles) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); }
      // pearls
      for (const p of pearls) { const pg = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, r * 0.1, p.x, p.y, r); pg.addColorStop(0, "#6B4A3A"); pg.addColorStop(1, "#1C120D"); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      // the client's leaves printed on the cup
      if (leaves.complete && leaves.naturalWidth) { const lw = g.tw * 0.34, lh = lw * (leaves.naturalHeight / leaves.naturalWidth); ctx.globalAlpha = 0.92; ctx.drawImage(leaves, g.cx - lw / 2, g.ty + g.ch * 0.2, lw, lh); ctx.globalAlpha = 1; }
      // glass edges + highlight
      ctx.strokeStyle = "rgba(35,24,21,.55)"; ctx.lineWidth = 2.5; ctx.stroke(cup);
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.moveTo(g.cx - g.tw * 0.42, g.ty + 8); ctx.lineTo(g.cx - g.tw * 0.34, g.ty + 8); ctx.lineTo(g.cx - g.bw * 0.3, g.by - 10); ctx.lineTo(g.cx - g.bw * 0.38, g.by - 10); ctx.fill();
      ctx.strokeStyle = "#2A1B14"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(g.cx - g.tw / 2 - 4, g.ty); ctx.lineTo(g.cx + g.tw / 2 + 4, g.ty); ctx.stroke();
      // straw
      ctx.save(); ctx.translate(g.cx + g.tw * 0.2, g.ty); ctx.rotate(-0.2);
      ctx.fillStyle = "#9BCB3C"; ctx.beginPath(); ctx.roundRect(-9, -g.ch * 0.2, 18, g.ch * 0.9, 9); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-5, -g.ch * 0.18, 4, g.ch * 0.86);
      ctx.restore();
      ctx.restore();
    }

    if (reduce) { level = 0.86; draw(); } else raf = requestAnimationFrame(frame);
    if (reduce) leaves.onload = () => draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); c.removeEventListener("click", click); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={cv} className={`block cursor-pointer ${className}`} aria-hidden="true" />;
}
