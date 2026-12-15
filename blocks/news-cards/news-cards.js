import decorateCardCollection from '../../scripts/card-collection.js';

export default function decorate(block) {
  const list = decorateCardCollection(block, 'news-cards');
  list.setAttribute('aria-label', 'Latest Stryker news');
}
