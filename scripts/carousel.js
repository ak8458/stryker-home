function getPageOffsets(track, items) {
  const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
  const itemWidth = items[0].getBoundingClientRect().width;
  if (!itemWidth || maxScroll <= 2) return [0];

  const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
  const visibleItems = Math.max(1, Math.floor((track.clientWidth + gap + 1) / (itemWidth + gap)));
  const firstLeft = items[0].getBoundingClientRect().left;
  const offsets = [];
  for (let index = 0; index < items.length; index += visibleItems) {
    offsets.push(Math.min(items[index].getBoundingClientRect().left - firstLeft, maxScroll));
  }
  return offsets;
}

export default function setupCarousel(block, track) {
  const items = [...track.children];
  if (items.length < 2) return;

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
  controls.hidden = true;
  dots.hidden = true;
  block.append(controls, dots);

  const previous = controls.querySelector('.carousel-previous');
  const next = controls.querySelector('.carousel-next');
  let pageCount = 0;
  let pageOffsets = [0];
  let frame = 0;

  const scrollToPage = (index) => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    track.scrollTo({ left: pageOffsets[index], behavior });
  };

  const getCurrentPage = () => pageOffsets.reduce((closest, offset, index) => (
    Math.abs(offset - track.scrollLeft) < Math.abs(pageOffsets[closest] - track.scrollLeft)
      ? index : closest
  ), 0);

  const update = () => {
    pageOffsets = getPageOffsets(track, items);
    const nextPageCount = pageOffsets.length;
    const isCarousel = nextPageCount > 1;
    block.classList.toggle('is-carousel', isCarousel);
    controls.hidden = !isCarousel;
    dots.hidden = !isCarousel;

    if (isCarousel) {
      block.setAttribute('role', 'region');
      block.setAttribute('aria-roledescription', 'carousel');
      block.setAttribute('aria-label', 'Cards');
    } else {
      block.removeAttribute('role');
      block.removeAttribute('aria-roledescription');
      block.removeAttribute('aria-label');
      track.scrollLeft = 0;
    }
    items.forEach((item, index) => {
      if (isCarousel) {
        item.setAttribute('aria-roledescription', 'slide');
        item.setAttribute('aria-label', `${index + 1} of ${items.length}`);
      } else {
        item.removeAttribute('aria-roledescription');
        item.removeAttribute('aria-label');
      }
    });

    if (nextPageCount !== pageCount) {
      pageCount = nextPageCount;
      dots.replaceChildren();
      for (let index = 0; isCarousel && index < pageCount; index += 1) {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', `Show carousel page ${index + 1} of ${pageCount}`);
        button.addEventListener('click', () => scrollToPage(index));
        item.append(button);
        dots.append(item);
      }
    }

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const pageIndex = getCurrentPage();
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= maxScroll - 2;
    dots.querySelectorAll('button').forEach((button, index) => {
      if (index === pageIndex) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  };

  previous.addEventListener('click', () => {
    const current = getCurrentPage();
    scrollToPage(Math.max(0, current - 1));
  });
  next.addEventListener('click', () => {
    const current = getCurrentPage();
    scrollToPage(Math.min(pageCount - 1, current + 1));
  });
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }, { passive: true });

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(update);
    observer.observe(track);
    observer.observe(items[0]);
  } else {
    window.addEventListener('resize', update);
  }
  update();
}
