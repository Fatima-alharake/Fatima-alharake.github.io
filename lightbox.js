(function () {
  const selector = '.figure-container img, img.demo';
  const images = Array.from(document.querySelectorAll(selector));
  if (!images.length) return;

  // Build lightbox DOM
  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Zoomed image preview');
  overlay.innerHTML = `
    <button type="button" class="lightbox-close" aria-label="Close">&times;</button>
    <button type="button" class="lightbox-nav lightbox-prev" aria-label="Previous image">&#8249;</button>
    <div class="lightbox-stage">
      <img class="lightbox-img" src="" alt="" />
    </div>
    <button type="button" class="lightbox-nav lightbox-next" aria-label="Next image">&#8250;</button>
    <div class="lightbox-caption"></div>
  `;
  document.body.appendChild(overlay);

  const stage = overlay.querySelector('.lightbox-stage');
  const lightboxImg = overlay.querySelector('.lightbox-img');
  const captionEl = overlay.querySelector('.lightbox-caption');
  const closeBtn = overlay.querySelector('.lightbox-close');
  const prevBtn = overlay.querySelector('.lightbox-prev');
  const nextBtn = overlay.querySelector('.lightbox-next');

  let currentIndex = -1;

  if (images.length <= 1) {
    prevBtn.style.display = 'none';
    nextBtn.style.display = 'none';
  }

  function getCaption(img) {
    const figure = img.closest('figure');
    if (figure) {
      const figcaption = figure.querySelector('figcaption');
      if (figcaption) return figcaption.textContent.trim();
    }
    return img.alt || '';
  }

  function showImage(index) {
    currentIndex = (index + images.length) % images.length;
    const img = images[currentIndex];
    stage.classList.remove('zoomed');
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || '';
    const caption = getCaption(img);
    captionEl.textContent = caption;
    captionEl.style.display = caption ? 'block' : 'none';
  }

  function openLightbox(index) {
    showImage(index);
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    overlay.classList.remove('open');
    stage.classList.remove('zoomed');
    document.body.style.overflow = '';
  }

  images.forEach((img, index) => {
    img.classList.add('zoomable-img');
    img.setAttribute('tabindex', '0');
    img.setAttribute('title', 'Click to zoom');
    img.addEventListener('click', () => openLightbox(index));
    img.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  // Toggle deeper zoom when clicking the image inside the lightbox
  lightboxImg.addEventListener('click', (e) => {
    e.stopPropagation();
    stage.classList.toggle('zoomed');
  });

  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  prevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showImage(currentIndex - 1);
  });

  nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showImage(currentIndex + 1);
  });

  // Close when clicking the backdrop or empty space in stage
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target === stage) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft' && images.length > 1) showImage(currentIndex - 1);
    else if (e.key === 'ArrowRight' && images.length > 1) showImage(currentIndex + 1);
  });
})();
