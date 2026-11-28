fetch("news.json")
  .then((res) => {
    if (!res.ok) throw new Error("news.json topilmadi");
    return res.json();
  })
  .then((data) => {
    const container = document.getElementById("news-container");
    const items = Array.isArray(data) ? data : data.news || [];
    if (!items.length) {
      container.innerHTML = "<p>Hozircha yangiliklar yo'q.</p>";
      return;
    }
    container.innerHTML = items
      .map(
        (item) => 
        <article class="news-card">
          <h2>${item.title || "Yangilik"}</h2>
          <p>${item.summary || item.content || ""}</p>
        </article>
      
      )
      .join("");
  })
  .catch(() => {
    const container = document.getElementById("news-container");
    container.innerHTML =
      "<p>Yangiliklarni yuklashda xato yuz berdi.</p>";
  });
