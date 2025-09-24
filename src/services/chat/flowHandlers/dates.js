// src/services/chat/flowHandlers/dates.js

// Capture date: simple prompt (chips are shown after location capture)
export function handleCaptureDate() {
  const botResponseText = "Amazing — timing makes all the difference. When do you need your photographer?";
  return { botResponseText, nextChipActions: [], contextUpdates: {} };
}

// Submit date: set date and continue flow depending on missing info
export function handleSubmitDate({
  userMessageText,
  relevantEntities = {},
  userContext,
  generateDurationChips,
  generateSpecialRequestChips,
}) {
  const dateValue = relevantEntities.date || userMessageText.trim();
  const contextUpdates = { userDate: dateValue };
  const namePrefix = userContext.userName ? `${userContext.userName}, ` : '';
  let botResponseText = `${namePrefix}perfect — ${dateValue} noted.`;
  let nextChipActions = [];
  let postAction = null;

  if (!userContext.userName) {
    contextUpdates.awaitingName = true;
    botResponseText += ` What’s your name so I can personalise everything properly?`;
  } else if (!userContext.currentLocation) {
    botResponseText += ` Which city or area should I focus on?`;
  } else if (!userContext.userDuration) {
    contextUpdates.awaitingDuration = true;
    botResponseText += ` How long do you need the photographer for?`;
    nextChipActions = generateDurationChips();
  } else if (!userContext.hasAskedSpecialRequests || userContext.awaitingSpecialRequests) {
    contextUpdates.awaitingSpecialRequests = true;
    contextUpdates.hasAskedSpecialRequests = true;
    botResponseText += ` Any special requests or must-have moments I should note?`;
    nextChipActions = generateSpecialRequestChips();
  } else if (!userContext.userEmail) {
    contextUpdates.awaitingEmail = true;
    botResponseText += ` What’s your email so I can send you the curated shortlist?`;
  } else {
    botResponseText += ` I have everything I need. Let me search for ${userContext.currentPhotographyType} photographers...`;
    postAction = 'start_search';
  }

  return { botResponseText, nextChipActions, contextUpdates, postAction };
}

// Date chip handlers
export function handleSetDateThisWeekend({ userContext, generateDurationChips, generateSpecialRequestChips }) {
  const contextUpdates = { userDate: 'This weekend' };
  const namePrefix = userContext.userName ? `${userContext.userName}, ` : '';
  let botResponseText = `${namePrefix}great — this weekend it is.`;
  let nextChipActions = [];
  let postAction = null;

  if (!userContext.userDuration) {
    contextUpdates.awaitingDuration = true;
    botResponseText += ` How long do you need the photographer for?`;
    nextChipActions = generateDurationChips();
  } else if (!userContext.hasAskedSpecialRequests || userContext.awaitingSpecialRequests) {
    contextUpdates.awaitingSpecialRequests = true;
    contextUpdates.hasAskedSpecialRequests = true;
    botResponseText += ` Any special requests or must-have moments I should note?`;
    nextChipActions = generateSpecialRequestChips();
  } else if (!userContext.userEmail) {
    contextUpdates.awaitingEmail = true;
    botResponseText += ` What’s your email so I can send over the curated shortlist?`;
    nextChipActions = [];
  } else {
    botResponseText += ` I have everything I need. Let me search for ${userContext.currentPhotographyType} photographers...`;
    postAction = 'start_search';
  }

  return { botResponseText, nextChipActions, contextUpdates, postAction };
}

export function handleSetDateNextWeekend({ userContext, generateDurationChips, generateSpecialRequestChips }) {
  const contextUpdates = { userDate: 'Next weekend' };
  const namePrefix = userContext.userName ? `${userContext.userName}, ` : '';
  let botResponseText = `${namePrefix}wonderful — next weekend works nicely.`;
  let nextChipActions = [];
  let postAction = null;

  if (!userContext.userDuration) {
    contextUpdates.awaitingDuration = true;
    botResponseText += ` How long do you need the photographer for?`;
    nextChipActions = generateDurationChips();
  } else if (!userContext.userEmail) {
    contextUpdates.awaitingEmail = true;
    botResponseText += ` What’s your email so I can send over the curated shortlist?`;
    nextChipActions = [];
  } else {
    botResponseText += ` I have everything I need. Let me search for ${userContext.currentPhotographyType} photographers...`;
    postAction = 'start_search';
  }

  return { botResponseText, nextChipActions, contextUpdates, postAction };
}

export function handleSetDateNextMonth({ userContext, generateDurationChips, generateSpecialRequestChips }) {
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  const monthName = nextMonth.toLocaleDateString('en-GB', { month: 'long' });

  const contextUpdates = { userDate: `Next month (${monthName})` };
  const namePrefix = userContext.userName ? `${userContext.userName}, ` : '';
  let botResponseText = `${namePrefix}excellent — ${monthName} gives us plenty of options.`;
  let nextChipActions = [];
  let postAction = null;

  if (!userContext.userDuration) {
    contextUpdates.awaitingDuration = true;
    botResponseText += ` How long do you need the photographer for?`;
    nextChipActions = generateDurationChips();
  } else if (!userContext.userEmail) {
    contextUpdates.awaitingEmail = true;
    botResponseText += ` What’s your email so I can send over the curated shortlist?`;
    nextChipActions = [];
  } else {
    botResponseText += ` I have everything I need. Let me search for ${userContext.currentPhotographyType} photographers...`;
    postAction = 'start_search';
  }

  return { botResponseText, nextChipActions, contextUpdates, postAction };
}

export function handleSetDateFlexible({ userContext, generateDurationChips, generateSpecialRequestChips }) {
  const contextUpdates = { userDate: 'Flexible timing' };
  const namePrefix = userContext.userName ? `${userContext.userName}, ` : '';
  let botResponseText = `${namePrefix}perfect — flexible timing gives us the widest selection.`;
  let nextChipActions = [];
  let postAction = null;

  if (!userContext.userDuration) {
    contextUpdates.awaitingDuration = true;
    botResponseText += ` How long do you need the photographer for?`;
    nextChipActions = generateDurationChips();
  } else if (!userContext.userEmail) {
    contextUpdates.awaitingEmail = true;
    botResponseText += ` What’s your email so I can send over the curated shortlist?`;
    nextChipActions = [];
  } else {
    botResponseText += ` I have everything I need. Let me search for ${userContext.currentPhotographyType} photographers...`;
    postAction = 'start_search';
  }

  return { botResponseText, nextChipActions, contextUpdates, postAction };
}
