const specimens = {
  moonflower: {
    number: "NH — 001 / NIGHT BLOOM",
    name: "月见草",
    latin: "Oenothera biennis",
    note: "黄昏之后，四枚淡黄色花瓣依次舒展。它不参与白昼的竞争，只在温度下降时完成一次无声的开放。",
    family: "柳叶菜科 · 月见草属",
    place: "东侧温室 / 北纬 31.23°",
    time: "19:48 — 05:12",
    scent: "青草、冷蜡与微弱的柠檬",
    art: "moonflower"
  },
  nightjasmine: {
    number: "NH — 014 / SCENT PHENOMENON",
    name: "夜香木",
    latin: "Cestrum nocturnum",
    note: "花朵小而苍白，却能在空气里建立一条清晰的路径。观察它时，嗅觉往往比视觉更早抵达。",
    family: "茄科 · 夜香树属",
    place: "旧植物园 / 东南侧入口",
    time: "20:20 — 03:56",
    scent: "白花、蜂蜜与潮湿的木器",
    art: "nightjasmine"
  },
  moonmoss: {
    number: "NH — 027 / MICRO COLONY",
    name: "月影苔",
    latin: "Bryum argenteum",
    note: "细小的叶尖把月光留在表面，组成一个几乎不被察觉的群落。它们不追逐亮处，却让暗处有了层次。",
    family: "真藓科 · 真藓属",
    place: "北墙裂缝 / 旧砖区",
    time: "任何无直射光的时刻",
    scent: "雨水、石头与干净的土壤",
    art: "nightjasmine"
  }
};

const order = ["moonflower", "nightjasmine", "moonmoss"];
let activeSpecimen = order[0];
const dialog = document.querySelector("#specimen-dialog");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function populateDialog(key) {
  const item = specimens[key];
  const sourceCard = document.querySelector(`[data-specimen="${key}"]`);
  const sourceArt = sourceCard?.querySelector("svg");
  activeSpecimen = key;

  document.querySelector("#dialog-kicker").textContent = item.number;
  document.querySelector("#dialog-title").textContent = item.name;
  document.querySelector("#dialog-latin").textContent = item.latin;
  document.querySelector("#dialog-note").textContent = item.note;
  document.querySelector("#dialog-family").textContent = item.family;
  document.querySelector("#dialog-place").textContent = item.place;
  document.querySelector("#dialog-time").textContent = item.time;
  document.querySelector("#dialog-scent").textContent = item.scent;

  const artContainer = document.querySelector("#dialog-art");
  artContainer.innerHTML = "";
  if (sourceArt) {
    artContainer.append(sourceArt.cloneNode(true));
  }
}

function openSpecimen(key) {
  populateDialog(key);
  document.body.classList.add("dialog-open");
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function closeSpecimen() {
  dialog.close();
}

document.querySelectorAll("[data-specimen]").forEach((card) => {
  card.addEventListener("click", () => openSpecimen(card.dataset.specimen));
});

document.querySelector(".dialog-close").addEventListener("click", closeSpecimen);
document.querySelector(".dialog-next").addEventListener("click", () => {
  const currentIndex = order.indexOf(activeSpecimen);
  populateDialog(order[(currentIndex + 1) % order.length]);
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeSpecimen();
});

dialog.addEventListener("close", () => {
  document.body.classList.remove("dialog-open");
});

document.querySelectorAll("#random-specimen, #random-specimen-secondary").forEach((button) => {
  button.addEventListener("click", () => {
    const currentIndex = order.indexOf(activeSpecimen);
    const nextIndex = (currentIndex + 1 + Math.floor(Math.random() * (order.length - 1))) % order.length;
    openSpecimen(order[nextIndex]);
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const progress = document.querySelector(".scroll-progress");
function updateScrollProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progress.style.setProperty("--scroll", `${amount}%`);
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
updateScrollProgress();

if (!reduceMotion) {
  window.addEventListener("pointermove", (event) => {
    document.documentElement.style.setProperty("--cursor-x", `${event.clientX}px`);
    document.documentElement.style.setProperty("--cursor-y", `${event.clientY}px`);
  }, { passive: true });
}

const canvas = document.querySelector("#spores");
const context = canvas.getContext("2d");
let particles = [];
let animationFrame = 0;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  createParticles();
}

function createParticles() {
  const count = Math.min(64, Math.max(24, Math.floor(window.innerWidth / 24)));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: Math.random() * 1.25 + .35,
    speed: Math.random() * .15 + .04,
    drift: Math.random() * .18 - .09,
    alpha: Math.random() * .32 + .08,
    phase: Math.random() * Math.PI * 2
  }));
}

function drawSpores(time = 0) {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles.forEach((particle) => {
    particle.y -= particle.speed;
    particle.x += particle.drift + Math.sin(time * .0003 + particle.phase) * .04;
    if (particle.y < -5) {
      particle.y = window.innerHeight + 5;
      particle.x = Math.random() * window.innerWidth;
    }
    if (particle.x < -5) particle.x = window.innerWidth + 5;
    if (particle.x > window.innerWidth + 5) particle.x = -5;

    const flicker = particle.alpha * (0.72 + Math.sin(time * .001 + particle.phase) * .28);
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fillStyle = `rgba(216, 255, 166, ${flicker})`;
    context.fill();
  });
  animationFrame = requestAnimationFrame(drawSpores);
}

if (!reduceMotion) {
  resizeCanvas();
  drawSpores();
  window.addEventListener("resize", resizeCanvas);
}

function moonPercent() {
  const knownNewMoon = new Date("2026-11-09T07:02:00Z").getTime();
  const synodicMonth = 29.530588853 * 24 * 60 * 60 * 1000;
  const age = ((Date.now() - knownNewMoon) % synodicMonth + synodicMonth) % synodicMonth;
  const illumination = Math.round((1 - Math.cos((age / synodicMonth) * Math.PI * 2)) * 50);
  return Math.min(100, Math.max(0, illumination));
}

document.querySelector("#moon-percent").textContent = `${moonPercent()}%`;

document.querySelector("#night-letter").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.querySelector("#email");
  const message = document.querySelector("#form-message");
  if (!email.checkValidity()) {
    message.textContent = "请填写一个有效的邮箱地址。";
    return;
  }
  message.textContent = "已收下。下一封信会在新月之后抵达。";
  email.value = "";
});

window.addEventListener("beforeunload", () => cancelAnimationFrame(animationFrame));
