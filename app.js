const regionsEl = document.getElementById("regions");
const cardsEl = document.getElementById("cards");
const statusEl = document.getElementById("status");
let data = { regions: [], places: [] };

// 장소가 아직 없는 지역도 지도를 옮길 수 있게 지역 중심 위치를 둡니다
const REGION_CENTER = {
  서울: [37.5665, 126.978],
  부산: [35.1796, 129.0756],
  강릉: [37.7519, 128.8761],
  제주도: [33.38, 126.55],
};

// 버튼에 보이는 이름 (places.json의 지역 이름은 바꾸지 않습니다)
const REGION_LABEL = { 천안: "천안 ⭐" };

const map = L.map("map").setView([36.3, 127.8], 7);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18,
  attribution: "&copy; OpenStreetMap",
}).addTo(map);
const markerLayer = L.layerGroup().addTo(map);
// 무지개 7색 중 몇 번째 색인지 (0~6 → c1~c7)
const rainbow = (i) => `c${(i % 7) + 1}`;
const pinIcon = (active, i) =>
  L.divIcon({
    className: "",
    html: `<div class="pin ${rainbow(i)}${active ? " active" : ""}"></div>`,
    iconSize: [18, 18],
  });

let entries = []; // { place, card, marker }

function select(entry) {
  for (const e of entries) {
    const on = e === entry;
    e.card.classList.toggle("active", on);
    e.marker.setIcon(pinIcon(on, e.index));
  }
  map.setView(entry.marker.getLatLng(), Math.max(map.getZoom(), 13));
  entry.marker.openPopup();
}

function showRegion(region) {
  regionsEl.querySelectorAll("button").forEach((b) => {
    b.classList.toggle("active", b.dataset.region === region);
  });
  // 지도 테두리 등이 고른 지역의 색을 따라가게 합니다
  const ri = data.regions.indexOf(region);
  document.documentElement.style.setProperty("--region", `var(--c${(ri % 7) + 1})`);
  const places = data.places.filter((p) => p.region === region);
  cardsEl.innerHTML = "";
  markerLayer.clearLayers();
  entries = [];

  if (!places.length) {
    statusEl.textContent = "";
    cardsEl.innerHTML = `<div class="empty">${region} 장소는 아직 준비 중이에요.</div>`;
    map.setView(REGION_CENTER[region] || [36.3, 127.8], 10);
    return;
  }
  statusEl.textContent = `${region}에서 갈 만한 곳 ${places.length}곳 · 카드를 누르면 지도에서 보여 드려요`;

  for (const [index, p] of places.entries()) {
    const card = document.createElement("article");
    card.className = `card ${rainbow(index)}`;
    card.innerHTML = `
      <img class="thumb" alt="" loading="lazy">
      <div class="card-top"><span class="kind"></span><h2></h2></div>
      <div class="card-body"><p></p><a target="_blank" rel="noopener">자세히 보기 →</a></div>`;
    const thumb = card.querySelector(".thumb");
    if (p.image) {
      thumb.src = p.image;
      thumb.addEventListener("error", () => thumb.remove()); // 그림이 안 열려도 카드는 그대로
    } else {
      thumb.remove();
    }
    card.querySelector(".kind").textContent = p.kind;
    card.querySelector("h2").textContent = p.name;
    card.querySelector("p").textContent = p.desc;
    const link = card.querySelector("a");
    link.href = p.source;
    link.addEventListener("click", (ev) => ev.stopPropagation());
    cardsEl.appendChild(card);

    const marker = L.marker([p.lat, p.lng], { icon: pinIcon(false, index), title: p.name }).addTo(markerLayer);
    const popup = document.createElement("div");
    popup.innerHTML = "<b></b><br><span></span>";
    popup.querySelector("b").textContent = p.name;
    popup.querySelector("span").textContent = p.desc;
    marker.bindPopup(popup);

    const entry = { place: p, card, marker, index };
    entries.push(entry);
    card.addEventListener("click", () => select(entry));
    marker.on("click", () => {
      select(entry);
      card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }
  map.fitBounds(L.latLngBounds(places.map((p) => [p.lat, p.lng])), { padding: [40, 40] });
}

fetch("data/places.json")
  .then((res) => res.json())
  .then((json) => {
    data = json;
    for (const [i, region] of data.regions.entries()) {
      const btn = document.createElement("button");
      btn.className = rainbow(i); // 무지개 색 번호
      btn.dataset.region = region; // 데이터의 지역 이름은 그대로 두고
      btn.textContent = REGION_LABEL[region] || region; // 화면에 보이는 글자만 바꿉니다
      btn.addEventListener("click", () => showRegion(region));
      regionsEl.appendChild(btn);
    }
    showRegion(data.regions[0]);
  })
  .catch(() => {
    statusEl.textContent = "장소 데이터를 불러오지 못했어요.";
  });
