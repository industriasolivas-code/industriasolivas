(() => {
  const catalog = document.getElementById('puertas-residenciales');
  const filters = catalog.querySelector('.doors-filters');
  const filterButtons = [...filters.querySelectorAll('[data-door-filter]')];
  const cards = [...catalog.querySelectorAll('.door-card')];
  const count = document.getElementById('doors-count');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  filters.hidden = false;
  filters.addEventListener('click', event => {
    const selected = event.target.closest('[data-door-filter]');
    if (!selected || selected.getAttribute('aria-pressed') === 'true') return;

    filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
    const category = selected.dataset.doorFilter;
    let visible = 0;
    cards.forEach(card => {
      const matches = category === 'all' || card.dataset.doorCategories.split(' ').includes(category);
      card.hidden = !matches;
      if (!matches) return;
      if (!reduceMotion.matches && typeof card.animate === 'function') {
        card.getAnimations().forEach(animation => animation.cancel());
        card.animate([{opacity: .45, transform: 'translateY(6px)'}, {opacity: 1, transform: 'translateY(0)'}], {
          duration: 230,
          delay: Math.min(visible * 12, 84),
          easing: 'ease-out',
        });
      }
      visible += 1;
    });
    count.textContent = `${visible} ${visible === 1 ? 'modelo' : 'modelos'}`;
  });

  const dialog = document.getElementById('doors-dialog');
  if (typeof dialog.showModal !== 'function') return;

  const title = document.getElementById('doors-dialog-title');
  const code = document.getElementById('doors-dialog-code');
  const info = document.getElementById('doors-dialog-info');
  const description = document.getElementById('doors-dialog-description');
  const lock = document.getElementById('doors-dialog-lock');
  const quote = document.getElementById('doors-dialog-quote');
  const image = document.getElementById('doors-dialog-image');
  const original = document.getElementById('doors-dialog-original');
  const variants = document.getElementById('doors-variants');
  const variantButtons = [...variants.querySelectorAll('[data-door-photo]')];
  const close = dialog.querySelector('.doors-dialog__close');
  let photos = [];
  let activePhoto = 0;
  let opener;

  function showPhoto(index) {
    activePhoto = index;
    image.alt = photos[index].alt;
    image.src = photos[index].href;
    original.href = photos[index].href;
    variantButtons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.doorPhoto) === index)));
  }

  function openCard(card, trigger, view) {
    const media = card.querySelector('.door-card__media');
    const cardQuote = card.querySelector('.doors-action--primary');
    const model = card.querySelector('h5').textContent;
    opener = trigger;
    title.textContent = model;
    code.textContent = card.querySelector('.door-card__code').textContent;
    description.textContent = card.querySelector('.door-card__description').textContent;
    lock.textContent = card.dataset.doorLock || 'Convencional o electrónica, según la compatibilidad del modelo.';
    quote.href = cardQuote.href;
    quote.setAttribute('aria-label', cardQuote.getAttribute('aria-label'));
    close.setAttribute('aria-label', view === 'photo' ? 'Cerrar fotografía' : 'Cerrar ficha');
    dialog.dataset.view = view;
    info.hidden = view === 'photo';

    photos = [{href: media.href, alt: media.querySelector('img').alt}];
    if (card.dataset.doorAlternate) photos.push({href: card.dataset.doorAlternate, alt: card.dataset.doorAlternateAlt});
    variants.hidden = photos.length < 2;

    showPhoto(0);
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  cards.forEach(card => {
    const media = card.querySelector('.door-card__media');
    const details = card.querySelector('[data-door-details]');
    media.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openCard(card, media, 'photo');
    });
    details.hidden = false;
    details.addEventListener('click', () => openCard(card, details, 'details'));
  });

  variants.addEventListener('click', event => {
    const button = event.target.closest('[data-door-photo]');
    if (button) showPhoto(Number(button.dataset.doorPhoto));
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (photos.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      showPhoto((activePhoto + direction + photos.length) % photos.length);
    }
  });
  dialog.addEventListener('close', () => opener?.focus({preventScroll: true}));
})();
