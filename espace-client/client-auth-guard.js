/* Session et initialisation du dossier client, avec le client Supabase partagé. */
(async function () {
  'use strict';

  const LOGIN = '/espace-client/login.html';
  const client = window.mmSupabase;

  function showAuthError(message) {
    window.mmClientAuthError = message;
    const show = () => {
      let root = document.getElementById('client-auth-error');
      if (!root) {
        root = document.createElement('div');
        root.id = 'client-auth-error';
        root.setAttribute('role', 'alert');
        root.setAttribute('aria-live', 'polite');
        root.style.cssText = 'margin:16px;padding:12px 16px;border:1px solid #b7791f;border-radius:12px;color:#f6c66b;background:rgba(183,121,31,.12);font-size:14px';
        (document.querySelector('main') || document.body).prepend(root);
      }
      root.textContent = message;
      root.hidden = false;
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show, { once: true });
    else show();
  }

  if (!client || !client.auth) {
    console.error('[Espace client] Client Supabase indisponible.');
    showAuthError('Le service de connexion est indisponible. Rechargez la page.');
    return;
  }

  try {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (!data.session || !data.session.user) {
      const next = location.pathname + location.search;
      location.replace(LOGIN + '?next=' + encodeURIComponent(next));
      return;
    }

    const user = data.session.user;
    window.mmCurrentUser = user;

    // Crée le profil et le projet s'ils n'existent pas et rattache les commandes
    // invitées portant la même adresse email. La fonction SQL est idempotente.
    const { data: projectData, error: projectError } = await client.rpc('ensure_client_profile_and_project');
    if (projectError) {
      console.error('[Espace client] Initialisation du dossier impossible:', projectError);
      showAuthError('Votre connexion est active, mais votre dossier client n’a pas pu être initialisé. Contactez notre équipe pour finaliser le rattachement de votre dossier.');
      return;
    }

    window.mmCurrentProject = projectData || null;
    document.documentElement.dataset.authReady = 'true';
  } catch (error) {
    console.error('[Espace client] Vérification ou initialisation de session impossible:', error);
    showAuthError('Impossible de vérifier ou de préparer votre espace client. Vérifiez votre connexion puis rechargez la page.');
  }
})();
