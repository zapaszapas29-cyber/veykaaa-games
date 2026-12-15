(() => {
  const CFG = window.APP_CONFIG;
  const tg = window.Telegram && window.Telegram.WebApp;
  const inTelegram = !!(tg && tg.initData);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);

  // ---------- Что за устройство ----------
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches; // мышь
  const conn = navigator.connection || {};
  const lite =
    reduceMotion ||
    conn.saveData === true ||
    (navigator.deviceMemory && navigator.deviceMemory <= 3) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  if (lite) document.documentElement.classList.add("lite");
  const sm = (src) => src.replace(/^img\//, "img/sm/"); // лёгкая версия обложки для телефонов

  // ---------- Telegram ----------
  if (tg) {
    tg.ready();
    tg.expand();
    try { tg.setHeaderColor("#0d0820"); tg.setBackgroundColor("#0d0820"); } catch (e) {}
    try { tg.disableVerticalSwipes && tg.disableVerticalSwipes(); } catch (e) {}
  }
  const haptic = (type = "light") => {
    try { tg && tg.HapticFeedback && tg.HapticFeedback.impactOccurred(type); } catch (e) {}
  };
  const openExternal = (url) => {
    if (inTelegram) tg.openLink(url);
    else window.open(url, "_blank", "noopener");
  };

  // ---------- Тост ----------
  const toastEl = $("#toast");
  let toastT;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("show"), 2200);
  };

  // ---------- Карточки игр ----------
  const STATUS = {
    available: ["", "Доступна"],
    soon: ["soon", "Скоро"],
    update: ["update", "Обновление"],
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const list = $("#list");
  CFG.games.forEach((g, i) => {
    const [cls, label] = STATUS[g.status] || STATUS.available;
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.id = g.id;
    card.dataset.genre = g.genre;
    card.style.setProperty("--a", g.accent);
    card.style.setProperty("--a2", g.accent2);
    card.innerHTML = `
      <div class="cover">
        <picture>
          <source media="(min-width: 600px)" srcset="${esc(g.cover)}" />
          <img src="${esc(sm(g.cover))}" alt="${esc(g.title)}" style="object-position:${esc(g.focus || "50% 50%")}"
               loading="${i < 2 ? "eager" : "lazy"}" ${i === 0 ? 'fetchpriority="high"' : ""} decoding="async" draggable="false" />
        </picture>
        <div class="fade"></div>
        <div class="sheen"></div>
        <div class="glare"></div>
        <span class="num">${String(i + 1).padStart(2, "0")}</span>
        <span class="badge ${cls}"><i></i>${label}</span>
      </div>
      <div class="body">
        <h2 class="title">${esc(g.title)}</h2>
        <div class="tags">${g.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <p class="desc">${esc(g.short)}</p>
        ${g.more ? `
        <div class="more"><div><p>${esc(g.more)}</p></div></div>
        <button class="toggle" type="button"><span>Подробнее</span>
          <svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 4l4 4 4-4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>
        </button>` : ""}
        <button class="play${g.url ? "" : " disabled"}" type="button"><span class="tri"></span><span>Играть сейчас</span></button>
      </div>`;
    list.appendChild(card);

    // Огурцы, летающие над обложкой фермы
    if (g.id === "pickle") {
      [["🥒", "8%", "62%", "0s"], ["🍉", "78%", "16%", "1.3s"], ["🥒", "86%", "58%", "2.1s"]].forEach(([e, x, y, d]) => {
        const f = document.createElement("span");
        f.className = "floater";
        f.textContent = e;
        Object.assign(f.style, { left: x, top: y, animationDelay: d });
        card.querySelector(".cover").appendChild(f);
      });
    }

    // Подробнее
    const tog = card.querySelector(".toggle");
    if (tog) tog.addEventListener("click", () => {
      haptic("light");
      card.classList.toggle("open");
      tog.querySelector("span").textContent = card.classList.contains("open") ? "Свернуть" : "Подробнее";
    });

    // Играть
    const play = card.querySelector(".play");
    play.addEventListener("click", (e) => {
      const r = play.getBoundingClientRect();
      const rip = document.createElement("span");
      const size = Math.max(r.width, r.height) * 0.6;
      rip.className = "ripple";
      Object.assign(rip.style, { width: size + "px", height: size + "px", left: e.clientX - r.left - size / 2 + "px", top: e.clientY - r.top - size / 2 + "px" });
      play.appendChild(rip);
      setTimeout(() => rip.remove(), 700);

      if (!g.url) {
        haptic("soft");
        toast("Ссылка на игру скоро появится ✨");
        return;
      }
      haptic("medium");
      burst(e.clientX, e.clientY, g.emoji);
      setTimeout(() => openExternal(g.url), 380);
    });
  });

  const n = CFG.games.length;
  const plural = (k, a, b, c) => (k % 10 === 1 && k % 100 !== 11 ? a : k % 10 >= 2 && k % 10 <= 4 && (k % 100 < 10 || k % 100 >= 20) ? b : c);
  $("#topCount").textContent = `${n} ${plural(n, "игра", "игры", "игр")}`;

  // Появление карточек при прокрутке
  const cards = [...document.querySelectorAll(".card")];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        const idx = cards.filter((c) => !c.classList.contains("in")).indexOf(en.target);
        setTimeout(() => en.target.classList.add("in"), 120 * Math.max(0, Math.min(idx, 3)) + 500);
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  cards.forEach((c) => io.observe(c));

  // Анимации карточек, ушедших за экран, ставим на паузу
  const vis = new IntersectionObserver((entries) => {
    entries.forEach((en) => en.target.classList.toggle("off", !en.isIntersecting));
  }, { rootMargin: "120px 0px" });
  cards.forEach((c) => vis.observe(c));

  // Наклон карточки + блик за курсором — только с мышью.
  // На телефоне наклон мешал бы прокрутке и лишний раз перерисовывал карточку.
  if (!reduceMotion && finePointer) {
    cards.forEach((card) => {
      let raf = 0;
      const move = (e) => {
        if (!card.classList.contains("in")) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.setProperty("--mx", x * 100 + "%");
          card.style.setProperty("--my", (y * r.height) / 2.1 + "px");
          card.style.setProperty("--ry", (x - 0.5) * 7 + "deg");
          card.style.setProperty("--rx", (0.5 - y) * 5 + "deg");
        });
        card.classList.add("lit", "tilting");
      };
      const leave = () => {
        cancelAnimationFrame(raf);
        card.classList.remove("lit", "tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      };
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerdown", move);
      card.addEventListener("pointerleave", leave);
      card.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") setTimeout(leave, 250); });
      card.addEventListener("pointercancel", leave);
    });
  }

  // Пятно света за курсором / пальцем
  const spot = $("#spot");
  let spotT, spotRaf = 0;
  if (finePointer && !lite) window.addEventListener("pointermove", (e) => {
    cancelAnimationFrame(spotRaf);
    spotRaf = requestAnimationFrame(() => {
      spot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    });
    spot.classList.add("on");
    clearTimeout(spotT);
    spotT = setTimeout(() => spot.classList.remove("on"), 1600);
  }, { passive: true });

  // ---------- Фильтр по жанрам ----------
  const chips = [...document.querySelectorAll(".chip")];
  chips.forEach((ch) => ch.addEventListener("click", () => {
    if (ch.classList.contains("active")) return;
    haptic("light");
    chips.forEach((c) => c.classList.toggle("active", c === ch));
    ch.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    const f = ch.dataset.f;
    let k = 0;
    cards.forEach((c) => {
      const show = f === "all" || c.dataset.genre === f;
      c.classList.remove("in");
      if (!show) { c.classList.add("hide"); return; }
      c.classList.remove("hide");
      const delay = 90 * k++;
      requestAnimationFrame(() => setTimeout(() => c.classList.add("in"), 40 + delay));
    });
  }));

  // ---------- Шторка ----------
  const ICONS = {
    funpay: { color: "#ff6a3d", name: "FunPay", sub: "Мой магазин", svg: `<svg viewBox="0 0 24 24"><text x="12" y="16.5" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="900" font-size="10" fill="#fff">FP</text></svg>` },
    tiktok: { color: "#111", name: "TikTok", sub: "Короткие видео", svg: `<svg viewBox="0 0 24 24"><path d="M14 3v11.2a3.2 3.2 0 1 1-3.2-3.2" stroke="#25F4EE" stroke-width="2.4" fill="none" stroke-linecap="round" transform="translate(-.8,-.6)"/><path d="M14 3v11.2a3.2 3.2 0 1 1-3.2-3.2" stroke="#FE2C55" stroke-width="2.4" fill="none" stroke-linecap="round" transform="translate(.8,.6)"/><path d="M14 3v11.2a3.2 3.2 0 1 1-3.2-3.2M14 3c.4 2.6 2.2 4.3 4.8 4.5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>` },
    youtube: { color: "#ff1f1f", name: "YouTube", sub: "Шортсы и девлоги", svg: `<svg viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="#fff"/><path d="M10 9v6l5.2-3z" fill="#ff1f1f"/></svg>` },
    ggsell: { color: "#7b4dff", name: "GGSell", sub: "Цифровые товары", svg: `<svg viewBox="0 0 24 24"><path d="M6 8h12l-1 11H7z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M9 8a3 3 0 0 1 6 0" fill="none" stroke="#fff" stroke-width="2"/><text x="12" y="16.8" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="900" font-size="5.4" fill="#fff">GG</text></svg>` },
  };
  $("#authorName").textContent = CFG.author;
  $("#authorAbout").textContent = CFG.tagline;
  const genres = new Set(CFG.games.map((g) => g.genre)).size;
  $("#drawerStats").innerHTML = `
    <div class="stat"><b>${n}</b><span>${plural(n, "игра", "игры", "игр")}</span></div>
    <div class="stat"><b>${genres}</b><span>${plural(genres, "жанр", "жанра", "жанров")}</span></div>
    <div class="stat"><b>∞</b><span>идей</span></div>`;

  const linksEl = $("#links");
  Object.entries(ICONS).forEach(([key, ic]) => {
    const url = (CFG.links || {})[key] || "";
    if (!url) return; // пустая ссылка — пункт не показываем
    const b = document.createElement("button");
    b.type = "button";
    b.className = "link";
    b.style.setProperty("--c", ic.color);
    b.innerHTML = `<span class="ico">${ic.svg}</span>
      <span class="lt"><b>${ic.name}</b><span>${ic.sub}</span></span>
      <svg class="arr" width="16" height="16" viewBox="0 0 16 16"><path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
    b.addEventListener("click", () => {
      haptic("light");
      openExternal(url);
    });
    linksEl.appendChild(b);
  });

  const burger = $("#burger");
  const drawer = $("#drawer");
  const onBack = () => setDrawer(false);
  function setDrawer(open) {
    document.body.classList.toggle("drawer-open", open);
    document.documentElement.classList.toggle("drawer-lock", open); // страница под шторкой не скроллится
    burger.setAttribute("aria-expanded", open);
    drawer.setAttribute("aria-hidden", !open);
    haptic(open ? "medium" : "light");
    if (tg && tg.BackButton) {
      if (open) { tg.BackButton.onClick(onBack); tg.BackButton.show(); }
      else { tg.BackButton.offClick(onBack); tg.BackButton.hide(); }
    }
  }
  burger.addEventListener("click", () => setDrawer(!document.body.classList.contains("drawer-open")));
  $("#drawerClose").addEventListener("click", () => setDrawer(false));
  $("#scrim").addEventListener("click", () => setDrawer(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setDrawer(false); });
  // Свайп влево закрывает шторку
  let sx = null;
  drawer.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  drawer.addEventListener("touchend", (e) => {
    if (sx !== null && sx - e.changedTouches[0].clientX > 60) setDrawer(false);
    sx = null;
  });

  // ---------- Взрыв эмодзи при старте игры ----------
  function burst(x, y, emoji) {
    if (reduceMotion) return;
    const set = [emoji, "✨", "⭐", emoji];
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span");
      s.className = "burst";
      s.textContent = set[i % set.length];
      s.style.left = x - 10 + "px";
      s.style.top = y - 12 + "px";
      document.body.appendChild(s);
      const ang = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 90;
      s.animate([
        { transform: "translate(0,0) scale(.4) rotate(0)", opacity: 1 },
        { transform: `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist - 40}px) scale(1.1) rotate(${(Math.random() - 0.5) * 300}deg)`, opacity: 0 },
      ], { duration: 700 + Math.random() * 300, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = () => s.remove();
    }
  }

  // ---------- Частицы-светлячки на фоне ----------
  // Оптимизации: светлячки рисуются из готовых спрайтов (а не градиентом каждый кадр),
  // на телефоне их меньше и кадров 30 в секунду, а когда приложение свёрнуто — всё стоит.
  const cv = $("#sparks");
  const ctx = cv.getContext("2d", { alpha: true });
  const COLORS = ["155,226,42", "180,140,255", "255,200,61", "255,79,216", "120,200,255"];
  const SPRITE = 64;
  const sprites = COLORS.map((c) => {
    const s = document.createElement("canvas");
    s.width = s.height = SPRITE;
    const g = s.getContext("2d");
    const grd = g.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2);
    grd.addColorStop(0, `rgba(${c},1)`);
    grd.addColorStop(0.35, `rgba(${c},.45)`);
    grd.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = grd;
    g.fillRect(0, 0, SPRITE, SPRITE);
    return s;
  });
  let W, H, dpr, parts = [];
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, finePointer ? 2 : 1.5);
    W = cv.width = Math.round(innerWidth * dpr);
    H = cv.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px";
    cv.style.height = innerHeight + "px";
  };
  const spawn = (anyY) => ({
    x: Math.random() * W,
    y: anyY ? Math.random() * H : H + 10,
    r: (Math.random() * 1.8 + 0.6) * dpr,
    vy: -(Math.random() * 0.35 + 0.12) * dpr,
    vx: (Math.random() - 0.5) * 0.15 * dpr,
    ph: Math.random() * Math.PI * 2,
    s: sprites[(Math.random() * sprites.length) | 0],
  });
  resize();
  // Telegram на телефоне меняет высоту окна при разворачивании — пересчитываем без дёрганий
  let rT;
  addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(resize, 150); });

  if (!lite) {
    const maxCount = finePointer ? 46 : 22;
    const count = Math.min(maxCount, Math.round((innerWidth * innerHeight) / 14000));
    for (let i = 0; i < count; i++) parts.push(spawn(true));
    const frameMs = finePointer ? 0 : 1000 / 30;
    let last = performance.now(), raf = 0, running = false;
    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      if (t - last < frameMs) return;
      const dt = Math.min(3, (t - last) / 16.7);
      last = t;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (const p of parts) {
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(t / 1400 + p.ph) * 0.12 * dpr) * dt;
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t / 600 + p.ph);
        const d = p.r * 10;
        ctx.drawImage(p.s, p.x - d / 2, p.y - d / 2, d, d);
        if (p.y < -20) Object.assign(p, spawn(false));
      }
      ctx.globalAlpha = 1;
    };
    const play = () => { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    play();
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : play()));
    // Telegram 8.0+: мини-приложение свернули/развернули
    if (tg && tg.onEvent) {
      tg.onEvent("deactivated", stop);
      tg.onEvent("activated", play);
    }
  }
})();
