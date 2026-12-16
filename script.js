/* ==========================================================================
   Sanjana A N — Portfolio Interactive Script
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initNeuralCanvas();
  initHeroConstellation();
  initPortraitFallback();
  initNavigation();
  initSpotlightCards();
  initSkillFilter();
  initProjectFilter();
  initProjectDrawers();
  initModals();
  initCopyActions();
  initResumePrint();
  initContactForm();
  initScrollReveal();
  initCommandPalette();

  const yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});

/* ---------- 1. Interactive Neural Constellation Canvas ---------- */
function initNeuralCanvas() {
  const canvas = document.getElementById("neural-canvas");
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let nodes = [];
  const pointer = { x: null, y: null, radius: 150 };
  const palette = ["rgba(56, 189, 248, 0.75)", "rgba(129, 140, 248, 0.7)", "rgba(245, 158, 11, 0.65)"];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const count = Math.min(64, Math.max(26, Math.floor((width * height) / 26000)));
    nodes = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: Math.random() * 1.8 + 1.1,
      color: palette[idx % palette.length],
    }));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];

      if (!prefersReducedMotion) {
        a.x += a.vx;
        a.y += a.vy;

        if (a.x <= 0 || a.x >= width) a.vx *= -1;
        if (a.y <= 0 || a.y >= height) a.vy *= -1;

        if (pointer.x !== null && pointer.y !== null) {
          const dx = pointer.x - a.x;
          const dy = pointer.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < pointer.radius && dist > 1) {
            a.x += (dx / dist) * 0.25;
            a.y += (dy / dist) * 0.25;
          }
        }
      }

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = a.color;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 135) {
          const alpha = (1 - dist / 135) * 0.16;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(drawFrame);
    }
  }

  window.addEventListener("resize", () => {
    resize();
    if (prefersReducedMotion) drawFrame();
  });

  window.addEventListener("mousemove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });

  window.addEventListener("mouseleave", () => {
    pointer.x = null;
    pointer.y = null;
  });

  resize();
  drawFrame();
}

/* ---------- 2. Sticky Navbar, Scroll Progress & Scrollspy ---------- */
function initNavigation() {
  const header = document.getElementById("site-header");
  const progress = document.getElementById("scroll-progress");
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progress) progress.style.width = `${pct}%`;
    if (header) header.classList.toggle("scrolled", scrollTop > 20);
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const isOpen = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.dataset.section === id);
        });
      });
    },
    { rootMargin: "-42% 0px -48% 0px" }
  );

  sections.forEach((section) => spy.observe(section));
}

/* ---------- 3. Cursor Spotlight Effect on Glass Cards ---------- */
function initSpotlightCards() {
  const cards = document.querySelectorAll(".spotlight-card");
  cards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--mouse-x", `${x}%`);
      card.style.setProperty("--mouse-y", `${y}%`);
    });
  });
}

