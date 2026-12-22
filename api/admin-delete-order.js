// Suppression centralisée d'une commande depuis l'administration Mariage Madagascar.
// La clé service_role reste exclusivement côté serveur.
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'info@mariage-madagascar.com').toLowerCase();

function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(body);
}
function config() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const anon = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || '';
  if (!url || !service || !anon) {
    throw new Error('Configuration serveur incomplète : vérifiez les variables Supabase déjà utilisées par admin-finance.');
  }
  return { url, service, anon };
}
async function verifyAdmin(req, c) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return false;
  const response = await fetch(`${c.url}/auth/v1/user`, {
    headers: { apikey: c.anon, Authorization: `Bearer ${token}` }
  });
  if (!response.ok) return false;
  const user = await response.json();
  return String(user.email || '').toLowerCase() === ADMIN_EMAIL && !!user.id;
}
async function remove(table, query, c) {
  const response = await fetch(`${c.url}/rest/v1/${table}?${query}`, {
    method: 'DELETE',
    headers: {
      apikey: c.service,
      Authorization: `Bearer ${c.service}`,
      Prefer: 'return=representation'
    }
  });
  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch (_) { data = raw; }
  if (!response.ok) {
    throw new Error(data?.message || data?.details || data?.hint || `Erreur Supabase (${response.status}) sur ${table}.`);
  }
  return Array.isArray(data) ? data : [];
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Méthode non autorisée.' });
  }
  try {
    const c = config();
    if (!(await verifyAdmin(req, c))) return send(res, 401, { error: 'Accès refusé : session administrateur invalide.' });
    const orderId = String(req.body?.orderId || '').trim();
    if (!orderId || orderId.length > 128) return send(res, 400, { error: 'Identifiant de commande invalide.' });

    // Supprime d'abord les lignes liées, puis la commande centrale.
    await remove('order_items', `order_id=eq.${encodeURIComponent(orderId)}`, c);
    const deleted = await remove('orders', `id=eq.${encodeURIComponent(orderId)}`, c);
    if (!deleted.length) return send(res, 404, { error: 'Aucune commande supprimée : elle n’existe plus ou son identifiant est incorrect.' });
    return send(res, 200, { ok: true, deleted: true, orderId });
  } catch (error) {
    console.error('[admin-delete-order]', error);
    return send(res, 500, { error: error.message || 'Suppression impossible.' });
  }
};
