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
  const draftBubble = document.querySelector("[data-chat-draft]");
  const typingStatus = document.querySelector("[data-typing-status]");
  if (contactMessage && whatsappLink) {
    const updateWhatsAppLink = () => {
      const message = contactMessage.value.trim();
      const prefilledText = message
        ? `Hi Swapnil, I found your portfolio and wanted to connect.\n\n${message}`
        : "Hi Swapnil, I found your portfolio and wanted to connect.";
      const whatsappUrl = new URL(whatsappLink.href);
      whatsappUrl.searchParams.set("text", prefilledText);
      whatsappLink.href = whatsappUrl.toString();
      if (draftBubble) {
        draftBubble.textContent = message;
        draftBubble.hidden = !message;
      }
      if (typingStatus) typingStatus.classList.toggle("is-typing", contactMessage === document.activeElement);
    };
    contactMessage.addEventListener("input", updateWhatsAppLink);
    contactMessage.addEventListener("focus", updateWhatsAppLink);
    contactMessage.addEventListener("blur", () => typingStatus?.classList.remove("is-typing"));
    updateWhatsAppLink();
  }

  if (reduceMotion || !window.gsap) return;

  const gsap = window.gsap;
  const page = document.querySelector(".site-shell");
  const pageName = page?.dataset.page;
  gsap.from(".site-header", { y: -18, autoAlpha: 0, duration: 0.7, ease: "power2.out" });

  if (pageName === "home") {
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    intro.from(".avatar-halo", { scale: 0.62, autoAlpha: 0, duration: 1.1 }, 0.12)
      .from(".hero-avatar", { "--avatar-enter-y": "34px", autoAlpha: 0, duration: 0.9 }, 0.18)
      .from(".avatar-greeting", { y: 12, autoAlpha: 0, duration: 0.5 }, 0.65)
      .from(".floating-project", { "--entry-scale": 0.92, autoAlpha: 0, stagger: 0.08, duration: 0.55 }, 0.45)
      .from(".home-identity > *", { y: 16, autoAlpha: 0, stagger: 0.1, duration: 0.6 }, 0.72);
    gsap.to(".hero-avatar", { "--avatar-float": "-8px", duration: 2.8, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 1.35 });
    gsap.to(".avatar-halo", { scale: 1.05, duration: 3.5, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 1.1 });
  }

  if (pageName === "contact") {
    const contactIntro = gsap.timeline({ defaults: { ease: "power3.out" } });
    contactIntro.from(".contact-copy > *", { y: 22, autoAlpha: 0, duration: 0.62, stagger: 0.09 }, 0.18)
      .from(".message-phone", { y: 28, scale: 0.98, autoAlpha: 0, duration: 0.72 }, 0.15)
      .from(".phone-status, .message-header", { y: -12, autoAlpha: 0, duration: 0.42, stagger: 0.08 }, 0.62)
      .from("[data-chat-intro], [data-chat-hint]", { y: 14, scale: 0.96, autoAlpha: 0, duration: 0.48, stagger: 0.22 }, 0.84)
      .from(".message-compose", { y: 20, autoAlpha: 0, duration: 0.52 }, 1.18);
    gsap.to(".message-date", { boxShadow: "0 0 0 4px rgba(22,138,105,.06)", duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.8 });
    if (draftBubble) {
      contactMessage?.addEventListener("input", () => {
        gsap.fromTo(draftBubble, { y: 9, scale: 0.97, autoAlpha: 0.6 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.32, ease: "back.out(1.7)" });
      });
    }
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
