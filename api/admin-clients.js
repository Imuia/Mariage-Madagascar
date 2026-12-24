// API Vercel en lecture seule pour la rubrique Clients de l'administration.
// Utilise exclusivement SUPABASE_SERVICE_ROLE_KEY côté serveur après vérification admin.
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'info@mariage-madagascar.com').toLowerCase();
const ALLOWED_ADMIN_ACCESS_ROLES = new Set(['super_admin', 'admin']);
const STAFF_ROLES = new Set([
  'super_admin',
  'admin',
  'commercial',
  'wedding_planner',
  'travel_planner',
  'accounting',
  'support'
]);

function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(body);
}

function config() {
  const url = (process.env.SUPABASE_URL || 'https://qrkinjuhtyfptldlvdyg.supabase.co').replace(/\/$/, '');
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const anon = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || '';
  if (!url || !service || !anon) {
    throw new Error('Variables Vercel manquantes : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY et SUPABASE_ANON_KEY.');
  }
  return { url, service, anon };
}

async function verifyAdmin(req, c) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return null;

  const response = await fetch(`${c.url}/auth/v1/user`, {
    headers: { apikey: c.anon, Authorization: `Bearer ${token}` }
  });
  if (!response.ok) return null;

  const user = await response.json().catch(() => null);
  if (!user || !user.id) return null;

  const email = String(user.email || '').toLowerCase();
  const appRole = String(user.app_metadata?.role || '').toLowerCase();
  if (email === ADMIN_EMAIL || ALLOWED_ADMIN_ACCESS_ROLES.has(appRole)) {
    return user;
  }
  return false;
}

function isStaffOrAdminUser(user) {
  const email = String(user?.email || '').toLowerCase();
  if (email && email === ADMIN_EMAIL) return true;
  const appRole = String(user?.app_metadata?.role || '').toLowerCase();
  const userRole = String(user?.user_metadata?.role || '').toLowerCase();
  return STAFF_ROLES.has(appRole) || STAFF_ROLES.has(userRole);
}

function extractFullName(user) {
  const meta = user?.user_metadata || {};
  const direct = String(meta.full_name || meta.name || '').trim();
  if (direct) return direct;
  const combined = [meta.first_name, meta.last_name]
    .map((v) => String(v || '').trim())
    .filter(Boolean)
    .join(' ');
  return combined || '';
}

function mapClientUser(user) {
  const emailConfirmedAt = user?.email_confirmed_at || user?.confirmed_at || null;
  return {
    id: user.id,
    full_name: extractFullName(user),
    email: user.email || '',
    created_at: user.created_at || null,
    email_confirmed_at: emailConfirmedAt,
    is_confirmed: Boolean(emailConfirmedAt),
    last_sign_in_at: user.last_sign_in_at || null,
    provider: user?.app_metadata?.provider || 'email'
  };
}

async function fetchAllAuthUsers(c, perPage = 200) {
  const allUsers = [];
  let page = 1;
  const maxPages = 100;

  while (page <= maxPages) {
    const response = await fetch(`${c.url}/auth/v1/admin/users?page=${page}&per_page=${perPage}`, {
      method: 'GET',
      headers: {
        apikey: c.service,
        Authorization: `Bearer ${c.service}`,
        'Content-Type': 'application/json'
      }
    });

    const text = await response.text();
    let payload = null;
    try { payload = text ? JSON.parse(text) : null; } catch (_) { payload = null; }

    if (!response.ok) {
      const msg = payload?.msg || payload?.message || payload?.error_description || `Erreur Supabase Auth (${response.status}).`;
      const error = new Error(msg);
      error.status = response.status;
      throw error;
    }

    const batch = Array.isArray(payload) ? payload : (Array.isArray(payload?.users) ? payload.users : []);
    allUsers.push(...batch);

    const hasNextPage = payload && typeof payload === 'object' && payload.nextPage != null && Number(payload.nextPage) > page;
    if (!batch.length || (!hasNextPage && batch.length < perPage)) {
      break;
    }
    page += 1;
  }

  return allUsers;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { error: 'Méthode non autorisée. Endpoint en lecture seule.' });
  }

  try {
    const c = config();
    const adminCheck = await verifyAdmin(req, c);
    if (adminCheck === null) {
      return send(res, 401, { error: 'Accès refusé : authentification requise.' });
    }
    if (adminCheck === false) {
      return send(res, 403, { error: 'Accès refusé : privilèges administrateur requis.' });
    }

    const rawUsers = await fetchAllAuthUsers(c);
    const clients = rawUsers
      .filter((user) => !isStaffOrAdminUser(user))
      .map(mapClientUser)
      .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());

    return send(res, 200, {
      clients,
      total: clients.length,
      serverTime: new Date().toISOString()
    });
  } catch (error) {
    console.error('[admin-clients]', error);
    const status = error.status && error.status >= 400 && error.status < 500 ? error.status : 500;
    return send(res, status, { error: error.message || 'Impossible de charger les clients.' });
  }
};
