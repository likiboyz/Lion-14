/* ════════ LION·14 — moteur d'interface ════════ */

/* ── horloge Paris ── */
const clockEl = document.getElementById("clock");
function tick() {
  clockEl.textContent = new Date().toLocaleTimeString("fr-FR", {
    timeZone: "Europe/Paris",
    hour12: false,
  });
}
tick();
setInterval(tick, 1000);

document.getElementById("year").textContent = new Date().getFullYear();

/* ── ticker : duplication pour boucle infinie ── */
const track = document.getElementById("ticker-track");
track.innerHTML += track.innerHTML;

/* ── météo live (open-meteo, sans clé) ── */
const WMO = {
  0: "CIEL DÉGAGÉ", 1: "PLUTÔT DÉGAGÉ", 2: "PARTIELLEMENT NUAGEUX", 3: "COUVERT",
  45: "BROUILLARD", 48: "BROUILLARD GIVRANT", 51: "BRUINE", 53: "BRUINE", 55: "BRUINE",
  61: "PLUIE FAIBLE", 63: "PLUIE", 65: "PLUIE FORTE", 71: "NEIGE", 73: "NEIGE", 75: "NEIGE",
  80: "AVERSES", 81: "AVERSES", 82: "AVERSES FORTES", 95: "ORAGE", 96: "ORAGE", 99: "ORAGE",
};

fetch("https://api.open-meteo.com/v1/forecast?latitude=48.8339&longitude=2.3265&current=temperature_2m,weather_code")
  .then((r) => r.json())
  .then((d) => {
    const t = Math.round(d.current.temperature_2m);
    const w = WMO[d.current.weather_code] || "CONDITIONS INCONNUES";
    document.querySelectorAll("#ticker-meteo, [id='ticker-meteo']").forEach((el) => {
      el.textContent = `MÉTÉO DENFERT — ${t}°C · ${w}`;
    });
    // le ticker a été dupliqué : mettre à jour les deux occurrences
    track.querySelectorAll("span").forEach((el) => {
      if (el.textContent.includes("ACQUISITION")) el.textContent = `MÉTÉO DENFERT — ${t}°C · ${w}`;
    });
  })
  .catch(() => {});

/* ── apparition au scroll ── */
const revealObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        revealObs.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

/* ── compteurs animés ── */
function animateCount(el) {
  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || "";
  const dur = 1600;
  const start = performance.now();
  function frame(now) {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased).toLocaleString("fr-FR") + suffix;
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const countObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        animateCount(e.target);
        countObs.unobserve(e.target);
      }
    });
  },
  { threshold: 0.5 }
);
document.querySelectorAll("[data-count]").forEach((el) => countObs.observe(el));

/* ── carte : survol zone ↔ fiche quartier ── */
document.querySelectorAll(".zone").forEach((zone) => {
  const card = document.getElementById(zone.dataset.q);
  if (!card) return;
  zone.addEventListener("mouseenter", () => card.classList.add("quartier--hot"));
  zone.addEventListener("mouseleave", () => card.classList.remove("quartier--hot"));
  zone.addEventListener("click", () => card.scrollIntoView({ behavior: "smooth", block: "center" }));
  card.addEventListener("mouseenter", () => zone.classList.add("zone--hot"));
  card.addEventListener("mouseleave", () => zone.classList.remove("zone--hot"));
});

/* ── nav : lien actif au scroll ── */
const sections = [...document.querySelectorAll("section[id]")];
const navLinks = [...document.querySelectorAll(".nav__links a")];
const sectionObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) =>
        a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id)
      );
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
sections.forEach((s) => sectionObs.observe(s));

/* ── fond : grille de points dérivants ── */
const canvas = document.getElementById("grid-bg");
const ctx = canvas.getContext("2d");
let W, H, dots;

function initBg() {
  W = canvas.width = innerWidth;
  H = canvas.height = innerHeight;
  const step = 70;
  dots = [];
  for (let x = 0; x < W + step; x += step) {
    for (let y = 0; y < H + step; y += step) {
      dots.push({ x, y, phase: Math.random() * Math.PI * 2 });
    }
  }
}

function drawBg(t) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "rgba(216, 179, 92, 0.35)";
  dots.forEach((d) => {
    const a = 0.15 + 0.2 * Math.abs(Math.sin(t / 2600 + d.phase));
    ctx.globalAlpha = a;
    ctx.fillRect(d.x, d.y, 1.5, 1.5);
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(drawBg);
}

initBg();
addEventListener("resize", initBg);
requestAnimationFrame(drawBg);
