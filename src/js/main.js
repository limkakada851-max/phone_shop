/* ============================================================
   main.js — Event listeners & UI Handlers
   ============================================================ */

function triggerAuthModal(e) {
  if (e) e.preventDefault();
  if (typeof isLoggedIn === 'function' && isLoggedIn()) {
    const user = getCurrentUser();
    if (confirm(`Logged in as ${user.name || 'User'}. Do you want to logout?`)) {
      logoutUser();
    }
  } else if (typeof openAuthModal === 'function') {
    openAuthModal('login');
  } else {
    alert('auth.js file is not loaded properly. Please check script paths!');
  }
}

// Global Click Delegation
document.addEventListener('click', function (e) {
  const userBtn = e.target.closest('#userAccountBtn');
  if (userBtn) {
    triggerAuthModal(e);
  }
});

// Live Search Input Delegation
document.addEventListener('input', function (e) {
  if (e.target && e.target.id === 'searchInput') {
    if (typeof handleSearchInput === 'function') {
      handleSearchInput(e);
    } else if (typeof catalogState !== 'undefined' && typeof refreshCatalog === 'function') {
      catalogState.query = e.target.value;
      refreshCatalog();
    }
  }
});