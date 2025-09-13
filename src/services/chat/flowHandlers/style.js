// src/services/chat/flowHandlers/style.js

function baseNamePrompt(type) {
  return `Perfect! ${type} photography it is. What's your name so I can personalize your search?`;
}

export function handleAskAboutWeddings() {
  return {
    botResponseText: baseNamePrompt('Wedding'),
    nextChipActions: [],
    contextUpdates: { currentPhotographyType: 'wedding', awaitingName: true },
  };
}

export function handleAskAboutPortraits() {
  return {
    botResponseText: baseNamePrompt('Portrait'),
    nextChipActions: [],
    contextUpdates: { currentPhotographyType: 'portrait', awaitingName: true },
  };
}

export function handleAskAboutHeadshots() {
  return {
    botResponseText: baseNamePrompt('Headshot'),
    nextChipActions: [],
    contextUpdates: { currentPhotographyType: 'headshot', awaitingName: true },
  };
}

export function handleAskAboutCommercial() {
  const botResponseText = `Perfect! Commercial photography it is. Budgets can vary widely based on scope (usage rights, production, styling). Note: this does not include corporate or actors headshots — those are handled under Headshots. What's your name so I can personalize your search?`;
  return {
    botResponseText,
    nextChipActions: [],
    contextUpdates: { currentPhotographyType: 'commercial', awaitingName: true },
  };
}

export function handleAskAboutEvents() {
  return {
    botResponseText: baseNamePrompt('Event'),
    nextChipActions: [],
    contextUpdates: { currentPhotographyType: 'event', awaitingName: true },
  };
}
