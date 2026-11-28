document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("news-container");
  const filterButtons = document.querySelectorAll("#filters button");
  if (!container) return;

  let allNews = [];

  function renderNews(list) {
    if (!list.length) {
      container.innerHTML = "<p>Bu bo'limda yangiliklar yo'q.</p>";
      return;
    }

    container.innerHTML = list
      .map((item) => {
        const title = item.title || "Yangilik";
        const summary = item.summary || item.content || "";
        const meta = [item.category, item.date].filter(Boolean).join(" • ");
        const img = item.image
          ? '<img src="' + item.image + '" alt="' + title + '" />'
          : "";

        return (
          '<article class="news-card">' +
            img +
            (meta ? '<div class="news-meta">' + meta + "</div>" : "") +
            "<h2>" + title + "</h2>" +
            "<p>" + summary + "</p>" +
          "</article>"
        );
      })
      .join("");
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-category");
      if (!selected || selected === "all") {
        renderNews(allNews);
      } else {
        const filtered = allNews.filter((item) => item.category === selected);
        renderNews(filtered);
      }
    });
  });

  fetch("./news.json?v=" + Date.now())
    .then((res) => {
      if (!res.ok) {
        throw new Error("HTTP " + res.status);
      }
      return res.json();
    })
    .then((data) => {
      allNews = Array.isArray(data) ? data : (data.news || []);
      renderNews(allNews);
    })
    .catch((err) => {
      container.innerHTML = "<p>Xatolik: " + err.message + "</p>";
    });
});
