// ================================
// CarHub - LocalStorage Car Website
// ================================

const STORAGE_KEY = "carhub_listings_v1";

// ---------- Helpers ----------
function getCars() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveCars(cars) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cars));
}

function formatPrice(num) {
  if (!num) return "₹ 0";
  return "₹ " + Number(num).toLocaleString("en-IN");
}

function generateId() {
  return "CAR_" + Date.now();
}

function seedDemoCars() {
  const cars = getCars();
  if (cars.length > 0) return;

  const demo = [
    {
      id: generateId(),
      title: "Hyundai i20 Sportz",
      brand: "Hyundai",
      model: "i20",
      year: 2020,
      price: 645000,
      fuel: "Petrol",
      transmission: "Manual",
      km: 28000,
      city: "Ahmedabad",
      phone: "9876543210",
      description: "Well maintained car. Smooth engine. Documents available.",
      images: [
        "https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200",
        "https://images.unsplash.com/photo-1549924231-f129b911e442?w=1200",
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200"
      ],
      createdAt: Date.now()
    },
    {
      id: generateId(),
      title: "Tata Nexon XZ+",
      brand: "Tata",
      model: "Nexon",
      year: 2021,
      price: 1050000,
      fuel: "Diesel",
      transmission: "Manual",
      km: 22000,
      city: "Vadodara",
      phone: "9998887776",
      description: "Powerful SUV, excellent mileage, no accidents.",
      images: [
        "https://images.unsplash.com/photo-1605559424843-9e7d4c64bca0?w=1200",
        "https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200",
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200"
      ],
      createdAt: Date.now()
    }
  ];

  saveCars(demo);
}

// ---------- Render Cards ----------
function carCardHTML(car) {
  const img = car.images?.[0] || "https://via.placeholder.com/800x500?text=No+Image";

  return `
    <a class="card" href="car-details.html?id=${car.id}">
      <img src="${img}" alt="Car">
      <div class="card-body">
        <h3>${car.title} (${car.year})</h3>
        <p>${car.fuel} • ${car.km.toLocaleString("en-IN")} km • ${car.transmission}</p>
        <div class="price">${formatPrice(car.price)}</div>
        <div class="tag">${car.city}</div>
      </div>
    </a>
  `;
}

