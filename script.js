const translations = {
  zh: {
    navAbout: "关于",
    navProjects: "项目",
    navExperience: "经历",
    navContact: "联系",
    status: "可沟通研究与求职机会",
    heroLead: "在读控制专业硕士 · 臯力于机器人、具身智能与航天方向",
    heroSub: "将控制理论、物理 AI 与工程实践结合，构建能够感知、决策并行动于真实世界的智能系统。",
    viewProjects: "查看项目 <span>↘</span>",
    contactMe: "联系我 <span>↗</span>",
    domainEmbodied: "具身智能",
    domainControl: "控制系统",
    domainAerospace: "航天",
    domainAuto: "自动驾驶",
    metricOne: "控制工程",
    metricTwo: "机器人系统",
    metricThree: "具身智能",
    metricFour: "真实世界部署",
    aboutTitle: "关于我",
    aboutLead: "我是一名在读控制专业硕士，专注于机器人、具身智能、自动驾驶与航天领域。",
    aboutText: "我关注从感知到决策、再到控制执行的完整智能体闭环，追求在复杂、动态和非结构化环境中实现可靠运行。",
    skillControl: "控制与系统",
    projectsTitle: "精选项目",
    projectOneName: "铝电解采样无人车",
    projectOneDesc: "基于 ROS1 / Ubuntu 20.04 catkin 工作空间的分层模块化机器人系统，面向工业采样场景。",
    projectTwoName: "无人特种车辆",
    projectTwoDesc: "面向复杂任务环境的无人车辆工程实践，探索感知、决策与自主执行。",
    tagAuto: "自主系统",
    projectThreeName: "CLIP 可视化演示",
    projectThreeDesc: "面向视觉与语义理解的交互式演示，探索多模态人工智能的直观表达。",
    experienceTitle: "经历与荣誉",
    educationPeriod: "硕士阶段",
    education: "控制专业硕士研究生",
    educationDesc: "控制理论、机器人与智能系统方向",
    davosAward: "瑞士达沃斯创新",
    davosDesc: "创新大赛二等奖得主",
    siemensAward: "西门子中国",
    siemensDesc: "中国冠军",
    contactTitle: "让我们创造下一代<br>智能系统。",
    footer: "机器人 · 航天 · 智能系统"
  },
  en: {
    navAbout: "About",
    navProjects: "Projects",
    navExperience: "Experience",
    navContact: "Contact",
    status: "Open to research and career opportunities",
    heroLead: "M.Sc. student in Control Engineering · Robotics, Embodied AI & Aerospace",
    heroSub: "Combining control theory, Physical AI, and engineering practice to build intelligent systems that perceive, decide, and act in the real world.",
    viewProjects: "View projects <span>↘</span>",
    contactMe: "Contact me <span>↗</span>",
    domainEmbodied: "Embodied AI",
    domainControl: "Control",
    domainAerospace: "Aerospace",
    domainAuto: "Autonomous",
    metricOne: "Control Engineering",
    metricTwo: "Robotic Systems",
    metricThree: "Embodied AI",
    metricFour: "Real-world Deployment",
    aboutTitle: "About",
    aboutLead: "I am a master's student in Control Engineering, focused on robotics, embodied intelligence, autonomous driving, and aerospace.",
    aboutText: "I work across the full agentic loop—from perception and decision-making to control and execution—with the goal of enabling reliable operation in complex, dynamic, unstructured environments.",
    skillControl: "Control & Systems",
    projectsTitle: "Selected Work",
    projectOneName: "Aluminium Electrolysis Sampling Vehicle",
    projectOneDesc: "A modular ROS1 robotic system built on Ubuntu 20.04 and catkin, designed for industrial sampling environments.",
    projectTwoName: "Unmanned Special Vehicle",
    projectTwoDesc: "An autonomous vehicle engineering project exploring perception, decision-making, and execution in complex task environments.",
    tagAuto: "Autonomy",
    projectThreeName: "CLIP Visual Demo",
    projectThreeDesc: "An interactive visual and semantic understanding demo for exploring multimodal artificial intelligence.",
    experienceTitle: "Experience & Honors",
    educationPeriod: "Master's studies",
    education: "Master's Student, Control Engineering",
    educationDesc: "Control theory, robotics, and intelligent systems",
    davosAward: "Davos Innovation, Switzerland",
    davosDesc: "Second Prize, 2024 Innovation Competition",
    siemensAward: "Siemens China",
    siemensDesc: "China Champion, 2024",
    contactTitle: "Let's build the next<br>generation of intelligence.",
    footer: "Robotics · Aerospace · Intelligent Systems"
  }
};

let currentLang = localStorage.getItem("lang") || "zh";

function applyLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";

  const toggle = document.getElementById("lang-toggle");
  toggle.textContent = lang === "zh" ? "EN" : "中";

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = translations[lang][element.dataset.i18n];
    if (value !== undefined) {
      element.innerHTML = value;
    }
  });

  document.title =
    lang === "zh"
      ? "Lin Lan — 机器人与航天"
      : "Lin Lan — Robotics & Aerospace";

  localStorage.setItem("lang", lang);
}

document.getElementById("lang-toggle").addEventListener("click", () => {
  applyLanguage(currentLang === "zh" ? "en" : "zh");
});

applyLanguage(currentLang);

document.getElementById("year").textContent = new Date().getFullYear();

const canvas = document.getElementById("grid-canvas");
const context = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth * devicePixelRatio;
  canvas.height = window.innerHeight * devicePixelRatio;
  context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}

function drawGrid() {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  context.strokeStyle = "rgba(255,255,255,.018)";
  context.lineWidth = 1;

  for (let x = 0; x < window.innerWidth; x += 48) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, window.innerHeight);
    context.stroke();
  }

  for (let y = 0; y < window.innerHeight; y += 48) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(window.innerWidth, y);
    context.stroke();
  }
}

resizeCanvas();
drawGrid();

window.addEventListener("resize", () => {
  resizeCanvas();
  drawGrid();
});
