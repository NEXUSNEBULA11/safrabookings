// Keep the original direct link usable when dialogs are unsupported.
(() => {
  const reel = document.querySelector('#reel');
  if (!reel?.showModal) return;
  const opener = document.querySelector('.open-reel');
  const video = reel.querySelector('video');
  opener.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    reel.showModal();
    // Only the viewer's explicit Play action starts the reel.
  });
  reel.addEventListener('close', () => video.pause());
  reel.querySelector('a').addEventListener('click', () => reel.close());
  reel.addEventListener('click', event => {
    if (event.target === reel) reel.close();
  });
})();