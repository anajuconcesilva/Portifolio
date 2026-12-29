/* ===== Cursor com brilho, cards inclináveis e botões magnéticos ===== */
(() => {
  const glow = document.querySelector(".cursor-glow");
  const dot = document.querySelector(".cursor-dot");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (fine) {
    document.body.classList.add("has-cursor");
    let gx = innerWidth / 2, gy = innerHeight / 2, mx = gx, my = gy;

    window.addEventListener("pointermove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
    });

    // o brilho segue com atraso, dando sensação de "líquido"
    (function follow() {
      gx += (mx - gx) * 0.12;
      gy += (my - gy) * 0.12;
      glow.style.transform = `translate(${gx}px, ${gy}px)`;
      requestAnimationFrame(follow);
    })();

    const hoverables = "a, button, .tilt, .chip, .stat, input, textarea";
    document.addEventListener("pointerover", (e) => { if (e.target.closest(hoverables)) dot.classList.add("hover"); });
    document.addEventListener("pointerout", (e) => { if (e.target.closest(hoverables)) dot.classList.remove("hover"); });
  }

  /* Tilt 3D + luz que segue o mouse */
  document.querySelectorAll(".tilt").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      if (!fine) return;
      const rx = ((y / r.height) - 0.5) * -7;
      const ry = ((x / r.width) - 0.5) * 7;
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });

  /* Botões magnéticos */
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      if (!fine) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * 0.25;
      const y = (e.clientY - (r.top + r.height / 2)) * 0.35;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
})();
