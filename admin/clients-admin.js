/* Mariage Madagascar — Onglet Clients (lecture seule depuis Supabase Auth via /api/admin-clients) */
(() => {
  'use strict';

  const tbody = document.getElementById('clients-tbody');
  if (!tbody) return;

  const searchInput = document.getElementById('clients-search');
  const statusFilter = document.getElementById('clients-status-filter');
  const refreshBtn = document.getElementById('clients-refresh');
  const notice = document.getElementById('clients-data-notice');

  let allClients = [];

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = String(value);
  }

  function formatDateTime(value, emptyFallback = 'Non disponible') {
    if (!value) return emptyFallback;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(date);
  }

  function showToast(message) {
    const toast = document.getElementById('mm-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 3500);
  }

  function showClientDetails(client) {
    const dialog = document.createElement('dialog');
    dialog.style.cssText = 'max-width:min(640px,94vw);width:100%;max-height:88vh;overflow:auto;padding:24px;border:1px solid #2a3a48;border-radius:16px;background:#0e1726;color:#e7eef8;';

    const header = document.createElement('div');
    header.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid #223247';

    const titleWrap = document.createElement('div');
    const eyebrow = document.createElement('div');
    eyebrow.textContent = 'FICHE CLIENT (CONSULTATION)';
    eyebrow.style.cssText = 'font-size:11px;letter-spacing:.12em;font-weight:700;color:#7dd3fc;margin-bottom:4px';
    const heading = document.createElement('h2');
    heading.textContent = client.full_name || client.email || 'Client inscrit';
    heading.style.cssText = 'font-size:20px;font-weight:700;margin:0';
    titleWrap.append(eyebrow, heading);

    const closeTop = document.createElement('button');
    closeTop.type = 'button';
    closeTop.textContent = '✕';
    closeTop.setAttribute('aria-label', 'Fermer');
    closeTop.style.cssText = 'width:34px;height:34px;border-radius:50%;border:1px solid #2a3a48;background:#141c2e;color:#a0b4c4;cursor:pointer;flex-shrink:0';
    closeTop.addEventListener('click', () => dialog.close());
    header.append(titleWrap, closeTop);
    dialog.append(header);

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px';

    const fields = [
      ['Nom complet', client.full_name || 'Non renseigné'],
      ['Adresse email', client.email || 'Non renseignée'],
      ['Statut du compte', client.is_confirmed ? 'Confirmé' : 'Non confirmé'],
      ['Date de confirmation', client.email_confirmed_at ? formatDateTime(client.email_confirmed_at) : 'En attente'],
      ["Date d'inscription", formatDateTime(client.created_at)],
      ['Dernière connexion', formatDateTime(client.last_sign_in_at, 'Jamais connecté')],
      ['Fournisseur Auth', client.provider || 'email'],
      ['Identifiant Supabase', client.id || '—']
    ];

    fields.forEach(([label, value]) => {
      const box = document.createElement('div');
      box.style.cssText = 'padding:12px;border:1px solid #223247;border-radius:10px;background:#111828;overflow-wrap:anywhere';
      const labelEl = document.createElement('div');
      labelEl.textContent = label;
      labelEl.style.cssText = 'font-size:11px;color:#86a0bb;margin-bottom:5px';
      const valEl = document.createElement('div');
      valEl.textContent = String(value);
      valEl.style.cssText = 'font-size:13px;font-weight:500;color:#e7eef8';
      box.append(labelEl, valEl);
      grid.append(box);
    });
    dialog.append(grid);

    const footer = document.createElement('div');
    footer.style.cssText = 'display:flex;justify-content:flex-end;margin-top:18px';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = 'Fermer';
    closeBtn.className = 'mm-btn';
    closeBtn.addEventListener('click', () => dialog.close());
    footer.append(closeBtn);
    dialog.append(footer);

    dialog.addEventListener('close', () => dialog.remove());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    document.body.append(dialog);
    if (typeof dialog.showModal === 'function') dialog.showModal();
  }

  function updateKpis(clients) {
    const total = clients.length;
    const confirmed = clients.filter((c) => c.is_confirmed).length;
    const unconfirmed = total - confirmed;
    const active = clients.filter((c) => Boolean(c.last_sign_in_at)).length;

    setText('clients-kpi-total', total);
    setText('clients-kpi-confirmed', confirmed);
    setText('clients-kpi-unconfirmed', unconfirmed);
    setText('clients-kpi-active', active);
  }

  function getFilteredClients() {
    const query = String(searchInput?.value || '').trim().toLowerCase();
    const status = String(statusFilter?.value || 'all');

    return allClients.filter((client) => {
      if (status === 'confirmed' && !client.is_confirmed) return false;
      if (status === 'unconfirmed' && client.is_confirmed) return false;
      if (!query) return true;
      const haystack = `${client.full_name || ''} ${client.email || ''}`.toLowerCase();
      return haystack.includes(query);
    });
  }

  function renderTable() {
    const rows = getFilteredClients();
    tbody.replaceChildren();

    if (!rows.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 6;
      td.style.cssText = 'text-align:center;padding:28px;color:var(--mm-muted)';
      td.textContent = allClients.length
        ? 'Aucun client ne correspond à votre recherche.'
        : 'Aucun compte client inscrit pour le moment.';
      tr.append(td);
      tbody.append(tr);
      return;
    }

    rows.forEach((client) => {
      const tr = document.createElement('tr');
      tr.style.cursor = 'pointer';
      tr.tabIndex = 0;

      const nameTd = document.createElement('td');
      nameTd.style.fontWeight = '600';
      nameTd.textContent = client.full_name || 'Non renseigné';

      const emailTd = document.createElement('td');
      emailTd.textContent = client.email || '—';

      const createdTd = document.createElement('td');
      createdTd.textContent = formatDateTime(client.created_at);

      const statusTd = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = `mm-pill ${client.is_confirmed ? 'green' : 'orange'}`;
      badge.textContent = client.is_confirmed ? 'Confirmé' : 'Non confirmé';
      statusTd.append(badge);

      const lastSignInTd = document.createElement('td');
      lastSignInTd.textContent = formatDateTime(client.last_sign_in_at, 'Jamais connecté');

      const actionTd = document.createElement('td');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mm-btn secondary';
      btn.textContent = 'Consulter';
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        showClientDetails(client);
      });
      actionTd.append(btn);

      tr.append(nameTd, emailTd, createdTd, statusTd, lastSignInTd, actionTd);
      tr.addEventListener('click', () => showClientDetails(client));
      tr.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          showClientDetails(client);
        }
      });

      tbody.append(tr);
    });
  }

  async function loadClients() {
    if (refreshBtn) {
      refreshBtn.disabled = true;
      refreshBtn.textContent = 'Chargement…';
    }
    if (notice) notice.textContent = 'Chargement des comptes clients depuis Supabase Auth…';

    try {
      const auth = window.MMAdminAuth;
      if (!auth || typeof auth.checkAdminAuth !== 'function') {
        throw new Error("Module d'authentification admin indisponible.");
      }
      const authState = await auth.checkAdminAuth();
      if (!authState || !authState.isAuthorized) {
        return;
      }

      const sb = auth.getClient();
      const { data: sessionData, error: sessionError } = await sb.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      if (sessionError || !accessToken) {
        throw new Error('Session administrateur expirée. Reconnectez-vous.');
      }

      const response = await fetch('/api/admin-clients', {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || `Erreur serveur (${response.status}).`);
      }

      allClients = Array.isArray(payload.clients) ? payload.clients : [];
      updateKpis(allClients);
      renderTable();

      if (notice) {
        notice.textContent = `${allClients.length} compte(s) client(s) chargé(s) depuis Supabase Auth (comptes administrateurs et équipe exclus).`;
      }
    } catch (error) {
      console.error('[Admin Clients] Erreur:', error);
      allClients = [];
      updateKpis([]);
      tbody.replaceChildren();
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 6;
      td.style.cssText = 'text-align:center;padding:28px;color:var(--mm-red)';
      td.textContent = error.message || 'Impossible de charger les clients.';
      tr.append(td);
      tbody.append(tr);
      if (notice) notice.textContent = `Erreur : ${error.message || 'chargement impossible.'}`;
      showToast(error.message || 'Erreur lors du chargement des clients.');
    } finally {
      if (refreshBtn) {
        refreshBtn.disabled = false;
        refreshBtn.textContent = 'Actualiser';
      }
    }
  }

  searchInput?.addEventListener('input', renderTable);
  statusFilter?.addEventListener('change', renderTable);
  refreshBtn?.addEventListener('click', loadClients);

  loadClients();
})();
