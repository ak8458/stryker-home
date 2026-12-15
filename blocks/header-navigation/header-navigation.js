function createSearchForm(source) {
  const form = document.createElement('form');
  form.className = 'header-search';
  form.method = 'get';
  form.role = 'search';
  form.action = source?.href || 'https://www.stryker.com/us/en/search.html';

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

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  const utilityCells = [...rows[0].children];
  const brand = utilityCells[0];
  const utility = utilityCells[1];
  const search = utilityCells[2] || document.createElement('div');
  const primary = rows[1]?.firstElementChild || document.createElement('div');
  const wrapper = document.createElement('div');
  wrapper.className = 'header-navigation-inner';

  const utilityBar = document.createElement('div');
  utilityBar.className = 'header-navigation-utility';

  if (brand) {
    brand.classList.add('header-navigation-brand');
    utilityBar.append(brand);
  }
  if (utility) {
    utility.classList.add('header-navigation-links');
    utilityBar.append(utility);
  }

  const searchLink = search.querySelector('a[href]');
  const searchContainer = document.createElement('div');
  searchContainer.className = 'header-navigation-search';
  searchContainer.append(createSearchForm(searchLink));
  utilityBar.append(searchContainer);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'header-navigation-toggle';
  toggle.setAttribute('aria-label', 'Open navigation');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'primary-navigation');
  toggle.innerHTML = '<span></span><span></span><span></span>';
  utilityBar.append(toggle);

  const primaryBar = document.createElement('div');
  primaryBar.className = 'header-navigation-primary';
  primaryBar.id = 'primary-navigation';
  primaryBar.setAttribute('role', 'navigation');
  primaryBar.setAttribute('aria-label', 'Primary navigation');
  const primaryList = primary.querySelector('ul');
  if (primaryList) {
    primaryList.setAttribute('aria-label', 'Primary navigation');
    primaryBar.append(primaryList);
  }

  const closeMenu = () => {
    block.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  };
  toggle.addEventListener('click', () => {
    const open = !block.classList.contains('is-open');
    block.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', `${open}`);
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  document.addEventListener('keydown', (event) => {
    if (event.code === 'Escape') closeMenu();
  });
  primaryBar.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });

  wrapper.append(utilityBar, primaryBar);
  block.replaceChildren(wrapper);
}
