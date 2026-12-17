import { createOptimizedPicture } from './aem.js';
import { MEDIA_SELECTOR, setVideoHoverTarget } from './media.js';

function optimizePictures(root, width) {
  root.querySelectorAll('picture > img').forEach((img) => {
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: `${width}` }]));
  });
}

export default function decorateCardCollection(block, name, imageWidth = 750) {
  const rows = [...block.children];
  const list = document.createElement('ul');
  list.className = `${name}-list`;
  rows.forEach((row) => {
    const cells = [...row.children];
    const imageCell = cells.find((cell) => cell.querySelector(MEDIA_SELECTOR));
    const contentCells = cells.filter((cell) => cell !== imageCell);
    const contentCell = contentCells.shift() || document.createElement('div');
    contentCells.forEach((cell) => contentCell.append(...cell.childNodes));
    const item = document.createElement('li');
    item.className = `${name}-item`;

    if (imageCell) {
      imageCell.classList.add(`${name}-image`);
      item.append(imageCell);
    }

    contentCell.classList.add(`${name}-content`);
    const label = contentCell.firstElementChild;
    if (label?.matches('p') && label.querySelector('strong')) {
      label.classList.add(`${name}-label`);
    }
    item.append(contentCell);
    item.querySelectorAll('.video-preview').forEach((preview) => {
      setVideoHoverTarget(preview, item);
    });
    const heading = contentCell.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      contentCell.querySelectorAll('a[href]').forEach((link) => {
        if (!link.getAttribute('aria-label')) {
          link.setAttribute('aria-label', `${link.textContent.trim()}: ${heading.textContent.trim()}`);
        }
      });
    }
    list.append(item);
  });

  block.replaceChildren(list);
  optimizePictures(block, imageWidth);
  return list;
}
