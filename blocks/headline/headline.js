export default function decorate(block) {
  const row = block.firstElementChild;
  if (!row) return;

  const [title, description] = row.children;
  title?.classList.add('headline-title');
  description?.classList.add('headline-description');
}
