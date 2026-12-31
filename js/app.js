// Interacciones de la interfaz
(function () {
  document.getElementById("year").textContent = new Date().getFullYear();

  // Menú móvil
  const toggle = document.querySelector(".nav__toggle");
  const links = document.querySelector(".nav__links");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => links.classList.remove("open")));

  // Texto que se escribe solo
  const typed = document.querySelector(".typed");
  const words = typed.dataset.words.split("|");
  let w = 0, ch = 0, deleting = false;
  (function type() {
    const word = words[w];
    ch += deleting ? -1 : 1;
    typed.textContent = word.slice(0, ch);
    let delay = deleting ? 40 : 80;
    if (!deleting && ch === word.length) { deleting = true; delay = 1800; }
    else if (deleting && ch === 0) { deleting = false; w = (w + 1) % words.length; delay = 400; }
    setTimeout(type, delay);
  })();

  // Tarjetas con inclinación 3D
  const fine = window.matchMedia("(pointer: fine)").matches;
  if (!fine) {
    document.querySelector(".hero__hint").textContent = "↓ desliza · toca la pantalla o inclina tu celular";
  }
  document.querySelectorAll(".tilt").forEach((card) => {
    if (!fine) {
      // En celular: al tocar, la tarjeta se inclina hacia el dedo
      card.addEventListener("touchstart", (e) => {
        const r = card.getBoundingClientRect(), t = e.touches[0];
        const x = (t.clientX - r.left) / r.width - 0.5;
        const y = (t.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(.98)`;
      }, { passive: true });
      ["touchend", "touchcancel"].forEach((ev) => card.addEventListener(ev, () => { card.style.transform = ""; }));
      return;
    }
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateZ(10px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });

  // Títulos: cada letra en su propio <span> para que aparezcan una por una
  document.querySelectorAll(".section__title, .hero__name").forEach((title) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...n.textContent].forEach((chr) => {
            const s = document.createElement("span");
            s.className = "char";
            s.textContent = chr;
            s.style.setProperty("--i", i++);
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    };
    walk(title);
    title.setAttribute("aria-label", title.textContent);
  });

  // Elementos de cada sección aparecen en cascada
  document.querySelectorAll("main > section").forEach((sec) => {
    sec.querySelectorAll(".card, .hero__kicker, .hero__role, .hero__actions, .tags li").forEach((el, n) => {
      el.classList.add("reveal");
      el.style.setProperty("--d", (Math.min(n, 12) * 0.07).toFixed(2) + "s");
    });
  });

  // Al entrar a una sección se animan sus elementos; al salir se esconden
  // para que vuelvan a aparecer la próxima vez (efecto de "cambio de página")
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => en.target.classList.toggle("in-view", en.isIntersecting));
  }, { threshold: 0, rootMargin: "-15% 0px -15% 0px" });
  document.querySelectorAll("main > section").forEach((s) => io.observe(s));
  document.getElementById("inicio").classList.add("in-view");

  // Indicador lateral de sección
  const names = ["Inicio", "Sobre mí", "Habilidades", "Proyectos", "Servicios", "Trayectoria", "Contacto"];
  const ind = document.createElement("div");
  ind.className = "indicator mono";
  ind.innerHTML = `<span class="indicator__num">01</span><span class="indicator__bar"><i></i></span><span class="indicator__name">${names[0]}</span>`;
  document.body.appendChild(ind);
  const num = ind.querySelector(".indicator__num"), nm = ind.querySelector(".indicator__name"), bar = ind.querySelector("i");
  document.addEventListener("section-change", (e) => {
    const i = e.detail;
    ind.classList.remove("swap"); void ind.offsetWidth; ind.classList.add("swap");
    num.textContent = String(i + 1).padStart(2, "0");
    nm.textContent = names[i] || "";
    bar.style.transform = `scaleY(${(i + 1) / names.length})`;
  });

  // Copiar correo
  const toast = document.getElementById("toast");
  document.querySelector(".contact__email").addEventListener("click", async (e) => {
    const email = e.currentTarget.dataset.email;
    try { await navigator.clipboard.writeText(email); }
    catch { window.location.href = "mailto:" + email; return; }
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2200);
  });
})();
