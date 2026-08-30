/* ============================================================
   wishlist.js — per-user wishlist stored in localStorage
   ============================================================ */

function getWishlistKey() {
  const user = getCurrentUser();
  return LS_KEYS.WISHLIST_PREFIX + (user ? user.email : "guest");
}
function getWishlist() {
  return lsGet(getWishlistKey(), []); // array of product IDs
}
function saveWishlist(list) {
  lsSet(getWishlistKey(), list);
  renderNavbar();
}
function getWishlistCount() {
  return getWishlist().length;
}

function addToWishlist(productId) {
  if (!requireLogin(window.location.pathname.split("/").pop())) return;
  const list = getWishlist();
  if (!list.includes(productId)) {
    list.push(productId);
    saveWishlist(list);
    showToast("Added to wishlist.", "success");
  }
}
function removeFromWishlist(productId) {
  let list = getWishlist();
  list = list.filter((id) => id !== productId);
  saveWishlist(list);
  showToast("Removed from wishlist.", "info");
}
function isInWishlist(productId) {
  return getWishlist().includes(productId);
}

function toggleWishlistItem(productId, btnEl) {
  if (!isLoggedIn()) {
    showToast("Please log in to use your wishlist.", "error");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 800);
    return;
  }
  if (isInWishlist(productId)) {
    removeFromWishlist(productId);
    if (btnEl) {
      btnEl.classList.remove("active");
      btnEl.textContent = "♡";
    }
  } else {
    addToWishlist(productId);
    if (btnEl) {
      btnEl.classList.add("active");
      btnEl.textContent = "♥";
    }
  }
  if (document.getElementById("wishlistGrid")) renderWishlistPage();
}

/* ---------- rendering the dedicated wishlist page ---------- */
function renderWishlistPage() {
  const grid = document.getElementById("wishlistGrid");
  if (!grid) return;
  const ids = getWishlist();
  const products = ids.map((id) => getProductById(id)).filter(Boolean);

  if (!products.length) {
    grid.innerHTML = `<div class="no-result">💔 Your wishlist is empty. Browse products and tap the heart to save them here.</div>`;
    return;
  }
  grid.innerHTML = products.map(buildProductCard).join("");
}

document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("wishlistGrid")) {
    if (!requireLogin("wishlist.html")) return;
    renderWishlistPage();
  }
});
