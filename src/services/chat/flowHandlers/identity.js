// src/services/chat/flowHandlers/identity.js

// Submit name: set name, stop awaitingName, ask for budget and show budget chips
export function handleSubmitName({ userMessageText, relevantEntities = {}, userContext, getBudgetChipsForType }) {
  const name = relevantEntities?.name?.value || (userMessageText || '').trim();
  const contextUpdates = { userName: name, awaitingName: false };

  const typeLabel = (userContext.currentPhotographyType || 'photography').toLowerCase();
  let botResponseText = `Lovely to meet you, ${name}! Let’s talk about your ${typeLabel} budget so I can shortlist photographers who fit.`;
  if (typeLabel === 'commercial') {
    botResponseText += `\n\nCommercial projects flex a lot based on usage, styling, and crew, so pick the range that feels closest — we can always refine later.`;
  }

  const nextChipActions = getBudgetChipsForType(userContext.currentPhotographyType);
  return { botResponseText, nextChipActions, contextUpdates };
}

// Capture email: set awaitingEmail and prompt
export function handleCaptureEmail() {
  const contextUpdates = { awaitingEmail: true };
  const botResponseText = "Perfect — I’ll send the curated shortlist straight to your inbox. What’s the best email to reach you on?";
  return { botResponseText, nextChipActions: [], contextUpdates };
}

// Submit email: store email, clear awaitingEmail, then trigger search
export function handleSubmitEmail({ userMessageText, relevantEntities = {}, userContext }) {
  const email = relevantEntities?.email?.value || (userMessageText || '').trim();
  const contextUpdates = { userEmail: email, awaitingEmail: false };
  const userNamePart = userContext.userName ? `, ${userContext.userName}` : '';

  const locationLabel = userContext.userLocation || userContext.currentLocation || 'your area';
  const typeLabel = userContext.currentPhotographyType || 'photography';
  const botResponseText = `Brilliant${userNamePart}! I now have everything I need. Let me search for ${typeLabel} photographers in ${locationLabel} who suit your budget...`;
  const postAction = 'start_search';
  return { botResponseText, nextChipActions: [], contextUpdates, postAction };
}
