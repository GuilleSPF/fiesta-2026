const palette = [
  "#e0ee32",
  "#ff7758",
  "#b6a0ff",
  "#22cbbd",
  "#fc52a5",
  "#ffe9ae",
  "#559aff",
];
const motion = matchMedia("(prefers-reduced-motion: reduce)");

// Each plume expands from a point, loses horizontal speed and falls under gravity.
export function burst(host = document.body) {
  if (
    motion.matches ||
    document.hidden ||
    (host instanceof HTMLDialogElement && !host.open)
  )
    return;
  const welcome = host === document.body;
  const canvas = document.createElement("canvas");
  canvas.className = "celebration";
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  host.append(canvas);
  const { width, height } = canvas.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.scale(scale, scale);
  const pieces = [];

  function plume(x, y, direction, spread, power, count, delay) {
    for (let i = 0; i < count; i++) {
      const angle = direction + (Math.random() - 0.5) * spread;
      const speed = power * (0.42 + Math.random() * 0.68);
      pieces.push({
        x: x * width,
        y: y * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        delay: delay + Math.random() * 0.055,
        gravity: 350 + Math.random() * 200,
        size: (welcome ? 5 : 3) + Math.random() * 5,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 12,
        color: palette[i % palette.length],
        shape: i % 4,
      });
    }
  }
  const reach = Math.min(980, Math.max(465, width * 0.92));
  if (welcome) {
    plume(0.5, 0.39, -Math.PI / 2, Math.PI * 2, reach * 0.68, 76, 0);
    plume(0.015, 0.73, -0.88, 1.02, reach, 57, 0.13);
    plume(0.985, 0.73, -Math.PI + 0.88, 1.02, reach, 57, 0.13);
  } else {
    plume(0.5, 0.42, -Math.PI / 2, Math.PI * 2, reach * 0.45, 48, 0);
  }
  const duration = welcome ? 2.55 : 1.25;
  let start;
  function frame(now) {
    start ??= now;
    const elapsed = (now - start) / 1000;
    if (
      elapsed >= duration ||
      motion.matches ||
      document.hidden ||
      !canvas.isConnected
    ) {
      canvas.remove();
      return;
    }
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = Math.min(1, (duration - elapsed) / 0.4);
    for (const piece of pieces) {
      const t = elapsed - piece.delay;
      if (t < 0) continue;
      const travel = (1 - Math.exp(-1.25 * t)) / 1.25;
      ctx.save();
      ctx.translate(
        piece.x + piece.vx * travel + 9 * t * Math.sin(t * 5 + piece.phase),
        piece.y + piece.vy * travel + 0.5 * piece.gravity * t * t,
      );
      ctx.rotate(piece.phase + t * piece.spin);
      ctx.scale(0.28 + 0.72 * Math.abs(Math.cos(t * 5 + piece.phase)), 1);
      ctx.fillStyle = piece.color;
      if (piece.shape === 0) {
        ctx.beginPath();
        ctx.arc(0, 0, piece.size * 0.66, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(
          -piece.size / 2,
          -piece.size,
          piece.size,
          piece.size * (piece.shape === 1 ? 3.2 : 1.7),
        );
      }
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export function welcomeBurst() {
  function enter() {
    if (document.hidden) return;
    document.removeEventListener("visibilitychange", enter);
    requestAnimationFrame(() => burst());
  }
  document.addEventListener("visibilitychange", enter);
  enter();
}
