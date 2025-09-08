// Initialize map
const map = L.map('map').setView([20.5937, 78.9629], 5); // Default: India

// Add OpenStreetMap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

const status = document.getElementById('status');
const findBtn = document.getElementById('findBtn');
let cafeMarkers = [];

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

// Button click to find nearby cafes
findBtn.addEventListener('click', () => {
  if (!navigator.geolocation) {
    status.textContent = "Geolocation not supported in your browser.";
    return;
  }

  status.textContent = "📍 Getting your location...";
  navigator.geolocation.getCurrentPosition(pos => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;

    // Center map and add user marker
    map.setView([lat, lon], 15);
    L.marker([lat, lon], {icon: userIcon}).addTo(map)
      .bindPopup("You are here!").openPopup();

    status.textContent = "🔎 Searching for nearby cafés...";
    fetchCafes(lat, lon);

  }, err => {
    status.textContent = "❌ Error getting location: " + err.message;
  });
});

// Fetch cafes using Overpass API
function fetchCafes(lat, lon) {
  const query = `
    [out:json];
    node["amenity"="cafe"](around:20000, ${lat}, ${lon});
    out;
  `;

  fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: query
  })
  .then(res => res.json())
  .then(data => {
    // Remove previous cafe markers
    cafeMarkers.forEach(marker => map.removeLayer(marker));
    cafeMarkers = [];

    if (!data.elements.length) {
      status.textContent = "☕ No cafes found nearby.";
      return;
    }

    status.textContent = `☕ Found ${data.elements.length} cafes nearby!`;

    data.elements.forEach(el => {
      if (el.lat && el.lon) {
        const name = el.tags.name || "Unnamed Cafe";

        // Add cafe marker with popup
        const marker = L.marker([el.lat, el.lon], {icon: cafeIcon})
  .addTo(map)
  .bindPopup(`
    <b>${name}</b><br>
    <a href="cafe.html?lat=${el.lat}&lon=${el.lon}&name=${encodeURIComponent(name)}" target="_blank">
      View Details
    </a>
  `);

        cafeMarkers.push(marker);
      }
    });
  })
  .catch(err => {
    status.textContent = "❌ Error fetching cafes: " + err.message;
  });
}
