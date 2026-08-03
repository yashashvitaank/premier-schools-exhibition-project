document.addEventListener('DOMContentLoaded', () => {
  initEventVideoToggle();
  initSchoolsChoiceCarousel();
  initVisitCardSlider();
  initVideoReviewsCarousel();
  initVideoReviewCards();
});

/**
 * Play/pause toggle for the event video, kept in sync with the
 * video element's own play/pause/ended state.
 */
function initEventVideoToggle() {
  const section = document.querySelector('.event-video');
  if (!section) return;

  const video = section.querySelector('.event-video__video');
  const toggleBtn = section.querySelector('.event-video__toggle');
  const toggleLabel = section.querySelector('.event-video__toggle-label');
  if (!video || !toggleBtn || !toggleLabel) return;

  const setPlayingState = (isPlaying) => {
    toggleBtn.setAttribute('aria-pressed', String(isPlaying));
    toggleBtn.setAttribute('aria-label', isPlaying ? 'Pause event video' : 'Play event video');
    toggleLabel.textContent = isPlaying ? 'Pause Event Video' : 'Play Event Video';
  };

  toggleBtn.addEventListener('click', () => {
    video.paused || video.ended ? video.play() : video.pause();
  });

  video.addEventListener('play', () => setPlayingState(true));
  video.addEventListener('pause', () => setPlayingState(false));
  video.addEventListener('ended', () => setPlayingState(false));
}

/**
 * Scroll-snap "schools choice" carousel: clicking a dot scrolls the
 * matching card into view, and scrolling activates the matching dot.
 */
function initSchoolsChoiceCarousel() {
  const section = document.querySelector('.schools-choice');
  if (!section) return;

  const viewport = section.querySelector('.schools-choice__viewport');
  const items = [...section.querySelectorAll('.schools-choice__item')];
  const dots = [...section.querySelectorAll('.schools-choice__dot')];
  if (!viewport || !items.length || !dots.length) return;

  const setActiveDot = (activeIndex) => {
    dots.forEach((dot, i) => {
      const isActive = i === activeIndex;
      dot.classList.toggle('schools-choice__dot--active', isActive);
      dot.setAttribute('aria-current', String(isActive));
    });
  };

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      const target = items[index];
      if (!target) return;
      viewport.scrollTo({ left: target.offsetLeft - viewport.offsetLeft, behavior: 'smooth' });
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const index = items.indexOf(entry.target);
        if (index !== -1) setActiveDot(index);
      });
    },
    { root: viewport, threshold: 0.6 },
  );

  items.forEach((item) => observer.observe(item));
}

function initResponsiveSlider({ wrapperSelector, trackSelector, itemSelector, prevSelector, nextSelector, gap, breakpoints }) {
  const wrapper = document.querySelector(wrapperSelector);
  const track = document.querySelector(trackSelector);
  const items = document.querySelectorAll(itemSelector);
  const prevBtn = document.querySelector(prevSelector);
  const nextBtn = document.querySelector(nextSelector);
  if (!wrapper || !track || !items.length || !prevBtn || !nextBtn) return;

  let currentIndex = 0;

  const getActiveBreakpoint = () =>
    breakpoints.reduce((active, bp) => (window.innerWidth >= bp.minWidth ? bp : active), breakpoints[0]);

  const updateSlider = () => {
    const { visible } = getActiveBreakpoint();

    if (!visible) {
      track.style.transform = 'translateX(0)';
      items.forEach((item) => {
        item.style.width = '';
      });
      prevBtn.style.display = 'none';
      nextBtn.style.display = 'none';
      return;
    }

    const cardWidth = (wrapper.clientWidth - gap * (Math.ceil(visible) - 1)) / visible;
    items.forEach((item) => {
      item.style.width = `${cardWidth}px`;
    });

    const slidesPerPage = Math.floor(visible);
    const maxIndex = Math.max(items.length - slidesPerPage, 0);
    currentIndex = Math.min(currentIndex, maxIndex);

    const canPage = maxIndex > 0;
    prevBtn.style.display = canPage ? 'flex' : 'none';
    nextBtn.style.display = canPage ? 'flex' : 'none';
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === maxIndex;

    track.style.transform = `translateX(-${currentIndex * (cardWidth + gap)}px)`;
  };

  const goToSlide = (delta) => {
    const { visible } = getActiveBreakpoint();
    const slidesPerPage = Math.floor(visible);
    const maxIndex = Math.max(items.length - slidesPerPage, 0);
    const nextIndex = currentIndex + delta;
    if (nextIndex < 0 || nextIndex > maxIndex) return;
    currentIndex = nextIndex;
    updateSlider();
  };

  prevBtn.addEventListener('click', () => goToSlide(-1));
  nextBtn.addEventListener('click', () => goToSlide(1));
  window.addEventListener('resize', updateSlider);

  updateSlider();
}

/** Responsive "visit card" slider: grid on mobile, paged slide on tablet/desktop. */
function initVisitCardSlider() {
  initResponsiveSlider({
    wrapperSelector: '.must-visit__viewport',
    trackSelector: '.must-visit__track',
    itemSelector: '.must-visit__card',
    prevSelector: '.must-visit__nav-btn--prev',
    nextSelector: '.must-visit__nav-btn--next',
    gap: 20,
    breakpoints: [
      { minWidth: 0, visible: 0 },     // mobile: static CSS grid, slider disabled
      { minWidth: 768, visible: 2.2 }, // tablet
      { minWidth: 992, visible: 4.2 }, // desktop
    ],
  });
}

function initVideoReviewsCarousel() {
  initResponsiveSlider({
    wrapperSelector: '.video-reviews__wrapper',
    trackSelector: '.video-reviews__track',
    itemSelector: '.video-review-card',
    prevSelector: '.video-reviews__arrow--prev',
    nextSelector: '.video-reviews__arrow--next',
    gap: 20,
    breakpoints: [
      { minWidth: 0, visible: 1.15 },  // mobile: one card + a peek of the next
      { minWidth: 768, visible: 2.2 }, // tablet
      { minWidth: 992, visible: 4 },   // desktop: exactly 4, no peek
    ],
  });
}

function initVideoReviewCards() {
  const cards = document.querySelectorAll('.video-review-card');

  cards.forEach((card) => {
    const media = card.querySelector('.video-review-card__media');
    const video = card.querySelector('.video-review-card__thumb');
    const playBtn = card.querySelector('.video-review-card__play');
    if (!media || !video || !playBtn) return;

    playBtn.addEventListener('click', () => {
      media.classList.add('video-review-card__media--playing');
      video.setAttribute('controls', '');
      video.muted = false;
      video.play();
    });

    video.addEventListener('pause', () => {
      media.classList.remove('video-review-card__media--playing');
      video.removeAttribute('controls');
    });

    video.addEventListener('ended', () => {
      media.classList.remove('video-review-card__media--playing');
      video.removeAttribute('controls');
      video.currentTime = 0;
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const whiteNav = document.querySelector('.white-navbar');
  const purpleNav = document.getElementById('purpleNav');

  if (!whiteNav || !purpleNav) return;

  function handleScroll() {
    const threshold = whiteNav.offsetHeight;
    const isVisible = window.scrollY > threshold;
    purpleNav.classList.toggle('visible', isVisible);
    // Keep the off-screen (translateY) bar out of the tab order and
    // accessibility tree until it's actually visible.
    purpleNav.toggleAttribute('inert', !isVisible);
    purpleNav.setAttribute('aria-hidden', String(!isVisible));
  }

  window.addEventListener('scroll', handleScroll);
  handleScroll();
});