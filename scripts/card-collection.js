import { createOptimizedPicture } from './aem.js';

function isHeaderRow(row) {
  return Boolean(row.querySelector('h1, h2') && row.querySelector('strong'));
}

function optimizePictures(root, width) {
  root.querySelectorAll('picture > img').forEach((img) => {
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: `${width}` }]));
  });
}

export default function decorateCardCollection(block, name, imageWidth = 750) {
  const rows = [...block.children];
  const headerRow = rows[0] && isHeaderRow(rows[0]) ? rows.shift() : null;
  const fragment = document.createDocumentFragment();

  if (headerRow) {
    const header = document.createElement('div');
    header.className = `${name}-header`;
    [...headerRow.children].forEach((cell, index) => {
      cell.classList.add(`${name}-header-${index ? 'detail' : 'title'}`);
      header.append(cell);
    });
    fragment.append(header);
  }

  const list = document.createElement('ul');
  list.className = `${name}-list`;
  rows.forEach((row) => {
    const cells = [...row.children];
    const imageCell = cells.find((cell) => cell.querySelector('picture, img')) || (cells.length > 1 ? cells[0] : null);
    const contentCell = cells.find((cell) => cell !== imageCell) || document.createElement('div');
    const item = document.createElement('li');
    item.className = `${name}-item`;

    if (imageCell) {
      imageCell.classList.add(`${name}-image`);
      if (!imageCell.querySelector('picture, img')) imageCell.classList.add('is-empty');
      item.append(imageCell);
    }

    contentCell.classList.add(`${name}-content`);
    item.append(contentCell);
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

  fragment.append(list);
  block.replaceChildren(fragment);
  optimizePictures(block, imageWidth);
  return list;
}
