import { createOptimizedPicture } from '../../scripts/aem.js';
import { MEDIA_SELECTOR, setVideoHoverTarget } from '../../scripts/media.js';

export default function decorate(block) {
  const row = block.firstElementChild;
  if (!row) return;

  const cells = [...row.children];
  const content = cells.find((cell) => cell.querySelector('h1, h2, h3')) || cells[0];
  const media = cells.find((cell) => cell !== content);

  if (content) {
    content.classList.add('hero-content');
    const heading = content.querySelector('h1, h2, h3');
    if (heading) block.setAttribute('aria-labelledby', heading.id);
  }

  if (media) {
    media.classList.add('hero-media');
    if (!media.querySelector(MEDIA_SELECTOR)) media.classList.add('is-empty');
    media.querySelectorAll('.video-preview').forEach((preview) => {
      setVideoHoverTarget(preview, block);
    });
  }

  block.replaceChildren(...[content, media].filter(Boolean));
  block.querySelectorAll('picture > img').forEach((img) => {
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, true, [{ width: '2000' }]));
  });
}
