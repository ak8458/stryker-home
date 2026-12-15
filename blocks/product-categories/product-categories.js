import setupCarousel from '../../scripts/carousel.js';
import decorateCardCollection from '../../scripts/card-collection.js';

export default function decorate(block) {
  const list = decorateCardCollection(block, 'product-categories');
  list.setAttribute('aria-label', 'Stryker product categories');
  setupCarousel(block, list);
}
