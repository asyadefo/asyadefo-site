/* МАТЕРИАЛЫ: чтобы добавить карточку, скопируйте блок в списке ниже.
   layers — отдельные картинки стопки, от задней к передней (2 или 3).
   type и tags пока не видны на странице: они пригодятся для фильтра и поиска. */
(() => {
  const ITEMS = [
    { title: 'Календарь на год',
      text: 'Три варианта оформления календаря на 2027 год',
      href: 'materials-year.html', shape: 'year',
      layers: ['img/materials/stack/year-1.png', 'img/materials/stack/year-2.png', 'img/materials/stack/year-3.png'],
      type: 'calendar', tags: ['2027', 'год', 'печать', 'А4'] },
    { title: 'Календари по месяцам',
      text: 'Три набора календарей в разных стилях',
      href: 'materials-months.html', shape: 'months',
      layers: ['img/materials/stack/months-1.png', 'img/materials/stack/months-2.png', 'img/materials/stack/months-3.png'],
      type: 'calendar', tags: ['2027', 'месяц', 'печать', 'А5'] },
    { title: 'Обои на телефон',
      text: 'Два варианта календарей для рабочего стола',
      href: 'materials-wallpapers.html', shape: 'wallpapers',
      layers: ['img/materials/stack/wallpapers-1.png', 'img/materials/stack/wallpapers-2.png'],
      type: 'wallpaper', tags: ['2027', 'телефон', 'экран'] },
  ];

  const grid = document.getElementById('mat-grid');
  const empty = document.getElementById('mat-empty');

  // фильтр и поиск будут вызывать render() с отобранным списком
  function render(list) {
    grid.replaceChildren(...list.map(item => {
      const li = document.createElement('li');
      li.innerHTML =
        `<a class="mcard" href="${item.href}">` +
          `<span class="mcard__art mcard__art--${item.shape} n${item.layers.length}">${item.layers.map(src => `<img src="${src}" alt="">`).join('')}</span>` +
          `<span class="mcard__title">${item.title}</span>` +
          `<span class="mcard__text">${item.text}</span>` +
        `</a>`;
      return li;
    }));
    empty.hidden = list.length > 0;
  }

  render(ITEMS);

  // на телефоне нет наведения: стопка раскрывается, когда доезжает до середины экрана
  if (matchMedia('(hover: none)').matches) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-open', e.isIntersecting)),
      { rootMargin: '-30% 0px -30% 0px' });
    grid.querySelectorAll('.mcard').forEach(c => io.observe(c));
  }
})();
