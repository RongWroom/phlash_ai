// src/services/chat/constants.js

// --- Constants from bot-logic.md ---
export const DEFAULT_CURRENCY = { code: 'GBP', symbol: '£', name: 'British Pound' }; // Fixed to GBP for now

// Map plural intent labels to singular internal keys
export const NORMALIZE_TYPE = (t) => {
  const map = {
    weddings: 'wedding',
    portraits: 'portrait',
    headshots: 'headshot',
    events: 'event',
    commercial: 'commercial',
  };
  return map[t] || t;
};
