/* Mariage Madagascar — traductions des composants communs uniquement.
   Les pages et fonctionnalités existantes ne sont pas modifiées. */
(function () {
  'use strict';

  const dictionaries = {
    fr: {},
    en: {
      'Destinations':'Destinations','Mariage':'Wedding','Services':'Services','Blog':'Blog',
      'Lunes de Miel':'Honeymoons','Inspirations':'Inspiration','Se connecter / S’inscrire':'Log in / Sign up',
      'Demander un devis':'Request a quote','Expertises':'Our Expertise','Contact & Siège':'Contact & Headquarters',
      'MADAGASCAR':'MADAGASCAR','USA':'USA','Newsletter':'Newsletter','Votre email':'Your email',
      'Tous droits réservés.':'All rights reserved.','Mentions Légales':'Legal Notice',
      'Politique de Confidentialité':'Privacy Policy','CGV':'Terms and Conditions',
      'CGV Transport aérien':'Air Travel Terms and Conditions','Fait avec passion à Madagascar':'Made with passion in Madagascar',
      'Accueil — Mariage Madagascar':'Home — Mariage Madagascar',
      'Afficher le menu mobile':'Show mobile menu','Ouvrir / fermer le menu mobile':'Open / close mobile menu'
    },
    ru: {
      'Destinations':'Направления','Mariage':'Свадьба','Services':'Услуги','Blog':'Блог',
      'Lunes de Miel':'Медовый месяц','Inspirations':'Идеи','Se connecter / S’inscrire':'Войти / Зарегистрироваться',
      'Demander un devis':'Запросить предложение','Expertises':'Наши услуги','Contact & Siège':'Контакты и офис',
      'MADAGASCAR':'МАДАГАСКАР','USA':'США','Newsletter':'Рассылка','Votre email':'Ваш электронный адрес',
      'Tous droits réservés.':'Все права защищены.','Mentions Légales':'Правовая информация',
      'Politique de Confidentialité':'Политика конфиденциальности','CGV':'Условия продажи',
      'CGV Transport aérien':'Условия авиаперевозки','Fait avec passion à Madagascar':'С любовью создано на Мадагаскаре',
      'Accueil — Mariage Madagascar':'Главная — Mariage Madagascar',
      'Afficher le menu mobile':'Показать мобильное меню','Ouvrir / fermer le menu mobile':'Открыть / закрыть мобильное меню'
    },
    ar: {
      'Destinations':'الوجهات','Mariage':'الزفاف','Services':'الخدمات','Blog':'المدونة',
      'Lunes de Miel':'شهر العسل','Inspirations':'أفكار وإلهام','Se connecter / S’inscrire':'تسجيل الدخول / إنشاء حساب',
      'Demander un devis':'طلب عرض سعر','Expertises':'خبراتنا','Contact & Siège':'الاتصال والمقر',
      'MADAGASCAR':'مدغشقر','USA':'الولايات المتحدة','Newsletter':'النشرة البريدية','Votre email':'بريدك الإلكتروني',
      'Tous droits réservés.':'جميع الحقوق محفوظة.','Mentions Légales':'الإشعارات القانونية',
      'Politique de Confidentialité':'سياسة الخصوصية','CGV':'الشروط والأحكام',
      'CGV Transport aérien':'شروط النقل الجوي','Fait avec passion à Madagascar':'صُنع بشغف في مدغشقر',
      'Accueil — Mariage Madagascar':'الرئيسية — Mariage Madagascar',
      'Afficher le menu mobile':'عرض قائمة الهاتف','Ouvrir / fermer le menu mobile':'فتح / إغلاق قائمة الهاتف'
    },
    mg: {
      'Destinations':'Toerana','Mariage':'Fanambadiana','Services':'Tolotra','Blog':'Bilaogy',
      'Lunes de Miel':'Volan-tantely','Inspirations':'Hevitra','Se connecter / S’inscrire':'Hiditra / Hisoratra anarana',
      'Demander un devis':'Mangataka tombam-bidy','Expertises':'Ny fahaiza-manao','Contact & Siège':'Fifandraisana sy foibe',
      'MADAGASCAR':'MADAGASIKARA','USA':'ETAZONIA','Newsletter':'Vaovao amin’ny mailaka','Votre email':'Adiresy mailakao',
      'Tous droits réservés.':'Zo rehetra voatokana.','Mentions Légales':'Fampahafantarana ara-dalàna',
      'Politique de Confidentialité':'Politika momba ny tsiambaratelo','CGV':'Fepetra ankapobeny',
      'CGV Transport aérien':'Fepetra momba ny fitaterana an’habakabaka','Fait avec passion à Madagascar':'Natao tamim-pitiavana eto Madagasikara',
      'Accueil — Mariage Madagascar':'Fandraisana — Mariage Madagascar',
      'Afficher le menu mobile':'Asehoy ny menio finday','Ouvrir / fermer le menu mobile':'Sokafy / akatona ny menio finday'
    },
    es: {
      'Destinations':'Destinos','Mariage':'Bodas','Services':'Servicios','Blog':'Blog',
      'Lunes de Miel':'Lunas de miel','Inspirations':'Inspiración','Se connecter / S’inscrire':'Iniciar sesión / Registrarse',
      'Demander un devis':'Solicitar presupuesto','Expertises':'Especialidades','Contact & Siège':'Contacto y sede',
      'MADAGASCAR':'MADAGASCAR','USA':'EE. UU.','Newsletter':'Boletín','Votre email':'Tu correo electrónico',
      'Tous droits réservés.':'Todos los derechos reservados.','Mentions Légales':'Aviso legal',
      'Politique de Confidentialité':'Política de privacidad','CGV':'Términos y condiciones',
      'CGV Transport aérien':'Condiciones del transporte aéreo','Fait avec passion à Madagascar':'Hecho con pasión en Madagascar',
      'Accueil — Mariage Madagascar':'Inicio — Mariage Madagascar',
      'Afficher le menu mobile':'Mostrar menú móvil','Ouvrir / fermer le menu mobile':'Abrir / cerrar menú móvil'
    }
  };

  const languageNames = ['fr','en','ru','ar','mg','es'];
  const storageKey = 'mm-language';

  function translateTextNodes(root, dictionary) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const original = node.nodeValue;
      const trimmed = original.trim();
      if (!trimmed || !dictionary[trimmed]) return;
      node.nodeValue = original.replace(trimmed, dictionary[trimmed]);
    });
  }

  function applyLanguage(language) {
    const lang = languageNames.includes(language) ? language : 'fr';
    const dictionary = dictionaries[lang] || {};
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    translateTextNodes(document.body, dictionary);
    document.querySelectorAll('input[placeholder]').forEach(el => {
      const value = el.getAttribute('placeholder');
      if (dictionary[value]) el.setAttribute('placeholder', dictionary[value]);
    });
    document.querySelectorAll('[aria-label]').forEach(el => {
      const value = el.getAttribute('aria-label');
      if (dictionary[value]) el.setAttribute('aria-label', dictionary[value]);
    });

    const selector = document.getElementById('mm-language-selector');
    if (selector && selector.value !== lang) selector.value = lang;
    try { localStorage.setItem(storageKey, lang); } catch (_) {}
  }

  function init() {
    let saved = 'fr';
    try { saved = localStorage.getItem(storageKey) || 'fr'; } catch (_) {}
    const selector = document.getElementById('mm-language-selector');
    if (selector) {
      selector.value = saved;
      selector.addEventListener('change', () => applyLanguage(selector.value));
    }
    applyLanguage(saved);

    // Le header/footer étant injectés après le chargement, on traduit aussi
    // les composants lorsqu'ils apparaissent, sans modifier leur structure.
    const observer = new MutationObserver(() => {
      const lang = document.documentElement.lang || 'fr';
      translateTextNodes(document.body, dictionaries[lang] || {});
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();