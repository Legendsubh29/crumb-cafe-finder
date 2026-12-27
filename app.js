const cafes = [
  { id: 1, name: "The Good Batch", kind: "Brunch · Bakery", categories: ["Brunch", "Bakery"], food: "sourdough avocado toast, pancakes, cinnamon rolls, flat white", rating: 4.9, distance: 0.4, price: "$$", image: "photo-1525351484163-7529414344d8", imageAlt: "Avocado toast and eggs on a brunch table", popular: "Avocado toast" },
  { id: 2, name: "Little Fern Cafe", kind: "Coffee · Healthy", categories: ["Coffee", "Healthy"], food: "matcha latte, smoothie bowl, oat milk coffee, acai", rating: 4.8, distance: 0.7, price: "$$", image: "photo-1495474472287-4d71bcdd2085", imageAlt: "A cup of coffee on a cafe table", popular: "Iced matcha" },
  { id: 3, name: "Sunday Crumbs", kind: "Bakery · Dessert", categories: ["Bakery", "Dessert"], food: "croissant, almond pastry, chocolate cake, cookies, espresso", rating: 4.9, distance: 0.9, price: "$", image: "photo-1509440159596-0249088772ff", imageAlt: "Freshly baked artisan bread", popular: "Almond croissant" },
  { id: 4, name: "Olive & Rye", kind: "Brunch · Healthy", categories: ["Brunch", "Healthy"], food: "grain bowl, eggs benedict, avocado, seasonal salad", rating: 4.7, distance: 1.2, price: "$$", image: "photo-1547592180-85f173990554", imageAlt: "Colorful fresh grain bowl", popular: "Green goddess bowl" },
  { id: 5, name: "Morrow Coffee", kind: "Coffee · Bakery", categories: ["Coffee", "Bakery"], food: "specialty coffee, cappuccino, sourdough, banana bread", rating: 4.8, distance: 1.5, price: "$", image: "photo-1445116572660-236099ec97a0", imageAlt: "Warm inviting neighborhood cafe", popular: "Honey oat latte" },
  { id: 6, name: "Petal & Sugar", kind: "Dessert · Coffee", categories: ["Dessert", "Coffee"], food: "cheesecake, matcha, strawberry cake, cookies, latte", rating: 4.6, distance: 1.8, price: "$$", image: "photo-1488477181946-6428a0291777", imageAlt: "A sweet dessert topped with berries", popular: "Strawberry shortcake" }
];

const grid = document.querySelector("#cafe-grid");
const searchInput = document.querySelector("#search-input");
const saved = new Set();
let category = "All";
let showingSaved = false;
let toastTimer;

function imageUrl(id) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=720&q=80`;
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const sort = document.querySelector("#sort-select").value;
  let results = cafes.filter(cafe => {
    const matchesCategory = category === "All" || cafe.categories.includes(category);
    const searchable = `${cafe.name} ${cafe.kind} ${cafe.food} ${cafe.popular}`.toLowerCase();
    return matchesCategory && (!query || searchable.includes(query)) && (!showingSaved || saved.has(cafe.id));
  });
  if (sort === "rating") results.sort((a, b) => b.rating - a.rating);
  if (sort === "distance") results.sort((a, b) => a.distance - b.distance);

  document.querySelector("#results-title").textContent = showingSaved ? "Your saved spots" : query ? `Good things for “${searchInput.value.trim()}”` : "Lovely spots nearby";
  document.querySelector("#results-subtitle").textContent = `${results.length} ${results.length === 1 ? "cafe" : "cafes"} to explore`;
  document.querySelector("#saved-count").textContent = saved.size;
  document.querySelector("#demo-note").hidden = showingSaved || Boolean(query);
  grid.innerHTML = results.length ? results.map(cafe => `
    <article class="cafe-card">
      <div class="card-image-wrap">
        <img class="card-image" src="${imageUrl(cafe.image)}" alt="${cafe.imageAlt}" loading="lazy" />
        <span class="open-badge">● Open today</span>
        <button class="favorite-button ${saved.has(cafe.id) ? "saved" : ""}" data-save="${cafe.id}" type="button" aria-label="${saved.has(cafe.id) ? "Remove" : "Save"} ${cafe.name}" aria-pressed="${saved.has(cafe.id)}">${saved.has(cafe.id) ? "♥" : "♡"}</button>
      </div>
      <div class="card-info">
        <div class="card-title-row"><h4 class="card-title">${cafe.name}</h4><span class="rating"><span>★</span> ${cafe.rating}</span></div>
        <p class="card-description">${cafe.kind} · ${cafe.price} · ${cafe.popular}</p>
        <div class="card-meta"><span>⌖ ${cafe.distance.toFixed(1)} mi away</span><span class="card-tags">${cafe.categories[0]}</span><a class="card-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cafe.name)}" target="_blank" rel="noopener noreferrer">Explore ↗</a></div>
      </div>
    </article>`).join("") : `<div class="empty-state"><strong>${showingSaved ? "No saved cafes yet" : "No bites found just yet"}</strong>${showingSaved ? "Tap the heart on a cafe to keep it here." : "Try another food, cafe, or category."}</div>`;
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

document.querySelector("#search-form").addEventListener("submit", event => {
  event.preventDefault();
  showingSaved = false;
  render();
  document.querySelector("#cafes").scrollIntoView({ behavior: "smooth" });
});
searchInput.addEventListener("input", () => { showingSaved = false; render(); });
document.querySelectorAll(".category").forEach(button => button.addEventListener("click", () => {
  category = button.dataset.category;
  showingSaved = false;
  document.querySelectorAll(".category").forEach(item => item.classList.toggle("active", item === button));
  render();
}));
document.querySelector("#sort-select").addEventListener("change", render);
document.querySelector("#clear-filters").addEventListener("click", () => {
  category = "All";
  searchInput.value = "";
  showingSaved = false;
  document.querySelectorAll(".category").forEach(button => button.classList.toggle("active", button.dataset.category === "All"));
  render();
});
document.querySelector("#saved-toggle").addEventListener("click", () => {
  showingSaved = !showingSaved;
  if (showingSaved) searchInput.value = "";
  render();
  document.querySelector("#cafes").scrollIntoView({ behavior: "smooth" });
});
grid.addEventListener("click", event => {
  const button = event.target.closest("[data-save]");
  if (!button) return;
  const id = Number(button.dataset.save);
  if (saved.has(id)) saved.delete(id); else saved.add(id);
  render();
  showToast(saved.has(id) ? "Saved to your lovely spots" : "Removed from saved spots");
});
document.querySelector("#location-button").addEventListener("click", () => {
  const label = document.querySelector("#location-label");
  if (!navigator.geolocation) {
    showToast("Location isn't available in this browser");
    return;
  }
  label.textContent = "Finding you…";
  navigator.geolocation.getCurrentPosition(
    () => {
      label.textContent = "Near you";
      document.querySelector("#demo-note").textContent = "Location found. These sample cafes are for preview; connect a places service to see real nearby results.";
      showToast("Location found — showing nearby cafe previews");
    },
    () => {
      label.textContent = "Around me";
      showToast("Couldn't access your location. You can still browse cafes.");
    },
    { timeout: 10000, maximumAge: 60000 }
  );
});
render();
