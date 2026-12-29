/* ===== Mini dashboard: barras, linhas e rosca desenhadas em canvas =====
   Os valores abaixo são ilustrativos (autoavaliação). Edite à vontade! */
(() => {
  const canvas = document.getElementById("chart");
  const tip = document.getElementById("chart-tip");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const W = 720, H = 320;
  const C = {
    cream: "239,239,201",
    wine: "194,48,77",
    olive: "140,145,64",
  };

  /* ---------- Dados ---------- */
  const DATA = {
    stack: {
      type: "bar",
      items: [
        ["Power BI", 90], ["Python", 85], ["SQL", 85], ["DAX", 70],
        ["ML", 65], ["Flutter", 70], ["JS", 70], ["HTML/CSS", 80], ["JAVA", 70]
      ],
      unit: "%",
    },
    time: {
      type: "line",
      labels: ["2023", "2024", "2025", "2026"],
      series: [
        { name: "Programação", color: C.cream, values: [30, 50, 68, 80] },
        { name: "Dados", color: C.wine, values: [10, 25, 55, 85] },
      ],
      unit: "%",
    },
    split: {
      type: "donut",
      items: [["Analítica", 45, C.wine], ["Estrutural", 30, C.olive], ["Machine learning", 25, C.cream]],
      unit: "%",
    },
  };

  let mode = "stack";
  let progress = 0;         // 0 → 1, animação de entrada
  let hit = [];             // áreas clicáveis/hover do desenho atual
  let hover = -1;

  /* ---------- Canvas nítido em telas retina ---------- */
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = rect.width || W;
    canvas.width = cssW * dpr;
    canvas.height = cssW * (H / W) * dpr;
    ctx.setTransform((cssW * dpr) / W, 0, 0, (cssW * dpr) / W, 0, 0);
  }

  const ease = (t) => 1 - Math.pow(1 - t, 3);

  function grid(max) {
    ctx.font = "11px 'Fira Code', monospace";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let v = 0; v <= max; v += 25) {
      const y = 280 - (v / max) * 240;
      ctx.strokeStyle = `rgba(${C.cream},0.1)`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(50, y); ctx.lineTo(700, y); ctx.stroke();
      ctx.fillStyle = `rgba(${C.cream},0.55)`;
      ctx.fillText(v, 40, y);
    }
  }

  /* ---------- Barras ---------- */
  function drawBars(d) {
    grid(100);
    const n = d.items.length;
    const slot = 650 / n;
    const bw = slot * 0.5;
    hit = [];
    d.items.forEach(([label, v], i) => {
      const x = 50 + slot * i + (slot - bw) / 2;
      const delay = Math.min(1, Math.max(0, progress * 1.6 - i * 0.1));
      const h = (v / 100) * 240 * ease(delay);
      const y = 280 - h;
      const on = hover === i;

      const g = ctx.createLinearGradient(0, y, 0, 280);
      g.addColorStop(0, `rgba(${C.wine},${on ? 1 : 0.9})`);
      g.addColorStop(1, `rgba(100,0,23,${on ? 0.9 : 0.55})`);
      ctx.fillStyle = g;
      ctx.shadowColor = `rgba(${C.wine},${on ? 0.9 : 0})`;
      ctx.shadowBlur = on ? 24 : 0;
      ctx.beginPath();
      ctx.roundRect(x, y, bw, h, [10, 10, 0, 0]);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = `rgba(${C.cream},${on ? 1 : 0.75})`;
      ctx.font = "12px 'Poppins', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(label, x + bw / 2, 292);

      hit.push({ x, y: 40, w: bw, h: 240, cx: x + bw / 2, cy: y, text: `${label}: ${v}${d.unit}` });
    });
  }

  /* ---------- Linhas ---------- */
  function drawLines(d) {
    grid(100);
    const n = d.labels.length;
    const xs = d.labels.map((_, i) => 90 + (i * (580)) / (n - 1));
    hit = [];

    ctx.font = "12px 'Poppins', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    d.labels.forEach((l, i) => { ctx.fillStyle = `rgba(${C.cream},0.75)`; ctx.fillText(l, xs[i], 292); });

    d.series.forEach((s, si) => {
      const pts = s.values.map((v, i) => [xs[i], 280 - (v / 100) * 240]);
      const reveal = ease(progress) * (n - 1);   // quantos segmentos já aparecem

      ctx.strokeStyle = `rgba(${s.color},1)`;
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.shadowColor = `rgba(${s.color},0.8)`;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < n; i++) {
        const k = Math.min(1, Math.max(0, reveal - (i - 1)));
        if (k <= 0) break;
        ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      pts.forEach(([x, y], i) => {
        if (reveal < i) return;
        const on = hover === si * 10 + i;
        ctx.fillStyle = on ? `rgba(${C.cream},1)` : `rgba(${s.color},1)`;
        ctx.beginPath(); ctx.arc(x, y, on ? 8 : 5, 0, Math.PI * 2); ctx.fill();
        hit.push({ circle: true, cx: x, cy: y, r: 16, id: si * 10 + i, text: `${s.name} ${d.labels[i]}: ${s.values[i]}${d.unit}` });
      });

      // legenda
      ctx.fillStyle = `rgba(${s.color},1)`;
      ctx.fillRect(520 + si * 100 - 10, 14, 10, 10);
      ctx.fillStyle = `rgba(${C.cream},0.85)`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(s.name, 520 + si * 100 + 6, 19);
    });
  }

  /* ---------- Rosca ---------- */
  function drawDonut(d) {
    const cx = 250, cy = 165, R = 120, r = 70;
    const total = d.items.reduce((a, b) => a + b[1], 0);
    let a0 = -Math.PI / 2;
    hit = [];

    d.items.forEach(([label, v, color], i) => {
      const sweep = (v / total) * Math.PI * 2 * ease(progress);
      const on = hover === i;
      const rr = on ? R + 10 : R;

      ctx.fillStyle = `rgba(${color},${on ? 1 : 0.85})`;
      ctx.shadowColor = `rgba(${color},${on ? 0.9 : 0})`;
      ctx.shadowBlur = on ? 26 : 0;
      ctx.beginPath();
      ctx.arc(cx, cy, rr, a0, a0 + sweep);
      ctx.arc(cx, cy, r, a0 + sweep, a0, true);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      const full = (v / total) * Math.PI * 2;
      hit.push({ arc: true, cx, cy, r0: r, r1: R + 10, a0, a1: a0 + full, id: i, text: `${label}: ${v}${d.unit}`, tx: cx + Math.cos(a0 + full / 2) * R, ty: cy + Math.sin(a0 + full / 2) * R });
      a0 += (v / total) * Math.PI * 2;

      // legenda ao lado
      ctx.fillStyle = `rgba(${color},1)`;
      ctx.fillRect(450, 100 + i * 34, 12, 12);
      ctx.fillStyle = `rgba(${C.cream},${on ? 1 : 0.8})`;
      ctx.font = "14px 'Poppins', sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(`${label} · ${v}${d.unit}`, 472, 107 + i * 34);
    });

    ctx.fillStyle = `rgba(${C.cream},1)`;
    ctx.font = "700 26px 'Fraunces', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Dados", cx, cy - 8);
    ctx.font = "12px 'Fira Code', monospace";
    ctx.fillStyle = `rgba(${C.cream},0.6)`;
    ctx.fillText("foco no estágio", cx, cy + 16);
  }

  /* ---------- Loop de animação ---------- */
  function render() {
    ctx.clearRect(0, 0, W, H);
    const d = DATA[mode];
    if (d.type === "bar") drawBars(d);
    else if (d.type === "line") drawLines(d);
    else drawDonut(d);
  }

  let raf;
  function play() {
    cancelAnimationFrame(raf);
    progress = 0;
    const start = performance.now();
    const loop = (now) => {
      progress = Math.min(1, (now - start) / 1100);
      render();
      if (progress < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  /* ---------- Interação ---------- */
  function pointer(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) * W) / rect.width, y: ((e.clientY - rect.top) * H) / rect.height, rect };
  }

  canvas.addEventListener("pointermove", (e) => {
    if (progress < 1) return;
    const { x, y, rect } = pointer(e);
    let found = null, id = -1;

    hit.forEach((h, i) => {
      if (h.circle) {
        if (Math.hypot(x - h.cx, y - h.cy) <= h.r) { found = h; id = h.id; }
      } else if (h.arc) {
        const dist = Math.hypot(x - h.cx, y - h.cy);
        let ang = Math.atan2(y - h.cy, x - h.cx);
        while (ang < -Math.PI / 2) ang += Math.PI * 2;
        if (dist >= h.r0 && dist <= h.r1 && ang >= h.a0 && ang <= h.a1) { found = h; id = h.id; }
      } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        found = h; id = i;
      }
    });

    if (id !== hover) { hover = id; render(); }

    if (found) {
      const sx = rect.width / W;
      const tx = found.arc ? found.tx : (found.cx ?? x);
      const ty = found.arc ? found.ty : (found.cy ?? y);
      tip.textContent = found.text;
      tip.style.left = `${tx * sx}px`;
      tip.style.top = `${ty * sx}px`;
      tip.classList.add("show");
    } else {
      tip.classList.remove("show");
    }
  });

  canvas.addEventListener("pointerleave", () => { hover = -1; tip.classList.remove("show"); render(); });

  document.querySelectorAll(".dash-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".dash-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      mode = btn.dataset.chart;
      hover = -1;
      tip.classList.remove("show");
      play();
    });
  });

  window.addEventListener("resize", () => { resize(); render(); });

  // só anima quando o gráfico aparece na tela
  resize();
  render();
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) { play(); obs.disconnect(); }
  }, { threshold: 0.4 }).observe(canvas);
})();
