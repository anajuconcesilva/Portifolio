/* ===== Fios de circuito no fundo =====
   Cada fio se desenha aos poucos, fica visível e depois desaparece.
   Clique em qualquer lugar para brotar um fio novo ali. */
(() => {
  const canvas = document.getElementById("threads");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const STEP = 26;                         // tamanho de cada segmento
  const MAX_THREADS = 16;
  const COLORS = ["239,239,201", "194,48,77", "140,145,64"]; // creme, vinho, oliva
  // direções permitidas: reto e diagonais (estilo trilha de placa)
  const DIRS = [[0, -1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1]];

  let W, H, dpr;
  let threads = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeThread(x, y) {
    const sx = x ?? Math.round((Math.random() * W) / STEP) * STEP;
    const sy = y ?? (Math.random() < 0.6 ? H + 10 : Math.random() * H);
    const pts = [[sx, sy]];
    let dir = Math.random() < 0.7 ? 0 : Math.floor(Math.random() * DIRS.length);
    const segs = 8 + Math.floor(Math.random() * 16);

    for (let i = 0; i < segs; i++) {
      // de vez em quando muda de direção (preferindo subir)
      if (Math.random() < 0.3) {
        dir = Math.random() < 0.55 ? Math.floor(Math.random() * 3) : Math.floor(Math.random() * DIRS.length);
      }
      const [dx, dy] = DIRS[dir];
      const len = STEP * (1 + Math.floor(Math.random() * 3));
      const [px, py] = pts[pts.length - 1];
      pts.push([px + dx * len, py + dy * len]);
    }

    // comprimento total para animar o desenho
    let total = 0;
    const lens = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      lens.push(l);
      total += l;
    }

    return {
      pts, lens, total,
      color: COLORS[Math.random() < 0.6 ? 0 : Math.random() < 0.7 ? 1 : 2],
      width: Math.random() < 0.25 ? 1.6 : 1,
      drawn: 0,
      speed: 120 + Math.random() * 160,  // px por segundo
      hold: 1.5 + Math.random() * 3,     // segundos visível
      fade: 1,
      state: "draw",
      maxAlpha: 0.14 + Math.random() * 0.26,
    };
  }

  function drawThread(t) {
    const a = t.maxAlpha * t.fade;
    ctx.strokeStyle = `rgba(${t.color},${a})`;
    ctx.fillStyle = `rgba(${t.color},${a})`;
    ctx.lineWidth = t.width;
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(t.pts[0][0], t.pts[0][1]);
    let remaining = t.drawn;
    let ex = t.pts[0][0], ey = t.pts[0][1];

    for (let i = 1; i < t.pts.length && remaining > 0; i++) {
      const l = t.lens[i - 1];
      const k = Math.min(1, remaining / l);
      ex = t.pts[i - 1][0] + (t.pts[i][0] - t.pts[i - 1][0]) * k;
      ey = t.pts[i - 1][1] + (t.pts[i][1] - t.pts[i - 1][1]) * k;
      ctx.lineTo(ex, ey);
      remaining -= l;
    }
    ctx.stroke();

    // nó no começo e "pontinha" brilhante na ponta que está desenhando
    ctx.beginPath();
    ctx.arc(t.pts[0][0], t.pts[0][1], 3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ex, ey, t.state === "draw" ? 3.2 : 2.6, 0, Math.PI * 2);
    if (t.state === "draw") {
      ctx.shadowBlur = 12;
      ctx.shadowColor = `rgba(${t.color},0.9)`;
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      ctx.stroke();
    }
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, W, H);

    for (const t of threads) {
      if (t.state === "draw") {
        t.drawn += t.speed * dt;
        if (t.drawn >= t.total) { t.drawn = t.total; t.state = "hold"; }
      } else if (t.state === "hold") {
        t.hold -= dt;
        if (t.hold <= 0) t.state = "fade";
      } else {
        t.fade -= dt * 0.7;
      }
      drawThread(t);
    }

    threads = threads.filter((t) => t.fade > 0);
    while (threads.length < MAX_THREADS && Math.random() < 0.08) threads.push(makeThread());

    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  // clique cria um fio novo a partir do ponto clicado
  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest("canvas, textarea, input, button, a")) return;
    threads.push(makeThread(e.clientX, e.clientY));
  });

  resize();
  if (reduce) {
    // sem animação: desenha alguns fios estáticos
    for (let i = 0; i < 10; i++) { const t = makeThread(); t.drawn = t.total; drawThread(t); }
  } else {
    for (let i = 0; i < 8; i++) threads.push(makeThread());
    requestAnimationFrame(frame);
  }
})();
