import { ORCHESTRATOR_URL } from './config.js';

/**
 * Call the Orchestrator prediction endpoint
 * @param {string} coin - Coin symbol (e.g. "BTC")
 * @param {Object} candleLimits - Candle limits per interval
 * @returns {Promise<Object>} Parsed JSON response
 * @throws {Error} If request fails or returns non-2xx
 */
export async function predict(coin, candleLimits) {
  const url = `${ORCHESTRATOR_URL}/predict`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      coin,
      candle_limits: candleLimits
    })
  });
  
  if (!response.ok) {
    let detail = `Request failed with status ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData.detail) {
        detail = errorData.detail;
      }
    } catch (_) {
      // Ignore parse errors, use default message
    }
    throw new Error(detail);
  }
  
  return response.json();
}