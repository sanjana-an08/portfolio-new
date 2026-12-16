/* ==========================================================================
   Sanjana A N — Portfolio Interactive Script
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initNeuralCanvas();
  initHeroConstellation();
  initPortraitFallback();
  initNavigation();
  initSpotlightCards();
  initCardTilt();
  initSkillFilter();
  initProjectFilter();
  initProjectDrawers();
  initCertFilter();
  initCertDropdown();
  initCertLightbox();
  initResumeModal();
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

/* ---------- 2. Sticky Navbar, Scroll Progress & Active Section Indicator ---------- */
function initNavigation() {
  const header = document.getElementById("site-header");
  const progress = document.getElementById("scroll-progress");
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  let indicator = null;
  if (menu) {
    indicator = document.createElement("span");
    indicator.className = "nav-active-indicator";
    indicator.setAttribute("aria-hidden", "true");
    menu.appendChild(indicator);
  }

  function moveIndicator(activeLink) {
    if (!indicator || !menu || !activeLink || window.innerWidth <= 860) {
      if (indicator) indicator.classList.remove("ready");
      return;
    }

    const menuRect = menu.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const offsetLeft = linkRect.left - menuRect.left;

    indicator.style.width = `${linkRect.width}px`;
    indicator.style.transform = `translateX(${offsetLeft}px)`;
    indicator.classList.add("ready");
  }

  function setActiveSection(id) {
    let activeLink = null;
    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === id;
      link.classList.toggle("active", isMatch);
      if (isMatch) activeLink = link;
    });
    moveIndicator(activeLink);
  }

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progress) progress.style.width = `${pct}%`;
    if (header) header.classList.toggle("scrolled", scrollTop > 20);

    if (docHeight > 0 && scrollTop >= docHeight - 24 && sections.length) {
      setActiveSection(sections[sections.length - 1].getAttribute("id"));
    } else if (scrollTop < 80 && sections.length) {
      setActiveSection(sections[0].getAttribute("id"));
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", () => {
    const current = navLinks.find((l) => l.classList.contains("active"));
    if (current) moveIndicator(current);
  });

  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const isOpen = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        if (link.dataset.section) {
          setActiveSection(link.dataset.section);
        }
      });
    });
  }

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        setActiveSection(id);
      });
    },
    { rootMargin: "-38% 0px -48% 0px", threshold: 0.05 }
  );

  sections.forEach((section) => spy.observe(section));
  requestAnimationFrame(updateScrollUI);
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

/* ---------- 3b. Subtle 3D Tilt on Project & Publication Cards ---------- */
function initCardTilt() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
  if (prefersReducedMotion || isCoarsePointer) return;

  const cards = document.querySelectorAll(".project-card, .pub-card");
  const maxTilt = 3.5;

  cards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const relX = (event.clientX - rect.left) / rect.width - 0.5;
      const relY = (event.clientY - rect.top) / rect.height - 0.5;

      const tiltY = (relX * maxTilt * 2).toFixed(2);
      const tiltX = (-relY * maxTilt * 2).toFixed(2);

      card.style.setProperty("--tilt-x", `${tiltX}deg`);
      card.style.setProperty("--tilt-y", `${tiltY}deg`);
      card.style.setProperty("--lift-y", "-4px");
    });

    card.addEventListener("mouseleave", () => {
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
      card.style.setProperty("--lift-y", "0px");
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

/* ---------- 8. Certificates Filter, Navbar Dropdown & PDF Lightbox ---------- */
function initCertFilter() {
  const buttons = document.querySelectorAll("[data-cert-filter]");
  const cards = document.querySelectorAll("#certs-grid .cert-card");
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.certFilter;
      buttons.forEach((b) => b.classList.toggle("active", b === btn));

      cards.forEach((card) => {
        const match = filter === "all" || card.dataset.certCategory === filter;
        card.classList.toggle("hidden", !match);
      });
    });
  });
}

