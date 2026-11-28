document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("news-container");
  if (!container) return;

  fetch("./news.json?v=" + Date.now())
    .then((res) => {
      if (!res.ok) {
        throw new Error("HTTP " + res.status);
      }
      return res.json();
    })
    .then((data) => {
      const items = Array.isArray(data) ? data : (data.news || []);
      if (items.length === 0) {
        container.innerHTML = "<p>Hozircha yangiliklar yo'q.</p>";
        return;
      }

      container.innerHTML = items
        .map((item) => {
          const title = item.title || "Yangilik";
          const summary = item.summary || item.content ||  "";
          return (
            '<article class="news-card">' +
              "<h2>" + title + "</h2>" +
              "<p>" + summary + "</p>" +
            "</article>"
          );
        })
        .join("");
    })
    .catch((err) => {
      container.innerHTML = "<p>Xatolik: " + err.message + "</p>";
    });
});
