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
  for (const src of ['./app.js?v=visible-pixel-20261207','./abstract-highlight.js?v=visible-pixel-20261207','./deployment.js?v=visible-pixel-20261207','./gap-study.js?v=loading-v6','./research.js?v=visible-pixel-20261207']) {
    const script = document.createElement('script');
    // Fetch in parallel, preserving execution order for shared app helpers.
    script.async = false;
    script.src = src;
    document.body.append(script);
  }
})();
