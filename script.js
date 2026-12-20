"use strict";

/* ── Language switching (ZH / EN) ─────────────────────────────────────────── */
const langToggle = document.querySelector(".lang-toggle");
const descriptionMeta = document.querySelector('meta[name="description"]');
const chineseDescription = descriptionMeta ? descriptionMeta.content : "";
const chineseTitle = document.title;

const bilingualNodes = Array.from(
  document.querySelectorAll("[data-en], [data-en-label], [data-en-alt]"),
  (element) => ({
    element,
    chineseText: element.textContent,
    chineseLabel: element.getAttribute("aria-label"),
    chineseAlt: element.getAttribute("alt"),
  }),
);

let language = "zh";
try {
  language = localStorage.getItem("lang") === "en" ? "en" : "zh";
} catch {
  // Continue cleanly when storage is unavailable.
}

const CERT_DATA = {
  davos: {
    src: "assets/certs/icanx-davos-2024.jpg",
    titleZh: "2024 瑞士达沃斯 iCANX 创新大赛 · 二等奖",
    titleEn: "2024 iCANX Davos Innovation Award · Second Prize",
    altZh: "2024 年瑞士达沃斯 iCANX 创新大赛二等奖证书（已脱敏）",
    altEn: "2024 iCANX Innovation Award Second Prize certificate (other names redacted)",
    noteZh: "2024 年 7 月 · 瑞士达沃斯 · 已对其他成员及导师姓名做不可逆脱敏处理，仅保留本人姓名（Duan Lv）。",
    noteEn: "July 2024 · Davos, Switzerland · Other team members and supervisors are irreversibly redacted; only Duan Lv is retained.",
  },
  siemens: {
    src: "assets/certs/siemens-cimc-2024.jpg",
    titleZh: "2024 年「西门子杯」中国智能制造挑战赛全国总决赛 · 特等奖",
    titleEn: "2024 Siemens Cup CIMC National Finals · Grand Prize",
    altZh: "2024 年西门子杯中国智能制造挑战赛全国总决赛特等奖证书",
    altEn: "2024 Siemens Cup CIMC National Finals Grand Prize certificate",
    noteZh: "全国总决赛 · 智能制造创新研发类赛项：自由探索方向 · 仅含本人获奖信息及主办单位官方印章。",
    noteEn: "National Finals · Open Exploration Track · Displays awardee information and official organizer seals.",
  },
};

let activeCertKey = null;
const certDialog = document.querySelector("#cert-dialog");
const certDialogTitle = document.querySelector("#cert-dialog-title");
const certDialogImg = document.querySelector("#cert-dialog-img");
const certDialogNote = document.querySelector("#cert-dialog-note");
const certDialogClose = document.querySelector("[data-cert-close]");

function renderCertDialogContent(key) {
  const entry = CERT_DATA[key];
  if (!entry || !certDialogTitle || !certDialogImg || !certDialogNote) return;
  const english = language === "en";
  certDialogTitle.textContent = english ? entry.titleEn : entry.titleZh;
  certDialogImg.src = entry.src;
  certDialogImg.alt = english ? entry.altEn : entry.altZh;
  certDialogNote.textContent = english ? entry.noteEn : entry.noteZh;
}

function syncCertDialogLanguage() {
  if (certDialog && certDialog.open && activeCertKey) {
    renderCertDialogContent(activeCertKey);
  }
}

function setLanguage(nextLanguage) {
  language = nextLanguage;
  const english = language === "en";
  document.documentElement.lang = english ? "en" : "zh-CN";
  document.title = english ? "Unmanned Systems, Multimodal Fusion & Physical AI · Portfolio" : chineseTitle;
  if (descriptionMeta) {
    descriptionMeta.content = english
      ? "Grounded in control theory, embodied in robotic systems, and powered by multimodal AI and generative models—focusing on Unmanned Systems, Multimodal Fusion, and Physical AI."
      : chineseDescription;
  }

  bilingualNodes.forEach(({ element, chineseText, chineseLabel, chineseAlt }) => {
    if (element.dataset.en) {
      element.textContent = english ? element.dataset.en : chineseText;
    }
    if (element.dataset.enLabel) {
      element.setAttribute("aria-label", english ? element.dataset.enLabel : chineseLabel);
    }
    if (element.dataset.enAlt) {
      element.setAttribute("alt", english ? element.dataset.enAlt : chineseAlt);
    }
  });
  if (typeof syncCertDialogLanguage === "function") {
    syncCertDialogLanguage();
  }
}

