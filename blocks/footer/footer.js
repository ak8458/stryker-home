import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  // load footer as fragment
  const footerMeta = getMetadata('footer');
  const footerPath = footerMeta ? new URL(footerMeta, window.location).pathname : '/footer';
  const fragment = await loadFragment(footerPath);
  if (!fragment) throw new Error(`Unable to load footer fragment: ${footerPath}`);

  // decorate footer DOM
  block.textContent = '';
  const footer = document.createElement('div');
  footer.className = 'footer-inner';
  [...fragment.children].forEach((section) => {
    if (!section.textContent.trim() && !section.querySelector('img')) return;
    if (section.querySelector('img')) section.classList.add('footer-social');
    else if (!footer.querySelector('.footer-legal')) section.classList.add('footer-legal');
    else section.classList.add('footer-secondary');
    footer.append(section);
  });

  block.append(footer);
}
