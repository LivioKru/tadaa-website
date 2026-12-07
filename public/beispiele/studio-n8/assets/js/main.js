/* Studio N°8 — interactions and motion.
   Motion grammar: arches open (clip-path), type widens (font-stretch = the cut),
   strands draw (stroke). Content is visible by default; every start state is set
   here, so a failed script leaves a complete static page. */
(() => {
  "use strict";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mqMobile = window.matchMedia("(max-width: 760px)");
  const mqFine = window.matchMedia("(hover: hover) and (pointer: fine)");
  let reduce = mqReduce.matches;

  const hasGsap = typeof window.gsap !== "undefined";
  const gsap = window.gsap;
  if (hasGsap) {
    gsap.registerPlugin(window.ScrollTrigger, window.CustomEase);
    window.CustomEase.create("cut", "0.77,0,0.175,1");    // on-screen movement
    window.CustomEase.create("silk", "0.23,1,0.32,1");    // arrivals
    window.CustomEase.create("drawer", "0.32,0.72,0,1");
  }

  const header = $("[data-header]");
  const body = document.body;

  /* ---------------------------------------------------------------- *
   * Focus trap helper (menu, lightbox)
   * ---------------------------------------------------------------- */
  const focusables = (root) =>
    $$('a[href], button:not([disabled]), input:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])', root)
      .filter((el) => el.offsetParent !== null || el === document.activeElement);

  function trap(root, e) {
    if (e.key !== "Tab") return;
    const f = focusables(root);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  // stroke length in screen px (pathLength is ignored with non-scaling-stroke)
  function primeStrand(path) {
    const svg = path.ownerSVGElement;
    const vb = svg.viewBox.baseVal;
    const r = svg.getBoundingClientRect();
    const k = Math.max(r.width / vb.width, r.height / vb.height);
    const len = Math.ceil(path.getTotalLength() * k) + 20;
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    return len;
  }

  /* ---------------------------------------------------------------- *
   * 1 · Hero entrance: the arch rises, type widens, hair escapes
   * ---------------------------------------------------------------- */
  function heroIntro() {
    const photo = $("[data-hero-photo]");
    const breakout = $("[data-hero-breakout]");
    const rim = $(".hero__rim");
    const words = $$("[data-hero-title] .word");
    const silverWords = $$("[data-hero-silver] .word");
    const layer = $("[data-hero-mirror]");
    const strand = $(".strand--hero path");
    const copy = $$(".hero__lede");
    const archTop = mqMobile.matches ? 21 : 21;

    primeStrand(strand);

    const tl = gsap.timeline({ defaults: { ease: "silk" } });
    tl.fromTo(photo,
      { clipPath: "inset(100% 0% 0% 5% round 999px 999px 0px 0px)" },
      { clipPath: `inset(${archTop}% 0% 0% 5% round 999px 999px 0px 0px)`, duration: 1.15, ease: "cut", clearProps: "clipPath" }, 0)
      .fromTo([photo, breakout], { scale: 1.1, transformOrigin: "50% 70%" }, { scale: 1, duration: 1.6, clearProps: "transform" }, 0)
      .fromTo(breakout, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "cut", clearProps: "clipPath" }, 0.45)
      .fromTo(rim, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "cut", clearProps: "clipPath" }, 0.3)
      .from(words, { yPercent: 108, fontStretch: "52%", duration: 1.15, stagger: 0.11, clearProps: "transform,fontStretch" }, 0.12)
      .from(silverWords, { yPercent: 108, fontStretch: "52%", duration: 1.15, stagger: 0.11, clearProps: "transform,fontStretch" }, 0.12)
      .from(layer, { autoAlpha: 0, duration: 0.5, ease: "power2.out" }, 1.15)
      .to(strand, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset" }, 0.4)
      .from(copy, { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.7);

    // gentle depth on scroll: the mirror travels slower than the type
    gsap.to(["[data-hero-figure]", "[data-hero-title]", "[data-hero-mirror]", ".hero__copy"], {
      y: () => window.innerHeight * 0.09, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
    });
  }

  /* Silver title copy: congruent with the figure's layout box; glyphs turn silver
     exactly where the subject's alpha matte is (hair, coat), ink everywhere else. */
  function placeHeroMirror() {
    const fig = $("[data-hero-figure]");
    const layer = $("[data-hero-mirror]");
    const title = $("[data-hero-title]");
    const silver = $("[data-hero-silver]");
    if (!fig || !layer) return;
    const set = () => {
      layer.style.setProperty("--fx", fig.offsetLeft + "px");
      layer.style.setProperty("--fy", fig.offsetTop + "px");
      layer.style.setProperty("--fw", fig.offsetWidth + "px");
      layer.style.setProperty("--fh", fig.offsetHeight + "px");
      silver.style.setProperty("--tx", title.offsetLeft - fig.offsetLeft + "px");
      silver.style.setProperty("--ty", title.offsetTop - fig.offsetTop + "px");
    };
    set();
    if ("ResizeObserver" in window) new ResizeObserver(set).observe(document.querySelector(".hero"));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(set);
  }

  /* ---------------------------------------------------------------- *
   * 2 · Studio statement: inline images open like small mirrors
   * ---------------------------------------------------------------- */
  function inlineImages() {
    const items = $$("[data-inline-img]");
    gsap.set(items, { clipPath: "inset(0% 50% 0% 50%)" });
    gsap.set($$("img", $(".studio__statement")), { scale: 1.35 });
    window.ScrollTrigger.batch(items, {
      start: "top 82%",
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "cut", stagger: 0.18 });
        gsap.to(batch.map((b) => b.firstElementChild), { scale: 1, duration: 1.6, ease: "silk", stagger: 0.18 });
      },
    });
  }

  /* ---------------------------------------------------------------- *
   * 3 · Through the mirror: an arch opens into the full photograph
   * ---------------------------------------------------------------- */
  function mirrorSequence() {
    const stage = $("[data-mirror-stage]");
    const frame = $("[data-mirror-frame]");
    const img = $("[data-mirror-img]");
    const left = $("[data-mirror-l]");
    const right = $("[data-mirror-r]");

    const arch = () => {
      const vw = stage.clientWidth, vh = stage.clientHeight;
      const w = mqMobile.matches ? Math.min(vw * 0.52, 260) : Math.min(vw * 0.24, 360);
      const h = Math.min(w * 1.42, vh * 0.7);
      const t = ((vh - h) / 2 / vh) * 100;
      const l = ((vw - w) / 2 / vw) * 100;
      return `inset(${t}% ${l}% ${t}% ${l}% round ${w / 2}px ${w / 2}px 0px 0px)`;
    };

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: stage,
        start: "top top",
        end: () => (mqMobile.matches ? "+=110%" : "+=150%"),
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
    tl.fromTo(frame, { clipPath: arch }, { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)", duration: 1, ease: "power2.inOut" }, 0)
      // the small arch opens on the face (left third of the wide frame), then the frame recentres
      .fromTo(img,
        { scale: 1.32, xPercent: () => (mqMobile.matches ? -30 : 21), yPercent: () => (mqMobile.matches ? -2 : 3) },
        { scale: 1, xPercent: 0, yPercent: 0, duration: 1, ease: "power1.inOut" }, 0)
      .fromTo(left, { xPercent: 0 }, { xPercent: -46, autoAlpha: 0, duration: 0.55 }, 0.08)
      .fromTo(right, { xPercent: 0 }, { xPercent: 46, autoAlpha: 0, duration: 0.55 }, 0.08);
  }

  /* ---------------------------------------------------------------- *
   * Services: wave edge, width-axis rows, floating mirror
   * ---------------------------------------------------------------- */
  function servicesWave() {
    const path = $("[data-wave]");
    gsap.to(path, {
      attr: { d: "M0 120 L0 74 C 240 4, 480 0, 720 46 C 960 92, 1200 116, 1440 26 L1440 120 Z" },
      ease: "none",
      scrollTrigger: { trigger: ".services", start: "top bottom", end: "top 35%", scrub: 0.8 },
    });
  }

  function floatMirror() {
    const section = $(".services");
    const list = $("[data-service-list]");
    const mirror = $("[data-float-mirror]");
    const imgs = $$("img", mirror);
    let active = -1;
    gsap.set(mirror, { xPercent: 0, yPercent: -50, scale: 0.86, rotation: -4 });
    const qx = gsap.quickTo(mirror, "x", { duration: 0.7, ease: "power3" });
    const qy = gsap.quickTo(mirror, "y", { duration: 0.7, ease: "power3" });
    const qr = gsap.quickTo(mirror, "rotation", { duration: 0.9, ease: "power3" });
    let lastX = 0;

    const setActive = (i) => {
      if (i === active) return;
      active = i;
      imgs.forEach((im, k) => im.classList.toggle("is-active", k === i));
    };
    list.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = section.getBoundingClientRect();
      gsap.set(mirror, { x: e.clientX - r.left + 32, y: e.clientY - r.top });
      gsap.to(mirror, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "silk" });
    });
    list.addEventListener("pointerleave", () => {
      gsap.to(mirror, { autoAlpha: 0, scale: 0.86, duration: 0.3, ease: "power2.out" });
      active = -1;
    });
    list.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = section.getBoundingClientRect();
      qx(e.clientX - r.left + 32);
      qy(e.clientY - r.top);
      qr(gsap.utils.clamp(-10, 10, (e.clientX - lastX) * 0.6));
      lastX = e.clientX;
      const row = e.target.closest("[data-service]");
      if (row) setActive(Number(row.dataset.service));
    });
  }

  /* ---------------------------------------------------------------- *
   * 4 · Look gallery: drag, momentum, progress
   * ---------------------------------------------------------------- */
  function looksTrack() {
    const track = $("[data-looks-track]");
    const prev = $("[data-looks-prev]");
    const next = $("[data-looks-next]");
    const bar = $("[data-looks-progress]");
    let down = false, moved = false, startX = 0, startLeft = 0, lastX = 0, lastT = 0, vel = 0, tween;

    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const p = max > 0 ? track.scrollLeft / max : 1;
      const vis = track.clientWidth / track.scrollWidth;
      bar.style.transform = `translateX(${p * (1 - vis) * 100}%) scaleX(${vis})`;
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft > max - 4;
    };
    let raf = 0;
    track.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener("resize", update);
    update();

    const step = () => {
      const item = $(".look", track);
      return item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle($(".looks__list")).columnGap || 24) : 320;
    };
    const go = (dir) => {
      const behavior = reduce ? "auto" : "smooth";
      track.scrollBy({ left: dir * step(), behavior });
    };
    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));

    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false;
      startX = lastX = e.clientX; startLeft = track.scrollLeft; lastT = performance.now(); vel = 0;
      if (tween) tween.kill();
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) { moved = true; track.classList.add("is-dragging"); }
      if (!moved) return;
      track.scrollLeft = startLeft - dx;
      const now = performance.now();
      vel = (e.clientX - lastX) / Math.max(now - lastT, 1);
      lastX = e.clientX; lastT = now;
    });
    window.addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      if (moved && hasGsap && !reduce) {
        tween = gsap.to(track, { scrollLeft: track.scrollLeft - vel * 420, duration: 0.9, ease: "power3.out" });
      }
      requestAnimationFrame(() => track.classList.remove("is-dragging"));
    });
    track.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

    if (hasGsap && !reduce) {
      gsap.from($$(".look", track), {
        y: 60, autoAlpha: 0, duration: 1, ease: "silk", stagger: 0.07,
        scrollTrigger: { trigger: track, start: "top 85%", once: true },
      });
    }
  }

  /* ---------------------------------------------------------------- *
   * Lightbox: the frame morphs from arch to full view
   * ---------------------------------------------------------------- */
  const LOOKS = {
    platin: { title: "Platin-Bob", service: "Farbe", img: "look-platin-full-1400.webp", thumb: "look-platin-thumb-960.webp",
      alt: "Platinblonder Bob mit Pony im Profil, dunkler Mantel mit Gürtel.",
      text: "Kinnlanger Bob mit weichem Pony, aufgehellt auf kühles Platin. Grafisch in der Form, sanft im Fall.",
      facts: [["Leistung", "Schnitt und Farbe"], ["Technik", "Aufhellung, Toner, Bob"], ["Dauer", "ca. 3,5 Std."]] },
    blonde: { title: "Silberblond Shag", service: "Farbe", img: "look-blonde-full-1800.webp", thumb: "look-blonde-thumb-960.webp",
      alt: "Schulterlanger, weich gestufter Shag in kühlem Silberblond mit dunklem Ansatz.",
      text: "Weich gestufter Shag mit kühlem Balayage. Der dunkle Ansatz bleibt bewusst stehen und wächst unauffällig heraus.",
      facts: [["Leistung", "Farbe und Schnitt"], ["Technik", "Balayage, Toner"], ["Dauer", "ca. 3 Std."]] },
    afro: { title: "Volumen pur", service: "Schnitt", img: "look-afro-full-1400.webp", thumb: "look-afro-thumb-960.webp",
      alt: "Voller, runder Afro, Porträt mit ruhigem Blick in die Kamera.",
      text: "Runde Silhouette für Afro-Textur. Feuchtigkeit, Form und ein Schnitt, der die natürliche Sprungkraft respektiert.",
      facts: [["Leistung", "Schnitt"], ["Technik", "Formschnitt trocken, Pflege"], ["Dauer", "ca. 75 Min."]] },
    curls: { title: "Offene Locken", service: "Schnitt", img: "look-curls-full-1400.webp", thumb: "look-curls-thumb-960.webp",
      alt: "Lockige, honigbraune Haare im Profil, nackte Schulter.",
      text: "Locken trocken geschnitten, Locke für Locke. Gestylt mit Diffusor, damit jede Spirale ihren Platz findet.",
      facts: [["Leistung", "Schnitt und Styling"], ["Technik", "Lockenschnitt, Diffusor"], ["Dauer", "ca. 90 Min."]] },
    black: { title: "Tintenschwarz", service: "Farbe", img: "look-black-full-1400.webp", thumb: "look-black-thumb-960.webp",
      alt: "Glattes, glänzend schwarzes Haar auf Schulterlänge, Blick in die Kamera.",
      text: "Gerade Längen mit Glossing für Tiefenglanz. Wenig Aufwand im Alltag, viel Spiegel im Licht.",
      facts: [["Leistung", "Farbe"], ["Technik", "Glossing"], ["Dauer", "ca. 75 Min."]] },
    silber: { title: "Silber-Pixie", service: "Farbe", img: "look-silber-full-1400.webp", thumb: "look-silber-thumb-960.webp",
      alt: "Silbergrau gefärbter, strukturierter Pixie, Kopf leicht geneigt.",
      text: "Kurzer, texturierter Pixie in Silbergrau. Die Farbe wird in Stufen aufgebaut, damit das Haar gesund bleibt.",
      facts: [["Leistung", "Farbe"], ["Technik", "Aufhellung, Silbertoner"], ["Dauer", "ca. 3 Std."]] },
    herren: { title: "Kurze Locke", service: "Schnitt", img: "look-herren-full-1400.webp", thumb: "look-herren-thumb-960.webp",
      alt: "Junger Mann mit kurzen, dichten Locken, Blick zur Seite.",
      text: "Seiten kurz, Locken oben stehen gelassen. Geschnitten mit Schere statt Maschine, damit die Struktur erhalten bleibt.",
      facts: [["Leistung", "Herrenschnitt"], ["Technik", "Scherenschnitt, Lockenpflege"], ["Dauer", "ca. 45 Min."]] },
  };
  const IMG = "assets/img/web/";

  function lightbox() {
    const lb = $("[data-lightbox]");
    const panel = $(".lightbox__panel", lb);
    const media = $("[data-lb-media]", lb);
    const img = $("[data-lb-img]", lb);
    const title = $("[data-lb-title]", lb);
    const text = $("[data-lb-text]", lb);
    const facts = $("[data-lb-facts]", lb);
    const count = $("[data-lb-count]", lb);
    const backdrop = $(".lightbox__backdrop", lb);
    const info = $(".lightbox__info", lb);
    const buttons = $$("[data-look]");
    const keys = buttons.map((b) => b.dataset.look);
    let index = 0, lastFocus = null, open = false, busy = false;

    const frameOf = (i) => $(".look__frame", buttons[i]);
    const radiusOf = (i) => {
      const f = frameOf(i);
      const w = f.getBoundingClientRect().width / 2;
      const li = buttons[i].parentElement;
      if (li.classList.contains("look--pill")) return `${w}px ${w}px ${w}px ${w}px`;
      if (li.classList.contains("look--arch-down")) return `0px 0px ${w}px ${w}px`;
      return `${w}px ${w}px 0px 0px`;
    };

    const fill = (i) => {
      const d = LOOKS[keys[i]];
      title.textContent = d.title;
      text.textContent = d.text;
      count.textContent = `Look ${i + 1} von ${keys.length}`;
      facts.innerHTML = d.facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
      img.alt = d.alt;
    };
    const loadFull = (i, el) => {
      const d = LOOKS[keys[i]];
      el.src = IMG + d.thumb;
      const full = new Image();
      full.src = IMG + d.img;
      full.decode().then(() => { if (keys[index] === keys[i]) el.src = full.src; }).catch(() => {});
    };

    function show(i) {
      if (busy) return;
      index = i; open = true; lastFocus = document.activeElement;
      fill(i);
      loadFull(i, img);
      lb.hidden = false;
      body.classList.add("is-locked");
      const closeBtn = $(".close-btn", lb);

      if (!hasGsap || reduce) {
        if (hasGsap) gsap.fromTo(lb, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
        closeBtn.focus();
        return;
      }
      busy = true;
      const thumb = frameOf(i);
      const T = thumb.getBoundingClientRect();
      const M = media.getBoundingClientRect();
      thumb.style.visibility = "hidden";
      gsap.timeline({ onComplete: () => { busy = false; closeBtn.focus({ preventScroll: true }); } })
        .fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: "power2.out" }, 0)
        .fromTo(media,
          { x: T.left - M.left, y: T.top - M.top, width: T.width, height: T.height, borderRadius: radiusOf(i) },
          { x: 0, y: 0, width: M.width, height: M.height, borderRadius: "0px 0px 0px 0px", duration: 0.85, ease: "cut", clearProps: "all" }, 0)
        .fromTo(img, { scale: 1.08 }, { scale: 1, duration: 1.2, ease: "silk", clearProps: "transform" }, 0.1)
        .fromTo(info.children, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: "silk", stagger: 0.05, clearProps: "all" }, 0.35)
        .fromTo($(".close-btn", lb), { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.4, clearProps: "all" }, 0.5);
    }

    function hide(after) {
      if (!open || busy) return;
      open = false;
      const finish = () => {
        lb.hidden = true;
        body.classList.remove("is-locked");
        buttons.forEach((b) => (frameOf(buttons.indexOf(b)).style.visibility = ""));
        busy = false;
        if (typeof after === "function") after();
        else if (lastFocus) buttons[index].focus({ preventScroll: true });
      };
      if (!hasGsap || reduce) {
        if (hasGsap) gsap.to(lb, { autoAlpha: 0, duration: 0.18, onComplete: () => { gsap.set(lb, { clearProps: "all" }); finish(); } });
        else finish();
        return;
      }
      busy = true;
      // bring the current look's thumbnail into view so the frame can return to it
      const track = $("[data-looks-track]");
      const li = buttons[index].parentElement;
      const tr = track.getBoundingClientRect();
      const r = li.getBoundingClientRect();
      if (r.left < tr.left || r.right > tr.right) track.scrollLeft += r.left - tr.left - 24;
      const thumb = frameOf(index);
      buttons.forEach((b, k) => (frameOf(k).style.visibility = k === index ? "hidden" : ""));
      const T = thumb.getBoundingClientRect();
      const M = media.getBoundingClientRect();
      const visible = T.bottom > 0 && T.top < window.innerHeight;
      const tl = gsap.timeline({ onComplete: () => { gsap.set([media, backdrop, info.children], { clearProps: "all" }); finish(); } });
      tl.to(info.children, { autoAlpha: 0, y: 12, duration: 0.2, ease: "power2.out", stagger: 0.02 }, 0)
        .to($(".close-btn", lb), { autoAlpha: 0, duration: 0.15 }, 0);
      if (visible) {
        tl.to(media, { x: T.left - M.left, y: T.top - M.top, width: T.width, height: T.height, borderRadius: radiusOf(index), duration: 0.6, ease: "cut" }, 0.05);
      } else {
        tl.to(media, { autoAlpha: 0, scale: 0.96, duration: 0.3 }, 0.05);
      }
      tl.to(backdrop, { autoAlpha: 0, duration: 0.35, ease: "power2.inOut" }, 0.3);
    }

    function step(dir) {
      if (!open || busy) return;
      const ni = (index + dir + keys.length) % keys.length;
      const d = LOOKS[keys[ni]];
      if (!hasGsap || reduce) { index = ni; fill(ni); loadFull(ni, img); return; }
      busy = true;
      const incoming = img.cloneNode();
      incoming.removeAttribute("data-lb-img");
      incoming.alt = "";
      media.appendChild(incoming);
      index = ni;
      loadFull(ni, incoming);
      fill(ni);
      gsap.timeline({
        onComplete: () => { img.src = incoming.src; img.alt = d.alt; incoming.remove(); busy = false; },
      })
        .fromTo(incoming,
          { clipPath: dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)", scale: 1.1 },
          { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 0.8, ease: "cut" }, 0)
        .to(img, { xPercent: dir > 0 ? -12 : 12, duration: 0.8, ease: "cut", clearProps: "transform" }, 0)
        .fromTo([title, text, facts], { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, ease: "silk", stagger: 0.05 }, 0.2);
    }

    buttons.forEach((b, i) => b.addEventListener("click", () => show(i)));
    $$("[data-lb-close]", lb).forEach((b) => b.addEventListener("click", () => hide()));
    $("[data-lb-prev]", lb).addEventListener("click", () => step(-1));
    $("[data-lb-next]", lb).addEventListener("click", () => step(1));
    $("[data-lb-book]", lb).addEventListener("click", () => {
      const service = LOOKS[keys[index]].service;
      hide(() => booking.open(service));
    });
    lb.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); hide(); }
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else trap(panel, e);
    });

    // touch: swipe on the photo to change look
    let sx = 0, sy = 0;
    media.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    media.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    });
  }

  /* ---------------------------------------------------------------- *
   * 5 · Full-screen menu with images changing in a mirror
   * ---------------------------------------------------------------- */
  function menu() {
    const toggle = $("[data-menu-toggle]");
    const m = $("[data-menu]");
    const links = $$("[data-menu-link]", m);
    const imgs = $$(".menu__mirror img", m);
    let isOpen = false, tl = null;

    const setImg = (i) => {
      imgs.forEach((im, k) => im.classList.toggle("is-active", k === i));
      links.forEach((a, k) => a.classList.toggle("is-active", k === i));
    };

    function open() {
      isOpen = true;
      m.hidden = false;
      header.classList.add("is-menu");
      toggle.setAttribute("aria-expanded", "true");
      toggle.querySelector(".menu-toggle__label").textContent = "Schliessen";
      body.classList.add("is-locked");
      setImg(0);
      if (hasGsap) {
        if (tl) tl.kill();
        if (reduce) {
          tl = gsap.fromTo(m, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
        } else {
          tl = gsap.timeline()
            .fromTo(m, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "cut" }, 0)
            .fromTo(links.map((a) => a.firstElementChild), { yPercent: 110, fontStretch: "60%" }, { yPercent: 0, fontStretch: "100%", duration: 0.9, ease: "silk", stagger: 0.06, clearProps: "all" }, 0.22)
            .fromTo(".menu__mirror", { clipPath: "inset(100% 0% 0% 0% round 999px 999px 0px 0px)" }, { clipPath: "inset(0% 0% 0% 0% round 999px 999px 0px 0px)", duration: 1, ease: "cut", clearProps: "clipPath" }, 0.25)
            .fromTo(".menu__foot", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "silk", clearProps: "all" }, 0.5);
        }
      }
      links[0].focus({ preventScroll: true });
    }

    function close(after) {
      if (!isOpen) return;
      isOpen = false;
      toggle.setAttribute("aria-expanded", "false");
      toggle.querySelector(".menu-toggle__label").textContent = "Menü";
      const done = () => {
        m.hidden = true;
        header.classList.remove("is-menu");
        body.classList.remove("is-locked");
        if (hasGsap) gsap.set(m, { clearProps: "all" });
        if (typeof after === "function") after(); else toggle.focus();
      };
      if (!hasGsap) return done();
      if (tl) tl.kill();
      tl = reduce
        ? gsap.to(m, { autoAlpha: 0, duration: 0.18, onComplete: done })
        : gsap.to(m, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.5, ease: "cut", onComplete: done });
    }

    toggle.addEventListener("click", () => (isOpen ? close() : open()));
    links.forEach((a, i) => {
      a.addEventListener("pointerenter", () => setImg(i));
      a.addEventListener("focus", () => setImg(i));
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const target = $(a.getAttribute("href"));
        close(() => {
          target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        });
      });
    });
    m.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "Tab") {
        // the toggle lives in the header, keep it in the loop
        const f = [toggle, ...focusables(m)];
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === links[0]) { e.preventDefault(); toggle.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    toggle.addEventListener("keydown", (e) => {
      if (!isOpen) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab" && e.shiftKey) { e.preventDefault(); const f = focusables(m); f[f.length - 1].focus(); }
      if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); links[0].focus(); }
    });
  }

  /* ---------------------------------------------------------------- *
   * Demo booking dialog (sends nothing)
   * ---------------------------------------------------------------- */
  const booking = (() => {
    const dlg = $("[data-booking]");
    const form = $("[data-booking-form]");
    const steps = $$("[data-step]", form);
    const tabs = $$("[data-step-tab]", form);
    const back = $("[data-step-back]", form);
    const next = $("[data-step-next]", form);
    const daysEl = $("[data-days]", form);
    const slotsEl = $("[data-slots]", form);
    let current = 0, day = null, slot = null, closing = false;

    const fmtDay = new Intl.DateTimeFormat("de-CH", { weekday: "short" });
    const fmtLong = new Intl.DateTimeFormat("de-CH", { weekday: "long", day: "numeric", month: "long" });
    const days = [];
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for (let k = 1; days.length < 12; k++) {
      const d = new Date(today); d.setDate(today.getDate() + k);
      days.push(d);
    }
    const closed = (d) => d.getDay() === 0 || d.getDay() === 1;
    const hash = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };

    function roving(group, onPick) {
      group.addEventListener("keydown", (e) => {
        const items = $$('[role="radio"]:not([disabled])', group);
        const i = items.indexOf(document.activeElement);
        if (i < 0) return;
        let n = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") n = items[(i + 1) % items.length];
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = items[(i - 1 + items.length) % items.length];
        if (n) { e.preventDefault(); n.focus(); onPick(n); }
      });
    }
    const check = (group, el) => {
      $$('[role="radio"]', group).forEach((b) => { const on = b === el; b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1; });
    };

    function renderDays() {
      daysEl.innerHTML = "";
      days.forEach((d, i) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "day"; b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", "false");
        b.tabIndex = -1;
        b.innerHTML = `<small>${fmtDay.format(d).replace(".", "")}</small><b>${d.getDate()}.</b>`;
        b.setAttribute("aria-label", fmtLong.format(d) + (closed(d) ? ", geschlossen" : ""));
        if (closed(d)) b.disabled = true;
        b.addEventListener("click", () => pickDay(b, i));
        daysEl.appendChild(b);
      });
      const first = $(".day:not([disabled])", daysEl);
      if (first) first.tabIndex = 0;
    }
    function pickDay(b, i) {
      day = i ?? Number([...daysEl.children].indexOf(b)); slot = null;
      check(daysEl, b);
      renderSlots();
      hideError("slot");
    }
    function renderSlots() {
      const d = days[day];
      const sat = d.getDay() === 6;
      const times = sat ? ["08:00", "08:45", "09:30", "10:15", "11:00", "12:30", "13:15", "14:00"]
                        : ["09:00", "09:45", "10:30", "11:15", "13:00", "13:45", "14:30", "15:15", "16:00", "16:45", "17:30", "18:15"];
      slotsEl.innerHTML = "";
      times.forEach((t) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "slot"; b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", "false"); b.tabIndex = -1;
        b.textContent = t;
        const busy = hash(d.toDateString() + t) % 3 === 0;
        if (busy) { b.disabled = true; b.setAttribute("aria-label", `${t}, belegt`); }
        b.addEventListener("click", () => { slot = t; check(slotsEl, b); hideError("slot"); });
        slotsEl.appendChild(b);
      });
      const first = $(".slot:not([disabled])", slotsEl);
      if (first) first.tabIndex = 0;
      if (hasGsap && !reduce) gsap.from(slotsEl.children, { autoAlpha: 0, y: 6, duration: 0.3, stagger: 0.015, ease: "silk" });
    }
    roving(daysEl, (b) => pickDay(b));
    roving(slotsEl, (b) => { slot = b.textContent; check(slotsEl, b); });

    const showError = (k) => { const e = $(`[data-error="${k}"]`, form); e.hidden = false; };
    const hideError = (k) => { const e = $(`[data-error="${k}"]`, form); if (e) e.hidden = true; };

    function validate() {
      if (current === 0) {
        if (!form.service.value) { showError("service"); $('input[name="service"]', form).focus(); return false; }
      }
      if (current === 1) {
        if (day === null || !slot) { showError("slot"); (day === null ? $(".day:not([disabled])", daysEl) : $(".slot:not([disabled])", slotsEl))?.focus(); return false; }
      }
      if (current === 2) {
        let ok = true, firstBad = null;
        const name = form.name, email = form.email;
        const nameOk = name.value.trim().length > 1;
        const mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
        name.setAttribute("aria-invalid", String(!nameOk));
        email.setAttribute("aria-invalid", String(!mailOk));
        $('[data-error="name"]', form).hidden = nameOk;
        $('[data-error="email"]', form).hidden = mailOk;
        if (!nameOk) { ok = false; firstBad = name; }
        if (!mailOk) { ok = false; firstBad = firstBad || email; }
        if (firstBad) firstBad.focus();
        return ok;
      }
      return true;
    }

    function go(n) {
      const from = steps[current], to = steps[n];
      const dir = n > current ? 1 : -1;
      current = n;
      tabs.forEach((t, k) => {
        if (k === n) t.setAttribute("aria-current", "step"); else t.removeAttribute("aria-current");
        t.classList.toggle("is-done", k < n);
      });
      back.hidden = n === 0 || n === 3;
      next.querySelector(".btn__label").textContent = n === 2 ? "Termin anfragen" : n === 3 ? "Schliessen" : "Weiter";
      const swap = () => {
        from.hidden = true; from.classList.remove("is-active");
        to.hidden = false; to.classList.add("is-active");
        const focusTarget = n === 1 ? (daysEl.querySelector('[aria-checked="true"]') || $(".day:not([disabled])", daysEl))
          : n === 2 ? form.name : n === 3 ? next : $('input[name="service"]:checked', form) || $('input[name="service"]', form);
        if (focusTarget) focusTarget.focus({ preventScroll: true });
        if (hasGsap && !reduce) gsap.fromTo(to, { x: 18 * dir, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.35, ease: "silk", clearProps: "all" });
      };
      if (hasGsap && !reduce) gsap.to(from, { x: -14 * dir, autoAlpha: 0, duration: 0.16, ease: "power2.out", onComplete: () => { gsap.set(from, { clearProps: "all" }); swap(); } });
      else swap();
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();                       // demo: nothing leaves the page
      if (current === 3) return close();
      if (!validate()) return;
      if (current === 2) {
        const name = form.name.value.trim().split(" ")[0];
        $("[data-done-name]", form).textContent = name;
        $("[data-done-summary]", form).textContent =
          `${form.service.value} am ${fmtLong.format(days[day])} um ${slot} Uhr. Eine Bestätigung ginge an ${form.email.value.trim()}.`;
      }
      go(current + 1);
    });
    back.addEventListener("click", () => current > 0 && go(current - 1));
    form.service && $$('input[name="service"]', form).forEach((r) => r.addEventListener("change", () => hideError("service")));
    form.name.addEventListener("input", () => { if (form.name.getAttribute("aria-invalid") === "true" && form.name.value.trim().length > 1) { form.name.setAttribute("aria-invalid", "false"); hideError("name"); } });
    form.email.addEventListener("blur", () => { if (form.email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.value.trim())) { form.email.setAttribute("aria-invalid", "true"); showError("email"); } });
    form.email.addEventListener("input", () => { if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.value.trim())) { form.email.setAttribute("aria-invalid", "false"); hideError("email"); } });

    function reset() {
      form.reset(); day = null; slot = null;
      $$("[data-error]", form).forEach((e) => (e.hidden = true));
      $$("[aria-invalid]", form).forEach((e) => e.removeAttribute("aria-invalid"));
      steps.forEach((s, k) => { s.hidden = k !== 0; s.classList.toggle("is-active", k === 0); });
      current = 0;
      tabs.forEach((t, k) => { t.classList.remove("is-done"); if (k === 0) t.setAttribute("aria-current", "step"); else t.removeAttribute("aria-current"); });
      back.hidden = true;
      next.querySelector(".btn__label").textContent = "Weiter";
      renderDays();
      slotsEl.innerHTML = '<p class="slot-empty">Wähle zuerst einen Tag.</p>';
    }

    let opener = null;
    function open(service) {
      if (dlg.open) return;
      opener = document.activeElement;
      if (current === 3) reset();
      if (service) {
        const r = $(`input[name="service"][value="${service}"]`, form);
        if (r) r.checked = true;
      }
      dlg.showModal();
      body.classList.add("is-locked");
      requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add("is-open")));
      const first = $('input[name="service"]:checked', form) || $('input[name="service"]', form);
      if (current === 0 && first) first.focus({ preventScroll: true });
    }
    function close() {
      if (!dlg.open || closing) return;
      closing = true;
      dlg.classList.remove("is-open");
      const done = () => {
        dlg.close(); closing = false; body.classList.remove("is-locked");
        if (current === 3) reset();
        if (opener && opener.isConnected) opener.focus({ preventScroll: true });
      };
      const t = reduce ? 200 : parseFloat(getComputedStyle(dlg).transitionDuration) * 1000 || 0;
      setTimeout(done, Math.min(t, 480));
    }

    dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
    $("[data-booking-close]", form).addEventListener("click", close);
    renderDays();

    return { open, close };
  })();

  $$("[data-book]").forEach((b) =>
    b.addEventListener("click", () => {
      const m = $("[data-menu]");
      if (!m.hidden) { $("[data-menu-toggle]").click(); setTimeout(() => booking.open(), 520); }
      else booking.open();
    })
  );

  /* ---------------------------------------------------------------- *
   * Header state, atelier drift, closing arch
   * ---------------------------------------------------------------- */
  function headerState() {
    // onUpdate instead of toggleClass: a range ending at "max" toggles off at the very bottom
    window.ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (self) => header.classList.toggle("is-solid", self.scroll() > 40),
    });
    header.classList.toggle("is-solid", window.scrollY > 40);
    $$("[data-theme='ink']").forEach((section) => window.ScrollTrigger.create({
      trigger: section, start: "top top+=36", end: "bottom top+=36",
      toggleClass: { targets: header, className: "is-ink" },
    }));
  }

  function atelierDrift() {
    $$("[data-drift]").forEach((el) => {
      const d = parseFloat(el.dataset.drift) * (mqMobile.matches ? 0.5 : 1);
      gsap.fromTo(el, { yPercent: d * -60 }, {
        yPercent: d * 60, ease: "none",
        scrollTrigger: { trigger: ".atelier__collage", start: "top bottom", end: "bottom top", scrub: true },
      });
    });
    gsap.from(".atelier__room", {
      clipPath: "inset(100% 0% 0% 0%)", duration: 1.3, ease: "cut", clearProps: "clipPath",
      scrollTrigger: { trigger: ".atelier__collage", start: "top 78%", once: true },
    });
  }

  function closingArch() {
    const fill = $(".close__arch-fill");
    gsap.from(fill, {
      clipPath: "inset(100% 0% 0% 0%)", duration: 1.2, ease: "cut", clearProps: "clipPath",
      scrollTrigger: { trigger: ".close", start: "top 75%", once: true },
    });
    gsap.from(".close__arch-big", {
      fontStretch: "50%", autoAlpha: 0, duration: 1.2, ease: "silk", clearProps: "all",
      scrollTrigger: { trigger: ".close", start: "top 70%", once: true },
    });
  }

  function crewAndFooter() {
    const mirrors = $$(".crew__mirror");
    gsap.from(mirrors, {
      clipPath: "inset(100% 0% 0% 0% round 999px 999px 0px 0px)", duration: 1.1, ease: "cut", stagger: 0.09,
      clearProps: "clipPath",
      scrollTrigger: { trigger: ".crew", start: "top 80%", once: true },
    });
    gsap.from($$(".crew__name, .crew__role"), {
      y: 12, autoAlpha: 0, duration: 0.7, ease: "silk", stagger: 0.04, delay: 0.35,
      scrollTrigger: { trigger: ".crew", start: "top 80%", once: true },
    });
    const giant = $("[data-footer-giant]");
    const strand = $(".strand--footer path");
    primeStrand(strand);
    gsap.timeline({ scrollTrigger: { trigger: ".site-footer__sign", start: "top 92%", once: true } })
      .from(giant, { scaleX: 0.55, transformOrigin: "0% 100%", yPercent: 30, autoAlpha: 0, duration: 1.3, ease: "silk", clearProps: "transform,opacity,visibility" }, 0)
      .to(strand, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset" }, 0.2);
  }

  // footer sign: set the giant wordmark to exactly the container width
  function fitFooterSign() {
    const el = $("[data-footer-giant]");
    if (!el) return;
    const fit = () => {
      el.style.fontSize = "100px";
      const w = el.scrollWidth, box = el.parentElement.clientWidth;
      if (w) el.style.fontSize = (100 * box) / w + "px";
    };
    fit();
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(el.parentElement);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  }

  /* ---------------------------------------------------------------- *
   * Boot
   * ---------------------------------------------------------------- */
  placeHeroMirror();
  fitFooterSign();
  menu();
  looksTrack();
  lightbox();

  if (!hasGsap) return;
  if (mqFine.matches && !mqMobile.matches) floatMirror();
  if (!reduce) {
    heroIntro();
    inlineImages();
    mirrorSequence();
    servicesWave();
    atelierDrift();
    closingArch();
    crewAndFooter();
  }
  headerState();   // after the pinned sequence exists, so its spacer is measured

  // re-measure once fonts and late images have settled
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => window.ScrollTrigger.refresh());
  window.addEventListener("load", () => window.ScrollTrigger.refresh());
  mqReduce.addEventListener("change", () => window.location.reload());
})();
