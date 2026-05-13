// Entry point for index.html
import { predict } from './api.js';
import { getState, setState, on } from './state.js';
import { show, hide, showSkeletons, clearSkeletons } from './ui.js';
import { initSearch, setError } from './search.js';
import { initBudget, getCurrentLimits } from './budget.js';
import { renderResults } from './results.js';

// DOM references
const resultsSection = document.getElementById('results-section');
const predictionsGrid = document.getElementById('predictions-grid');
const refreshBtn = document.getElementById('results-refresh');

// Module state
let lastCoin = null;

/**
 * Main search handler - called when user submits search
 * @param {string} coin - Coin symbol
 */
async function handleSearch(coin) {
  lastCoin = coin;
  const candleLimits = getCurrentLimits();
  
  // Show results section
  show(resultsSection);
  
  // Show skeletons while loading
  showSkeletons(predictionsGrid);
  
  try {
    // Call API
    const data = await predict(coin, candleLimits);
    
    // Clear skeletons and render
    clearSkeletons(predictionsGrid);
    renderResults(data);
    
    // Update state
    setState({ coin, candleLimits, result: data });
    
  } catch (err) {
    // Hide results on error
    hide(resultsSection);
    clearSkeletons(predictionsGrid);
    // Error already shown by search module
    console.error('Prediction error:', err);
  }
}

/**
 * Refresh last search
 */
function handleRefresh() {
  const { coin, candleLimits } = getState();
  if (coin && candleLimits) {
    handleSearch(coin);
  }
}

/**
 * Initialize the page
 */
function init() {
  // Initialize search
  initSearch(handleSearch);
  
  // Initialize budget panel
  initBudget(() => {
    // Auto-refresh if we have a previous result
    const { coin } = getState();
    if (coin && document.getElementById('results-section')?.hidden === false) {
      handleRefresh();
    }
  });
  
  // Initialize refresh button
  if (refreshBtn) {
    refreshBtn.addEventListener('click', handleRefresh);
  }
  
  // Listen for state changes (for debugging/extended features)
  on('loading', (loading) => {
    if (loading) {
      document.body.style.cursor = 'wait';
    } else {
      document.body.style.cursor = 'default';
    }
  });
  
  // Focus input on load for better UX
  const input = document.getElementById('coin-input');
  if (input) {
    setTimeout(() => input.focus(), 300);
  }
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}