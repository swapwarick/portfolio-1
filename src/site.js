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

  const constellation = document.querySelector(".home-constellation");
  if (constellation && !reduceMotion) {
    const context = constellation.getContext("2d");
    let width = 0;
    let height = 0;
    let frame = 0;
    const pointer = { x: -1000, y: -1000 };
    const dots = Array.from({ length: 52 }, (_, index) => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00016,
      vy: (Math.random() - 0.5) * 0.00016,
      radius: index % 8 === 0 ? 1.8 : 0.8 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2
    }));
    const resize = () => {
      const rect = constellation.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
      width = rect.width;
      height = rect.height;
      constellation.width = Math.round(width * ratio);
      constellation.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const draw = (time) => {
      context.clearRect(0, 0, width, height);
      const reach = Math.min(150, width * 0.16);
      dots.forEach((dot, index) => {
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (dot.x < 0 || dot.x > 1) dot.vx *= -1;
        if (dot.y < 0 || dot.y > 1) dot.vy *= -1;
        const x = dot.x * width;
        const y = dot.y * height;
        const distance = Math.hypot(x - pointer.x, y - pointer.y);
        const lift = Math.max(0, 1 - distance / reach);
        const alpha = 0.13 + (Math.sin(time * 0.0007 + dot.phase) + 1) * 0.09 + lift * 0.4;
        context.beginPath();
        context.arc(x, y, dot.radius + lift * 1.5, 0, Math.PI * 2);
        context.fillStyle = `rgba(38, 100, 217, ${alpha})`;
        context.fill();
        for (let next = index + 1; next < dots.length; next += 1) {
          const other = dots[next];
          const ox = other.x * width;
          const oy = other.y * height;
          const separation = Math.hypot(x - ox, y - oy);
          if (separation < 84) {
            context.beginPath();
            context.moveTo(x, y);
            context.lineTo(ox, oy);
            context.strokeStyle = `rgba(57, 105, 178, ${(1 - separation / 84) * 0.11})`;
            context.lineWidth = 0.7;
            context.stroke();
          }
        }
      });
      frame = requestAnimationFrame(draw);
    };
    const stage = constellation.closest(".home-stage");
    stage?.addEventListener("pointermove", (event) => {
      const rect = constellation.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    });
    stage?.addEventListener("pointerleave", () => { pointer.x = -1000; pointer.y = -1000; });
    const observer = new ResizeObserver(resize);
    observer.observe(constellation);
    resize();
    frame = requestAnimationFrame(draw);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else frame = requestAnimationFrame(draw);
    });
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
    gsap.set(".avatar-orbits", { xPercent: -50, yPercent: -50, transformOrigin: "50% 50%" });
    gsap.to(".avatar-orbits", { rotation: 360, duration: 84, repeat: -1, ease: "none" });
    gsap.to(".orbit-two", { attr: { "stroke-dashoffset": -140 }, duration: 11, repeat: -1, ease: "none" });
    gsap.to(".orbit-beacon", { scale: 1.7, transformOrigin: "center", opacity: 0.35, duration: 1.15, repeat: -1, yoyo: true, stagger: 0.37, ease: "sine.inOut" });
    gsap.to(".floating-project", { y: "-=7", duration: 2.1, repeat: -1, yoyo: true, stagger: { each: 0.17, from: "random" }, ease: "sine.inOut" });
  }

  if (pageName === "contact") {
    const contactIntro = gsap.timeline({ defaults: { ease: "power3.out" } });
    contactIntro.from(".contact-copy > *", { y: 22, autoAlpha: 0, duration: 0.62, stagger: 0.09 }, 0.18)
      .from(".message-phone", { y: 42, rotateX: 9, rotateY: -8, scale: 0.94, autoAlpha: 0, duration: 0.9, transformPerspective: 900 }, 0.15)
      .from(".phone-status, .message-header", { y: -12, autoAlpha: 0, duration: 0.42, stagger: 0.08 }, 0.62)
      .from("[data-chat-intro], [data-chat-hint]", { y: 14, scale: 0.96, autoAlpha: 0, duration: 0.48, stagger: 0.22 }, 0.84)
      .from(".message-compose", { y: 20, autoAlpha: 0, duration: 0.52 }, 1.18);
    gsap.to(".message-phone", { y: -7, duration: 3.6, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.4 });
    gsap.to(".message-date", { boxShadow: "0 0 0 5px rgba(22,138,105,.08)", duration: 1.7, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.8 });
    if (draftBubble) {
      contactMessage?.addEventListener("input", () => {
        gsap.fromTo(draftBubble, { y: 9, scale: 0.97, autoAlpha: 0.6 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.32, ease: "back.out(1.7)" });
      });
    }
    const phone = document.querySelector(".message-phone");
    if (phone && window.matchMedia("(pointer: fine)").matches) {
      phone.addEventListener("pointermove", (event) => {
        const bounds = phone.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        gsap.to(phone, { rotateY: x * 4, rotateX: -y * 3, transformPerspective: 1100, duration: 0.45, overwrite: true });
      });
      phone.addEventListener("pointerleave", () => gsap.to(phone, { rotateY: 0, rotateX: 0, duration: 0.65, ease: "power3.out" }));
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
