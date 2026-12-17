import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

function createSearchForm() {
  const form = document.createElement('form');
  form.className = 'header-search';
  form.method = 'get';
  form.role = 'search';
  form.action = 'https://www.stryker.com/us/en/search.html';

  const label = document.createElement('label');
  label.className = 'header-search-label';
  const labelText = document.createElement('span');
  labelText.className = 'visually-hidden';
  labelText.textContent = 'Search this site';
  const input = document.createElement('input');
  input.type = 'search';
  input.name = 'q';
  input.placeholder = 'Search this site';
  input.autocomplete = 'off';
  label.append(labelText, input);

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'header-search-submit';
  button.setAttribute('aria-label', 'Submit search');
  form.append(label, button);
  return form;
}

export default async function decorate(block) {
  const navMeta = getMetadata('nav');
  const navPath = navMeta ? new URL(navMeta, window.location).pathname : '/nav';
  const fragment = await loadFragment(navPath);
  if (!fragment) throw new Error(`Unable to load navigation fragment: ${navPath}`);

  const [brand, utility, country, , primary, information] = [...fragment.children];
  const wrapper = document.createElement('div');
  wrapper.className = 'header-inner';

  const utilityBar = document.createElement('div');
  utilityBar.className = 'header-utility';

  if (brand) {
    brand.classList.add('header-brand');
    brand.querySelectorAll('img').forEach((img) => {
      img.loading = 'eager';
    });
    const logo = brand.querySelector('.icon-header-logo');
    if (logo && !logo.closest('a')) {
      const link = document.createElement('a');
      link.href = '/';
      link.setAttribute('aria-label', 'Stryker home');
      logo.replaceWith(link);
      link.append(logo);
    }
    utilityBar.append(brand);
  }
  if (utility) {
    utility.classList.add('header-links');
    utilityBar.append(utility);
  }
  if (country) {
    country.classList.add('header-country');
    utilityBar.append(country);
  }

  const searchContainer = document.createElement('div');
  searchContainer.className = 'header-search-container';
  searchContainer.append(createSearchForm());
  utilityBar.append(searchContainer);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'header-toggle';
  toggle.setAttribute('aria-label', 'Open navigation');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'primary-navigation');
  toggle.innerHTML = '<span></span><span></span><span></span>';
  utilityBar.append(toggle);

  const primaryBar = document.createElement('div');
  primaryBar.className = 'header-primary';
  primaryBar.id = 'primary-navigation';
  primaryBar.setAttribute('role', 'navigation');
  primaryBar.setAttribute('aria-label', 'Primary navigation');
  const primaryList = primary?.querySelector('ul');
  const dropdowns = [];
  if (primaryList) {
    primaryList.setAttribute('aria-label', 'Primary navigation');
    primaryBar.append(primaryList);
    [...primaryList.children].forEach((item, index) => {
      const lists = [...item.children].filter((child) => child.matches('ul'));
      if (!lists.length) return;
      const headingGroup = lists.findIndex((list) => [...list.children].some((entry) => (
        !entry.querySelector('a') && entry.textContent.trim()
      )));
      lists.forEach((list, groupIndex) => {
        if (headingGroup === -1 || groupIndex < headingGroup) {
          list.classList.add('header-dropdown-overview');
        }
        [...list.children].forEach((entry) => {
          if (!entry.querySelector('a') && entry.textContent.trim()) {
            entry.classList.add('header-dropdown-heading');
          }
        });
      });
      const panel = document.createElement('div');
      panel.className = 'header-dropdown';
      panel.id = `header-dropdown-${index}`;
      panel.hidden = true;
      panel.append(...lists);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'header-dropdown-toggle';
      const link = item.querySelector('a');
      button.textContent = link?.textContent.trim() || 'Menu';
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', panel.id);
      button.addEventListener('click', () => {
        const open = panel.hidden;
        dropdowns.forEach(({ control, content }) => {
          control.setAttribute('aria-expanded', 'false');
          content.hidden = true;
        });
        panel.hidden = !open;
        button.setAttribute('aria-expanded', `${open}`);
      });
      dropdowns.push({ control: button, content: panel });
      if (link) {
        const label = link.closest('p') || link;
        label.replaceWith(button);
      } else {
        item.prepend(button);
      }
      item.append(panel);
    });
  }
  if (information) {
    information.classList.add('header-information');
    primaryBar.append(information);
  }

  const closeMenu = () => {
    block.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    dropdowns.forEach(({ control, content }) => {
      control.setAttribute('aria-expanded', 'false');
      content.hidden = true;
    });
  };
  toggle.addEventListener('click', () => {
    const open = !block.classList.contains('is-open');
    block.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', `${open}`);
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' && event.code !== 'Escape') return;
    const expanded = dropdowns.find(({ content }) => !content.hidden);
    if (expanded) {
      expanded.content.hidden = true;
      expanded.control.setAttribute('aria-expanded', 'false');
      expanded.control.focus();
    } else if (block.classList.contains('is-open')) {
      closeMenu();
      toggle.focus();
    }
  });
  block.addEventListener('focusout', (event) => {
    if (!block.contains(event.relatedTarget)) closeMenu();
  });
  document.addEventListener('click', (event) => {
    if (!block.contains(event.target)) closeMenu();
  });
  window.matchMedia('(min-width: 900px)').addEventListener('change', closeMenu);
  primaryBar.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });

  wrapper.append(utilityBar, primaryBar);
  block.replaceChildren(wrapper);
}
