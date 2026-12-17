(() => {
  const works = [...document.querySelectorAll('[data-artwork]')];
  const extraWorks = document.querySelectorAll('[data-extra]');
  const showMore = document.querySelector('#show-more');
  const lightbox = document.querySelector('#lightbox');

  // La colección completa sigue disponible si JavaScript está desactivado.
  if (showMore && extraWorks.length) {
    extraWorks.forEach((work) => { work.hidden = true; });
    showMore.hidden = false;
    showMore.addEventListener('click', () => {
      extraWorks.forEach((work) => { work.hidden = false; });
      showMore.hidden = true;
      extraWorks[0].querySelector('a')?.focus();
    });
  }

  // Los enlaces abren las imágenes directamente si el navegador no admite diálogo.
  if (!lightbox || typeof lightbox.showModal !== 'function' || !works.length) return;

  const image = lightbox.querySelector('.lightbox__image');
  const title = lightbox.querySelector('#lightbox-title');
  const detail = lightbox.querySelector('#lightbox-detail');
  const description = lightbox.querySelector('.lightbox__description');
  const video = lightbox.querySelector('.lightbox__video');
  const inquiry = lightbox.querySelector('.lightbox__inquiry');
  const counter = lightbox.querySelector('.lightbox__counter');
  let current = 0;
  let returnFocus = null;

  function displayWork(index) {
    current = (index + works.length) % works.length;
    const link = works[current];
    const card = link.closest('.work');
    image.src = link.getAttribute('href');
    image.alt = link.querySelector('img').alt;
    title.textContent = card.querySelector('h4').textContent;
    detail.textContent = [
      card.querySelector('.work__technique').textContent,
      card.querySelector('.work__size').textContent,
      card.querySelector('.work__frame')?.textContent,
      card.dataset.status,
      card.dataset.status === 'Disponible' ? card.querySelector('.work__price').textContent : '',
      card.querySelector('.work__notice')?.textContent
    ].filter(Boolean).join(' · ');
    description.textContent = card.querySelector('.work__description').textContent;
    const workVideo = card.querySelector('.work__video');
    video.hidden = !workVideo;
    if (workVideo) video.href = workVideo.href;
    inquiry.hidden = card.dataset.status === 'No disponible';
    inquiry.href = `mailto:temuyi@gmail.com?subject=${encodeURIComponent(`Consulta sobre ${title.textContent}`)}`;
    counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(works.length).padStart(2, '0')}`;
  }

  function openWork(index, trigger) {
    returnFocus = trigger;
    displayWork(index);
    lightbox.showModal();
    document.body.classList.add('dialog-open');
    lightbox.querySelector('.lightbox__close').focus();
  }

  works.forEach((work, index) => {
    work.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openWork(index, work);
    });
  });

  document.querySelectorAll('[data-open-work]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = link.getAttribute('data-open-work') || link.getAttribute('href');
      const index = works.findIndex((work) => work.getAttribute('href') === target);
      if (index < 0) return;
      event.preventDefault();
      openWork(index, link);
    });
  });

  function restorePage() {
    document.body.classList.remove('dialog-open');
    returnFocus?.focus();
  }

  function closeLightbox() {
    lightbox.close();
    restorePage();
  }

  lightbox.querySelector('.lightbox__close').addEventListener('click', closeLightbox);
  lightbox.querySelector('.lightbox__prev').addEventListener('click', () => displayWork(current - 1));
  lightbox.querySelector('.lightbox__next').addEventListener('click', () => displayWork(current + 1));
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); displayWork(current - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); displayWork(current + 1); }
  });
  lightbox.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeLightbox();
  });
  lightbox.addEventListener('close', () => {
    if (!lightbox.open) restorePage();
  });
})();
