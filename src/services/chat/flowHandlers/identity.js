// src/services/chat/flowHandlers/identity.js

// Submit name: set name, stop awaitingName, ask for budget and show budget chips
export function handleSubmitName({ userMessageText, relevantEntities = {}, userContext, getBudgetChipsForType }) {
  const name = relevantEntities?.name?.value || (userMessageText || '').trim();
  const contextUpdates = { userName: name, awaitingName: false };

  let botResponseText = `Nice to meet you, ${name}! What's your budget for this ${userContext.currentPhotographyType} project?`;
  if ((userContext.currentPhotographyType || '').toLowerCase() === 'commercial') {
    botResponseText += `\n\nNote: Commercial budgets may vary a lot depending on what you're trying to achieve (usage, production, styling).`;
  }

  const nextChipActions = getBudgetChipsForType(userContext.currentPhotographyType);
  return { botResponseText, nextChipActions, contextUpdates };
}

// Capture email: set awaitingEmail and prompt
export function handleCaptureEmail() {
  const contextUpdates = { awaitingEmail: true };
  const botResponseText = "Great — I can email you the curated results. What's the best email to use?";
  return { botResponseText, nextChipActions: [], contextUpdates };
}

// Submit email: store email, clear awaitingEmail, then trigger search
export function handleSubmitEmail({ userMessageText, relevantEntities = {}, userContext }) {
  const email = relevantEntities?.email?.value || (userMessageText || '').trim();
  const contextUpdates = { userEmail: email, awaitingEmail: false };
  const userNamePart = userContext.userName ? `, ${userContext.userName}` : '';

  const botResponseText = `Perfect${userNamePart}! I have everything I need. Let me search for ${userContext.currentPhotographyType} photographers in ${userContext.userLocation} within your budget...`;
  const postAction = 'start_search';
  return { botResponseText, nextChipActions: [], contextUpdates, postAction };
}
