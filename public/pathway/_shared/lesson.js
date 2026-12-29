/* Lesson engine. Classic script (pages open from file://, so no modules, no fetch).
   Load order in a lesson page: gsap.min.js, manifest.js, lesson.js, then the lesson's own script. */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const W = 1200, H = 560;
  const C = {
    ink: "#ece9e1", muted: "#8d97a5", line: "#2c3541", panel: "#161c24",
    blue: "#58c4dd", yellow: "#f2c94c", red: "#fc6255", green: "#83c167", teal: "#5cd0b3", orange: "#f0a35e",
    blueBg: "#17313a", yellowBg: "#3a3317", redBg: "#3a1f1d", greenBg: "#263a25", dimRed: "#8a4a45",
  };

  function locate(id) {
    const flat = [];
    window.PATHWAY.stages.forEach((st) => st.lessons.forEach((l, i) => flat.push({ stage: st, lesson: l, i, n: st.lessons.length })));
    const k = flat.findIndex((e) => e.lesson.id === id);
    if (k < 0) throw new Error(`lesson id "${id}" is not in _shared/manifest.js`);
    const next = flat.slice(k + 1).find((e) => e.lesson.built);
    return Object.assign({}, flat[k], { next: next ? next.lesson : null });
  }

  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    Object.assign(e, props || {});
    kids.forEach((k) => e.append(k));
    return e;
  }

  function markDone(id) {
    try {
      const done = JSON.parse(localStorage.getItem("pathway.done") || "[]");
      if (!done.includes(id)) { done.push(id); localStorage.setItem("pathway.done", JSON.stringify(done)); }
    } catch (e) { /* private mode: progress just is not kept */ }
  }

  function create(def) {
    document.body.classList.add("lesson");
    try { run(def); } catch (err) {
      console.error(err);
      document.body.append(h("div", { className: "lesson-error", textContent: "Lesson failed to build:\n" + (err.stack || err) }));
    }
  }

  function run(def) {
    const where = locate(def.id);
    const N = def.steps.length;
    document.title = where.lesson.title;

    /* ---------- page chrome ---------- */
    const dotsEl = h("div", { className: "dots" });
    const header = h("header", null,
      h("a", { className: "home", href: "../index.html", textContent: "Pathway" }),
      h("strong", { textContent: where.lesson.title }),
      h("span", { className: "where", textContent:
        `Stage ${where.stage.n}: ${where.stage.name} · lesson ${where.i + 1} of ${where.n} · about ${def.minutes || 6} minutes` }),
      dotsEl);

    const svg = document.createElementNS(NS, "svg");
    svg.id = "stage";
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Animated diagram. The text under the diagram explains each step.");

    const quizEl = h("div", { id: "quiz" });
    (def.quiz || []).forEach((item) => {
      const why = h("div", { className: "why" });
      const q = h("div", { className: "q" }, h("b", { textContent: item.q }));
      q.dataset.a = item.answer;
      item.options.forEach((o, k) => {
        const b = h("button", { className: "opt", textContent: o });
        b.onclick = () => {
          const ok = k === item.answer;
          b.classList.add(ok ? "right" : "wrong");
          why.textContent = ok ? item.why : "Not that one. Try another.";
        };
        q.append(b);
      });
      q.append(why);
      quizEl.append(q);
    });

    const capsEl = h("div", { className: "caps", id: "caps" });
    capsEl.setAttribute("aria-live", "polite");
    const caps = def.steps.map((s) => {
      const p = h("p");
      p.innerHTML = s.text;
      const c = h("div", { className: "cap" }, h("h2", { textContent: s.title }), p);
      capsEl.append(c);
      return c;
    });

    const backBtn = h("button", { className: "nav", textContent: "Back" });
    const replayBtn = h("button", { className: "nav", textContent: "Replay" });
    const nextBtn = h("button", { className: "nav primary", textContent: "Next" });
    const footer = h("footer", null,
      h("span", { className: "src", textContent: def.credit || "" }),
      h("span", { className: "keys", textContent: "← → or space" }),
      backBtn, replayBtn, nextBtn);

    document.body.append(header, h("div", { className: "stagewrap" }, svg, quizEl), capsEl, footer);

    /* ---------- drawing helpers ---------- */
    function el(tag, attrs = {}, parent = svg, text) {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      if (text != null) e.textContent = text;
      parent.appendChild(e);
      return e;
    }
    const g = (parent = svg) => el("g", {}, parent);
    function txt(parent, x, y, s, o = {}) {
      return el("text", { x, y, "font-size": o.size || 15, fill: o.fill || C.ink,
        "text-anchor": o.anchor || "start", "font-weight": o.weight || 400 }, parent, s);
    }
    /* Word-wrapped text. y is the first baseline. Returns the <text>; its line count is in dataset.lines. */
    function para(parent, x, y, w, s, o = {}) {
      const size = o.size || 15, lh = o.lh || Math.round(size * 1.38);
      const t = txt(parent, x, y, "", o);
      let line = [], lines = 1, span = el("tspan", { x, dy: 0 }, t);
      for (const word of String(s).split(/\s+/)) {
        line.push(word);
        span.textContent = line.join(" ");
        if (span.getComputedTextLength() > w && line.length > 1) {
          line.pop();
          span.textContent = line.join(" ");
          line = [word];
          lines++;
          span = el("tspan", { x, dy: lh }, t, word);
        }
      }
      t.dataset.lines = lines;
      return t;
    }
    function rect(parent, x, y, w, hh, o = {}) {
      return el("rect", { x, y, width: w, height: hh, rx: o.rx == null ? 8 : o.rx, fill: o.fill || C.panel,
        stroke: o.stroke || C.line, "stroke-width": o.sw || 1.5 }, parent);
    }
    function line(parent, x1, y1, x2, y2, o = {}) {
      const a = { x1, y1, x2, y2, stroke: o.stroke || C.muted, "stroke-width": o.sw || 1.5 };
      if (o.dash) a["stroke-dasharray"] = o.dash;
      return el("line", a, parent);
    }
    function arrow(parent, x1, y1, x2, y2, color = C.muted) {
      const a = g(parent);
      el("line", { x1, y1, x2, y2, stroke: color, "stroke-width": 2 }, a);
      const ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
      const p = (d) => `${x2 - s * Math.cos(ang - d)},${y2 - s * Math.sin(ang - d)}`;
      el("polygon", { points: `${x2},${y2} ${p(0.45)} ${p(-0.45)}`, fill: color }, a);
      return a;
    }
    /* Labelled box: bold title centred, optional muted second line. Parts: ._rect ._title ._sub */
    function box(parent, x, y, w, hh, title, sub, o = {}) {
      const n = g(parent);
      n._rect = rect(n, x, y, w, hh, o);
      const two = sub != null && sub !== "";
      n._title = txt(n, x + w / 2, y + hh / 2 + (two ? -3 : 5), title,
        { anchor: "middle", weight: o.weight || 600, size: o.size || 14, fill: o.ink });
      n._sub = two ? txt(n, x + w / 2, y + hh / 2 + 17, sub, { anchor: "middle", size: o.subSize || 12, fill: C.muted }) : null;
      return n;
    }
    /* Pill. Parts: ._rect ._text */
    function chip(parent, x, y, w, s, o = {}) {
      const n = g(parent), hh = o.h || 30;
      n._rect = rect(n, x, y, w, hh, Object.assign({ rx: hh / 2 }, o));
      n._text = txt(n, x + w / 2, y + hh / 2 + 5, s, { anchor: "middle", size: o.size || 13, fill: o.ink });
      return n;
    }
    /* Yellow sticky note with wrapped text. Placed with a transform, so animate it with x / y. */
    function note(parent, x, y, s, o = {}) {
      const w = o.w || 205, hh = o.h || 66;
      const n = g(parent), inner = g(n);
      el("rect", { x: 0, y: 0, width: w, height: hh, rx: 3, fill: o.fill || C.yellow }, inner);
      const fo = el("foreignObject", { x: 0, y: 0, width: w, height: hh }, inner);
      const d = document.createElement("div");
      d.className = "note-body";
      d.textContent = s;
      fo.appendChild(d);
      gsap.set(inner, { rotation: o.tilt || 0, svgOrigin: `${w / 2} ${hh / 2}` });
      gsap.set(n, { x, y });
      return n;
    }
    const hide = (...els) => gsap.set(els.flat(Infinity), { autoAlpha: 0 });
    /* Prepare a path or line to be drawn on: then tl.to(path, { strokeDashoffset: 0 }) */
    function prepDraw(path) {
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      return path;
    }

    /* ---------- timeline ---------- */
    const tl = gsap.timeline({ paused: true, defaults: { duration: 0.5, ease: "power2.out" } });
    let made = 0;
    /* Call once at the start of each step, in order. Animations added after it belong to that step. */
    function step() {
      const i = made++;
      if (i >= N) throw new Error(`step() called ${made} times but the lesson defines ${N} steps`);
      tl.addLabel("s" + i);
      if (i > 0) tl.to(caps[i - 1], { autoAlpha: 0, duration: 0.2 });
      tl.to(caps[i], { autoAlpha: 1, duration: 0.3 });
      return i;
    }

    def.build({ svg, C, W, H, el, g, txt, para, rect, line, arrow, box, chip, note, hide, prepDraw, tl, step });
    if (made !== N) throw new Error(`the lesson defines ${N} steps but build() called step() ${made} times`);
    if (def.quiz && def.quiz.length) tl.to(quizEl, { autoAlpha: 1 }, "+=0.1");
    tl.addLabel("s" + N);

    /* ---------- navigation ---------- */
    const dots = caps.map((c, i) => {
      const b = h("button", { className: "dot" });
      b.setAttribute("aria-label", `Step ${i + 1}: ${def.steps[i].title}`);
      b.onclick = () => go(i);
      dotsEl.appendChild(b);
      return b;
    });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cur = -1;

    function go(i) {
      i = Math.max(0, Math.min(N - 1, i));
      const end = "s" + (i + 1);
      gsap.killTweensOf(tl);
      if (still) tl.pause(end);
      else if (i === cur + 1) { tl.pause("s" + i); tl.tweenTo(end, { ease: "none" }); } // finish the step in progress, then play the next
      else tl.tweenTo(end, { duration: 0.5, ease: "power2.inOut" });
      cur = i;
      dots.forEach((d, k) => { d.className = "dot" + (k === i ? " on" : k < i ? " done" : ""); });
      backBtn.disabled = i === 0;
      const last = i === N - 1;
      nextBtn.textContent = last ? (where.next ? "Next lesson" : "End of pathway") : "Next";
      nextBtn.disabled = last && !where.next;
      if (last) markDone(def.id);
    }
    backBtn.onclick = () => go(cur - 1);
    nextBtn.onclick = () => {
      if (cur === N - 1) { if (where.next) location.href = `../${where.next.id}/index.html`; }
      else go(cur + 1);
    };
    replayBtn.onclick = () => {
      gsap.killTweensOf(tl);
      tl.pause("s" + cur);
      if (still) tl.pause("s" + (cur + 1)); else tl.tweenTo("s" + (cur + 1), { ease: "none" });
    };
    document.addEventListener("keydown", (e) => {
      if (e.key === " " && e.target.closest("button")) return;
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); if (cur < N - 1) go(cur + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    });

    window.__lesson = { N, id: def.id };
    go(0);
  }

  window.Lesson = { create };
})();
