const regionsEl = document.getElementById("regions");
const cardsEl = document.getElementById("cards");
const statusEl = document.getElementById("status");
let data = { regions: [], places: [] };

function showRegion(region) {
  regionsEl.querySelectorAll("button").forEach((b) => {
    b.classList.toggle("active", b.textContent === region);
  });
  const places = data.places.filter((p) => p.region === region);
  cardsEl.innerHTML = "";
  statusEl.textContent = places.length
    ? `${region}에서 갈 만한 곳 ${places.length}곳`
    : `${region} 장소는 아직 준비 중이에요.`;

  for (const p of places) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <span class="kind"></span>
      <h2></h2>
      <p></p>
      <a target="_blank" rel="noopener">자세히 보기 →</a>`;
    card.querySelector(".kind").textContent = p.kind;
    card.querySelector("h2").textContent = p.name;
    card.querySelector("p").textContent = p.desc;
    card.querySelector("a").href = p.source;
    cardsEl.appendChild(card);
  }
}

fetch("data/places.json")
  .then((res) => res.json())
  .then((json) => {
    data = json;
    for (const region of data.regions) {
      const btn = document.createElement("button");
      btn.textContent = region;
      btn.addEventListener("click", () => showRegion(region));
      regionsEl.appendChild(btn);
    }
    statusEl.textContent = "가고 싶은 지역을 골라 보세요.";
  })
  .catch(() => {
    statusEl.textContent = "장소 데이터를 불러오지 못했어요.";
  });
