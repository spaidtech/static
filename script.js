/**
 * NexusFlow Landing Page Interactions
 * Pure Vanilla JavaScript — zero external dependencies.
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --------------------------------------------------------------------------
     1. Sticky Header & Active Section Tracking
     -------------------------------------------------------------------------- */
  const siteHeader = document.getElementById("site-header");
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateHeaderScroll() {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 10);
  }

  function updateActiveNavLink() {
    const scrollPos = window.scrollY + 130;
    let currentId = "";

    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute("href").slice(1);
      link.classList.toggle("is-active", target === currentId);
    });
  }

  window.addEventListener(
    "scroll",
    () => {
      updateHeaderScroll();
      updateActiveNavLink();
    },
    { passive: true }
  );
  updateHeaderScroll();
  updateActiveNavLink();

  /* --------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  function setMobileMenuOpen(isOpen) {
    if (!mobileToggle || !mobileNav) return;
    mobileToggle.setAttribute("aria-expanded", String(isOpen));
    mobileToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
    mobileNav.hidden = !isOpen;
  }

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener("click", () => {
      const expanded = mobileToggle.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!expanded);
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileToggle.getAttribute("aria-expanded") === "true") {
        setMobileMenuOpen(false);
        mobileToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     3. Product Showcase Tabs
     -------------------------------------------------------------------------- */
  const showcaseTabs = Array.from(document.querySelectorAll(".showcase-tab"));
  const showcasePanels = Array.from(document.querySelectorAll(".showcase-panel"));

  function activateTab(tabButton) {
    const targetKey = tabButton.dataset.tab;

    showcaseTabs.forEach((tab) => {
      const selected = tab === tabButton;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
    });

    showcasePanels.forEach((panel) => {
      const match = panel.id === `panel-${targetKey}`;
      panel.classList.toggle("is-active", match);
      panel.hidden = !match;
    });
  }

  showcaseTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));

    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const nextIndex = (index + direction + showcaseTabs.length) % showcaseTabs.length;
      showcaseTabs[nextIndex].focus();
      activateTab(showcaseTabs[nextIndex]);
    });
  });

  /* --------------------------------------------------------------------------
     4. Interactive Workflow Simulation
     -------------------------------------------------------------------------- */
  const runFlowBtn = document.getElementById("run-flow-btn");
  const flowSummary = document.getElementById("flow-run-summary");
  const pipelineSteps = Array.from(document.querySelectorAll("#pipeline-steps .pipeline-step"));
  let isFlowRunning = false;

  function resetPipelineSteps() {
    pipelineSteps.forEach((step) => {
      step.classList.remove("is-running", "is-done");
      const statusEl = step.querySelector("[data-status]");
      if (statusEl) statusEl.textContent = "Ready";
    });
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  if (runFlowBtn && pipelineSteps.length > 0) {
    runFlowBtn.addEventListener("click", async () => {
      if (isFlowRunning) return;
      isFlowRunning = true;
      runFlowBtn.disabled = true;
      runFlowBtn.textContent = "Running...";
      if (flowSummary) flowSummary.textContent = "Executing steps...";
      resetPipelineSteps();

      const stepTimings = [14, 18, 21, 11];
      const stepDelay = prefersReducedMotion ? 120 : 380;

      for (let i = 0; i < pipelineSteps.length; i += 1) {
        const step = pipelineSteps[i];
        const statusEl = step.querySelector("[data-status]");

        step.classList.add("is-running");
        if (statusEl) statusEl.textContent = "Running...";

        await delay(stepDelay);

        step.classList.remove("is-running");
        step.classList.add("is-done");
        if (statusEl) statusEl.textContent = `Done (${stepTimings[i]}ms)`;
      }

      const totalMs = stepTimings.reduce((sum, n) => sum + n, 0);
      if (flowSummary) flowSummary.textContent = `Succeeded in ${totalMs}ms`;
      runFlowBtn.textContent = "Run Again";
      runFlowBtn.disabled = false;
      isFlowRunning = false;
    });
  }

  /* --------------------------------------------------------------------------
     5. Scroll Reveal & Animated Statistics
     -------------------------------------------------------------------------- */
  const revealElements = Array.from(document.querySelectorAll(".reveal"));
  const statNumbers = Array.from(document.querySelectorAll(".stat-number"));

  function formatStatValue(value, decimals, suffix) {
    return `${value.toFixed(decimals)}${suffix}`;
  }

  function animateStatNumber(el) {
    if (el.dataset.animated === "true") return;
    el.dataset.animated = "true";

    const target = parseFloat(el.dataset.target || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";

    if (prefersReducedMotion) {
      el.textContent = formatStatValue(target, decimals, suffix);
      return;
    }

    const duration = 900;
    const startTime = performance.now();

    function frame(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatStatValue(target * eased, decimals, suffix);

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = formatStatValue(target, decimals, suffix);
      }
    }

    requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          const statEl = entry.target.querySelector(".stat-number");
          if (statEl) animateStatNumber(statEl);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    statNumbers.forEach((el) => animateStatNumber(el));
  }

  /* --------------------------------------------------------------------------
     6. Pricing Monthly / Annual Toggle & Plan Pre-Selection
     -------------------------------------------------------------------------- */
  const billingToggleBtn = document.getElementById("billing-toggle-btn");
  const billingLabels = Array.from(document.querySelectorAll("[data-billing-label]"));
  const priceAmounts = Array.from(document.querySelectorAll(".price-amount"));
  let isAnnualBilling = false;

  function renderPricing() {
    if (billingToggleBtn) {
      billingToggleBtn.setAttribute("aria-checked", String(isAnnualBilling));
    }

    billingLabels.forEach((label) => {
      const matches =
        (isAnnualBilling && label.dataset.billingLabel === "annual") ||
        (!isAnnualBilling && label.dataset.billingLabel === "monthly");
      label.classList.toggle("is-selected", matches);
    });

    priceAmounts.forEach((amountEl) => {
      const value = isAnnualBilling ? amountEl.dataset.annual : amountEl.dataset.monthly;
      if (value) amountEl.textContent = value;
    });
  }

  if (billingToggleBtn) {
    billingToggleBtn.addEventListener("click", () => {
      isAnnualBilling = !isAnnualBilling;
      renderPricing();
    });
  }

  const planSelect = document.getElementById("contact-plan");
  document.querySelectorAll(".select-plan-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosenPlan = btn.dataset.plan;
      if (planSelect && chosenPlan) {
        planSelect.value = chosenPlan;
        clearFieldError(planSelect, document.getElementById("error-plan"));
      }
    });
  });

  /* --------------------------------------------------------------------------
     7. FAQ Accordion
     -------------------------------------------------------------------------- */
  const faqButtons = Array.from(document.querySelectorAll(".faq-question"));

  faqButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const isExpanded = button.getAttribute("aria-expanded") === "true";

      faqButtons.forEach((otherBtn) => {
        const panelId = otherBtn.getAttribute("aria-controls");
        const panel = panelId ? document.getElementById(panelId) : null;
        const shouldOpen = otherBtn === button && !isExpanded;

        otherBtn.setAttribute("aria-expanded", String(shouldOpen));
        if (panel) panel.hidden = !shouldOpen;
      });
    });
  });

  /* --------------------------------------------------------------------------
     8. Contact Form Frontend Validation
     -------------------------------------------------------------------------- */
  const contactForm = document.getElementById("contact-form");
  const formSuccess = document.getElementById("form-success");
  const formSuccessSummary = document.getElementById("form-success-summary");
  const resetFormBtn = document.getElementById("reset-form-btn");

  const fields = {
    name: {
      input: document.getElementById("contact-name"),
      error: document.getElementById("error-name"),
      validate(val) {
        if (!val.trim()) return "Please enter your full name.";
        if (val.trim().length < 2) return "Name must be at least 2 characters.";
        return "";
      }
    },
    email: {
      input: document.getElementById("contact-email"),
      error: document.getElementById("error-email"),
      validate(val) {
        const trimmed = val.trim();
        if (!trimmed) return "Please enter your work email address.";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(trimmed)) return "Please enter a valid email address.";
        return "";
      }
    },
    plan: {
      input: document.getElementById("contact-plan"),
      error: document.getElementById("error-plan"),
      validate(val) {
        if (!val) return "Please select a plan or architecture option.";
        return "";
      }
    },
    message: {
      input: document.getElementById("contact-message"),
      error: document.getElementById("error-message"),
      validate(val) {
        const trimmed = val.trim();
        if (!trimmed) return "Please tell us briefly how we can help.";
        if (trimmed.length < 15) return "Please provide at least 15 characters so we can route your request.";
        return "";
      }
    },
    consent: {
      input: document.getElementById("contact-consent"),
      error: document.getElementById("error-consent"),
      validate() {
        if (!this.input.checked) return "Please confirm you agree to receive a response.";
        return "";
      }
    }
  };

  function setFieldError(input, errorEl, message) {
    if (!input || !errorEl) return;
    if (message) {
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      clearFieldError(input, errorEl);
    }
  }

  function clearFieldError(input, errorEl) {
    if (!input || !errorEl) return;
    input.removeAttribute("aria-invalid");
    errorEl.textContent = "";
  }

  function validateSingleField(fieldObj) {
    const value = fieldObj.input.type === "checkbox" ? "" : fieldObj.input.value;
    const message = fieldObj.validate(value);
    setFieldError(fieldObj.input, fieldObj.error, message);
    return message === "";
  }

  if (contactForm) {
    Object.values(fields).forEach((fieldObj) => {
      if (!fieldObj.input) return;
      const eventName = fieldObj.input.tagName === "SELECT" || fieldObj.input.type === "checkbox" ? "change" : "input";

      fieldObj.input.addEventListener("blur", () => validateSingleField(fieldObj));
      fieldObj.input.addEventListener(eventName, () => {
        if (fieldObj.input.getAttribute("aria-invalid") === "true") {
          validateSingleField(fieldObj);
        }
      });
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      let firstInvalidInput = null;
      let isFormValid = true;

      Object.values(fields).forEach((fieldObj) => {
        const valid = validateSingleField(fieldObj);
        if (!valid) {
          isFormValid = false;
          if (!firstInvalidInput) firstInvalidInput = fieldObj.input;
        }
      });

      if (!isFormValid) {
        if (firstInvalidInput) firstInvalidInput.focus();
        return;
      }

      const senderName = fields.name.input.value.trim();
      const senderEmail = fields.email.input.value.trim();
      const chosenPlan = fields.plan.input.value;

      if (formSuccessSummary) {
        formSuccessSummary.textContent = `Thanks, ${senderName}! Your ${chosenPlan} inquiry for ${senderEmail} passed frontend validation. (Static demo mode: no backend request sent.)`;
      }

      contactForm.hidden = true;
      if (formSuccess) formSuccess.hidden = false;
    });
  }

  if (resetFormBtn && contactForm && formSuccess) {
    resetFormBtn.addEventListener("click", () => {
      contactForm.reset();
      Object.values(fields).forEach((fieldObj) => clearFieldError(fieldObj.input, fieldObj.error));
      formSuccess.hidden = true;
      contactForm.hidden = false;
      if (fields.name.input) fields.name.input.focus();
    });
  }

  /* --------------------------------------------------------------------------
     9. Footer Trust & Legal Modal + Dynamic Year
     -------------------------------------------------------------------------- */
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const modalBackdrop = document.getElementById("info-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalCloseBtn = document.getElementById("modal-close");
  const modalOkBtn = document.getElementById("modal-ok");
  let lastFocusedTrigger = null;

  const modalContentMap = {
    privacy: {
      title: "Privacy Policy (Demo)",
      body: "<p>NexusFlow processes workflow metadata solely to execute configured automations. In this static DockPilot test deployment, all form inputs stay strictly inside your browser session and are never transmitted to any server.</p>"
    },
    terms: {
      title: "Terms of Service (Demo)",
      body: "<p>This site represents a fictional SaaS product built to verify static Nginx container builds and reverse-proxy routing on DockPilot. No real commercial subscriptions are created here.</p>"
    },
    security: {
      title: "Security & SOC 2 Overview",
      body: "<p>NexusFlow encrypts workspace credentials with AES-256-GCM envelope encryption, enforces TLS 1.3 in transit, and supports isolated VPC worker runners for regulated enterprise workloads.</p>"
    }
  };

  function openInfoModal(key, triggerEl) {
    const content = modalContentMap[key];
    if (!content || !modalBackdrop || !modalTitle || !modalBody) return;

    lastFocusedTrigger = triggerEl || null;
    modalTitle.textContent = content.title;
    modalBody.innerHTML = content.body;
    modalBackdrop.hidden = false;
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeInfoModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.hidden = true;
    if (lastFocusedTrigger) lastFocusedTrigger.focus();
  }

  document.querySelectorAll(".footer-modal-link").forEach((btn) => {
    btn.addEventListener("click", () => openInfoModal(btn.dataset.modal, btn));
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeInfoModal);
  if (modalOkBtn) modalOkBtn.addEventListener("click", closeInfoModal);

  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) closeInfoModal();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modalBackdrop.hidden) {
        closeInfoModal();
      }
    });
  }
})();
