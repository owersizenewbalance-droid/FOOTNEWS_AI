mainEl.innerHTML = 
      <button class="list-item-btn" data-go="transfers"><span>⇄ Transferlar</span><span>›</span></button>
      <button class="list-item-btn" data-go="competitions"><span>🏆 Musobaqalar</span><span>›</span></button>
      <button class="list-item-btn" data-go="standings"><span>📊 Jadval</span><span>›</span></button>
      <div class="card" style="margin-top:16px;">
        <div class="tag-muted">Ilova haqida</div>
        <h3 style="margin:6px 0 4px;">FOOT NEWS AI</h3>
        <p style="margin:0; color:var(--muted); font-size:13px;">Futbol yangiliklari. Sun'iy intellekt bilan. v1.0.0</p>
      </div>
    ;

    mainEl.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.menuSubView = btn.dataset.go;
        renderMenu();
      });
    });
  }

  function render() {
    if (state.tab === "home") renderHome();
    else if (state.tab === "live") renderLive();
    else if (state.tab === "search") renderSearch();
    else if (state.tab === "ai") renderAi();
    else if (state.tab === "menu") renderMenu();
  }

  async function syncData() {
    if (document.hidden) return;
    try {
      const res = await fetch("./news.json?v=" + Date.now());
      if (!res.ok) throw new Error("HTTP " + res.status);
      const rawText = await res.text();
      if (rawText === state.lastHash) return;

      state.lastHash = rawText;
      const parsed = JSON.parse(rawText);

      if (Array.isArray(parsed)) {
        state.data.news = parsed;
      } else {
        state.data.news = parsed.news || [];
        state.data.liveMatches = parsed.liveMatches || [];
        state.data.transfers = parsed.transfers || [];
        state.data.competitions = parsed.competitions || [];
        state.data.standings = parsed.standings || [];
      }

      const nowTime = new Date().toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" });
      headerSubEl.textContent = `Yangilandi: ${nowTime} • Avto-rejim`;
      render();
    } catch (err) {
      headerSubEl.textContent = "Tarmoq tekshirilmoqda...";
    }
  }

  syncData();
  setInterval(syncData, 30000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncData();
  });
});
