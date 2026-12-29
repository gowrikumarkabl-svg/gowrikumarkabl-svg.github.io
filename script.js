(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Dynamic copyright year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // 2. Sticky header transition (glass over dark hero -> crisp light on scroll)
  const header = document.getElementById("site-header");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 64);
  };
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  // 3. Mobile navigation drawer
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  if (navToggle && siteNav) {
    const closeNav = () => {
      siteNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    };

    navToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });
  }

  // 4. Print CV button
  const printBtn = document.getElementById("print-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  // 5. Active nav highlight via IntersectionObserver
  const navLinks = Array.from(document.querySelectorAll(".site-nav a[href^='#']"));
  const sectionMap = navLinks
    .map((link) => {
      const id = link.getAttribute("href").slice(1);
      const section = document.getElementById(id);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sectionMap.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((l) => l.classList.remove("is-active"));
          const match = sectionMap.find((item) => item.section === entry.target);
          if (match) match.link.classList.add("is-active");
        });
      },
      { rootMargin: "-32% 0px -56% 0px", threshold: 0 }
    );
    sectionMap.forEach(({ section }) => observer.observe(section));
  }

  // 6. Scroll reveal observer
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !prefersReduced) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.08 }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 7. Research tabs (Executive Overview / Full Research Statement)
  const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
  const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));

  const activateTab = (targetBtn) => {
    const targetId = targetBtn.getAttribute("aria-controls");
    tabBtns.forEach((btn) => {
      const selected = btn === targetBtn;
      btn.classList.toggle("is-active", selected);
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });
    tabPanels.forEach((panel) => {
      const match = panel.id === targetId;
      panel.hidden = !match;
      panel.classList.toggle("is-active", match);
    });
  };

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => activateTab(btn));
    btn.addEventListener("keydown", (event) => {
      let nextIdx = null;
      if (event.key === "ArrowRight") nextIdx = (idx + 1) % tabBtns.length;
      if (event.key === "ArrowLeft") nextIdx = (idx - 1 + tabBtns.length) % tabBtns.length;
      if (event.key === "Home") nextIdx = 0;
      if (event.key === "End") nextIdx = tabBtns.length - 1;
      if (nextIdx !== null) {
        event.preventDefault();
        tabBtns[nextIdx].focus();
        activateTab(tabBtns[nextIdx]);
      }
    });
  });

  // 8. Conference filters
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const confItems = Array.from(document.querySelectorAll(".conf-item"));

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      confItems.forEach((item) => {
        if (filter === "all") {
          item.hidden = false;
        } else if (filter === "2026" || filter === "2023") {
          item.hidden = item.dataset.year !== filter;
        } else {
          item.hidden = item.dataset.scope !== filter;
        }
      });
    });
  });

  // 9. Copy-to-clipboard with toast notification
  const toast = document.getElementById("toast");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2200);
  };

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    document.body.removeChild(helper);
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      try {
        await copyText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast("Could not copy automatically. Please select and copy manually.");
      }
    });
  });

  // 10. Quick email composer (mailto builder)
  const form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("sender-name").value.trim();
      const subject = document.getElementById("sender-subject").value.trim();
      const message = document.getElementById("sender-message").value.trim();
      const body = `${message}\n\nBest regards,\n${name}`;
      const mailtoUrl = `mailto:gn0319@srmist.edu.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoUrl;
      showToast("Opening email draft...");
    });
  }

  // 11. Laboratory Photo Lightbox
  const labTrigger = document.getElementById("lab-photo-trigger");
  const lightbox = document.getElementById("lightbox");
  const lightboxClose = document.getElementById("lightbox-close");

  if (labTrigger && lightbox && lightboxClose) {
    const openLightbox = () => {
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      lightboxClose.focus();
    };
    const closeLightbox = () => {
      lightbox.hidden = true;
      document.body.style.overflow = "";
      labTrigger.focus();
    };

    labTrigger.addEventListener("click", openLightbox);
    labTrigger.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox();
      }
    });
    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
    });
  }

  // 12. Animated 2D Hexagonal Magnetic Lattice Canvas in Hero
  const canvas = document.getElementById("lattice-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const hero = canvas.closest(".hero");
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes = [];
    let pointer = { x: 0.5, y: 0.5 };
    let rafId = null;

    const buildGrid = () => {
      const rect = hero.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      nodes = [];
      const spacing = width < 640 ? 64 : 78;
      const rowH = spacing * 0.866;
      const cols = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / rowH) + 2;

      for (let r = -1; r < rows; r++) {
        for (let c = -1; c < cols; c++) {
          const offsetX = r % 2 === 0 ? 0 : spacing / 2;
          nodes.push({
            bx: c * spacing + offsetX,
            by: r * rowH,
            phase: (r * 0.9 + c * 0.7) % (Math.PI * 2),
            magnetic: (r + c) % 3 === 0,
            spacing
          });
        }
      }
    };

    const drawFrame = (time) => {
      const t = time * 0.0011;
      ctx.clearRect(0, 0, width, height);

      const shiftX = (pointer.x - 0.5) * 18;
      const shiftY = (pointer.y - 0.5) * 14;

      // Subtle lattice bonds
      ctx.lineWidth = 0.8;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ax = a.bx + shiftX + Math.sin(t + a.phase) * 2.5;
        const ay = a.by + shiftY + Math.cos(t * 0.9 + a.phase) * 2.2;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx0 = a.bx - b.bx;
          const dy0 = a.by - b.by;
          if (Math.abs(dx0) > a.spacing * 1.1 || Math.abs(dy0) > a.spacing * 1.1) continue;
          const dist = Math.hypot(dx0, dy0);
          if (dist < a.spacing * 1.08) {
            const bx = b.bx + shiftX + Math.sin(t + b.phase) * 2.5;
            const by = b.by + shiftY + Math.cos(t * 0.9 + b.phase) * 2.2;
            const px = ax / width;
            const alpha = (0.04 + 0.09 * Math.max(0, px)) * (0.75 + 0.25 * Math.sin(t + a.phase));
            ctx.strokeStyle = `rgba(125, 211, 252, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }
      }

      // Atomic nodes & magnetic spin ticks
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const nx = n.bx + shiftX + Math.sin(t + n.phase) * 2.5;
        const ny = n.by + shiftY + Math.cos(t * 0.9 + n.phase) * 2.2;
        const glow = 0.55 + 0.45 * Math.sin(t * 1.4 + n.phase);

        if (n.magnetic) {
          // Subtle spin-up vector
          ctx.strokeStyle = `rgba(45, 212, 191, ${(0.12 + 0.16 * glow).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(nx, ny + 4);
          ctx.lineTo(nx, ny - 10);
          ctx.stroke();

          ctx.fillStyle = `rgba(94, 234, 212, ${(0.28 + 0.28 * glow).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(nx, ny, 2.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(147, 197, 253, ${(0.12 + 0.16 * glow).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(nx, ny, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    hero.addEventListener("mousemove", (event) => {
      const rect = hero.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width;
      pointer.y = (event.clientY - rect.top) / rect.height;
    });

    buildGrid();
    drawFrame(0);
    window.addEventListener("resize", () => {
      buildGrid();
      if (prefersReduced) drawFrame(0);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !prefersReduced && !rafId) {
        rafId = requestAnimationFrame(drawFrame);
      }
    });
  }
})();
