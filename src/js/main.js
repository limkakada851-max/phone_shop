/* ============================================================
   main.js — Site-wide event delegation
   ============================================================ */

// Live Search Input Delegation (works on any page with #productGrid)
document.addEventListener('input', function (e) {
  if (e.target && e.target.id === 'searchInput') {
    if (typeof catalogState !== 'undefined' && typeof refreshCatalog === 'function') {
      catalogState.query = e.target.value;
      if (document.getElementById('productGrid')) refreshCatalog();
    }
  }
});

// Pressing Enter in the header search on any page jumps to the product grid on Home
document.addEventListener('keydown', function (e) {
  if (e.target && e.target.id === 'searchInput' && e.key === 'Enter') {
    if (!document.getElementById('productGrid')) {
      const q = e.target.value;
      window.location.href = 'index.html?q=' + encodeURIComponent(q) + '#products';
    }
  }
});