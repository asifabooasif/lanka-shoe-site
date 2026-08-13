// ============================================================
// AUTH — real Supabase auth (no hardcoded credentials anywhere)
// ============================================================
window.currentUser = null;
window.isAdmin = false;
let authMode = 'login';

window.openAuth = function (mode) {
  authMode = mode;
  document.getElementById('authTitle').textContent = mode === 'login' ? 'Login' : 'Create Account';
  document.getElementById('authSubmit').textContent = mode === 'login' ? 'Login' : 'Sign Up';
  document.getElementById('authToggleText').textContent = mode === 'login' ? "Don't have an account?" : 'Already have an account?';
  document.getElementById('authModal').classList.add('open');
};
window.closeAuth = function (e) { if (e && e.target !== e.currentTarget) return; document.getElementById('authModal').classList.remove('open'); };
window.toggleAuthMode = function () { openAuth(authMode === 'login' ? 'register' : 'login'); };

// Loads (or bootstraps) the `users` row for a logged-in auth user, and
// resolves the app-level role. Role lives in the database, not the frontend.
async function loadUserProfile(authUser) {
  let { data: userData, error } = await supabase.from('users').select('role, points').eq('id', authUser.id).single();

  if (error && error.code === 'PGRST116') {
    // first time we've seen this auth user — create their profile row
    const { data: inserted } = await supabase
      .from('users')
      .insert([{ id: authUser.id, email: authUser.email, role: 'user', points: 0 }])
      .select('role, points')
      .single();
    userData = inserted;
  }

  window.currentUser = { email: authUser.email, id: authUser.id, role: userData?.role || 'user', points: userData?.points || 0 };
  window.isAdmin = window.currentUser.role === 'admin';
  updateUIForUser();
}

window.handleAuth = async function (e) {
  e.preventDefault();
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value.trim();

  if (authMode === 'login') {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { showToast(error.message); return; }
    await loadUserProfile(data.user);
    closeAuth();
    showToast('Welcome, ' + email);
    logActivity('User logged in');
  } else {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) { showToast(error.message); return; }
    if (data.user) await supabase.from('users').insert([{ id: data.user.id, email, role: 'user', points: 0 }]);
    showToast('Account created! Please confirm your email if required, then log in.');
    openAuth('login');
  }
};

// Real OAuth — requires the provider to be enabled in
// Supabase Dashboard → Authentication → Providers, with this
// site's URL added as a valid redirect URL.
window.socialLogin = async function (provider) {
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) showToast('Social login not set up yet: ' + error.message);
};

window.logout = function () {
  supabase.auth.signOut().then(() => {
    window.currentUser = null;
    window.isAdmin = false;
    updateUIForUser();
    showToast('Logged out.');
    logActivity('User logged out');
  });
};

function updateUIForUser() {
  const loginBtn = document.getElementById('loginBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const loginBtnM = document.getElementById('loginBtnMobile');
  const logoutBtnM = document.getElementById('logoutBtnMobile');
  const adminLink = document.getElementById('adminLink');
  const adminLinkM = document.getElementById('adminLinkMobile');

  const els = [loginBtn, logoutBtn, loginBtnM, logoutBtnM, adminLink, adminLinkM];
  if (els.some(el => !el)) return; // header not rendered on this page yet

  if (window.currentUser) {
    loginBtn.classList.add('hidden'); logoutBtn.classList.remove('hidden');
    loginBtnM.classList.add('hidden'); logoutBtnM.classList.remove('hidden');
    adminLink.classList.toggle('hidden', !window.isAdmin);
    adminLinkM.classList.toggle('hidden', !window.isAdmin);
  } else {
    loginBtn.classList.remove('hidden'); logoutBtn.classList.add('hidden');
    loginBtnM.classList.remove('hidden'); logoutBtnM.classList.add('hidden');
    adminLink.classList.add('hidden'); adminLinkM.classList.add('hidden');
  }
  if (typeof onUserStateChanged === 'function') onUserStateChanged();
}

// Restore session on every page load
async function restoreSession() {
  const { data: { user } } = await supabase.auth.getUser();
  if (user) await loadUserProfile(user);
}
document.addEventListener('DOMContentLoaded', () => setTimeout(restoreSession, 0));
