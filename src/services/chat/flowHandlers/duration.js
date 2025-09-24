// src/services/chat/flowHandlers/duration.js

// Capture duration: prompt with chip options
const DURATION_LABELS = {
  two_hours: '2 hours',
  half_day: 'Half day (4-6 hours)',
  full_day: 'Full day (8+ hours)',
  one_hour: 'Just 1 hour',
};

export function handleCaptureDuration({ generateDurationChips, userContext }) {
  const namePrefix = userContext?.userName ? `${userContext.userName}, ` : '';
  const botResponseText = `${namePrefix}to keep things precise, how long do you need your photographer for?`;
  const nextChipActions = generateDurationChips();
  const contextUpdates = { awaitingDuration: true };
  return { botResponseText, nextChipActions, contextUpdates };
}

// Submit duration: store value and continue to special requests prompt
export function handleSubmitDuration({
  userMessageText,
  relevantEntities = {},
  userContext,
  generateSpecialRequestChips,
}) {
  const rawValue = relevantEntities?.duration?.value || (userMessageText || '').trim();
  const normalized = rawValue?.toLowerCase() || '';
  const matchedLabel = Object.values(DURATION_LABELS).find(label => label.toLowerCase() === normalized);
  const durationLabel = matchedLabel || (rawValue || 'the requested time');
  const displayDuration = typeof durationLabel === 'string' ? durationLabel.toLowerCase() : 'the requested time';

  const contextUpdates = {
    userDuration: durationLabel,
    awaitingDuration: false,
    hasAskedSpecialRequests: true,
  };

  const namePrefix = userContext.userName ? `${userContext.userName}, ` : '';
  let botResponseText = `${namePrefix}brilliant — I’ll plan for ${displayDuration}.`;

  const nextChipActions = generateSpecialRequestChips();
  botResponseText += ` Any special requests or must-have moments I should note?`;

  return { botResponseText, nextChipActions, contextUpdates };
}

export function handleSetDurationOption({ key, userContext, generateSpecialRequestChips }) {
  const durationLabel = DURATION_LABELS[key] || 'the requested time';
  const displayDuration = typeof durationLabel === 'string' ? durationLabel.toLowerCase() : 'the requested time';
  const contextUpdates = {
    userDuration: durationLabel,
    awaitingDuration: false,
    hasAskedSpecialRequests: true,
  };

  const namePrefix = userContext.userName ? `${userContext.userName}, ` : '';
  let botResponseText = `${namePrefix}great — I’ll plan for ${displayDuration}.`;

  const nextChipActions = generateSpecialRequestChips();
  botResponseText += ` Any special requests or must-have moments I should note?`;

  return { botResponseText, nextChipActions, contextUpdates };
}
