import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  const row = block.firstElementChild;
  if (!row) return;
  const cells = [...row.children];
  const copy = cells.find((cell) => cell.querySelector('h1, h2, h3')) || cells[0];
  const media = cells.find((cell) => cell !== copy);

  if (copy) {
    copy.classList.add('digital-innovation-copy');
    const metrics = copy.querySelector('ul, ol');
    if (metrics) metrics.classList.add('digital-innovation-metrics');
  }
  if (media) {
    media.classList.add('digital-innovation-media');
    if (!media.querySelector('picture, img, a')) media.classList.add('is-empty');
  }

  block.replaceChildren(...[copy, media].filter(Boolean));
  block.querySelectorAll('picture > img').forEach((img) => {
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '1200' }]));
  });
}
