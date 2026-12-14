"use strict";
(() => {
  const EVENTS = [
    { id: "christmas-eve", name: "クリスマスイブ", month: 12, day: 24, emoji: "🎄", fx: "snow", bg: ["#081c24", "#123b3b"], accent: "#f87171", desc: "聖なる夜まであと少し。イルミネーションとプレゼントの準備を。" },
    { id: "christmas", name: "クリスマス", month: 12, day: 25, emoji: "🎅", fx: "snow", bg: ["#140a14", "#2e101c"], accent: "#fb7185", desc: "12月25日のクリスマス当日まで、雪の降る夜空でカウントダウン。", url: "/christmas/" },
    { id: "new-year", name: "年越し・お正月", month: 1, day: 1, emoji: "🎍", fx: "fireworks", bg: ["#070b1a", "#171c3a"], accent: "#fbbf24", desc: "大晦日から新しい年へ。夜空に花火が打ち上がるリアルタイム時計。", url: "/new-year/" },
    { id: "valentine", name: "バレンタインデー", month: 2, day: 14, emoji: "💝", fx: "hearts", bg: ["#240b1c", "#42142f"], accent: "#f472b6", desc: "想いを伝える2月14日のバレンタインデーまで。" },
    { id: "whiteday", name: "ホワイトデー", month: 3, day: 14, emoji: "🎁", fx: "snow", bg: ["#0c1f38", "#1a3c63"], accent: "#7dd3fc", desc: "ありがとうのお返しを贈る3月14日まで。" },
    { id: "sakura", name: "お花見・新年度", month: 4, day: 1, emoji: "🌸", fx: "sakura", bg: ["#221324", "#3d1e3b"], accent: "#f9a8d4", desc: "桜の花びらが舞う4月1日・新生活のはじまりまで。" },
    { id: "gw", name: "ゴールデンウィーク", month: 4, day: 29, emoji: "🎏", fx: "stars", bg: ["#0a2233", "#114b5f"], accent: "#34d399", desc: "待ち遠しい春の大型連休（昭和の日）まであと何日？" },
    { id: "tanabata", name: "七夕", month: 7, day: 7, emoji: "🎋", fx: "stars", bg: ["#060c21", "#112255"], accent: "#60a5fa", desc: "天の川に願いを託す7月7日の七夕まで。" },
    { id: "obon", name: "夏休み・お盆", month: 8, day: 13, emoji: "🎆", fx: "fireworks", bg: ["#090f24", "#1b284f"], accent: "#fb923c", desc: "花火大会や帰省、夏の思い出づくりの季節まで。" },
    { id: "halloween", name: "ハロウィン", month: 10, day: 31, emoji: "🎃", fx: "lanterns", bg: ["#160c26", "#2e1640"], accent: "#fb923c", desc: "仮装とお菓子で盛り上がる10月31日のハロウィンまで。" }
  ];

  const CUSTOM_KEY = "tokiyomi_custom_events_v1";
  let custom = [];
  try { custom = JSON.parse(localStorage.getItem(CUSTOM_KEY) || "[]"); } catch (_) {}

  function nextDate(m, d, now = new Date()) {
    let t = new Date(now.getFullYear(), m - 1, d, 0, 0, 0, 0);
    if (t.getTime() <= now.getTime()) t = new Date(now.getFullYear() + 1, m - 1, d, 0, 0, 0, 0);
    return t;
  }
  function parts(target, now = new Date()) {
    const s = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
  }
  function allEvents(now = new Date()) {
    const base = EVENTS.map(e => { const t = nextDate(e.month, e.day, now); return { ...e, target: t, diff: parts(t, now) }; })
      .sort((a, b) => a.target - b.target);
    const mine = custom.map(c => {
      const t = new Date(c.date + "T00:00:00");
      return { id: c.id, name: c.name, emoji: "⭐", fx: "stars", bg: ["#0b132b", "#1e293b"], accent: "#fbbf24", desc: "あなたが登録した特別な日までのマイカウントダウン。", target: t, diff: parts(t, now), isCustom: true };
    });
    return [...base, ...mine];
  }

  // === DYNAMIC SEASONAL CANVAS ENGINE ===
  const canvas = document.getElementById("season-canvas");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let activeFx = "snow", bgColors = ["#081c24", "#123b3b"];

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  const flakes = Array.from({ length: 65 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1.5 + Math.random() * 4, vx: (Math.random() - 0.5) * 0.8, vy: 0.6 + Math.random() * 1.4, rot: Math.random() * 6 }));
  const sparks = [];
  let lastFw = 0;

  function launchFirework() {
    const cx = W * (0.15 + Math.random() * 0.7), cy = H * (0.14 + Math.random() * 0.36);
    const hue = Math.floor(Math.random() * 360);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 + Math.random() * 0.15;
      const sp = 1.6 + Math.random() * 3.4;
      sparks.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, col: `hsl(${hue}, 95%, 65%)` });
    }
  }

  function animate(t) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, bgColors[0]);
    grad.addColorStop(1, bgColors[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    if (activeFx === "snow") {
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      for (const f of flakes) {
        f.x += f.vx + Math.sin(t * 0.001 + f.rot) * 0.4;
        f.y += f.vy;
        if (f.y > H + 10) { f.y = -10; f.x = Math.random() * W; }
        if (f.x > W + 10) f.x = -10; if (f.x < -10) f.x = W + 10;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (activeFx === "sakura") {
      for (const f of flakes) {
        f.x += 0.9 + Math.sin(t * 0.001 + f.rot) * 0.6;
        f.y += f.vy * 0.85;
        f.rot += 0.02;
        if (f.y > H + 12) { f.y = -12; f.x = Math.random() * W; }
        if (f.x > W + 12) f.x = -12;
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
        ctx.fillStyle = "rgba(255, 183, 213, 0.78)";
        ctx.beginPath(); ctx.ellipse(0, 0, f.r * 2.1, f.r * 1.1, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else if (activeFx === "fireworks") {
      if (t - lastFw > 1350) { lastFw = t; launchFirework(); }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx; s.y += s.vy; s.vy += 0.045; s.vx *= 0.985; s.life -= 0.015;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = s.life; ctx.fillStyle = s.col;
        ctx.beginPath(); ctx.arc(s.x, s.y, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else if (activeFx === "hearts" || activeFx === "lanterns") {
      const col = activeFx === "hearts" ? "rgba(244, 114, 182, 0.52)" : "rgba(251, 146, 60, 0.55)";
      for (const f of flakes) {
        f.y -= f.vy * 0.55;
        f.x += Math.sin(t * 0.001 + f.rot) * 0.4;
        if (f.y < -15) { f.y = H + 15; f.x = Math.random() * W; }
        const g = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.r * 4.5);
        g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 4.5, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Twinkling starfield + shooting star
      for (const f of flakes) {
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.0015 + f.rot));
        ctx.fillStyle = `rgba(220, 238, 255, ${tw})`;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 0.65, 0, Math.PI * 2); ctx.fill();
      }
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  // === UI RENDER ===
  const board = document.getElementById("flip-board");
  if (!board) return;
  const fixedId = board.dataset.fixed || "";
  let currentId = fixedId || allEvents()[0].id;
  const grid = document.getElementById("events-grid");

  function update() {
    const now = new Date();
    const list = allEvents(now);
    const ev = list.find(x => x.id === currentId) || list[0];
    activeFx = ev.fx;
    bgColors = ev.bg;
    document.documentElement.style.setProperty("--accent", ev.accent);

    document.getElementById("cd-title").textContent = `${ev.emoji} ${ev.name}まで`;
    document.getElementById("cd-date").textContent = `${ev.target.getFullYear()}年${ev.target.getMonth() + 1}月${ev.target.getDate()}日 0:00 時点`;
    document.getElementById("cd-desc").textContent = ev.desc;
    document.getElementById("cd-d").textContent = String(ev.diff.d);
    document.getElementById("cd-h").textContent = String(ev.diff.h).padStart(2, "0");
    document.getElementById("cd-m").textContent = String(ev.diff.m).padStart(2, "0");
    document.getElementById("cd-s").textContent = String(ev.diff.s).padStart(2, "0");

    if (grid) {
      grid.innerHTML = list.map(x => {
        const cls = x.id === ev.id ? " active" : "";
        const dt = `${x.target.getFullYear()}/${x.target.getMonth() + 1}/${x.target.getDate()}`;
        const extra = x.isCustom ? `<button type="button" class="btn-ghost" data-del="${x.id}" style="min-height:30px;padding:2px 10px;font-size:.76rem;">削除</button>` : (x.url ? `<a class="btn-ghost" href="${x.url}" style="min-height:30px;padding:2px 10px;font-size:.76rem;">専用ページ →</a>` : "");
        return `<article class="ev-card${cls}" data-id="${x.id}"><div class="ev-top"><h3>${x.emoji} ${x.name}</h3><span style="font-size:.8rem;color:var(--muted);">${dt}</span></div><div class="ev-mini" style="color:${x.accent}">あと ${x.diff.d}日 ${String(x.diff.h).padStart(2,"0")}:${String(x.diff.m).padStart(2,"0")}:${String(x.diff.s).padStart(2,"0")}</div><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><span style="font-size:.82rem;color:var(--muted);">${x.desc}</span>${extra}</div></article>`;
      }).join("");

      grid.querySelectorAll(".ev-card").forEach(c => c.addEventListener("click", e => {
        if (e.target.closest("a, button")) return;
        currentId = c.dataset.id;
        update();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }));
      grid.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", e => {
        e.stopPropagation();
        custom = custom.filter(x => x.id !== b.dataset.del);
        try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom)); } catch (_) {}
        if (currentId === b.dataset.del) currentId = allEvents()[0].id;
        update();
      }));
    }
  }

  const form = document.getElementById("custom-form");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const name = document.getElementById("c-name").value.trim();
      const date = document.getElementById("c-date").value;
      if (!name || !date) return;
      const id = "my-" + Date.now();
      custom.push({ id, name, date });
      try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom)); } catch (_) {}
      currentId = id; form.reset(); update();
    });
  }
  const shareBtn = document.getElementById("share-btn");
  if (shareBtn) {
    shareBtn.addEventListener("click", () => {
      const ev = allEvents().find(x => x.id === currentId) || allEvents()[0];
      window.open("https://twitter.com/intent/tweet?text=" + encodeURIComponent(`${ev.emoji} ${ev.name}まであと ${ev.diff.d}日${ev.diff.h}時間${ev.diff.m}分！ #トキヨミ #カウントダウン`) + "&url=" + encodeURIComponent(location.href), "_blank", "noopener,noreferrer");
    });
  }

  update();
  setInterval(update, 1000);
})();
