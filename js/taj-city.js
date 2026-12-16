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
      const darkZones = ["#masterplan", "#zones"];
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

  function setupMisc() {
    document.querySelectorAll("[data-scroll-to]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelector(btn.getAttribute("data-scroll-to"))
          ?.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function setupZoneTabs() {
    const buttons = gsap.utils.toArray("[data-zone-tab]");
    const cards = gsap.utils.toArray(".zone-card");
    const moreBtn = document.getElementById("zonesMore");
    let limit = 6;

    function apply() {
      const active = buttons.find((b) => b.classList.contains("is-active"));
      const key = active?.dataset.zoneTab || "residential";
      const matching = cards.filter((card) => card.dataset.zone === key);
      matching.forEach((card, i) => {
        card.classList.toggle("is-hidden", i >= limit);
      });
      cards.forEach((card) => {
        if (card.dataset.zone !== key) card.classList.add("is-hidden");
      });
      if (moreBtn) {
        moreBtn.hidden = matching.length <= limit;
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        limit = 6;
        apply();
      });
    });

    moreBtn?.addEventListener("click", () => {
      limit += 6;
      apply();
    });

    apply();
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
    const tabs = gsap.utils.toArray("[data-map-tab]");

    function openCard(marker) {
      markers.forEach((m) => m.classList.remove("is-active"));
      marker.classList.add("is-active");
      title.textContent = marker.dataset.title || "";
      desc.textContent = marker.dataset.desc || "";
      area.textContent = marker.dataset.area || "";
      beds.textContent = marker.dataset.beds || "";
      if (marker.dataset.img) {
        img.src = marker.dataset.img;
        img.alt = marker.dataset.title || "Zone";
        img.parentElement.style.display = "";
      } else {
        img.parentElement.style.display = "none";
      }
      card?.classList.add("is-open");
    }

    function setTab(tab) {
      tabs.forEach((b) => b.classList.toggle("is-active", b.dataset.mapTab === tab));
      markers.forEach((m) => {
        m.classList.toggle("is-tab-visible", m.dataset.tab === tab);
      });
      const first = markers.find((m) => m.dataset.tab === tab);
      if (first) openCard(first);
      else card?.classList.remove("is-open");
    }

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => setTab(btn.dataset.mapTab));
    });

    markers.forEach((marker) => {
      marker.addEventListener("click", () => openCard(marker));
    });

    closeCard?.addEventListener("click", () => {
      card?.classList.remove("is-open");
      markers.forEach((m) => m.classList.remove("is-active"));
    });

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

    ScrollTrigger.create({
      trigger: plan,
      start: "top 70%",
      once: true,
      onEnter: () => {
        gsap.from(markers.filter((m) => m.classList.contains("is-tab-visible")), {
          opacity: 0,
          scale: 0.6,
          duration: 0.55,
          stagger: 0.05,
          ease: "back.out(1.6)",
        });
      },
    });

    setTab("residential");
  }

  function setupLocationParallax() {
    const bg = document.querySelector(".location-map__bg img");
    const section = document.querySelector(".location-map");
    if (!bg || !section) return;
    gsap.fromTo(
      bg,
      { y: -30 },
      {
        y: 30,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  }

  window.addEventListener("load", () => {
    setupHeader();
    setupReveals();
    setupMisc();
    setupZoneTabs();
    setupInteractiveMasterPlan();
    setupLocationParallax();
    runPreloader();
  });
})();
