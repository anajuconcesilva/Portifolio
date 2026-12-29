/* ===== Texto que digita e apaga no início ===== */
(() => {
  const el = document.getElementById("typed");
  if (!el) return;

  const phrases = [
    "estagiária de dados",
    "graduanda em Eng. de Software",
    "técnica em Informática",
    "criadora de dashboards",
    "entusiasta de dados e software",
  ];
  let p = 0, i = 0, deleting = false;

  function tick() {
    const full = phrases[p];
    i += deleting ? -1 : 1;
    el.textContent = full.slice(0, i);

    let delay = deleting ? 35 : 75;
    if (!deleting && i === full.length) { delay = 1700; deleting = true; }
    else if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 400; }
    setTimeout(tick, delay);
  }
  tick();
})();
