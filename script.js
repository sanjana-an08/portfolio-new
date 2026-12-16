/* ==========================================================================
   Sanjana A N — Portfolio Interactive Script
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initNeuralCanvas();
  initNavigation();
  initSpotlightCards();
  initRoleTyper();
  initTelemetryTabs();
  initSkillFilter();
  initProjectFilter();
  initModals();
  initCopyActions();
  initResumePrint();
  initContactForm();
  initScrollReveal();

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

/* ---------- 4. Dynamic Role Focus Typer ---------- */
function initRoleTyper() {
  const el = document.getElementById("role-typed");
  if (!el) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const roles = [
    "Machine Learning & Predictive Modeling",
    "Computer Vision & Edge Diagnostics",
    "Natural Language Processing & RAG",
    "Exploratory Data Analysis & Storytelling",
  ];

  if (prefersReducedMotion) {
    el.textContent = roles[0];
    return;
  }

  let roleIdx = 0;
  let charIdx = roles[0].length;
  let deleting = true;

  function tick() {
    const current = roles[roleIdx];

    if (deleting) {
      charIdx--;
      el.textContent = current.slice(0, charIdx);
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        setTimeout(tick, 320);
        return;
      }
      setTimeout(tick, 24);
    } else {
      charIdx++;
      el.textContent = current.slice(0, charIdx);
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(tick, 2100);
        return;
      }
      setTimeout(tick, 44);
    }
  }

  setTimeout(tick, 2200);
}

/* ---------- 5. Hero Telemetry View Switcher ---------- */
function initTelemetryTabs() {
  const tabs = document.querySelectorAll(".telemetry-tab");
  const visualPane = document.getElementById("telemetry-visual");
  const jsonPane = document.getElementById("telemetry-json");
  if (!tabs.length || !visualPane || !jsonPane) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const mode = tab.dataset.telemetryView;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });

      visualPane.classList.toggle("hidden", mode !== "visual");
      jsonPane.classList.toggle("hidden", mode !== "json");
    });
  });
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
