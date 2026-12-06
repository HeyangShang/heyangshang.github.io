(function () {
  "use strict";

  const root = document.documentElement;
  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("scrollProgressBar");
  const themeToggle = document.getElementById("themeToggle");

  /* ------------------------------------------------------------------------
     Theme Toggle (Light / Dark)
     ------------------------------------------------------------------------ */
  function setTheme(nextTheme) {
    root.setAttribute("data-theme", nextTheme);
    try {
      localStorage.setItem("theme", nextTheme);
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      setTheme(current === "dark" ? "light" : "dark");
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Progress & Header Border
     ------------------------------------------------------------------------ */
  function handleScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 12);
    }

    if (progressBar && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      progressBar.style.width = pct + "%";
    }
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* ------------------------------------------------------------------------
     Active Navigation Indicator
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = "#" + entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === activeId);
            });
          }
        });
      },
      { rootMargin: "-28% 0px -58% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* ------------------------------------------------------------------------
     Research Filter Tabs
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const pubGroups = Array.from(document.querySelectorAll(".pub-group"));

  function applyFilter(filter) {
    filterButtons.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    pubGroups.forEach((group) => {
      const show = filter === "all" || group.dataset.group === filter;
      group.classList.toggle("is-hidden", !show);
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      applyFilter(btn.dataset.filter || "all");
    });
  });

  /* ------------------------------------------------------------------------
     Smooth Highlight when Jumping from News to a Paper
     ------------------------------------------------------------------------ */
  function highlightPaperById(id) {
    if (!id) return;
    const target = document.getElementById(id);
    if (!target || !target.classList.contains("pub-card")) return;

    // Ensure the target paper is visible if a filter hid its group
    applyFilter("all");

    target.classList.remove("is-highlighted");
    void target.offsetWidth; // Restart highlight transition
    target.classList.add("is-highlighted");
    window.setTimeout(() => {
      target.classList.remove("is-highlighted");
    }, 1800);
  }

  document.querySelectorAll(".paper-jump").forEach((link) => {
    link.addEventListener("click", function () {
      const hash = link.getAttribute("href");
      if (hash && hash.startsWith("#")) {
        highlightPaperById(hash.slice(1));
      }
    });
  });

  if (window.location.hash) {
    highlightPaperById(window.location.hash.slice(1));
  }

  /* ------------------------------------------------------------------------
     BibTeX Drawer Toggle & Copy
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".bibtex-toggle").forEach((btn) => {
    btn.addEventListener("click", function () {
      const drawerId = btn.getAttribute("aria-controls");
      const drawer = drawerId ? document.getElementById(drawerId) : null;
      if (!drawer) return;

      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isExpanded));
      drawer.hidden = isExpanded;
    });
  });

  document.querySelectorAll(".bibtex-copy").forEach((btn) => {
    btn.addEventListener("click", async function () {
      const codeId = btn.dataset.copyTarget;
      const codeEl = codeId ? document.getElementById(codeId) : null;
      if (!codeEl) return;

      const text = codeEl.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "Copied";
        btn.classList.add("is-copied");
        window.setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("is-copied");
        }, 1600);
      } catch (_) {
        // Fallback selection copy
        const range = document.createRange();
        range.selectNodeContents(codeEl);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
        btn.textContent = "Selected";
        window.setTimeout(() => {
          btn.textContent = "Copy";
        }, 1600);
      }
    });
  });

  /* ------------------------------------------------------------------------
     News List Limit Safeguard (Max 3 items on Homepage)
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".news-list[data-news-limit]").forEach((list) => {
    const limit = Number(list.dataset.newsLimit);
    if (!Number.isFinite(limit) || limit <= 0) return;

    Array.from(list.children).forEach((item, index) => {
      if (index >= limit) {
        item.hidden = true;
      }
    });
  });

  /* ------------------------------------------------------------------------
     Image Lightbox (Portrait & News Photos)
     ------------------------------------------------------------------------ */
  const portraitTrigger = document.getElementById("portraitTrigger");
  const lightbox = document.getElementById("imageLightbox") || document.getElementById("portraitLightbox");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxImg = document.getElementById("lightboxImg") || lightbox?.querySelector(".lightbox-img");
  const lightboxCaption = document.getElementById("lightboxCaption");
  let lastLightboxTrigger = null;

  function openLightbox({ src, alt, caption, triggerEl }) {
    if (!lightbox || !lightboxImg || !src) return;
    lastLightboxTrigger = triggerEl || null;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";

    if (lightboxCaption) {
      if (caption) {
        lightboxCaption.textContent = caption;
        lightboxCaption.hidden = false;
      } else {
        lightboxCaption.textContent = "";
        lightboxCaption.hidden = true;
      }
    }

    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    lastLightboxTrigger = null;
  }

  if (portraitTrigger) {
    portraitTrigger.addEventListener("click", function () {
      openLightbox({
        src: portraitTrigger.dataset.lightboxSrc || "assets/img/prof.jpg",
        alt: portraitTrigger.dataset.lightboxAlt || "Heyang Shang at Tsinghua University",
        caption: portraitTrigger.dataset.lightboxCaption || "",
        triggerEl: portraitTrigger,
      });
    });
  }

  document.querySelectorAll(".photo-lightbox-trigger").forEach((trigger) => {
    trigger.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      const src = trigger.dataset.lightboxSrc || trigger.getAttribute("href");
      if (!src) return;
      event.preventDefault();
      openLightbox({
        src,
        alt: trigger.dataset.lightboxAlt || trigger.textContent.trim(),
        caption: trigger.dataset.lightboxCaption || "",
        triggerEl: trigger,
      });
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }
  if (lightbox) {
    lightbox.querySelectorAll("[data-close-lightbox]").forEach((el) => {
      el.addEventListener("click", closeLightbox);
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeLightbox();
    }
  });
})();
