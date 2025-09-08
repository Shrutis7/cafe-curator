const apiKey = "YOUR_GOOGLE_PLACES_API_KEY"; // 🔑 Replace with your key

// Extract place_id from URL
const urlParams = new URLSearchParams(window.location.search);
const placeId = urlParams.get("id");

async function loadCafeDetails() {
  if (!placeId) {
    document.getElementById("cafe-details").innerHTML = "<p>No cafe selected.</p>";
    return;
  }

  const endpoint = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,rating,formatted_address,formatted_phone_number,opening_hours,photos,website&key=${apiKey}`;
  const proxy = "https://cors-anywhere.herokuapp.com/";

  try {
    const res = await fetch(proxy + endpoint);
    const data = await res.json();
    const cafe = data.result;

    if (!cafe) {
      document.getElementById("cafe-details").innerHTML = "<p>No details found.</p>";
      return;
    }

    const imgUrl = cafe.photos?.[0]?.photo_reference
      ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${cafe.photos[0].photo_reference}&key=${apiKey}`
      : "https://via.placeholder.com/400x200?text=No+Image";

    document.getElementById("cafe-details").innerHTML = `
      <img src="${imgUrl}" alt="${cafe.name}" style="width:100%; border-radius:8px; margin-bottom:1rem;" />
      <h2>${cafe.name}</h2>
      <p><strong>Rating:</strong> ${cafe.rating || "N/A"}</p>
      <p><strong>Address:</strong> ${cafe.formatted_address || "N/A"}</p>
      <p><strong>Phone:</strong> ${cafe.formatted_phone_number || "N/A"}</p>
      <p><strong>Website:</strong> ${cafe.website ? `<a href="${cafe.website}" target="_blank">${cafe.website}</a>` : "N/A"}</p>
      <h3>Opening Hours</h3>
      <ul>
        ${cafe.opening_hours?.weekday_text?.map(h => `<li>${h}</li>`).join("") || "<li>No info</li>"}
      </ul>
    `;
  } catch (err) {
    console.error(err);
    document.getElementById("cafe-details").innerHTML = "<p>Error loading details.</p>";
  }
}

loadCafeDetails();
