document.querySelector('.nav-links a[href="#citation"]')?.addEventListener('click', event => {
  event.preventDefault();
  history.replaceState(null, '', '#citation');
  document.querySelector('#citation').scrollIntoView({behavior: 'instant', block: 'start'});
});
(() => {
  if ('serviceWorker' in navigator && window.isSecureContext) {
    try {
      // Native video streaming can start while the range fallback installs.
      navigator.serviceWorker.register('./media-range-sw.js', {updateViaCache:'none'})
        .catch(error => console.warn('Media range compatibility unavailable:', error.message));
    } catch (error) { console.warn('Media range compatibility unavailable:', error.message); }
  }
  for (const src of ['./app.js?v=autoplay-20261208','./abstract-highlight.js?v=autoplay-20261208','./deployment.js?v=autoplay-20261208','./gap-study.js?v=loading-v6','./research.js?v=autoplay-20261208']) {
    const script = document.createElement('script');
    // Fetch in parallel, preserving execution order for shared app helpers.
    script.async = false;
    script.src = src;
    document.body.append(script);
  }
})();
