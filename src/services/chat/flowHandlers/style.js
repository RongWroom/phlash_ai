// src/services/chat/flowHandlers/style.js

function baseNamePrompt(type) {
  return `Wonderful choice — ${type.toLowerCase()} photography comes alive when it suits your vibe. To tailor recommendations properly, I’d love to know your name.`;
}

export function handleAskAboutWeddings() {
  return {
    botResponseText: `${baseNamePrompt('Wedding')}`,
    nextChipActions: [],
    contextUpdates: { currentPhotographyType: 'wedding', awaitingName: true },
  };
}

export function handleAskAboutPortraits() {
  return {
    botResponseText: `${baseNamePrompt('Portrait')}`,
    nextChipActions: [],
    contextUpdates: { currentPhotographyType: 'portrait', awaitingName: true },
  };
}

export function handleAskAboutHeadshots() {
  return {
    botResponseText: `${baseNamePrompt('Headshot')}`,
    nextChipActions: [],
    contextUpdates: { currentPhotographyType: 'headshot', awaitingName: true },
  };
}

export function handleAskAboutCommercial() {
  const botResponseText = `Brilliant — commercial photography it is. Because production scope can vary (usage rights, styling, crew), I’ll tailor the shortlist carefully. Let’s start with your name so I can personalise everything properly.`;
  return {
    botResponseText,
    nextChipActions: [],
    contextUpdates: { currentPhotographyType: 'commercial', awaitingName: true },
  };
}

export function handleAskAboutEvents() {
  return {
    botResponseText: `${baseNamePrompt('Event')}`,
    nextChipActions: [],
    contextUpdates: { currentPhotographyType: 'event', awaitingName: true },
  };
}
