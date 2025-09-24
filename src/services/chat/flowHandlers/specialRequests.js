// src/services/chat/flowHandlers/specialRequests.js

export function handleCaptureSpecialRequests({ userContext }) {
  const namePrefix = userContext.userName ? `${userContext.userName}, ` : '';
  const botResponseText = `${namePrefix}great — tell me any must-have moments, logistics, or special requests I should note.`;
  return {
    botResponseText,
    nextChipActions: [],
    contextUpdates: {
      awaitingSpecialRequests: true,
      hasAskedSpecialRequests: true,
    },
  };
}

export function handleSubmitSpecialRequests({ userMessageText, userContext }) {
  const requestText = (userMessageText || '').trim();
  const namePrefix = userContext.userName ? `${userContext.userName}, ` : '';

  const contextUpdates = {
    userSpecialRequests: requestText,
    awaitingSpecialRequests: false,
    hasAskedSpecialRequests: true,
  };

  let botResponseText = `${namePrefix}perfect — I’ll factor in those notes.`;
  let nextChipActions = [];
  let postAction = null;

  if (!userContext.userEmail) {
    contextUpdates.awaitingEmail = true;
    botResponseText += ` What’s your email so I can send the curated shortlist?`;
  } else {
    botResponseText += ` I have everything I need. Let me search for ${userContext.currentPhotographyType || 'photography'} photographers...`;
    postAction = 'start_search';
  }

  return { botResponseText, nextChipActions, contextUpdates, postAction };
}

export function handleSkipSpecialRequests({ userContext }) {
  const contextUpdates = {
    awaitingSpecialRequests: false,
    hasAskedSpecialRequests: true,
  };
  const namePrefix = userContext.userName ? `${userContext.userName}, ` : '';
  let botResponseText = `${namePrefix}all good — I’ll keep things simple.`;
  let nextChipActions = [];
  let postAction = null;

  if (!userContext.userEmail) {
    contextUpdates.awaitingEmail = true;
    botResponseText += ` What’s your email so I can send the curated shortlist?`;
  } else {
    botResponseText += ` I have everything I need. Let me search for ${userContext.currentPhotographyType || 'photography'} photographers...`;
    postAction = 'start_search';
  }

  return { botResponseText, nextChipActions, contextUpdates, postAction };
}
