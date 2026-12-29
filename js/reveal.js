/* ===== Revelar ao rolar, contadores e barras de idioma ===== */
(() => {
  const countUp = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const start = performance.now();
    const dur = 1600;
    const step = (now) => {
      const k = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("in");
      // depois da entrada, devolve o controle de transições aos efeitos de hover
      setTimeout(() => {
        el.style.transitionDelay = "";
        el.classList.remove("reveal", "in");
      }, 1700);
      el.querySelectorAll("[data-count]").forEach(countUp);
      el.querySelectorAll(".bar span[data-w]").forEach((s, idx) => {
        setTimeout(() => { s.style.width = `${s.dataset.w}%`; }, 250 + idx * 200);
      });
      io.unobserve(el);
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".reveal").forEach((el, i) => {
    // pequeno atraso em cascata para elementos irmãos
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    io.observe(el);
  });
})();