// ---------- Browse Page ----------
function initBrowsePage() {
  seedDemoCars();

  const carsGrid = document.getElementById("carsGrid");
  if (!carsGrid) return;

  const searchInput = document.getElementById("searchInput");
  const brandFilter = document.getElementById("brandFilter");
  const fuelFilter = document.getElementById("fuelFilter");
  const transFilter = document.getElementById("transFilter");
  const sortBy = document.getElementById("sortBy");

  function render() {
    let cars = getCars();

    const q = (searchInput?.value || "").toLowerCase().trim();
    const brand = brandFilter?.value || "";
    const fuel = fuelFilter?.value || "";
    const trans = transFilter?.value || "";
    const sort = sortBy?.value || "newest";

    // Search
    if (q) {
      cars = cars.filter(c =>
        (c.title + " " + c.brand + " " + c.model + " " + c.city)
          .toLowerCase()
          .includes(q)
      );
    }

    // Filters
    if (brand) cars = cars.filter(c => c.brand === brand);
    if (fuel) cars = cars.filter(c => c.fuel === fuel);
    if (trans) cars = cars.filter(c => c.transmission === trans);

    // Sorting
    if (sort === "newest") cars.sort((a, b) => b.createdAt - a.createdAt);
    if (sort === "priceLow") cars.sort((a, b) => a.price - b.price);
    if (sort === "priceHigh") cars.sort((a, b) => b.price - a.price);
    if (sort === "yearNew") cars.sort((a, b) => b.year - a.year);

    // Render
    if (cars.length === 0) {
      carsGrid.innerHTML = `<div class="empty">No cars found.</div>`;
      return;
    }

    carsGrid.innerHTML = cars.map(carCardHTML).join("");
  }

  // Event listeners
  [searchInput, brandFilter, fuelFilter, transFilter, sortBy].forEach(el => {
    if (!el) return;
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  render();
}

// ---------- Sell Page ----------
function initSellPage() {
  const form = document.getElementById("sellForm");
  if (!form) return;

  const imageInput = document.getElementById("images");

  // Convert uploaded images to Base64 (so they can be stored in localStorage)
  async function filesToBase64(files) {
    const arr = [];
    for (const file of files) {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      arr.push(base64);
    }
    return arr;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const car = {
      id: generateId(),
      title: form.title.value.trim(),
      brand: form.brand.value.trim(),
      model: form.model.value.trim(),
      year: Number(form.year.value),
      price: Number(form.price.value),
      fuel: form.fuel.value,
      transmission: form.transmission.value,
      km: Number(form.km.value),
      city: form.city.value.trim(),
      phone: form.phone.value.trim(),
      description: form.description.value.trim(),
      images: [],
      createdAt: Date.now()
    };

    // Images
    const files = imageInput.files;
    if (files && files.length > 0) {
      car.images = await filesToBase64(files);
    } else {
      // fallback demo image
      car.images = ["https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200"];
    }

    // Save
    const cars = getCars();
    cars.unshift(car);
    saveCars(cars);

    alert("✅ Car listing added successfully!");
    window.location.href = "cars.html";
  });
}

// ---------- Details Page ----------
function initDetailsPage() {
  const container = document.getElementById("detailsContainer");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  const cars = getCars();
  const car = cars.find(c => c.id === id);

  if (!car) {
    container.innerHTML = `<div class="empty">Car not found.</div>`;
    return;
  }

  const mainImg = car.images?.[0] || "";

  container.innerHTML = `
    <div class="details">
      <div class="details-left">
        <img class="main-img" id="mainImage" src="${mainImg}" alt="Car">

        <div class="thumbs">
          ${car.images.map(img => `<img class="thumb" src="${img}" alt="thumb">`).join("")}
        </div>
      </div>

      <div class="details-right">
        <h2>${car.title} (${car.year})</h2>
        <div class="price big">${formatPrice(car.price)}</div>

        <div class="specs">
          <div><b>Brand:</b> ${car.brand}</div>
          <div><b>Model:</b> ${car.model}</div>
          <div><b>Fuel:</b> ${car.fuel}</div>
          <div><b>KM Driven:</b> ${car.km.toLocaleString("en-IN")}</div>
          <div><b>Transmission:</b> ${car.transmission}</div>
          <div><b>City:</b> ${car.city}</div>
        </div>

        <h3>Description</h3>
        <p>${car.description || "No description provided."}</p>

        <div class="seller-box">
          <h3>Seller Info</h3>
          <p><b>Phone:</b> ${car.phone}</p>

          <a class="btn full" href="tel:${car.phone}">Call Seller</a>
          <a class="btn-outline full" href="https://wa.me/91${car.phone}" target="_blank">WhatsApp Seller</a>

          <button class="danger full" id="deleteBtn">Delete Listing</button>
          <small class="note">Delete removes it from your browser only</small>
        </div>
      </div>
    </div>
  `;

  // Thumbnail click -> change main image
  const mainImage = document.getElementById("mainImage");
  document.querySelectorAll(".thumb").forEach(t => {
    t.addEventListener("click", () => {
      mainImage.src = t.src;
    });
  });

  // Delete listing
  document.getElementById("deleteBtn").addEventListener("click", () => {
    const ok = confirm("Are you sure you want to delete this listing?");
    if (!ok) return;

    const updated = cars.filter(c => c.id !== id);
    saveCars(updated);

    alert("🗑️ Listing deleted!");
    window.location.href = "cars.html";
  });
}

// ---------- Home Page (Featured) ----------
function initHomePage() {
  seedDemoCars();

  const featuredGrid = document.getElementById("featuredGrid");
  if (!featuredGrid) return;

  const cars = getCars().slice(0, 3);
  featuredGrid.innerHTML = cars.map(carCardHTML).join("");
}

// ---------- Global Init ----------
document.addEventListener("DOMContentLoaded", () => {
  initHomePage();
  initBrowsePage();
  initSellPage();
  initDetailsPage();
});
