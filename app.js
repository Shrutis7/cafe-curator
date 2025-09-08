// Initialize map
const map = L.map("map").setView([20.5937, 78.9629], 5); // India default

// Add OpenStreetMap tile layer
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Custom icons
const userIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/64/64113.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32]
});

const cafeIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/685/685352.png",
  iconSize: [28, 28],
  iconAnchor: [14, 28]
});

// Elements
const findBtn = document.getElementById("findBtn");
const statusEl = document.getElementById("status");
const cafeList = document.getElementById("cafes");

findBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    statusEl.textContent = "Geolocation is not supported.";
    return;
  }

  statusEl.textContent = "Locating...";
  navigator.geolocation.getCurrentPosition(success, error);
});

function success(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;

  map.setView([lat, lon], 15);
  L.marker([lat, lon], { icon: userIcon }).addTo(map).bindPopup("📍 You are here").openPopup();

  statusEl.textContent = "Fetching nearby cafes...";

  // Overpass API query for nearby cafes
  const overpassUrl = `https://overpass-api.de/api/interpreter?data=[out:json];node["amenity"="cafe"](around:5000,${lat},${lon});out;`;

  fetch(overpassUrl)
    .then(res => res.json())
    .then(data => {
      cafeList.innerHTML = "";
      if (!data.elements.length) {
        statusEl.textContent = "☕ No cafes found nearby.";
        return;
      }

      statusEl.textContent = `☕ Found ${data.elements.length} cafes nearby!`;

      data.elements.forEach(el => {
        const name = el.tags.name || "Unnamed Café";
        const addr = el.tags["addr:street"] || "";
        const city = el.tags["addr:city"] || "";
        const fullAddr = addr || city ? `${addr}, ${city}` : "No address available";

        // Marker with popup
        const marker = L.marker([el.lat, el.lon], { icon: cafeIcon }).addTo(map);
        marker.bindPopup(`
          <b>${name}</b><br>
          📍 ${fullAddr}<br>
          ☕ Facility: ${el.tags.internet_access ? "Wi-Fi" : "Unknown"}
        `);

        // Add to side list
        const li = document.createElement("li");
        li.textContent = name;

        li.addEventListener("click", () => {
          map.setView([el.lat, el.lon], 18);
          marker.openPopup();
        });

        cafeList.appendChild(li);
      });
    })
    .catch(() => {
      statusEl.textContent = "Error fetching cafes.";
    });
}

function error() {
  statusEl.textContent = "Unable to retrieve your location.";
}
