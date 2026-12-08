(() => {
  const video = document.querySelector('#abstract-highlight-video');
  if (!video) return;
  const error = video.parentElement.querySelector('.abstract-highlight-error');
  let inView = false;
  setupVideoLoading(video);
  watchVideoPreload(video);

  function update() {
    const visible = !document.hidden && isAutoplayVisible(video);
    const entered = visible && !inView;
    inView = visible;
    if (!visible) {
      stopVideo(video);
      return;
    }
    prepareVideo(video);
    if (entered && !video.error) {
      safeRequestVideoPlay(video);
    }
  }

  video.addEventListener('play', () => {
    if (document.hidden || !isAutoplayVisible(video)) stopVideo(video);
    else showVideoLoading(video);
  });
  video.addEventListener('error', () => { error.hidden = false; });
  video.addEventListener('loadeddata', () => { error.hidden = true; });
  new IntersectionObserver(update, {threshold: 0}).observe(video);
  document.addEventListener('visibilitychange', update);
  addEventListener('scroll', update, {passive: true});
  addEventListener('resize', update);
  update();
})();
