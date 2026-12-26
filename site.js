/* =====================================================
   ОБЩИЕ ЧАСТИ САЙТА: шапка и подвал
   --------------------------------------------------
   Шапка и подвал одинаковые на каждой странице, поэтому они лежат здесь,
   в одном месте. Поправишь тут — поменяется на всех страницах сразу.

   Как подключить на странице:
   1) в <head> одна строка:        <script src="site.js"></script>
   2) в <body> вместо шапки:       <site-header active="works"></site-header>
   3) в самом низу вместо подвала: <site-footer></site-footer>

   active — какой пункт меню подчёркнут: about | works | archive | contact
            (пусто = ничего не подчёркнуто)
   home   — ставь только на главной странице: тогда ссылки меню просто
            прокручивают её вниз, а не открывают страницу заново
   ===================================================== */
(() => {

  /* ---------- НАСТРОЙКИ: ШАПКА ---------- */
  const HOME = '/';          // файл главной страницы
  const LOGO = '/img/logo.png';        // логотип слева
  // Пункты меню слева направо. target — id раздела на главной странице.
  const NAV = [
    { key: 'works',     text: 'работы',    target: 'works' },
    { key: 'about',     text: 'обо мне',   target: 'about' },
    { key: 'archive',   text: 'архив',     target: 'archive' },
    { key: 'materials', text: 'материалы', page: '/materials' },
    { key: 'contact',   text: 'связь',     target: 'contact' },
  ];


  /* ---------- НАСТРОЙКИ: ПОДВАЛ ---------- */
  const WORDMARK  = 'asyadefo';                                // большая надпись
  const COPYRIGHT = '© asyadefo 2026. all rights reserved.';
  const CONTACTS = [
    // label — слово слева, text — что написано, href — куда ведёт, underline:false — без подчёркивания
    { label: 'почта',    text: 'asyadefo@mail.ru',  href: 'mailto:asyadefo@mail.ru',        underline: false },
    { label: 'канал',    text: '@asyadefo_channel', href: 'https://t.me/asyadefo_channel' },
    { label: 'телеграм', text: '@asyadefo',         href: 'https://t.me/asyadefo' },
  ];


  /* ---------- ШАПКА (не трогать) ---------- */
  class SiteHeader extends HTMLElement {
    connectedCallback() {
      const home = this.hasAttribute('home') || /^\/(index\.html)?$/.test(location.pathname);
      const active = this.getAttribute('active') || '';
      const url = t => home ? '#' + t : HOME + '#' + t;
      const links = NAV.map(n =>
        `<a href="${n.page || url(n.target)}"${n.key === active ? ' class="active"' : ''}>${n.text}</a>`).join('');
      this.innerHTML =
        `<header class="header">` +
        `<a class="logo" href="${home ? '#top' : HOME}" aria-label="asyadefo"><img src="${LOGO}" alt="asyadefo"></a>` +
        `<button class="burger" type="button" aria-label="Меню" aria-expanded="false"><span></span><span></span><span></span></button>` +
        `<nav class="nav">${links}</nav></header>`;

      // бургер на телефоне
      const header = this.querySelector('.header'), burger = this.querySelector('.burger');
      const toggle = open => {
        header.classList.toggle('is-open', open);
        document.documentElement.classList.toggle('menu-open', open);
        burger.setAttribute('aria-expanded', open);
      };
      // телефон: в самом верху главной и материалов — только белый кружок, без логотипа
      const top = () => {
        const hero = home && document.querySelector('.hero');
        const limit = hero ? hero.offsetHeight - header.offsetHeight : (location.pathname.startsWith('/materials') ? 20 : 0);
        header.classList.toggle('is-top', scrollY < limit);
      };
      addEventListener('scroll', top, { passive: true });
      addEventListener('resize', top);
      addEventListener('load', top);
      document.addEventListener('DOMContentLoaded', top);
      burger.addEventListener('click', () => toggle(!header.classList.contains('is-open')));
      header.querySelector('.nav').addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
      addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
    }
  }

  /* ---------- ПОДВАЛ (не трогать) ---------- */
  class SiteFooter extends HTMLElement {
    connectedCallback() {
      // сюда ведут все кнопки «связаться». На главной свой блок «связь» уже есть, там подвал id не берёт
      if (!document.getElementById('contact')) this.id = 'contact';
      const rows = CONTACTS.map(c => {
        const ext = /^https?:/.test(c.href) ? ' target="_blank" rel="noopener"' : '';
        const cls = c.underline === false ? ' class="plain"' : '';
        return `<li><span>${c.label}</span><a href="${c.href}"${cls}${ext}>${c.text}</a></li>`;
      }).join('');
      this.innerHTML =
        `<footer class="footer">` +
        `<div class="footer__mark"><span aria-label="${WORDMARK}">${WORDMARK}</span></div>` +
        `<div class="footer__info"><ul class="footer__list">${rows}</ul>` +
        `<p class="footer__copy">${COPYRIGHT}</p></div></footer>`;

      // большая надпись растягивается до нужной ширины (≈ 61% экрана, на телефоне — на всю ширину)
      const mark = this.querySelector('.footer__mark span');
      const fit = () => {
        const wide = window.matchMedia('(min-width: 701px)').matches;
        const target = window.innerWidth * (wide ? 0.6075 : 0.918);
        mark.style.fontSize = '100px';
        const w = mark.getBoundingClientRect().width;
        if (w) mark.style.fontSize = (100 * target / w) + 'px';
      };
      fit();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      window.addEventListener('resize', fit);
    }
  }

  customElements.define('site-header', SiteHeader);
  customElements.define('site-footer', SiteFooter);

  /* ---------- СТРАНИЦЫ ПРОЕКТОВ: галерея ---------- */
  // Если файла картинки/видео ещё нет — вместо битой иконки серая заглушка
  document.addEventListener('error', e => {
    const t = e.target;
    if (t && (t.tagName === 'IMG' || t.tagName === 'VIDEO') && t.closest && t.closest('.case-gallery')) {
      t.classList.add('is-missing');
    }
  }, true);

  // Видео в галерее играют, пока видны на экране, и стоят, когда их не видно
  document.addEventListener('DOMContentLoaded', () => {
    const vids = document.querySelectorAll('.case-gallery video');
    if (!vids.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); });
    }, { rootMargin: '120px' });
    vids.forEach(v => { v.muted = true; io.observe(v); });
  });
})();

