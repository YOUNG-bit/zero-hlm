const invite = document.querySelector('.zoom-invite');
const dock = document.querySelector('.zoom-dock');
if (invite && dock) {
  new IntersectionObserver(([entry]) => {
    dock.classList.toggle('visible', !entry.isIntersecting);
  }, { threshold: 0 }).observe(invite);
}
