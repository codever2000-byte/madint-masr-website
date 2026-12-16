/* Madinet Masr homepage clone — motions & interactions */
(() => {
  "use strict";

  gsap.registerPlugin(ScrollTrigger);

  const body = document.body;
  const preloader = document.getElementById("preloader");
  const header = document.getElementById("header");
  const menu = document.getElementById("siteMenu");
  const menuToggle = document.getElementById("menuToggle");

  body.classList.add("is-loading");

  /* -------------------- Preloader -------------------- */
  function runPreloader() {
    const frames = gsap.utils.toArray(".preloader__frame");
    const logo = document.querySelector(".preloader__logo");
    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: enterSite,
    });

    tl.from(logo, { opacity: 0, y: 18, duration: 0.7 })
      .to(frames, {
        opacity: 1,
        scale: 1,
        duration: 0.85,
        stagger: 0.08,
        ease: "power2.out",
      }, "-=0.2")
      .to(frames, {
        y: (i) => (i % 2 === 0 ? -30 : 30),
        duration: 1.1,
        ease: "power1.inOut",
      }, "-=0.2")
      .to(frames, {
        opacity: 0,
        scale: 1.08,
        duration: 0.55,
        stagger: 0.04,
      })
      .to(logo, { scale: 0.92, opacity: 0, duration: 0.45 }, "-=0.25")
      .to(preloader, {
        yPercent: -100,
        duration: 0.9,
        ease: "power4.inOut",
      });
  }

  function enterSite() {
    body.classList.remove("is-loading");
    body.classList.add("is-ready");
    preloader?.remove();
    introHero();
  }

  /* -------------------- Hero intro -------------------- */
  function introHero() {
    const items = gsap.utils.toArray(".hero .reveal");
    gsap.to(items, {
      opacity: 1,
      y: 0,
      duration: 1,
      stagger: 0.12,
      ease: "power3.out",
      delay: 0.05,
    });
  }

  /* -------------------- Header / menu -------------------- */
  function setupHeader() {
    const darkZones = ["#projects", "#coast"];

    function updateHeader() {
      const y = window.scrollY;
      const overHero = y < window.innerHeight * 0.78;
      const overDark = darkZones.some((sel) => {
        const el = document.querySelector(sel);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top < 90 && r.bottom > 90;
      });
      // Transparent on hero; solid elsewhere. Keep light text/icons on dark bands.
      header.classList.toggle("is-solid", !overHero && !overDark);
      header.classList.toggle("is-on-dark", overDark);
    }

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: updateHeader,
    });

    menuToggle?.addEventListener("click", () => {
      const open = !menu.classList.contains("is-open");
      menu.classList.toggle("is-open", open);
      menuToggle.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-hidden", String(!open));
      body.style.overflow = open ? "hidden" : "";
    });

    menu?.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        menu.classList.remove("is-open");
        menuToggle.classList.remove("is-open");
        body.style.overflow = "";
      });
    });
  }

  /* -------------------- Hero slider -------------------- */
  function setupHeroSlider() {
    const slides = gsap.utils.toArray(".hero__slide");
    const pager = document.getElementById("heroPager");
    if (!slides.length || !pager) return;

    slides.forEach((_, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-label", `Slide ${i + 1}`);
      if (i === 0) btn.classList.add("is-active");
      btn.addEventListener("click", () => go(i));
      pager.appendChild(btn);
    });

    let index = 0;
    let timer;

    function go(next) {
      slides[index].classList.remove("is-active");
      pager.children[index]?.classList.remove("is-active");
      index = (next + slides.length) % slides.length;
      slides[index].classList.add("is-active");
      pager.children[index]?.classList.add("is-active");
      const img = slides[index].querySelector("img");
      if (img) {
        img.style.animation = "none";
        // restart ken burns
        void img.offsetWidth;
        img.style.animation = "";
      }
      restart();
    }

    function restart() {
      clearInterval(timer);
      timer = setInterval(() => go(index + 1), 6500);
    }

    restart();
  }

  /* -------------------- Launches carousel -------------------- */
  function setupLaunches() {
    const cards = gsap.utils.toArray(".launch-card");
    const filters = gsap.utils.toArray(".filter");
    const prev = document.getElementById("launchPrev");
    const next = document.getElementById("launchNext");
    let index = 0;
    let filter = "all";

    function visibleCards() {
      return cards.filter((c) => filter === "all" || c.dataset.type === filter);
    }

    function show(i) {
      const list = visibleCards();
      if (!list.length) return;
      index = ((i % list.length) + list.length) % list.length;
      cards.forEach((c) => c.classList.remove("is-active"));
      list[index].classList.add("is-active");
      gsap.fromTo(
        list[index].querySelector(".launch-card__media img"),
        { scale: 1.08, y: 20 },
        { scale: 1, y: 0, duration: 1.1, ease: "power2.out" }
      );
    }

    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        filters.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        filter = btn.dataset.filter || "all";
        show(0);
      });
    });

    prev?.addEventListener("click", () => show(index - 1));
    next?.addEventListener("click", () => show(index + 1));

    // autoplay
    setInterval(() => show(index + 1), 7000);
    show(0);
  }

  /* -------------------- Labs panels -------------------- */
  function setupLabs() {
    const panels = gsap.utils.toArray(".labs__panel");
    const dots = gsap.utils.toArray("[data-lab-go]");
    let index = 0;

    function go(i) {
      panels[index]?.classList.remove("is-active");
      dots[index]?.classList.remove("is-active");
      index = (i + panels.length) % panels.length;
      panels[index]?.classList.add("is-active");
      dots[index]?.classList.add("is-active");
      const content = panels[index]?.querySelector(".labs__content");
      if (content) {
        gsap.fromTo(
          content.children,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }
        );
      }
    }

    dots.forEach((d) => d.addEventListener("click", () => go(Number(d.dataset.labGo))));
    setInterval(() => go(index + 1), 8000);

    // Scroll-linked subtle parallax on active bg
    ScrollTrigger.create({
      trigger: "#labs",
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const img = panels[index]?.querySelector(".labs__bg img");
        if (img) gsap.set(img, { yPercent: (self.progress - 0.5) * 8 });
      },
    });
  }

  /* -------------------- App sticky story -------------------- */
  function setupAppStory() {
    const slides = gsap.utils.toArray(".app-slide");
    if (!slides.length) return;

    ScrollTrigger.create({
      trigger: "#app",
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const i = Math.min(
          slides.length - 1,
          Math.floor(self.progress * slides.length)
        );
        slides.forEach((s, n) => s.classList.toggle("is-active", n === i));
      },
    });
  }

  /* -------------------- Scroll reveals -------------------- */
  function setupReveals() {
    gsap.utils.toArray(".reveal").forEach((el) => {
      if (el.closest(".hero")) return;
      gsap.to(el, {
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          toggleActions: "play none none none",
        },
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out",
      });
    });

    gsap.utils.toArray(".news-card").forEach((card, i) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: "top 90%",
        },
        opacity: 0,
        y: 40,
        duration: 0.85,
        delay: i * 0.06,
        ease: "power3.out",
      });
    });
  }

  /* -------------------- Misc UI -------------------- */
  function setupMisc() {
    document.querySelectorAll("[data-scroll-to]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.querySelector(btn.getAttribute("data-scroll-to"));
        target?.scrollIntoView({ behavior: "smooth" });
      });
    });

    const modal = document.getElementById("videoModal");
    document.querySelector(".play-btn")?.addEventListener("click", () => {
      modal?.classList.add("is-open");
      modal?.setAttribute("aria-hidden", "false");
    });
    modal?.querySelector(".modal__close")?.addEventListener("click", () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
    });
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
      }
    });
  }

  /* -------------------- Boot -------------------- */
  window.addEventListener("load", () => {
    setupHeader();
    setupHeroSlider();
    setupLaunches();
    setupLabs();
    setupAppStory();
    setupReveals();
    setupMisc();
    runPreloader();
  });
})();
