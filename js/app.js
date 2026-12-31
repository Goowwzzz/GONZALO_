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

  // Aparición al hacer scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  document.querySelectorAll(".section__title, .card").forEach((el) => { el.classList.add("reveal"); io.observe(el); });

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
