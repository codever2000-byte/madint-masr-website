(() => {
  "use strict";

  gsap.registerPlugin(ScrollTrigger);

  const body = document.body;
  const preloader = document.getElementById("preloader");
  const header = document.getElementById("header");
  const menu = document.getElementById("siteMenu");
  const menuToggle = document.getElementById("menuToggle");

  body.classList.add("is-loading");

  function runPreloader() {
    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => {
        body.classList.remove("is-loading");
        body.classList.add("is-ready");
        preloader?.remove();
        intro();
      },
    });

    tl.from(".preloader__logo", { opacity: 0, y: 16, duration: 0.55 })
      .to(".preloader__logo", { opacity: 0, scale: 0.94, duration: 0.35 }, "+=0.25")
      .to(preloader, { yPercent: -100, duration: 0.75, ease: "power4.inOut" }, "-=0.1");
  }

  function intro() {
    gsap.to(".project-hero .reveal", {
      opacity: 1,
      y: 0,
      duration: 0.95,
      stagger: 0.1,
      ease: "power3.out",
    });
  }

  function setupHeader() {
    function update() {
      const overHero = window.scrollY < window.innerHeight * 0.72;
      const darkZones = ["#masterplan", "#units"];
      const overDark = darkZones.some((sel) => {
        const el = document.querySelector(sel);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top < 90 && r.bottom > 90;
      });
      header.classList.toggle("is-solid", !overHero && !overDark);
      header.classList.toggle("is-on-dark", overDark);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });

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

  function setupReveals() {
    gsap.utils.toArray(".reveal").forEach((el) => {
      if (el.closest(".project-hero")) return;
      gsap.to(el, {
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          toggleActions: "play none none none",
        },
        opacity: 1,
        y: 0,
        duration: 0.85,
        ease: "power3.out",
      });
    });
  }

  function setupUnitFilters() {
    const buttons = gsap.utils.toArray("[data-unit]");
    const cards = gsap.utils.toArray(".unit-card");

    buttons.forEach((btn) => {
      if (!btn.classList.contains("filter")) return;
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.contains("filter") && b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const key = btn.dataset.unit;
        cards.forEach((card) => {
          const show = key === "all" || card.dataset.unit === key;
          card.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  function setupMisc() {
    document.querySelectorAll("[data-scroll-to]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelector(btn.getAttribute("data-scroll-to"))
          ?.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function setupInteractiveMasterPlan() {
    const plan = document.getElementById("masterPlan");
    const markers = gsap.utils.toArray(".map-marker");
    const card = document.getElementById("masterCard");
    const closeCard = document.getElementById("closeMasterCard");
    const title = document.getElementById("masterCardTitle");
    const desc = document.getElementById("masterCardDesc");
    const img = document.getElementById("masterCardImg");
    const area = document.getElementById("masterCardArea");
    const beds = document.getElementById("masterCardBeds");
    const playBtn = document.getElementById("playMapVideo");
    const modal = document.getElementById("mapModal");
    const modalVideo = document.getElementById("mapModalVideo");
    const closeModal = document.getElementById("closeMapModal");
    const inlineVideo = document.getElementById("masterPlanVideo");

    function openCard(marker) {
      markers.forEach((m) => m.classList.remove("is-active"));
      marker.classList.add("is-active");
      title.textContent = marker.dataset.title || "";
      desc.textContent = marker.dataset.desc || "";
      area.textContent = marker.dataset.area || "";
      beds.textContent = marker.dataset.beds || "";
      img.src = marker.dataset.img || "";
      img.alt = marker.dataset.title || "Unit";
      card?.classList.add("is-open");
    }

    markers.forEach((marker) => {
      marker.addEventListener("click", () => openCard(marker));
    });

    closeCard?.addEventListener("click", () => {
      card?.classList.remove("is-open");
      markers.forEach((m) => m.classList.remove("is-active"));
    });

    // Soft parallax on map background
    const bg = document.querySelector(".master-plan__bg");
    if (bg && plan) {
      gsap.fromTo(
        bg,
        { scale: 1.08, y: 20 },
        {
          scale: 1.02,
          y: -10,
          ease: "none",
          scrollTrigger: {
            trigger: plan,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }

    // Reveal markers when section enters
    ScrollTrigger.create({
      trigger: plan,
      start: "top 70%",
      once: true,
      onEnter: () => {
        gsap.from(markers, {
          opacity: 0,
          scale: 0.6,
          duration: 0.55,
          stagger: 0.08,
          ease: "back.out(1.6)",
        });
      },
    });

    function openMapModal() {
      modal?.classList.add("is-open");
      modal?.setAttribute("aria-hidden", "false");
      if (modalVideo) {
        modalVideo.currentTime = 0;
        modalVideo.play().catch(() => {});
      }
    }

    function closeMapModalFn() {
      modal?.classList.remove("is-open");
      modal?.setAttribute("aria-hidden", "true");
      modalVideo?.pause();
      plan?.classList.remove("is-playing-video");
      inlineVideo?.pause();
    }

    playBtn?.addEventListener("click", openMapModal);
    closeModal?.addEventListener("click", closeMapModalFn);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeMapModalFn();
    });

    // Autoplay muted map video once when scrolled into view (like source intro feel)
    if (inlineVideo && plan) {
      ScrollTrigger.create({
        trigger: plan,
        start: "top 55%",
        once: true,
        onEnter: () => {
          plan.classList.add("is-playing-video");
          inlineVideo.muted = true;
          inlineVideo.play().catch(() => {
            plan.classList.remove("is-playing-video");
          });
          inlineVideo.onended = () => {
            plan.classList.remove("is-playing-video");
          };
        },
      });
    }

    // Open first marker by default after intro video ends / instantly if blocked
    if (markers[0]) openCard(markers[0]);
  }

  window.addEventListener("load", () => {
    setupHeader();
    setupReveals();
    setupUnitFilters();
    setupMisc();
    setupInteractiveMasterPlan();
    runPreloader();
  });
})();
