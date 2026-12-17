import decorateCardCollection from '../../scripts/card-collection.js';
import setupCarousel from '../../scripts/carousel.js';
import TEXT_COLORS from '../../scripts/colors.js';
import { MEDIA_SELECTOR } from '../../scripts/media.js';

export default function decorate(block) {
  const imageZoom = [...block.children].map((row) => {
    const mediaCell = row.children[0];
    const marker = mediaCell?.firstElementChild;
    if (!mediaCell?.querySelector(MEDIA_SELECTOR)
      || !marker?.matches('p') || marker.querySelector('a, picture, img, video, .video-preview')
      || marker.textContent.trim().toLowerCase() !== 'zoom') return false;

    marker.remove();
    if (mediaCell.querySelector('video, .video-preview')) return false;
    mediaCell.querySelectorAll('p:has(picture), p:has(> img)').forEach((paragraph) => {
      paragraph.replaceWith(...paragraph.childNodes);
    });
    return true;
  });
  const labelColors = [...block.children].map((row) => {
    const colorCell = row.children[2];
    if (!colorCell) return '';
    const color = colorCell.textContent.trim().toLowerCase();
    colorCell.remove();
    if (!color) return '';
    if (!Object.hasOwn(TEXT_COLORS, color)) {
      // eslint-disable-next-line no-console
      console.warn(`Cards: unsupported label color "${color}". Use blue, purple, green, or yellow.`);
      return '';
    }
    return TEXT_COLORS[color];
  });

  const horizontal = block.classList.contains('horizontal');
  let columns = 4;
  if (horizontal) columns = 2;
  else if (block.classList.contains('3-card-grid')) columns = 3;
  block.style.setProperty('--cards-columns', columns);

  const list = decorateCardCollection(block, 'cards', horizontal ? 1000 : 750);
  [...list.children].forEach((item, index) => {
    if (imageZoom[index]) item.classList.add('cards-image-zoom');
    if (labelColors[index]) {
      item.style.setProperty('--cards-label-color', labelColors[index]);
    }
  });
  list.querySelectorAll('.cards-content').forEach((content) => {
    const [label, text] = content.children;
    if (!label?.classList.contains('cards-label')
      || !text?.matches('p') || !text.textContent.trim()
      || text.querySelector('a, strong, picture, img, video')) return;

    const metadata = document.createElement('div');
    metadata.className = 'cards-metadata';
    label.before(metadata);
    metadata.append(label, text);
  });
  list.setAttribute('aria-label', 'Cards');
  setupCarousel(block, list);
}
