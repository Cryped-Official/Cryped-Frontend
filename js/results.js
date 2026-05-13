import { show, setText, staggerReveal } from './ui.js';
import { drawGauge } from './gauge.js';
import { animateConfidenceBars, animateCountUp, staggerCards } from './animations.js';

/**
 * Render full prediction results to the DOM
 * @param {Object} data - Full FinalResponse from API
 */
export function renderResults(data) {
  if (!data) return;
  
  // Results header
  const coinEl = document.getElementById('results-coin');
  const timestampEl = document.getElementById('results-timestamp');
  
  if (coinEl) setText(coinEl, data.coin);
  
  if (timestampEl && data.generated_at) {
    const date = new Date(data.generated_at);
    const formatted = date.toLocaleString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
      timeZoneName: 'short'
    }).replace(' UTC', ' UTC');
    setText(timestampEl, formatted);
  }
  
  // Cache bar
  updateCacheBar(data.cache_hits);
  
  // Predictions grid
  renderPredictions(data.predictions);
  
  // Analysis panel
  renderAnalysis(data);
  
  // Sentiment panel
  renderSentiment(data.sentiment);
  
  // Reasoning panel
  if (data.reasoning) {
    const reasoningEl = document.getElementById('reasoning-body');
    if (reasoningEl) setText(reasoningEl, data.reasoning);
  }
  
  // Trigger animations after render
  setTimeout(() => {
    const cards = document.querySelectorAll('.prediction-card');
    staggerCards(cards);
    
    // Animate count-up on prices
    document.querySelectorAll('[data-countup]').forEach(el => {
      const target = parseFloat(el.dataset.countup);
      const decimals = target >= 1000 ? 2 : target >= 1 ? 4 : 6;
      animateCountUp(el, target, decimals, '$');
    });
    
    // Animate confidence bars
    animateConfidenceBars();
  }, 100);
}

/**
 * Update cache indicator chips
 * @param {Object} cacheHits - Cache hit flags
 */
function updateCacheBar(cacheHits) {
  const bar = document.getElementById('cache-bar');
  if (!bar || !cacheHits) return;
  
  const chips = bar.querySelectorAll('.cache-chip');
  chips.forEach(chip => {
    const key = chip.dataset.key;
    if (cacheHits[key]) {
      chip.classList.add('cache-hit');
      chip.textContent = `${key.charAt(0).toUpperCase() + key.slice(1)} ✓`;
    } else {
      chip.classList.remove('cache-hit');
      chip.textContent = key.charAt(0).toUpperCase() + key.slice(1);
    }
  });
}

/**
 * Render predictions grid
 * @param {Object} predictions - Predictions by timeframe
 */
function renderPredictions(predictions) {
  const grid = document.getElementById('predictions-grid');
  if (!grid || !predictions) return;
  
  grid.innerHTML = '';
  
  // Order: 15m, 30m, 1h
  const timeframes = ['15m', '30m', '1h'];
  
  timeframes.forEach((tf, index) => {
    const pred = predictions[tf];
    if (!pred) return;
    
    const card = document.createElement('div');
    card.className = 'prediction-card';
    card.style.animationDelay = `${index * 60}ms`;
    
    // Format target price with appropriate decimals
    const targetFormatted = formatPrice(pred.target_price);
    const invalidationFormatted = formatPrice(pred.invalidation);
    const confidencePercent = Math.round(pred.confidence * 100);
    
    card.innerHTML = `
      <div class="prediction-timeframe">${tf.toUpperCase()}</div>
      <div class="prediction-direction direction-${pred.direction}">
        ${getDirectionSymbol(pred.direction)} ${pred.direction.toUpperCase()}
      </div>
      <div class="prediction-target mono" data-countup="${pred.target_price}">${targetFormatted}</div>
      <div class="prediction-invalidation">
        <span>Invalidation:</span>
        <span class="mono">${invalidationFormatted}</span>
      </div>
      <div class="prediction-confidence">
        <span class="confidence-label">Confidence</span>
        <span class="confidence-value mono">${confidencePercent}%</span>
        <div class="confidence-bar">
          <div class="confidence-fill" data-value="${pred.confidence * 100}"></div>
        </div>
      </div>
    `;
    
    grid.appendChild(card);
  });
}

/**
 * Render analysis panel
 * @param {Object} data - Full response data
 */
