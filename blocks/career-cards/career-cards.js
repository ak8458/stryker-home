import decorateCardCollection from '../../scripts/card-collection.js';

export default function decorate(block) {
  const list = decorateCardCollection(block, 'career-cards', 1000);
  list.setAttribute('aria-label', 'Careers at Stryker');
}
