// src/services/chat/flowHandlers/budget.js

function buildText(type, rangeLabel) {
  if (type) {
    return `Okay so we have ${type} with a budget ${rangeLabel}.`;
  }
  return `Okay so we have photography with a budget ${rangeLabel}.`;
}

function responseWithLocationFollowUp(contextUpdates, type, rangeLabel) {
  const botResponseText = buildText(type || 'photography', rangeLabel);
  const postAction = 'capture_location';
  return { botResponseText, contextUpdates, postAction };
}

export function handleSetBudgetUnder100({ userContext }) {
  const contextUpdates = { currentBudgetRange: { min: 0, max: 100 } };
  return responseWithLocationFollowUp(contextUpdates, userContext.currentPhotographyType || 'photography', 'under £100');
}

export function handleSetBudgetUnder250({ userContext }) {
  const contextUpdates = { currentBudgetRange: { min: 0, max: 250 } };
  return responseWithLocationFollowUp(contextUpdates, userContext.currentPhotographyType || 'photography', 'under £250');
}

export function handleSetBudgetUnder500({ userContext }) {
  const contextUpdates = { currentBudgetRange: { min: 0, max: 500 } };
  return responseWithLocationFollowUp(contextUpdates, userContext.currentPhotographyType || 'photography', 'under £500');
}

export function handleSetBudget500_1000({ userContext }) {
  const contextUpdates = { currentBudgetRange: { min: 500, max: 1000 } };
  return responseWithLocationFollowUp(contextUpdates, userContext.currentPhotographyType || 'photography', 'of roughly £500-£1000');
}

export function handleSetBudget1000_2000({ userContext }) {
  const contextUpdates = { currentBudgetRange: { min: 1000, max: 2000 } };
  return responseWithLocationFollowUp(contextUpdates, userContext.currentPhotographyType || 'photography', 'of roughly £1000-£2000');
}

export function handleSetBudget2000_5000({ userContext }) {
  const contextUpdates = { currentBudgetRange: { min: 2000, max: 5000 } };
  return responseWithLocationFollowUp(contextUpdates, userContext.currentPhotographyType || 'photography', 'of roughly £2000-£5000');
}

export function handleSetBudget500_1500({ userContext }) {
  const contextUpdates = { currentBudgetRange: { min: 500, max: 1500 } };
  return responseWithLocationFollowUp(contextUpdates, userContext.currentPhotographyType || 'photography', 'of roughly £500-£1,500');
}

export function handleSetBudget1500_5000({ userContext }) {
  const contextUpdates = { currentBudgetRange: { min: 1500, max: 5000 } };
  return responseWithLocationFollowUp(contextUpdates, userContext.currentPhotographyType || 'photography', 'of roughly £1,500-£5,000');
}

export function handleSetBudget5000Plus({ userContext }) {
  const contextUpdates = { currentBudgetRange: { min: 5000, max: null } };
  return responseWithLocationFollowUp(contextUpdates, userContext.currentPhotographyType || 'photography', 'of £5000+');
}

export function handleSubmitBudget({ userMessageText, relevantEntities = {}, userContext }) {
  const contextUpdates = {};
  let botResponseText = '';

  if (relevantEntities.budget) {
    const budgetInfo = relevantEntities.budget.parsed || {};
    if (budgetInfo.min !== undefined && budgetInfo.max !== undefined) {
      contextUpdates.currentBudgetRange = { min: budgetInfo.min, max: budgetInfo.max };
      botResponseText = `Perfect! Budget range £${budgetInfo.min}-£${budgetInfo.max} noted.`;
    } else if (typeof budgetInfo.exact === 'number') {
      contextUpdates.currentBudgetRange = { min: Math.floor(budgetInfo.exact * 0.8), max: Math.ceil(budgetInfo.exact * 1.2) };
      botResponseText = `Great! I'll work with a budget around £${budgetInfo.exact}.`;
    } else if (budgetInfo.max !== undefined) {
      contextUpdates.currentBudgetRange = { min: 0, max: budgetInfo.max };
      botResponseText = `Got it! Budget up to £${budgetInfo.max}.`;
    } else if (budgetInfo.min !== undefined) {
      contextUpdates.currentBudgetRange = { min: budgetInfo.min, max: budgetInfo.min * 3 };
      botResponseText = `Understood! Budget starting from £${budgetInfo.min}.`;
    }
  } else {
    const numberMatch = (userMessageText || '').match(/\d+/);
    if (numberMatch) {
      const amount = parseInt(numberMatch[0]);
      contextUpdates.currentBudgetRange = { min: Math.floor(amount * 0.8), max: Math.ceil(amount * 1.2) };
      botResponseText = `Great! I'll work with a budget around £${amount}.`;
    } else {
      botResponseText = "Could you specify your budget? For example: £500-1000 or 'around £750'.";
      // No further flow in this case
      return { botResponseText, contextUpdates };
    }
  }

  // Continue flow based on missing info
  if (!userContext.userName) {
    contextUpdates.awaitingName = true;
    botResponseText += ` What's your name so I can personalise your search?`;
  } else if (!userContext.currentLocation && !userContext.userLocation) {
    botResponseText += ` Where are you looking for a photographer?`;
  } else if (!userContext.userDate) {
    botResponseText += ` When do you need the photographer?`;
  } else if (!userContext.userEmail) {
    contextUpdates.awaitingEmail = true;
    botResponseText += ` What's your email so I can send you the results?`;
  } else {
    botResponseText += ` I have everything I need. Let me search for ${userContext.currentPhotographyType} photographers...`;
    return { botResponseText, contextUpdates, postAction: 'start_search' };
  }

  return { botResponseText, contextUpdates };
}
