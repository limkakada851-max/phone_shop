/* ============================================================
   auth.js — Register / Login / Logout / Session management
   Users + currentUser are stored in localStorage.
   ============================================================ */

function getUsers() {
  return lsGet(LS_KEYS.USERS, []);
}
function saveUsers(users) {
  lsSet(LS_KEYS.USERS, users);
}

function getCurrentUser() {
  return lsGet(LS_KEYS.CURRENT_USER, null);
}
function setCurrentUser(user) {
  lsSet(LS_KEYS.CURRENT_USER, user);
}
function clearCurrentUser() {
  localStorage.removeItem(LS_KEYS.CURRENT_USER);
}

/* Re-hydrates session on every page load. Because we simply keep
   currentUser in localStorage (not sessionStorage) the user stays
   logged in across refreshes automatically — this function exists
   mainly as a hook so every page can react to auth state. */
function checkAuth() {
  return getCurrentUser();
}

function isLoggedIn() {
  return !!getCurrentUser();
}
function isAdmin() {
  const u = getCurrentUser();
  return !!u && u.role === 'admin';
}

/* ---------- validation helpers ---------- */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ---------- Register ---------- */
function registerUser(name, email, password, confirmPassword) {
  name = (name || '').trim();
  email = (email || '').trim().toLowerCase();

  if (!name || !email || !password || !confirmPassword) {
    return { ok: false, message: 'Please fill in all fields.' };
  }
  if (!isValidEmail(email)) {
    return { ok: false, message: 'Please enter a valid email address.' };
  }
  if (password.length < 6) {
    return { ok: false, message: 'Password must be at least 6 characters.' };
  }
  if (password !== confirmPassword) {
    return { ok: false, message: 'Passwords do not match.' };
  }

  const users = getUsers();
  if (users.some(u => u.email.toLowerCase() === email)) {
    return { ok: false, message: 'An account with this email already exists.' };
  }

  const newUser = { id: generateId('u'), name, email, password, role: 'user' };
  users.push(newUser);
  saveUsers(users);

  return { ok: true, message: 'Account created successfully! You can now log in.' };
}

/* ---------- Login ---------- */
function loginUser(email, password) {
  email = (email || '').trim().toLowerCase();
  if (!email || !password) {
    return { ok: false, message: 'Please enter both email and password.' };
  }
  const users = getUsers();
  const user = users.find(u => u.email.toLowerCase() === email);
  if (!user || user.password !== password) {
    return { ok: false, message: 'Incorrect email or password.' };
  }
  const sessionUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  setCurrentUser(sessionUser);
  return { ok: true, message: 'Login successful!', user: sessionUser };
}

/* ---------- Logout ---------- */
function logoutUser() {
  clearCurrentUser();
  showToast('You have been logged out.', 'info');
  setTimeout(() => { window.location.href = 'index.html'; }, 400);
}

/* ---------- Guards used by pages that require login/admin ---------- */
function requireLogin(redirectAfter) {
  if (!isLoggedIn()) {
    const target = redirectAfter || window.location.pathname.split('/').pop();
    window.location.href = 'login.html?redirect=' + encodeURIComponent(target);
    return false;
  }
  return true;
}
function requireAdmin() {
  if (!isLoggedIn()) {
    window.location.href = 'login.html?redirect=admin.html';
    return false;
  }
  if (!isAdmin()) {
    window.location.href = 'index.html';
    return false;
  }
  return true;
}