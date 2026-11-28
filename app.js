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
    tab: "home",
    menuPage: "root",
    newsCat: "Barchasi",
    liveZone: "Barchasi",
    transferType: "Barchasi",
    leagueZone: "Barchasi",
    searchText: "",
    activeArticle: null,
    savedIds: [],
    lastRawJson: "",
    chatMessages: [],
    feed: {
      news: [],
      liveMatches: [],
      transfers: [],
      competitions: [],
      standings: [],
      stats: []
    }
  };

  setTimeout(() => {
    splashEl.classList.add("hide");
    setTimeout(() => splashEl.classList.add("hidden"), 350);
  }, 850);

  function escapeText(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setTopBar(mode, title, subtitle) {
    headerRightEl.innerHTML = "";
    if (mode === "brand") {
      headerLeftEl.innerHTML = `
        <div>
          <div class="brand-logo">FOOT <span>NEWS</span> <em>AI</em></div>
          <p class="sync-caption">${escapeText(subtitle || "Avto-yangilanish faol")}</p>
        </div>
      `;
      const sBtn = document.createElement("button");
      sBtn.type = "button";
      sBtn.className = "icon-btn";
      sBtn.setAttribute("aria-label", "Qidiruv");
      sBtn.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2" stroke-linecap="round"/></svg>`;
      sBtn.addEventListener("click", () => openTab("search"));
      headerRightEl.appendChild(sBtn);
    } else {
      headerLeftEl.innerHTML = `
        <div>
          <h1 class="screen-title">${escapeText(title)}</h1>
          ${subtitle ? `<p class="sync-caption">${escapeText(subtitle)}</p>` : ""}
        </div>
      `;
    }
  }

  function openArticle(item) {
    state.activeArticle = item;
    const isSaved = state.savedIds.includes(String(item.id));
    bookmarkArticleBtn.classList.toggle("saved", isSaved);

    articleContentEl.innerHTML = `
      ${item.image ? `<img class="article-hero-img" src="${escapeText(item.image)}" alt="${escapeText(item.title)}" />` : ""}
      <span class="tag-pill">${escapeText(item.category || "Yangiliklar")}</span>
      <h1>${escapeText(item.title)}</h1>
      <div class="meta-row" style="margin-bottom:14px;">
        <span>${escapeText(item.source || "FOOT NEWS AI")} • ${escapeText(item.time || "")}</span>
        <span>${Number(item.comments || 0)} izoh</span>
      </div>
      <div class="article-text">${escapeText(item.body || item.summary || "")}</div>
      ${item.quote ? `<div class="article-quote-box">“${escapeText(item.quote)}”</div>` : ""}
      ${item.url ? `<a class="source-btn" href="${escapeText(item.url)}" target="_blank" rel="noopener">To'liq maqolani o'qish</a>` : ""}
    `;

    articleScreenEl.classList.remove("hidden");
    articleScreenEl.scrollTop = 0;
  }

  closeArticleBtn.addEventListener("click", () => {
    articleScreenEl.classList.add("hidden");
  });

  bookmarkArticleBtn.addEventListener("click", () => {
    if (!state.activeArticle) return;
    const idStr = String(state.activeArticle.id);
    if (state.savedIds.includes(idStr)) {
      state.savedIds = state.savedIds.filter((x) => x !== idStr);
      bookmarkArticleBtn.classList.remove("saved");
    } else {
      state.savedIds.push(idStr);
      bookmarkArticleBtn.classList.add("saved");
    }
  });

  function openTab(tabName) {
    state.tab = tabName;
    state.menuPage = "root";
    articleScreenEl.classList.add("hidden");
    navButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
    renderCurrent();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => openTab(btn.dataset.tab));
  });

  function renderHome() {
    setTopBar("brand", "", "Avto-yangilanish faol • Rost ma'lumot");
    const cats = ["Barchasi", "Yangiliklar", "Transferlar", "Musobaqalar"];
    const list = state.newsCat === "Barchasi"
      ? state.feed.news
      : state.feed.news.filter((n) => n.category === state.newsCat);

    const chips = `
      <div class="filter-row">
        ${cats.map((c) => `<button type="button" class="chip ${state.newsCat === c ? "active" : ""}" data-ncat="${escapeText(c)}">${escapeText(c)}</button>`).join("")}
      </div>
    `;

    if (!list.length) {
      mainEl.innerHTML = chips + `<div class="league-box"><p style="margin:0;color:var(--muted);">Hozircha bu bo'limda xabarlar yo'q.</p></div>`;
      bindNewsEvents();
      return;
    }

    const [topItem, ...others] = list;
    const heroHtml = `
      <article class="hero-news" data-nid="${escapeText(topItem.id)}">
        ${topItem.image ? `<img class="hero-news-img" src="${escapeText(topItem.image)}" alt="${escapeText(topItem.title)}" />` : ""}
        <div class="hero-news-body">
          <span class="tag-pill">${escapeText(topItem.category || "Yangiliklar")}</span>
          <h2>${escapeText(topItem.title)}</h2>
          <div class="meta-row">
            <span>${escapeText(topItem.source || "")} • ${escapeText(topItem.time || "")}</span>
            <span>${Number(topItem.comments || 0)}</span>
          </div>
        </div>
      </article>
    `;

    const restHtml = others.map((item) => `
      <article class="news-item-card" data-nid="${escapeText(item.id)}">
        ${item.image ? `<img class="news-thumb" src="${escapeText(item.image)}" alt="${escapeText(item.title)}" />` : ""}
        <div class="news-item-body">
          <span class="news-cat-label">${escapeText(item.category || "Yangiliklar")}</span>
          <h3>${escapeText(item.title)}</h3>
          <div class="meta-row">
            <span>${escapeText(item.source || "")} • ${escapeText(item.time || "")}</span>
            <span>${Number(item.comments || 0)}</span>
          </div>
        </div>
      </article>
    `).join("");

    mainEl.innerHTML = chips + heroHtml + restHtml;
    bindNewsEvents();
  }

  function bindNewsEvents() {
    mainEl.querySelectorAll("[data-ncat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.newsCat = btn.dataset.ncat;
        renderHome();
      });
    });

    mainEl.querySelectorAll("[data-nid]").forEach((card) => {
      card.addEventListener("click", () => {
        const found = state.feed.news.find((n) => String(n.id) === String(card.dataset.nid));
        if (found) openArticle(found);
      });
    });
  }

  function renderLive() {
    setTopBar("page", "Jonli hisoblar", "Har 30 soniyada tekshiriladi");
    const zones = ["Barchasi", "Yevropa", "Osiyo", "Jahon"];
    const chips = `
      <div class="filter-row">
        ${zones.map((z) => `<button type="button" class="chip ${state.liveZone === z ? "active" : ""}" data-lzone="${escapeText(z)}">${escapeText(z)}</button>`).join("")}
      </div>
    `;

    const items = state.liveZone === "Barchasi"
      ? state.feed.liveMatches
      : state.feed.liveMatches.filter((m) => m.region === state.liveZone);

    const groups = {};
    items.forEach((m) => {
      const key = m.league || "Musobaqa";
      groups[key] = groups[key] || [];
      groups[key].push(m);
    });

    const todayLabel = new Date().toLocaleDateString("uz-UZ", { day: "numeric", month: "long" });

    const bodyHtml = Object.keys(groups).length
      ? `<div class="date-caption">Bugun, ${escapeText(todayLabel)}</div>` + Object.entries(groups).map(([league, matches]) => `
        <div class="league-box">
          <div class="league-head">${escapeText(league)}</div>
          ${matches.map((m) => `
            <div class="match-item">
              <div class="club-col">
                <span class="club-dot">${escapeText((m.home || "?").slice(0, 1))}</span>
                <span>${escapeText(m.home)}</span>
              </div>
              <div class="score-col">
                <div class="score-main">${escapeText(m.score || "0 - 0")}</div>
                <div class="score-sub">${escapeText(m.minute || "")}</div>
              </div>
              <div class="club-col away">
                <span>${escapeText(m.away)}</span>
                <span class="club-dot">${escapeText((m.away || "?").slice(0, 1))}</span>
              </div>
            </div>
          `).join("")}
        </div>
      `).join("")
      : `<div class="league-box"><p style="margin:0;color:var(--muted);">Tanlangan yo'nalish bo'yicha o'yinlar yo'q.</p></div>`;

    mainEl.innerHTML = chips + bodyHtml;
    mainEl.querySelectorAll("[data-lzone]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.liveZone = btn.dataset.lzone;
        renderLive();
      });
    });
  }

  function renderSearch() {
    setTopBar("page", "Qidiruv", "");
    const popular = ["Real Madrid", "Barcelona", "Champions League", "Premier League", "La Liga"];
    const leagues = ["La Liga", "Premier League", "Champions League", "Serie A", "Bundesliga"];
    const q = state.searchText.trim().toLowerCase();

    const hits = q
      ? state.feed.news.filter((n) => `${n.title || ""} ${n.summary || ""} ${n.category || ""}`.toLowerCase().includes(q))
      : [];

    mainEl.innerHTML = `
      <input id="search-box" class="search-field" type="search" placeholder="Klub, futbolchi, musobaqa..." value="${escapeText(state.searchText)}" />
      ${q ? `
        <div class="group-label">Qidiruv natijalari (${hits.length})</div>
        ${hits.length ? hits.map((n) => `
          <div class="news-item-card" data-nid="${escapeText(n.id)}">
            <div class="news-item-body">
              <span class="news-cat-label">${escapeText(n.category || "Yangilik")}</span>
              <h3>${escapeText(n.title)}</h3>
            </div>
          </div>
        `).join("") : `<div class="league-box"><p style="margin:0;color:var(--muted);">"${escapeText(state.searchText)}" bo'yicha natija topilmadi.</p></div>`}
      ` : ""}
      <div class="group-label">Mashhur qidiruvlar</div>
      ${popular.map((p) => `<button type="button" class="menu-row-btn" data-qpick="${escapeText(p)}"><span>${escapeText(p)}</span><span>›</span></button>`).join("")}
      <div class="group-label">Musobaqalar</div>
      ${leagues.map((l) => `<button type="button" class="menu-row-btn" data-qpick="${escapeText(l)}"><span>${escapeText(l)}</span><span>›</span></button>`).join("")}
    `;

    const inputEl = document.getElementById("search-box");
    inputEl.addEventListener("input", (e) => {
      state.searchText = e.target.value;
      renderSearch();
      const nextInput = document.getElementById("search-box");
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
      }
    });

    mainEl.querySelectorAll("[data-qpick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.searchText = btn.dataset.qpick;
        renderSearch();
      });
    });

    mainEl.querySelectorAll("[data-nid]").forEach((card) => {
      card.addEventListener("click", () => {
        const found = state.feed.news.find((n) => String(n.id) === String(card.dataset.nid));
        if (found) openArticle(found);
      });
    });
  }

  function renderAi() {
    setTopBar("page", "AI Yordamchi", "");
    const starterQuestions = [
      "Bugungi o'yinlar qaysilar?",
      "Eng so'nggi transferlar qanday?",
      "Turnir jadvalida kim peshqadam?",
      "So'nggi futbol yangiligi nima?"
    ];

    mainEl.innerHTML = `
      <div class="ai-top">
        <div class="ai-badge-box">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="6" y="7" width="12" height="11" rx="4" />
            <path d="M12 3v4M9 12h.01M15 12h.01" stroke-linecap="round" />
          </svg>
        </div>
        <h2>Salom!</h2>
        <p>Futbol haqidagi savollaringizga mavjud ma'lumotlar asosida javob beraman.</p>
      </div>
      <div class="quick-list">
        ${starterQuestions.map((q) => `<button type="button" class="quick-btn" data-ask="${escapeText(q)}">${escapeText(q)}</button>`).join("")}
      </div>
      <div id="chat-stream" class="chat-stream">
        ${state.chatMessages.map((m) => `<div class="bubble ${m.role}">${escapeText(m.text)}</div>`).join("")}
      </div>
      <form id="chat-form" class="chat-box">
        <input id="chat-input" class="chat-input" type="text" placeholder="Savolingizni yozing..." autocomplete="off" />
        <button class="send-circle" type="submit" aria-label="Yuborish">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </form>
    `;

    function replyTo(text) {
      state.chatMessages.push({ role: "user", text });
      const low = text.toLowerCase();
      let ans = "";

      if (low.includes("o'yin") || low.includes("hisob") || low.includes("jonli")) {
        const list = state.feed.liveMatches.slice(0, 4).map((m) => `${m.home} ${m.score} ${m.away} (${m.minute})`).join(" • ");
        ans = list ? `Jonli/bugungi o'yinlar: ${list}` : "Hozircha o'yinlar ro'yxati bo'sh.";
      } else if (low.includes("transfer")) {
        const list = state.feed.transfers.slice(0, 4).map((t) => `${t.player} (${t.from} -> ${t.to}, ${t.status})`).join(" • ");
        ans = list ? `Transfer xabarlari: ${list}` : "Hozircha transfer ma'lumotlari kiritilmagan.";
      } else if (low.includes("jadval") || low.includes("peshqadam") || low.includes("o'rin")) {
        const top = state.feed.standings[0];
        ans = top ? `Jadval yetakchisi: ${top.team} — ${top.pts} ochko.` : "Turnir jadvali ma'lumotlari yangilanmoqda.";
      } else {
        const firstNews = state.feed.news[0];
        ans = firstNews ? `So'nggi xabar: "${firstNews.title}" (${firstNews.source || "FOOT NEWS AI"}).` : "Yangiliklar bazasi yangilanmoqda.";
      }

      state.chatMessages.push({ role: "ai", text: ans });
      renderAi();
    }

    mainEl.querySelectorAll("[data-ask]").forEach((btn) => {
      btn.addEventListener("click", () => replyTo(btn.dataset.ask));
    });

    document.getElementById("chat-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = document.getElementById("chat-input");
      const val = inp.value.trim();
      if (!val) return;
      replyTo(val);
    });
  }

  function renderMenu() {
    if (state.menuPage === "transfers") {
      setTopBar("page", "Transferlar", "");
      const types = ["Barchasi", "Tasdiqlangan", "Mish-mishlar"];
      const list = state.transferType === "Barchasi"
        ? state.feed.transfers
        : state.feed.transfers.filter((t) => t.status === state.transferType);

      mainEl.innerHTML = `
        <button type="button" class="chip" id="btn-back-menu" style="margin-bottom:12px;">← Menyu</button>
        <div class="filter-row">
          ${types.map((t) => `<button type="button" class="chip ${state.transferType === t ? "active" : ""}" data-ttype="${escapeText(t)}">${escapeText(t)}</button>`).join("")}
        </div>
        ${list.length ? list.map((t) => `
          <div class="transfer-card">
            ${t.image ? `<img class="player-avatar" src="${escapeText(t.image)}" alt="${escapeText(t.player)}" />` : `<div class="player-avatar" style="display:grid;place-items:center;font-weight:800;color:var(--green);">${escapeText((t.player || "F").slice(0, 1))}</div>`}
            <div class="transfer-info">
              <p class="transfer-name">${escapeText(t.player)}</p>
              <div class="transfer-move">${escapeText(t.from)} → ${escapeText(t.to)}</div>
              <div class="transfer-time">${escapeText(t.time || "")}</div>
            </div>
            <span class="transfer-badge">${escapeText(t.status || "Yangilik")}</span>
          </div>
        `).join("") : `<div class="league-box"><p style="margin:0;color:var(--muted);">Transferlar hali kiritilmagan.</p></div>`}
      `;

      document.getElementById("btn-back-menu").addEventListener("click", () => {
        state.menuPage = "root";
        renderMenu();
      });
      mainEl.querySelectorAll("[data-ttype]").forEach((b) => {
        b.addEventListener("click", () => {
          state.transferType = b.dataset.ttype;
          renderMenu();
        });
      });
      return;
    }

    if (state.menuPage === "competitions") {
      setTopBar("page", "Musobaqalar", "");
      const zones = ["Barchasi", "Yevropa", "Milliy"];
      const list = state.leagueZone === "Barchasi"
        ? state.feed.competitions
        : state.feed.competitions.filter((c) => c.zone === state.leagueZone);

      mainEl.innerHTML = `
        <button type="button" class="chip" id="btn-back-menu" style="margin-bottom:12px;">← Menyu</button>
        <div class="filter-row">
          ${zones.map((z) => `<button type="button" class="chip ${state.leagueZone === z ? "active" : ""}" data-lzf="${escapeText(z)}">${escapeText(z)}</button>`).join("")}
        </div>
        ${list.length ? list.map((c) => `
          <div class="menu-row-btn" style="cursor:default;">
            <div>
              <div>${escapeText(c.name)}</div>
              <div style="font-size:12px;color:var(--muted);margin-top:2px;">${escapeText(c.region || "")}</div>
            </div>
            <span style="color:var(--muted);">›</span>
          </div>
        `).join("") : `<div class="league-box"><p style="margin:0;color:var(--muted);">Musobaqalar ro'yxati bo'sh.</p></div>`}
      `;

      document.getElementById("btn-back-menu").addEventListener("click", () => {
        state.menuPage = "root";
        renderMenu();
      });
      mainEl.querySelectorAll("[data-lzf]").forEach((b) => {
        b.addEventListener("click", () => {
          state.leagueZone = b.dataset.lzf;
          renderMenu();
        });
      });
      return;
    }

    if (state.menuPage === "standings") {
      setTopBar("page", "Jadval", "");
      mainEl.innerHTML = `
        <button type="button" class="chip" id="btn-back-menu" style="margin-bottom:12px;">← Menyu</button>
        <div class="table-card">
          ${state.feed.standings.length ? `
            <table class="standings-tbl">
              <thead>
                <tr><th>#</th><th>Klub</th><th>O'</th><th>G'</th><th>D</th><th>M</th><th>O</th></tr>
              </thead>
              <tbody>
                ${state.feed.standings.map((row, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    <td><strong>${escapeText(row.team)}</strong></td>
                    <td>${escapeText(row.p)}</td>
                    <td>${escapeText(row.w)}</td>
                    <td>${escapeText(row.d)}</td>
                    <td>${escapeText(row.l)}</td>
                    <td><strong style="color:var(--green);">${escapeText(row.pts)}</strong></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          ` : `<p style="margin:0;color:var(--muted);">Jadval ma'lumotlari hali kiritilmagan.</p>`}
        </div>
      `;

      document.getElementById("btn-back-menu").addEventListener("click", () => {
        state.menuPage = "root";
        renderMenu();
      });
      return;
    }

    if (state.menuPage === "stats") {
      setTopBar("page", "Statistika", "");
      mainEl.innerHTML = `
        <button type="button" class="chip" id="btn-back-menu" style="margin-bottom:12px;">← Menyu</button>
        ${state.feed.stats.length ? state.feed.stats.map((s) => `
          <div class="menu-row-btn" style="cursor:default;">
            <div>
              <div>${escapeText(s.player)}</div>
              <div style="font-size:12px;color:var(--muted);">${escapeText(s.team || "")}</div>
            </div>
            <strong style="color:var(--green);">${escapeText(s.value || "")}</strong>
          </div>
        `).join("") : `<div class="league-box"><p style="margin:0;color:var(--muted);">Statistika ma'lumotlari kiritilmagan.</p></div>`}
      `;

      document.getElementById("btn-back-menu").addEventListener("click", () => {
        state.menuPage = "root";
        renderMenu();
      });
      return;
    }

    setTopBar("page", "Menyu", "");
    mainEl.innerHTML = `
      <button type="button" class="menu-row-btn" data-mp="transfers">
        <span class="menu-row-left">⇄ Transferlar</span>
        <span>›</span>
      </button>
      <button type="button" class="menu-row-btn" data-mp="competitions">
        <span class="menu-row-left">🏆 Musobaqalar</span>
        <span>›</span>
      </button>
      <button type="button" class="menu-row-btn" data-mp="standings">
        <span class="menu-row-left">📊 Jadval</span>
        <span>›</span>
      </button>
      <button type="button" class="menu-row-btn" data-mp="stats">
        <span class="menu-row-left">📈 Statistika</span>
        <span>›</span>
      </button>
      <div class="about-panel">
        <div class="club-dot" style="width:42px;height:42px;font-size:16px;">⚽</div>
        <div>
          <div style="font-weight:800;font-size:15px;">FOOT NEWS AI</div>
          <div style="font-size:12px;color:var(--muted);">Futbol yangiliklari. Sun'iy intellekt bilan.</div>
          <div style="font-size:11px;color:var(--green);margin-top:2px;">v1.0.0</div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll("[data-mp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.menuPage = btn.dataset.mp;
        renderMenu();
      });
    });
  }

  function renderCurrent() {
    if (state.tab === "home") renderHome();
    else if (state.tab === "live") renderLive();
    else if (state.tab === "search") renderSearch();
    else if (state.tab === "ai") renderAi();
    else if (state.tab === "menu") renderMenu();
  }

  async function pullFeed() {
    if (document.hidden) return;
    try {
      const response = await fetch("./news.json?t=" + Date.now(), { cache: "no-store" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const raw = await response.text();
      if (raw === state.lastRawJson) return;

      state.lastRawJson = raw;
      const parsed = JSON.parse(raw);

      if (Array.isArray(parsed)) {
        state.feed.news = parsed;
      } else {
        state.feed.news = Array.isArray(parsed.news) ? parsed.news : [];
        state.feed.liveMatches = Array.isArray(parsed.liveMatches) ? parsed.liveMatches : [];
        state.feed.transfers = Array.isArray(parsed.transfers) ? parsed.transfers : [];
        state.feed.competitions = Array.isArray(parsed.competitions) ? parsed.competitions : [];
        state.feed.standings = Array.isArray(parsed.standings) ? parsed.standings : [];
        state.feed.stats = Array.isArray(parsed.stats) ? parsed.stats : [];
      }

      renderCurrent();
      const clock = new Date().toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" });
      const cap = mainEl.parentElement.querySelector(".sync-caption");
      if (cap) cap.textContent = `Yangilandi: ${clock} • Avto-rejim`;
    } catch (_) {
      const cap = mainEl.parentElement.querySelector(".sync-caption");
      if (cap) cap.textContent = "Ma'lumot ulanmoqda...";
    }
  }

  renderCurrent();
  pullFeed();
  setInterval(pullFeed, 30000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) pullFeed();
  });
});
