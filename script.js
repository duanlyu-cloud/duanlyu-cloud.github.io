"use strict";

const langToggle = document.querySelector(".lang-toggle");
const description = document.querySelector('meta[name="description"]');
const chineseDescription = description.content;
const chineseTitle = document.title;
const languages = Array.from(document.querySelectorAll("[data-en], [data-en-label]"), (element) => ({
  element,
  chineseText: element.textContent,
  chineseLabel: element.getAttribute("aria-label"),
}));
let language = "zh";

try {
  language = localStorage.getItem("lang") === "en" ? "en" : "zh";
} catch {
  // The page still switches languages when storage is unavailable.
}

function setLanguage(nextLanguage) {
  language = nextLanguage;
  const english = language === "en";
  document.documentElement.lang = english ? "en" : "zh-CN";
  document.title = english ? "Lin Lan · Robotics & Control" : chineseTitle;
  description.content = english
    ? "Lin Lan, an M.Sc. student in control engineering interested in robotics, embodied AI, autonomous driving and aerospace."
    : chineseDescription;

  languages.forEach(({ element, chineseText, chineseLabel }) => {
    if (element.dataset.en) element.textContent = english ? element.dataset.en : chineseText;
    if (element.dataset.enLabel) element.setAttribute("aria-label", english ? element.dataset.enLabel : chineseLabel);
  });
}

const copyButton = document.querySelector("[data-copy-email]");
const copyStatus = document.querySelector(".copy-status");

langToggle.addEventListener("click", () => {
  setLanguage(language === "en" ? "zh" : "en");
  copyStatus.textContent = "";
  try {
    localStorage.setItem("lang", language);
  } catch {
    // Language changes still apply to the current page.
  }
  updateMotionLabel();
});

setLanguage(language);
langToggle.hidden = false;
document.querySelector("#year").textContent = new Date().getFullYear();

const filters = document.querySelector(".filters");
const filterButtons = filters.querySelectorAll("[data-filter]");
const projects = document.querySelectorAll(".project");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;
    filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    projects.forEach((project) => {
      project.hidden = category !== "all" && project.dataset.category !== category;
    });
  });
});
filters.hidden = false;

if (navigator.clipboard) {
  const email = document.querySelector(".contact-email");
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email.textContent);
      copyStatus.textContent = language === "en" ? "Email address copied." : "邮箱地址已复制。";
    } catch {
      copyStatus.textContent = language === "en"
        ? "Couldn’t copy automatically. Select the address above to copy it."
        : "复制失败，可以选中上方的邮箱地址手动复制。";
    }
  });
  copyButton.hidden = false;
}

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(pointer: fine)");
const motionToggle = document.querySelector(".motion-toggle");
let paused = reducedMotion.matches;

function updateMotionLabel() {
  if (language === "en") {
    motionToggle.textContent = paused ? "Play particles" : "Pause particles";
  } else {
    motionToggle.textContent = paused ? "播放粒子" : "暂停粒子";
  }
}

function initOrbit() {
  const canvas = document.querySelector("#orbit-canvas");
  const orbit = canvas.parentElement;
  const hero = orbit.closest(".hero");
  const context = canvas.getContext("2d");
  if (!context) return;

  const turn = Math.PI * 2;
  const colors = ["#e9a279", "#f8d7ab", "#a56d59", "#eec4a1", "#a1aabb"];
  const bands = [.54, .66, .72, .87, .94, 1.05, 1.19];
  const particles = colors.map((color, colorIndex) => ({
    color,
    points: Array.from({ length: [480, 420, 420, 310, 180][colorIndex] }, () => {
      const band = bands[Math.floor(Math.random() * bands.length)];
      return {
        angle: Math.random() * turn,
        radius: band + (Math.random() - .5) * (colorIndex === 4 ? .32 : .105),
        height: (Math.random() - .5) * .12,
        brightness: .28 + Math.random() * .69,
        size: .65 + Math.random() ** 3 * 2.1,
      };
    }),
  }));
  const stars = Array.from({ length: 95 }, () => ({
    x: Math.random(),
    y: Math.random(),
    brightness: .12 + Math.random() * .28,
    size: .4 + Math.random() * 1.1,
  }));

  let width = 0;
  let height = 0;
  let scale = 0;
  let visible = true;
  let frame = 0;
  let previousTime = 0;
  let age = 0;
  let pointerX = 0;
  let pointerY = 0;
  let tiltX = 0;
  let tiltY = 0;

  function draw() {
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#e7bc98";
    stars.forEach((star) => {
      context.globalAlpha = star.brightness;
      context.fillRect(star.x * width, star.y * height, star.size, star.size);
    });

    const centerX = width * .515 + tiltX * 13;
    const centerY = height * .5 + tiltY * 11;
    const angle = -.43 + tiltX * .075;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const incline = .38 + tiltY * .065;

    context.globalAlpha = 1;
    context.strokeStyle = "rgba(235, 169, 126, .14)";
    context.lineWidth = .7;
    [.56, .84, 1.16].forEach((radius) => {
      context.beginPath();
      context.ellipse(centerX, centerY, radius * scale, radius * scale * incline, angle, 0, turn);
      context.stroke();
    });

    particles.forEach(({ color, points }) => {
      context.fillStyle = color;
      points.forEach((point) => {
        const phase = point.angle + age * (.15 / point.radius);
        const depth = Math.sin(phase);
        const perspective = 1 + depth * .16;
        const x = Math.cos(phase) * point.radius * perspective;
        const y = (depth * point.radius * incline + point.height) * perspective;
        const px = centerX + (x * cos - y * sin) * scale;
        const py = centerY + (x * sin + y * cos) * scale;
        const brightness = .69 + .24 * depth + .07 * Math.cos(phase * 2.2 + age * .38);
        context.globalAlpha = point.brightness * brightness;
        context.fillRect(px, py, point.size * perspective, point.size * perspective);
      });
    });
    context.globalAlpha = 1;
  }

  function tick(time) {
    const elapsed = previousTime ? Math.min((time - previousTime) / 1000, .05) : 0;
    previousTime = time;
    age += elapsed;
    tiltX += (pointerX - tiltX) * Math.min(elapsed * 5, 1);
    tiltY += (pointerY - tiltY) * Math.min(elapsed * 5, 1);
    draw();
    frame = requestAnimationFrame(tick);
  }

  function updateAnimation() {
    cancelAnimationFrame(frame);
    previousTime = 0;
    if (visible && !paused && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    scale = Math.min(width * .37, height * .69);
    const pixelRatio = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    draw();
  }

  function setPaused(nextPaused) {
    paused = nextPaused;
    updateMotionLabel();
    updateAnimation();
  }

  hero.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || event.pointerType === "touch" || paused) return;
    const bounds = orbit.getBoundingClientRect();
    pointerX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    pointerY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
  }, { passive: true });
  hero.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
  });
  motionToggle.addEventListener("click", () => setPaused(!paused));
  reducedMotion.addEventListener("change", () => setPaused(reducedMotion.matches));
  document.addEventListener("visibilitychange", updateAnimation);

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateAnimation();
  }).observe(canvas);

  resize();
  orbit.querySelector(".orbit-fallback").hidden = true;
  updateMotionLabel();
  motionToggle.hidden = false;
}

initOrbit();
