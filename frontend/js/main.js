import { route, navigate } from './router.js';
import { store } from './state.js';
import { renderNavbar } from './components.js';
import { auth as authApi } from './api.js';

import { homePage }        from './pages/home.js';
import { registerPage }    from './pages/register.js';
import { loginPage }       from './pages/login.js';
import { profilesPage }    from './pages/profiles.js';
import { profileViewPage } from './pages/profileView.js';
import { profileEditPage } from './pages/profileEdit.js';

// ── Routes ──────────────────────────────────────────────────
route('/',               homePage);
route('/register',       registerPage);
route('/login',          loginPage);
route('/profiles',       profilesPage);
route('/profiles/:slug', profileViewPage);
route('/profile/edit',   profileEditPage);

// ── Navbar re-render on auth change ─────────────────────────
function updateNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  nav.outerHTML = renderNavbar(store.user);
  attachNavbarListeners();
}

function attachNavbarListeners() {
  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    try {
      await authApi.logout();
    } catch { /* ignore */ }
    store.user = null;
    navigate('/');
  });
}

store.subscribe(updateNavbar);

// ── Bootstrap ────────────────────────────────────────────────
async function init() {
  // Inject navbar (rendered before we know user state)
  const navPlaceholder = document.createElement('div');
  navPlaceholder.id = 'navbar';
  navPlaceholder.innerHTML = renderNavbar(null);
  document.body.prepend(navPlaceholder);

  // Restore auth state
  await store.init();

  // Replace navbar with authed version
  updateNavbar();

  // Start router
  navigate(location.pathname, false);
}

init();