/* чистый адрес, переход к разделу и фавикон */
(() => {
  if (/\/index\.html$/.test(location.pathname)) {
    history.replaceState(null, '', location.pathname.replace(/index\.html$/, '') + location.search + location.hash);
  }
  // пришли с другой страницы по адресу /#раздел: прокручиваем к разделу и убираем # из адреса.
  // Не ждём загрузки всех картинок, иначе # долго висит в строке
  function toSection() {
    let id = decodeURIComponent(location.hash.slice(1));
    if (id === 'portfolio-works') id = 'works';          // старые ссылки «Все работы»
    const target = id && document.getElementById(id);
    if (!target) return;
    const go = () => target.scrollIntoView({ behavior: 'instant' });
    history.replaceState(null, '', location.pathname + location.search);
    go();
    let touched = false;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, () => { touched = true; }, { once: true, passive: true }));
    // пока подгружаются шрифты и картинки, страница может «поехать»: поправляем, если человек ещё не листал сам
    const again = () => { if (!touched) go(); };
    document.fonts?.ready.then(again);
    [300, 1000].forEach(ms => setTimeout(again, ms));
    addEventListener('load', again, { once: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', toSection);
  else toSection();

  addEventListener('load', () => {
    if (document.querySelector('link[rel~="icon"]')) return;
    fetch('/').then(r => r.text()).then(html => {
      new DOMParser().parseFromString(html, 'text/html').querySelectorAll('link[rel~="icon"]').forEach(link => {
        const copy = link.cloneNode();
        copy.href = new URL(link.getAttribute('href'), location.origin + '/').href;
        document.head.append(copy);
      });
    }).catch(() => {});
  });
})();


/* ===== ДОБАВЛЕНО: без висячих предлогов. Вставить в самый конец site.js ===== */
(() => {
  // после этих слов строка не переносится
  const SHORT = /^[«("„]*(а|в|во|и|к|ко|о|об|с|со|у|я|на|по|за|из|от|до|не|ни|но|же|ли|бы|для|без|над|под|при|про|или|что|как|это|мое|моё)$/i;
  const BLOCK = 'p,div,li,h1,h2,h3,h4,a,button,section,figcaption';

  function fix() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let word = '', block = null, node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 1) { if (node.tagName === 'BR') word = ''; continue; }
      const parent = node.parentElement;
      if (parent.closest('script,style')) continue;
      const own = parent.closest(BLOCK);
      if (own !== block) { block = own; word = ''; }
      // идём по буквам: так работает и там, где текст разбит на буквы «печатной машинкой»
      let out = '';
      for (const ch of node.nodeValue) {
        if (/\s/.test(ch)) {
          out += SHORT.test(word) || out.endsWith('\u00a0') ? '\u00a0' : ch;
          if (!SHORT.test(word)) word = '';
        } else {
          if (out.endsWith('\u00a0')) word = '';
          if (ch === '—' && /\s$/.test(out)) out = out.slice(0, -1) + '\u00a0';
          word += ch;
          out += ch;
        }
      }
      if (/\u00a0$/.test(out)) word = '';
      if (out !== node.nodeValue) node.nodeValue = out;
    }
  }

  function start() {
    fix();
    // новые тексты (карточки материалов, окно архива) тоже обрабатываем
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; fix(); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
