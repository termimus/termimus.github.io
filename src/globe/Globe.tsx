import { useEffect, useRef } from "react";
import { arcPath, landDots, serversNear, toVec, visitorPosition, type Vec } from "./geo";

const INTRO_MS = 2200;
const MAX_TILT = 0.9;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

function mountGlobe(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dots = landDots();
  const { lat, lon } = visitorPosition();
  const you = toVec(lat, lon);
  const servers = serversNear(you);
  const arcs = servers.map((s) => arcPath(you, s.pos));

  // Face the middle of the visitor's own network, not a fixed meridian.
  const mid = [you, you, ...servers.map((s) => s.pos)].reduce<Vec>((m, p) => [m[0] + p[0], m[1] + p[1], m[2] + p[2]], [0, 0, 0]);
  const homeYaw = Math.atan2(mid[0], mid[2]);
  const homeTilt = clamp(Math.atan2(mid[1], Math.hypot(mid[0], mid[2])), -0.35, 0.55);

  let size = 0, labelEdge = 0, dragYaw = 0, dragTilt = 0, spin = 0;
  let pointer: { id: number; x: number; y: number } | null = null;
  let start = 0, frame = 0, visible = false;

  const draw = (now: number) => {
    const elapsed = now - start;
    const intro = still ? 1 : easeOut(clamp(elapsed / INTRO_MS, 0, 1));
    const drift = still ? 0 : Math.sin(Math.max(0, elapsed - INTRO_MS) / 9000) * 0.16;
    const scroll = still ? 0 : window.scrollY / 1400;
    const yaw = homeYaw + dragYaw + drift - scroll + (1 - intro) * 0.9;
    const tilt = clamp(homeTilt + dragTilt, -MAX_TILT, MAX_TILT);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
    const c = size / 2;
    // Leaves room for the arcs, which rise above the surface.
    const R = size * 0.43;
    const project = ([x, y, z]: Vec): Vec => {
      const rx = x * cy - z * sy, rz = x * sy + z * cy;
      return [c + R * rx, c - R * (y * ct - rz * st), y * st + rz * ct];
    };
    const hidden = ([x, y, z]: Vec) => z < 0 && Math.hypot(x - c, y - c) < R;

    ctx.clearRect(0, 0, size, size);

    const ocean = ctx.createRadialGradient(c - R * 0.45, c - R * 0.55, R * 0.1, c, c, R);
    ocean.addColorStop(0, "#1b2a3a");
    ocean.addColorStop(0.6, "#111b27");
    ocean.addColorStop(1, "#0c131c");
    ctx.fillStyle = ocean;
    ctx.beginPath();
    ctx.arc(c, c, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2c4052";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Three depth bands: one fill per band is far cheaper than one per dot.
    const bands = [new Path2D(), new Path2D(), new Path2D()];
    for (const dot of dots) {
      const [x, y, z] = project(dot);
      if (z < 0.04) continue;
      const r = R * 0.0068 * (0.45 + 0.55 * z);
      const path = bands[z < 0.3 ? 0 : z < 0.62 ? 1 : 2];
      path.moveTo(x + r, y);
      path.arc(x, y, r, 0, Math.PI * 2);
    }
    ["#3d5568", "#6d8ba0", "#a5bfce"].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fill(bands[i]);
    });

    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.textBaseline = "middle";
    const label = (text: string, x: number, y: number, color: string) => {
      const w = ctx.measureText(text).width;
      const left = x + w + 20 > labelEdge ? x - w - 20 : x + 8;
      ctx.fillStyle = "#0a0e14e0";
      ctx.beginPath();
      ctx.roundRect(left, y - 11, w + 12, 22, 4);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.fillText(text, left + 6, y + 1);
    };
    const marker = (p: Vec, r: number, color: string) => {
      ctx.fillStyle = "#0a0e14";
      ctx.beginPath();
      ctx.arc(p[0], p[1], r + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
      ctx.fill();
    };

    const reach = arcs.map((_, i) => (still ? 1 : easeOut(clamp((elapsed - 900 - i * 220) / 1100, 0, 1))));
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    arcs.forEach((arc, i) => {
      const end = Math.floor(reach[i] * (arc.length - 1));
      ctx.beginPath();
      let pen = false;
      for (let k = 0; k <= end; k++) {
        const p = project(arc[k]);
        if (hidden(p)) { pen = false; continue; }
        if (pen) ctx.lineTo(p[0], p[1]);
        else ctx.moveTo(p[0], p[1]);
        pen = true;
      }
      ctx.stroke();
    });
    servers.forEach((s, i) => {
      const p = project(s.pos);
      if (p[2] < 0.08 || reach[i] < 1) return;
      marker(p, 4, "#3fb950");
      label(s.name, p[0], p[1], "#d5dee7");
    });
    const home = project(you);
    if (home[2] > 0.05) {
      marker(home, 6, "#00d2b4");
      label("You", home[0], home[1], "#00d2b4");
    }
  };

  const tick = (now: number) => {
    start ||= now;
    if (!pointer) {
      dragYaw += spin;
      spin *= 0.94;
    }
    draw(now);
    frame = visible && !still ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!frame && size) frame = requestAnimationFrame(tick); };

  const resize = new ResizeObserver(([entry]) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = entry.contentRect.width;
    // The canvas can bleed past the viewport; labels must not.
    labelEdge = Math.min(size, document.documentElement.clientWidth - canvas.getBoundingClientRect().left);
    canvas.width = canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wake();
  });
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  resize.observe(canvas);
  seen.observe(canvas);
  document.fonts?.load('500 13px "JetBrains Mono"').then(wake, () => {});

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
    spin = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (pointer?.id !== e.pointerId) return;
    const k = 1 / (size * 0.43);
    spin = still ? 0 : -(e.clientX - pointer.x) * k;
    dragYaw -= (e.clientX - pointer.x) * k;
    dragTilt = clamp(dragTilt + (e.clientY - pointer.y) * k, -MAX_TILT - homeTilt, MAX_TILT - homeTilt);
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
    wake();
  };
  const up = (e: PointerEvent) => { if (pointer?.id === e.pointerId) pointer = null; };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  return () => {
    cancelAnimationFrame(frame);
    frame = 0;
    size = 0;
    resize.disconnect();
    seen.disconnect();
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
  };
}

export default function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => mountGlobe(ref.current!), []);
  return <canvas ref={ref} className="globe" role="img" aria-label="Globe showing SSH connections running straight from your location to servers around the world" />;
}
