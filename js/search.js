import { setState } from './state.js';
import { setInputState, setButtonLoading, setText } from './ui.js';

/**
 * Initialize search form handlers
 * @param {Function} onSubmit - Callback when search is submitted
 * @returns {Object} API for external control
 */
export function initSearch(onSubmit) {
  const form = document.getElementById('search-form');
  const input = document.getElementById('coin-input');
  const submitBtn = document.getElementById('search-submit');
  const errorEl = document.getElementById('search-error');
  
  // Auto-uppercase input as user types
  input.addEventListener('input', (e) => {
    e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);
  });
  
  // Handle form submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const coin = input.value.trim();
    
    // Validate
    if (!coin || coin.length < 2) {
      setError('Please enter a valid coin symbol (2-15 characters)');
      return;
    }
    
    // Clear previous error
    setError('');
    
    // Set loading state
    setInputState(input, 'loading');
    setButtonLoading(submitBtn, true);
    setState({ loading: true, error: null });
    
    try {
      await onSubmit(coin);
    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.');
      setState({ error: err.message });
    } finally {
      // Reset loading state
      setInputState(input, 'default');
      setButtonLoading(submitBtn, false);
      setState({ loading: false });
    }
  });
  
  // Handle Enter key (already handled by form submit, but explicit for clarity)
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      form.requestSubmit();
    }
  });
  
  // API for external control
  return {
    setValue: (value) => { input.value = value.toUpperCase(); },
    getValue: () => input.value.trim(),
    focus: () => input.focus(),
    setError
  };
}

/**
 * Display error message below search input
 * @param {string} message - Error message to display
 */
export function setError(message) {
  const errorEl = document.getElementById('search-error');
  if (errorEl) {
    setText(errorEl, message);
  }
}