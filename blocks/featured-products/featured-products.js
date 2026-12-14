import setupCarousel from '../../scripts/carousel.js';
import decorateCardCollection from '../../scripts/card-collection.js';

export default function decorate(block) {
  const list = decorateCardCollection(block, 'featured-products');
  list.setAttribute('aria-label', 'Featured Stryker products');
  setupCarousel(block, list);
}
