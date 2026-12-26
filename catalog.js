/* ВНУТРЕННИЕ СТРАНИЦЫ МАТЕРИАЛОВ
   img  — картинка в карточке, file — что скачивается по кнопке «Скачать».
   Просто положите свои файлы по этим путям (или поменяйте пути здесь). */
(() => {
  const card = (title, note, path, ext = 'pdf') =>
    ({ title, note, img: `/img/materials/${path}.png`, file: `/files/${path}.${ext}` });

  const MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  const SETS = { basic: 'Базовый', basic2: 'Базовый 2.0', bold: 'Для самых смелых' };

  const PAGES = {
    year: [['blue','Синий'], ['white','Белый'], ['bw','ЧБ']]
      .map(([id, name]) => card('Календарь 2027', `${name}. А4`, `year/${id}`)),
    wallpapers: [['blue','Синий'], ['white','Белый']]
      .map(([id, name]) => card('Обои 2027', `${name}. Для телефона`, `wallpapers/${id}`, 'png')),
  };
  const monthSet = set => MONTHS.map((m, i) =>
    card(m, 'Горизонтально. А5', `months/${set}/${String(i + 1).padStart(2, '0')}`));

  const grid = document.getElementById('cat-grid');

  let current = [], timer;
  const note = document.getElementById('cat-note');

  /* предпросмотр: по наведению на фото, по клику остаётся открытым */
  const peek = document.createElement('div');
  peek.className = 'peek';
  peek.innerHTML = '<img alt="Предпросмотр"><button type="button" aria-label="Закрыть">×</button>';
  document.body.append(peek);
  function show(art, pin) {
    clearTimeout(timer);
    const img = art.querySelector('img');
    if (!img) return;
    const big = peek.querySelector('img');
    big.src = img.src;
    // ставим картинку поверх её карточки, не выходя за края экрана
    const card = art.closest('.item').getBoundingClientRect();
    const ratio = img.naturalHeight / img.naturalWidth || 1;
    const top = (document.querySelector('.header')?.offsetHeight || 0) + 8;
    let w = card.width * (ratio > 1 ? .94 : 1.08);
    let h = w * ratio;
    const maxH = innerHeight - top - 8;
    if (h > maxH) { h = maxH; w = h / ratio; }
    const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
    const x = clamp(card.left + (card.width - w) / 2, 8, document.documentElement.clientWidth - w - 8);
    const y = clamp(card.top + (card.height - h) / 2, top, innerHeight - h - 8);
    Object.assign(big.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    peek.classList.add('is-open');
    peek.classList.toggle('is-pinned', !!pin);
  }
  function hide() { clearTimeout(timer); peek.classList.remove('is-open', 'is-pinned'); }
  peek.addEventListener('click', hide);
  addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  addEventListener('scroll', () => { if (peek.classList.contains('is-open')) hide(); }, { passive: true });

  /* ищем файл: сначала в files/, потом картинку карточки; расширение подойдёт любое из списка */
  async function grab(c) {
    const base = c.file.replace(/\.\w+$/, ''), pic = c.img.replace(/\.\w+$/, '');
    const urls = [c.file, ...['pdf', 'png', 'jpg', 'jpeg'].map(e => `${base}.${e}`),
                  ...['png', 'jpg', 'jpeg'].map(e => `${pic}.${e}`)];
    for (const url of new Set(urls)) {
      const res = await fetch(url, { cache: 'no-cache' }).catch(() => null);
      if (res && res.ok && !(res.headers.get('content-type') || '').includes('text/html')) {
        return { blob: await res.blob(), name: url.split('/').slice(-2).join('-') };
      }
    }
    return null;
  }
  /* сообщение пишем прямо под нажатой кнопкой, чтобы его было видно */
  async function download(e, c) {
    e.preventDefault();
    const btn = e.currentTarget;
    let msg = btn.parentNode.querySelector('.item__msg');
    if (!msg) { msg = document.createElement('p'); msg.className = 'item__msg'; msg.setAttribute('role', 'status'); btn.after(msg); }
    msg.textContent = 'Скачиваю…';
    const got = await grab(c);
    if (got) saveBlob(got.blob, got.name);
    msg.textContent = got ? '' : `Файл не найден: ${c.file}`;
  }
  function saveBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    save(url, name);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  function save(href, name) {
    const a = document.createElement('a');
    a.href = href; a.download = name;
    document.body.append(a); a.click(); a.remove();
  }

  /* «Скачать все»: файлы как есть, без сжатия, в одном архиве */
  const all = document.getElementById('all');
  all.addEventListener('click', async () => {
    if (!window.JSZip) { note.textContent = 'Не удалось загрузить архиватор. Обновите страницу.'; return; }
    all.disabled = true;
    note.textContent = 'Собираю архив…';
    const zip = new JSZip(), list = current;
    let count = 0;
    await Promise.all(list.map(async c => {
      const got = await grab(c);
      if (!got) return;
      zip.file(got.name, got.blob);
      count++;
    }));
    if (count) saveBlob(await zip.generateAsync({ type: 'blob' }), `asyadefo-${c_name()}.zip`);
    note.textContent = !count ? 'Файлы пока недоступны.' : count < list.length ? `В архиве ${count} из ${list.length}: остальные ещё не добавлены.` : '';
    all.disabled = false;
  });
  const c_name = () => current[0].file.split('/').slice(2, -1).join('-');

  function render(list) {
    current = list;
    note.textContent = '';
    hide();
    grid.replaceChildren(...list.map(c => {
      const li = document.createElement('li');
      li.className = 'item';
      li.innerHTML =
        `<button type="button" class="item__art" aria-label="Посмотреть целиком: ${c.title}, ${c.note}"><img src="${c.img}" alt="" loading="lazy"></button>` +
        `<h2 class="item__title">${c.title}</h2><p class="item__note">${c.note}</p>` +
        `<a class="item__btn" href="${c.file}" download aria-label="Скачать: ${c.title}, ${c.note}">Скачать</a>`;
      // пока картинки нет, показываем путь, по которому её положить
      const rest = ['jpg', 'jpeg'];
      li.querySelector('img').addEventListener('error', e => {
        if (rest.length) e.target.src = c.img.replace(/\.\w+$/, '.' + rest.shift());
        else e.target.parentNode.textContent = c.img;
      });
      const art = li.querySelector('.item__art');
      art.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') timer = setTimeout(() => show(art), 350); });
      art.addEventListener('pointerleave', () => { if (!peek.classList.contains('is-pinned')) hide(); });
      art.addEventListener('click', () => show(art, true));
      li.querySelector('.item__btn').addEventListener('click', e => download(e, c));
      return li;
    }));
  }

  const sets = document.getElementById('sets');
  if (!sets) { render(PAGES[grid.dataset.page]); return; }

  function select(id) {
    sets.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.set === id));
    render(monthSet(id));
  }
  for (const [id, name] of Object.entries(SETS)) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.set = id; b.textContent = name;
    b.addEventListener('click', () => select(id));
    sets.append(b);
  }
  select('basic');
})();