function renderAnalysis(data) {
  // Summary
  const summaryEl = document.getElementById('analysis-summary');
  if (summaryEl && data.analysis_summary) {
    setText(summaryEl, data.analysis_summary);
  }
  
  // Indicators
  const rsi1hEl = document.getElementById('rsi-1h');
  const rsi15mEl = document.getElementById('rsi-15m');
  const trendDirEl = document.getElementById('trend-direction');
  const trendStrEl = document.getElementById('trend-strength');
  
  if (rsi1hEl && data.rsi_1h !== undefined) {
    setText(rsi1hEl, data.rsi_1h.toFixed(1));
    // Color code RSI
    if (data.rsi_1h > 70) {
      rsi1hEl.style.color = 'var(--color-short)';
    } else if (data.rsi_1h < 30) {
      rsi1hEl.style.color = 'var(--color-long)';
    } else {
      rsi1hEl.style.color = '';
    }
  }
  
  if (rsi15mEl && data.rsi_15m !== undefined) {
    setText(rsi15mEl, data.rsi_15m.toFixed(1));
    if (data.rsi_15m > 70) {
      rsi15mEl.style.color = 'var(--color-short)';
    } else if (data.rsi_15m < 30) {
      rsi15mEl.style.color = 'var(--color-long)';
    } else {
      rsi15mEl.style.color = '';
    }
  }
  
  if (trendDirEl && data.trend_direction) {
    setText(trendDirEl, data.trend_direction);
  }
  
  if (trendStrEl && data.trend_strength) {
    setText(trendStrEl, `(${data.trend_strength})`);
  }
}

/**
 * Render sentiment panel
 * @param {Object} sentiment - Sentiment summary data
 */
function renderSentiment(sentiment) {
  if (!sentiment) return;
  
  // Gauge
  const gaugeEl = document.getElementById('sentiment-gauge');
  if (gaugeEl) {
    drawGauge(gaugeEl, sentiment.score);
  }
  
  // Score and label
  const scoreEl = document.getElementById('sentiment-score');
  const labelEl = document.getElementById('sentiment-label');
  
  if (scoreEl) {
    setText(scoreEl, sentiment.score.toFixed(2));
    // Color code score
    if (sentiment.score > 0.15) {
      scoreEl.style.color = 'var(--color-long)';
    } else if (sentiment.score < -0.15) {
      scoreEl.style.color = 'var(--color-short)';
    } else {
      scoreEl.style.color = '';
    }
  }
  
  if (labelEl) {
    setText(labelEl, sentiment.overall_bias.toUpperCase());
  }
  
  // Bias badge
  const biasEl = document.getElementById('bias-badge');
  if (biasEl) {
    biasEl.className = 'bias-badge';
    biasEl.classList.add(`bias-${sentiment.overall_bias}`);
    setText(biasEl, sentiment.overall_bias.toUpperCase());
  }
  
  // Bullish signals
  const bullishEl = document.getElementById('bullish-signals');
  if (bullishEl && sentiment.bullish_signals?.length) {
    bullishEl.innerHTML = sentiment.bullish_signals
      .map(sig => `<li class="signal-item">${sig}</li>`)
      .join('');
  } else if (bullishEl) {
    bullishEl.innerHTML = '<li class="signal-item dim">None detected</li>';
  }
  
  // Bearish signals
  const bearishEl = document.getElementById('bearish-signals');
  if (bearishEl && sentiment.bearish_signals?.length) {
    bearishEl.innerHTML = sentiment.bearish_signals
      .map(sig => `<li class="signal-item">${sig}</li>`)
      .join('');
  } else if (bearishEl) {
    bearishEl.innerHTML = '<li class="signal-item dim">None detected</li>';
  }
  
  // Key themes
  const themesEl = document.getElementById('key-themes');
  if (themesEl && sentiment.key_themes?.length) {
    themesEl.innerHTML = sentiment.key_themes
      .map(theme => `<span class="theme-tag">${theme}</span>`)
      .join('');
  }
}

/**
 * Format price with appropriate decimal places
 * @param {number} price - Price value
 * @returns {string} Formatted price string
 */
function formatPrice(price) {
  if (price >= 1000) return `$${price.toFixed(2)}`;
  if (price >= 1) return `$${price.toFixed(4)}`;
  return `$${price.toFixed(6)}`;
}

/**
 * Get direction symbol emoji
 * @param {string} direction - Direction value
 * @returns {string} Emoji symbol
 */
function getDirectionSymbol(direction) {
  switch (direction) {
    case 'long': return '↑';
    case 'short': return '↓';
    default: return '→';
  }
}