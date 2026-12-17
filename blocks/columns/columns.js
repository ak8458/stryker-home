import { MEDIA_SELECTOR } from '../../scripts/media.js';

export default function decorate(block) {
  const firstRow = block.firstElementChild;
  if (!firstRow) {
    // eslint-disable-next-line no-console
    console.warn('Columns: expected at least one row of content.');
    return;
  }
  const cols = [...firstRow.children];
  block.classList.add(`columns-${cols.length}-cols`);

  // setup media columns
  [...block.children].forEach((row) => {
    [...row.children].forEach((col) => {
      const media = col.querySelector(MEDIA_SELECTOR);
      if (media) {
        const mediaWrapper = media.closest('div');
        if (mediaWrapper && mediaWrapper.children.length === 1) {
          mediaWrapper.classList.add('columns-img-col');
        }
      }
    });
  });
}
