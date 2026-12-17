(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("is-open", open);
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");
        nav.classList.remove("is-open");
      }
    });
  }

  const contactMessage = document.querySelector("#contact-message");
  const whatsappLink = document.querySelector("[data-whatsapp-link]");
  if (contactMessage && whatsappLink) {
    const updateWhatsAppLink = () => {
      const message = contactMessage.value.trim();
      const prefilledText = message
        ? `Hi Swapnil, I found your portfolio and wanted to connect.\n\n${message}`
        : "Hi Swapnil, I found your portfolio and wanted to connect.";
      const whatsappUrl = new URL(whatsappLink.href);
      whatsappUrl.searchParams.set("text", prefilledText);
      whatsappLink.href = whatsappUrl.toString();
    };
    contactMessage.addEventListener("input", updateWhatsAppLink);
    updateWhatsAppLink();
  }

  document.querySelectorAll("[data-avatar]").forEach((avatar) => {
    if (reduceMotion || !window.matchMedia("(pointer: fine)").matches) return;
    const img = avatar.querySelector(".hero-avatar");
    if (!img) return;
    avatar.addEventListener("pointermove", (event) => {
      const bounds = avatar.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      img.style.setProperty("--avatar-tilt-x", `${(-y * 7).toFixed(2)}deg`);
      img.style.setProperty("--avatar-tilt-y", `${(x * 9).toFixed(2)}deg`);
    });
    avatar.addEventListener("pointerleave", () => {
      img.style.setProperty("--avatar-tilt-x", "0deg");
      img.style.setProperty("--avatar-tilt-y", "0deg");
    });
  });

  if (reduceMotion || !window.gsap) return;

  const gsap = window.gsap;
  const page = document.querySelector(".site-shell");
  const pageName = page?.dataset.page;
  gsap.from(".site-header", { y: -18, autoAlpha: 0, duration: 0.7, ease: "power2.out" });

  if (pageName === "home") {
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    intro.from(".avatar-halo", { scale: 0.62, autoAlpha: 0, duration: 1.1 }, 0.12)
      .from(".hero-avatar", { "--avatar-enter-y": "44px", "--avatar-enter-rotate": "-4deg", autoAlpha: 0, duration: 1.05 }, 0.18)
      .from(".avatar-greeting", { y: 12, autoAlpha: 0, duration: 0.5 }, 0.65)
      .from(".floating-project", { "--entry-scale": 0.92, autoAlpha: 0, stagger: 0.08, duration: 0.55 }, 0.45)
      .from(".home-identity > *", { y: 16, autoAlpha: 0, stagger: 0.1, duration: 0.6 }, 0.72);
    gsap.to(".hero-avatar", { "--avatar-float": "-8px", duration: 2.8, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 1.35 });
    gsap.to(".avatar-halo", { scale: 1.05, duration: 3.5, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 1.1 });
  }

  if (window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
    gsap.utils.toArray(".page-reveal:not(.work-card)").forEach((item) => {
      gsap.from(item, {
        y: 28,
        autoAlpha: 0,
        duration: 0.75,
        ease: "power2.out",
        scrollTrigger: { trigger: item, start: "top 88%", once: true }
      });
    });
    gsap.utils.toArray(".work-card").forEach((card) => {
      gsap.from(card, {
        y: 18,
        duration: 0.65,
        ease: "power2.out",
        scrollTrigger: { trigger: card, start: "top 88%", once: true }
      });
    });
    gsap.utils.toArray(".experience-entry, .project-detail").forEach((item, index) => {
      gsap.from(item, {
        x: index % 2 === 0 ? -14 : 14,
        autoAlpha: 0,
        duration: 0.55,
        ease: "power2.out",
        scrollTrigger: { trigger: item, start: "top 92%", once: true }
      });
    });
  } else {
    gsap.from(".page-reveal:not(.work-card)", { y: 22, autoAlpha: 0, duration: 0.65, stagger: 0.12, ease: "power2.out" });
    gsap.from(".work-card", { y: 18, duration: 0.65, stagger: 0.1, ease: "power2.out" });
  }

  gsap.utils.toArray(".work-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      gsap.to(card, { rotateY: x * 3, rotateX: -y * 3, transformPerspective: 900, duration: 0.35, overwrite: true });
    });
    card.addEventListener("pointerleave", () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.5, ease: "power2.out" }));
  });
})();