const copyButton = document.querySelector("[data-copy-email]");
const copyStatus = document.querySelector(".copy-status");

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(pointer: fine)");
const motionToggle = document.querySelector(".motion-toggle");
let paused = reducedMotion.matches;

function updateMotionLabel() {
  if (!motionToggle) return;
  if (language === "en") {
    motionToggle.textContent = paused ? "Play 3D motion" : "Pause 3D motion";
  } else {
    motionToggle.textContent = paused ? "播放 3D 动效" : "暂停 3D 动效";
  }
}

if (langToggle) {
  langToggle.addEventListener("click", () => {
    setLanguage(language === "en" ? "zh" : "en");
    if (copyStatus) copyStatus.textContent = "";
    try {
      localStorage.setItem("lang", language);
    } catch {
      // Non-fatal in private browsing contexts.
    }
    updateMotionLabel();
  });
  setLanguage(language);
  langToggle.hidden = false;
}

const yearEl = document.querySelector("#year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

/* ── Multi-category filter ────────────────────────────────────────────────── */
const filters = document.querySelector(".filters");
const projects = Array.from(document.querySelectorAll(".project"));

if (filters) {
  const filterButtons = Array.from(filters.querySelectorAll("[data-filter]"));
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;
      filterButtons.forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      projects.forEach((project) => {
        const cats = (project.dataset.category || "").split(/\s+/).filter(Boolean);
        project.hidden = category !== "all" && !cats.includes(category);
      });
    });
  });
  filters.hidden = false;
}

/* ── Clipboard email copy ─────────────────────────────────────────────────── */
if (navigator.clipboard && copyButton && copyStatus) {
  const emailLink = document.querySelector(".contact-email");
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(emailLink ? emailLink.textContent.trim() : "");
      copyStatus.textContent = language === "en" ? "Email address copied." : "邮箱地址已复制。";
    } catch {
      copyStatus.textContent = language === "en"
        ? "Could not copy automatically. Select the address above to copy."
        : "自动复制失败，可选中上方邮箱地址手动复制。";
    }
  });
  copyButton.hidden = false;
}

