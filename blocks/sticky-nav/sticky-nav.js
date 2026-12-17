export default function decorate(block) {
  const links = [];
  const list = document.createElement('ul');

  [...block.children].forEach((row) => {
    const [labelCell, targetCell] = row.children;
    const label = labelCell?.textContent.trim();
    const target = targetCell
      ? targetCell.textContent.trim()
      : labelCell?.querySelector('a[href]')?.getAttribute('href');
    const id = target?.replace(/^#/, '');
    if (!label || !id || /[\s#]/.test(id)) {
      // eslint-disable-next-line no-console
      console.warn('Sticky nav: each row needs a label and a section ID, for example "Our focus" and "#our-focus".');
      return;
    }
    const link = document.createElement('a');
    link.textContent = label;
    link.setAttribute('href', `#${id}`);
    const item = document.createElement('li');
    item.append(link);
    list.append(item);
    links.push(link);
  });

  block.replaceChildren(list);
  if (!links.length) return;
  block.setAttribute('aria-label', 'Homepage sections');

  const homepage = block.closest('.section');
  if (homepage && !homepage.id) homepage.id = 'home';

  const wrapper = block.parentElement;
  const updateSticky = () => {
    block.classList.toggle('is-fixed', wrapper.getBoundingClientRect().top <= 0);
  };
  const targets = links
    .map((link) => {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) {
        // eslint-disable-next-line no-console
        console.warn(`Sticky nav: no section found for "${link.getAttribute('href')}".`);
      }
      return target;
    })
    .filter(Boolean);

  let navHeight;
  const updateLayout = () => {
    const { height } = block.getBoundingClientRect();
    if (height !== navHeight) {
      navHeight = height;
      wrapper.style.setProperty('--sticky-nav-height', `${height}px`);
    }
    targets.forEach((target) => {
      const firstBlock = target.querySelector(':scope > div > .block');
      const padding = firstBlock ? parseFloat(getComputedStyle(firstBlock).paddingTop) : 0;
      target.style.scrollMarginTop = `calc(${height}px + var(--sticky-nav-scroll-gap) - ${padding}px)`;
    });
    updateSticky();
  };
  const resizeObserver = new ResizeObserver(updateLayout);
  resizeObserver.observe(block);
  window.addEventListener('resize', updateLayout);
  window.addEventListener('scroll', updateSticky, { passive: true });
  updateLayout();

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href').slice(1);
      const target = targetId && document.getElementById(targetId);
      event.preventDefault();
      if (!target) {
        // eslint-disable-next-line no-console
        console.warn(`Sticky nav: no section found for "${link.getAttribute('href')}".`);
        return;
      }
      updateLayout();
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      window.history.replaceState(null, '', link.hash);
    });
  });

  if (!('IntersectionObserver' in window) || !targets.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-20% 0px -65%' });
  targets.forEach((target) => observer.observe(target));
}