function initCertDropdown() {
  const item = document.getElementById("certs-nav-item");
  const toggle = document.getElementById("certs-dropdown-toggle");
  const menu = document.getElementById("nav-menu");
  const navToggle = document.getElementById("nav-toggle");
  if (!item || !toggle) return;

  function setOpen(open) {
    item.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  }

  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(!item.classList.contains("open"));
  });

  item.querySelectorAll(".nav-dropdown__item").forEach((btn) => {
    btn.addEventListener("click", () => {
      setOpen(false);
      if (menu && menu.classList.contains("open")) {
        menu.classList.remove("open");
        if (navToggle) navToggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  document.addEventListener("click", (event) => {
    if (!item.contains(event.target)) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && item.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });
}

function initCertLightbox() {
  const modal = document.getElementById("cert-lightbox");
  const closeBtn = document.getElementById("cert-modal-close");
  const issuerEl = document.getElementById("cert-modal-issuer");
  const titleEl = document.getElementById("cert-modal-title");
  const metaEl = document.getElementById("cert-modal-meta");
  const fullPdfLink = document.getElementById("cert-full-pdf-link");
  const pdfFrame = document.getElementById("cert-pdf-frame");
  const imgFrame = document.getElementById("cert-img-frame");
  const pathEl = document.getElementById("cert-modal-path");

  if (!modal || !pdfFrame || !fullPdfLink) return;

  const certificates = {
    "nptel-c": {
      issuer: "NPTEL ELITE – IIT KANPUR",
      title: "Introduction to Programming in C",
      meta: "NPTEL Elite Certification · Score: 60% · ID: NOC26CS113S353801612",
      file: "./proofs/NOC26CS113S353801612.pdf",
      type: "pdf",
    },
    "simplilearn-ai": {
      issuer: "SIMPLILEARN SKILLUP",
      title: "Introduction to Artificial Intelligence",
      meta: "Certificate ID: 10543862 · Simplilearn SkillUP",
      file: "./proofs/3667_10543862.pdf",
      type: "pdf",
    },
    "simplilearn-py": {
      issuer: "SIMPLILEARN SKILLUP",
      title: "Python for Data Analysis",
      meta: "Certificate ID: 10543400 · Simplilearn SkillUP · August 2026",
      file: "./proofs/7747_10543400.pdf",
      type: "pdf",
    },
    "infosys-c": {
      issuer: "INFOSYS SPRINGBOARD",
      title: "C Programming Course",
      meta: "Infosys Springboard Verified Completion · July 2026",
      file: "./proofs/Infosys.pdf",
      type: "pdf",
    },
    "ijamred-pub": {
      issuer: "IJAMRED JOURNAL",
      title: "IJAMRED Certificate of Publication",
      meta: "Vol. 2, Issue 4 · July–August 2026 · ISSN: 3107-6513",
      file: "./proofs/IJAMRED-V2I4P69-4.pdf",
      type: "pdf",
    },
    "puzzle-mania": {
      issuer: "MSME GOVT. OF INDIA",
      title: "Certificate of Merit – Puzzle Mania 2026",
      meta: "98% Distinction with Honor · MSME Government of India",
      file: "./proofs/Arivu_Nest_Certificate_Puzzle_Mania_SANJANA_A_N.pdf",
      type: "pdf",
    },
    "apex-26": {
      issuer: "KPRCAS · COIMBATORE",
      title: "APEX 26 – Intra-Collegiate Mini Project",
      meta: "KPR College of Arts Science and Research · August 2026 · Page 39",
      file: "./proofs/MINI PROJECT 2.pdf#page=39",
      type: "pdf",
    },
    "framefest-26": {
      issuer: "PIX CLUB · KPRCAS",
      title: "FRAMEFEST 26 – World Photography Day Exhibition",
      meta: "Pix Club · KPR College of Arts Science and Research",
      file: "./proofs/SANJANA_A_N_Certificate.pdf",
      type: "pdf",
    },
    "ideathon-clash": {
      issuer: "KUMARAGURU INSTITUTIONS",
      title: "Semmozhi CLASH – Ideathon (Certificate of Participation)",
      meta: "Kumaraguru Kanitamil Peravai · 14 August 2026",
      file: "./proofs/WhatsApp Image 2026-12-12 at 1.07.25 PM.jpeg",
      type: "image",
    },
  };

  let lastTrigger = null;

  function openLightbox(certId, triggerEl) {
    const cert = certificates[certId];
    if (!cert) return;

    lastTrigger = triggerEl;
    const encodedPath = encodeURI(cert.file);

    issuerEl.textContent = cert.issuer;
    titleEl.textContent = cert.title;
    metaEl.textContent = cert.meta;
    fullPdfLink.setAttribute("href", encodedPath);
    fullPdfLink.textContent =
      cert.type === "image" ? "Download / Open Full Image ↗" : "Download / Open Full PDF ↗";

    if (cert.type === "image" && imgFrame) {
      pdfFrame.classList.add("hidden");
      pdfFrame.setAttribute("src", "about:blank");
      imgFrame.setAttribute("src", encodedPath);
      imgFrame.setAttribute("alt", `${cert.title} proof`);
      imgFrame.classList.remove("hidden");
    } else {
      if (imgFrame) {
        imgFrame.classList.add("hidden");
      }
      pdfFrame.classList.remove("hidden");
      pdfFrame.setAttribute("src", encodedPath);
    }

    if (pathEl) pathEl.textContent = `Source: ${cert.file}`;

    modal.classList.remove("hidden");
    closeBtn.focus();
  }

  function closeLightbox() {
    modal.classList.add("hidden");
    pdfFrame.setAttribute("src", "about:blank");
    if (imgFrame) imgFrame.classList.add("hidden");
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  document.querySelectorAll(".open-cert-lightbox").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLightbox(btn.dataset.certId, btn);
    });
  });

  closeBtn.addEventListener("click", closeLightbox);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.classList.contains("hidden")) {
      event.preventDefault();
      closeLightbox();
    }
  });
}

