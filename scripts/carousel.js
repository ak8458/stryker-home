function getPageCount(track, items) {
  if (!items.length) return 1;
  const itemWidth = items[0].getBoundingClientRect().width;
  if (!itemWidth) return 1;
  const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
  const visibleItems = Math.max(1, Math.floor((track.clientWidth + gap + 1) / (itemWidth + gap)));
  return Math.max(1, Math.ceil(items.length / visibleItems));
}

export default function setupCarousel(block, track) {
  const items = [...track.children];
  if (items.length < 2) return;

  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');
  items.forEach((item, index) => {
    item.setAttribute('aria-roledescription', 'slide');
    item.setAttribute('aria-label', `${index + 1} of ${items.length}`);
  });

  const controls = document.createElement('nav');
  controls.className = 'carousel-controls';
  controls.setAttribute('aria-label', 'Carousel controls');
  controls.innerHTML = `
    <button class="carousel-previous" type="button" aria-label="Previous items"></button>
    <button class="carousel-next" type="button" aria-label="Next items"></button>
  `;

  const dots = document.createElement('ol');
  dots.className = 'carousel-dots';
  dots.setAttribute('aria-label', 'Carousel pages');
  block.append(controls, dots);

  const previous = controls.querySelector('.carousel-previous');
  const next = controls.querySelector('.carousel-next');
  let pageCount = 0;
  let frame = 0;

  const scrollToPage = (index) => {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const left = pageCount > 1 ? (maxScroll / (pageCount - 1)) * index : 0;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    track.scrollTo({ left, behavior });
  };

  const getCurrentPage = (maxScroll) => {
    if (pageCount <= 1 || maxScroll === 0) return 0;
    return Math.round((track.scrollLeft / maxScroll) * (pageCount - 1));
  };

  const update = () => {
    const nextPageCount = getPageCount(track, items);
    if (nextPageCount !== pageCount) {
      pageCount = nextPageCount;
      dots.replaceChildren();
      for (let index = 0; index < pageCount; index += 1) {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', `Show carousel page ${index + 1} of ${pageCount}`);
        button.addEventListener('click', () => scrollToPage(index));
        item.append(button);
        dots.append(item);
      }
      block.classList.toggle('is-carousel-single-page', pageCount === 1);
    }

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const pageIndex = getCurrentPage(maxScroll);
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= maxScroll - 2;
    dots.querySelectorAll('button').forEach((button, index) => {
      if (index === pageIndex) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  };

  previous.addEventListener('click', () => {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const current = getCurrentPage(maxScroll);
    scrollToPage(Math.max(0, current - 1));
  });
  next.addEventListener('click', () => {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const current = getCurrentPage(maxScroll);
    scrollToPage(Math.min(pageCount - 1, current + 1));
  });
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }, { passive: true });

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(update);
    observer.observe(track);
  } else {
    window.addEventListener('resize', update);
  }
  update();
}
