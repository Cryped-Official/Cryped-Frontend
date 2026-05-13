import { DEFAULT_CANDLE_LIMITS, TOKEN_WEIGHTS } from './config.js';
import { setState } from './state.js';

let currentLimits = { ...DEFAULT_CANDLE_LIMITS };
let onUpdateCallback = null;

/**
 * Initialize budget panel handlers
 * @param {Function} onUpdate - Callback when limits change
 * @returns {Object} API for external control
 */
export function initBudget(onUpdate) {
  onUpdateCallback = onUpdate;
  
  const toggleBtn = document.getElementById('budget-toggle');
  const content = document.getElementById('budget-content');
  
  // Toggle panel visibility
  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!isExpanded));
    content.hidden = isExpanded;
  });
  
  // Initialize sliders
  const sliders = {
    '1h': document.getElementById('slider-1h'),
    '15m': document.getElementById('slider-15m'),
    '30m': document.getElementById('slider-30m'),
    '1m': document.getElementById('slider-1m')
  };
  
  const valueDisplays = {
    '1h': document.getElementById('value-1h'),
    '15m': document.getElementById('value-15m'),
    '30m': document.getElementById('value-30m'),
    '1m': document.getElementById('value-1m')
  };
  
  const tokenEstimateEl = document.getElementById('token-estimate');
  
  // Update function
  const update = () => {
    // Update display values
    Object.entries(sliders).forEach(([interval, slider]) => {
      if (slider && valueDisplays[interval]) {
        valueDisplays[interval].textContent = slider.value;
      }
    });
    
    // Calculate token estimate
    const estimate = Object.entries(currentLimits).reduce((sum, [interval, limit]) => {
      return sum + (limit * (TOKEN_WEIGHTS[interval] || 0));
    }, 0);
    
    // Format with commas
    tokenEstimateEl.textContent = estimate.toLocaleString();
    
    // Notify callback
    if (onUpdateCallback) {
      onUpdateCallback({ ...currentLimits });
    }
    
    // Update state
    setState({ candleLimits: { ...currentLimits } });
  };
  
  // Wire up sliders
  Object.entries(sliders).forEach(([interval, slider]) => {
    if (!slider) return;
    
    slider.addEventListener('input', () => {
      currentLimits[interval] = parseInt(slider.value, 10);
      update();
    });
  });
  
  // Initial update
  update();
  
  return {
    getLimits: () => ({ ...currentLimits }),
    setLimits: (newLimits) => {
      Object.entries(newLimits).forEach(([interval, value]) => {
        if (sliders[interval] && currentLimits[interval] !== undefined) {
          sliders[interval].value = value;
          currentLimits[interval] = value;
        }
      });
      update();
    }
  };
}

/**
 * Get current candle limits
 * @returns {Object} Current limits
 */
export function getCurrentLimits() {
  return { ...currentLimits };
}