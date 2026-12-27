document.addEventListener("DOMContentLoaded", () => {
  const splashEl = document.getElementById("splash-screen");
  const mainEl = document.getElementById("app-main");
  const headerLeftEl = document.getElementById("header-left");
  const headerRightEl = document.getElementById("header-right");
  const articleScreenEl = document.getElementById("article-modal");
  const articleContentEl = document.getElementById("article-content");
  const closeArticleBtn = document.getElementById("btn-close-article");
  const bookmarkArticleBtn = document.getElementById("btn-bookmark-article");
  const navButtons = document.querySelectorAll(".nav-btn");

  const state = {
    tab: "home", menuPage: "root", newsCat: "Barchasi", liveZone: "Barchasi",
    transferType: "Barchasi", leagueZone: "Barchasi", searchText: "",
    activeArticle: null, savedIds: [], lastRawJson: "", chatMessages: [],
    feed: { news: [], liveMatches: [], transfers: [], competitions: [], standings: [], stats: [] }
  };

  setTimeout(() => {
    splashEl.classList.add("hide");
    setTimeout(() => splashEl.classList.add("hidden"), 300);
  }, 700);

  const esc = (s) => String(s || "").replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));

  function setTopBar(mode, title, subtitle) {
    headerRightEl.innerHTML = "";
    if (mode === "brand") {
      headerLeftEl.innerHTML = `<div><div class="brand-logo">FOOT <span>NEWS</span> <em>AI</em></div><p class="sync-caption">${esc(subtitle || "Avto-rejim")}</p></div>`;
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "icon-btn"; btn.textContent = "🔍";
      btn.onclick = () => openTab("search");
      headerRightEl.appendChild(btn);
    } else {
      headerLeftEl.innerHTML = `<div><h1 class="screen-title">${esc(title)}</h1>${subtitle ? `<p class="sync-caption">${esc(subtitle)}</p>` : ""}</div>`;
    }
  }

  function openArticle(item) {
    state.activeArticle = item;
    bookmarkArticleBtn.classList.toggle("saved", state.savedIds.includes(String(item.id)));
    articleContentEl.innerHTML = `
      ${item.image ? `<img class="article-hero-img" src="${esc(item.image)}" alt="${esc(item.title)}" />` : ""}
      <span class="tag-pill">${esc(item.category || "Yangiliklar")}</span>
      <h1>${esc(item.title)}</h1>
      <div class="meta-row" style="margin-bottom:14px;"><span>${esc(item.source || "FOOT NEWS AI")} • ${esc(item.time || "")}</span><span>${Number(item.comments || 0)} izoh</span></div>
      <div class="article-text">${esc(item.body || item.summary || "")}</div>
      ${item.quote ? `<div class="article-quote-box">“${esc(item.quote)}”</div>` : ""}
      ${item.url ? `<a class="source-btn" href="${esc(item.url)}" target="_blank" rel="noopener">To'liq maqolani o'qish</a>` : ""}
    `;
    articleScreenEl.classList.remove("hidden");
    articleScreenEl.scrollTop = 0;
  }

  closeArticleBtn.onclick = () => articleScreenEl.classList.add("hidden");
  bookmarkArticleBtn.onclick = () => {
    if (!state.activeArticle) return;
    const id = String(state.activeArticle.id);
    state.savedIds = state.savedIds.includes(id) ? state.savedIds.filter((x) => x !== id) : [...state.savedIds, id];
    bookmarkArticleBtn.classList.toggle("saved", state.savedIds.includes(id));
  };

  function openTab(tab) {
    state.tab = tab; state.menuPage = "root";
    articleScreenEl.classList.add("hidden");
    navButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    renderCurrent();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  navButtons.forEach((b) => { b.onclick = () => openTab(b.dataset.tab); });

  function renderHome() {
    setTopBar("brand", "", "Avto-yangilanish faol");
    const cats = ["Barchasi", "Yangiliklar", "Transferlar", "Musobaqalar"];
    const list = state.newsCat === "Barchasi" ? state.feed.news : state.feed.news.filter((n) => n.category === state.newsCat);
    const chips = `<div class="filter-row">${cats.map((c) => `<button type="button" class="chip ${state.newsCat === c ? "active" : ""}" data-ncat="${esc(c)}">${esc(c)}</button>`).join("")}</div>`;
    if (!list.length) {
      mainEl.innerHTML = chips + `<div class="league-box"><p style="margin:0;color:var(--muted);">Hozircha xabarlar yo'q.</p></div>`;
    } else {
      const [top, ...rest] = list;
      mainEl.innerHTML = chips + `
        <article class="hero-news" data-nid="${esc(top.id)}">
          ${top.image ? `<img class="hero-news-img" src="${esc(top.image)}" alt="${esc(top.title)}" />` : ""}
          <div class="hero-news-body"><span class="tag-pill">${esc(top.category || "Yangiliklar")}</span><h2>${esc(top.title)}</h2><div class="meta-row"><span>${esc(top.source || "")} • ${esc(top.time || "")}</span><span>${Number(top.comments || 0)}</span></div></div>
        </article>
      ` + rest.map((n) => `
        <article class="news-item-card" data-nid="${esc(n.id)}">
          ${n.image ? `<img class="news-thumb" src="${esc(n.image)}" alt="${esc(n.title)}" />` : ""}
          <div class="news-item-body"><span class="news-cat-label">${esc(n.category || "Yangiliklar")}</span><h3>${esc(n.title)}</h3><div class="meta-row"><span>${esc(n.source || "")} • ${esc(n.time || "")}</span><span>${Number(n.comments || 0)}</span></div></div>
        </article>
      `).join("");
    }
    mainEl.querySelectorAll("[data-ncat]").forEach((b) => { b.onclick = () => { state.newsCat = b.dataset.ncat; renderHome(); }; });
    mainEl.querySelectorAll("[data-nid]").forEach((c) => { c.onclick = () => { const f = state.feed.news.find((n) => String(n.id) === String(c.dataset.nid)); if (f) openArticle(f); }; });
  }

  function renderLive() {
    setTopBar("page", "Jonli hisoblar", "Har 30 soniyada tekshiriladi");
    const zones = ["Barchasi", "Yevropa", "Osiyo", "Jahon"];
    const chips = `<div class="filter-row">${zones.map((z) => `<button type="button" class="chip ${state.liveZone === z ? "active" : ""}" data-lzone="${esc(z)}">${esc(z)}</button>`).join("")}</div>`;
    const items = state.liveZone === "Barchasi" ? state.feed.liveMatches : state.feed.liveMatches.filter((m) => m.region === state.liveZone);
    const groups = {};
    items.forEach((m) => { (groups[m.league || "Musobaqa"] = groups[m.league || "Musobaqa"] || []).push(m); });
    const keys = Object.keys(groups);
    mainEl.innerHTML = chips + (keys.length ? keys.map((lg) => `
      <div class="league-box"><div class="league-head">${esc(lg)}</div>${groups[lg].map((m) => `
        <div class="match-item">
          <div class="club-col"><span class="club-dot">${esc((m.home || "?")[0])}</span><span>${esc(m.home)}</span></div>
          <div class="score-col"><div class="score-main">${esc(m.score || "0 - 0")}</div><div class="score-sub">${esc(m.minute || "")}</div></div>
          <div class="club-col away"><span>${esc(m.away)}</span><span class="club-dot">${esc((m.away || "?")[0])}</span></div>
        </div>
      `).join("")}</div>
    `).join("") : `<div class="league-box"><p style="margin:0;color:var(--muted);">O'yinlar yo'q.</p></div>`);
    mainEl.querySelectorAll("[data-lzone]").forEach((b) => { b.onclick = () => { state.liveZone = b.dataset.lzone; renderLive(); }; });
  }

  function renderSearch() {
    setTopBar("page", "Qidiruv", "");
    const q = state.searchText.trim().toLowerCase();
    const hits = q ? state.feed.news.filter((n) => `${n.title || ""} ${n.category || ""}`.toLowerCase().includes(q)) : [];
    const pop = ["Real Madrid", "Barcelona", "Champions League", "Premier League", "La Liga"];
    mainEl.innerHTML = `
      <input id="search-box" class="search-field" type="search" placeholder="Klub, futbolchi, musobaqa..." value="${esc(state.searchText)}" />
      ${q ? `<div class="group-label">Natijalar (${hits.length})</div>` + hits.map((n) => `<div class="news-item-card" data-nid="${esc(n.id)}"><div class="news-item-body"><span class="news-cat-label">${esc(n.category || "")}</span><h3>${esc(n.title)}</h3></div></div>`).join("") : ""}
      <div class="group-label">Mashhur qidiruvlar</div>
      ${pop.map((p) => `<button type="button" class="menu-row-btn" data-qpick="${esc(p)}"><span>${esc(p)}</span><span>›</span></button>`).join("")}
    `;
    const inp = document.getElementById("search-box");
    inp.oninput = (e) => { state.searchText = e.target.value; renderSearch(); const ni = document.getElementById("search-box"); ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); };
    mainEl.querySelectorAll("[data-qpick]").forEach((b) => { b.onclick = () => { state.searchText = b.dataset.qpick; renderSearch(); }; });
    mainEl.querySelectorAll("[data-nid]").forEach((c) => { c.onclick = () => { const f = state.feed.news.find((n) => String(n.id) === String(c.dataset.nid)); if (f) openArticle(f); }; });
  }

  function renderAi() {
    setTopBar("page", "AI Yordamchi", "");
    const qs = ["Bugungi o'yinlar qaysilar?", "So'nggi transferlar qanday?", "Turnir jadvalida kim peshqadam?"];
    mainEl.innerHTML = `
      <div class="ai-top"><div class="ai-badge-box">🤖</div><h2>Salom!</h2><p>Futbol ma'lumotlari asosida javob beraman.</p></div>
      <div class="quick-list">${qs.map((q) => `<button type="button" class="quick-btn" data-ask="${esc(q)}">${esc(q)}</button>`).join("")}</div>
      <div class="chat-stream">${state.chatMessages.map((m) => `<div class="bubble ${m.role}">${esc(m.text)}</div>`).join("")}</div>
      <form id="chat-form" class="chat-box"><input id="chat-input" class="chat-input" placeholder="Savolingizni yozing..." /><button class="send-circle" type="submit">➤</button></form>
    `;
    const ask = (txt) => {
      state.chatMessages.push({ role: "user", text: txt });
      const l = txt.toLowerCase();
      let ans = state.feed.news[0] ? `So'nggi xabar: ${state.feed.news[0].title}` : "Ma'lumot kutilmoqda.";
      if (l.includes("o'yin") && state.feed.liveMatches.length) ans = state.feed.liveMatches.map((m) => `${m.home} ${m.score} ${m.away}`).join(" • ");
      else if (l.includes("transfer") && state.feed.transfers.length) ans = state.feed.transfers.map((t) => `${t.player} (${t.from}→${t.to})`).join(" • ");
      else if (l.includes("jadval") && state.feed.standings.length) ans = `Yetakchi: ${state.feed.standings[0].team} (${state.feed.standings[0].pts} ochko)`;
      state.chatMessages.push({ role: "ai", text: ans });
      renderAi();
    };
    mainEl.querySelectorAll("[data-ask]").forEach((b) => { b.onclick = () => ask(b.dataset.ask); });
    document.getElementById("chat-form").onsubmit = (e) => { e.preventDefault(); const v = document.getElementById("chat-input").value.trim(); if (v) ask(v); };
  }

  function renderMenu() {
    if (state.menuPage === "transfers") {
      setTopBar("page", "Transferlar", "");
      const types = ["Barchasi", "Tasdiqlangan", "Mish-mishlar"];
      const list = state.transferType === "Barchasi" ? state.feed.transfers : state.feed.transfers.filter((t) => t.status === state.transferType);
      mainEl.innerHTML = `<button type="button" class="chip" id="back-m" style="margin-bottom:12px;">← Menyu</button><div class="filter-row">${types.map((t) => `<button type="button" class="chip ${state.transferType === t ? "active" : ""}" data-tt="${esc(t)}">${esc(t)}</button>`).join("")}</div>` +
        (list.length ? list.map((t) => `<div class="transfer-card"><div class="player-avatar">${esc((t.player || "F")[0])}</div><div class="transfer-info"><p class="transfer-name">${esc(t.player)}</p><div class="transfer-move">${esc(t.from)} → ${esc(t.to)}</div><div class="transfer-time">${esc(t.time || "")}</div></div><span class="transfer-badge">${esc(t.status || "")}</span></div>`).join("") : `<div class="league-box"><p style="margin:0;color:var(--muted);">Transferlar yo'q.</p></div>`);
      document.getElementById("back-m").onclick = () => { state.menuPage = "root"; renderMenu(); };
      mainEl.querySelectorAll("[data-tt]").forEach((b) => { b.onclick = () => { state.transferType = b.dataset.tt; renderMenu(); }; });
      return;
    }
    if (state.menuPage === "standings") {
      setTopBar("page", "Jadval", "");
      mainEl.innerHTML = `<button type="button" class="chip" id="back-m" style="margin-bottom:12px;">← Menyu</button><div class="table-card">${state.feed.standings.length ? `<table class="standings-tbl"><thead><tr><th>#</th><th>Klub</th><th>O'</th><th>G'</th><th>D</th><th>M</th><th>O</th></tr></thead><tbody>${state.feed.standings.map((r, i) => `<tr><td>${i + 1}</td><td><strong>${esc(r.team)}</strong></td><td>${esc(r.p)}</td><td>${esc(r.w)}</td><td>${esc(r.d)}</td><td>${esc(r.l)}</td><td><strong style="color:var(--green);">${esc(r.pts)}</strong></td></tr>`).join("")}</tbody></table>` : `<p style="margin:0;color:var(--muted);">Jadval yo'q.</p>`}</div>`;
      document.getElementById("back-m").onclick = () => { state.menuPage = "root"; renderMenu(); };
      return;
    }
    setTopBar("page", "Menyu", "");
    mainEl.innerHTML = `
      <button type="button" class="menu-row-btn" data-mp="transfers"><span>⇄ Transferlar</span><span>›</span></button>
      <button type="button" class="menu-row-btn" data-mp="standings"><span>📊 Jadval</span><span>›</span></button>
      <div class="about-panel"><div class="club-dot" style="width:42px;height:42px;font-size:16px;">⚽</div><div><div style="font-weight:800;">FOOT NEWS AI</div><div style="font-size:12px;color:var(--muted);">v1.0.0</div></div></div>
    `;
    mainEl.querySelectorAll("[data-mp]").forEach((b) => { b.onclick = () => { state.menuPage = b.dataset.mp; renderMenu(); }; });
  }

  function renderCurrent() {
    ({ home: renderHome, live: renderLive, search: renderSearch, ai: renderAi, menu: renderMenu }[state.tab] || renderHome)();
  }

  async function pullFeed() {
    if (document.hidden) return;
    try {
      const res = await fetch("./news.json?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) return;
      const raw = await res.text();
      if (raw === state.lastRawJson) return;
      state.lastRawJson = raw;
      const p = JSON.parse(raw);
      state.feed = {
        news: Array.isArray(p) ? p : (p.news || []),
        liveMatches: p.liveMatches || [],
        transfers: p.transfers || [],
        competitions: p.competitions || [],
        standings: p.standings || [],
        stats: p.stats || []
      };
      renderCurrent();
    } catch (_) {}
  }

  renderCurrent();
  pullFeed();
  setInterval(pullFeed, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pullFeed(); });
});
