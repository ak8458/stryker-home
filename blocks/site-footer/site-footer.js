export default function decorate(block) {
  const rows = [...block.children];
  const primary = rows[0];
  const secondary = rows[1];
  const inner = document.createElement('div');
  inner.className = 'site-footer-inner';

  if (primary) {
    primary.classList.add('site-footer-primary');
    [...primary.children].forEach((cell, index) => {
      cell.classList.add(index ? 'site-footer-social' : 'site-footer-links');
    });
    inner.append(primary);
  }
  if (secondary) {
    secondary.classList.add('site-footer-secondary');
    inner.append(secondary);
  }

  block.replaceChildren(inner);
}
