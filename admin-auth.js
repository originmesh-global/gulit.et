const ADMIN_SESSION_KEY = 'gulit_admin_session_v2';

// Frontend-only classroom demo credentials. Never use these as production credentials.
const DEMO_ADMIN_CREDENTIALS = Object.freeze({
  email: 'admin@gulit.et',
  password: 'GulitAdmin@2026'
});

function getAdminSession() {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (session?.role === 'admin' && session.email === DEMO_ADMIN_CREDENTIALS.email) return session;
  } catch (_) {}
  return null;
}

function loginAdmin(email, password) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (normalizedEmail !== DEMO_ADMIN_CREDENTIALS.email || String(password || '') !== DEMO_ADMIN_CREDENTIALS.password) {
    return { ok: false, error: 'Incorrect admin email or password.' };
  }
  const session = {
    name: 'Gulit Administrator',
    email: normalizedEmail,
    role: 'admin',
    loggedInAt: new Date().toISOString()
  };
  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  return { ok: true, session };
}

function logoutAdmin() {
  localStorage.removeItem(ADMIN_SESSION_KEY);
}
