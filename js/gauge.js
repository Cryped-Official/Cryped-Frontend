/**
 * Draw an SVG semicircle gauge for sentiment score
 * @param {SVGElement} svgEl - SVG element to draw into
 * @param {number} score - Score from -1.0 to +1.0
 */
export function drawGauge(svgEl, score) {
  if (!svgEl) return;
  
  // Clamp score to [-1, 1]
  const clamped = Math.max(-1, Math.min(1, score || 0));
  
  // Determine fill color based on score
  let fillColor;
  if (clamped > 0.15) {
    fillColor = 'var(--color-long)';
  } else if (clamped < -0.15) {
    fillColor = 'var(--color-short)';
  } else {
    fillColor = 'var(--color-neutral)';
  }
  
  // Calculate arc: -1 → 0%, 0 → 50%, +1 → 100%
  const percentage = (clamped + 1) / 2;
  const radius = 70;
  const circumference = Math.PI * radius;
  const offset = circumference * (1 - percentage);
  
  // SVG content
  svgEl.innerHTML = `
    <!-- Track arc (full semicircle) -->
    <path
      d="M 10 80 A 70 70 0 0 1 150 80"
      fill="none"
      stroke="var(--color-bg-elevated)"
      stroke-width="10"
      stroke-linecap="round"
    />
    <!-- Fill arc (dynamic) -->
    <path
      d="M 10 80 A 70 70 0 0 1 150 80"
      fill="none"
      stroke="${fillColor}"
      stroke-width="10"
      stroke-linecap="round"
      stroke-dasharray="${circumference}"
      stroke-dashoffset="${offset}"
      style="transition: stroke-dashoffset 0.6s var(--transition-fast)"
    />
    <!-- Center marker -->
    <circle cx="80" cy="80" r="4" fill="var(--color-text-dim)"/>
  `;
}