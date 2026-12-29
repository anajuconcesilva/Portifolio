/* ===== Mural de post-its =====
   Desenhe ou escreva num post-it e cole no mural.
   Os recados ficam salvos no localStorage (só neste navegador). */
(() => {
  const KEY = "portfolio-wall-v1";
  const MAX_NOTES = 30;
  const SIZE = 320;                       // resolução interna do post-it

  const postit = document.getElementById("postit");
  const canvas = document.getElementById("note-canvas");
  const text = document.getElementById("note-text");
  const nameInput = document.getElementById("note-name");
  const board = document.getElementById("board");
  const empty = document.getElementById("board-empty");
  if (!postit) return;

  const ctx = canvas.getContext("2d");
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const PAPERS = ["#efefc9", "#d6d9a0", "#eab9c1", "#c9b5a5"];
  let paperIdx = 0;
  let ink = "#2f1b1a";
  let mode = "draw";
  let drawing = false;

  /* ---------- Ferramentas ---------- */
  function setMode(m) {
    mode = m;
    postit.classList.toggle("text-mode", m === "text");
    document.querySelectorAll(".mode").forEach((b) => b.classList.toggle("active", b.dataset.mode === m));
    if (m === "text") text.focus();
  }
  document.querySelectorAll(".mode").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));

  document.querySelectorAll(".swatch").forEach((b) => b.addEventListener("click", () => {
    ink = b.dataset.ink;
    text.style.color = ink;
    document.querySelectorAll(".swatch").forEach((s) => s.classList.toggle("active", s === b));
    if (mode === "erase") setMode("draw");
  }));

  document.getElementById("note-color").addEventListener("click", () => {
    paperIdx = (paperIdx + 1) % PAPERS.length;
    postit.style.background = PAPERS[paperIdx];
  });

  document.getElementById("note-clear").addEventListener("click", () => {
    ctx.clearRect(0, 0, SIZE, SIZE);
    text.value = "";
  });

  /* ---------- Desenho com mouse/toque/caneta ---------- */
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) * SIZE) / r.width, ((e.clientY - r.top) * SIZE) / r.height];
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (mode === "text") return;
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    const [x, y] = pos(e);
    ctx.globalCompositeOperation = mode === "erase" ? "destination-out" : "source-over";
    ctx.strokeStyle = ink;
    ctx.lineWidth = mode === "erase" ? 22 : 3.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y + 0.01);   // permite pontinhos
    ctx.stroke();
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const [x, y] = pos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  });

  const stop = () => { drawing = false; ctx.closePath(); };
  canvas.addEventListener("pointerup", stop);
  canvas.addEventListener("pointercancel", stop);

  /* ---------- Colar no mural ---------- */
  function wrapText(c, str, maxW) {
    const lines = [];
    str.split("\n").forEach((para) => {
      let line = "";
      para.split(" ").forEach((word) => {
        const test = line ? `${line} ${word}` : word;
        if (c.measureText(test).width > maxW && line) { lines.push(line); line = word; }
        else line = test;
      });
      lines.push(line);
    });
    return lines;
  }

  async function snapshot() {
    await document.fonts.load("700 26px Caveat");
    const out = document.createElement("canvas");
    out.width = SIZE;
    out.height = SIZE;
    const c = out.getContext("2d");

    c.fillStyle = PAPERS[paperIdx];
    c.fillRect(0, 0, SIZE, SIZE);

    // texto
    if (text.value.trim()) {
      c.fillStyle = ink;
      c.font = "700 26px Caveat, cursive";
      c.textBaseline = "top";
      wrapText(c, text.value, SIZE - 44).slice(0, 9).forEach((l, i) => c.fillText(l, 22, 24 + i * 30));
    }
    // desenho por cima
    c.drawImage(canvas, 0, 0);

    // assinatura
    const who = nameInput.value.trim();
    if (who) {
      c.fillStyle = "rgba(47,27,26,0.8)";
      c.font = "700 20px Caveat, cursive";
      c.textAlign = "right";
      c.textBaseline = "alphabetic";
      c.fillText(`— ${who}`, SIZE - 16, SIZE - 14);
    }
    return out.toDataURL("image/png");
  }

  function isBlank() {
    if (text.value.trim()) return false;
    const d = ctx.getImageData(0, 0, SIZE, SIZE).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] !== 0) return false;
    return true;
  }

  /* ---------- Armazenamento ---------- */
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const save = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* sem espaço ou bloqueado */ } };

  function render() {
    board.querySelectorAll(".stuck").forEach((n) => n.remove());
    const list = load();
    empty.style.display = list.length ? "none" : "";
    list.forEach((n) => addToBoard(n, false));
  }

  function addToBoard(n, animate = true) {
    const el = document.createElement("div");
    el.className = "stuck";
    el.style.setProperty("--rot", `${n.rot}deg`);
    if (!animate) el.style.animation = "none";

    const img = document.createElement("img");
    img.src = n.img;
    img.alt = "Recado no mural";

    const del = document.createElement("button");
    del.className = "del";
    del.title = "Remover";
    del.innerHTML = "&times;";
    del.addEventListener("click", () => {
      save(load().filter((x) => x.id !== n.id));
      el.remove();
      if (!board.querySelector(".stuck")) empty.style.display = "";
    });

    el.append(img, del);
    board.appendChild(el);
  }

  document.getElementById("note-stick").addEventListener("click", async () => {
    if (isBlank()) {
      postit.animate(
        [{ transform: "rotate(-1.5deg) translateX(0)" }, { transform: "rotate(-1.5deg) translateX(-10px)" }, { transform: "rotate(-1.5deg) translateX(10px)" }, { transform: "rotate(-1.5deg) translateX(0)" }],
        { duration: 350 }
      );
      return;
    }
    const note = { id: Date.now(), img: await snapshot(), rot: +(Math.random() * 8 - 4).toFixed(1) };
    const list = [...load(), note].slice(-MAX_NOTES);
    save(list);
    empty.style.display = "none";
    addToBoard(note);

    // limpa o post-it para o próximo
    ctx.clearRect(0, 0, SIZE, SIZE);
    text.value = "";
    board.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  render();
})();
