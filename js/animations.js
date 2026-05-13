/**
 * Animate confidence bars to their target width
 */
export function animateConfidenceBars() {
  const fills = document.querySelectorAll('.confidence-fill');
  
  fills.forEach((fill, index) => {
    const target = parseFloat(fill.dataset.value) || 0;
    
    // Delay slightly for stagger effect
    setTimeout(() => {
      // Force reflow to ensure transition fires
      fill.style.width = '0';
      requestAnimationFrame(() => {
        fill.style.width = `${target}%`;
      });
    }, index * 100);
  });
}

/**
 * Animate a number counting up to target
 * @param {HTMLElement} el - Element to animate
 * @param {number} target - Target value
 * @param {number} decimals - Decimal places to show
 * @param {string} prefix - Prefix string (e.g. "$")
 */
export function animateCountUp(el, target, decimals = 2, prefix = '') {
  if (!el || typeof target !== 'number') return;
  
  const duration = 600; // ms
  const start = 0;
  const startTime = performance.now();
  
  function frame(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    // Ease out quad
    const eased = 1 - Math.pow(1 - progress, 2);
    
    const current = start + (target - start) * eased;
    el.textContent = `${prefix}${current.toFixed(decimals)}`;
    
    if (progress < 1) {
      requestAnimationFrame(frame);
    }
  }
  
  requestAnimationFrame(frame);
}

/**
 * Add staggered fade-up classes to cards
 * @param {NodeListOf<HTMLElement>|HTMLElement[]} cards - Card elements
 */
export function staggerCards(cards) {
  if (!cards || cards.length === 0) return;
  
  cards.forEach((card, index) => {
    card.classList.add('anim-fade-up', `delay-${Math.min(index, 5)}`);
  });
}