import { createOptimizedPicture } from '../../scripts/aem.js';
import TEXT_COLORS from '../../scripts/colors.js';
import { MEDIA_SELECTOR, setVideoHoverTarget } from '../../scripts/media.js';

function warn(message) {
  // eslint-disable-next-line no-console
  console.warn(`Digital innovation: ${message}`);
}

function createMetric(row) {
  const [stat, colorCell, progressCell] = row.children;
  if (!stat?.textContent.trim()) {
    if (row.textContent.trim()) warn('A stat row has configuration but no stat text.');
    return null;
  }

  const metric = document.createElement('li');
  metric.append(...stat.childNodes);

  const color = colorCell?.textContent.trim().toLowerCase();
  if (color) {
    if (Object.hasOwn(TEXT_COLORS, color)) {
      metric.style.setProperty('--metric-color', TEXT_COLORS[color]);
    } else {
      warn(`Unsupported stat color "${color}". Use blue, purple, green, or yellow.`);
    }
  }

  const progress = progressCell?.textContent.trim();
  if (progress) {
    const match = progress.match(/^(\d+(?:\.\d+)?)%?$/);
    const percentage = match ? Number(match[1]) : NaN;
    if (Number.isFinite(percentage) && percentage <= 100) {
      metric.style.setProperty('--metric-fill', `${percentage}%`);
      metric.classList.add('has-progress');
    } else {
      warn(`Invalid bar percentage "${progress}". Use a value from 0% to 100%.`);
    }
  }
  return metric;
}

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  const legacy = rows.length === 1;
  const [backgroundRow, contentRow, ...statRows] = rows;
  const content = legacy ? backgroundRow : contentRow;
  const cells = [...content.children];
  const copy = cells.find((cell) => cell.querySelector('h1, h2, h3')) || cells[0] || document.createElement('div');
  const media = cells.find((cell) => cell !== copy);

  const background = document.createElement('div');
  background.className = 'digital-innovation-background';
  background.setAttribute('aria-hidden', 'true');
  const backgroundImage = !legacy && backgroundRow.querySelector(MEDIA_SELECTOR);
  if (backgroundImage) {
    background.append(backgroundImage);
    background.querySelectorAll('img').forEach((img) => { img.alt = ''; });
    background.querySelectorAll('.video-preview').forEach((preview) => {
      preview.tabIndex = -1;
      preview.disabled = true;
    });
  }

  if (copy) {
    copy.classList.add('digital-innovation-copy');
    let metrics;
    if (legacy) {
      metrics = copy.querySelector('ul, ol');
      const colors = ['blue', 'purple', 'green'];
      const fills = ['83%', '93%', '69%'];
      [...(metrics?.children || [])].forEach((metric, index) => {
        metric.style.setProperty('--metric-color', TEXT_COLORS[colors[index] || 'blue']);
        metric.style.setProperty('--metric-fill', fills[index] || '83%');
        metric.classList.add('has-progress');
      });
    } else {
      metrics = document.createElement('ul');
      metrics.append(...statRows.map(createMetric).filter(Boolean));
      if (metrics.children.length) copy.append(metrics);
    }
    if (metrics) metrics.classList.add('digital-innovation-metrics');
  }
  if (media) {
    media.classList.add('digital-innovation-media');
    if (!media.querySelector(`${MEDIA_SELECTOR}, a`)) media.classList.add('is-empty');
  }

  content.classList.add('digital-innovation-content');
  content.replaceChildren(...[copy, media].filter(Boolean));
  block.replaceChildren(...[backgroundImage && background, content].filter(Boolean));
  block.querySelectorAll('.video-preview').forEach((preview) => {
    setVideoHoverTarget(preview, block);
  });
  block.querySelectorAll('picture > img').forEach((img) => {
    const width = img.closest('.digital-innovation-background') ? '2000' : '1200';
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width }]));
  });
}
