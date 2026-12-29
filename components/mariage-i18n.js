/* Mariage Madagascar — traduction locale, sur le modèle pd-i18n.js.
   Aucune API externe. Les textes français restent la source. */
(()=>{'use strict';
if(window.MMI18n)return;
const pairs=`Destinations|Destinations|Направления|الوجهات|Toerana|Destinos
Mariage|Wedding|Свадьба|الزفاف|Fanambadiana|Bodas
Services|Services|Услуги|الخدمات|Tolotra|Servicios
Blog|Blog|Блог|المدونة|Bilaogy|Blog
Lunes de Miel|Honeymoons|Медовый месяц|شهر العسل|Volan-tantely|Lunas de miel
Se connecter / S’inscrire|Log in / Sign up|Войти / Зарегистрироваться|تسجيل الدخول / إنشاء حساب|Hiditra / Hisoratra anarana|Iniciar sesión / Registrarse
Mon compte|My account|Мой аккаунт|حسابي|Kaontiko|Mi cuenta
Demander un devis|Request a quote|Запросить предложение|طلب عرض سعر|Mangataka tombam-bidy|Solicitar presupuesto
Expertises|Our expertise|Наши услуги|خبراتنا|Ny fahaiza-manao|Especialidades
Contact & Siège|Contact & Headquarters|Контакты и офис|الاتصال والمقر|Fifandraisana sy foibe|Contacto y sede
MADAGASCAR|MADAGASCAR|МАДАГАСКАР|مدغشقر|MADAGASIKARA|MADAGASCAR
USA|USA|США|الولايات المتحدة|ETAZONIA|EE. UU.
Newsletter|Newsletter|Рассылка|النشرة البريدية|Vaovao amin’ny mailaka|Boletín
Votre email|Your email|Ваш email|بريدك الإلكتروني|Adiresy mailakao|Tu correo electrónico
© 2026 Mariage Madagascar. Tous droits réservés.|© 2026 Mariage Madagascar. All rights reserved.|© 2026 Mariage Madagascar. Все права защищены.|© 2026 Mariage Madagascar. جميع الحقوق محفوظة.|© 2026 Mariage Madagascar. Zo rehetra voatokana.|© 2026 Mariage Madagascar. Todos los derechos reservados.
Mentions Légales|Legal Notice|Правовая информация|الإشعارات القانونية|Fampahafantarana ara-dalàna|Aviso legal
Politique de Confidentialité|Privacy Policy|Политика конфиденциальности|سياسة الخصوصية|Politika momba ny tsiambaratelo|Política de privacidad
CGV|Terms and Conditions|Условия продажи|الشروط والأحكام|Fepetra ankapobeny|Términos y condiciones
CGV Transport aérien|Air Travel Terms and Conditions|Условия авиаперевозки|شروط النقل الجوي|Fepetra momba ny fitaterana an’habakabaka|Condiciones del transporte aéreo
Fait avec passion à Madagascar|Made with passion in Madagascar|Создано с любовью на Мадагаскаре|صُنع بشغف في مدغشقر|Natao tamim-pitiavana eto Madagasikara|Hecho con pasión en Madagascar
Événements Privés|Private Events|Частные мероприятия|المناسبات الخاصة|Hetsika manokana|Eventos privados
Conciergerie|Concierge Services|Консьерж-сервис|خدمات الاستقبال والإرشاد|Tolotra concierge|Conserjería
Corporate|Corporate Events|Корпоративные мероприятия|فعاليات الشركات|Hetsika ho an’ny orinasa|Eventos corporativos
Destinations & Mobilité|Destinations & Transport|Направления и транспорт|الوجهات والتنقل|Toerana sy fivezivezena|Destinos y movilidad
Sainte-Marie|Sainte-Marie|Сент-Мари|سانت ماري|Sainte-Marie|Sainte-Marie
Tuléar|Toliara|Тулеар|توليار|Toliara|Toliara
Antananarivo|Antananarivo|Антананариву|أنتانانارиву|Antananarivo|Antananarivo
Diego-Suarez|Diego-Suarez|Диего-Суарес|دييغو سواريز|Diego-Suarez|Diego-Suárez
Morondava|Morondava|Мурундава|موروندافا|Morondava|Morondava
Nosy Be|Nosy Be|Нуси-Бе|نوسي بي|Nosy Be|Nosy Be
Accueil — Mariage Madagascar|Home — Mariage Madagascar|Главная — Mariage Madagascar|الرئيسية — Mariage Madagascar|Fandraisana — Mariage Madagascar|Inicio — Mariage Madagascar
Afficher le menu mobile|Show mobile menu|Показать мобильное меню|عرض قائمة الهاتف|Asehoy ny menio finday|Mostrar menú móvil
Ouvrir / fermer le menu mobile|Open / close mobile menu|Открыть / закрыть мобильное меню|فتح / إغلاق قائمة الهاتف|Sokafy / akatona ny menio finday|Abrir / cerrar menú móvil`;
const languages=['fr','en','ru','ar','mg','es'];
const storageKey='mm-language';
const dictionaries={};
for(const line of pairs.split('\n')){
  const cols=line.split('|');
  if(cols.length!==6)continue;
  const source=key(cols[0]);
  languages.forEach((lang,i)=>{if(!dictionaries[lang])dictionaries[lang]=new Map();dictionaries[lang].set(source,cols[i]);});
}
function key(s){return String(s).trim().normalize('NFC').replace(/[’‘]/g,"'").replace(/\s+/g,' ').toLocaleLowerCase('fr');}
const textState=new WeakMap(),attrState=new WeakMap();
let lang='fr';
const excluded='script,style,noscript,svg,option,[data-mm-no-translate],.material-symbols-outlined';
function translate(source){
  const map=dictionaries[lang]||dictionaries.fr;
  return map.get(key(source))||source;
}
function translateText(node){
  const p=node.parentElement;
  if(!p||p.closest(excluded))return;
  const previous=textState.get(node);
  const source=previous&&node.data===previous.output?previous.source:node.data;
  const trimmed=source.trim();
  if(!trimmed)return;
  const translated=translate(trimmed);
  const output=source.replace(trimmed,translated);
  textState.set(node,{source,output});
  if(node.data!==output)node.data=output;
}
function translateElement(el){
  if(el.closest(excluded))return;
  for(const attr of ['placeholder','aria-label','title']){
    if(!el.hasAttribute(attr))continue;
    const current=el.getAttribute(attr);
    let state=attrState.get(el);if(!state){state={};attrState.set(el,state);}
    const old=state[attr];
    const source=old&&old.output===current?old.source:current;
    const output=translate(source);
    state[attr]={source,output};
    if(current!==output)el.setAttribute(attr,output);
  }
}
function scan(root){
  if(!root)return;
  if(root.nodeType===3){translateText(root);return;}
  if(root.nodeType!==1&&root.nodeType!==9)return;
  if(root.nodeType===1)translateElement(root);
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
  while(walker.nextNode()){
    const n=walker.currentNode;
    if(n.nodeType===3)translateText(n);
    else translateElement(n);
  }
}
function setLanguage(value){
  lang=languages.includes(value)?value:'fr';
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  scan(document.body);
  document.querySelectorAll('[data-mm-language-selector]').forEach(s=>{if(s.value!==lang)s.value=lang;});
  try{localStorage.setItem(storageKey,lang);}catch(_){}
  document.dispatchEvent(new CustomEvent('mm:language',{detail:{language:lang}}));
}
function init(){
  let saved='fr';try{saved=localStorage.getItem(storageKey)||'fr';}catch(_){}
  document.querySelectorAll('[data-mm-language-selector]').forEach(s=>{
    s.value=languages.includes(saved)?saved:'fr';
    s.addEventListener('change',()=>setLanguage(s.value));
  });
  setLanguage(saved);
  new MutationObserver(records=>{
    for(const record of records){
      if(record.type==='characterData')translateText(record.target);
      else record.addedNodes.forEach(node=>scan(node));
    }
  }).observe(document.body,{subtree:true,childList:true,characterData:true});
}
window.MMI18n={setLanguage,getLanguage:()=>lang};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();