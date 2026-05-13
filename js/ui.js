/**
 * Show an element
 * @param {HTMLElement} el - Element to show
 */
export function show(el) {
  el.hidden = false;
}

/**
 * Hide an element
 * @param {HTMLElement} el - Element to hide
 */
export function hide(el) {
  el.hidden = true;
}

/**
 * Set text content of an element
 * @param {HTMLElement} el - Target element
 * @param {string} text - Text to set
 */
export function setText(el, text) {
  if (el) {
    el.textContent = text;
  }
}

/**
 * Insert skeleton cards into predictions grid
 * @param {HTMLElement} gridEl - Grid container element
 */
export function showSkeletons(gridEl) {
  if (!gridEl) return;
  
  gridEl.innerHTML = '';
  
  for (let i = 0; i < 3; i++) {
    const card = document.createElement('div');
    card.className = 'skeleton-card';
    card.innerHTML = `
      <div class="skeleton-line tall"></div>
      <div class="skeleton-line short"></div>
      <div class="skeleton-line"></div>
      <div class="skeleton-line"></div>
      <div class="skeleton-line short"></div>
    `;
    gridEl.appendChild(card);
  }
}

/**
 * Clear skeleton cards from predictions grid
 * @param {HTMLElement} gridEl - Grid container element
 */
export function clearSkeletons(gridEl) {
  if (gridEl) {
    gridEl.innerHTML = '';
  }
}

/**
 * Set button loading state
 * @param {HTMLButtonElement} btn - Button element
 * @param {boolean} isLoading - Loading state
 */
export function setButtonLoading(btn, isLoading) {
  if (!btn) return;
  
  if (isLoading) {
    btn.classList.add('loading');
    btn.disabled = true;
  } else {
    btn.classList.remove('loading');
    btn.disabled = false;
  }
}

/**
 * Set input visual state
 * @param {HTMLInputElement} input - Input element
 * @param {'default'|'loading'|'error'} stateName - State name
 */
export function setInputState(input, stateName) {
  if (!input) return;
  
  // Remove all state classes
  input.classList.remove('input-loading', 'input-error');
  
  // Add state class if not default
  if (stateName !== 'default') {
    input.classList.add(`input-${stateName}`);
  }
}

/**
 * Stagger reveal animation for elements
 * @param {NodeListOf<HTMLElement>|HTMLElement[]} elements - Elements to animate
 */
export function staggerReveal(elements) {
  if (!elements || elements.length === 0) return;
  
  elements.forEach((el, index) => {
    el.classList.add('anim-fade-up', `delay-${Math.min(index, 5)}`);
  });
}