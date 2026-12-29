/* ===== Navegação: menu mobile, link ativo, barra de progresso ===== */
(() => {
  const menuIcon = document.getElementById("menu-icon");
  const navbar = document.querySelector(".navbar");
  const links = [...navbar.querySelectorAll("a")];
  const progress = document.querySelector(".scroll-progress");

  menuIcon.addEventListener("click", () => {
    navbar.classList.toggle("open");
    menuIcon.classList.toggle("bx-x");
  });
  links.forEach((a) => a.addEventListener("click", () => {
    navbar.classList.remove("open");
    menuIcon.classList.remove("bx-x");
  }));

  // marca no menu a seção que está na tela
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => io.observe(s));

  // barra de progresso de leitura
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty("--p", `${max > 0 ? (scrollY / max) * 100 : 0}%`);
  };
  addEventListener("scroll", update, { passive: true });
  update();
})();
