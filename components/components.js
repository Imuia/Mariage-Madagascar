/* Mariage Madagascar — composants globaux + SEO + favicon */
(function(){
  'use strict';

  async function mount(selector, url){
    const target=document.querySelector(selector);
    if(!target) return;

    try{
      const response=await fetch(url,{cache:'no-store'});
      if(!response.ok) throw new Error('HTTP '+response.status+' — '+url);
      target.innerHTML=await response.text();

      // Ré-exécute les scripts éventuels contenus dans le fragment.
      target.querySelectorAll('script').forEach(oldScript=>{
        const s=document.createElement('script');
        for(const attr of oldScript.attributes) s.setAttribute(attr.name,attr.value);
        s.textContent=oldScript.textContent;
        oldScript.replaceWith(s);
      });
    }catch(error){
      console.error('Composant global impossible à charger:',url,error);
    }
  }

  function ensureSeoAndFavicon(){
    const robotsContent = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
    let robots = document.head.querySelector('meta[name="robots"]');

    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', robotsContent);

    // Utilise le logo officiel comme favicon.
    let favicon = document.head.querySelector('link[rel~="icon"]');
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.setAttribute('rel', 'icon');
      document.head.appendChild(favicon);
    }
    favicon.setAttribute('href', 'https://www.mariage-madagascar.com/assets/logo/logo-mariage-madagascar.2.png');
    favicon.setAttribute('type', 'image/png');
  }

  function loadTranslations(){
    if(document.querySelector('script[data-mm-translations]')) return;
    const script=document.createElement('script');
    script.src='/components/translations.js';
    script.defer=true;
    script.dataset.mmTranslations='true';
    document.head.appendChild(script);
  }

  function initGlobalComponents(){
    ensureSeoAndFavicon();
    loadTranslations();
    mount('[data-global-header]','/components/header.html');
    mount('[data-global-footer]','/components/footer.html');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGlobalComponents, { once: true });
  } else {
    initGlobalComponents();
  }
})();