/* ---------- 4. Portrait Card Neural-Node Constellation Canvas ---------- */
function initHeroConstellation() {
  const canvas = document.getElementById("hero-constellation");
  const container = canvas ? canvas.closest(".hero__visual") : null;
  if (!canvas || !container) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let nodes = [];
  const pointer = { x: null, y: null };
  const nodePalette = [
    "rgba(56, 189, 248, 0.9)",
    "rgba(129, 140, 248, 0.85)",
    "rgba(245, 158, 11, 0.8)",
  ];

  function setup() {
    const rect = canvas.getBoundingClientRect();
    width = canvas.width = Math.max(320, Math.floor(rect.width));
    height = canvas.height = Math.max(360, Math.floor(rect.height));

    nodes = Array.from({ length: 34 }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      r: Math.random() * 2 + 1.5,
      color: nodePalette[idx % nodePalette.length],
    }));
  }

  function render() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];

      if (!prefersReducedMotion) {
        a.x += a.vx;
        a.y += a.vy;

        if (a.x <= 6 || a.x >= width - 6) a.vx *= -1;
        if (a.y <= 6 || a.y >= height - 6) a.vy *= -1;

        if (pointer.x !== null && pointer.y !== null) {
          const dx = pointer.x - a.x;
          const dy = pointer.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 1) {
            a.x += (dx / dist) * 0.35;
            a.y += (dy / dist) * 0.35;
          }
        }
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 120) {
          const alpha = (1 - dist / 120) * 0.34;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle =
            (i + j) % 3 === 0
              ? `rgba(129, 140, 248, ${alpha.toFixed(3)})`
              : `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = a.color;
      ctx.shadowColor = a.color;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  }

  container.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
  });

  container.addEventListener("mouseleave", () => {
    pointer.x = null;
    pointer.y = null;
  });

  window.addEventListener("resize", () => {
    setup();
    if (prefersReducedMotion) render();
  });

  setup();
  render();
}

/* ---------- 5. Portrait Image Fallback ---------- */
function initPortraitFallback() {
  const img = document.getElementById("hero-portrait");
  const fallback = document.getElementById("portrait-fallback");
  if (!img || !fallback) return;

  const showFallback = () => {
    img.classList.add("hidden");
    fallback.classList.remove("hidden");
  };

  img.addEventListener("error", showFallback);
  if (img.complete && img.naturalWidth === 0) {
    showFallback();
  }
}

/* ---------- 6. Skills Filter ---------- */
function initSkillFilter() {
  const buttons = document.querySelectorAll("[data-skill-filter]");
  const chips = document.querySelectorAll("#skills-grid .skill-chip");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.skillFilter;
      buttons.forEach((b) => b.classList.toggle("active", b === btn));

      chips.forEach((chip) => {
        const cats = (chip.dataset.skillCat || "").split(" ");
        const match = filter === "all" || cats.includes(filter);
        chip.classList.toggle("hidden", !match);
      });
    });
  });
}

/* ---------- 7. Projects Category Filter ---------- */
function initProjectFilter() {
  const buttons = document.querySelectorAll("[data-project-filter]");
  const cards = document.querySelectorAll("#projects-grid .project-card");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.projectFilter;
      buttons.forEach((b) => b.classList.toggle("active", b === btn));

      cards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !match);
      });
    });
  });
}

/* ---------- 7b. Toggleable Architecture & Metrics Drawers ---------- */
function initProjectDrawers() {
  const toggles = document.querySelectorAll(".drawer-toggle");
  toggles.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      const drawer = targetId ? document.getElementById(targetId) : null;
      if (!drawer) return;

      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isExpanded));
      drawer.classList.toggle("hidden", isExpanded);
    });
  });
}

/* ---------- 8. Project & Certificate Inspection Modals ---------- */
function initModals() {
  const modal = document.getElementById("detail-modal");
  const closeBtn = document.getElementById("modal-close");
  const modalTag = document.getElementById("modal-tag");
  const modalTitle = document.getElementById("modal-title");
  const modalSubtitle = document.getElementById("modal-subtitle");
  const modalBody = document.getElementById("modal-body");
  const modalTags = document.getElementById("modal-tags");

  if (!modal) return;

  const projectDetails = {
    "risk-triage": {
      tag: "MACHINE LEARNING ARCHITECTURE",
      title: "Explainable Early Risk Triage Engine",
      subtitle: "XGBoost + SMOTE-Tomek + SHAP Force Explanations",
      paragraphs: [
        "Problem: Clinical tabular datasets often suffer from severe class imbalance and black-box predictions that reduce practitioner trust.",
        "Pipeline: Built stratified cross-validation with leakage-free preprocessing, SMOTE-Tomek resampling inside folds, and hyperparameter-tuned XGBoost.",
        "Impact: Achieved 0.94 weighted F1-score while generating per-patient SHAP feature contributions in an interactive Streamlit interface.",
      ],
      tags: ["Python", "Scikit-Learn", "XGBoost", "SHAP", "Streamlit"],
    },
    agrivision: {
      tag: "COMPUTER VISION PIPELINE",
      title: "AgriVision Leaf Pathology Detector",
      subtitle: "MobileNetV3 Transfer Learning + Grad-CAM",
      paragraphs: [
        "Problem: Field-captured crop leaf images feature uneven illumination, motion blur, and cluttered backgrounds.",
        "Pipeline: Applied OpenCV contrast normalization, Albumentations augmentations, and fine-tuned MobileNetV3 with squeeze-and-excitation blocks.",
        "Impact: Reached 91.2% mAP@50 with Grad-CAM visual saliency overlays highlighting infected regions for transparent diagnostics.",
      ],
      tags: ["PyTorch", "OpenCV", "MobileNetV3", "Grad-CAM", "Albumentations"],
    },
    scholarsync: {
      tag: "NLP & RETRIEVAL-AUGMENTED GENERATION",
      title: "ScholarSync Academic RAG Assistant",
      subtitle: "Dense Vector Retrieval + Grounded Citations",
      paragraphs: [
        "Problem: Students reviewing dense academic papers and lecture decks spend significant time locating cross-referenced definitions and proofs.",
        "Pipeline: Implemented recursive semantic chunking, sentence-transformer embeddings indexed in FAISS, and cosine similarity re-ranking via FastAPI.",
        "Impact: Delivers sub-1.2s grounded responses with page-level source citations to eliminate unverified hallucinations.",
      ],
      tags: ["FAISS", "Hugging Face", "FastAPI", "Python", "Vector Search"],
    },
    "urban-pulse": {
      tag: "DATA SCIENCE & FORECASTING",
      title: "Urban Mobility & Demand Pulse",
      subtitle: "SQL Aggregation + Prophet Time-Series + Power BI",
      paragraphs: [
        "Problem: City transit demand fluctuates sharply across weekday commute windows, weather shifts, and regional events.",
        "Pipeline: Cleaned 120,000+ trip records using SQL window functions and Pandas, decomposed seasonality with Prophet, and visualized cohorts.",
        "Impact: Surfaced top-decile congestion corridors and interactive scenario sliders for capacity planning.",
      ],
      tags: ["Pandas", "PostgreSQL", "Prophet", "Power BI", "EDA"],
    },
  };

  const certDetails = {
    "ml-spec": {
      tag: "VERIFIED CREDENTIAL",
      title: "Machine Learning Specialization",
      subtitle: "DeepLearning.AI / Coursera · Issued 2026",
      paragraphs: [
        "Completed comprehensive hands-on coursework covering linear & logistic regression, regularization, neural network backpropagation, decision tree ensembles, and anomaly detection.",
        "Applied best practices in bias/variance diagnostics, learning curves, and error analysis.",
      ],
      tags: ["Supervised ML", "Neural Networks", "Decision Trees", "Clustering"],
    },
    "bi-analytics": {
      tag: "VERIFIED CREDENTIAL",
      title: "Data Visualization & BI Analytics",
      subtitle: "Microsoft / Data Analytics · Issued 2025",
      paragraphs: [
        "Built star-schema relational models, calculated DAX measures, and designed drill-through executive dashboards.",
        "Focused on accessible color contrast, clear visual hierarchy, and actionable KPI storytelling.",
      ],
      tags: ["Power BI", "DAX", "Data Modeling", "KPI Storytelling"],
    },
    "feature-eng": {
      tag: "VERIFIED CREDENTIAL",
      title: "Feature Engineering & Applied Pandas",
      subtitle: "Kaggle Learn · Issued 2025",
      paragraphs: [
        "Mastered mutual information scoring, target encoding, k-means feature clustering, and principal component analysis.",
        "Implemented clean sklearn Pipeline transformers to prevent data leakage.",
      ],
      tags: ["Pandas", "Feature Engineering", "PCA", "Cross-Validation"],
    },
    "nptel-pds": {
      tag: "VERIFIED CREDENTIAL",
      title: "Python for Data Science",
      subtitle: "NPTEL / IIT Madras · Issued 2025",
      paragraphs: [
        "Covered scientific Python fundamentals, matrix operations with NumPy, exploratory statistics, and predictive regression workflows.",
      ],
      tags: ["Python", "NumPy", "Statistics", "Regression"],
    },
  };

  let lastTrigger = null;

  function openModal(item, triggerEl) {
    lastTrigger = triggerEl;
    modalTag.textContent = item.tag;
    modalTitle.textContent = item.title;
    modalSubtitle.textContent = item.subtitle;
    modalBody.innerHTML = item.paragraphs.map((p) => `<p>${p}</p>`).join("");
    modalTags.innerHTML = item.tags.map((t) => `<span class="tech-tag mono">${t}</span>`).join("");
    modal.classList.remove("hidden");
    closeBtn.focus();
  }

  function closeModal() {
    modal.classList.add("hidden");
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  document.querySelectorAll(".inspect-project").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = projectDetails[btn.dataset.projectId];
      if (item) openModal(item, btn);
    });
  });

  document.querySelectorAll(".view-cert").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = certDetails[btn.dataset.certId];
      if (item) openModal(item, btn);
    });
  });

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.classList.contains("hidden")) {
      closeModal();
    }
  });
}

/* ---------- 9. Clipboard Actions & Toast ---------- */
let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function copyText(text, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => showToast(successMsg),
      () => showToast("Copy failed — please copy manually.")
    );
  } else {
    showToast(successMsg);
  }
}

function initCopyActions() {
  document.querySelectorAll(".copy-bibtex").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(btn.dataset.bibtex || "", "BibTeX citation copied to clipboard.");
    });
  });

  const emailBtn = document.getElementById("copy-email-btn");
  if (emailBtn) {
    emailBtn.addEventListener("click", () => {
      copyText(emailBtn.dataset.email || "", "Email address copied to clipboard.");
    });
  }
}

/* ---------- 10. Print / Save Resume ---------- */
function initResumePrint() {
  const printBtn = document.getElementById("print-resume-btn");
  if (!printBtn) return;

  printBtn.addEventListener("click", () => {
    window.print();
  });
}

/* ---------- 11. Contact Form Handling ---------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const subject = form.elements.subject.value.trim();
    const message = form.elements.message.value.trim();

    if (!name || !email || !subject || !message) {
      showToast("Please complete all fields before transmitting.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("Please enter a valid email address.");
      return;
    }

    showToast(`Thank you, ${name}! Your message has been queued.`);
    form.reset();
  });
}

/* ---------- 12. Scroll Reveal Observer ---------- */
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ---------- 13. Interactive Command Palette (Ctrl+K / Cmd+K) ---------- */
function initCommandPalette() {
  const palette = document.getElementById("cmd-palette");
  const trigger = document.getElementById("cmd-trigger");
  const shortcutLabel = document.getElementById("cmd-shortcut-label");
  const input = document.getElementById("cmd-input");
  const resultsEl = document.getElementById("cmd-results");
  const closeBtn = document.getElementById("cmd-close");

  if (!palette || !input || !resultsEl) return;

  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  if (shortcutLabel && isMac) {
    shortcutLabel.textContent = "Cmd+K";
  }

  const commands = [
    {
      id: "jump-projects",
      group: "Jump to Section",
      badge: "02",
      badgeType: "nav",
      title: "Projects",
      desc: "YOLOv8 Fire & Smoke Detection, APEX 26 Mini Project & Web Systems",
      keywords: "projects yolov8 fire smoke detection apex 26 portfolio render github",
      hint: "Jump",
      run: () => jumpToTarget("#projects"),
    },
    {
      id: "jump-research",
      group: "Jump to Section",
      badge: "RP",
      badgeType: "nav",
      title: "Research Paper",
      desc: "IJAMRED Vol. 2, Issue 4 · Real-Time Fire & Smoke Detection (YOLOv8)",
      keywords: "research paper publication ijamred nexatech yolov8 3107-6513",
      hint: "Jump",
      run: () => jumpToTarget("#research-paper"),
    },
    {
      id: "jump-certificates",
      group: "Jump to Section",
      badge: "04",
      badgeType: "nav",
      title: "Certificates",
      desc: "NPTEL Elite, DeepLearning.AI ML Specialization & credentials",
      keywords: "certificates credentials nptel elite coursera kaggle microsoft",
      hint: "Jump",
      run: () => jumpToTarget("#certificates"),
    },
    {
      id: "jump-book",
      group: "Jump to Section",
      badge: "BK",
      badgeType: "nav",
      title: "Book Authorship",
      desc: "The AI Engineer's Handbook (10 chapters · Elite World Record)",
      keywords: "book author authorship ai engineers handbook elite world record 10 chapters",
      hint: "Jump",
      run: () => jumpToTarget("#book-authorship"),
    },
    {
      id: "jump-resume",
      group: "Jump to Section",
      badge: "05",
      badgeType: "nav",
      title: "Resume",
      desc: "Education at KPRCAS, milestones & technical capabilities",
      keywords: "resume cv education kprcas timeline skills",
      hint: "Jump",
      run: () => jumpToTarget("#resume"),
    },
    {
      id: "jump-contact",
      group: "Jump to Section",
      badge: "06",
      badgeType: "nav",
      title: "Contact",
      desc: "Direct channels, email copy & message transmission form",
      keywords: "contact email linkedin github kaggle message",
      hint: "Jump",
      run: () => jumpToTarget("#contact"),
    },
    {
      id: "open-resume-pdf",
      group: "Quick Actions",
      badge: "PDF",
      badgeType: "file",
      title: "Open Resume PDF",
      desc: "Open ./resume/resume.pdf directly in a new tab",
      keywords: "open resume pdf cv download file ./resume/resume.pdf",
      hint: "./resume/resume.pdf",
      run: () => openAsset("./resume/resume.pdf", "Opening resume.pdf..."),
    },
    {
      id: "open-nexatech-pdf",
      group: "Quick Actions",
      badge: "PDF",
      badgeType: "file",
      title: "Open NexaTech Research Paper",
      desc: "Open ./papers/nexatech.pdf directly in a new tab",
      keywords: "open paper pdf nexatech research ijamred ./papers/nexatech.pdf",
      hint: "./papers/nexatech.pdf",
      run: () => openAsset("./papers/nexatech.pdf", "Opening nexatech.pdf..."),
    },
    {
      id: "open-pub-cert-pdf",
      group: "Quick Actions",
      badge: "CERT",
      badgeType: "file",
      title: "Open IJAMRED Publication Certificate",
      desc: "Open ./proofs/IJAMRED-V2I4P69-4.pdf directly in a new tab",
      keywords: "publication certificate proof ijamred v2i4p69 pdf",
      hint: "Certificate PDF",
      run: () => openAsset("./proofs/IJAMRED-V2I4P69-4.pdf", "Opening publication certificate..."),
    },
    {
      id: "copy-email",
      group: "Quick Actions",
      badge: "@",
      badgeType: "util",
      title: "Copy Email Address",
      desc: "Copy sanjana.an.ai@example.com to clipboard",
      keywords: "copy email mail contact clipboard",
      hint: "Copy",
      run: () => copyText("sanjana.an.ai@example.com", "Email address copied to clipboard."),
    },
    {
      id: "print-resume",
      group: "Quick Actions",
      badge: "PR",
      badgeType: "util",
      title: "Print / Save Portfolio Resume",
      desc: "Open print dialog for clean resume export",
      keywords: "print save export pdf resume",
      hint: "Print",
      run: () => setTimeout(() => window.print(), 120),
    },
  ];

  let filtered = [...commands];
  let activeIdx = 0;
  let lastFocus = null;

  function jumpToTarget(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    target.classList.remove("jump-highlight");
    void target.offsetWidth;
    target.classList.add("jump-highlight");
    setTimeout(() => target.classList.remove("jump-highlight"), 1300);
  }

  function openAsset(path, message) {
    window.open(path, "_blank", "noopener,noreferrer");
    showToast(message);
  }

  function renderResults() {
    if (!filtered.length) {
      resultsEl.innerHTML = '<div class="cmd-empty mono">No matching sections or actions found.</div>';
      return;
    }

    let html = "";
    let lastGroup = "";

    filtered.forEach((cmd, idx) => {
      if (cmd.group !== lastGroup) {
        html += `<div class="cmd-group-label">${cmd.group}</div>`;
        lastGroup = cmd.group;
      }

      const isActive = idx === activeIdx;
      html += `
        <button
          type="button"
          class="cmd-item${isActive ? " active" : ""}"
          role="option"
          aria-selected="${isActive}"
          data-cmd-index="${idx}"
        >
          <span class="cmd-item__left">
            <span class="cmd-item__badge cmd-item__badge--${cmd.badgeType}">${cmd.badge}</span>
            <span class="cmd-item__meta">
              <span class="cmd-item__title">${cmd.title}</span>
              <span class="cmd-item__desc">${cmd.desc}</span>
            </span>
          </span>
          <span class="cmd-item__hint">${cmd.hint}</span>
        </button>
      `;
    });

    resultsEl.innerHTML = html;

    resultsEl.querySelectorAll(".cmd-item").forEach((item) => {
      const idx = Number(item.dataset.cmdIndex);
      item.addEventListener("mouseenter", () => {
        if (activeIdx === idx) return;
        activeIdx = idx;
        updateActiveRow();
      });
      item.addEventListener("click", () => executeCommand(idx));
    });
  }

  function updateActiveRow() {
    const rows = resultsEl.querySelectorAll(".cmd-item");
    rows.forEach((row) => {
      const idx = Number(row.dataset.cmdIndex);
      const active = idx === activeIdx;
      row.classList.toggle("active", active);
      row.setAttribute("aria-selected", String(active));
      if (active) {
        row.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function filterCommands(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      filtered = [...commands];
    } else {
      filtered = commands.filter((cmd) => {
        const haystack = `${cmd.title} ${cmd.desc} ${cmd.keywords} ${cmd.group}`.toLowerCase();
        return haystack.includes(q);
      });
    }
    activeIdx = 0;
    renderResults();
  }

  function openPalette() {
    lastFocus = document.activeElement;
    palette.classList.remove("hidden");
    input.value = "";
    filterCommands("");
    requestAnimationFrame(() => input.focus());
  }

  function closePalette() {
    palette.classList.add("hidden");
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
      lastFocus = null;
    }
  }

  function executeCommand(idx) {
    const cmd = filtered[idx];
    if (!cmd) return;
    closePalette();
    cmd.run();
  }

  if (trigger) {
    trigger.addEventListener("click", openPalette);
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", closePalette);
  }

  palette.addEventListener("click", (event) => {
    if (event.target === palette) closePalette();
  });

  input.addEventListener("input", () => {
    filterCommands(input.value);
  });

  input.addEventListener("keydown", (event) => {
    if (!filtered.length) {
      if (event.key === "Escape") closePalette();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      activeIdx = (activeIdx + 1) % filtered.length;
      updateActiveRow();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
      updateActiveRow();
    } else if (event.key === "Enter") {
      event.preventDefault();
      executeCommand(activeIdx);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closePalette();
    }
  });

  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (palette.classList.contains("hidden")) {
        openPalette();
      } else {
        closePalette();
      }
      return;
    }

    if (event.key === "Escape" && !palette.classList.contains("hidden")) {
      event.preventDefault();
      closePalette();
    }
  });
}
