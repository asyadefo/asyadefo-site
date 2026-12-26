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
   const HOME = ROOT;                  // адрес главной: «/» (без index.html)
  const LOGO = ROOT + 'img/logo.png';        // логотип слева
  const HOME = 'index.html';          // файл главной страницы
  const LOGO = 'img/logo.png';        // логотип слева
  const NAV = [
    { key: 'works',     text: 'работы',    target: 'portfolio-works' },
    { key: 'about',     text: 'обо мне',   target: 'about' },
    { key: 'archive',   text: 'архив',     target: 'archive' },
    { key: 'materials', text: 'материалы', page: 'materials' },
    { key: 'contact',   text: 'связь',     target: 'contact' },   // «связь» всегда ведёт вниз, в подвал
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
      const home = this.hasAttribute('home');
      const active = this.getAttribute('active') || '';
      const url = t => home ? '#' + t : HOME + '#' + t;
      const links = NAV.map(n =>
        `<a href="${n.page || url(n.target)}"${n.key === active ? ' class="active"' : ''}>${n.text}</a>`).join('');
      this.innerHTML =
        `<header class="header">` +
        `<a class="logo" href="${home ? '#top' : HOME}" aria-label="asyadefo"><img src="${LOGO}" alt="asyadefo"></a>` +
        `<button class="burger" type="button" aria-label="Меню" aria-expanded="false"><i></i></button>` +
        `<nav class="nav">${links}</nav></header>`;

      // пришли с другой страницы по ссылке на раздел: доводим прокрутку, когда всё загрузилось
      if (home && location.hash) {
        addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }), { once: true });
      }

      // бургер на телефоне
      const header = this.querySelector('.header'), burger = this.querySelector('.burger');
      const toggle = open => { header.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', open); };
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




/* ===== ДОБАВЛЕНО: материалы, бургер, чистые адреса, фавикон.
   Вставить в самый конец site.js. Код выше не менять. ===== */
(() => {
  // asyadefo.ru/index.html -> asyadefo.ru
  if (/\/index\.html$/.test(location.pathname)) {
    history.replaceState(null, '', location.pathname.replace(/index\.html$/, '') + location.search + location.hash);
  }

  function setup() {
    // ссылки без .html
    document.querySelectorAll('a[href]').forEach(a => {
      const href = a.getAttribute('href');
      const clean = href
        .replace(/^\/?index\.html/, '/')
        .replace(/^\/?(materials(?:-year|-months|-wallpapers)?)\.html/, '/$1');
      if (clean !== href) a.setAttribute('href', clean);
    });

    // фавикон: если на странице его нет, берём тот же, что на главной
    if (!document.querySelector('link[rel~="icon"]')) {
      fetch('/').then(r => r.text()).then(html => {
        const page = new DOMParser().parseFromString(html, 'text/html');
        const icons = page.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]');
        icons.forEach(link => {
          const copy = link.cloneNode();
          copy.href = new URL(link.getAttribute('href'), location.origin + '/').href;
          document.head.append(copy);
        });
      }).catch(() => {});
    }

    const header = document.querySelector('.header');
    const nav = header && header.querySelector('.nav');
    if (!nav) return;

    // пункт «материалы» перед «связь», «работы» первыми, как в макете
    const find = text => [...nav.children].find(a => a.textContent.trim() === text);
    if (!find('материалы')) {
      const a = document.createElement('a');
      a.href = '/materials';
      a.textContent = 'материалы';
      if (location.pathname.startsWith('/materials')) a.className = 'active';
      nav.insertBefore(a, find('связь') || null);
    }
    if (find('работы')) nav.prepend(find('работы'));

    // бургер (на компьютере скрыт стилями)
    if (header.querySelector('.burger')) return;
    const burger = document.createElement('button');
    burger.type = 'button';
    burger.className = 'burger';
    burger.setAttribute('aria-label', 'Меню');
    burger.setAttribute('aria-expanded', 'false');
    burger.innerHTML = '<i></i>';
    header.insertBefore(burger, nav);
    const toggle = open => { header.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', open); };
    burger.addEventListener('click', () => toggle(!header.classList.contains('is-open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
  else setup();
})();
