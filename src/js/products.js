/* ============================================================
   products.js — Handle Product Data, Rendering & Filtering
   ============================================================ */

// 1. បង្កើត Mock Data ប្រសិនបើមិនទាន់មានក្នុង LocalStorage
const INITIAL_PRODUCTS = [
  {
    id: "p1",
    name: "iPhone 15 Pro Max",
    brand: "iPhone",
    price: 1199,
    oldPrice: 1299,
    stock: 10,
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400",
  },
  {
    id: "p2",
    name: "Samsung Galaxy S24 Ultra",
    brand: "SAMSUNG",
    price: 1249,
    oldPrice: 1349,
    stock: 8,
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400",
  },
  {
    id: "p3",
    name: "iPad Pro 11 M4",
    brand: "iPad",
    price: 999,
    oldPrice: 1099,
    stock: 5,
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400",
  },
  {
    id: "p4",
    name: "Apple Watch Series 9",
    brand: "Apple Watch",
    price: 399,
    oldPrice: 429,
    stock: 12,
    image: "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=400",
  },
  {
    id: "p5",
    name: "OPPO Find N3 Flip",
    brand: "oppo",
    price: 899,
    oldPrice: 999,
    stock: 4,
    image: "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=400",
  },
  {
    id: "p6",
    name: "Realme GT 5 Pro",
    brand: "realme",
    price: 650,
    oldPrice: 700,
    stock: 0,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400",
  },
  {
    id: "p7",
    name: "Xiaomi 14 Ultra",
    brand: "MI",
    price: 1099,
    oldPrice: 1199,
    stock: 6,
    image: "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=400",
  },
  {
    id: "p8",
    name: "Huawei Mate 60 Pro",
    brand: "HUAWEI",
    price: 980,
    oldPrice: 1050,
    stock: 3,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400",
  },
];

function getProducts() {
  const stored = localStorage.getItem("products");
  if (!stored) {
    localStorage.setItem("products", JSON.stringify(INITIAL_PRODUCTS));
    return INITIAL_PRODUCTS;
  }
  return JSON.parse(stored);
}

document.addEventListener("DOMContentLoaded", () => {
  renderProductGrid();
  setupBrandFilters();
  setupSearchInput();
});

// 2. បង្ហាញ Product Cards លើទំព័រ
function renderProductGrid(filterBrand = "all", searchQuery = "") {
  const grid =
    document.getElementById("productGrid") ||
    document.querySelector(".product-grid");
  if (!grid) return;

  let products = getProducts();

  // Filter តាម Brand
  if (filterBrand !== "all") {
    products = products.filter(
      (p) => p.brand.toLowerCase() === filterBrand.toLowerCase(),
    );
  }

  // Filter តាមការ Search
  if (searchQuery.trim() !== "") {
    products = products.filter((p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }

  if (products.length === 0) {
    grid.innerHTML = `<div class="no-result">No phones found matching your criteria.</div>`;
    return;
  }

  grid.innerHTML = products
    .map(
      (product) => `
    <div class="product-card" data-id="${product.id}">
      <span class="badge-tag">${product.brand}</span>
      <button class="wishlist-toggle" onclick="toggleWishlist('${product.id}')" title="Save to Wishlist">♥</button>
      
      <div class="img-wrap">
        <img src="${product.image}" alt="${escapeHtml(product.name)}" onerror="this.src='https://via.placeholder.com/200'">
      </div>
      
      <div class="product-info">
        <h3 class="product-title">${escapeHtml(product.name)}</h3>
        <div class="stock-status ${product.stock > 0 ? "in" : "out"}">
          ${product.stock > 0 ? "In Stock (" + product.stock + ")" : "Out of Stock"}
        </div>
        <div class="price-row">
          <span class="price-now">${typeof formatPrice === "function" ? formatPrice(product.price) : "$" + product.price}</span>
          ${product.oldPrice ? `<span class="price-was">${typeof formatPrice === "function" ? formatPrice(product.oldPrice) : "$" + product.oldPrice}</span>` : ""}
        </div>
        <button class="add-cart-btn" ${product.stock === 0 ? "disabled" : ""} onclick="addToCart('${product.id}')">
          ${product.stock === 0 ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </div>
  `,
    )
    .join("");
}

// 3. Event Handling សម្រាប់ Brand Tile Buttons
function setupBrandFilters() {
  const brandTiles = document.querySelectorAll(".brand-tile");
  brandTiles.forEach((tile) => {
    tile.addEventListener("click", () => {
      brandTiles.forEach((t) => t.classList.remove("active"));
      tile.classList.add("active");
      const brand = tile.innerText.trim();
      renderProductGrid(brand);
    });
  });
}

// 4. Event Handling សម្រាប់ Search Box
function setupSearchInput() {
  const searchInput = document.querySelector(".search-box input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      renderProductGrid("all", e.target.value);
    });
  }
}