/* ── Progressive scroll reveal ────────────────────────────────────────────── */
function initScrollReveal() {
  if (reducedMotion.matches || typeof IntersectionObserver === "undefined") return;
  const targets = Array.from(document.querySelectorAll(".about-intro-grid, .loop-pipeline, .stack-card, .vision-panel, .project, .split-section"));
  if (!targets.length) return;

  document.documentElement.classList.add("js-ready");
  targets.forEach((el) => el.classList.add("reveal-item"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
  );

  targets.forEach((el) => observer.observe(el));
}

initScrollReveal();

/* ── Subtle CSS 3D card micro-tilt (desktop fine pointer only) ────────────── */
const tiltCards = Array.from(document.querySelectorAll(".card-3d"));

function resetAllCardTilts() {
  tiltCards.forEach((card) => {
    card.style.transform = "";
  });
}

function initCardTilt() {
  const maxTiltDeg = 2.1;
  tiltCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (!finePointer.matches || event.pointerType === "touch" || reducedMotion.matches || paused) {
        return;
      }
      const rect = card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      const rx = (0.5 - ny) * maxTiltDeg * 2;
      const ry = (nx - 0.5) * maxTiltDeg * 2;
      card.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`);
      card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
    }, { passive: true });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

initCardTilt();

/* ── Interactive 5-Step Pipeline ↔ Stack Card Highlighting ────────────────── */
function initLoopPipelineLinks() {
  const pipeline = document.querySelector(".loop-pipeline");
  const nodes = Array.from(document.querySelectorAll(".loop-node[data-loop-targets]"));
  const cards = Array.from(document.querySelectorAll(".stack-card[data-stack-id]"));
  if (!pipeline || !nodes.length || !cards.length) return;

  let pinnedNode = null;

  function applyHighlightByTargets(targetIds, activeNode) {
    nodes.forEach((node) => {
      const match = node === activeNode;
      node.classList.toggle("is-active", match);
      node.setAttribute("aria-pressed", String(node === pinnedNode));
    });
    cards.forEach((card) => {
      const linked = targetIds.includes(card.dataset.stackId);
      card.classList.toggle("is-linked", linked);
      card.classList.toggle("is-dimmed", !linked);
    });
  }

  function applyHighlightByCard(stackId) {
    nodes.forEach((node) => {
      const targets = (node.dataset.loopTargets || "").split(/\s+/).filter(Boolean);
      node.classList.toggle("is-active", targets.includes(stackId));
      node.setAttribute("aria-pressed", String(node === pinnedNode));
    });
    cards.forEach((card) => {
      card.classList.toggle("is-linked", card.dataset.stackId === stackId);
      card.classList.toggle("is-dimmed", card.dataset.stackId !== stackId);
    });
  }

  function clearHighlight() {
    if (pinnedNode) {
      const targets = (pinnedNode.dataset.loopTargets || "").split(/\s+/).filter(Boolean);
      applyHighlightByTargets(targets, pinnedNode);
      return;
    }
    nodes.forEach((node) => {
      node.classList.remove("is-active");
      node.setAttribute("aria-pressed", "false");
    });
    cards.forEach((card) => {
      card.classList.remove("is-linked", "is-dimmed");
    });
  }

  nodes.forEach((node) => {
    const targets = (node.dataset.loopTargets || "").split(/\s+/).filter(Boolean);
    node.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      applyHighlightByTargets(targets, node);
    });
    node.addEventListener("pointerleave", clearHighlight);
    node.addEventListener("focus", () => applyHighlightByTargets(targets, node));
    node.addEventListener("blur", clearHighlight);
    node.addEventListener("click", () => {
      pinnedNode = pinnedNode === node ? null : node;
      clearHighlight();
    });
  });

  cards.forEach((card) => {
    const stackId = card.dataset.stackId;
    card.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch" || pinnedNode) return;
      applyHighlightByCard(stackId);
    });
    card.addEventListener("pointerleave", clearHighlight);
  });

  document.addEventListener("click", (event) => {
    if (!pinnedNode) return;
    if (!pipeline.contains(event.target)) {
      pinnedNode = null;
      clearHighlight();
    }
  });
}

initLoopPipelineLinks();

/* ── Lightweight Zero-Dependency WebGL 3D Topographic & Gimbal Scene ──────── */
function mat4Identity() {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ]);
}

function mat4Multiply(a, b) {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col += 1) {
    for (let row = 0; row < 4; row += 1) {
      out[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3];
    }
  }
  return out;
}

function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1 / Math.tan(fovRad * 0.5);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function mat4Translate(x, y, z) {
  const m = mat4Identity();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}

function mat4RotateX(rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return new Float32Array([
    1, 0, 0, 0,
    0, c, s, 0,
    0, -s, c, 0,
    0, 0, 0, 1,
  ]);
}

function mat4RotateY(rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return new Float32Array([
    c, 0, -s, 0,
    0, 1, 0, 0,
    s, 0, c, 0,
    0, 0, 0, 1,
  ]);
}

function mat4RotateZ(rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return new Float32Array([
    c, s, 0, 0,
    -s, c, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ]);
}

function terrainHeight(x, z) {
  return (
    0.22 * Math.sin(x * 1.05 + 0.4) * Math.cos(z * 0.92 - 0.2) +
    0.13 * Math.cos(x * 0.58 - z * 0.72) +
    0.07 * Math.sin((x + z) * 1.25)
  );
}

function buildTerrainGrid(steps, halfSpan) {
  const verts = [];
  const stepSize = (halfSpan * 2) / steps;

  function pushPoint(x, z) {
    const y = terrainHeight(x, z) - 0.58;
    const radial = Math.hypot(x, z) / (halfSpan * 1.12);
    const fade = Math.max(0, 1 - radial * radial);
    verts.push(x, y, z, fade);
  }

  for (let i = 0; i <= steps; i += 1) {
    const z = -halfSpan + i * stepSize;
    for (let j = 0; j < steps; j += 1) {
      const x0 = -halfSpan + j * stepSize;
      const x1 = x0 + stepSize;
      pushPoint(x0, z);
      pushPoint(x1, z);
    }
  }
  for (let j = 0; j <= steps; j += 1) {
    const x = -halfSpan + j * stepSize;
    for (let i = 0; i < steps; i += 1) {
      const z0 = -halfSpan + i * stepSize;
      const z1 = z0 + stepSize;
      pushPoint(x, z0);
      pushPoint(x, z1);
    }
  }
  return new Float32Array(verts);
}

function buildGimbalRing(radius, segments, withTicks) {
  const verts = [];
  const turn = Math.PI * 2;
  for (let i = 0; i < segments; i += 1) {
    const a0 = (i / segments) * turn;
    const a1 = ((i + 1) / segments) * turn;
    verts.push(Math.cos(a0) * radius, 0, Math.sin(a0) * radius, 1);
    verts.push(Math.cos(a1) * radius, 0, Math.sin(a1) * radius, 1);
    if (withTicks && i % 6 === 0) {
      const inner = radius * 0.945;
      verts.push(Math.cos(a0) * inner, 0, Math.sin(a0) * inner, 0.75);
      verts.push(Math.cos(a0) * radius, 0, Math.sin(a0) * radius, 0.75);
    }
  }
  return new Float32Array(verts);
}

function trajectoryPoint(t) {
  const angle = t * Math.PI * 2;
  const x = Math.cos(angle) * 1.48;
  const z = Math.sin(angle) * 0.96 + 0.18 * Math.sin(angle * 2);
  const groundY = terrainHeight(x, z) - 0.58;
  const y = groundY + 0.58 + 0.08 * Math.sin(angle * 3);
  return { x, y, z, groundY };
}

function buildTrajectoryArc(segments) {
  const verts = [];
  for (let i = 0; i < segments; i += 1) {
    const p0 = trajectoryPoint(i / segments);
    const p1 = trajectoryPoint((i + 1) / segments);
    verts.push(p0.x, p0.y, p0.z, 0.85);
    verts.push(p1.x, p1.y, p1.z, 0.85);
  }
  return new Float32Array(verts);
}

function createProgram(gl, vertexSrc, fragmentSrc) {
  function compile(type, source) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  const vs = compile(gl.VERTEX_SHADER, vertexSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fragmentSrc);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function initSpatialScene() {
  const canvas = document.querySelector("#spatial-canvas");
  if (!canvas) return;
  const stage = canvas.parentElement;
  const hero = stage.closest(".hero");
  const fallback = stage.querySelector(".spatial-fallback");
  const rendererBadge = stage.querySelector("[data-stage-renderer]");

  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    depth: false,
    powerPreference: "low-power",
  });

  if (!gl) {
    canvas.hidden = true;
    if (rendererBadge) rendererBadge.textContent = "SVG WIREFRAME";
    return;
  }

  const vertexSrc = `
    attribute vec4 aPosFade;
    uniform mat4 uMvp;
    uniform float uPointSize;
    varying float vFade;
    void main() {
      vec4 clip = uMvp * vec4(aPosFade.xyz, 1.0);
      gl_Position = clip;
      gl_PointSize = uPointSize;
      vFade = aPosFade.w;
    }
  `;

  const fragmentSrc = `
    precision mediump float;
    uniform vec4 uColor;
    uniform float uIsPoint;
    varying float vFade;
    void main() {
      float alpha = uColor.a * vFade;
      if (uIsPoint > 0.5) {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        alpha *= smoothstep(0.5, 0.14, dist);
      }
      gl_FragColor = vec4(uColor.rgb, alpha);
    }
  `;

  const program = createProgram(gl, vertexSrc, fragmentSrc);
  if (!program) {
    canvas.hidden = true;
    if (rendererBadge) rendererBadge.textContent = "SVG WIREFRAME";
    return;
  }

  const aPosFade = gl.getAttribLocation(program, "aPosFade");
  const uMvp = gl.getUniformLocation(program, "uMvp");
  const uColor = gl.getUniformLocation(program, "uColor");
  const uPointSize = gl.getUniformLocation(program, "uPointSize");
  const uIsPoint = gl.getUniformLocation(program, "uIsPoint");

  const isCompact = matchMedia("(max-width: 44rem)").matches;
  const terrainData = buildTerrainGrid(isCompact ? 16 : 26, 2.55);
  const outerRingData = buildGimbalRing(1.78, 96, true);
  const innerRingData = buildGimbalRing(1.18, 72, false);
  const arcData = buildTrajectoryArc(96);

  function uploadStaticBuffer(data) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return { buffer, count: data.length / 4 };
  }

  const terrainBuf = uploadStaticBuffer(terrainData);
  const outerRingBuf = uploadStaticBuffer(outerRingData);
  const innerRingBuf = uploadStaticBuffer(innerRingData);
  const arcBuf = uploadStaticBuffer(arcData);
  const dynamicBuf = gl.createBuffer();
  const dynamicData = new Float32Array(12); // 2 line vertices + 1 beacon point

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(program);
  gl.enableVertexAttribArray(aPosFade);

  let width = 1;
  let height = 1;
  let dpr = 1;
  let visible = true;
  let frameId = 0;
  let lastTime = 0;
  let age = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let smoothX = 0;
  let smoothY = 0;

  function drawBuffer(bufObj, mvp, rgba, mode, pointSize, isPoint) {
    gl.bindBuffer(gl.ARRAY_BUFFER, bufObj.buffer);
    gl.vertexAttribPointer(aPosFade, 4, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(uMvp, false, mvp);
    gl.uniform4fv(uColor, rgba);
    gl.uniform1f(uPointSize, pointSize);
    gl.uniform1f(uIsPoint, isPoint ? 1 : 0);
    gl.drawArrays(mode, 0, bufObj.count);
  }

  function render() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const aspect = width / Math.max(height, 1);
    const proj = mat4Perspective((37 * Math.PI) / 180, aspect, 0.1, 40);
    const shiftX = isCompact ? 0.0 : 0.14;
    const camZ = isCompact ? -6.15 : -5.75;

    const view = mat4Multiply(
      mat4Translate(shiftX, -0.04, camZ),
      mat4Multiply(
        mat4RotateX(0.46 + smoothY * 0.08),
        mat4RotateY(-0.42 + age * 0.042 + smoothX * 0.14),
      ),
    );
    const vp = mat4Multiply(proj, view);

    // 1) Topographic terrain wireframe (muted titanium slate)
    drawBuffer(terrainBuf, vp, [0.57, 0.66, 0.75, 0.34], gl.LINES, 1, false);

    // 2) Outer attitude gimbal ring (muted champagne copper)
    const outerModel = mat4Multiply(
      mat4Translate(0, 0.26, 0),
      mat4Multiply(
        mat4RotateZ(-0.22),
        mat4Multiply(mat4RotateX(0.24), mat4RotateY(-age * 0.08)),
      ),
    );
    drawBuffer(outerRingBuf, mat4Multiply(vp, outerModel), [0.85, 0.67, 0.50, 0.46], gl.LINES, 1, false);

    // 3) Inner attitude gimbal ring (subtle cross-tilt)
    const innerModel = mat4Multiply(
      mat4Translate(0, 0.26, 0),
      mat4Multiply(
        mat4RotateZ(0.32),
        mat4Multiply(mat4RotateX(-0.36), mat4RotateY(age * 0.11)),
      ),
    );
    drawBuffer(innerRingBuf, mat4Multiply(vp, innerModel), [0.57, 0.66, 0.75, 0.30], gl.LINES, 1, false);

    // 4) Smooth autonomous terrain-following trajectory arc
    drawBuffer(arcBuf, vp, [0.87, 0.69, 0.52, 0.62], gl.LINES, 1, false);

    // 5) Moving trajectory beacon + vertical altitude drop-line to ground
    const t = (age * 0.048) % 1;
    const pt = trajectoryPoint(t);
    dynamicData[0] = pt.x;
    dynamicData[1] = pt.groundY;
    dynamicData[2] = pt.z;
    dynamicData[3] = 0.22;

    dynamicData[4] = pt.x;
    dynamicData[5] = pt.y;
    dynamicData[6] = pt.z;
    dynamicData[7] = 0.8;

    dynamicData[8] = pt.x;
    dynamicData[9] = pt.y;
    dynamicData[10] = pt.z;
    dynamicData[11] = 1.0;

    gl.bindBuffer(gl.ARRAY_BUFFER, dynamicBuf);
    gl.bufferData(gl.ARRAY_BUFFER, dynamicData, gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(aPosFade, 4, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(uMvp, false, vp);

    // Altitude line
    gl.uniform4fv(uColor, [0.84, 0.65, 0.48, 0.52]);
    gl.uniform1f(uPointSize, 1);
    gl.uniform1f(uIsPoint, 0);
    gl.drawArrays(gl.LINES, 0, 2);

    // Soft halo + crisp beacon point
    gl.uniform4fv(uColor, [0.88, 0.72, 0.56, 0.34]);
    gl.uniform1f(uPointSize, 15 * dpr);
    gl.uniform1f(uIsPoint, 1);
    gl.drawArrays(gl.POINTS, 2, 1);

    gl.uniform4fv(uColor, [0.96, 0.91, 0.84, 0.95]);
    gl.uniform1f(uPointSize, 5.5 * dpr);
    gl.uniform1f(uIsPoint, 1);
    gl.drawArrays(gl.POINTS, 2, 1);
  }

  function tick(now) {
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
    lastTime = now;
    age += dt;
    const damping = Math.min(dt * 4.5, 1);
    smoothX += (targetPointerX - smoothX) * damping;
    smoothY += (targetPointerY - smoothY) * damping;
    render();
    frameId = requestAnimationFrame(tick);
  }

  function syncLoop() {
    cancelAnimationFrame(frameId);
    lastTime = 0;
    if (visible && !paused && !document.hidden) {
      frameId = requestAnimationFrame(tick);
    }
  }

  function resize() {
    width = canvas.clientWidth || stage.clientWidth || 1;
    height = canvas.clientHeight || stage.clientHeight || 1;
    dpr = Math.min(window.devicePixelRatio || 1, isCompact ? 1.5 : 1.75);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    render();
  }

  function setPaused(nextPaused) {
    paused = nextPaused;
    if (paused) resetAllCardTilts();
    updateMotionLabel();
    syncLoop();
  }

  if (hero) {
    hero.addEventListener("pointermove", (event) => {
      if (!finePointer.matches || event.pointerType === "touch" || paused) return;
      const bounds = stage.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;
      targetPointerX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1));
      targetPointerY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height) * 2 - 1));
    }, { passive: true });

    hero.addEventListener("pointerleave", () => {
      targetPointerX = 0;
      targetPointerY = 0;
    });
  }

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    cancelAnimationFrame(frameId);
    canvas.hidden = true;
    if (fallback) fallback.removeAttribute("hidden");
    if (rendererBadge) rendererBadge.textContent = "SVG WIREFRAME";
  });

  if (motionToggle) {
    motionToggle.addEventListener("click", () => setPaused(!paused));
    motionToggle.hidden = false;
  }

  reducedMotion.addEventListener("change", () => setPaused(reducedMotion.matches));
  document.addEventListener("visibilitychange", syncLoop);

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(resize).observe(stage);
  } else {
    window.addEventListener("resize", resize);
  }

  if (typeof IntersectionObserver !== "undefined") {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncLoop();
    }).observe(stage);
  }

  resize();
  if (fallback) fallback.setAttribute("hidden", "");
  if (rendererBadge) rendererBadge.textContent = "WEBGL 3D";
  updateMotionLabel();
  syncLoop();
}

initSpatialScene();

/* ── Accessible Certificate Lightbox Modal ────────────────────────────────── */
document.querySelectorAll("[data-cert-open]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const key = trigger.dataset.certOpen;
    const entry = CERT_DATA[key];
    if (!entry) return;
    if (!certDialog || typeof certDialog.showModal !== "function") {
      window.open(entry.src, "_blank", "noopener,noreferrer");
      return;
    }
    activeCertKey = key;
    renderCertDialogContent(key);
    if (!certDialog.open) {
      certDialog.showModal();
    }
  });
});

if (certDialogClose && certDialog) {
  certDialogClose.addEventListener("click", () => certDialog.close());
}

if (certDialog) {
  certDialog.addEventListener("click", (event) => {
    if (event.target === certDialog) {
      certDialog.close();
    }
  });
  certDialog.addEventListener("close", () => {
    activeCertKey = null;
  });
}
