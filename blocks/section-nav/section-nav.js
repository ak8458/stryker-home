export default function decorate(block) {
  const links = [...block.querySelectorAll(':scope > div a[href]')];
  const list = document.createElement('ul');

  links.forEach((link) => {
    const item = document.createElement('li');
    item.append(link);
    list.append(item);
  });

  if (!links.length) return;
  block.replaceChildren(list);
  block.setAttribute('aria-label', 'Homepage sections');

  const homepage = block.closest('.section');
  if (homepage && !homepage.id) homepage.id = 'home';

  const targets = links
    .map((link) => {
      const id = link.hash.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.hash.slice(1);
      const target = targetId && document.getElementById(targetId);
      if (!target) return;
      event.preventDefault();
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
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-20% 0px -65%' });
  targets.forEach((target) => observer.observe(target));
}
