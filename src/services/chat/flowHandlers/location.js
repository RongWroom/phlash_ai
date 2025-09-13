// src/services/chat/flowHandlers/location.js

// Handles asking for location and processing submitted location

// Capture: ask user for city/area and provide popular city chips
export function handleCaptureLocation({ generateCityChips }) {
  const botResponseText = "What city or area are you looking for photographers in?";
  const nextChipActions = generateCityChips();
  return { botResponseText, nextChipActions, contextUpdates: {} };
}

// Submit: extract location, set context, continue flow
export function handleSubmitLocation({ userMessageText, relevantEntities = {}, userContext, generateDateChips }) {
  // Extract location from entities or from text
  let location;
  if (relevantEntities.location && relevantEntities.location.value) {
    location = relevantEntities.location.value;
  } else {
    const locationMatch = userMessageText.match(/(?:in |at |near |around |^)([A-Z][a-z]+(\s+[A-Z][a-z]+)*)/i);
    location = locationMatch ? locationMatch[1].trim() : userMessageText.trim();
  }

  const contextUpdates = {
    currentLocation: location,
    userLocation: location,
  };

  let botResponseText = `Great! ${location} it is.`;
  let nextChipActions = [];
  let postAction = null; // e.g., 'start_search'

  if (!userContext.userDate) {
    botResponseText += ` When do you need the photographer?`;
    nextChipActions = generateDateChips();
  } else if (!userContext.userEmail) {
    contextUpdates.awaitingEmail = true;
    botResponseText += ` What's your email so I can send you the curated results?`;
    nextChipActions = [];
  } else {
    botResponseText += ` I have everything I need. Let me search for ${userContext.currentPhotographyType} photographers...`;
    postAction = 'start_search';
  }

  return { botResponseText, nextChipActions, contextUpdates, postAction };
}
