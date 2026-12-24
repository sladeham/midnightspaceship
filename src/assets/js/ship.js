(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Ship time: the reader's local clock
  const clock = document.querySelector("[data-clock]");
  if (clock) {
    const tick = () => {
      const d = new Date();
      clock.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, "0")).join(":");
    };
    tick();
    setInterval(tick, 1000);
  }

  // Stardate: year . day of year . tenth of the day, on Houston time like the posts
  const sd = document.querySelector("[data-stardate]");
  if (sd) {
    const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const tick = () => {
      const p = fmt.formatToParts(new Date());
      const g = (t) => +p.find((x) => x.type === t).value;
      const doy = Math.round((Date.UTC(g("year"), g("month") - 1, g("day")) - Date.UTC(g("year"), 0, 0)) / 86400000);
      sd.textContent = `${String(g("year") % 100).padStart(2, "0")}.${String(doy).padStart(3, "0")}.${Math.floor((g("hour") * 60 + g("minute")) / 144)}`;
    };
    tick();
    setInterval(tick, 60000);
  }

  // Starfield in the viewport
  document.querySelectorAll(".viewport__stars, .porthole__stars").forEach((canvas) => {
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = 1, stars = [];

  const seed = (n) => {
    stars = [];
    for (let i = 0; i < n; i++) {
      const z = Math.random();
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        z,
        r: 0.25 + z * z * 1.35,
        a: 0.25 + z * 0.75,
        tw: Math.random() * Math.PI * 2,
        warm: Math.random() < 0.08,
      });
    }
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width; h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed(Math.round((w * h) / 1600));
    draw(0);
  };

  const draw = (t) => {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const twinkle = reduce ? 1 : 0.75 + 0.25 * Math.sin(t / 900 + s.tw);
      ctx.globalAlpha = s.a * twinkle;
      ctx.fillStyle = s.warm ? "#ffd8a0" : "#e8eef8";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  let last = 0, running = true;
  const loop = (t) => {
    if (!running) return;
    const dt = Math.min(64, t - last || 16);
    last = t;
    for (const s of stars) {
      s.x -= (0.004 + s.z * s.z * 0.028) * dt; // slow drift, nearer stars faster
      if (s.x < -2) { s.x = w + 2; s.y = Math.random() * h; }
    }
    draw(t);
    requestAnimationFrame(loop);
  };

  resize();
  window.addEventListener("resize", () => { clearTimeout(resize._t); resize._t = setTimeout(resize, 150); });

  if (!reduce) {
    // Only animate while the viewport is on screen
    new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      if (running) { last = performance.now(); requestAnimationFrame(loop); }
    }).observe(canvas);
  }
  });
})();


// Ship's log paging: 10 entries a page by default, 25 or 50 on request.
// The choice and page ride in the address (?per=25&page=2) so a link keeps them.
(() => {
  const list = document.querySelector(".log__list");
  const pager = document.querySelector(".pager");
  if (!list || !pager) return;
  const items = Array.from(list.children);
  const SIZES = [10, 25, 50];
  if (items.length <= SIZES[0]) return;           // nothing to page yet

  const q = new URLSearchParams(location.search);
  let per = SIZES.includes(+q.get("per")) ? +q.get("per") : SIZES[0];
  let page = Math.max(1, parseInt(q.get("page"), 10) || 1);

  const perBtns = pager.querySelectorAll("[data-per]");
  const prev = pager.querySelector('[data-go="-1"]');
  const next = pager.querySelector('[data-go="1"]');
  const pos = pager.querySelector(".pager__pos");

  const render = (scroll) => {
    const pages = Math.max(1, Math.ceil(items.length / per));
    page = Math.min(page, pages);
    const start = (page - 1) * per, end = start + per;
    let shown = 0;
    items.forEach((li, i) => {
      const on = i >= start && i < end;
      li.hidden = !on;
      if (on) {                                     // keep the bands alternating on every page
        li.classList.toggle("log__item--void", shown % 2 === 0);
        li.classList.toggle("log__item--deep", shown % 2 === 1);
        shown++;
      }
    });
    perBtns.forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.per === per)));
    perBtns.forEach((b) => { b.hidden = +b.dataset.per > SIZES[0] && items.length <= SIZES[SIZES.indexOf(+b.dataset.per) - 1]; });
    prev.disabled = page <= 1;
    next.disabled = page >= pages;
    pos.textContent = `Page ${page} of ${pages}`;
    pager.querySelector(".pager__nav").hidden = pages < 2;
    const p = new URLSearchParams(location.search);
    per === SIZES[0] ? p.delete("per") : p.set("per", per);
    page === 1 ? p.delete("page") : p.set("page", page);
    history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : "") + location.hash);
    if (scroll) document.getElementById("log-h").scrollIntoView({ behavior: "smooth", block: "start" });
  };

  perBtns.forEach((b) => b.addEventListener("click", () => { per = +b.dataset.per; page = 1; render(true); }));
  prev.addEventListener("click", () => { page--; render(true); });
  next.addEventListener("click", () => { page++; render(true); });
  pager.hidden = false;
  render(false);
})();

// reading gauge on entries
(() => {
  const bar = document.querySelector(".progress i");
  if (!bar) return;
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const f = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 1;
    bar.style.transform = `scaleX(${f})`;
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();
})();
