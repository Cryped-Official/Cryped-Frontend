// Orchestrator endpoint - change this when deploying
export const ORCHESTRATOR_URL = "https://cryped-officials-orchestrator.hf.space";

// Default candle limits per interval
export const DEFAULT_CANDLE_LIMITS = {
  "1h": 28,
  "15m": 10,
  "30m": 10,
  "5m": 0,  // Always 0 - not shown in UI
  "1m": 20
};

// Token weight per candle by interval (for estimate calculation)
export const TOKEN_WEIGHTS = {
  "1h": 12,
  "15m": 10,
  "30m": 10,
  "5m": 8,
  "1m": 8
};
