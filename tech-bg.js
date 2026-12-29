/* ============================================================
   Animated Tech Network Background
   Glowing nodes connected by circuit-like lines, plus drifting
   binary / hex glyphs for a "tech" feel (no plain dots).
   ============================================================ */
(function () {
  const canvas = document.getElementById('techCanvas');
  if (!canvas) return;
  if (
    document.body.classList.contains('portfolio-home') ||
    document.body.classList.contains('project-page')
  ) return;
  const ctx = canvas.getContext('2d');

  let width, height, dpr;
  let nodes = [];
  let glyphs = [];
  const colors = ['#22d3ee', '#9333ea', '#ec4899', '#14b8a6'];
  const glyphChars = ['0', '1', '</>', '{ }', '01', '10', 'AI', '</', '#', '10', '01', '{}'];

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initNodes();
  }

  function initNodes() {
    const count = Math.max(28, Math.min(70, Math.floor((width * height) / 26000)));
    nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 1.2,
        color: colors[i % colors.length],
        pulse: Math.random() * Math.PI * 2
      });
    }
    const glyphCount = Math.max(6, Math.min(16, Math.floor(width / 140)));
    glyphs = [];
    for (let i = 0; i < glyphCount; i++) {
      glyphs.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vy: -(Math.random() * 0.18 + 0.06),
        vx: (Math.random() - 0.5) * 0.08,
        char: glyphChars[Math.floor(Math.random() * glyphChars.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.25 + 0.08,
        size: Math.random() * 10 + 11
      });
    }
  }

  function step() {
    ctx.clearRect(0, 0, width, height);

    // drifting glyphs (binary / code fragments)
    ctx.textBaseline = 'middle';
    for (const g of glyphs) {
      g.y += g.vy;
      g.x += g.vx;
      if (g.y < -30) { g.y = height + 20; g.x = Math.random() * width; }
      if (g.x < -30) g.x = width + 20;
      if (g.x > width + 30) g.x = -20;
      ctx.font = g.size + 'px "Courier New", monospace';
      ctx.fillStyle = hexToRgba(g.color, g.alpha);
      ctx.fillText(g.char, g.x, g.y);
    }

    // connecting lines (circuit links)
    const maxDist = Math.min(160, width / 6);
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.18;
          ctx.strokeStyle = hexToRgba('#22d3ee', alpha);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // nodes (glowing points)
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      n.pulse += 0.02;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;

      const glow = (Math.sin(n.pulse) + 1) / 2;
      const radius = n.r + glow * 1.2;

      ctx.beginPath();
      const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, radius * 6);
      grad.addColorStop(0, hexToRgba(n.color, 0.55 + glow * 0.25));
      grad.addColorStop(1, hexToRgba(n.color, 0));
      ctx.fillStyle = grad;
      ctx.arc(n.x, n.y, radius * 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.fillStyle = hexToRgba(n.color, 0.9);
      ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!prefersReduced) requestAnimationFrame(step);
  }

  function hexToRgba(hex, alpha) {
    const c = hex.replace('#', '');
    const r = parseInt(c.substring(0, 2), 16);
    const g = parseInt(c.substring(2, 4), 16);
    const b = parseInt(c.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  window.addEventListener('resize', resize);
  resize();
  step();
  if (prefersReduced) {
    // draw a single static frame for users who prefer reduced motion
    ctx.clearRect(0, 0, width, height);
  }
})();
