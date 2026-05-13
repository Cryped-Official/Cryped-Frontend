// Module-level state
const state = {
  coin: null,
  candleLimits: null,
  result: null,
  loading: false,
  error: null
};

// Listener registry
const listeners = {};

/**
 * Get current state (immutable copy)
 * @returns {Object} Current state
 */
export function getState() {
  return { ...state };
}

/**
 * Update state and notify listeners
 * @param {Object} patch - Partial state to merge
 */
export function setState(patch) {
  Object.assign(state, patch);
  
  // Notify all listeners for changed keys
  Object.keys(patch).forEach(key => {
    if (listeners[key]) {
      listeners[key].forEach(fn => fn(state[key]));
    }
  });
}

/**
 * Subscribe to state changes for a specific key
 * @param {string} key - State property name
 * @param {Function} fn - Callback function
 * @returns {Function} Unsubscribe function
 */
export function on(key, fn) {
  if (!listeners[key]) {
    listeners[key] = [];
  }
  listeners[key].push(fn);
  
  // Return unsubscribe function
  return () => {
    listeners[key] = listeners[key].filter(f => f !== fn);
  };
}