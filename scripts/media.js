export const MEDIA_SELECTOR = 'picture, img, .video-preview, video';

const previews = new WeakMap();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) target.pause();
  });
});

const pausePreviews = () => {
  document.querySelectorAll('.video-preview video').forEach((video) => video.pause());
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pausePreviews();
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) pausePreviews();
});

export function setVideoHoverTarget(preview, target) {
  const state = previews.get(preview);
  state.target?.removeEventListener('pointerenter', state.enter);
  state.target?.removeEventListener('pointerleave', state.leave);
  target.addEventListener('pointerenter', state.enter);
  target.addEventListener('pointerleave', state.leave);
  state.target = target;
}

function createVideoPreview(link) {
  const preview = document.createElement('button');
  preview.type = 'button';
  preview.className = 'video-preview';
  const label = link.title || 'video preview';
  preview.setAttribute('aria-label', `Play ${label}`);
  preview.setAttribute('aria-pressed', 'false');

  const video = document.createElement('video');
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('aria-hidden', 'true');

  const source = document.createElement('source');
  source.src = link.href;
  source.type = 'video/mp4';
  video.append(source);
  preview.append(video);

  let failed = false;
  const fail = (error) => {
    if (failed) return;
    failed = true;
    // eslint-disable-next-line no-console
    console.warn(`Video preview failed: ${source.src}`, error);
    video.pause();
    observer.unobserve(video);
    const state = previews.get(preview);
    state.target.removeEventListener('pointerenter', state.enter);
    state.target.removeEventListener('pointerleave', state.leave);
    if (preview.disabled) link.tabIndex = -1;
    preview.replaceWith(link);
  };
  const play = () => {
    video.play().catch((error) => {
      // Leaving a preview can cancel a pending play request.
      if (error.name !== 'AbortError') fail(error);
    });
  };
  const pause = () => video.pause();
  previews.set(preview, {
    enter: (event) => {
      if (event.pointerType !== 'touch' && !reducedMotion.matches) play();
    },
    leave: (event) => {
      if (event.pointerType !== 'touch') pause();
    },
  });
  setVideoHoverTarget(preview, preview);

  preview.addEventListener('focus', () => {
    if (preview.matches(':focus-visible') && !reducedMotion.matches) play();
  });
  preview.addEventListener('blur', pause);
  preview.addEventListener('click', () => {
    if (video.paused) play();
    else pause();
  });
  preview.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') pause();
  });
  video.addEventListener('playing', () => {
    preview.setAttribute('aria-pressed', 'true');
    preview.setAttribute('aria-label', `Pause ${label}`);
  });
  video.addEventListener('pause', () => {
    preview.setAttribute('aria-pressed', 'false');
    preview.setAttribute('aria-label', `Play ${label}`);
  });
  video.addEventListener('loadedmetadata', () => {
    if (!link.hash && video.paused && Number.isFinite(video.duration) && video.duration > 0) {
      // Decode a still frame on browsers that otherwise show a blank preview.
      video.currentTime = Math.min(0.001, video.duration / 2);
    }
  }, { once: true });
  video.addEventListener('error', () => fail(video.error));
  source.addEventListener('error', () => fail(new Error('Unable to load MP4 source.')));
  observer.observe(video);
  return preview;
}

export default function decorateVideos(root) {
  root.querySelectorAll('a[href]').forEach((link) => {
    if (!['http:', 'https:'].includes(link.protocol) || !/\.mp4$/i.test(link.pathname)
      || link.hasAttribute('download') || link.querySelector(MEDIA_SELECTOR)) return;

    const text = link.textContent.trim();
    const container = link.closest('p, div');
    if (!/^[^\s]+\.mp4(?:[?#][^\s]*)?$/i.test(text)
      || !container || container.textContent.trim() !== text
      || container.querySelectorAll('a').length !== 1) return;

    const preview = createVideoPreview(link);
    if (container.matches('p')) container.replaceWith(preview);
    else link.replaceWith(preview);
  });
}
