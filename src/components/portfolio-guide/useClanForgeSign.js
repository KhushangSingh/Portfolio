import { useEffect, useState } from 'react';

export function useClanForgeSign(enabled) {
  const [sign, setSign] = useState(null);

  useEffect(() => {
    if (!enabled) return;
    let atEnding = false;
    let hideTimer;

    function reveal() {
      if (document.hidden) return;
      clearTimeout(hideTimer);
      setSign(atEnding ? 'Teams found' : 'Need teammates');
      hideTimer = setTimeout(() => setSign(null), 3600);
    }

    const endingObserver = new IntersectionObserver(([entry]) => {
      const visible = entry.intersectionRatio >= .25;
      if (visible && !atEnding) {
        atEnding = true;
        reveal();
      } else if (!visible && atEnding) {
        atEnding = false;
        clearTimeout(hideTimer);
        setSign(null);
      }
    }, { threshold: .25 });

    const contentObserver = new MutationObserver(observeEnding);
    function observeEnding() {
      const ending = document.querySelector('[data-clanforge-ending]');
      if (!ending) return;
      endingObserver.observe(ending);
      contentObserver.disconnect();
    }
    const main = document.getElementById('main-content');
    if (main) contentObserver.observe(main, { childList: true, subtree: true });
    observeEnding();
    const interval = setInterval(reveal, 15_000);

    return () => {
      clearInterval(interval);
      clearTimeout(hideTimer);
      contentObserver.disconnect();
      endingObserver.disconnect();
      setSign(null);
    };
  }, [enabled]);

  return enabled ? sign : null;
}