/* ---------- 8b. Interactive Resume Drawer / Modal ---------- */
function initResumeModal() {
  const modal = document.getElementById("resume-modal");
  const closeBtn = document.getElementById("resume-modal-close");

  if (!modal) return;

  let lastTrigger = null;

  function openResumeModal(triggerEl) {
    lastTrigger = triggerEl;
    modal.classList.remove("hidden");
    if (closeBtn) closeBtn.focus();
  }

  function closeResumeModal() {
    modal.classList.add("hidden");
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  document.querySelectorAll(".open-resume-modal").forEach((btn) => {
    btn.addEventListener("click", () => openResumeModal(btn));
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", closeResumeModal);
  }

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeResumeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.classList.contains("hidden")) {
      event.preventDefault();
      closeResumeModal();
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

  // Subtle staggered cascade within grids/lists (0ms..180ms)
  const parentCounts = new WeakMap();
  elements.forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    const idx = parentCounts.get(parent) || 0;
    parentCounts.set(parent, idx + 1);
    el.style.setProperty("--reveal-delay", `${Math.min(idx, 3) * 55}ms`);
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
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
      desc: "9 verified credentials (NPTEL Elite, Simplilearn, Infosys, IJAMRED, MSME, APEX 26, FRAMEFEST 26, Ideathon)",
      keywords: "certificates credentials nptel elite iit kanpur simplilearn infosys puzzle mania apex 26 framefest 26 ideathon kumaraguru",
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
      id: "open-resume-docx",
      group: "Quick Actions",
      badge: "DOCX",
      badgeType: "file",
      title: "Download Resume (DOCX)",
      desc: "Open/download ./resume/SANJANA A N RESUME.docx",
      keywords: "open resume docx cv download file SANJANA A N RESUME.docx",
      hint: "SANJANA A N RESUME.docx",
      run: () => openAsset(encodeURI("./resume/SANJANA A N RESUME.docx"), "Downloading SANJANA A N RESUME.docx..."),
    },
    {
      id: "open-nexatech-pdf",
      group: "Quick Actions",
      badge: "PDF",
      badgeType: "file",
      title: "Open NexaTech Research Paper",
      desc: "Open ./paper/nexatech.pdf directly in a new tab",
      keywords: "open paper pdf nexatech research ijamred ./paper/nexatech.pdf",
      hint: "./paper/nexatech.pdf",
      run: () => openAsset("./paper/nexatech.pdf", "Opening nexatech.pdf..."),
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
      desc: "Copy sanjanaancbe@gmail.com to clipboard",
      keywords: "copy email mail contact clipboard sanjanaancbe",
      hint: "Copy",
      run: () => copyText("sanjanaancbe@gmail.com", "Email address copied to clipboard."),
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
